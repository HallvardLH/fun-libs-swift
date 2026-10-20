import { it } from '@jest/globals';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { displayPrompt, getPromptFill, parseTextToLib, storyText } from '../lib';

it('renders', () => {
	const file = process.env.UKPACK ?? 'animals';
	const raw = readFileSync(join(__dirname, '../../../supabase/packs/uk', file + '.md'), 'utf8');
	const out: string[] = [];
	for (const block of raw.split(/^## /m).slice(1)) {
		const [title, ...rest] = block.split('\n');
		const lib = { ...parseTextToLib(rest.join('\n')), language_code: 'uk' as const };
		const answers = lib.parsed_prompts.map((p) => getPromptFill(displayPrompt(Object.keys(p)[0]), 'uk'));
		out.push('## ' + title + '\n' + storyText(lib as any, answers));
	}
	writeFileSync(process.env.UKOUT ?? '/tmp/out.txt', out.join('\n'));
});
