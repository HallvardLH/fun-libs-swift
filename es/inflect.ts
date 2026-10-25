// Spanish word forms: noun gender and plurals, determiners (un/una, el/la…) and adjective agreement.
// Rules cover regular words; the irregular ones that come up in the game are listed by hand.
import { NOUNS } from './words';

/** 'c' is a noun that goes with either, like "el/la astronauta"; the story's own article stays. */
export type Gender = 'm' | 'f' | 'c';

const UNACCENT: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
const ACCENT: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
const unaccent = (w: string) => w.replace(/[áéíóú]/g, (c) => UNACCENT[c]);
/** Puts an accent on the last vowel: "raton" → "ratón", for the singular of "ratones". */
const accentLast = (w: string) => w.replace(/([aeiou])([^aeiou]*)$/, (_, v: string, rest: string) => ACCENT[v] + rest);
const syllables = (w: string) => w.match(/[aeiouáéíóúü]+/g)?.length ?? 0;

const WORD = /^[a-záéíóúüñ-]+$/;

// ----- Nouns -----

const IRREGULAR_PLURALS: Record<string, string> = {
	país: 'países',
	joven: 'jóvenes',
	examen: 'exámenes',
	imagen: 'imágenes',
	origen: 'orígenes',
	margen: 'márgenes',
	volumen: 'volúmenes',
	crimen: 'crímenes',
	orden: 'órdenes',
	virgen: 'vírgenes',
	carácter: 'caracteres',
	régimen: 'regímenes',
	jersey: 'jerséis',
	ley: 'leyes',
	rey: 'reyes',
	'yoyó': 'yoyós',
	hipo: 'hipos',
	té: 'tés',
	pie: 'pies',
	mamá: 'mamás',
	papá: 'papás',
	sofá: 'sofás',
};

/** Singular words that end in -s and don't change in the plural. */
const INVARIABLE = new Set(['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'crisis', 'tesis', 'análisis', 'virus', 'cactus', 'atlas', 'paraguas', 'cumpleaños', 'rascacielos', 'rompecabezas', 'saltamontes', 'bíceps']);
// Compounds like "abrelatas" and "sacacorchos" are singular and invariable too.
const COMPOUND_S = /^(abre|saca|lava|para|corta|porta|rompe|limpia|quita|pasa|tira|guarda|rasca|salta|cuenta|aprieta)\w*s$/;
/** Words ending in -s that are singular, so the article before them stays "el/un". */
const SINGULAR_S = new Set(['mes', 'tos', 'dos', 'gas', 'bus', 'dios', 'autobús', 'país', 'interés', 'compás', 'anís', 'francés', 'inglés', 'portugués', 'japonés', 'jamás', 'además', 'adiós', 'revés', 'atrás', 'tris', 'pus', 'mas', 'más', 'ciempiés', 'tenis', 'oasis', 'pelvis', 'dosis']);

/** Feminine nouns that start with a stressed a-, which take "el"/"un" in the singular: "el agua", "un águila". */
const STRESSED_A = new Set(['agua', 'águila', 'alma', 'arma', 'hacha', 'hada', 'hambre', 'área', 'ave', 'ala', 'aula', 'asma', 'arpa', 'ancla', 'álgebra', 'habla', 'hampa']);
export const takesEl = (word: string) => STRESSED_A.has(word.toLowerCase());

/** Plurals of words that end in an accented vowel; other words ending in an accented vowel + s are singular ("autobús"). */
const ACCENTED_PLURALS = new Set(['sofás', 'mamás', 'papás', 'menús', 'cafés', 'tés', 'bebés', 'yoyós', 'esquís', 'tiramisús']);

/** True when a typed answer looks like a plural: "gatos", "ratones", "luces". */
export function isPlural(answer: string): boolean {
	const w = headWord(answer);
	if (!w.endsWith('s') || INVARIABLE.has(w) || SINGULAR_S.has(w) || COMPOUND_S.test(w) || NOUNS[w]) return false;
	if (/[áéíóú]s$/.test(w)) return ACCENTED_PLURALS.has(w);
	return !/(sis|itis|us)$/.test(w);
}

/** The noun in a typed answer: its first word, "tarta de manzana" → "tarta". */
const headWord = (answer: string) => answer.trim().toLowerCase().split(/\s+/)[0] ?? '';

/** Guesses of a plural's singular, to look up its gender: "ratones" → "ratón", "luces" → "luz", "gatos" → "gato". */
function singularCandidates(w: string): string[] {
	const out = [w.slice(0, -1), w.slice(0, -2), accentLast(w.slice(0, -2))];
	if (w.endsWith('ces')) out.push(`${w.slice(0, -3)}z`);
	return out;
}

/** Gender by ending, for a singular word that isn't in the list. Null when the ending doesn't say. */
function genderByEnding(w: string): Gender | null {
	if (/(pista|lista|vista|revista)$/.test(w)) return 'f';
	if (/ista$/.test(w)) return 'c';
	if (/(ci[oó]n|si[oó]n|xi[oó]n|dad|tad|tud|umbre|itis|ie|ez|eza|ura|ncia)$/.test(w)) return 'f';
	if (/i[oó]n$/.test(w)) return null;
	if (/(aje|ismo|ero|ador|ón|án|or)$/.test(w)) return 'm';
	if (/o$/.test(w)) return 'm';
	if (/a$/.test(w)) return 'f';
	if (/z$/.test(w)) return 'f';
	if (/d$/.test(w)) return 'f';
	// Most nouns in -l, -r, -n (but -ión), a stressed or plain -i/-u/-y or a consonant from a loanword are masculine:
	// "papel", "collar", "jardín", "kiwi", "menú", "robot", "chef". The feminine ones ("cárcel", "imagen", "ley") are in the word list.
	if (/([lrn]|[iuyáéíóú]|[bcfghjkmptvwx])$/.test(w)) return 'm';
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

/** Plural of a word: "ardilla" → "ardillas", "ratón" → "ratones", "luz" → "luces", "lunes" → "lunes". */
export function pluralOf(noun: string): string {
	const [first, ...rest] = noun.trim().split(/\s+/);
	if (rest.length) return [pluralOf(first), ...rest].join(' ');
	const w = noun.toLowerCase();
	if (IRREGULAR_PLURALS[w]) return IRREGULAR_PLURALS[w];
	if (INVARIABLE.has(w) || COMPOUND_S.test(w)) return w;
	if (/[aeiouáéóú]$/.test(w)) return `${w}s`;
	if (/[íú]$/.test(w)) return `${w}es`;
	if (w.endsWith('z')) return `${w.slice(0, -1)}ces`;
	if (w.endsWith('s')) {
		// "autobús" → "autobuses", "tos" → "toses"; "crisis" and "lunes" don't change.
		if (syllables(w) === 1 || /[áéóú]s$/.test(w)) return `${unaccent(w)}es`;
		return w;
	}
	// Words from English and a few others just add -s: "robot" → "robots", "club" → "clubs".
	if (/[tkpfgbmc]$/.test(w)) return `${w}s`;
	if (/[áéíóú]n$/.test(w)) return `${unaccent(w)}es`;
	return `${w}es`;
}

// ----- Determiners -----

/** Each row is masculine singular, feminine singular, masculine plural, feminine plural. */
const DETERMINERS: [string, string, string, string][] = [
	['un', 'una', 'unos', 'unas'],
	['el', 'la', 'los', 'las'],
	['este', 'esta', 'estos', 'estas'],
	['ese', 'esa', 'esos', 'esas'],
	['aquel', 'aquella', 'aquellos', 'aquellas'],
	['otro', 'otra', 'otros', 'otras'],
	['algún', 'alguna', 'algunos', 'algunas'],
	['ningún', 'ninguna', 'ningunos', 'ningunas'],
	['mucho', 'mucha', 'muchos', 'muchas'],
	['poco', 'poca', 'pocos', 'pocas'],
	['tanto', 'tanta', 'tantos', 'tantas'],
	['todo', 'toda', 'todos', 'todas'],
	['mismo', 'misma', 'mismos', 'mismas'],
	['cierto', 'cierta', 'ciertos', 'ciertas'],
	['', '', 'varios', 'varias'],
];
// Rows whose masculine singular is used before a feminine noun with a stressed a-: "el agua", "un águila", "algún águila".
const EL_ROWS = new Set(['un', 'el', 'algún', 'ningún']);

/** Words that give a number but no gender: "mis", "dos", "cada". */
const SINGULAR_ONLY = /^(mi|tu|su|cada|nuestro|nuestra|vuestro|vuestra)$/i;
const PLURAL_ONLY = /^(mis|tus|sus|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|nuestros|nuestras|vuestros|vuestras|ambos|ambas)$/i;

const ROW_OF = new Map<string, number>();
const FORM_OF = new Map<string, number>();
DETERMINERS.forEach((row, r) =>
	row.forEach((form, f) => {
		if (form && !ROW_OF.has(form)) {
			ROW_OF.set(form, r);
			FORM_OF.set(form, f);
		}
	}),
);

/** What a determiner says about the noun after it: "una" → feminine singular. Gender or number may be unknown. */
export function readDeterminer(word: string): { gender: 'm' | 'f' | null; plural: boolean | null } | null {
	const w = word.toLowerCase();
	const f = FORM_OF.get(w);
	if (f !== undefined) return { gender: f % 2 === 0 ? 'm' : 'f', plural: f >= 2 };
	if (SINGULAR_ONLY.test(w)) return { gender: null, plural: false };
	if (PLURAL_ONLY.test(w)) return { gender: null, plural: true };
	return null;
}

/** The determiners that change with the noun, as a regex alternation: "un|una|unos|…". */
export const DETERMINER_WORDS = [...new Set(DETERMINERS.flat().filter(Boolean))].join('|');

/** `written` ("un", "la"…) in the gender and number of a noun. `el` marks a feminine noun with a stressed a-. Null if it isn't one. */
export function determinerFor(written: string, gender: 'm' | 'f' | null, plural: boolean | null, el = false): string | null {
	const row = ROW_OF.get(written.toLowerCase());
	if (row === undefined) return null;
	const current = readDeterminer(written)!;
	const g = gender ?? current.gender ?? 'm';
	const p = plural ?? current.plural ?? false;
	const forms = DETERMINERS[row];
	if (!p && el && g === 'f' && EL_ROWS.has(forms[0])) return forms[0];
	// "varios" has no singular: it stays plural.
	return forms[(p ? 2 : 0) + (g === 'f' ? 1 : 0)] || forms[2 + (g === 'f' ? 1 : 0)];
}

// ----- Adjectives -----

/** Comparatives and a few others that are the same for both genders. */
const SAME_GENDER = new Set(['mejor', 'peor', 'mayor', 'menor', 'superior', 'inferior', 'exterior', 'interior', 'anterior', 'posterior', 'cortés', 'marrón']);
/** "multicolor", "bicolor": the same for both genders too. */
const SAME_GENDER_END = /color$/;

/** Adjectives that lose their ending before a masculine singular noun: "un buen perro", "un gran perro". */
const SHORT_BEFORE_NOUN: Record<string, string> = { bueno: 'buen', malo: 'mal', primero: 'primer', tercero: 'tercer', grande: 'gran' };

/**
 * An adjective in the form its noun asks for. Answers are masculine singular ("rojo", "grande"); `gender` null keeps it
 * masculine. `beforeNoun` shortens "bueno" to "buen" and "grande" to "gran" in the singular.
 */
export function adjectiveForm(adjective: string, gender: 'm' | 'f' | null, plural: boolean, beforeNoun = false): string {
	let w = adjective.toLowerCase();
	if (!plural && beforeNoun && SHORT_BEFORE_NOUN[w] && (gender !== 'f' || w === 'grande')) return SHORT_BEFORE_NOUN[w];
	if (w === 'joven') return plural ? 'jóvenes' : w;
	if (gender === 'f' && !SAME_GENDER.has(w) && !SAME_GENDER_END.test(w)) {
		if (w.endsWith('o')) w = `${w.slice(0, -1)}a`;
		else if (/(or|ón|án|ín|és)$/.test(w) || w === 'español') w = `${unaccent(w)}a`;
		else if (/(ote|ete)$/.test(w)) w = `${w.slice(0, -1)}a`;
	}
	if (!plural) return w;
	return pluralOf(w);
}

/** Applies `form` to the last word of an answer, keeping the player's capitalisation of the first letter. */
export function inflectLastWord(answer: string, form: (word: string) => string): string {
	const m = answer.match(/^(.*?)([\p{L}-]+)(\P{L}*)$/u);
	if (!m) return answer;
	const [, before, word, after] = m;
	if (!/^[a-záéíóúüñ-]+$/i.test(word)) return answer;
	const inflected = form(word);
	const cased = word[0] === word[0].toUpperCase() ? inflected[0].toUpperCase() + inflected.slice(1) : inflected;
	return before + cased + after;
}
