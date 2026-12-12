// Turns the story packs in supabase/packs into SQL for libs_packs, and checks them.
// English packs are supabase/packs/<pack>.md; other languages are supabase/packs/<language>/<pack>.md.
// Each story is "## [id] Title" (updates that row) or "## Title" (a new row), then its text in
// the editor's "(Adjective)" syntax. New rows are skipped if the pack already has a story with that title in that
// language, so the SQL can be run again after adding stories.
//   node scripts/packs-sql.mjs                         checks every pack in every language and prints warnings
//   node scripts/packs-sql.mjs out.sql                 also writes the SQL to apply
//   node scripts/packs-sql.mjs out.sql halloween summer   only those packs
//   LANGS=es,fr node scripts/packs-sql.mjs out.sql     only those languages ("en" is the top folder)
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AUTHOR, check, parse, q, readStories } from './stories.mjs';

const DIR = 'supabase/packs';
const sql = ['begin;', ''];
const only = process.argv.slice(3);
const languages = (process.env.LANGS ?? '').split(',').filter(Boolean);
const folders = [
	['en', DIR],
	...readdirSync(DIR, { withFileTypes: true })
		.filter((d) => d.isDirectory())
		.map((d) => [d.name, join(DIR, d.name)]),
].filter(([language]) => !languages.length || languages.includes(language));

for (const [language, dir] of folders) {
	if (!existsSync(dir)) continue;
	for (const file of readdirSync(dir).filter((f) => f.endsWith('.md') && (!only.length || only.includes(f.replace(/\.md$/, '')))).sort()) {
		const pack = file.replace(/\.md$/, '');
		let n = 0;
		for (const { id, title, body: text } of readStories(join(dir, file))) {
			const lib = parse(text);
			check(`${language}/${pack}`, title, text, lib);
			const t = q(JSON.stringify(lib.parsed_text)) + '::jsonb';
			const p = q(JSON.stringify(lib.parsed_prompts)) + '::jsonb';
			sql.push(
				id
					? `update public.libs_packs set title = ${q(title)}, parsed_text = ${t}, parsed_prompts = ${p}, updated_at = now() where id = ${id} and pack = ${q(pack)} and language_code = ${q(language)};`
					: `insert into public.libs_packs (author, title, parsed_text, parsed_prompts, pack, language_code)\n` +
							`select ${q(AUTHOR)}, ${q(title)}, ${t}, ${p}, ${q(pack)}, ${q(language)}\n` +
							`where not exists (select 1 from public.libs_packs where pack = ${q(pack)} and title = ${q(title)} and language_code = ${q(language)});`,
			);
			n++;
			console.log(`[${language}/${pack}] ${id ?? 'new'} ${title} (${lib.parsed_prompts.length} blanks)`);
		}
		console.log(`[${language}/${pack}] ${n} stories\n`);
	}
}
sql.push('', 'commit;', '');
if (process.argv[2]) writeFileSync(process.argv[2], sql.join('\n'));
