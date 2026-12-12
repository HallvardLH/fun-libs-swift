// French word forms: noun gender and plurals, determiners (le/la/l', un/une, ce/cet, mon/ma…) with their contractions
// (au, aux, du, des) and elisions, and adjective agreement. Rules cover regular words; irregular ones are listed by hand.
import { NOUNS } from './words';

/** 'c' is a noun that goes with either, like "un/une astronaute"; the story's own article stays. */
export type Gender = 'm' | 'f' | 'c';

const WORD = /^[a-zàâäçéèêëîïôöùûüœæ'’-]+$/i;
const APOSTROPHE = '’';

// ----- Elision -----

/** Words starting with an aspirated h, which don't take l' or d' ("le hibou"). */
const ASPIRATED_H = new Set(['hibou', 'hamster', 'hérisson', 'homard', 'hache', 'haricot', 'héros', 'hall', 'hockey', 'hurlement', 'honte', 'hanche', 'harpe', 'hasard', 'haie', 'hangar', 'hareng', 'huit', 'hurler', 'handball', 'haut', 'hauteur', 'hotte', 'housse', 'hublot', 'hutte']);

/** True when a word starts with a vowel sound, so "le" becomes "l'" and "de" becomes "d'" before it. */
export function startsWithVowel(text: string): boolean {
	const word = text.trim().toLowerCase().replace(/^[«"“(]\s*/, '');
	if (!word) return false;
	if (/^h/.test(word)) return !ASPIRATED_H.has(word.split(/[\s'’-]/)[0]);
	return /^[aeiouyàâäéèêëîïôöùûüœæ]/.test(word);
}

// ----- Nouns -----

const headWord = (answer: string) => answer.trim().toLowerCase().split(/\s+/)[0] ?? '';

const IRREGULAR_PLURALS: Record<string, string> = {
	œil: 'yeux',
	ciel: 'cieux',
	monsieur: 'messieurs',
	madame: 'mesdames',
	bœuf: 'bœufs',
	œuf: 'œufs',
	os: 'os',
	'gratte-ciel': 'gratte-ciel',
	'arc-en-ciel': 'arcs-en-ciel',
	'chou-fleur': 'choux-fleurs',
	'croque-monsieur': 'croque-monsieur',
	'cerf-volant': 'cerfs-volants',
	'sous-marin': 'sous-marins',
	'chewing-gum': 'chewing-gums',
	'grand-mère': 'grands-mères',
	'grand-père': 'grands-pères',
};
/** Words in -ou that take -x. */
const OU_X = new Set(['bijou', 'caillou', 'chou', 'genou', 'hibou', 'joujou', 'pou']);
/** Words in -al that take -s. */
const AL_S = new Set(['bal', 'carnaval', 'festival', 'récital', 'chacal', 'régal', 'cérémonial']);
/** Words in -ail that take -aux. */
const AIL_AUX = new Set(['travail', 'vitrail', 'corail', 'émail', 'soupirail']);
/** Words in -eau, -au and -eu that take -s. */
const EU_S = new Set(['pneu', 'bleu', 'landau', 'sarrau', 'émeu']);
/** Singular words that end in -s, -x or -z and don't change in the plural. */
const INVARIABLE = new Set(['ours', 'tapis', 'bois', 'pays', 'souris', 'fils', 'repas', 'corps', 'temps', 'jus', 'nez', 'choix', 'prix', 'bras', 'héros', 'cours', 'gaz', 'riz', 'puits', 'gratte-ciel', 'parapluie', 'croque-monsieur', 'tournevis', 'ananas', 'palais', 'succès', 'français', 'anglais', 'hiver', 'pas', 'rhinocéros', 'lilas', 'colis', 'verglas', 'mois', 'fois', 'noix', 'voix', 'croix', 'toux', 'paix', 'doux', 'taux', 'cadenas']);

/** True when a typed answer looks like a plural: "chats", "chevaux", "pommes". */
export function isPlural(answer: string): boolean {
	const w = headWord(answer);
	if (!/[sx]$/.test(w) || INVARIABLE.has(w) || NOUNS[w] || w.length < 3) return false;
	if (singularCandidates(w).some((s) => NOUNS[s])) return true;
	return /(es|ts|ns|rs|ls|ux|aux|ds|ps)$/.test(w);
}

/** Guesses of a plural's singular, to look up its gender: "chevaux" → "cheval", "chats" → "chat", "yeux" → "œil". */
function singularCandidates(w: string): string[] {
	const out = [w.slice(0, -1)];
	if (w.endsWith('aux')) out.push(`${w.slice(0, -3)}al`, `${w.slice(0, -3)}ail`);
	if (w.endsWith('eaux')) out.push(w.slice(0, -1));
	if (w.endsWith('eux')) out.push(`${w.slice(0, -1)}`);
	if (w.endsWith('oux')) out.push(w.slice(0, -1));
	if (w === 'yeux') out.push('œil');
	return out;
}

/** Gender by ending, for a singular word that isn't in the list. Null when the ending doesn't say. */
function genderByEnding(w: string): Gender | null {
	if (/(tion|sion|xion|té|tié|ée|ure|ance|ence|ette|esse|ise|aine|ille|ade|itude|ouille|erie|ie)$/.test(w) && !/(ment|pied)$/.test(w)) return 'f';
	if (/(age|ment|eau|isme|ier|oir|ot|et|ail|eur|ard|aire|ain|in|on|ou|al|il|an|ing|ou|um|é|i|o|u)$/.test(w)) return 'm';
	return null;
}

/** Gender of a noun as typed, from the word list or its ending. Null when unknown. */
export function genderOf(answer: string): Gender | null {
	const word = headWord(answer);
	if (!WORD.test(word)) return null;
	if (NOUNS[word]) return NOUNS[word];
	if (isPlural(word)) {
		for (const s of singularCandidates(word)) if (NOUNS[s]) return NOUNS[s];
		for (const s of singularCandidates(word)) {
			const g = genderByEnding(s);
			if (g) return g;
		}
		return null;
	}
	return genderByEnding(word);
}

/** Plural of a word: "chat" → "chats", "cheval" → "chevaux", "gâteau" → "gâteaux", "nez" → "nez". */
export function pluralOf(noun: string): string {
	const space = noun.trim().indexOf(' ');
	if (space > 0) return `${pluralOf(noun.slice(0, space))}${noun.slice(space)}`;
	const w = noun.toLowerCase();
	if (IRREGULAR_PLURALS[w]) return IRREGULAR_PLURALS[w];
	if (INVARIABLE.has(w) || /[sxz]$/.test(w)) return w;
	if (AIL_AUX.has(w)) return `${w.slice(0, -3)}aux`;
	if (OU_X.has(w)) return `${w}x`;
	if (w.endsWith('al') && !AL_S.has(w)) return `${w.slice(0, -2)}aux`;
	if (/(eau|au|eu)$/.test(w) && !EU_S.has(w)) return `${w}x`;
	return `${w}s`;
}

// ----- Determiners -----

/** Each row is masculine singular, feminine singular, plural, masculine singular before a vowel, feminine singular before a vowel. */
const DETERMINERS: Record<string, [string, string, string, string, string]> = {
	le: ['le', 'la', 'les', `l${APOSTROPHE}`, `l${APOSTROPHE}`],
	un: ['un', 'une', 'des', 'un', 'une'],
	ce: ['ce', 'cette', 'ces', 'cet', 'cette'],
	mon: ['mon', 'ma', 'mes', 'mon', 'mon'],
	ton: ['ton', 'ta', 'tes', 'ton', 'ton'],
	son: ['son', 'sa', 'ses', 'son', 'son'],
	notre: ['notre', 'notre', 'nos', 'notre', 'notre'],
	votre: ['votre', 'votre', 'vos', 'votre', 'votre'],
	leur: ['leur', 'leur', 'leurs', 'leur', 'leur'],
	quel: ['quel', 'quelle', 'quels', 'quel', 'quelle'],
};
/** Written forms mapped to their family and the gender and number they stand for. */
const FORMS = new Map<string, { family: string; gender: 'm' | 'f' | null; plural: boolean }>();
for (const [family, [m, f, p, mv, fv]] of Object.entries(DETERMINERS)) {
	const add = (form: string, gender: 'm' | 'f' | null, plural: boolean) => {
		if (!FORMS.has(form)) FORMS.set(form, { family, gender, plural });
	};
	add(m, 'm', false);
	add(f, 'f', false);
	add(p, null, true);
	add(mv, 'm', false);
	add(fv, 'f', false);
}
FORMS.set('quels', { family: 'quel', gender: 'm', plural: true });
FORMS.set('quelles', { family: 'quel', gender: 'f', plural: true });
FORMS.set('cet', { family: 'ce', gender: 'm', plural: false });
/** Contractions of à or de with le and les, read as the preposition plus the article. */
const CONTRACTIONS: Record<string, { prep: string; plural: boolean }> = { au: { prep: 'à', plural: false }, aux: { prep: 'à', plural: true }, du: { prep: 'de', plural: false } };

/** The words that can stand before a noun blank, as a regex alternation (longest first so "cette" beats "ce"). */
export const DETERMINER_WORDS = [...FORMS.keys(), ...Object.keys(CONTRACTIONS)].filter((w) => !w.endsWith(APOSTROPHE)).sort((a, b) => b.length - a.length).join('|');

export interface ReadDeterminer {
	/** "le", "un", "ce", "mon"… */
	family: string;
	gender: 'm' | 'f' | null;
	plural: boolean | null;
	/** The preposition that came with it, written out: "au" gives "à", "du" gives "de". */
	prep?: string;
}

/** What a determiner as written stands for: "une" is the feminine singular of "un", "au" is "à" + "le". */
export function readDeterminer(word: string, prep?: string): ReadDeterminer | null {
	const w = word.toLowerCase();
	const c = CONTRACTIONS[w];
	if (c) return { family: 'le', gender: c.plural ? null : 'm', plural: c.plural, prep: c.prep };
	const form = FORMS.get(w);
	if (!form) return null;
	return { family: form.family, gender: form.gender, plural: form.plural, prep: prep?.toLowerCase() };
}

export interface Joined {
	/** The preposition and determiner, ready to put in the text. */
	text: string;
	/** Ends in an apostrophe, so no space follows. */
	elided: boolean;
}

/**
 * The determiner for a noun (or for the first word after it), joined with its preposition: "à" + "le" → "au", "de" + "la" →
 * "de la", "de" + "le" + a vowel → "de l'", "ce" + a vowel → "cet".
 * `vowel` says the next word starts with a vowel sound.
 */
export function joinDeterminer(read: ReadDeterminer, gender: 'm' | 'f' | null, plural: boolean | null, vowel: boolean): Joined | null {
	const row = DETERMINERS[read.family];
	if (!row) return null;
	const g = gender ?? read.gender ?? 'm';
	const p = plural ?? read.plural ?? false;
	const det = p ? row[2] : vowel ? row[g === 'f' ? 4 : 3] : row[g === 'f' ? 1 : 0];
	const prep = read.prep;
	if (read.family === 'le' && prep && !det.endsWith(APOSTROPHE)) {
		if (prep === 'à') return { text: det === 'le' ? 'au' : det === 'les' ? 'aux' : `à ${det}`, elided: false };
		if (prep === 'de') return { text: det === 'le' ? 'du' : det === 'les' ? 'des' : `de ${det}`, elided: false };
	}
	const text = prep ? `${prep} ${det}` : det;
	return { text, elided: det.endsWith(APOSTROPHE) };
}

/** "à" or "de" followed by an article typed by the player ("le parc", "les chats"), joined: "à" + "le" → "au". */
export function contract(prep: string, article: string): string | null {
	const a = article.toLowerCase();
	if (prep.toLowerCase() === 'à') return a === 'le' ? 'au' : a === 'les' ? 'aux' : null;
	if (prep.toLowerCase() === 'de') return a === 'le' ? 'du' : a === 'les' ? 'des' : null;
	return null;
}

// ----- Adjectives -----

/** Comparatives and colours that are the same for both genders. */
const SAME_GENDER = new Set(['orange', 'marron', 'kaki']);
/** Comparatives in -eur are regular: "meilleure", "supérieure". */
const COMPARATIVE_EUR = /(meilleur|mineur|majeur|supérieur|inférieur|extérieur|intérieur|antérieur|postérieur|ultérieur)$/;
const FEMININE: Record<string, string> = {
	beau: 'belle',
	nouveau: 'nouvelle',
	vieux: 'vieille',
	fou: 'folle',
	mou: 'molle',
	blanc: 'blanche',
	sec: 'sèche',
	franc: 'franche',
	long: 'longue',
	gros: 'grosse',
	gras: 'grasse',
	bas: 'basse',
	épais: 'épaisse',
	doux: 'douce',
	faux: 'fausse',
	roux: 'rousse',
	frais: 'fraîche',
	favori: 'favorite',
	public: 'publique',
	turc: 'turque',
	grec: 'grecque',
	malin: 'maligne',
	bénin: 'bénigne',
	jumeau: 'jumelle',
	gentil: 'gentille',
	bref: 'brève',
	secret: 'secrète',
	complet: 'complète',
	discret: 'discrète',
	inquiet: 'inquiète',
	violet: 'violette',
	muet: 'muette',
	coquet: 'coquette',
	net: 'nette',
	sot: 'sotte',
	nul: 'nulle',
	pareil: 'pareille',
	bon: 'bonne',
	gai: 'gaie',
};
const IRREGULAR_ADJECTIVE_PLURALS = new Set(['banal', 'final', 'fatal', 'natal', 'naval', 'bancal', 'glacial']);

/** The masculine form that goes before a vowel: "un bel arbre", "un nouvel ami", "un vieil homme". */
const BEFORE_VOWEL: Record<string, string> = { beau: 'bel', nouveau: 'nouvel', vieux: 'vieil', fou: 'fol', mou: 'mol' };

/**
 * An adjective in the form its noun asks for. Answers are masculine singular ("rouge", "grand"); `gender` null keeps it
 * masculine. `vowel` says the next word starts with a vowel sound, which gives "bel", "nouvel" and "vieil".
 */
export function adjectiveForm(adjective: string, gender: 'm' | 'f' | null, plural: boolean, vowel = false): string {
	const w = adjective.toLowerCase();
	let form = w;
	if (gender === 'f' && !SAME_GENDER.has(w)) {
		if (FEMININE[w]) form = FEMININE[w];
		else if (/e$/.test(w)) form = w;
		else if (/eux$/.test(w)) form = `${w.slice(0, -1)}se`;
		else if (COMPARATIVE_EUR.test(w)) form = `${w}e`;
		else if (/teur$/.test(w)) form = `${w.slice(0, -4)}trice`;
		else if (/eur$/.test(w)) form = `${w.slice(0, -1)}se`;
		else if (/er$/.test(w)) form = `${w.slice(0, -2)}ère`;
		else if (/(el|eil)$/.test(w)) form = `${w}le`;
		else if (/(en|on)$/.test(w)) form = `${w}ne`;
		else if (/if$/.test(w)) form = `${w.slice(0, -1)}ve`;
		else if (/(as)$/.test(w) && w.length > 3) form = `${w}se`;
		else if (/x$/.test(w)) form = `${w.slice(0, -1)}se`;
		else form = `${w}e`;
	} else if (gender !== 'f' && vowel && !plural && BEFORE_VOWEL[w]) {
		return BEFORE_VOWEL[w];
	}
	if (!plural) return form;
	if (/[sxz]$/.test(form)) return form;
	if (form.endsWith('al') && !IRREGULAR_ADJECTIVE_PLURALS.has(form)) return `${form.slice(0, -2)}aux`;
	if (form.endsWith('eau')) return `${form}x`;
	return `${form}s`;
}

/** Applies `form` to the last word of an answer, keeping the player's capitalisation of the first letter. */
export function inflectLastWord(answer: string, form: (word: string) => string): string {
	const m = answer.match(/^(.*?)([\p{L}-]+)(\P{L}*)$/u);
	if (!m) return answer;
	const [, before, word, after] = m;
	if (!/^[a-zàâäçéèêëîïôöùûüœæ-]+$/i.test(word)) return answer;
	const inflected = form(word);
	const cased = word[0] === word[0].toUpperCase() ? inflected[0].toUpperCase() + inflected.slice(1) : inflected;
	return before + cased + after;
}
