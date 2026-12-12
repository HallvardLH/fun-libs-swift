// German word forms: noun gender and plural, determiners (der/ein… in four cases) and adjective endings.
// Rules cover regular words; the irregular ones that come up in the game are listed by hand.
import { NOUNS, PLURALS } from './words';

export type Gender = 'm' | 'f' | 'n';
export type Case = 'nom' | 'acc' | 'dat' | 'gen';

const WORD = /^[a-zäöüßA-ZÄÖÜ-]+$/;

// ----- Nouns -----

/** Masculine nouns that add -n or -en after "der" in every case but the nominative: "den Affen", "dem Bären". */
const WEAK = new Set(['affe', 'bär', 'löwe', 'hase', 'elefant', 'krake', 'drache', 'riese', 'papagei', 'polizist', 'astronaut', 'pilot', 'bauer', 'junge', 'name', 'held', 'mensch', 'prinz', 'nachbar', 'pirat', 'postbote', 'eisbär', 'zeuge', 'kollege']);

/** The noun in the accusative, dative or genitive singular: "Affe" → "Affen", "Bauer" → "Bauern". Other nouns don't change. */
export function weakForm(noun: string): string {
	const w = noun.toLowerCase();
	if (!WEAK.has(w)) return noun;
	if (w === 'name') return `${noun}n`;
	return /e$|er$|ar$/.test(w) ? `${noun}n` : `${noun}en`;
}
export const isWeak = (noun: string) => WEAK.has(noun.toLowerCase());

/** The genitive singular: "Hund" → "Hundes", "Lehrer" → "Lehrers", "Affe" → "Affen". Feminine nouns and plurals don't change. */
export function genitiveForm(noun: string, gender: Gender): string {
	if (gender === 'f') return noun;
	if (gender === 'm' && isWeak(noun)) return weakForm(noun);
	const w = noun.toLowerCase();
	if (/(s|ß|x|z|sch|tz|st)$/.test(w) || (w.match(/[aeiouäöüy]+/g)?.length ?? 0) === 1) return `${noun}es`;
	return /s$/.test(w) ? noun : `${noun}s`;
}

/** The last word of an answer, which is the noun: "großer Hund" → "Hund". */
const lastWord = (answer: string) => answer.trim().split(/\s+/).at(-1) ?? '';

/** The longest known noun at the end of a compound, with what comes before it: "Sandkasten" → ["Sand", "Kasten"]. */
function compoundSplit(word: string): [string, string] | null {
	const w = word.toLowerCase();
	for (let i = 2; i <= w.length - 3; i++) {
		const tail = w.slice(i);
		if (NOUNS[tail]) return [word.slice(0, i), word.slice(i)];
	}
	return null;
}

/** Gender by ending, for a word that isn't in the list. Null when the ending doesn't say. */
function genderByEnding(w: string): Gender | null {
	if (/(ung|heit|keit|schaft|ion|tät|ik|ur|anz|enz|ie|erin|ärin|istin|ade|age)$/.test(w)) return 'f';
	if (/(chen|lein|um|ment|nis|tum)$/.test(w) && !/(baum|traum|raum|schaum)$/.test(w)) return 'n';
	if (/^ge/.test(w) && w.length > 6) return 'n';
	if (/(ling|ismus|or|ig|ant|ist|ich|ner|ler|eur|ier)$/.test(w)) return 'm';
	if (/e$/.test(w)) return 'f';
	return null;
}

/** Gender of a noun as typed, from the word list, the last part of a compound, or a telling ending. Null when unknown. */
export function genderOf(answer: string): Gender | null {
	const word = lastWord(answer);
	if (!WORD.test(word)) return null;
	const w = word.toLowerCase();
	if (NOUNS[w]) return NOUNS[w];
	const reverse = singularOf(word);
	if (reverse && NOUNS[reverse.toLowerCase()]) return NOUNS[reverse.toLowerCase()];
	const split = compoundSplit(word);
	if (split) return NOUNS[split[1].toLowerCase()];
	return genderByEnding(w);
}

// The known plurals that differ from their singular, to tell "Hunde" from "Hund".
const SINGULAR_OF: Record<string, string> = {};
for (const [singular, plural] of Object.entries(PLURALS)) if (plural.toLowerCase() !== singular) SINGULAR_OF[plural.toLowerCase()] = singular;

/** The singular of a known plural: "Hunde" → "hund". Null when the word isn't one the game knows. */
export function singularOf(word: string): string | null {
	return SINGULAR_OF[word.toLowerCase()] ?? null;
}

/** True when a typed answer is a plural the game knows ("Hunde", "Äpfel"). */
export const isPlural = (answer: string) => !!SINGULAR_OF[lastWord(answer).toLowerCase()] && !NOUNS[lastWord(answer).toLowerCase()];

const capitalise = (w: string) => w[0].toUpperCase() + w.slice(1);

/** Plural of a noun: "Hund" → "Hunde", "Apfel" → "Äpfel", "Schule" → "Schulen", "Auto" → "Autos". */
export function pluralOf(noun: string): string {
	const w = noun.toLowerCase();
	if (PLURALS[w]) return /^[A-ZÄÖÜ]/.test(noun) ? capitalise(PLURALS[w]) : PLURALS[w].toLowerCase();
	const split = compoundSplit(noun);
	if (split) return split[0] + pluralOf(split[1]).toLowerCase();
	const gender = NOUNS[w] ?? genderByEnding(w) ?? 'm';
	if (/(ung|heit|keit|schaft|ion|tät)$/.test(w)) return `${noun}en`;
	if (/in$/.test(w)) return `${noun}nen`;
	if (/(chen|lein)$/.test(w)) return noun;
	if (/e$/.test(w)) return `${noun}n`;
	if (/(er|el|en)$/.test(w)) return noun;
	if (/[aiouy]$/.test(w)) return `${noun}s`;
	return gender === 'f' ? `${noun}en` : `${noun}e`;
}

// ----- Determiners -----

/** What a determiner needs: "weak" after the der-words, "mixed" after the ein-words, "strong" without one. */
export type Declension = 'weak' | 'mixed' | 'strong';

interface Family {
	/** Whether adjectives after it take the weak or the mixed endings. */
	declension: 'weak' | 'mixed';
	/** The stem, with endings per case for [m, f, n, plural]. The "der" row is irregular and listed in full. */
	forms: Record<Case, [string, string, string, string]>;
	/** Has no plural ("ein"). */
	singular?: boolean;
}

const endings = (stem: string, e: Record<Case, [string, string, string, string]>): Record<Case, [string, string, string, string]> => ({
	nom: e.nom.map((x) => stem + x) as [string, string, string, string],
	acc: e.acc.map((x) => stem + x) as [string, string, string, string],
	dat: e.dat.map((x) => stem + x) as [string, string, string, string],
	gen: e.gen.map((x) => stem + x) as [string, string, string, string],
});
const DER_ENDINGS: Record<Case, [string, string, string, string]> = {
	nom: ['er', 'e', 'es', 'e'],
	acc: ['en', 'e', 'es', 'e'],
	dat: ['em', 'er', 'em', 'en'],
	gen: ['es', 'er', 'es', 'er'],
};
const EIN_ENDINGS: Record<Case, [string, string, string, string]> = {
	nom: ['', 'e', '', 'e'],
	acc: ['en', 'e', '', 'e'],
	dat: ['em', 'er', 'em', 'en'],
	gen: ['es', 'er', 'es', 'er'],
};

const FAMILIES: Record<string, Family> = {
	der: {
		declension: 'weak',
		forms: {
			nom: ['der', 'die', 'das', 'die'],
			acc: ['den', 'die', 'das', 'die'],
			dat: ['dem', 'der', 'dem', 'den'],
			gen: ['des', 'der', 'des', 'der'],
		},
	},
	dieser: { declension: 'weak', forms: endings('dies', DER_ENDINGS) },
	jener: { declension: 'weak', forms: endings('jen', DER_ENDINGS) },
	jeder: { declension: 'weak', forms: endings('jed', DER_ENDINGS), singular: true },
	welcher: { declension: 'weak', forms: endings('welch', DER_ENDINGS) },
	ein: { declension: 'mixed', forms: endings('ein', EIN_ENDINGS), singular: true },
	kein: { declension: 'mixed', forms: endings('kein', EIN_ENDINGS) },
	mein: { declension: 'mixed', forms: endings('mein', EIN_ENDINGS) },
	dein: { declension: 'mixed', forms: endings('dein', EIN_ENDINGS) },
	sein: { declension: 'mixed', forms: endings('sein', EIN_ENDINGS) },
	ihr: { declension: 'mixed', forms: endings('ihr', EIN_ENDINGS) },
	unser: { declension: 'mixed', forms: endings('unser', EIN_ENDINGS) },
};

const CASES: Case[] = ['nom', 'acc', 'dat', 'gen'];
const COLUMN: Record<Gender, number> = { m: 0, f: 1, n: 2 };

/** What a written determiner means: the masculine form of each case is the template, as authors write them. */
const TEMPLATES = new Map<string, { family: string; case: Case }>();
for (const [name, family] of Object.entries(FAMILIES)) for (const c of CASES) if (!TEMPLATES.has(family.forms[c][0])) TEMPLATES.set(family.forms[c][0], { family: name, case: c });
// Every other form an author might write for a feminine, neuter or plural noun ("eine", "einer", "die"), read as the
// first case it belongs to, so a noun written in the story still tells an adjective before it which case it is in.
for (const [name, family] of Object.entries(FAMILIES)) {
	for (const c of CASES) for (const form of family.forms[c]) if (!TEMPLATES.has(form)) TEMPLATES.set(form, { family: name, case: c });
}

/** Contractions of a preposition and a determiner, as the template they stand for: "im" is "in dem", the dative. */
const CONTRACTIONS: Record<string, { prep: string; case: Case }> = {
	im: { prep: 'in', case: 'dat' },
	am: { prep: 'an', case: 'dat' },
	zum: { prep: 'zu', case: 'dat' },
	zur: { prep: 'zu', case: 'dat' },
	beim: { prep: 'bei', case: 'dat' },
	vom: { prep: 'von', case: 'dat' },
	ins: { prep: 'in', case: 'acc' },
	ans: { prep: 'an', case: 'acc' },
	aufs: { prep: 'auf', case: 'acc' },
	fürs: { prep: 'für', case: 'acc' },
	ums: { prep: 'um', case: 'acc' },
	durchs: { prep: 'durch', case: 'acc' },
};
const CONTRACT_DATIVE: Record<string, [string, string]> = { in: ['im', 'in der'], an: ['am', 'an der'], bei: ['beim', 'bei der'], von: ['vom', 'von der'], zu: ['zum', 'zur'] };
const CONTRACT_ACCUSATIVE: Record<string, string> = { in: 'ins', an: 'ans', auf: 'aufs', für: 'fürs', um: 'ums', durch: 'durchs' };

/** Prepositions that decide the case of what follows, for words with no determiner. */
const DATIVE_PREPOSITIONS = /^(mit|von|bei|aus|zu|nach|seit|gegenüber)$/i;
const ACCUSATIVE_PREPOSITIONS = /^(für|durch|gegen|ohne|um)$/i;
export const caseAfter = (preposition: string | undefined): Case => (!preposition ? 'nom' : DATIVE_PREPOSITIONS.test(preposition) ? 'dat' : ACCUSATIVE_PREPOSITIONS.test(preposition) ? 'acc' : 'nom');

/** The words that can stand before a noun blank, as a regex alternation (longest first so "einem" beats "ein"). */
export const DETERMINER_WORDS = [...TEMPLATES.keys(), ...Object.keys(CONTRACTIONS)].sort((a, b) => b.length - a.length).join('|');
export const PREPOSITIONS = 'in|an|zu|bei|von|auf|für|um|durch|mit|nach|aus|seit|gegen|ohne|über|unter|vor|hinter|neben|zwischen';

export interface ReadDeterminer {
	family: string;
	case: Case;
	declension: 'weak' | 'mixed';
	/** The preposition that came with it, written out: "im" gives "in". */
	preposition?: string;
}

/** What a determiner as written stands for: "einem" is the dative of "ein", "im" is "in" + the dative of "der". */
export function readDeterminer(word: string, preposition?: string): ReadDeterminer | null {
	const w = word.toLowerCase();
	const contraction = CONTRACTIONS[w];
	if (contraction) return { family: 'der', case: contraction.case, declension: 'weak', preposition: contraction.prep };
	const t = TEMPLATES.get(w);
	if (!t) return null;
	// Some prepositions decide the case themselves: "mit den" is the dative whatever the template says.
	const c = preposition && DATIVE_PREPOSITIONS.test(preposition) ? 'dat' : preposition && ACCUSATIVE_PREPOSITIONS.test(preposition) ? 'acc' : t.case;
	return { family: t.family, case: c, declension: FAMILIES[t.family].declension, preposition: preposition?.toLowerCase() };
}

/** The determiner for a noun, or null when the noun takes none (a plural "ein"). */
export function determinerFor(family: string, c: Case, gender: Gender, plural: boolean): string | null {
	const f = FAMILIES[family];
	if (!f) return null;
	if (plural && f.singular) return null;
	return f.forms[c][plural ? 3 : COLUMN[gender]];
}

/**
 * The preposition and determiner for a noun, joined the way German does it: "in dem" → "im", "zu der" → "zur",
 * "in das" → "ins". `preposition` is left out when there is none.
 */
export function joinDeterminer(read: ReadDeterminer, gender: Gender, plural: boolean): string | null {
	const det = determinerFor(read.family, read.case, gender, plural);
	if (det === null) return read.preposition ?? '';
	const prep = read.preposition;
	if (!prep) return det;
	if (read.family === 'der' && !plural) {
		if (read.case === 'dat' && CONTRACT_DATIVE[prep]) {
			const [masculineNeuter, feminine] = CONTRACT_DATIVE[prep];
			return gender === 'f' ? feminine : masculineNeuter;
		}
		if (read.case === 'acc' && gender === 'n' && CONTRACT_ACCUSATIVE[prep]) return CONTRACT_ACCUSATIVE[prep];
	}
	return `${prep} ${det}`;
}

// ----- Adjectives -----

/** The ending an adjective takes before a noun, from the determiner before it (or none: "strong"). */
export function adjectiveEnding(declension: Declension, c: Case, gender: Gender, plural: boolean): string {
	const column = plural ? 3 : COLUMN[gender];
	if (declension === 'weak') {
		if (plural || c === 'dat' || c === 'gen') return 'en';
		if (c === 'acc' && gender === 'm') return 'en';
		return 'e';
	}
	if (declension === 'mixed') {
		if (plural || c === 'dat' || c === 'gen') return 'en';
		if (c === 'acc' && gender === 'm') return 'en';
		return ['er', 'e', 'es', 'en'][column];
	}
	return DER_ENDINGS[c][column];
}

/** Adjectives that never take an ending. */
const INVARIABLE = new Set(['rosa', 'lila', 'orange', 'beige', 'prima', 'klasse']);

/** An adjective with its ending: "groß" + "er" → "großer", "dunkel" + "e" → "dunkle", "sauer" + "es" → "saures", "böse" + "er" → "böser". */
export function withEnding(adjective: string, ending: string): string {
	const w = adjective.toLowerCase();
	if (INVARIABLE.has(w)) return adjective;
	let stem = adjective;
	if (/[^aeiouäöü]el$/.test(w)) stem = `${adjective.slice(0, -2)}l`;
	else if (/(auer|euer)$/.test(w)) stem = `${adjective.slice(0, -2)}r`;
	else if (w === 'hoch') stem = 'hoh';
	return stem.endsWith('e') && ending.startsWith('e') ? stem + ending.slice(1) : stem + ending;
}

/** Applies `form` to the last word of an answer, keeping the player's capitalisation of the first letter. */
export function inflectLastWord(answer: string, form: (word: string) => string): string {
	const m = answer.match(/^(.*?)([\p{L}-]+)(\P{L}*)$/u);
	if (!m) return answer;
	const [, before, word, after] = m;
	if (!/^[a-zäöüß-]+$/i.test(word)) return answer;
	const inflected = form(word);
	const cased = word[0] === word[0].toUpperCase() ? capitalise(inflected) : inflected;
	return before + cased + after;
}

/** An answer typed in lower case gets the capital letter German nouns have: "hund" → "Hund". Multi-word answers stay as typed. */
export function capitaliseNoun(answer: string): string {
	return /^[a-zäöü][a-zäöüß-]*$/.test(answer.trim()) ? answer.replace(/^(\s*)(\S)/, (_, space: string, first: string) => space + first.toUpperCase()) : answer;
}
