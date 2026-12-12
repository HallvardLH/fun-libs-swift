// Italian word forms: noun gender and plurals, articles (il/lo/l'/la, un/uno/una/un'), their contractions with prepositions
// (al, allo, all', alla… del, dal, nel, sul), demonstratives, possessives and adjective agreement. Rules cover regular words;
// the irregular ones that come up in the game are listed by hand.
import { NOUNS } from './words';

/** 'c' is a noun that goes with either, like "il/la insegnante"; the story's own article stays. */
export type Gender = 'm' | 'f' | 'c';
/** How the next word starts: a vowel, s+consonant / z / gn / ps / x / y ("lo"), or an ordinary consonant ("il"). */
export type Sound = 'v' | 's' | 'c';

const APOSTROPHE = '’';

/** The sound a word starts with, which decides il/lo/l', un/uno, quel/quello/quell', bel/bello/bell'. */
export function soundOf(text: string): Sound {
	const w = text.trim().toLowerCase().replace(/^[«"“(]\s*/, '');
	if (!w) return 'c';
	// "i" before a vowel is a consonant sound and takes lo/uno/gli like s+consonant: "lo iodio", "lo yogurt".
	if (/^[aeiouàèéìòùh]/.test(w)) return /^i[aeiou]/.test(w) ? 's' : 'v';
	if (/^(s[^aeiouàèéìòù\s]|z|gn|ps|pn|x|y)/.test(w)) return 's';
	return 'c';
}

// ----- Nouns -----

const headWord = (answer: string) => answer.trim().toLowerCase().split(/\s+/)[0] ?? '';

const IRREGULAR_PLURALS: Record<string, string> = {
	uomo: 'uomini',
	mano: 'mani',
	amico: 'amici',
	nemico: 'nemici',
	greco: 'greci',
	porco: 'porci',
	ombelico: 'ombelichi',
	zio: 'zii',
	dio: 'dei',
	bue: 'buoi',
	uovo: 'uova',
	paio: 'paia',
	dito: 'dita',
	braccio: 'bracci',
	ginocchio: 'ginocchi',
	labbro: 'labbra',
	osso: 'ossa',
	'lecca-lecca': 'lecca-lecca',
	'yo-yo': 'yo-yo',
};
/** Plurals in -a of masculine nouns, which are feminine: "le uova", "le dita". */
const FEMININE_PLURALS = new Set(['ali', 'armi', 'orecchie', 'uova', 'paia', 'dita', 'labbra', 'ossa', 'braccia', 'ginocchia', 'lenzuola', 'mura', 'centinaia', 'migliaia']);
/** Words that don't change in the plural. */
const INVARIABLE = new Set(['taxi', 'safari', 'bikini', 'alibi', 'brindisi', 'panda', 'lama', 'zoo', 'cinema', 'film', 'sport', 'computer', 'bar', 'hotel', 'menu', 'mouse', 'jeans', 'yogurt', 'autobus', 'camion', 'tram', 'clown', 'troll', 'robot', 'puzzle', 'peluche', 'kiwi', 'banjo', 'ukulele', 'sushi', 'hamburger', 'basket', 'rugby', 'golf', 'tennis', 'judo', 'mais', 'sci', 'garage', 'taco', 'virus', 'gol', 'video', 'foto', 'moto', 'auto', 'radio', 'specie', 'serie', 'crisi', 'tesi', 'analisi', 'bebè', 'yacht', 'marshmallow', 'tiramisù', 'caffè', 'tè', 'papà', 'città', 'università', 'età', 'virtù', 'gioventù', 're']);
/** Words in -co that aren't -ico but still take -ci: "greci", "porci", "monaci". */
const SOFT_CO = new Set(['amico', 'nemico', 'greco', 'porco', 'monaco', 'sindaco', 'parroco', 'medico', 'stomaco']);
/** Words in -ico that keep the hard sound: "fichi", "antichi", "ombelichi". */
const HARD_ICO = new Set(['fico', 'carico', 'antico', 'ombelico', 'solletico', 'strascico', 'intonaco', 'buco', 'cuoco', 'fuoco', 'gioco', 'poco']);
/** -logo words that aren't people keep the hard sound: "dialoghi", "cataloghi" (but "psicologi", "biologi"). */
const HARD_LOGO = new Set(['dialogo', 'catalogo', 'monologo', 'prologo', 'epilogo', 'decalogo']);

/** Plural of a masculine word in -co or -go: "parco" → "parchi", "medico" → "medici", "lago" → "laghi", "psicologo" → "psicologi". */
function hardPlural(w: string): string {
	const stem = w.slice(0, -1);
	if (/co$/.test(w)) return SOFT_CO.has(w) || (/ico$/.test(w) && !HARD_ICO.has(w)) ? `${stem}i` : `${w.slice(0, -2)}chi`;
	return /ologo$/.test(w) && !HARD_LOGO.has(w) ? `${stem}i` : `${w.slice(0, -2)}ghi`;
}

/** Gender by ending, for a singular word that isn't in the list. Null when the ending doesn't say. */
function genderByEnding(w: string): Gender | null {
	if (/ista$/.test(w)) return 'c';
	if (/(zione|sione|gione|tà|tù|trice|udine|ie|ura)$/.test(w)) return 'f';
	if (/(ore|mento|ggio|ale|ere|ario|iere|ismo|ino|one)$/.test(w)) return 'm';
	if (/(ma)$/.test(w) && /(problema|tema|sistema|programma|diploma|poema|panorama|fantasma|clima|dramma)$/.test(w)) return 'm';
	if (/o$/.test(w)) return 'm';
	if (/a$/.test(w)) return 'f';
	return null;
}

/** True when a typed answer looks like a plural: "gatti", "mele", "amici". */
export function isPlural(answer: string): boolean {
	const w = headWord(answer);
	if (FEMININE_PLURALS.has(w)) return true;
	if (!/[ie]$/.test(w) || NOUNS[w] || INVARIABLE.has(w)) return false;
	if (/i$/.test(w)) return singularCandidates(w).some((s) => NOUNS[s]) || /(chi|ghi|ci|gi|zi|li|ni|ri|ti|vi)$/.test(w);
	return /(he|[^aeiou]e|ie)$/.test(w) && singularCandidates(w).some((s) => NOUNS[s]);
}

/** Guesses of a plural's singular, to look up its gender: "gatti" → "gatto", "mele" → "mela", "amici" → "amico". */
function singularCandidates(w: string): string[] {
	const out: string[] = [];
	const stem = w.slice(0, -1);
	if (w.endsWith('i')) out.push(`${stem}o`, `${stem}e`, `${stem}io`, `${stem}a`, stem);
	if (w.endsWith('e')) out.push(`${stem}a`, `${stem}`);
	// "arance" → "arancia", "piogge" → "pioggia".
	if (/[cg]e$/.test(w)) out.push(`${stem}ia`);
	if (w.endsWith('chi') || w.endsWith('che')) out.push(`${w.slice(0, -3)}co`, `${w.slice(0, -3)}ca`);
	if (w.endsWith('ghi') || w.endsWith('ghe')) out.push(`${w.slice(0, -3)}go`, `${w.slice(0, -3)}ga`);
	if (w.endsWith('ci')) out.push(`${w.slice(0, -2)}co`);
	for (const [singular, plural] of Object.entries(IRREGULAR_PLURALS)) if (plural === w) out.push(singular);
	return out;
}

/** Gender of a noun as typed, from the word list or its ending. Null when unknown. */
export function genderOf(answer: string): Gender | null {
	const word = headWord(answer);
	if (!/^[a-zàèéìòùï'’-]+$/.test(word)) return null;
	if (NOUNS[word]) return NOUNS[word];
	if (FEMININE_PLURALS.has(word)) return 'f';
	if (isPlural(word)) {
		// A plural in -i of a word in -a is masculine ("problemi"): "posti" isn't the plural of "posta".
		const fromA = (s: string) => word.endsWith('i') && s.endsWith('a') && NOUNS[s] === 'f';
		for (const s of singularCandidates(word)) if (NOUNS[s] && !fromA(s)) return NOUNS[s];
		for (const s of singularCandidates(word)) {
			const g = genderByEnding(s);
			if (g) return g;
		}
	}
	return genderByEnding(word);
}

/** Plural of a word: "gatto" → "gatti", "mela" → "mele", "cane" → "cani", "amico" → "amici", "mucca" → "mucche". */
export function pluralOf(noun: string): string {
	const space = noun.trim().indexOf(' ');
	if (space > 0) return `${pluralOf(noun.slice(0, space))}${noun.slice(space)}`;
	const w = noun.toLowerCase();
	if (IRREGULAR_PLURALS[w]) return IRREGULAR_PLURALS[w];
	if (INVARIABLE.has(w) || /[àèéìòù]$/.test(w) || /[bcdfghjklmnpqrstvwxyz]$/.test(w)) return w;
	const gender = NOUNS[w] ?? genderByEnding(w);
	const stem = w.slice(0, -1);
	if (w.endsWith('o')) {
		if (gender === 'f') return w;
		if (/[cg]o$/.test(w)) return hardPlural(w);
		if (/io$/.test(w)) return stem;
		return `${stem}i`;
	}
	if (w.endsWith('a')) {
		if (gender === 'm') return `${stem}i`;
		if (/ca$/.test(w)) return `${w.slice(0, -2)}che`;
		if (/ga$/.test(w)) return `${w.slice(0, -2)}ghe`;
		// "ciliegie", "camicie", but "arance", "piogge"; a stressed -ìa keeps its i: "allergie", "bugie".
		if (/[cg]ia$/.test(w)) return /[aeiou][cg]ia$/.test(w) || /[rl]gia$/.test(w) ? `${stem}e` : `${w.slice(0, -2)}e`;
		return `${stem}e`;
	}
	if (w.endsWith('e')) return `${stem}i`;
	return w;
}

// ----- Determiners -----

type Row = { ms: string; mp: string; fs: string; fp: string };
const FAMILIES: Record<string, Row> = {
	questo: { ms: 'questo', mp: 'questi', fs: 'questa', fp: 'queste' },
	mio: { ms: 'mio', mp: 'miei', fs: 'mia', fp: 'mie' },
	tuo: { ms: 'tuo', mp: 'tuoi', fs: 'tua', fp: 'tue' },
	suo: { ms: 'suo', mp: 'suoi', fs: 'sua', fp: 'sue' },
	nostro: { ms: 'nostro', mp: 'nostri', fs: 'nostra', fp: 'nostre' },
	vostro: { ms: 'vostro', mp: 'vostri', fs: 'vostra', fp: 'vostre' },
	loro: { ms: 'loro', mp: 'loro', fs: 'loro', fp: 'loro' },
	ogni: { ms: 'ogni', mp: 'ogni', fs: 'ogni', fp: 'ogni' },
};
/** Every written form of a determiner family, with what it stands for. */
const FORMS = new Map<string, { family: string; gender: 'm' | 'f' | null; plural: boolean }>();
const add = (form: string, family: string, gender: 'm' | 'f' | null, plural: boolean) => {
	if (!FORMS.has(form)) FORMS.set(form, { family, gender, plural });
};
for (const [family, r] of Object.entries(FAMILIES)) {
	add(r.ms, family, 'm', false);
	add(r.mp, family, 'm', true);
	add(r.fs, family, 'f', false);
	add(r.fp, family, 'f', true);
}
for (const f of ['il', 'lo']) add(f, 'il', 'm', false);
add('la', 'il', 'f', false);
add('i', 'il', 'm', true);
add('gli', 'il', 'm', true);
add('le', 'il', 'f', true);
for (const f of ['un', 'uno']) add(f, 'un', 'm', false);
add('una', 'un', 'f', false);
add('dei', 'un', 'm', true);
add('degli', 'un', 'm', true);
add('delle', 'un', 'f', true);
for (const f of ['quel', 'quello']) add(f, 'quel', 'm', false);
add('quella', 'quel', 'f', false);
add('quei', 'quel', 'm', true);
add('quegli', 'quel', 'm', true);
add('quelle', 'quel', 'f', true);

/** Prepositions that join the article, with the contracted form for each article. */
const CONTRACTIONS: Record<string, Record<string, string>> = {
	a: { il: 'al', lo: 'allo', [`l${APOSTROPHE}`]: `all${APOSTROPHE}`, la: 'alla', i: 'ai', gli: 'agli', le: 'alle' },
	di: { il: 'del', lo: 'dello', [`l${APOSTROPHE}`]: `dell${APOSTROPHE}`, la: 'della', i: 'dei', gli: 'degli', le: 'delle' },
	da: { il: 'dal', lo: 'dallo', [`l${APOSTROPHE}`]: `dall${APOSTROPHE}`, la: 'dalla', i: 'dai', gli: 'dagli', le: 'dalle' },
	in: { il: 'nel', lo: 'nello', [`l${APOSTROPHE}`]: `nell${APOSTROPHE}`, la: 'nella', i: 'nei', gli: 'negli', le: 'nelle' },
	su: { il: 'sul', lo: 'sullo', [`l${APOSTROPHE}`]: `sull${APOSTROPHE}`, la: 'sulla', i: 'sui', gli: 'sugli', le: 'sulle' },
};
/** A contracted form mapped back to its preposition and article. */
const CONTRACTED = new Map<string, { prep: string; article: string }>();
for (const [prep, forms] of Object.entries(CONTRACTIONS)) for (const [article, form] of Object.entries(forms)) if (!form.endsWith(APOSTROPHE)) CONTRACTED.set(form, { prep, article });
// "dei", "degli" and "delle" are both di + the article and the plural of un: the preposition reading wins before a blank only when written with one.
CONTRACTED.delete('dei');
CONTRACTED.delete('degli');
CONTRACTED.delete('delle');

/** The words that can stand before a noun blank, as a regex alternation (longest first so "uno" beats "un"). */
export const DETERMINER_WORDS = [...FORMS.keys(), ...CONTRACTED.keys()].sort((a, b) => b.length - a.length).join('|');
export const PREPOSITIONS = 'a|di|da|in|su';
/** Possessives that follow an article: "il mio cane", "nella tua casa". */
export const POSSESSIVE_WORDS = ['mio', 'mia', 'miei', 'mie', 'tuo', 'tua', 'tuoi', 'tue', 'suo', 'sua', 'suoi', 'sue', 'nostro', 'nostra', 'nostri', 'nostre', 'vostro', 'vostra', 'vostri', 'vostre', 'loro'].join('|');

export interface ReadDeterminer {
	/** "il", "un", "quel", "questo", "mio"… */
	family: string;
	gender: 'm' | 'f' | null;
	plural: boolean | null;
	/** The preposition that came with it, written out: "al" gives "a". */
	prep?: string;
}

/** What a determiner as written stands for: "una" is the feminine singular of "un", "al" is "a" + "il". */
export function readDeterminer(word: string, prep?: string): ReadDeterminer | null {
	const w = word.toLowerCase();
	const c = CONTRACTED.get(w);
	if (c) {
		const base = FORMS.get(c.article)!;
		return { family: 'il', gender: base.gender, plural: base.plural, prep: c.prep };
	}
	const f = FORMS.get(w);
	if (!f) return null;
	return { family: f.family, gender: f.gender, plural: f.plural, prep: prep?.toLowerCase() };
}

export interface Joined {
	text: string;
	/** Ends in an apostrophe, so no space follows. */
	elided: boolean;
}

/** The article for a gender, number and next sound: "il", "lo", "l'", "la", "i", "gli", "le". */
function definite(g: 'm' | 'f', plural: boolean, sound: Sound): string {
	if (plural) return g === 'f' ? 'le' : sound === 'c' ? 'i' : 'gli';
	if (g === 'f') return sound === 'v' ? `l${APOSTROPHE}` : 'la';
	return sound === 'c' ? 'il' : sound === 's' ? 'lo' : `l${APOSTROPHE}`;
}

/**
 * The determiner for a noun, joined with its preposition: "a" + "il" → "al" or "alla" or "all'", "un" → "una"/"uno"/"un'",
 * "quel" → "quella"/"quello"/"quell'". `sound` is how the next word starts.
 */
export function joinDeterminer(read: ReadDeterminer, gender: 'm' | 'f' | null, plural: boolean | null, sound: Sound): Joined | null {
	const g = gender ?? read.gender ?? 'm';
	const p = plural ?? read.plural ?? false;
	let det: string;
	if (read.family === 'il') det = definite(g, p, sound);
	else if (read.family === 'un') det = p ? (g === 'f' ? 'delle' : sound === 'c' ? 'dei' : 'degli') : g === 'f' ? (sound === 'v' ? `un${APOSTROPHE}` : 'una') : sound === 's' ? 'uno' : 'un';
	else if (read.family === 'quel') {
		det = p ? (g === 'f' ? 'quelle' : sound === 'c' ? 'quei' : 'quegli') : g === 'f' ? (sound === 'v' ? `quell${APOSTROPHE}` : 'quella') : sound === 'c' ? 'quel' : sound === 's' ? 'quello' : `quell${APOSTROPHE}`;
	} else {
		const row = FAMILIES[read.family];
		if (!row) return null;
		det = p ? (g === 'f' ? row.fp : row.mp) : g === 'f' ? row.fs : row.ms;
	}
	const prep = read.prep;
	if (prep && read.family === 'il' && CONTRACTIONS[prep]) {
		const form = CONTRACTIONS[prep][det];
		return { text: form, elided: form.endsWith(APOSTROPHE) };
	}
	const text = prep ? `${prep} ${det}` : det;
	return { text, elided: det.endsWith(APOSTROPHE) };
}

/** A preposition followed by an article typed by the player, joined: "a" + "il parco" → "al parco". */
export function contract(prep: string, article: string): Joined | null {
	const form = CONTRACTIONS[prep.toLowerCase()]?.[article.toLowerCase().replace(/['’]/, APOSTROPHE)];
	return form ? { text: form, elided: form.endsWith(APOSTROPHE) } : null;
}

// ----- Adjectives -----

/** Colours and a few others that never change. */
const INVARIABLE_ADJECTIVES = new Set(['rosa', 'viola', 'blu', 'beige', 'marrone', 'arancione', 'turchese', 'pari', 'dispari', 'gratis', 'anti']);
// "marrone", "arancione" and "turchese" end in -e and take -i in the plural; the rest never change.
const NEVER_CHANGE = new Set(['rosa', 'viola', 'blu', 'beige', 'pari', 'dispari', 'gratis', 'anti']);

/** "bello" and "buono" before a noun follow the article: "un bel cane", "un bello specchio", "un bell'albero", "un buon amico". */
function prenominal(w: string, g: 'm' | 'f', plural: boolean, sound: Sound): string | null {
	if (w === 'bello') {
		if (plural) return g === 'f' ? 'belle' : sound === 'c' ? 'bei' : 'begli';
		if (g === 'f') return sound === 'v' ? `bell${APOSTROPHE}` : 'bella';
		return sound === 'c' ? 'bel' : sound === 's' ? 'bello' : `bell${APOSTROPHE}`;
	}
	if (w === 'buono') {
		if (plural) return g === 'f' ? 'buone' : 'buoni';
		if (g === 'f') return 'buona';
		return sound === 's' ? 'buono' : 'buon';
	}
	return null;
}

/**
 * An adjective in the form its noun asks for. Answers are masculine singular ("rosso", "grande"); `gender` null keeps it
 * masculine. `sound` is given when the adjective stands before the noun and says how the next word starts ("bel", "bell'").
 */
export function adjectiveForm(adjective: string, gender: 'm' | 'f' | null, plural: boolean, sound?: Sound): string {
	const w = adjective.toLowerCase();
	const g: 'm' | 'f' = gender === 'f' ? 'f' : 'm';
	if (sound) {
		const special = prenominal(w, g, plural, sound);
		if (special) return special;
	}
	if (NEVER_CHANGE.has(w)) return w;
	const stem = w.slice(0, -1);
	if (w.endsWith('o')) {
		if (g === 'f') return plural ? (/[cg]o$/.test(w) ? `${w.slice(0, -1)}he` : `${stem}e`) : `${stem}a`;
		if (!plural) return w;
		if (/[cg]o$/.test(w)) return hardPlural(w);
		if (/io$/.test(w)) return stem;
		return `${stem}i`;
	}
	if (w.endsWith('e')) return plural ? `${stem}i` : w;
	if (w.endsWith('a')) {
		if (!plural) return w;
		return g === 'f' ? (/ca$/.test(w) ? `${w.slice(0, -2)}che` : /ga$/.test(w) ? `${w.slice(0, -2)}ghe` : `${stem}e`) : `${stem}i`;
	}
	return w;
}

/** Applies `form` to the last word of an answer, keeping the player's capitalisation of the first letter. */
export function inflectLastWord(answer: string, form: (word: string) => string): string {
	const m = answer.match(/^(.*?)([\p{L}-]+)(\P{L}*)$/u);
	if (!m) return answer;
	const [, before, word, after] = m;
	if (!/^[a-zàèéìòùï-]+$/i.test(word)) return answer;
	const inflected = form(word);
	const cased = word[0] === word[0].toUpperCase() ? inflected[0].toUpperCase() + inflected.slice(1) : inflected;
	return before + cased + after;
}

export { INVARIABLE_ADJECTIVES };

/** Definite articles and their contractions, for spotting "il" and "al" before a possessive ("il mio gatto", "nel tuo giardino"). */
export const DEFINITE_WORDS = [...[...FORMS.entries()].filter(([, v]) => v.family === 'il').map(([k]) => k), ...CONTRACTED.keys(), 'dei', 'degli', 'delle'].sort((a, b) => b.length - a.length).join('|');
