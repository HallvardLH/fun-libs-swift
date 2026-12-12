// Writes a migration that updates the official stories whose text or tags changed since a git ref, matched by the Fun Libs
// account, title and language (most rows have no id in the markdown). Titles must stay the same; a new title is a new story.
// Shared plays (published_plays) store one answer per blank, in the story's order. When the blanks are only reordered, the
// migration reorders the answers of the story's plays too (only while the row still has the old blanks, so it can run twice).
// A story that gained or lost blanks is reported: its old plays would show answers in the wrong places.
//   node scripts/official-update-migration.mjs <ref> <name> [languages…]   writes supabase/migrations/<now>_<name>.sql
import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AUTHOR, check, parse, q, readStories } from './stories.mjs';

const [ref, name, ...only] = process.argv.slice(2);
if (!ref || !name) throw new Error('Usage: node scripts/official-update-migration.mjs <ref> <name> [languages…]');

const DIR = 'supabase/official';
const KID = /barnevennlig|kid-friendly|apta para niños|kinderfreundlich|para crianças|pour les enfants|barnvänlig|børnevenlig|adatta ai bambini|kindvriendelijk|बच्चों के लिए|适合儿童|子ども向け|ramah anak|어린이용|cho trẻ em|çocuklar için|ছোটদের জন্য|для детей|dla dzieci|для дітей|สำหรับเด็ก|குழந்தைகளுக்கு|mesra kanak-kanak/i;

/** Splits a story body into its tags, kid-friendly flag and text, the same way as official-sql.mjs. */
function split(body) {
	const [first, ...rest] = body.split('\n');
	const meta = first.match(/^tags:\s*(.*)$/i);
	const [tagList, flags = ''] = (meta?.[1] ?? '').split(';');
	const tags = tagList.split(',').map((t) => t.trim()).filter(Boolean);
	return { tags, kidFriendly: KID.test(flags), text: (meta ? rest.join('\n') : body).trim() };
}
const before = (path) => {
	try {
		const raw = execFileSync('git', ['show', `${ref}:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).replace(/\r\n/g, '\n');
		return new Map(
			raw
				.split(/^## /m)
				.slice(1)
				.map((block) => {
					const [head, ...rest] = block.split('\n');
					const m = head.match(/^\[(\d+)\]\s*(.+)$/);
					return [(m ? m[2] : head).trim(), rest.join('\n').trim()];
				}),
		);
	} catch {
		return new Map();
	}
};
const labels = (lib) => lib.parsed_prompts.map((p) => Object.keys(p)[0]);
const blanks = (lib) => JSON.stringify(labels(lib));
// The blank labels of a libs row, in order, as jsonb.
const ROW_LABELS = '(select jsonb_agg(k order by i) from jsonb_array_elements(parsed_prompts) with ordinality as e(v, i), jsonb_object_keys(v) as k)';

const sql = [];
const changedBlanks = [];
const reordered = [];
for (const file of readdirSync(DIR).filter((f) => f.endsWith('.md') && (!only.length || only.includes(f.replace(/\.md$/, '')))).sort()) {
	const language = file.replace(/\.md$/, '');
	const old = before(join(DIR, file));
	for (const { id, title, body } of readStories(join(DIR, file))) {
		if (!old.has(title) || old.get(title) === body) continue;
		const now = split(body);
		const was = split(old.get(title));
		const lib = parse(now.text);
		check(language, title, now.text, lib);
		const t = q(JSON.stringify(lib.parsed_text)) + '::jsonb';
		const p = q(JSON.stringify(lib.parsed_prompts)) + '::jsonb';
		const tags = `array[${now.tags.map(q).join(', ')}]::text[]`;
		const where = id ? `id = ${id} and author = ${q(AUTHOR)}` : `author = ${q(AUTHOR)} and title = ${q(title)} and language_code = ${q(language)}`;
		const was_ = labels(parse(was.text));
		const now_ = labels(lib);
		const isReorder = was_.length === now_.length && blanks(lib) !== blanks(parse(was.text)) && [...was_].sort().join('\n') === [...now_].sort().join('\n') && new Set(was_).size === was_.length;
		if (isReorder) {
			const order = now_.map((label) => `inputs[${was_.indexOf(label) + 1}]`).join(', ');
			sql.push(`update public.published_plays set inputs = array[${order}] where lib_id in (select id from public.libs where ${where} and ${ROW_LABELS} = ${q(JSON.stringify(was_))}::jsonb);`);
			reordered.push({ language, title });
		}
		sql.push(`update public.libs set parsed_text = ${t}, parsed_prompts = ${p}, tags = ${tags}, kid_friendly = ${now.kidFriendly}, updated_at = now() where ${where};`);
		const sameBlanks = blanks(lib) === blanks(parse(was.text));
		const sameCount = was_.length === now_.length;
		if (!sameBlanks && !isReorder && !sameCount) changedBlanks.push({ language, title, where });
		console.log(`[${language}] ${title}${sameBlanks ? '' : isReorder ? ': blanks reordered, plays reordered too' : sameCount ? ': blank labels renamed in place' : ': BLANK COUNT CHANGED'}`);
	}
}
if (!sql.length) throw new Error(`No official stories changed since ${ref}.`);
const header = [`-- Official stories changed in supabase/official since ${ref}, matched by the Fun Libs account, title and language.`];
if (reordered.length) header.push(`-- ${reordered.length} of them only reorder their blanks; their shared plays are reordered to match first.`);
if (changedBlanks.length)
	header.push(
		`-- ${changedBlanks.length} of them gained or lost blanks; their shared plays no longer line up:`,
		...changedBlanks.map((s) => `--   [${s.language}] ${s.title}`),
	);
const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
const path = `supabase/migrations/${stamp}_${name}.sql`;
writeFileSync(path, [...header, '', ...sql, ''].join('\n'));
console.log(`Wrote ${path}: ${sql.length - reordered.length} stories, ${reordered.length} with reordered plays, ${changedBlanks.length} with a changed blank count`);
