import { it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseTextToLib, storyText } from '../lib';

it('renders', () => {
	const ans = ['மரம்', 'வீடு', 'பூனை', 'ராஜு', 'கேக்', 'Pizza', 'அம்மா', 'ஆறு', 'பசு', 'கண்'];
	let out = '';
	for (const f of ['sports', 'summer', 'thanksgiving', 'weddings']) {
		const blocks = readFileSync(join(__dirname, `../../../supabase/packs/ta/${f}.md`), 'utf8').split(/^## /m).slice(1);
		for (const b of blocks) {
			const text = b.split('\n').slice(1).join('\n');
			const lib = { ...parseTextToLib(text), language_code: 'ta' as const };
			const answers = lib.parsed_prompts.map((_p, i) => ans[i % ans.length]);
			out += '## ' + b.split('\n')[0] + '\n' + storyText(lib, answers).normalize('NFC') + '\n\n';
		}
	}
	require('fs').writeFileSync('/tmp/claude-0/-home-user-fun-libs-5/843210b7-f2be-5af8-b733-5077f72f7e02/scratchpad/ta-b3-out.txt', out);
});
