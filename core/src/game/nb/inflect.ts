// Norwegian (Bokmål) word forms: noun gender, plural and definite forms, and adjective agreement.
// Rules cover regular words; the irregular ones that come up in the game are listed by hand.
import { NOUNS } from './words';

export type Gender = 'm' | 'f' | 'n';

const VOWELS = 'aeiouyæøå';
const syllables = (w: string) => w.match(/[aeiouyæøå]+/g)?.length ?? 0;
const isVowel = (c: string) => VOWELS.includes(c);

// ----- Nouns -----

const IRREGULAR_PLURALS: Record<string, string> = {
	mann: 'menn',
	bok: 'bøker',
	fot: 'føtter',
	hånd: 'hender',
	tann: 'tenner',
	bror: 'brødre',
	søster: 'søstre',
	datter: 'døtre',
	far: 'fedre',
	mor: 'mødre',
	tå: 'tær',
	kne: 'knær',
	gås: 'gjess',
	mus: 'mus',
	sko: 'sko',
	ski: 'ski',
	skje: 'skjeer',
	øye: 'øyne',
	finger: 'fingrer',
	tiger: 'tigre',
	hammer: 'hamre',
	kjeks: 'kjeks',
	ekorn: 'ekorn',
	lemen: 'lemen',
	and: 'ender',
	kjøkken: 'kjøkken',
	is: 'is',
	vann: 'vann',
	bonde: 'bønder',
	kamel: 'kameler',
	mygg: 'mygg',
	maur: 'maur',
	veps: 'veps',
	tang: 'tenger',
	rot: 'røtter',
	hulder: 'huldrer',
	museum: 'museer',
	te: 'teer',
	mais: 'maiskolber',
	ting: 'ting',
	tre: 'trær',
};

const IRREGULAR_DEFINITES: Record<string, string> = {
	museum: 'museet',
	hulder: 'huldra',
	iste: 'isteen',
};

/** "sykkel" → "sykl", "gammel" → "gaml": drops the unstressed e and simplifies a double consonant before it. */
function dropUnstressedE(w: string): string {
	const stem = w.slice(0, -2);
	const last = w.slice(-1);
	const simplified = stem.length > 1 && stem.at(-1) === stem.at(-2) && !isVowel(stem.at(-1)!) ? stem.slice(0, -1) : stem;
	return simplified + last;
}

/**
 * The longest known noun at the end of a compound, with what comes before it: "sjokoladekake" → ["sjokolade", "kake"].
 * A compound takes its last part's gender, so a known word whose "last part" has another gender isn't one ("papegøye").
 */
function compoundSplit(word: string): [string, string] | null {
	for (let i = 2; i <= word.length - 3; i++) {
		const tail = word.slice(i);
		if (NOUNS[tail] && (!NOUNS[word] || NOUNS[word] === NOUNS[tail])) return [word.slice(0, i), tail];
	}
	return null;
}

/** Gender of a noun as typed, from the word list, the last part of a compound, or a telling ending. Null when unknown. */
export function genderOf(answer: string): Gender | null {
	const word = answer.trim().toLowerCase().split(/\s+/).at(-1) ?? '';
	if (!/^[a-zæøåé-]+$/.test(word)) return null;
	if (NOUNS[word]) return NOUNS[word];
	const split = compoundSplit(word);
	if (split) return NOUNS[split[1]];
	if (/(het|ing)$/.test(word) && syllables(word) > 1) return 'f';
	if (/(sjon|isme|ist)$/.test(word)) return 'm';
	if (/(eri|ment|um)$/.test(word)) return 'n';
	return null;
}

/** Indefinite plural: "hund" → "hunder", "hus" → "hus", "sykkel" → "sykler". */
export function pluralOf(noun: string): string {
	const w = noun.toLowerCase();
	if (IRREGULAR_PLURALS[w]) return IRREGULAR_PLURALS[w];
	// Compounds inflect their last part: "dovendyr" → "dovendyr", "sjokoladekake" → "sjokoladekaker".
	const split = compoundSplit(w);
	if (split) return split[0] + pluralOf(split[1]);
	const gender = NOUNS[w] ?? 'm';
	const many = syllables(w) > 1;
	if (w.endsWith('e')) return `${w}r`;
	if (many && w.endsWith('el')) return `${dropUnstressedE(w)}er`;
	if (many && w.endsWith('er')) return gender === 'n' ? `${dropUnstressedE(w)}e` : `${w}e`;
	if (gender === 'n' && !many) return w;
	return `${w}er`;
}

/** Definite singular: "hund" → "hunden", "kake" → "kaka", "eple" → "eplet". */
export function definiteOf(noun: string): string {
	const w = noun.toLowerCase();
	if (IRREGULAR_DEFINITES[w]) return IRREGULAR_DEFINITES[w];
	const split = compoundSplit(w);
	if (split) return split[0] + definiteOf(split[1]);
	const gender = NOUNS[w] ?? 'm';
	// One-syllable words keep their -e: "kne" → "kneet", "te" → "teen", "skje" → "skjea".
	if (w.endsWith('e') && syllables(w) === 1) return w + (gender === 'n' ? 'et' : gender === 'f' ? 'a' : 'en');
	if (gender === 'n') return w.endsWith('e') ? `${w}t` : `${w}et`;
	// Feminine nouns take -a here; -en is also correct Bokmål, but -a is what most people say.
	if (gender === 'f') return w.endsWith('e') ? `${w.slice(0, -1)}a` : `${w}a`;
	return w.endsWith('e') ? `${w}n` : `${w}en`;
}

/** The indefinite article for a gender, keeping "ei" when the author wrote it for a feminine noun. */
export function articleFor(gender: Gender, written: string): string {
	if (gender === 'n') return 'et';
	if (gender === 'f' && written.toLowerCase() === 'ei') return 'ei';
	return 'en';
}

// ----- Adjectives -----

const ADJECTIVE_FORMS: Record<string, { neuter: string; weak: string; plural?: string }> = {
	liten: { neuter: 'lite', weak: 'lille', plural: 'små' },
	bitteliten: { neuter: 'bittelite', weak: 'bittelille', plural: 'bittesmå' },
	gammel: { neuter: 'gammelt', weak: 'gamle' },
	annen: { neuter: 'annet', weak: 'andre' },
	egen: { neuter: 'eget', weak: 'egne' },
	blå: { neuter: 'blått', weak: 'blå' },
	grå: { neuter: 'grått', weak: 'grå' },
	bra: { neuter: 'bra', weak: 'bra' },
	glad: { neuter: 'glad', weak: 'glade' },
	redd: { neuter: 'redd', weak: 'redde' },
	fremmed: { neuter: 'fremmed', weak: 'fremmede' },
	sprø: { neuter: 'sprøtt', weak: 'sprø' },
	turkis: { neuter: 'turkis', weak: 'turkis' },
};

// -sk adjectives usually take no -t ("et norsk flagg"), but these do.
const SK_WITH_T = new Set(['frisk', 'fersk', 'rask', 'falsk', 'barsk', 'morsk']);

/** The form after "et": "stor" → "stort", "grønn" → "grønt", "ny" → "nytt", "viktig" → "viktig". */
export function neuterOf(adjective: string): string {
	const w = adjective.toLowerCase();
	if (ADJECTIVE_FORMS[w]) return ADJECTIVE_FORMS[w].neuter;
	// A diphthong takes a single t: "flau" → "flaut", "grei" → "greit", "høy" → "høyt".
	if (/(au|ei|øy|ai|oi|eu)$/.test(w)) return `${w}t`;
	if (/[aeiouyæøå]$/.test(w)) return syllables(w) === 1 ? `${w}tt` : w;
	if (/(ig|lig)$/.test(w)) return w;
	if (w.endsWith('sk')) return SK_WITH_T.has(w) ? `${w}t` : w;
	if (/[^aeiouyæøå]t$/.test(w) || w.endsWith('tt')) return w;
	// "forelsket" stays; "søt" → "søtt".
	if (w.endsWith('et') && syllables(w) > 1) return w;
	if (/[aeiouyæøå]t$/.test(w)) return `${w}t`;
	// "grønn" → "grønt", "snill" → "snilt", "tykk" → "tykt".
	if (w.length > 2 && w.at(-1) === w.at(-2) && !isVowel(w.at(-1)!)) return `${w.slice(0, -1)}t`;
	return `${w}t`;
}

/** The form after "den", "de", "min" and before plurals: "stor" → "store", "gammel" → "gamle", "liten" → "lille"/"små". */
export function weakOf(adjective: string, plural = false): string {
	const w = adjective.toLowerCase();
	const forms = ADJECTIVE_FORMS[w];
	if (forms) return plural && forms.plural ? forms.plural : forms.weak;
	if (w.endsWith('e')) return w;
	if (/[aeiouyæøå]$/.test(w)) return syllables(w) === 1 ? `${w}e` : w;
	// "sulten" → "sultne", "vakker" → "vakre", "enkel" → "enkle".
	if (syllables(w) > 1 && /e[lnr]$/.test(w)) return `${dropUnstressedE(w)}e`;
	// "dum" → "dumme", "slem" → "slemme".
	if (syllables(w) === 1 && /[aeiouyæøå]m$/.test(w)) return `${w}me`;
	return `${w}e`;
}

/** Applies `form` to the last word of an answer, keeping the player's capitalisation of the first letter. */
export function inflectLastWord(answer: string, form: (word: string) => string): string {
	const m = answer.match(/^(.*?)([\p{L}-]+)(\P{L}*)$/u);
	if (!m) return answer;
	const [, before, word, after] = m;
	if (!/^[a-zæøåé-]+$/i.test(word)) return answer;
	const inflected = form(word);
	const cased = word[0] === word[0].toUpperCase() ? inflected[0].toUpperCase() + inflected.slice(1) : inflected;
	return before + cased + after;
}
