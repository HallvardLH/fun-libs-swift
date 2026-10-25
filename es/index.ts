// Game rules for Spanish stories: what a blank asks for, its hint and wand words, and making the finished story
// agree with the answers ("un (Sustantivo)" with "casa" → "una casa", "una (Adjetivo) casa" with "pequeño" → "una pequeña casa").
import type { StorySegment } from '../lib';
import { adjectiveForm, DETERMINER_WORDS, determinerFor, genderOf, inflectLastWord, isPlural, pluralOf, readDeterminer, takesEl } from './inflect';
import { bare, CATEGORIES, fold, FOLDED, type Category } from './words';

type Form = 'indef' | 'plural';
interface PromptInfo {
	category: Category;
	form: Form;
}

/** Ways of writing a word type, mapped to a category (accent-free): "Cosa" → "sustantivo", "Ropa" → "prenda". The order matters. */
const ALIASES: [RegExp, string][] = [
	[/^(verbo|accion)\b.*(gerundio|ando\b|iendo\b|\bing\b)/, 'verbo en gerundio'],
	[/^(verbo|accion)\b.*(participio|\bhaber\b|\bha\b)/, 'verbo en participio'],
	[/^(verbo|accion)\b.*(pasado|preterito|ayer)/, 'verbo en pasado'],
	[/^(verbo|accion)\b.*(ado|ido)\b/, 'verbo en participio'],
	[/^(verbo|accion)\b.*(presente|ahora)/, 'verbo en presente'],
	[/^(verbo|accion|infinitivo)\b/, 'verbo'],
	[/comparativ/, 'comparativo'],
	[/superlativ/, 'superlativo'],
	[/^(adj|adjetivo|palabra descriptiva|descripcion|cualidad|caracteristica)\b/, 'adjetivo'],
	[/^(adverbio|adv)\b/, 'adverbio'],
	[/^(sustantivo|sust|cosa|cosas|objeto|nombre comun)$/, 'sustantivo'],
	[/^(nombre de (un |una )?(nina|chica|mujer)|nombre femenino|nina|chica|muchacha)$/, 'nombre de nina'],
	[/^(nombre de (un |una )?(nino|chico|hombre)|nombre masculino|nino|chico|muchacho)$/, 'nombre de nino'],
	[/apellido/, 'apellido'],
	[/^(nombre propio|nombre de persona|apodo|persona|personaje|alguien)$/, 'nombre'],
	[/^(sitio|localizacion|ubicacion|destino)$/, 'lugar'],
	[/^(pueblo|capital)$/, 'ciudad'],
	[/^(nacion)$/, 'pais'],
	[/^(bicho|bichito)$/, 'insecto'],
	[/^(pajaro)$/, 'ave'],
	[/^(pescado)$/, 'pez'],
	[/^(monstruo|ser fantastico|ser magico|criatura fantastica|personaje de cuento)$/, 'criatura'],
	[/^(plato|comida tipica|alimento)$/, 'comida'],
	[/^(golosina|caramelo|chuche|dulces)$/, 'dulce'],
	[/^(refresco|trago)$/, 'bebida'],
	[/^(ropa|prenda de vestir|prenda de ropa|articulo de ropa|vestimenta)$/, 'prenda'],
	[/^(trabajo|oficio|empleo|ocupacion)$/, 'profesion'],
	[/^(sentimiento|estado de animo|humor)$/, 'emocion'],
	[/^(ruido|efecto de sonido|efecto sonoro|onomatopeya)$/, 'sonido'],
	[/^(interjeccion|grito|expresion)$/, 'exclamacion'],
	[/^(tiempo atmosferico|meteorologia)$/, 'clima'],
	[/^(tiempo|periodo de tiempo|cantidad de tiempo|unidad de tiempo|lapso|rato)$/, 'duracion'],
	[/^(transporte|medio de transporte|coche|carro)$/, 'vehiculo'],
	[/^(cuarto|cuarto de la casa|habitacion de la casa|estancia)$/, 'habitacion'],
	[/^(construccion)$/, 'edificio'],
	[/^(utensilio)$/, 'herramienta'],
	[/^(pariente|miembro de la familia|familia)$/, 'familiar'],
	[/^(dolencia|mal)$/, 'enfermedad'],
	[/^(materia|clase|curso)( de la escuela| del colegio)?$/, 'asignatura'],
	[/^(danza|paso de baile)$/, 'baile'],
	[/^(aficion|hobby)$/, 'pasatiempo'],
	[/^(letra del (abecedario|alfabeto))$/, 'letra'],
	[/^(heroe|super heroe)$/, 'superheroe'],
	[/^(figura historica|persona historica)$/, 'personaje historico'],
	[/^(celebridad|persona famosa|cantante famoso|actor|actriz|futbolista|influencer|youtuber|deportista|cantante)$/, 'famoso'],
	[/^(titulo de cancion|tema musical)$/, 'cancion'],
	[/^(filme|titulo de pelicula|film)$/, 'pelicula'],
	[/^(programa de (tv|television)|serie de (tv|television)|show)$/, 'serie'],
	[/^(empresa|compania|firma)$/, 'marca'],
	[/^(palabra graciosa|palabra inventada|palabra rara|palabra loca|tonteria)$/, 'palabra tonta'],
	[/^colou?r(es)?$/, 'color'],
	[/^cifra\b/, 'numero'],
	[/^numero\b/, 'numero'],
	[/^nombre\b|\bnombre$/, 'nombre'],
	[/^ciudad\b/, 'ciudad'],
	[/^fruta\b/, 'fruta'],
	[/^animal\b/, 'animal'],
	[/^adjetivo\b/, 'adjetivo'],
	[/^sustantivo\b/, 'sustantivo'],
	[/^verbo\b/, 'verbo'],
];

/** English word types, for Spanish stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'adjetivo',
	noun: 'sustantivo',
	verb: 'verbo',
	adverb: 'adverbio',
	name: 'nombre',
	place: 'lugar',
	food: 'comida',
	number: 'numero',
	'body part': 'parte del cuerpo',
	country: 'pais',
	emotion: 'emocion',
	feeling: 'emocion',
	occupation: 'profesion',
	job: 'profesion',
	sound: 'sonido',
	'article of clothing': 'prenda',
	clothing: 'prenda',
	weather: 'clima',
	superhero: 'superheroe',
	'historical figure': 'personaje historico',
	instrument: 'instrumento',
	vegetable: 'verdura',
	vehicle: 'vehiculo',
	celebrity: 'famoso',
	exclamation: 'exclamacion',
	beverage: 'bebida',
	drink: 'bebida',
	insect: 'insecto',
	room: 'habitacion',
	building: 'edificio',
	furniture: 'mueble',
	toy: 'juguete',
	tool: 'herramienta',
	bird: 'ave',
	fish: 'pez',
	pet: 'mascota',
	monster: 'criatura',
	sport: 'deporte',
	disease: 'enfermedad',
	dessert: 'postre',
	candy: 'dulce',
	movie: 'pelicula',
	song: 'cancion',
	'tv show': 'serie',
	month: 'mes',
	'day of the week': 'dia de la semana',
	letter: 'letra',
	word: 'palabra',
	'silly word': 'palabra tonta',
	superlative: 'superlativo',
	comparative: 'comparativo',
	'verb -ing': 'verbo en gerundio',
	'verb -ed': 'verbo en pasado',
	'past tense verb': 'verbo en pasado',
	'boy name': 'nombre de nino',
	'girl name': 'nombre de nina',
	'last name': 'apellido',
};

// Leading words that don't change what kind of word is asked for: "Tu animal favorito", "Un tipo de fruta", "Otro nombre".
const FILLER = /^(el|la|los|las|un|una|unos|unas|tu|tus|su|sus|mi|mis|mismo|misma|otro|otra|otros|otras|algun|alguna|cualquier|cualquiera|nuevo|nueva|tipo de|clase de|especie de|nombre de( un| una| el| la)?(?!\s+(un |una )?(nino|nina|chico|chica|hombre|mujer|persona)\b)|the|a|an|your|same|random|another)\s+/;
// Words that follow a word type without changing it: "animal favorito", "fruta que te guste".
const TRAILING = /\s+(favorito|favorita|favoritos|favoritas|que .*|del dia|de la suerte)$/;

function tidy(prompt: string): string {
	let t = fold(prompt)
		.toLowerCase()
		.replace(/\//g, ' o ')
		.replace(/[0-9()[\]{}"“”«»#:!?¡¿.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		t = t.replace(FILLER, '').replace(TRAILING, '');
	}
	return t;
}

/** The accent-free category key for a tidied word type, or null. */
function keyFor(t: string): string | null {
	if (FOLDED[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias && FOLDED[alias]) return alias;
	if (ENGLISH[t] && FOLDED[ENGLISH[t]]) return ENGLISH[t];
	return null;
}

/** Singular guesses for the first word of a plural word type: "animales" → "animal", "frutas" → "fruta", "partes del cuerpo". */
function singularsOf(t: string): string[] {
	const [first, ...rest] = t.split(' ');
	if (!first.endsWith('s') || first.length < 4) return [];
	const forms = [first.slice(0, -1), first.slice(0, -2)];
	if (first.endsWith('ces')) forms.push(`${first.slice(0, -3)}z`);
	return forms.map((f) => [f, ...rest].join(' '));
}

/** What a blank asks for: "Animal en plural" → the animal category, plural. Null when it isn't recognised. */
function promptInfo(prompt: string): PromptInfo | null {
	const label = prompt.replace(/\s*\d+$/, '');
	let form: Form = 'indef';
	let t = tidy(label);
	if (!t) return null;
	const plural = t.match(/^(.+?) (en )?plural$/) ?? t.match(/^plural (de |del )?(.+)$/);
	if (plural) {
		form = 'plural';
		t = (plural[0].startsWith('plural') ? plural[2] : plural[1]).trim();
	}

	let key = keyFor(t);
	if (!key) {
		for (const s of singularsOf(t)) {
			key = keyFor(s);
			if (key) {
				form = 'plural';
				break;
			}
		}
	}
	// "Animal marino", "Gran animal": drop words from the back, then from the front.
	const words = t.split(' ');
	for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	return key ? { category: FOLDED[key], form } : null;
}

/** A word in the form the blank asks for. */
function shape(word: string, { category, form }: PromptInfo): string {
	if (form !== 'plural') return word;
	if (category.kind === 'noun') return pluralOf(word);
	if (category.kind === 'adjective') return adjectiveForm(word, 'm', true);
	return word;
}

/** "a, b y c", with "e" before a word that starts with an i sound. */
function list(words: string[]): string {
	if (words.length < 2) return words.join('');
	const last = words[words.length - 1];
	return `${words.slice(0, -1).join(', ')} ${/^(i|hi(?!e|a))/i.test(last) ? 'e' : 'y'} ${last}`;
}

/** Help text for a blank, e.g. "Un animal: elefante, jirafa, ardilla." */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	const { category, form } = info;
	if (form === 'indef' || category.kind === 'other') return category.hint;
	const examples = category.words.slice(0, 3).map((w) => shape(bare(w), info));
	const head = category.hint.replace(/:.*$/, '');
	return `${head}. En plural, como ${list(examples)}.`;
}

/** A random wand word in the form the blank asks for, or '' when there is none. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(bare(words[Math.floor(Math.random() * words.length)]), info);
}

// ----- Agreement in the finished story -----

const MATCH_ADVERB = 'un poco|muy|tan|más|menos|demasiado|bastante|súper|super|re|poco';
const MATCH_VERB = 'era|es|está|estaba|fue|parecía|parece|quedó|se veía|se ve|se sentía|resultó|eran|son|están|estaban|fueron|parecían|parecen|quedaron|estará|será';
/** The determiner at the end of the text before a blank, with the contractions al and del. */
const DETERMINER_END = new RegExp(`(^|[^\\p{L}])(${DETERMINER_WORDS}|al|del)(\\s+)$`, 'iu');
/** A determiner, an optional adverb at the end of the text: "una muy ". */
const DETERMINER_ADVERB_END = new RegExp(`(^|[^\\p{L}])(${DETERMINER_WORDS}|mi|mis|tu|tus|su|sus|dos|tres|cuatro|cinco)\\s+(?:(?:${MATCH_ADVERB})\\s+)?$`, 'iu');
/** "la casa era muy ", "los perros ": determiner, a noun, maybe a verb like "era", maybe an adverb. */
const NOUN_AFTER_DETERMINER_END = new RegExp(`(^|[^\\p{L}])(${DETERMINER_WORDS}|mi|mis|tu|tus|su|sus|dos|tres|cuatro|cinco)\\s+([\\p{L}-]+)\\s+(?:(?:${MATCH_VERB})\\s+)?(?:(?:${MATCH_ADVERB})\\s+)?$`, 'iu');
const NOUN_BLANK_AFTER = new RegExp(`^\\s+(?:(?:${MATCH_VERB})\\s+)?(?:(?:${MATCH_ADVERB})\\s+)?$`, 'i');
/** What the player typed starts with a determiner of their own, "la casa de mi abuela". */
const OWN_DETERMINER = /^(el|la|los|las|un|una|unos|unas|mi|mis|tu|tus|su|sus|este|esta|estos|estas|ese|esa|esos|esas|aquel|aquella|aquellos|aquellas|otro|otra|otros|otras|algún|alguna|algunos|algunas|nuestro|nuestra|nuestros|nuestras)\s+\S/i;
/** "un poco (Adjetivo)" is an adverb, not an article: it says nothing about the noun. */
const UN_POCO_END = /(^|[^\p{L}])un\s+poco\s+$/iu;
/** "todo el (Sustantivo)": "todo" follows the noun as well as the article does. */
const TODO_END = /(^|[^\p{L}])(todo|toda|todos|todas)(\s+)(\p{L}+)(\s+)$/iu;
/** An answer that is a phrase with a preposition ("de color rojo", "a rayas") keeps its form. */
const PREPOSITION_PHRASE = /^(de|a|con|sin|en|para|por)\s/i;
/** The player's own article, capitalised mid-sentence: "Vi (Animal)" with "El perro" → "Vi el perro". */
const CAPITAL_ARTICLE = /^(El|La|Los|Las|Un|Una|Unos|Unas)(\s+)(?=\p{Ll})/u;
/** Text that ends a sentence (or is empty), after which a capital stays. */
const SENTENCE_END = /(^|[.!?…:]["»”]?)\s*$|[«"“—¡¿]\s*$/u;
/** Between adjective blanks that describe the same noun: " ", ", " or " y ". */
const ADJECTIVE_LINK = /^(\s+|\s*,\s+|\s+(y|e)\s+)$/i;

const matchCase = (word: string, like: string) => (like[0] === like[0].toUpperCase() && like[0] !== like[0].toLowerCase() ? word[0].toUpperCase() + word.slice(1) : word);
const firstWord = (answer: string) => answer.trim().toLowerCase().split(/\s+/)[0] ?? '';

/** "a el" → "al", "de el" → "del", at the end of a text that is followed by "el". */
const contract = (text: string) =>
	text.replace(/(^|[^\p{L}])(a|de)\s+el(\s+)$/iu, (_, before: string, prep: string, space: string) => {
		const lower = prep.toLowerCase();
		const joined = lower === 'a' ? 'al' : 'del';
		return before + (prep[0] === prep[0].toUpperCase() ? joined[0].toUpperCase() + joined.slice(1) : joined) + space;
	});

interface Head {
	/** Null when the noun can be either ("el/la astronauta") or its gender is unknown. */
	gender: 'm' | 'f' | null;
	plural: boolean;
	/** The adjective stands before the noun, which shortens "bueno" to "buen" and "grande" to "gran". */
	beforeNoun: boolean;
}

/**
 * Makes the words around the answers agree with them, in place:
 * - "un (Sustantivo)" with "casa" → "una casa", when the noun's gender is known; adjective blanks around it follow.
 * - "una (Adjetivo) casa" with "pequeño" → "una pequeña casa"; "los (Adjetivo) perros" → "grandes".
 * - "a (Lugar)" with "el parque" → "al parque"; "un (Sustantivo)" with "una casa" → "una casa": the player's own article wins.
 * `prompts` are the blanks' labels by prompt index; `answered` says which have a player's word.
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	const wordInfo = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
	};
	const isNoun = (i: number) => wordInfo(i)?.category.kind === 'noun';
	/** 'm' or 'f' when the blank asks for a boy's or a girl's name. */
	const nameGender = (i: number): 'm' | 'f' | null => {
		const category = wordInfo(i)?.category;
		return category === FOLDED['nombre de nino'] ? 'm' : category === FOLDED['nombre de nina'] ? 'f' : null;
	};
	const isAdjective = (i: number) => {
		const info = wordInfo(i);
		return info?.category.kind === 'adjective' && info.form === 'indef';
	};
	/** Gender and number of a noun blank's answer. */
	const nounHead = (i: number): Head => {
		const answer = segments[i].text;
		const gender = genderOf(answer);
		return { gender: gender === 'm' || gender === 'f' ? gender : null, plural: wordInfo(i)!.form === 'plural' || isPlural(answer), beforeNoun: false };
	};
	/** Index of the text before a run of adjective blanks ending at `i`: "una (Adj) (Adj) (Sustantivo)". */
	const textBefore = (i: number): number => {
		let j = i - 1;
		while (j >= 2 && isAdjective(j - 1) && ADJECTIVE_LINK.test(segments[j].text)) j -= 2;
		return j;
	};

	// Nouns: the determiner before one (and any adjective blanks in between) follows its gender and number.
	for (let i = 1; i < segments.length; i += 2) {
		if (!isNoun(i)) continue;
		const lead = segments[textBefore(i)];
		const m = lead.text.match(DETERMINER_END);
		if (OWN_DETERMINER.test(segments[i].text)) {
			// The player typed their own article: drop the story's.
			if (m) lead.text = lead.text.replace(DETERMINER_END, (_, before: string, written: string, space: string) => before + (/^(al|del)$/i.test(written) ? (written.toLowerCase() === 'al' ? 'a' : 'de') + space : ''));
			continue;
		}
		if (!m) continue;
		const { gender, plural } = nounHead(i);
		// "el agua", "un águila", but "una gran águila": only right before the noun.
		const el = !plural && gender === 'f' && textBefore(i) === i - 1 && takesEl(firstWord(segments[i].text));
		lead.text = lead.text.replace(DETERMINER_END, (_, before: string, written: string, space: string) => {
			const contracted = written.toLowerCase();
			if (contracted === 'al' || contracted === 'del') {
				const fixed = determinerFor('el', gender, plural, el);
				const prep = contracted === 'al' ? 'a' : 'de';
				return fixed === 'el' || !fixed ? before + written + space : before + matchCase(prep, written) + ' ' + fixed + space;
			}
			const fixed = determinerFor(written, gender, plural, el);
			return before + (fixed ? matchCase(fixed, written) : written) + space;
		});
		// "todo el (Sustantivo)" with "pizza" → "toda la pizza".
		lead.text = lead.text.replace(TODO_END, (all: string, before: string, todo: string, s1: string, det: string, s2: string) => {
			const read = readDeterminer(det);
			if (!read || /^(al|del)$/i.test(det)) return all;
			const fixed = determinerFor(todo, read.gender, read.plural);
			return fixed ? before + matchCase(fixed, todo) + s1 + det + s2 : all;
		});
		lead.text = contract(lead.text);
	}

	// The head noun an adjective group agrees with, from the noun blank next to it or the noun written in the story.
	const headFor = (first: number, last: number): Head | null => {
		const lead = segments[first - 1]?.text ?? '';
		const after = segments[last + 1]?.text ?? '';
		const fromDeterminer = (text: string) => {
			const det = text.match(DETERMINER_ADVERB_END)?.[2];
			return det ? readDeterminer(det) : null;
		};
		// "una (Adjetivo) (Sustantivo)": the noun after the adjectives.
		if (/^\s+$/.test(after) && isNoun(last + 2)) {
			const head = nounHead(last + 2);
			const det = fromDeterminer(lead);
			return { ...head, gender: head.gender ?? det?.gender ?? null, beforeNoun: true };
		}
		// "(Sustantivo) (Adjetivo)" and "(Sustantivo) era (Adjetivo)": the noun before them.
		// A masculine or feminine name before the verb ("(Nombre femenino) estaba (Adjetivo)") tells the gender too.
		if (first >= 2 && NOUN_BLANK_AFTER.test(lead) && nameGender(first - 2)) return { gender: nameGender(first - 2), plural: false, beforeNoun: false };
		if (first >= 2 && isNoun(first - 2) && NOUN_BLANK_AFTER.test(lead)) {
			const head = nounHead(first - 2);
			const det = fromDeterminer(segments[first - 3]?.text ?? '');
			return { ...head, gender: head.gender ?? det?.gender ?? null };
		}
		// A noun written in the story: "una (Adjetivo) casa", "la casa era (Adjetivo)".
		const det = UN_POCO_END.test(lead) ? null : lead.match(DETERMINER_ADVERB_END);
		if (det) {
			const read = readDeterminer(det[2]);
			const next = after.match(/^\s+([\p{L}-]+)/u)?.[1];
			const nextGender = next ? genderOf(next) : null;
			if (next && nextGender) return { gender: nextGender === 'c' ? read?.gender ?? null : nextGender, plural: isPlural(next) || !!read?.plural, beforeNoun: true };
			// "buen"/"gran" only when a noun follows: "un (Adjetivo) perro", not "es un (Adjetivo)."
			return read ? { gender: read.gender, plural: !!read.plural, beforeNoun: !!next } : null;
		}
		const subject = lead.match(NOUN_AFTER_DETERMINER_END);
		if (subject) {
			const read = readDeterminer(subject[2]);
			const gender = genderOf(subject[3]);
			// A noun of unknown gender still has the article's gender and number: "los debates son (Adjetivo)".
			if (gender || read) return { gender: gender === 'm' || gender === 'f' ? gender : read?.gender ?? null, plural: isPlural(subject[3]) || !!read?.plural, beforeNoun: false };
		}
		return null;
	};

	// Adjectives, a run of blanks at a time.
	const done = new Set<number>();
	for (let i = 1; i < segments.length; i += 2) {
		if (!isAdjective(i) || done.has(i)) continue;
		let first = i;
		while (first >= 3 && isAdjective(first - 2) && ADJECTIVE_LINK.test(segments[first - 1].text)) first -= 2;
		let last = i;
		while (last + 2 < segments.length && isAdjective(last + 2) && ADJECTIVE_LINK.test(segments[last + 1].text)) last += 2;
		for (let j = first; j <= last; j += 2) done.add(j);
		const head = headFor(first, last);
		if (!head) continue;
		for (let j = first; j <= last; j += 2) {
			if (PREPOSITION_PHRASE.test(segments[j].text.trim())) continue;
			const beforeNoun = head.beforeNoun;
			segments[j].text = inflectLastWord(segments[j].text, (w) => adjectiveForm(w, head.gender, head.plural, beforeNoun));
		}
	}

	// The player's own article, capitalised in the middle of a sentence: "Vi (Animal)" with "El perro" → "Vi el perro".
	for (let i = 1; i < segments.length; i += 2) {
		const info = wordInfo(i);
		if (!info || !(info.category.kind === 'noun' || info.category === FOLDED.lugar) || SENTENCE_END.test(segments[i - 1].text)) continue;
		segments[i].text = segments[i].text.replace(CAPITAL_ARTICLE, (_, article: string, space: string) => article.toLowerCase() + space);
	}

	// "a (Lugar)" with "el parque" → "al parque". A title like "El Rey León" keeps its capital "El": "a El Rey León".
	for (let i = 1; i < segments.length; i += 2) {
		if (!wordInfo(i) || !/^el\s+\S/.test(segments[i].text)) continue;
		const lead = segments[i - 1];
		const joined = contract(`${lead.text}el `);
		if (joined === `${lead.text}el `) continue;
		lead.text = joined;
		segments[i].text = segments[i].text.replace(/^el\s+/i, '');
	}
}

export { CATEGORIES };
