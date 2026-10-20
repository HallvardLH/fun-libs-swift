import { describe, expect, it } from '@jest/globals';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { displayPrompt, getPromptDescription, hasAvailableFill, parseTextToLib, type GameLanguage } from '../lib';

// The story packs (supabase/packs/<pack>.md for English, supabase/packs/<language>/<pack>.md for the rest, turned into SQL by
// scripts/packs-sql.mjs) only use blanks that language's rules know, so every one gets a hint and wand words.
const ROOT = join(__dirname, '../../../supabase/packs');
const LANGUAGES: { code: GameLanguage; dir: string }[] = [
	{ code: 'en', dir: ROOT },
	...(['nb', 'es', 'de', 'pt', 'fr', 'sv', 'da', 'it', 'nl', 'hi', 'zh', 'ja', 'id', 'ko', 'vi', 'tr', 'bn', 'ru', 'pl', 'uk', 'th', 'mr', 'ta', 'te', 'fil', 'sw', 'ms'] as const).map((code) => ({ code, dir: join(ROOT, code) })),
];

for (const { code, dir } of LANGUAGES) {
	if (!existsSync(dir)) continue;
	for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
		const stories = readFileSync(join(dir, file), 'utf8')
			.replace(/\r\n/g, '\n')
			.split(/^## /m)
			.slice(1)
			.map((block) => {
				const [title, ...rest] = block.split('\n');
				return { title: title.trim(), text: rest.join('\n') };
			});

		describe(`${code} pack ${file}`, () => {
			it('has 15 stories', () => expect(stories.length).toBe(15));

			it.each(stories.map((s) => [s.title, s.text]))('%s only uses known blanks', (_title, text) => {
				const labels = parseTextToLib(text).parsed_prompts.map((p) => displayPrompt(Object.keys(p)[0]));
				const unknown = labels.filter((label) => !getPromptDescription(label, code) || !hasAvailableFill(label, code));
				expect(unknown).toEqual([]);
			});
		});
	}
}
