// Hindi word forms: noun gender, plural and the oblique form before a postposition ("लड़का" → "लड़के ने", "लड़कियाँ" → "लड़कियों को"),
// and the endings of adjectives and possessives in -आ ("बड़ा/बड़ी/बड़े", "का/की/के").
import { fold, NOUNS, PLURALS, UNCHANGING, VARIABLE_WORDS } from './words';

export type Gender = 'm' | 'f';

export interface NounForm {
	gender: Gender;
	/** Plural, or a masculine form that takes the -ए agreement anyway (the oblique "लड़के"). */
	plural: boolean;
}

const AA = 'ा';
const II = 'ी';
const E = 'े';

/** "एँ"/"ें" and friends are written with either chandrabindu or anusvara; endings are matched on the folded word. */
const ends = (word: string, ...endings: string[]) => endings.some((e) => fold(word).endsWith(fold(e)));

/** Masculine in -आ that turns into -ए before a postposition and in the plural: "केला", "कछुआ". */
function changesLikeLarka(word: string): boolean {
	const w = fold(word);
	return (w.endsWith(AA) || w.endsWith('आ') || w.endsWith('ां') || w.endsWith('आं')) && !UNCHANGING.has(w) && !w.endsWith('िया');
}

/** The masculine -ए form of a noun or adjective in -आ: "केला" → "केले", "कछुआ" → "कछुए", "कुआँ" → "कुएँ", "नया" → "नए". */
function eForm(word: string): string {
	if (/ाँ$|ां$/.test(word)) return word.replace(/ा[ँं]$/, 'ें');
	if (/आँ$|आं$/.test(word)) return word.replace(/आ[ँं]$/, 'एँ');
	if (word.endsWith('या') && word.length > 2) return word.slice(0, -2) + 'ए';
	if (word.endsWith(AA)) return word.slice(0, -1) + E;
	if (word.endsWith('आ')) return word.slice(0, -1) + 'ए';
	return word;
}

/** Plural of a singular noun: "केला" → "केले", "किताब" → "किताबें", "लड़की" → "लड़कियाँ", "माता" → "माताएँ", "घर" → "घर". */
export function pluralOf(word: string, gender: Gender | null = genderOf(word)?.gender ?? null): string {
	const known = PLURALS[fold(word)];
	if (known) return known;
	if (gender !== 'f') return changesLikeLarka(word) ? eForm(word) : word;
	if (word.endsWith('िया') || word.endsWith('इया')) return `${word}ँ`;
	if (word.endsWith(II) || word.endsWith('ि')) return word.slice(0, -1) + 'ियाँ';
	if (word.endsWith('ई') || word.endsWith('इ')) return word.slice(0, -1) + 'इयाँ';
	if (/[ाआूऊुउौऔोओ]$/.test(word)) return `${word}एँ`;
	return `${word}ें`;
}

/** Singular nouns, plurals and oblique forms of the known nouns, by folded form. */
const FORMS: Record<string, NounForm> = {};
for (const [word, gender] of Object.entries(NOUNS)) {
	const plural = fold(pluralOf(word, gender));
	if (plural !== word && !FORMS[plural]) FORMS[plural] = { gender, plural: true };
	const obliques = [fold(obliqueOf(word, gender, false)), fold(obliqueOf(word, gender, true))];
	for (const o of obliques) if (o !== word && !FORMS[o]) FORMS[o] = { gender, plural: true };
}

/** A noun the game knows, singular or in one of its other forms. Null when unknown. */
export function knownNoun(word: string): NounForm | null {
	const w = fold(word);
	if (NOUNS[w]) return { gender: NOUNS[w], plural: false };
	return FORMS[w] ?? null;
}

/** Gender and number of a noun as typed: the word list, then the last word, then a telling ending. Null when unknown. */
export function genderOf(answer: string): NounForm | null {
	const full = answer.trim();
	if (!/[ऀ-ॿ]/.test(full)) return null;
	const known = knownNoun(full) ?? knownNoun(full.split(/\s+/).at(-1) ?? '');
	if (known) return known;
	const word = full.split(/\s+/).at(-1) ?? '';
	if (ends(word, 'ियाँ', 'इयाँ', 'ें', 'एँ')) return { gender: 'f', plural: true };
	if (ends(word, 'आई', 'आवट', 'आहट', 'िया', 'इया', 'ी', 'ई')) return { gender: 'f', plural: false };
	if (ends(word, 'पन', 'त्व', 'ा', 'आ', 'आँ')) return { gender: 'm', plural: false };
	return null;
}

/**
 * The form before a postposition (ने, को, से, में, पर, का…): "केला" → "केले", "पिता" stays, "केले"/"किताबें"/"लड़कियाँ" (plural) →
 * "केलों"/"किताबों"/"लड़कियों". Feminine singulars and other masculine singulars don't change.
 */
export function obliqueOf(word: string, gender: Gender | null, plural: boolean): string {
	if (!plural) return gender === 'm' && changesLikeLarka(word) ? eForm(word) : word;
	if (/ियाँ$|ियां$/.test(word)) return word.replace(/ियां?ँ?$/, 'ियों');
	if (/इयाँ$|इयां$/.test(word)) return word.replace(/इयां?ँ?$/, 'इयों');
	if (/ें$|ें$/.test(word)) return word.replace(/े[ंँ]$/, 'ों');
	if (/एँ$|एं$/.test(word)) return word.replace(/ए[ंँ]$/, 'ओं');
	if (/ों$|ओं$/.test(word)) return word;
	if (gender !== 'f' && word.endsWith(E)) return word.slice(0, -1) + 'ों';
	if (gender !== 'f' && word.endsWith('ए')) return word.slice(0, -1) + 'ओं';
	if (gender !== 'f' && changesLikeLarka(word)) return eForm(word).replace(/े$/, 'ों').replace(/ए$/, 'ओं');
	if (word.endsWith(II) || word.endsWith('ि')) return word.slice(0, -1) + 'ियों';
	if (word.endsWith('ई') || word.endsWith('इ')) return word.slice(0, -1) + 'इयों';
	if (word.endsWith('ू') || word.endsWith('ु')) return word.slice(0, -1) + 'ुओं';
	if (word.endsWith('ऊ') || word.endsWith('उ')) return word.slice(0, -1) + 'उओं';
	if (/[ाआौऔोओ]$/.test(word)) return `${word}ओं`;
	return `${word}ों`;
}

// ----- Adjectives and possessives in -आ -----

/** Adjectives in -आ that never change. */
const INVARIABLE = new Set(['ज़्यादा', 'ज्यादा', 'जुदा', 'सवा', 'बढ़िया', 'घटिया', 'बेवफ़ा', 'ताज़ा'].map(fold));

/** The masculine singular of a word written in any of its forms, if it's an adjective or possessive that changes: "मेरी" → "मेरा". */
function baseOf(word: string, typed: boolean): string | null {
	const w = fold(word);
	const candidates = [w, w.replace(/[ीे]$/, AA), w.replace(/[ईए]$/, 'या'), w.replace(/[ीे]ं$/, 'ां')];
	for (const c of candidates) if (VARIABLE_WORDS.has(c)) return c;
	// An answer to an adjective blank: any adjective in -आ, unless it's one that never changes.
	if (typed && (w.endsWith(AA) || w.endsWith('या')) && !w.endsWith('िया') && !INVARIABLE.has(w)) return w;
	return null;
}

/** Whether a word is an adjective or possessive in -आ that agrees with its noun. */
export const isVariable = (word: string, typed = false) => baseOf(word, typed) !== null;

/**
 * An adjective or possessive in the form a noun asks for: "बड़ा" with a feminine noun → "बड़ी", with a masculine plural or oblique →
 * "बड़े"; "का" → "की"/"के"; "नया" → "नई"/"नए". Words that don't change come back as they are. Keeps the spelling the word was typed in.
 */
export function adjectiveForm(word: string, gender: Gender, plural: boolean, typed = false): string {
	const base = baseOf(word, typed);
	if (base === null) return word;
	// Work on the word as written, not the folded form, so nuktas stay ("ताज़ा", "ख़ाली").
	const variants = [word, word.replace(/[ीे]$/, AA), word.replace(/[ईए]$/, 'या'), word.replace(/[ीे][ंँ]$/, 'ाँ')];
	const stem = variants.find((v) => fold(v) === base) ?? word;
	if (/ा[ँं]$/.test(stem)) return gender === 'f' ? stem.replace(/ा[ँं]$/, 'ीं') : plural ? stem.replace(/ा[ँं]$/, 'ें') : stem;
	if (gender === 'f') {
		if (stem.endsWith('या') && stem.length > 2) return stem.slice(0, -2) + 'ई';
		return stem.endsWith(AA) ? stem.slice(0, -1) + II : stem;
	}
	return plural ? eForm(stem) : stem;
}
