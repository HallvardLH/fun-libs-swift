import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { displayPrompt, getPromptDescription, hasAvailableFill, parseTextToLib, type GameLanguage } from '../lib';

// The official stories (supabase/official/<language>.md, turned into SQL by scripts/official-sql.mjs) only use blanks
// that language's rules know, so every one gets a hint and wand words.
const LANGUAGES: { code: Exclude<GameLanguage, 'en'>; name: string }[] = [
	{ code: 'nb', name: 'Norwegian' },
	{ code: 'es', name: 'Spanish' },
	{ code: 'de', name: 'German' },
	{ code: 'pt', name: 'Portuguese' },
	{ code: 'fr', name: 'French' },
	{ code: 'sv', name: 'Swedish' },
	{ code: 'da', name: 'Danish' },
	{ code: 'it', name: 'Italian' },
	{ code: 'nl', name: 'Dutch' },
	{ code: 'hi', name: 'Hindi' },
	{ code: 'zh', name: 'Chinese' },
	{ code: 'ja', name: 'Japanese' },
	{ code: 'id', name: 'Indonesian' },
	{ code: 'ko', name: 'Korean' },
	{ code: 'vi', name: 'Vietnamese' },
	{ code: 'tr', name: 'Turkish' },
	{ code: 'bn', name: 'Bengali' },
	{ code: 'ru', name: 'Russian' },
	{ code: 'pl', name: 'Polish' },
	{ code: 'uk', name: 'Ukrainian' },
	{ code: 'th', name: 'Thai' },
	{ code: 'mr', name: 'Marathi' },
	{ code: 'ta', name: 'Tamil' },
	{ code: 'te', name: 'Telugu' },
	{ code: 'fil', name: 'Filipino' },
	// Swahili isn't finished: supabase/official/sw.md has no stories yet (see TODO.md).
	{ code: 'ms', name: 'Malay' },
];

for (const { code, name } of LANGUAGES) {
	const raw = readFileSync(join(__dirname, `../../../supabase/official/${code}.md`), 'utf8').replace(/\r\n/g, '\n');
	const stories = raw
		.split(/^## /m)
		.slice(1)
		.map((block) => {
			const [title, ...rest] = block.split('\n');
			return { title: title.trim(), text: rest.filter((l) => !/^tags:/i.test(l)).join('\n') };
		});

	describe(`official ${name} stories`, () => {
		it('are there', () => expect(stories.length).toBeGreaterThan(10));

		it.each(stories.map((s) => [s.title, s.text]))('%s only uses known blanks', (_title, text) => {
			const labels = parseTextToLib(text).parsed_prompts.map((p) => displayPrompt(Object.keys(p)[0]));
			const unknown = labels.filter((label) => !getPromptDescription(label, code) || !hasAvailableFill(label, code));
			expect(unknown).toEqual([]);
		});
	});
}
