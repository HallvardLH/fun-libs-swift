// Turns the story packs in supabase/packs/*.md into SQL for libs_packs, and checks them.
// Each story is "## [id] Title" (updates that row) or "## Title" (a new row), then its text in
// the editor's "(Adjective)" syntax.
//   node scripts/packs-sql.mjs            checks every pack and prints warnings
//   node scripts/packs-sql.mjs out.sql    also writes the SQL to apply
//   node scripts/packs-sql.mjs out.sql halloween summer    only those packs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'supabase/packs';
// The Fun Libs account, shown as the author of every pack story.
const AUTHOR = 'd27f2d6b-f5ab-454d-9382-e606556dd67d';
// Keep in sync with src/game/quality.ts.
const MIN_LETTERS = 40;
const MIN_LETTERS_PER_BLANK = 4;

/** Same as parseTextToLib in src/game/lib.ts. */
function parse(text) {
	const parsed_text = [];
	const parsed_prompts = [];
	const regex = /\(([^)]+)\)/g;
	let last = 0;
	let m;
	while ((m = regex.exec(text)) !== null) {
		const s = m[1];
		parsed_text.push(text.slice(last, m.index));
		last = regex.lastIndex;
		const existing = /\d$/.test(s) && parsed_prompts.find((p) => Object.keys(p)[0] === s);
		if (existing) existing[s].push(parsed_text.length);
		else parsed_prompts.push({ [s]: [parsed_text.length] });
		parsed_text.push('');
	}
	parsed_text.push(text.slice(last));
	return { parsed_text, parsed_prompts };
}

function check(pack, title, text, lib) {
	const warn = (msg) => console.warn(`[${pack}] ${title}: ${msg}`);
	if ((text.match(/\(/g) ?? []).length !== (text.match(/\)/g) ?? []).length) warn('unbalanced brackets');
	if (/\([^)]*\(/.test(text)) warn('nested brackets');
	const counts = {};
	for (const m of text.matchAll(/\(([^)]+)\)/g)) counts[m[1]] = (counts[m[1]] ?? 0) + 1;
	for (const [label, n] of Object.entries(counts)) if (n > 1 && !/\d$/.test(label)) warn(`"(${label})" appears ${n} times without a number`);
	const blanks = lib.parsed_prompts.length;
	const letters = lib.parsed_text.join('').replace(/[^\p{L}]/gu, '').length;
	if (letters < Math.max(MIN_LETTERS, MIN_LETTERS_PER_BLANK * blanks)) warn('too few letters, it would be hidden as low quality');
	if (blanks < 6 || blanks > 22) warn(`${blanks} blanks`);
}

const q = (s) => `'${s.replace(/'/g, "''")}'`;
const sql = ['begin;', ''];
const only = process.argv.slice(3);
for (const file of readdirSync(DIR).filter((f) => f.endsWith('.md') && (!only.length || only.includes(f.replace(/\.md$/, '')))).sort()) {
	const pack = file.replace(/\.md$/, '');
	const raw = readFileSync(join(DIR, file), 'utf8').replace(/\r\n/g, '\n');
	const stories = raw.split(/^## /m).slice(1);
	let n = 0;
	for (const block of stories) {
		const [head, ...rest] = block.split('\n');
		const text = rest.join('\n').trim();
		const m = head.match(/^\[(\d+)\]\s*(.+)$/);
		const id = m ? Number(m[1]) : null;
		const title = (m ? m[2] : head).trim();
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
