// Dutch word forms: noun gender (de/het) and plurals, determiner pairs (de/het, deze/dit, die/dat, elke/elk…) and adjective
// endings (groot → grote, but "een groot huis"), including the spelling changes (dik → dikke, groot → grote, lief → lieve).
import { NOUNS, PLURALS, type Gender } from './words';

// ----- Spelling -----

const INVARIABLE_ADJECTIVES = new Set(['roze', 'lila', 'beige', 'prima', 'extra', 'super', 'gratis', 'open', 'eigen', 'rechts', 'links', 'oranje', 'bordeaux']);
/** Unstressed endings: no doubling of the last consonant ("lekker" → "lekkere", "gezellig" → "gezellige"). */
const UNSTRESSED = /(?:.{3}(?:el|er|em)|ig|eur|ing|isch|baar)$/;

/** A word with -e added the Dutch way: "dik" → "dikke", "groot" → "grote", "lief" → "lieve", "boos" → "boze", "zwart" → "zwarte". */
export function withE(word: string): string {
	const w = word.toLowerCase();
	if (/e$/.test(w)) return w;
	const m = w.match(/^(.*?)(ij|[aeiouáéëï]+)([^aeiouáéëï]*)$/);
	if (!m) return `${w}e`;
	const [, start, vowels, tail] = m;
	if (tail === '') return `${w}e`;
	if (tail.length > 1) return `${w}e`;
	if (UNSTRESSED.test(w)) return `${w}e`;
	const long = vowels.length > 1;
	const halved = /^(aa|ee|oo|uu)$/.test(vowels) ? vowels[0] : vowels;
	const end = tail === 's' && long ? 'z' : tail === 'f' && long ? 'v' : tail;
	if (!long) return /^[wjvz]$/.test(tail) ? `${w}e` : `${w}${tail}e`;
	return `${start}${halved}${end}e`;
}

/** The ending an adjective takes before a noun when it needs one: "groot" → "grote". */
export function weakOf(adjective: string): string {
	const w = adjective.toLowerCase();
	const irregular: Record<string, string> = { grof: 'grove', ver: 'verre', moe: 'moede' };
	if (irregular[w]) return irregular[w];
	if (INVARIABLE_ADJECTIVES.has(w) || /[^eo]en$/.test(w) || /[aoé]$/.test(w)) return w;
	return withE(w);
}

/** Applies `form` to the last word of an answer, keeping the player's capitalisation of the first letter. */
export function inflectLastWord(answer: string, form: (word: string) => string): string {
	const m = answer.match(/^(.*?)([\p{L}-]+)(\P{L}*)$/u);
	if (!m) return answer;
	const [, before, word, after] = m;
	if (!/^[a-zéëï-]+$/i.test(word)) return answer;
	const inflected = form(word);
	const cased = word[0] === word[0].toUpperCase() ? inflected[0].toUpperCase() + inflected.slice(1) : inflected;
	return before + cased + after;
}

// ----- Nouns -----

const lastWord = (answer: string) => answer.trim().toLowerCase().split(/\s+/).at(-1) ?? '';

/** The longest known noun at the end of a compound: "chocoladetaart" → "taart". */
function compoundTail(word: string): string | null {
	for (let i = 2; i <= word.length - 3; i++) {
		const tail = word.slice(i);
		if (NOUNS[tail]) return tail;
	}
	return null;
}

const PLURAL_OF = new Set(Object.values(PLURALS));
const REVERSE: Record<string, string> = {};
for (const [singular, plural] of Object.entries(PLURALS)) if (!REVERSE[plural] || plural !== singular) REVERSE[plural] = singular;

/** Singular guesses for a plural ending in -en or -s: "honden" → "hond", "katten" → "kat", "bomen" → "boom", "huizen" → "huis". */
export function singularCandidates(w: string): string[] {
	const out: string[] = [];
	const add = (b: string) => {
		out.push(b);
		if (/z$/.test(b)) out.push(`${b.slice(0, -1)}s`);
		if (/v$/.test(b)) out.push(`${b.slice(0, -1)}f`);
	};
	if (w.endsWith('eren')) add(w.slice(0, -4));
	if (w.endsWith('en')) {
		const stem = w.slice(0, -2);
		add(stem);
		if (/([^aeiou])\1$/.test(stem)) add(stem.slice(0, -1));
		const m = stem.match(/^(.*?)([aeiou])([^aeiou])$/);
		if (m) {
			add(`${m[1]}${m[2]}${m[2]}${m[3]}`);
			if (m[3] === 'z') out.push(`${m[1]}${m[2]}${m[2]}s`);
		}
	}
	if (/['’]s$/.test(w)) add(w.slice(0, -2));
	else if (w.endsWith('s')) add(w.slice(0, -1));
	if (w.endsWith('ën')) add(w.slice(0, -2));
	return out;
}

/** True when a typed answer looks like a plural of a noun the game knows: "honden", "katten", "appels", "foto's". */
export function isPlural(answer: string): boolean {
	const w = lastWord(answer);
	if (!w || NOUNS[w]) return false;
	if (REVERSE[w] || PLURAL_OF.has(w)) return !NOUNS[w];
	return singularCandidates(w).some((s) => NOUNS[s] && s !== w);
}

/** Gender of a noun as typed, from the word list, the last part of a compound, or a telling ending. Null when unknown. */
export function genderOf(answer: string): Gender | null {
	const word = lastWord(answer);
	if (!/^[a-zéëï-]+$/.test(word)) return null;
	if (NOUNS[word]) return NOUNS[word];
	if (/(?:tje|pje|kje|etje|je)$/.test(word) && word.length > 4) return 'h';
	const tail = compoundTail(word);
	if (tail) return NOUNS[tail];
	if (/(?:heid|ing|tie|sie|iteit|ij|schap|teit|aar|ster)$/.test(word)) return 'd';
	if (/(?:ment|isme|um|ium)$/.test(word) || (/^ge/.test(word) && word.length > 6)) return 'h';
	return null;
}

/** Plural of a noun: "kat" → "katten", "appel" → "appels", "foto" → "foto’s", "boom" → "bomen". */
export function pluralOf(noun: string): string {
	const w = noun.toLowerCase();
	if (PLURALS[w]) return PLURALS[w];
	const tail = compoundTail(w);
	if (tail && PLURALS[tail]) return w.slice(0, -tail.length) + PLURALS[tail];
	if (/je$/.test(w)) return `${w}s`;
	if (/[aiouy]$/.test(w)) return `${w}’s`;
	if (/(?:heid)$/.test(w)) return `${w.slice(0, -2)}den`;
	if (/(?:ij)$/.test(w)) return `${w}en`;
	if (/(?:el|em|er|en|aar|e)$/.test(w) && !/(?:ier|ee|eer)$/.test(w)) return `${w}s`;
	return `${withE(w)}n`;
}

// ----- Determiners -----

interface Family {
	/** The de-form (also used for plurals) and the het-form. */
	pair: [string, string];
	/** Definite: the adjective after it always takes -e. */
	definite: boolean;
	/** Plural gets the first form ("de", "deze", "die"). */
	pluralForm?: boolean;
}
const FAMILIES: Family[] = [
	{ pair: ['de', 'het'], definite: true, pluralForm: true },
	{ pair: ['deze', 'dit'], definite: true, pluralForm: true },
	{ pair: ['die', 'dat'], definite: true, pluralForm: true },
	{ pair: ['onze', 'ons'], definite: true, pluralForm: true },
	{ pair: ['elke', 'elk'], definite: false },
	{ pair: ['welke', 'welk'], definite: false },
	{ pair: ['iedere', 'ieder'], definite: false },
	{ pair: ['zulke', 'zulk'], definite: false },
];
const FIXED_DEFINITE = ['mijn', 'jouw', 'zijn', 'haar', 'hun', 'uw', 'jullie'];
const FIXED_INDEFINITE = ['een', 'geen'];

const FORM = new Map<string, { family: Family | null; definite: boolean; neuter: boolean }>();
for (const family of FAMILIES) {
	FORM.set(family.pair[0], { family, definite: family.definite, neuter: false });
	FORM.set(family.pair[1], { family, definite: family.definite, neuter: true });
}
for (const w of FIXED_DEFINITE) FORM.set(w, { family: null, definite: true, neuter: false });
for (const w of FIXED_INDEFINITE) FORM.set(w, { family: null, definite: false, neuter: false });

/** Every determiner the game knows, as a regex alternation (longest first). */
export const DETERMINER_WORDS = [...FORM.keys()].sort((a, b) => b.length - a.length).join('|');

export interface ReadDeterminer {
	word: string;
	family: Family | null;
	definite: boolean;
	/** True for "het", "dit", "dat", "elk": the story's article was written for a het-word. */
	neuter: boolean;
}

/** What a determiner as written stands for, or null when it isn't one. */
export function readDeterminer(word: string): ReadDeterminer | null {
	const f = FORM.get(word.toLowerCase());
	return f ? { word: word.toLowerCase(), ...f } : null;
}

/** The determiner for a noun: "de" → "het" for a het-word, "het" → "de" for a plural. Null when it needn't change. */
export function joinDeterminer(read: ReadDeterminer, gender: Gender | null, plural: boolean): string | null {
	const family = read.family;
	if (!family) return null;
	if (plural) return family.pluralForm ? family.pair[0] : null;
	if (!gender) return null;
	return gender === 'h' ? family.pair[1] : family.pair[0];
}

/**
 * Whether an adjective before a noun takes -e: always after a definite word ("het grote huis", "mijn grote huis"), in the plural
 * ("grote huizen") and before a de-word ("een grote hond"); not before a singular het-word after "een" or with no article ("een groot huis").
 */
export function adjectiveTakesE(definite: boolean, gender: Gender | null, plural: boolean): boolean | null {
	if (definite || plural) return true;
	if (!gender) return null;
	return gender === 'd';
}
