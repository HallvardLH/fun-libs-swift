import { it } from '@jest/globals';
import { readFileSync, writeFileSync } from 'node:fs';
import { displayPrompt, getPromptFill, parseTextToLib, storyText } from '../lib';
it('renders', () => {
	let out = '';
	for (const f of ['sports', 'summer', 'thanksgiving', 'weddings']) {
		const blocks = readFileSync(`supabase/packs/ms/${f}.md`, 'utf8').split(/^## /m).slice(1);
		for (const b of blocks) {
			const [title, ...rest] = b.split('\n');
			const lib = { ...parseTextToLib(rest.join('\n')), language_code: 'ms' as const };
			const answers = lib.parsed_prompts.map((p) => getPromptFill(displayPrompt(Object.keys(p)[0]), 'ms'));
			out += `## ${title}\n${storyText(lib, answers)}\n`;
		}
	}
	writeFileSync('/tmp/claude-0/-home-user-fun-libs-5/843210b7-f2be-5af8-b733-5077f72f7e02/scratchpad/ms-b3-render.txt', out);
});
