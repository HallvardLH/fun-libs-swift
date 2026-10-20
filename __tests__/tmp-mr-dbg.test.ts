import { it, jest } from '@jest/globals';
jest.mock('../te', () => ({ describe: () => '', fill: () => '', agree: () => undefined }));
import { CATEGORIES, bare, parseEntry } from '../mr/words';
import { pluralOf, stemOf, pluralStemOf } from '../mr/inflect';
it('dbg', () => {
	const out: string[] = [];
	for (const [k, c] of Object.entries(CATEGORIES).slice(19)) {
		const ex = c.hint.split(':')[1]?.replace(/[.!]$/, '').split(', ').map((s) => s.trim()) ?? [];
		const first = c.words.slice(0, 3).map(bare);
		if (ex.join('|') !== first.join('|')) out.push(`HINT ${k}: ${ex.join(',')} vs ${first.join(',')}`);
		if (c.kind === 'noun') for (const w of c.words) { const e = parseEntry(w); if (!e) out.push('BAD ' + w); else out.push(`${e.word} ${e.gender}${e.plural?'p':''} → ${stemOf(e.word, e.gender, e)} | pl ${pluralOf(e.word, e.gender, e)} | ${pluralStemOf(e.word, e.gender, e)}`); }
	}
	console.log(out.join('\n'));
});
