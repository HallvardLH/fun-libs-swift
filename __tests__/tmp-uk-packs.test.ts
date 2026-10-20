import { it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import { parseTextToLib, storyText } from '../lib';
import { CATEGORIES } from '../uk/words';

const file = process.env.UKPACK ?? 'sports';
it('render', () => {
	const md = readFileSync(join(__dirname, `../../../supabase/packs/uk/${file}.md`), 'utf8');
	const parts = md.split(/^## /m).slice(1);
	const out: string[] = [];
	for (const p of parts) {
		const [title, ...rest] = p.split('\n');
		const text = rest.join('\n').trim();
		const lib = { ...parseTextToLib(text), language_code: 'uk' } as any;
		const answers = lib.parsed_prompts.map((pr: any, i: number) => {
			const label = Object.keys(pr)[0].toLowerCase().replace(/\s*\d+$/, '').replace(/^\{.\}/, '').replace(/\s*\d+$/, '').replace(/ мн\.$/, '');
			const c = CATEGORIES[label];
			return c ? c.words[(i * 7 + 3) % c.words.length] : 'X';
		});
		out.push(`## ${title} (${lib.parsed_prompts.length})\n${storyText(lib, answers)}`);
	}
	console.log(out.join('\n\n'));
});
