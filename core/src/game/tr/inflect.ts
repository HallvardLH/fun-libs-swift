// Turkish word forms: case and plural endings glued to a blank follow the answer's vowel harmony and last sound ("(Yer)de" with "okul" →
// "okulda", "(Hayvan)ı" with "kedi" → "kediyi", "(İsim)e" with "Ali" → "Ali'ye"), and endings glued to a verb blank go on the infinitive
// ("(Fiil)e başladı" with "dans etmek" → "dans etmeye başladı").

/** Lowercase with the Turkish dotted and dotless i (İ → i, I → ı), without relying on the engine's locale support. */
const lower = (s: string) => s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
const VOWELS = 'aeıioöuü';
const BACK = new Set(['a', 'ı', 'o', 'u']);
const ROUND = new Set(['o', 'ö', 'u', 'ü']);
/** Voiceless consonants: after them d → t ("kitapta", "kitaptan"). */
const VOICELESS = new Set(['ç', 'f', 'h', 'k', 'p', 's', 'ş', 't']);

/** The last vowel of a word, the one the endings harmonise with. */
function lastVowel(word: string): string | null {
	const w = lower(word);
	for (let i = w.length - 1; i >= 0; i--) if (VOWELS.includes(w[i])) return w[i];
	return null;
}

const twoWay = (v: string) => (BACK.has(v) ? 'a' : 'e');
const fourWay = (v: string) => (BACK.has(v) ? (ROUND.has(v) ? 'u' : 'ı') : ROUND.has(v) ? 'ü' : 'i');

type Case = 'loc' | 'abl' | 'dat' | 'acc' | 'gen' | 'with';

/** Reads endings like "de", "ları", "lerden", "yı", "nin", "yla" (in any harmony form) into plural + case + what follows. */
function readEnding(text: string): { plural: boolean; case: Case | null; length: number } | null {
	const m = text.match(/^(l[ae]r)?(y?l[ae]|[dt][ae]n|[dt][ae]|n?[ıiuü]n|y?[ıiuü]|y?[ae])?(?![a-zçğıöşü])/i);
	if (!m || !m[0]) return null;
	const [, plural, ending] = m;
	let c: Case | null = null;
	if (ending) {
		if (/^y?l[ae]$/i.test(ending)) c = 'with';
		else if (/^[dt][ae]n$/i.test(ending)) c = 'abl';
		else if (/^[dt][ae]$/i.test(ending)) c = 'loc';
		else if (/^n?[ıiuü]n$/i.test(ending)) c = 'gen';
		else if (/^y?[ıiuü]$/i.test(ending)) c = 'acc';
		else c = 'dat';
	}
	return { plural: !!plural, case: c, length: m[0].length };
}

/** A final p, ç or k in a word of more than one syllable softens before a vowel: "kitap" → "kitabı", "köpek" → "köpeği". */
function soften(word: string): string {
	const syllables = [...lower(word)].filter((c) => VOWELS.includes(c)).length;
	if (syllables < 2) return word;
	if (/nk$/.test(word)) return `${word.slice(0, -1)}g`;
	const map: Record<string, string> = { p: 'b', ç: 'c', k: 'ğ' };
	const last = word.at(-1)!;
	return map[last] ? word.slice(0, -1) + map[last] : word;
}

/**
 * The answer with the endings the story glued to it, made to fit: "okul" + "de" → "okulda", "kitap" + "ı" → "kitabı", "kedi" + "e" → "kediye",
 * "Ali" + "e" → "Ali'ye" (proper names take an apostrophe). Returns null when the text after the blank doesn't start with an ending.
 */
export function attach(answer: string, after: string, proper: boolean): { answer: string; after: string } | null {
	const text = after.replace(/^['’]/, '');
	const ending = readEnding(text);
	if (!ending) return null;
	const word = answer.trim();
	let v = lastVowel(word);
	if (!v) return null;
	let stem = '';
	let lastChar = lower(word).at(-1)!;
	let vowelFinal = VOWELS.includes(lastChar);
	if (ending.plural) {
		stem += `l${twoWay(v)}r`;
		v = twoWay(v);
		lastChar = 'r';
		vowelFinal = false;
	}
	let suffix = stem;
	let soft = false;
	switch (ending.case) {
		case 'loc':
			suffix += `${VOICELESS.has(lastChar) ? 't' : 'd'}${twoWay(v)}`;
			break;
		case 'abl':
			suffix += `${VOICELESS.has(lastChar) ? 't' : 'd'}${twoWay(v)}n`;
			break;
		case 'dat':
			suffix += `${vowelFinal ? 'y' : ''}${twoWay(v)}`;
			soft = !vowelFinal && !ending.plural;
			break;
		case 'acc':
			suffix += `${vowelFinal ? 'y' : ''}${fourWay(v)}`;
			soft = !vowelFinal && !ending.plural;
			break;
		case 'gen':
			suffix += `${vowelFinal ? 'n' : ''}${fourWay(v)}n`;
			soft = !vowelFinal && !ending.plural;
			break;
		case 'with':
			suffix += `${vowelFinal ? 'y' : ''}l${twoWay(v)}`;
			break;
	}
	const base = soft && !proper ? soften(word) : word;
	return { answer: proper ? `${base}'${suffix}` : base + suffix, after: text.slice(ending.length) };
}

/**
 * An infinitive with an ending glued to it: "dans etmek" + "e" → "dans etmeye", + "i" → "dans etmeyi", + "ten" → "dans etmekten".
 * Returns null when the ending isn't one of those.
 */
export function attachToVerb(verb: string, after: string): { answer: string; after: string } | null {
	const m = verb.trim().match(/^(.*m)([ae])k$/i);
	const ending = readEnding(after);
	if (!m || !ending || ending.plural) return null;
	const [, head, a] = m;
	const v = a.toLowerCase();
	const forms: Partial<Record<Case, string>> = { dat: `${head}${v}y${v}`, acc: `${head}${v}y${v === 'a' ? 'ı' : 'i'}`, abl: `${head}${v}kt${v}n`, with: `${head}${v}kl${v}` };
	const answer = ending.case ? forms[ending.case] : undefined;
	return answer ? { answer, after: after.slice(ending.length) } : null;
}
