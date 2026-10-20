// Swahili noun classes and the agreement prefixes that follow them: adjectives ("kitabu kikubwa", "mti mrefu", "nyumba ndefu"),
// possessives and the associative "-a" ("changu", "cha"), demonstratives ("hiki", "kile"), "-ote", "-enye", "amba-" and the subject
// prefix of verbs ("kilianguka"). Classes are the usual Bantu numbers: 1/2 m-wa (people and every animal), 3/4 m-mi, 5/6 ji-ma, 7/8 ki-vi,
// 9/10 n, 11 u, 15 ku, 16 pa.
import { CLASSES, NO_PLURAL, PLURALS } from './words';

export type NounClass = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 15 | 16;

interface Concord {
	/** Adjective prefix before a consonant ("N" is the nasal of classes 9/10). */
	adj: string;
	/** Possessives, "-a", "-ote": "w" + "angu" → "wangu". */
	pro: string;
	/** "-enye", "-enyewe": "mw" + "enye" → "mwenye". */
	enye: string;
	/** Subject prefix of a verb, and its negative. */
	sp: string;
	neg: string;
	/** Relative marker: "amba" + "cho". */
	rel: string;
	near: string;
	far: string;
	ref: string;
}

const CONCORDS: Record<NounClass, Concord> = {
	1: { adj: 'm', pro: 'w', enye: 'mw', sp: 'a', neg: 'ha', rel: 'ye', near: 'huyu', far: 'yule', ref: 'huyo' },
	2: { adj: 'wa', pro: 'w', enye: 'w', sp: 'wa', neg: 'hawa', rel: 'o', near: 'hawa', far: 'wale', ref: 'hao' },
	3: { adj: 'm', pro: 'w', enye: 'w', sp: 'u', neg: 'hau', rel: 'o', near: 'huu', far: 'ule', ref: 'huo' },
	4: { adj: 'mi', pro: 'y', enye: 'y', sp: 'i', neg: 'hai', rel: 'yo', near: 'hii', far: 'ile', ref: 'hiyo' },
	5: { adj: '', pro: 'l', enye: 'l', sp: 'li', neg: 'hali', rel: 'lo', near: 'hili', far: 'lile', ref: 'hilo' },
	6: { adj: 'ma', pro: 'y', enye: 'y', sp: 'ya', neg: 'haya', rel: 'yo', near: 'haya', far: 'yale', ref: 'hayo' },
	7: { adj: 'ki', pro: 'ch', enye: 'ch', sp: 'ki', neg: 'haki', rel: 'cho', near: 'hiki', far: 'kile', ref: 'hicho' },
	8: { adj: 'vi', pro: 'vy', enye: 'vy', sp: 'vi', neg: 'havi', rel: 'vyo', near: 'hivi', far: 'vile', ref: 'hivyo' },
	9: { adj: 'N', pro: 'y', enye: 'y', sp: 'i', neg: 'hai', rel: 'yo', near: 'hii', far: 'ile', ref: 'hiyo' },
	10: { adj: 'N', pro: 'z', enye: 'z', sp: 'zi', neg: 'hazi', rel: 'zo', near: 'hizi', far: 'zile', ref: 'hizo' },
	11: { adj: 'm', pro: 'w', enye: 'w', sp: 'u', neg: 'hau', rel: 'o', near: 'huu', far: 'ule', ref: 'huo' },
	15: { adj: 'ku', pro: 'kw', enye: 'kw', sp: 'ku', neg: 'haku', rel: 'ko', near: 'huku', far: 'kule', ref: 'huko' },
	16: { adj: 'pa', pro: 'p', enye: 'p', sp: 'pa', neg: 'hapa', rel: 'po', near: 'hapa', far: 'pale', ref: 'hapo' },
};
/** Classes whose forms a writer may use for an agreeing word; the locative ones are left out ("kwa", "hapa", "kule" are common words). */
const WRITTEN_CLASSES: NounClass[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

/** Adjective stems that take the noun's prefix ("-kubwa" → "kikubwa", "mkubwa", "makubwa"), with the numbers that do. */
export const ADJECTIVE_STEMS = (
	'kubwa, dogo, zuri, baya, refu, fupi, nene, embamba, zito, epesi, pana, gumu, eupe, eusi, ekundu, pya, zee, changa, kongwe, tamu, chungu, kali, chafu, kavu, bichi, ' +
	'bivu, bovu, tupu, zima, ingi, chache, ingine, ema, erevu, vivu, pole, nono, kuukuu, moja, wili, tatu, nne, tano, nane'
).split(', ');

const vowels = (s: string) => (s.match(/[aeiou]/g) ?? []).length;

/** The nasal prefix of classes 9/10: "dogo" → "ndogo", "baya" → "mbaya", "refu" → "ndefu", "wili" → "mbili", "eupe" → "nyeupe", "kubwa" stays. */
function nasal(stem: string): string {
	if (stem === 'ema') return 'njema';
	if (/^[aeiou]/.test(stem)) return `ny${stem}`;
	if (/^[dgjz]/.test(stem)) return `n${stem}`;
	if (/^[bv]/.test(stem)) return `m${stem}`;
	if (/^[lr]/.test(stem)) return `nd${stem.slice(1)}`;
	if (/^w/.test(stem)) return `mb${stem.slice(1)}`;
	if (/^p/.test(stem) && vowels(stem) === 1) return `m${stem}`;
	return stem;
}

/** An adjective stem with the prefix of a class: ("kubwa", 7) → "kikubwa", ("eupe", 1) → "mweupe", ("ingi", 6) → "mengi", ("pya", 5) → "jipya". */
export function adjectiveForm(stem: string, cls: NounClass): string {
	const v = stem[0];
	if (/[aeiou]/.test(v)) {
		const front = v === 'e' || v === 'i';
		switch (cls) {
			case 1:
			case 3:
			case 11:
				return `mw${stem}`;
			case 2:
				return front ? `we${stem.slice(1)}` : `wa${stem}`;
			case 4:
				return v === 'i' ? `m${stem}` : v === 'e' ? `my${stem}` : `mi${stem}`;
			case 5:
				return `j${stem}`;
			case 6:
				return front ? `me${stem.slice(1)}` : `ma${stem}`;
			case 7:
				return v === 'i' ? `k${stem}` : `ch${stem}`;
			case 8:
				return v === 'i' ? `v${stem}` : `vy${stem}`;
			case 9:
			case 10:
				return nasal(stem);
			case 15:
				return `kw${stem}`;
			case 16:
				return front ? `pe${stem.slice(1)}` : `pa${stem}`;
		}
	}
	if (cls === 9 || cls === 10) return nasal(stem);
	if (cls === 5) return vowels(stem) === 1 ? `ji${stem}` : stem;
	return CONCORDS[cls].adj + stem;
}

/** Every form of the known adjective stems, back to the stem: "kikubwa" → "kubwa", "nyeupe" → "eupe", "mbili" → "wili". */
const ADJECTIVE_FORMS = new Map<string, string>();
for (const stem of ADJECTIVE_STEMS) {
	for (const cls of WRITTEN_CLASSES) if (!ADJECTIVE_FORMS.has(adjectiveForm(stem, cls))) ADJECTIVE_FORMS.set(adjectiveForm(stem, cls), stem);
	if (!ADJECTIVE_FORMS.has(stem)) ADJECTIVE_FORMS.set(stem, stem);
}

/** The stem of a variable adjective in any class, or null for an invariable or unknown word ("safi", "ghali", "kijani"). */
export const adjectiveStem = (word: string): string | null => ADJECTIVE_FORMS.get(word.toLowerCase().replace(/^-/, '')) ?? null;

export type ConcordType = 'assoc' | 'poss' | 'ote' | 'enye' | 'amba' | 'near' | 'far' | 'ref';
export interface ConcordWord {
	type: ConcordType;
	stem: string;
}

/** A concord word in a class: ("assoc", "a", 7) → "cha", ("poss", "angu", 5) → "langu", ("near", "", 7) → "hiki". */
export function concordForm({ type, stem }: ConcordWord, cls: NounClass): string {
	const c = CONCORDS[cls];
	switch (type) {
		case 'assoc':
			return `${c.pro}a`;
		case 'poss':
			return c.pro + stem;
		case 'ote':
			return `${c.pro}ote`;
		case 'enye':
			return c.enye + stem;
		case 'amba':
			return `amba${c.rel}`;
		default:
			return c[type];
	}
}

const CONCORD_TYPES: ConcordWord[] = [
	{ type: 'assoc', stem: 'a' },
	...['angu', 'ako', 'ake', 'etu', 'enu', 'ao'].map((stem) => ({ type: 'poss' as const, stem })),
	{ type: 'ote', stem: 'ote' },
	{ type: 'enye', stem: 'enye' },
	{ type: 'enye', stem: 'enyewe' },
	{ type: 'amba', stem: '' },
	{ type: 'near', stem: '' },
	{ type: 'far', stem: '' },
	{ type: 'ref', stem: '' },
];
/** Words that look like a concord but are mostly something else: "hivi" (like this). */
const NOT_CONCORDS = new Set(['hivi']);
const CONCORD_WORDS = new Map<string, ConcordWord>();
for (const cls of WRITTEN_CLASSES) {
	for (const t of CONCORD_TYPES) {
		const w = concordForm(t, cls);
		if (!NOT_CONCORDS.has(w) && !CONCORD_WORDS.has(w)) CONCORD_WORDS.set(w, t);
	}
}

/** What kind of agreeing word this is, in any class: "changu" → possessive "-angu", "ile" → far demonstrative. Null when it isn't one. */
export const concordWord = (word: string): ConcordWord | null => CONCORD_WORDS.get(word.toLowerCase()) ?? null;

/** A verb a writer wrote for a noun blank, in the class 9/10 (i-, zi-) or class 1/2 (a-, wa-) form. */
export interface Verb {
	/** True for a/wa (class 1/2), which only agree when the blank is the subject. */
	personal: boolean;
	negative: boolean;
	tam: string;
	/** A relative marker after the tense ("iliyo-", "aliye-"), with "ka" after "ta" ("itakayo-"). */
	relative: string;
	rest: string;
	/** -ko/-po/-mo "is at": class 1 "yuko". */
	located: boolean;
	/** "-kuwa"/"-wa": an adjective after it still describes the noun. */
	copula: boolean;
}

const TAM = '(mesha|ngali|nge|na|li|ta|me|ki|ka)';
const AFFIRMATIVE = new RegExp(`^(a|wa|i|zi)${TAM}(.*)$`);
const OWN_RELATIVE: Record<string, string> = { a: 'ye', i: 'yo', zi: 'zo' };
/** Words that parse like a verb but aren't: "akili", "walimu", "wakati". */
const NOT_VERBS = new Set(
	'akili, akina, anasa, ili, wali, walimu, wanafunzi, wanawake, wanaume, wanasayansi, wanamuziki, wanajeshi, wakati, wakili, watalii, hakuna, habari, hatari, hadithi, harusi, halisi, hazina, ikulu'.split(', '),
);

const isCopula = (tam: string, rest: string) => rest === 'kuwa' || rest.startsWith('onekan') || ((tam === 'ka' || tam === 'ki') && rest === 'wa');

/** Reads a verb written with an i-, zi-, a- or wa- subject prefix: "ilianguka", "haipendi", "iko", "ina", "aliyekuja". Null for anything else. */
export function parseVerb(word: string): Verb | null {
	const w = word.toLowerCase();
	if (NOT_VERBS.has(w)) return null;
	const base = { negative: false, tam: '', relative: '', rest: '', located: false, copula: false };
	let m = w.match(/^(yu|wa|i|zi)(ko|po|mo)$/);
	if (m) return { ...base, personal: m[1] === 'yu' || m[1] === 'wa', tam: m[2], located: true };
	m = w.match(/^(a|wa|i|zi)na$/);
	if (m) return { ...base, personal: m[1] === 'a' || m[1] === 'wa', tam: 'na' };
	m = w.match(AFFIRMATIVE);
	if (m && m[3].length >= 2) {
		const [, sp, tam, after] = m;
		let rest = after;
		let relative = '';
		const own = OWN_RELATIVE[sp];
		const rel = own && /^(li|na|ta)$/.test(tam) ? rest.match(new RegExp(`^(${tam === 'ta' ? 'ka' : ''})${own}(.{2,})$`)) : null;
		if (rel) {
			relative = rel[1] + own;
			rest = rel[2];
		}
		return { ...base, personal: sp === 'a' || sp === 'wa', tam, relative, rest, copula: isCopula(tam, rest) };
	}
	m = w.match(/^(hawa|hazi|hai)(.{2,})$/) ?? w.match(/^(ha)((?:ku|ta|ja).{2,}|na|yuko|yupo|yumo|[^aeiouw].{2,}i)$/);
	if (m) {
		const located = /^(yu)?(ko|po|mo)$/.test(m[2]);
		const rest = located ? m[2].replace(/^yu/, '') : m[2];
		return { ...base, personal: m[1] === 'ha' || m[1] === 'hawa', negative: true, rest, located, copula: rest === 'kuwa' };
	}
	return null;
}

/** A parsed verb with the subject prefix of a class: ("ilianguka", 7) → "kilianguka", ("haina", 1) → "hana", ("iko", 1) → "yuko". */
export function verbForm(v: Verb, cls: NounClass): string {
	const c = CONCORDS[cls];
	if (v.negative) return v.located && cls === 1 ? `hayu${v.rest}` : c.neg + v.rest;
	const sp = v.located && cls === 1 ? 'yu' : c.sp;
	const relative = v.relative ? v.relative.replace(/(ye|yo|zo)$/, c.rel) : '';
	return sp + v.tam + relative + v.rest;
}

const SUBJECT_PREFIXES: Record<string, NounClass> = { a: 1, wa: 2, u: 3, i: 9, li: 5, ya: 6, ki: 7, vi: 8, zi: 10, ku: 15, pa: 16 };
const NEGATIVE_PREFIXES: Record<string, NounClass> = { ha: 1, hawa: 2, hau: 3, hai: 9, hali: 5, haya: 6, haki: 7, havi: 8, hazi: 10, haku: 15, hapa: 16 };

/** The class of the subject of a written "to be" verb, for an adjective after it: "kilikuwa" → 7, "alikuwa" → 1, "hazikuwa" → 10. */
export function copulaClass(word: string): NounClass | null {
	const w = word.toLowerCase();
	const m = w.match(/^(wa|a|u|i|li|ya|ki|vi|zi|ku|pa)(li|ta|me|na|nge)(kuwa|onekana)$/) ?? w.match(/^(wa|a|u|i|li|ya|ki|vi|zi|ku|pa)(ka|ki)wa$/);
	if (m) return SUBJECT_PREFIXES[m[1]];
	const n = w.match(/^(hawa|hau|hai|hali|haya|haki|havi|hazi|haku|hapa|ha)kuwa$/);
	return n ? NEGATIVE_PREFIXES[n[1]] : null;
}

/** The class of a thing (not a person or an animal) from the word list and its prefix: "kitabu" → 7, "mti" → 3, "gari" → 5, "ndizi" → 9. */
export function thingClass(word: string): NounClass {
	const w = word.toLowerCase().replace(/’/g, "'");
	const known = CLASSES[w];
	if (known) return known as NounClass;
	if (/^mw[aeiou]|^mu[^aeiou]/.test(w)) return 3;
	if (/^m[bv]/.test(w)) return 9;
	if (/^mi[^aeiou]/.test(w)) return 4;
	if (/^m[^aeiouyw]/.test(w)) return 3;
	if (/^v[iy]/.test(w)) return 8;
	if (/^ki/.test(w)) return 7;
	if (/^ma/.test(w)) return 6;
	if (/^ji[^aeiou]/.test(w)) return 5;
	if (/^u|^w[aeiou]/.test(w)) return 11;
	if (/^ku/.test(w) && /a$/.test(w) && w.length >= 6) return 15;
	return 9;
}

/** The plural class of a singular one: 1 → 2, 7 → 8, 11 → 10. */
export function pluralClass(cls: NounClass): NounClass {
	const plural: Partial<Record<NounClass, NounClass>> = { 1: 2, 3: 4, 5: 6, 7: 8, 9: 10, 11: 10 };
	return plural[cls] ?? cls;
}

export const isPluralClass = (cls: NounClass) => cls === 2 || cls === 4 || cls === 6 || cls === 8 || cls === 10;

const keepCase = (original: string, word: string) => (/^\p{Lu}/u.test(original) ? word.charAt(0).toUpperCase() + word.slice(1) : word);

/** The plural of one noun of a class: "kitabu" → "vitabu", "mti" → "miti", "gari" → "magari", "ufunguo" → "funguo", "mtoto" → "watoto". */
export function pluralWord(word: string, cls: NounClass): string {
	const w = word.toLowerCase();
	if (PLURALS[w]) return keepCase(word, PLURALS[w]);
	if (NO_PLURAL.has(w)) return word;
	let p = w;
	switch (cls) {
		case 1:
			if (/^mw[aeiou]/.test(w)) p = w.startsWith('mwa') ? w.slice(1) : `wa${w.slice(2)}`;
			else if (/^mu[aeiou]/.test(w)) p = `wa${w.slice(2)}`;
			else if (/^m[^aeiouybv]/.test(w)) p = `wa${w.slice(1)}`;
			else if (/^ki/.test(w)) p = `vi${w.slice(2)}`;
			else if (/^ch[aeiou]/.test(w)) p = `vy${w.slice(2)}`;
			break;
		case 3:
			if (/^mw[aeiou]|^mu/.test(w)) p = `mi${w.slice(2)}`;
			else if (/^m/.test(w)) p = `mi${w.slice(1)}`;
			break;
		case 5:
			p = `ma${w}`;
			break;
		case 7:
			if (/^ki/.test(w)) p = `vi${w.slice(2)}`;
			else if (/^ch/.test(w)) p = `vy${w.slice(2)}`;
			break;
		case 11: {
			const r = w.replace(/^u|^w(?=[aeiou])/, '');
			if (/^[aeiou]/.test(r)) p = `ny${r}`;
			else if (/^[dgjz]/.test(r)) p = `n${r}`;
			else if (/^[bv]/.test(r)) p = `m${r}`;
			else if (/^[lr]/.test(r)) p = `nd${r.slice(1)}`;
			else p = r;
			break;
		}
	}
	return keepCase(word, p);
}
