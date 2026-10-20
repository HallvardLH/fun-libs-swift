import { it } from '@jest/globals';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseTextToLib, storyText } from '../lib';
import { CATEGORIES, parseEntry } from '../mr/words';
import { pluralOf } from '../mr/inflect';

const FILES = (process.env.MRFILES ?? 'sports').split(',');
const pick = (label: string, g: 'm' | 'f' | 'n', i: number) => {
	const plural = /अनेकवचन$/.test(label);
	const base = label.replace(/\s*अनेकवचन$/, '');
	const cat = CATEGORIES[base];
	if (!cat) return `??${label}`;
	if (cat.kind === 'noun') {
		const entries = cat.words.map(parseEntry).filter(Boolean) as any[];
		const e = entries.filter((x) => x.gender === g && !x.plural)[i % 3] ?? entries[i % entries.length];
		return plural ? pluralOf(e.word, null, e) : e.word;
	}
	return cat.words[(i + (g === 'f' ? 1 : g === 'n' ? 2 : 0)) % cat.words.length];
};
it('renders', () => {
	let out = '';
	for (const f of FILES) {
		const text = readFileSync(join(__dirname, `../../../supabase/packs/mr/${f}.md`), 'utf8');
		for (const block of text.split(/^## /m).slice(1)) {
			const [title, ...rest] = block.split('\n');
			const lib = { ...parseTextToLib(rest.join('\n')), language_code: 'mr' } as any;
			out += `\n######## ${title} (${lib.parsed_prompts.length})\n`;
			for (const g of ['m', 'f', 'n'] as const) {
				const answers = lib.parsed_prompts.map((p: any, i: number) => pick(Object.keys(p)[0].replace(/\s*\d+$/, ''), g, i));
				out += `--- ${g}\n` + storyText(lib, answers) + '\n';
			}
		}
	}
	writeFileSync('/tmp/claude-0/-home-user-fun-libs-5/843210b7-f2be-5af8-b733-5077f72f7e02/scratchpad/mr-b3-out.txt', out);
});
