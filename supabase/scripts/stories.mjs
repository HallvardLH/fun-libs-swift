// Shared by the story scripts: reading stories written in markdown, checking them and quoting them for SQL.
import { readFileSync } from 'node:fs';

// Keep in sync with src/game/quality.ts.
const MIN_LETTERS = 40;
const MIN_LETTERS_PER_BLANK = 4;

/** The Fun Libs account, the author of every official and pack story. */
export const AUTHOR = 'd27f2d6b-f5ab-454d-9382-e606556dd67d';

/** Same as parseTextToLib in src/game/lib.ts. */
export function parse(text) {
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

/** Warns about stories that won't play well: broken brackets, repeats without a number, too few letters, odd blank counts. */
export function check(group, title, text, lib) {
	const warn = (msg) => console.warn(`[${group}] ${title}: ${msg}`);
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

/**
 * The stories in a markdown file: each is "## Title" (new) or "## [id] Title" (updates that row), then its text.
 * Lines before the first story are notes and are skipped.
 */
export function readStories(path) {
	const raw = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
	return raw
		.split(/^## /m)
		.slice(1)
		.map((block) => {
			const [head, ...rest] = block.split('\n');
			const m = head.match(/^\[(\d+)\]\s*(.+)$/);
			return { id: m ? Number(m[1]) : null, title: (m ? m[2] : head).trim(), body: rest.join('\n').trim() };
		});
}

export const q = (s) => `'${s.replace(/'/g, "''")}'`;
