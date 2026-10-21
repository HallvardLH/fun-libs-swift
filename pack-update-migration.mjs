// Writes a migration that updates the pack stories whose text changed since a git ref, matched by pack, title and language
// (rows from the language migrations have no id in the markdown). Titles must stay the same; a new title is a new story.
//   node scripts/pack-update-migration.mjs <ref> <name>    writes supabase/migrations/<now>_<name>.sql
import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { check, parse, q, readStories } from './stories.mjs';

const [ref, name] = process.argv.slice(2);
if (!ref || !name) throw new Error('Usage: node scripts/pack-update-migration.mjs <ref> <name>');

const DIR = 'supabase/packs';
const folders = [
	['en', DIR],
	...readdirSync(DIR, { withFileTypes: true })
		.filter((d) => d.isDirectory())
		.map((d) => [d.name, join(DIR, d.name)]),
];
const before = (path) => {
	try {
		const raw = execFileSync('git', ['show', `${ref}:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
		return new Map(readStoriesFrom(raw).map((s) => [s.title, s.body]));
	} catch {
		return new Map();
	}
};
// readStories reads a file; this splits text the same way.
const readStoriesFrom = (raw) =>
	raw
		.replace(/\r\n/g, '\n')
		.split(/^## /m)
		.slice(1)
		.map((block) => {
			const [head, ...rest] = block.split('\n');
			const m = head.match(/^\[(\d+)\]\s*(.+)$/);
			return { title: (m ? m[2] : head).trim(), body: rest.join('\n').trim() };
		});

const sql = [];
for (const [language, dir] of folders) {
	for (const file of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
		const pack = file.replace(/\.md$/, '');
		const old = before(join(dir, file));
		for (const { title, body } of readStories(join(dir, file))) {
			if (!old.has(title) || old.get(title) === body) continue;
			const lib = parse(body);
			check(`${language}/${pack}`, title, body, lib);
			const t = q(JSON.stringify(lib.parsed_text)) + '::jsonb';
			const p = q(JSON.stringify(lib.parsed_prompts)) + '::jsonb';
			sql.push(`update public.libs_packs set parsed_text = ${t}, parsed_prompts = ${p}, updated_at = now() where pack = ${q(pack)} and title = ${q(title)} and language_code = ${q(language)};`);
			console.log(`[${language}/${pack}] ${title}: ${parse(old.get(title)).parsed_prompts.length} -> ${lib.parsed_prompts.length} blanks`);
		}
	}
}
if (!sql.length) throw new Error(`No pack stories changed since ${ref}.`);
const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
const path = `supabase/migrations/${stamp}_${name}.sql`;
writeFileSync(path, [`-- Pack stories changed in supabase/packs since ${ref}, matched by pack, title and language.`, '', ...sql, ''].join('\n'));
console.log(`Wrote ${path}`);
