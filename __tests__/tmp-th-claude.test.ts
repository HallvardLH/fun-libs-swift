import { it } from '@jest/globals';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { displayPrompt, getPromptFill, parseTextToLib, storyText } from '../lib';

it('renders', () => {
	let out = '';
	for (const f of ['halloween', 'historic', 'newyear', 'romance', 'scifi']) {
		const p = join(__dirname, '../../../supabase/packs/th', f + '.md');
		if (!existsSync(p)) continue;
		for (const block of readFileSync(p, 'utf8').split(/^## /m).slice(1)) {
			const [title, ...rest] = block.split('\n');
			const lib = { ...parseTextToLib(rest.join('\n')), language_code: 'th' as const };
			const answers = lib.parsed_prompts.map((pr, i) => {
				const label = displayPrompt(Object.keys(pr)[0]);
				if (i === 1 && label === 'สัตว์') return 'แมวตัวหนึ่ง';
				if (label === 'ยี่ห้อ') return 'Nike';
				return getPromptFill(label, 'th');
			});
			out += `## ${title} [${lib.parsed_prompts.length}]\n${storyText(lib, answers)}\n`;
		}
	}
	writeFileSync('/tmp/claude-0/-home-user-fun-libs-5/843210b7-f2be-5af8-b733-5077f72f7e02/scratchpad/th-render.txt', out);
});
