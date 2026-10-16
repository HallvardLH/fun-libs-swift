// Portuguese word forms: noun gender and plurals, determiners (o/um… and their contractions with de, em, a, por) and
// adjective agreement. Rules cover regular words; the irregular ones that come up in the game are listed by hand.
import { NOUNS } from './words';

/** 'c' is a noun that goes with either, like "o/a dentista"; the story's own article stays. */
export type Gender = 'm' | 'f' | 'c';

const UNACCENT: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', â: 'a', ê: 'e', ô: 'o' };
const unaccent = (w: string) => w.replace(/[áéíóúâêô]/g, (c) => UNACCENT[c]);
const hasAccent = (w: string) => /[áéíóúâêô]/.test(w);
const syllables = (w: string) => w.match(/[aeiouáéíóúâêôãõü]+/g)?.length ?? 0;
const WORD = /^[a-zàáâãçéêíóôõúü-]+$/;

// ----- Nouns -----

/** Words in -ão whose plural isn't -ões. */
const AO_PLURALS: Record<string, string> = {
	pão: 'pães',
	cão: 'cães',
	alemão: 'alemães',
	capitão: 'capitães',
	escrivão: 'escrivães',
	charlatão: 'charlatães',
	mão: 'mãos',
	irmão: 'irmãos',
	cidadão: 'cidadãos',
	órgão: 'órgãos',
	órfão: 'órfãos',
	cristão: 'cristãos',
	chão: 'chãos',
	grão: 'grãos',
	vão: 'vãos',
	são: 'sãos',
	anão: 'anões',
	pagão: 'pagãos',
	campeão: 'campeões',
};
const IRREGULAR_PLURALS: Record<string, string> = {
	'couve-flor': 'couves-flores',
	mal: 'males',
	cônsul: 'cônsules',
	ovo: 'ovos',
	osso: 'ossos',
	olho: 'olhos',
	jovem: 'jovens',
	homem: 'homens',
	item: 'itens',
	nuvem: 'nuvens',
	ordem: 'ordens',
	imagem: 'imagens',
	viagem: 'viagens',
	garagem: 'garagens',
	mensagem: 'mensagens',
	fácil: 'fáceis',
	difícil: 'difíceis',
	útil: 'úteis',
	réptil: 'répteis',
	país: 'países',
};
/** Singular words that end in -s and don't change in the plural. */
const INVARIABLE = new Set(['lápis', 'pires', 'atlas', 'vírus', 'arco-íris', 'arranha-céus', 'ônibus', 'cais', 'tênis', 'tórax', 'óculos', 'pires']);
/** Words ending in -s that are singular, so the article before them stays "o/um". */
const SINGULAR_S = new Set(['país', 'mês', 'gás', 'freguês', 'português', 'francês', 'inglês', 'japonês', 'chinês', 'burguês', 'cortês', 'dois', 'três', 'mais', 'menos', 'pus', 'cais', 'lápis', 'pires', 'atlas', 'vírus', 'ônibus', 'tênis', 'óculos', 'arco-íris', 'arranha-céus']);

/** The first word of a typed answer, which is the noun: "tarte de maçã" → "tarte". */
const headWord = (answer: string) => answer.trim().toLowerCase().split(/\s+/)[0] ?? '';

/** True when a typed answer looks like a plural: "gatos", "cães", "animais", "limões". */
export function isPlural(answer: string): boolean {
	const w = headWord(answer);
	if (!w.endsWith('s') || INVARIABLE.has(w) || SINGULAR_S.has(w) || NOUNS[w]) return false;
	return true;
}

/** Guesses of a plural's singular, to look up its gender: "limões" → "limão", "animais" → "animal", "gatos" → "gato". */
function singularCandidates(w: string): string[] {
	const out = [w.slice(0, -1), w.slice(0, -2)];
	if (w.endsWith('ões')) out.push(`${w.slice(0, -3)}ão`);
	if (w.endsWith('ães')) out.push(`${w.slice(0, -3)}ão`, `${w.slice(0, -3)}ao`);
	if (w.endsWith('ais')) out.push(`${w.slice(0, -3)}al`);
	if (w.endsWith('eis')) out.push(`${w.slice(0, -3)}el`, `${w.slice(0, -3)}il`);
	if (w.endsWith('éis')) out.push(`${w.slice(0, -3)}el`);
	if (w.endsWith('óis')) out.push(`${w.slice(0, -3)}ol`);
	if (w.endsWith('uis')) out.push(`${w.slice(0, -3)}ul`);
	if (w.endsWith('ns')) out.push(`${w.slice(0, -2)}m`);
	if (/(res|zes)$/.test(w)) out.push(w.slice(0, -2));
	return out;
}

/** Gender by ending, for a singular word that isn't in the list. Null when the ending doesn't say. */
function genderByEnding(w: string): Gender | null {
	if (/ista$/.test(w)) return 'c';
	if (/(ção|dade|agem|tude|umbre|ície|ice|ez|eza|ura|ncia|ância|ência|ite)$/.test(w) || (/são$/.test(w) && w.length > 5)) return 'f';
	if (/ião$/.test(w)) return null;
	if (/(ema|oma)$/.test(w)) return 'm';
	if (/ão$/.test(w)) return 'm';
	if (/o$/.test(w)) return 'm';
	if (/(a|ã)$/.test(w)) return 'f';
	if (/[rlms]$|x$/.test(w)) return 'm';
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

/** Plural of a word: "gato" → "gatos", "limão" → "limões", "animal" → "animais", "papel" → "papéis", "luz" → "luzes". */
export function pluralOf(noun: string): string {
	const space = noun.trim().indexOf(' ');
	if (space > 0) return `${pluralOf(noun.slice(0, space))}${noun.slice(space)}`;
	const w = noun.toLowerCase();
	if (IRREGULAR_PLURALS[w]) return IRREGULAR_PLURALS[w];
	if (INVARIABLE.has(w)) return w;
	if (AO_PLURALS[w]) return AO_PLURALS[w];
	if (w.endsWith('ão')) return `${w.slice(0, -2)}ões`;
	if (/[aeiouãõáéíóúâêô]$/.test(w)) return `${w}s`;
	if (w.endsWith('m')) return `${w.slice(0, -1)}ns`;
	if (/[rz]$/.test(w)) return `${w}es`;
	if (w.endsWith('al')) return `${w.slice(0, -2)}ais`;
	if (w.endsWith('el')) return hasAccent(w) ? `${w.slice(0, -2)}eis` : `${w.slice(0, -2)}éis`;
	if (w.endsWith('ol')) return `${w.slice(0, -2)}óis`;
	if (w.endsWith('ul')) return `${w.slice(0, -2)}uis`;
	if (w.endsWith('il')) return hasAccent(w) ? `${w.slice(0, -2)}eis` : `${w.slice(0, -2)}is`;
	if (w.endsWith('s')) {
		// "mês" → "meses", "português" → "portugueses"; "lápis" and "pires" don't change.
		if (syllables(w) === 1 || /[áéíóúâêô]s$/.test(w)) return `${unaccent(w)}es`;
		return w;
	}
	return `${w}s`;
}

// ----- Determiners -----

/** Each row is masculine singular, feminine singular, masculine plural, feminine plural. */
const DETERMINERS: [string, string, string, string][] = [
	['um', 'uma', 'uns', 'umas'],
	['o', 'a', 'os', 'as'],
	['este', 'esta', 'estes', 'estas'],
	['esse', 'essa', 'esses', 'essas'],
	['aquele', 'aquela', 'aqueles', 'aquelas'],
	['meu', 'minha', 'meus', 'minhas'],
	['teu', 'tua', 'teus', 'tuas'],
	['seu', 'sua', 'seus', 'suas'],
	['nosso', 'nossa', 'nossos', 'nossas'],
	['outro', 'outra', 'outros', 'outras'],
	['algum', 'alguma', 'alguns', 'algumas'],
	['nenhum', 'nenhuma', 'nenhuns', 'nenhumas'],
	['muito', 'muita', 'muitos', 'muitas'],
	['pouco', 'pouca', 'poucos', 'poucas'],
	['todo', 'toda', 'todos', 'todas'],
	['mesmo', 'mesma', 'mesmos', 'mesmas'],
	['', '', 'vários', 'várias'],
	['', '', 'dois', 'duas'],
];

/** Contractions of a preposition and an article. Each is masculine singular, feminine singular, masculine plural, feminine plural. */
const CONTRACT_DEFINITE: Record<string, [string, string, string, string]> = {
	de: ['do', 'da', 'dos', 'das'],
	em: ['no', 'na', 'nos', 'nas'],
	a: ['ao', 'à', 'aos', 'às'],
	por: ['pelo', 'pela', 'pelos', 'pelas'],
};
const CONTRACT_INDEFINITE: Record<string, [string, string, string, string]> = {
	de: ['dum', 'duma', 'duns', 'dumas'],
	em: ['num', 'numa', 'nuns', 'numas'],
};

/** Words that give a number but no gender: "mais", "três", "cada". */
const SINGULAR_ONLY = /^(cada|qualquer)$/i;
const PLURAL_ONLY = /^(três|quatro|cinco|seis|sete|oito|nove|dez|ambos|ambas)$/i;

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
/** A contraction mapped to its preposition, article family and position: "ao" → ["a", "o", 0]. */
const CONTRACTIONS = new Map<string, { prep: string; family: string; index: number }>();
for (const [prep, forms] of Object.entries(CONTRACT_DEFINITE)) forms.forEach((form, index) => CONTRACTIONS.set(form, { prep, family: 'o', index }));
for (const [prep, forms] of Object.entries(CONTRACT_INDEFINITE)) forms.forEach((form, index) => CONTRACTIONS.set(form, { prep, family: 'um', index }));

/** The determiners that change with the noun, as a regex alternation (longest first so "uma" beats "um"). */
export const DETERMINER_WORDS = [...new Set([...DETERMINERS.flat().filter(Boolean), ...CONTRACTIONS.keys()])].sort((a, b) => b.length - a.length).join('|');

/** The determiners that can tell an adjective its noun's gender: not "muito" and "pouco", which are adverbs just as often. */
export const ADJECTIVE_DETERMINER_WORDS = [...new Set([...DETERMINERS.filter((r) => r[0] !== 'muito' && r[0] !== 'pouco').flat().filter(Boolean), ...CONTRACTIONS.keys()])].sort((a, b) => b.length - a.length).join('|');

/** The possessives that follow an article in Portuguese: "o meu cão", "na minha casa". */
export const POSSESSIVE_WORDS = ['meu', 'minha', 'meus', 'minhas', 'teu', 'tua', 'teus', 'tuas', 'seu', 'sua', 'seus', 'suas', 'nosso', 'nossa', 'nossos', 'nossas'].join('|');

export interface ReadDeterminer {
	/** The masculine singular form of its row: "um", "o", "meu". */
	family: string;
	gender: 'm' | 'f' | null;
	plural: boolean | null;
	/** The preposition that came with it, written out: "ao" gives "a". */
	prep?: string;
	/** Written as a contraction of um/uma ("num"), which is kept that way. */
	contractedIndefinite?: boolean;
}

/** What a determiner as written stands for: "uma" is the feminine singular of "um", "ao" is "a" + the masculine "o". */
export function readDeterminer(word: string, prep?: string): ReadDeterminer | null {
	const w = word.toLowerCase();
	const contraction = CONTRACTIONS.get(w);
	if (contraction) {
		return { family: contraction.family, gender: contraction.index % 2 === 0 ? 'm' : 'f', plural: contraction.index >= 2, prep: contraction.prep, contractedIndefinite: contraction.family === 'um' };
	}
	const f = FORM_OF.get(w);
	if (f !== undefined) return { family: DETERMINERS[ROW_OF.get(w)!][0] || DETERMINERS[ROW_OF.get(w)!][2], gender: f % 2 === 0 ? 'm' : 'f', plural: f >= 2, prep: prep?.toLowerCase() };
	if (SINGULAR_ONLY.test(w)) return { family: w, gender: null, plural: false };
	if (PLURAL_ONLY.test(w)) return { family: w, gender: null, plural: true };
	return null;
}

/** The determiner and preposition for a noun, joined the way Portuguese does it: "a" + "o" → "ao", "em" + "a" → "na". */
export function joinDeterminer(read: ReadDeterminer, gender: 'm' | 'f' | null, plural: boolean | null): string | null {
	const row = DETERMINERS.find((r) => r[0] === read.family || (!r[0] && r[2] === read.family));
	if (!row) return null;
	const g = gender ?? read.gender ?? 'm';
	const p = plural ?? read.plural ?? false;
	const index = (p ? 2 : 0) + (g === 'f' ? 1 : 0);
	const det = row[index] || row[2 + (g === 'f' ? 1 : 0)];
	const prep = read.prep;
	if (!prep) return det;
	if (read.family === 'o' && CONTRACT_DEFINITE[prep]) return CONTRACT_DEFINITE[prep][index];
	if (read.family === 'um' && read.contractedIndefinite && CONTRACT_INDEFINITE[prep]) return CONTRACT_INDEFINITE[prep][index];
	return `${prep} ${det}`;
}

/** An article typed by the player ("o parque") and the preposition before it, joined: "a" + "a praia" → "à praia". */
export function contract(prep: string, article: string): string | null {
	const index = ['o', 'a', 'os', 'as'].indexOf(article.toLowerCase());
	const forms = CONTRACT_DEFINITE[prep.toLowerCase()];
	return forms && index >= 0 ? forms[index] : null;
}

// ----- Adjectives -----

/** Comparatives and a few others that are the same for both genders. */
const SAME_GENDER = new Set(['melhor', 'pior', 'maior', 'menor', 'superior', 'inferior', 'exterior', 'interior', 'anterior', 'posterior', 'cortês', 'marrom', 'cinza', 'rosa', 'laranja', 'turquesa']);

/**
 * An adjective in the form its noun asks for. Answers are masculine singular ("vermelho", "grande"); `gender` null keeps it
 * masculine.
 */
export function adjectiveForm(adjective: string, gender: 'm' | 'f' | null, plural: boolean): string {
	let w = adjective.toLowerCase();
	if (gender === 'f' && !SAME_GENDER.has(w)) {
		if (w === 'mau') w = 'má';
		else if (w === 'bom') w = 'boa';
		else if (w.endsWith('o')) w = `${w.slice(0, -1)}a`;
		else if (w.endsWith('ês')) w = `${w.slice(0, -2)}esa`;
		else if (w.endsWith('or') && !SAME_GENDER.has(w)) w = `${w}a`;
		else if (/u$/.test(w)) w = `${w}a`;
		else if (/ão$/.test(w)) w = `${w.slice(0, -2)}ona`;
	}
	if (!plural) return w;
	if (w === 'má') return 'más';
	return pluralOf(w);
}

/** Applies `form` to the last word of an answer, keeping the player's capitalisation of the first letter. */
export function inflectLastWord(answer: string, form: (word: string) => string): string {
	const m = answer.match(/^(.*?)([\p{L}-]+)(\P{L}*)$/u);
	if (!m) return answer;
	const [, before, word, after] = m;
	if (!/^[a-zàáâãçéêíóôõúü-]+$/i.test(word)) return answer;
	const inflected = form(word);
	const cased = word[0] === word[0].toUpperCase() ? inflected[0].toUpperCase() + inflected.slice(1) : inflected;
	return before + cased + after;
}
