// Turns the story packs in supabase/packs/*.md into SQL for libs_packs, and checks them.
// Each story is "## [id] Title" (updates that row) or "## Title" (a new row), then its text in
// the editor's "(Adjective)" syntax.
//   node scripts/packs-sql.mjs            checks every pack and prints warnings
//   node scripts/packs-sql.mjs out.sql    also writes the SQL to apply
//   node scripts/packs-sql.mjs out.sql halloween summer    only those packs
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AUTHOR, check, parse, q, readStories } from './stories.mjs';

const DIR = 'supabase/packs';
const sql = ['begin;', ''];
const only = process.argv.slice(3);
for (const file of readdirSync(DIR).filter((f) => f.endsWith('.md') && (!only.length || only.includes(f.replace(/\.md$/, '')))).sort()) {
	const pack = file.replace(/\.md$/, '');
	let n = 0;
	for (const { id, title, body: text } of readStories(join(DIR, file))) {
		const lib = parse(text);
		check(pack, title, text, lib);
		const t = q(JSON.stringify(lib.parsed_text)) + '::jsonb';
		const p = q(JSON.stringify(lib.parsed_prompts)) + '::jsonb';
		sql.push(
			id
				? `update public.libs_packs set title = ${q(title)}, parsed_text = ${t}, parsed_prompts = ${p}, updated_at = now() where id = ${id} and pack = ${q(pack)};`
				: `insert into public.libs_packs (author, title, parsed_text, parsed_prompts, pack) values (${q(AUTHOR)}, ${q(title)}, ${t}, ${p}, ${q(pack)});`,
		);
		n++;
		console.log(`[${pack}] ${id ?? 'new'} ${title} (${lib.parsed_prompts.length} blanks)`);
	}
	console.log(`[${pack}] ${n} stories\n`);
}
sql.push('', 'commit;', '');
if (process.argv[2]) writeFileSync(process.argv[2], sql.join('\n'));
