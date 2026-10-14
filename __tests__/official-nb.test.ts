import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { displayPrompt, getPromptDescription, hasAvailableFill, parseTextToLib } from '../lib';

// The official Norwegian stories (supabase/official/nb.md, turned into SQL by scripts/official-sql.mjs) only use
// blanks the Norwegian rules know, so every one gets a hint and wand words.
const raw = readFileSync(join(__dirname, '../../../supabase/official/nb.md'), 'utf8').replace(/\r\n/g, '\n');
const stories = raw
	.split(/^## /m)
	.slice(1)
	.map((block) => {
		const [title, ...rest] = block.split('\n');
		return { title: title.trim(), text: rest.filter((l) => !/^tags:/i.test(l)).join('\n') };
	});

describe('official Norwegian stories', () => {
	it('are there', () => expect(stories.length).toBeGreaterThan(10));

	it.each(stories.map((s) => [s.title, s.text]))('%s only uses known blanks', (_title, text) => {
		const labels = parseTextToLib(text).parsed_prompts.map((p) => displayPrompt(Object.keys(p)[0]));
		const unknown = labels.filter((label) => !getPromptDescription(label, 'nb') || !hasAvailableFill(label, 'nb'));
		expect(unknown).toEqual([]);
	});
});
