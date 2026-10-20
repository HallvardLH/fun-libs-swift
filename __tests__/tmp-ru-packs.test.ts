import { it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import { getPromptFill, parseTextToLib, storyText } from '../lib';

it('renders', () => {
	const file = process.env.RU_PACK ?? 'sports';
	const raw = readFileSync(join(__dirname, '../../../supabase/packs/ru', file + '.md'), 'utf8');
	let out = '';
	for (const block of raw.split(/^## /m).slice(1)) {
		const [title, ...rest] = block.split('\n');
		const lib = { ...parseTextToLib(rest.join('\n').trim()), language_code: 'ru' } as any;
		const answers = lib.parsed_prompts.map((p: any) => getPromptFill(Object.keys(p)[0], 'ru'));
		out += `## ${title}\n${storyText(lib, answers)}\n\n`;
	}
	require('fs').writeFileSync('/tmp/claude-0/-home-user-fun-libs-5/843210b7-f2be-5af8-b733-5077f72f7e02/scratchpad/ru-' + file + '.txt', out);
});
