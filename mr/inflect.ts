// Marathi word forms: noun gender, plural and the सामान्यरूप (oblique stem) that endings glue onto ("घोडा" → "घोड्याला", "शाळा" → "शाळेत",
// "मांजर" → "मांजरीला", "घर" → "घरात", plural "घोड्यांना"), the agreeing endings of possessives and adjectives in -आ
// ("चा/ची/चे/च्या", "मोठा/मोठी/मोठे/मोठ्या"), and verb forms built from the verbal noun in -णे ("नाचणे" → "नाचायला", "नाचत", "नाचून", "नाचण्यासाठी").
import { fold, NOUNS, UNCHANGING, VARIABLE_WORDS, type Gender, type NounEntry } from './words';

export type { Gender };

/** What a word that agrees with a noun needs to know. */
export interface Agreement {
	gender: Gender;
	plural: boolean;
	/** The noun carries an ending, so everything before it takes the -्या form: "मोठ्या घरात", "राजाच्या शाळेत". */
	oblique: boolean;
}

/** A noun as typed: what the game knows of it. */
export interface Resolved {
	gender: Gender | null;
	plural: boolean;
	/** The list entry for the whole answer or its last word. */
	entry: NounEntry | null;
	/** The entry is for the whole answer ("भरली वांगी"), not just its last word. */
	whole: boolean;
}

const DEVANAGARI = /[ऀ-ॿ]/;
const CONSONANT = /[\u0915-\u0939\u0958-\u095F]़?$/;
const lastWord = (s: string) => s.trim().split(/\s+/).at(-1) ?? '';
/** Number of letters that start a syllable: "पि" 1, "लिहि" 2. */
const syllables = (s: string) => (s.match(/[\u0905-\u0914\u0915-\u0939\u0958-\u095F](?!्)/g) ?? []).length;

/** The -्या form of a word in -आ/-ई/-ए: "घोडा" → "घोड्या", "पाणी" → "पाण्या", "शेतकरी" → "शेतकऱ्या", "पांढरा" → "पांढऱ्या". */
export function yaForm(word: string): string {
	const stem = word.replace(/[ाीें]$/, '');
	// A ra that isn't part of a cluster is written as the eyelash ra before ्य: "वारा" → "वाऱ्या", but "कुत्रा" → "कुत्र्या".
	const fixed = /[^्]र$/.test(stem) ? `${stem.slice(0, -1)}ऱ` : stem;
	return `${fixed}्या`;
}

/** Long ई/ऊ right before the final consonant gets short when an ending is added: "नागपूर" → "नागपुरा-", "बहीण" → "बहिणी-", "दूध" → "दुधा-". */
const shorten = (word: string) =>
	word
		.replace(/ी((?:[\u0915-\u0939\u0958-\u095F]़?्)*[\u0915-\u0939\u0958-\u095F]़?)$/, 'ि$1')
		.replace(/ू((?:[\u0915-\u0939\u0958-\u095F]़?्)*[\u0915-\u0939\u0958-\u095F]़?)$/, 'ु$1')
		.replace(/^ई((?:[\u0915-\u0939\u0958-\u095F]़?्)*[\u0915-\u0939\u0958-\u095F]़?)$/, 'इ$1')
		.replace(/^ऊ((?:[\u0915-\u0939\u0958-\u095F]़?्)*[\u0915-\u0939\u0958-\u095F]़?)$/, 'उ$1');

/**
 * The सामान्यरूप of a singular noun, the stem every ending glues onto: "घोडा" → "घोड्या", "ससा" → "सशा", "वाघ" → "वाघा", "शाळा" → "शाळे",
 * "मांजर" → "मांजरी", "केळे" → "केळ्या", "लिंबू" → "लिंबा", "नदी" → "नदी". The list's own stem wins. Unknown words in a consonant stay as they are.
 */
export function stemOf(typed: string, gender: Gender | null, entry: NounEntry | null = null): string {
	// A known word is built from the list's spelling ("घोड़ा" typed with a nukta → "घोड्या").
	const word = entry && fold(entry.word) === fold(typed) ? entry.word : typed;
	if (entry?.oblique && word === entry.word) return entry.oblique;
	if (!DEVANAGARI.test(word.slice(-1))) return word;
	const g = entry?.gender ?? gender;
	if (/्या$/.test(word) || UNCHANGING.has(fold(word))) return word;
	if (g === 'f') {
		if (word.endsWith('ा')) return `${word.slice(0, -1)}े`;
		if (CONSONANT.test(word) && entry) return `${shorten(word)}ी`;
		return word;
	}
	if (word.endsWith('ा')) return word.endsWith('सा') ? `${word.slice(0, -2)}शा` : yaForm(word);
	if (g === 'n' && /[ेंी]$/.test(word)) return yaForm(word);
	if (g === 'm' && word.endsWith('ी') && entry) return yaForm(word);
	if (g === 'n' && word.endsWith('ू')) return `${word.slice(0, -1)}ा`;
	if (CONSONANT.test(word) && entry) return `${shorten(word)}ा`;
	return word;
}

/** The plural सामान्यरूप: "घोडा" → "घोड्यां", "वाघ" → "वाघां", "शाळा" → "शाळां", "नदी" → "नद्यां", "मांजर" → "मांजरीं", "घर" → "घरां". */
export function pluralStemOf(typed: string, gender: Gender | null, entry: NounEntry | null = null): string {
	const word = entry && fold(entry.word) === fold(typed) ? entry.word : typed;
	if (entry?.plural) return stemOf(word, gender, entry);
	const stem = stemOf(word, gender, entry);
	const g = entry?.gender ?? gender;
	if (!DEVANAGARI.test(stem.slice(-1))) return stem;
	if (stem.endsWith('ा')) return `${stem}ं`;
	if (stem.endsWith('े')) return `${stem.slice(0, -1)}ां`;
	if (stem.endsWith('ी')) return stem === word && g === 'f' ? `${yaForm(stem)}ं` : `${stem}ं`;
	if (stem.endsWith('ई') && stem === word && g === 'f') return `${stem.slice(0, -1)}यां`;
	if (CONSONANT.test(stem)) return `${stem}ां`;
	return `${stem}ं`;
}

/** The plural सामान्यरूप of a plural typed without a known singular: "घरे" → "घरां", "नद्या" → "नद्यां", "मांजरी" → "मांजरीं". */
function unknownPluralStem(word: string): string {
	if (!DEVANAGARI.test(word.slice(-1))) return word;
	if (/[ाे]$/.test(word)) return `${word.slice(0, -1)}ां`;
	if (/ं$/.test(word)) return word;
	if (CONSONANT.test(word)) return `${word}ां`;
	return `${word}ं`;
}

/** Plural of a singular noun: "घोडा" → "घोडे", "वाघ" → "वाघ", "नदी" → "नद्या", "मांजर" → "मांजरी", "वीट" → "विटा", "घर" → "घरे", "केळे" → "केळी". */
export function pluralOf(word: string, gender: Gender | null, entry: NounEntry | null = null): string {
	if (entry && fold(entry.word) === fold(word)) {
		if (entry.pluralForm) return entry.pluralForm;
		if (entry.plural) return word;
	}
	const g = entry?.gender ?? gender;
	const stem = stemOf(word, g, entry);
	if (g === 'm') return word.endsWith('ा') && stem !== word ? `${word.slice(0, -1)}े` : word;
	if (g === 'f') {
		if (word.endsWith('ी')) return stem === word ? yaForm(word) : stem;
		if (word.endsWith('ई')) return `${word.slice(0, -1)}या`;
		if (CONSONANT.test(word) && stem !== word) return stem.endsWith('े') ? `${stem.slice(0, -1)}ा` : stem;
		return word;
	}
	if (g === 'n') {
		if (/[ें]$/.test(word)) return `${word.slice(0, -1)}ी`;
		if (word.endsWith('ी')) return word;
		if (stem !== word && stem.endsWith('ा')) return `${stem.slice(0, -1)}े`;
	}
	return word;
}

/** Plurals of the known nouns, and every stem they take before an ending, by folded form. */
const PLURALS: Record<string, NounEntry> = {};
const STEMS: Record<string, { entry: NounEntry; plural: boolean }> = {};
for (const entry of Object.values(NOUNS)) {
	const plural = fold(pluralOf(entry.word, entry.gender, entry));
	if (!entry.plural && plural !== fold(entry.word) && !PLURALS[plural] && !NOUNS[plural]) PLURALS[plural] = entry;
	const singular = fold(stemOf(entry.word, entry.gender, entry));
	if (!STEMS[singular]) STEMS[singular] = { entry, plural: entry.plural };
	const pl = fold(pluralStemOf(entry.word, entry.gender, entry));
	if (!STEMS[pl]) STEMS[pl] = { entry, plural: true };
}

/** A noun the game knows, singular or plural, also in the colloquial spelling with -ं ("केळं"). Null when unknown. */
export function knownNoun(word: string): { entry: NounEntry; plural: boolean } | null {
	const w = fold(word);
	if (!w) return null;
	const direct = NOUNS[w] ?? (w.endsWith('ं') ? NOUNS[`${w.slice(0, -1)}े`] : undefined);
	if (direct) return { entry: direct, plural: direct.plural };
	const plural = PLURALS[w] ?? (w.endsWith('ं') ? PLURALS[`${w.slice(0, -1)}े`] : undefined);
	return plural ? { entry: plural, plural: true } : null;
}

/** A known noun's stem before an ending ("घरा", "शाळे", "घोड्यां"). */
export const knownStem = (stem: string) => STEMS[fold(stem)] ?? null;

/** Gender and number of a noun as typed: the list (whole answer, then its last word), then a telling ending. */
export function resolve(answer: string): Resolved {
	const full = answer.trim();
	if (!DEVANAGARI.test(full)) return { gender: null, plural: false, entry: null, whole: false };
	const whole = knownNoun(full);
	if (whole) return { gender: whole.entry.gender, plural: whole.plural, entry: whole.entry, whole: true };
	const word = lastWord(full);
	const known = knownNoun(word);
	if (known) return { gender: known.entry.gender, plural: known.plural, entry: known.entry, whole: false };
	const w = fold(word);
	const gender: Gender | null = /्या$/.test(w) ? null : w.endsWith('ा') ? 'm' : /[ीई]$/.test(w) ? 'f' : /[ें]$/.test(w) ? 'n' : w.endsWith('णे') ? 'n' : null;
	return { gender, plural: false, entry: null, whole: false };
}

/**
 * The whole answer in the form an ending glues onto: "घोडा" → "घोड्या", "पिवळा वाघ" → "पिवळ्या वाघा", "घोडे" (plural) → "घोड्यां".
 * Words in a consonant the game doesn't know stay as they are ("लॅपटॉप").
 */
export function obliqueAnswer(answer: string, plural: boolean): string {
	const m = answer.match(/^(.*?)([\p{L}\p{M}]+)(\s*)$/u);
	if (!m) return answer;
	const info = resolve(answer);
	const isPlural = plural || info.plural;
	if (info.whole && info.entry && (info.entry.oblique || info.entry.plural) && fold(answer) === fold(info.entry.word)) {
		return isPlural ? pluralStemOf(info.entry.word, info.gender, info.entry) : stemOf(info.entry.word, info.gender, info.entry);
	}
	const [, before, word] = m;
	const known = knownNoun(word);
	// A last word the list doesn't know takes the gender and class of the whole answer: "उसाचा रस" → "उसाच्या रसा".
	const entry = known?.entry ?? (info.whole ? info.entry : null);
	const base = known && known.plural && !entry?.plural ? entry!.word : word;
	let stem: string;
	if (isPlural) stem = entry || known ? pluralStemOf(base, info.gender, entry) : unknownPluralStem(word);
	else stem = stemOf(word, info.gender, entry);
	// Adjectives in -आ inside the answer go oblique too: "पिवळा वाघ" → "पिवळ्या वाघाला".
	const words = before.split(/(\s+)/).map((w) => (/^[\p{L}\p{M}]+$/u.test(w) && isVariable(w) ? adjectiveForm(w, { gender: 'm', plural: false, oblique: true }) : w));
	return words.join('') + stem;
}

// ----- Words that agree: possessives, determiners and adjectives in -आ -----

/** Adjectives in -आ that never change. */
const INVARIABLE = new Set(['जादा', 'ज्यादा', 'बढिया', 'बावळा'].map(fold));
/** Endings that make any word an agreeing one: possessives "राजाचा", participles "उकडलेला", "नाचणारा", and "दूधवाला". */
const AGREEING_SUFFIX = /(चा|लेला|णारा|वाला)$/;

/** The masculine singular of a word written in any of its forms, if it agrees with its noun: "माझी" → "माझा", "मोठ्या" → "मोठा". */
function baseOf(word: string, typed: boolean): string | null {
	const w = fold(word);
	if (!w || NOUNS[w] || knownNoun(w) || (knownStem(w) && !VARIABLE_WORDS.has(w))) return null;
	const candidates = [w, w.replace(/ी$/, 'ा'), w.replace(/े$/, 'ा'), w.replace(/्या$/, 'ा'), w.replace(/ं$/, 'ा')];
	for (const c of candidates) if (c.endsWith('ा') && (VARIABLE_WORDS.has(c) || AGREEING_SUFFIX.test(c))) return c;
	// An answer to an adjective blank: any adjective in -आ, unless it never changes.
	if (typed && w.endsWith('ा') && !w.endsWith('्या') && !INVARIABLE.has(w)) return w;
	return null;
}

/** Whether a word is a possessive, determiner or adjective in -आ that agrees with its noun. */
export const isVariable = (word: string, typed = false) => baseOf(word, typed) !== null;

/**
 * A possessive or adjective in the form its noun asks for: "मोठा" with a feminine noun → "मोठी", neuter → "मोठे", masculine plural → "मोठे",
 * feminine plural or before an ending → "मोठ्या", neuter plural → "मोठी"; "चा" → "ची"/"चे"/"च्या". Words that don't change come back as they are.
 */
export function adjectiveForm(word: string, { gender, plural, oblique }: Agreement, typed = false): string {
	const base = baseOf(word, typed);
	if (base === null) return word;
	// Work on the word as written, not the folded form, so its spelling stays.
	const variants = [word, word.replace(/ी$/, 'ा'), word.replace(/े$/, 'ा'), word.replace(/[्‍]*या$/, 'ा').replace(/ऱा$/, 'रा'), word.replace(/ं$/, 'ा')];
	const m = variants.find((v) => fold(v) === base && v.endsWith('ा')) ?? word;
	const stem = m.slice(0, -1);
	if (oblique) return yaForm(m);
	if (gender === 'm') return plural ? `${stem}े` : m;
	if (gender === 'f') return plural ? yaForm(m) : `${stem}ी`;
	return plural ? `${stem}ी` : `${stem}े`;
}

// ----- Verbs -----

export type VerbForm = 'ayla' | 'at' | 'un' | 'stem' | 'noun';

/** Verb stems that don't follow the rules: "येणे" → "यायला", "होणे" → "व्हायला". */
const IRREGULAR: Record<string, Partial<Record<VerbForm, string>>> = {
	ये: { ayla: 'यायला' },
	हो: { ayla: 'व्हायला' },
};

/** A form of a verb stem: "नाच" → "नाचायला"/"नाचत"/"नाचून", "खा" → "खायला"/"खात"/"खाऊन", "पि" → "प्यायला"/"पीत"/"पिऊन". */
function fromStem(stem: string, form: Exclude<VerbForm, 'stem' | 'noun'>): string {
	const irregular = IRREGULAR[stem]?.[form];
	if (irregular) return irregular;
	const short = syllables(stem) <= 1;
	if (/[िी]$/.test(stem)) {
		const s = stem.slice(0, -1);
		if (form === 'ayla') return short ? `${s}्यायला` : `${s}ायला`;
		if (form === 'at') return `${s}ीत`;
		return short ? `${s}िऊन` : `${s}ून`;
	}
	if (/[ुू]$/.test(stem)) {
		const s = stem.slice(0, -1);
		return form === 'ayla' ? `${s}ुवायला` : form === 'at' ? `${s}ूत` : `${s}ुऊन`;
	}
	if (stem.endsWith('े')) return form === 'ayla' ? `${stem.slice(0, -1)}्यायला` : form === 'at' ? `${stem}त` : `${stem}ऊन`;
	if (/[ाो]$/.test(stem)) return form === 'ayla' ? `${stem}यला` : form === 'at' ? `${stem}त` : `${stem}ऊन`;
	return form === 'ayla' ? `${stem}ायला` : form === 'at' ? `${stem}त` : `${stem}ून`;
}

/**
 * A verb answer in another form, with what was glued to the blank: "नाचणे" → "नाचायला", "नाचत", "नाचून", "नाच" + "णार", "नाचण्या" + "साठी".
 * An answer that isn't a verb in -णे gets "कर-" instead: "dance" → "dance करायला".
 */
export function verbForm(answer: string, form: VerbForm, glued: string): string {
	const m = answer.match(/^(.*?)([\p{L}\p{M}]+)(\s*)$/u);
	const word = m?.[2] ?? '';
	let stem: string | null = null;
	if (/ण[ें]$/.test(word)) stem = word.slice(0, -2);
	else if (/ायला$/.test(word)) stem = word.slice(0, -4);
	if (!m || !stem) return `${answer.trimEnd()} ${verbForm('करणे', form, glued)}`;
	const before = m[1];
	if (form === 'stem') return before + stem + glued;
	if (form === 'noun') return `${before}${stem}ण्या${glued}`;
	return before + fromStem(stem, form) + glued;
}
