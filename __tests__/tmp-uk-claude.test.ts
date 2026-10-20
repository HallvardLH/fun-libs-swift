import { it } from '@jest/globals';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getPromptFill, parseTextToLib, storyText, displayPrompt } from '../lib';
it('renders', () => {
	const files = (process.env.UKFILES ?? 'halloween').split(',');
	let out = '';
	for (const f of files) {
		const md = readFileSync(join(__dirname, '../../../supabase/packs/uk', f + '.md'), 'utf8');
		for (const block of md.split(/^## /m).slice(1)) {
			const [title, ...rest] = block.split('\n');
			const lib = { ...parseTextToLib(rest.join('\n')), language_code: 'uk' as const };
			const answers = lib.parsed_prompts.map((p) => getPromptFill(displayPrompt(Object.keys(p)[0]), 'uk'));
			out += `## ${title} [${lib.parsed_prompts.length}]\n${storyText(lib as never, answers)}\n\n`;
		}
	}
	writeFileSync('/tmp/claude-0/-home-user-fun-libs-5/843210b7-f2be-5af8-b733-5077f72f7e02/scratchpad/uk-render.txt', out);
});
