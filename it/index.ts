// Game rules for Italian stories: what a blank asks for, its hint and wand words, and making the finished story agree with
// the answers ("un (Animale)" with "mucca" → "una mucca", "al (Luogo)" with "spiaggia" → "alla spiaggia", "il (Animale)" with "orso" → "l’orso").
//
// Authors write the article in the masculine form: "il", "un", "quel", "questo", "mio", and with a preposition "al", "del", "nel"
// (also "a il"). The game turns it into the form the answer's gender, number and first sound ask for, and gives adjectives the right ending.
import type { StorySegment } from '../lib';
import { adjectiveForm, contract, DEFINITE_WORDS, DETERMINER_WORDS, genderOf, inflectLastWord, isPlural, joinDeterminer, pluralOf, POSSESSIVE_WORDS, readDeterminer, soundOf, type Sound } from './inflect';
import { bare, CATEGORIES, fold, FOLDED, type Category } from './words';

type Form = 'indef' | 'plural';
interface PromptInfo {
	category: Category;
	form: Form;
}

/** Ways of writing a word type, mapped to a category (accent-free): "Roba" → "sostantivo", "Lavoro" → "mestiere". The order matters. */
const ALIASES: [RegExp, string][] = [
	[/^(verbo|azione)\b.*(gerundio|-?ando|-?endo)/, 'verbo al gerundio'],
	[/^(verbo|azione)\b.*(participio|passato prossimo|\bha\b|\bho\b|aveva)/, 'verbo al participio passato'],
	[/^(verbo|azione)\b.*(imperfetto|faceva|ieri)/, "verbo all'imperfetto"],
	[/^(verbo|azione)\b.*(presente|adesso|\bora\b|\bfa\b)/, 'verbo al presente'],
	[/^(verbo|azione|infinito)\b/, 'verbo'],
	[/comparativo/, 'comparativo'],
	[/superlativo/, 'superlativo'],
	[/^(agg|aggettivo|qualificativo|descrizione|qualita|caratteristica|parola descrittiva)\b/, 'aggettivo'],
	[/^(avv|avverbio)\b/, 'avverbio'],
	[/^(nome comune|sostantivo|cosa|cose|oggetto|roba|affare|coso)$/, 'sostantivo'],
	[/^(nome (di |da )?(ragazzo|maschio|uomo|bambino)|ragazzo|uomo|maschio)$/, 'nome maschile'],
	[/^(nome (di |da )?(ragazza|femmina|donna|bambina)|ragazza|donna|femmina)$/, 'nome femminile'],
	[/^(nome di famiglia|nome della famiglia)$/, 'cognome'],
	[/^(nome proprio|soprannome|nome di persona|nomignolo)$/, 'nome'],
	[/^(posto|sito|localita)$/, 'luogo'],
	[/^(capitale|paesino|villaggio|citta di mare)$/, 'citta'],
	[/^(nazione|stato)$/, 'paese'],
	[/^(bestiolina|insetti|animaletto)$/, 'insetto'],
	[/^(mostro|essere fantastico|essere magico|personaggio fiabesco)$/, 'creatura'],
	[/^(animale da compagnia|animaletto domestico|compagno)$/, 'animale domestico'],
	[/^(piatto|pasto|alimento|cucina)$/, 'cibo'],
	[/^(dessert|dolcetto|torta)$/, 'dolce'],
	[/^(golosita|leccornia|dolciumi)$/, 'caramella'],
	[/^(drink|bibita|bere)$/, 'bevanda'],
	[/^(sentimento|stato d'animo|umore)$/, 'emozione'],
	[/^(lavoro|professione|impiego)$/, 'mestiere'],
	[/^(vestito|abito|capo d'abbigliamento|abbigliamento)$/, 'indumento'],
	[/^(rumore|onomatopea|effetto sonoro|verso)$/, 'suono'],
	[/^(clima|tempo atmosferico|condizioni meteo)$/, 'meteo'],
	[/^(tempo|periodo|lasso di tempo|unita di tempo|momento|quantita di tempo)$/, 'durata'],
	[/^(mezzo di trasporto|trasporto|mezzo)$/, 'veicolo'],
	[/^(arredo|mobilio|mobili)$/, 'mobile'],
	[/^(costruzione|palazzo)$/, 'edificio'],
	[/^(utensile|strumento|arnese)$/, 'attrezzo'],
	[/^(locale|stanza della casa|camera della casa)$/, 'stanza'],
	[/^(materia|materiali)$/, 'materiale'],
	[/^(parente|familiare|membro della famiglia|famiglia)$/, 'parente'],
	[/^(materia|corso|disciplina)( a scuola| scolastica)?$/, 'materia scolastica'],
	[/^(passatempo|attivita|tempo libero)$/, 'hobby'],
	[/^(eroe|super eroe|supereroi|super-eroe)$/, 'supereroe'],
	[/^(figura storica|personalita storica)$/, 'personaggio storico'],
	[/^(celebrita|vip|star|personaggio|persona famosa|cantante|attore|attrice|calciatore|influencer|youtuber)$/, 'personaggio famoso'],
	[/^(titolo di canzone|musica|brano)$/, 'canzone'],
	[/^(titolo di film|lungometraggio)$/, 'film'],
	[/^(programma tv|serie televisiva|programma televisivo|show)$/, 'serie tv'],
	[/^(azienda|ditta|societa|brand|marchio)$/, 'marca'],
	[/^(parola divertente|parola inventata|parola strana|parola assurda|parola sciocca)$/, 'parola buffa'],
	[/^(colori)$/, 'colore'],
	[/^(cifra|numeri)\b/, 'numero'],
	[/^numero\b/, 'numero'],
	[/^citta\b/, 'citta'],
	[/^frutto\b/, 'frutta'],
	[/^animale\b/, 'animale'],
	[/^nome\b/, 'nome'],
];

/** English word types, for Italian stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'aggettivo',
	noun: 'sostantivo',
	verb: 'verbo',
	adverb: 'avverbio',
	name: 'nome',
	place: 'luogo',
	animal: 'animale',
	food: 'cibo',
	number: 'numero',
	color: 'colore',
	colour: 'colore',
	'body part': 'parte del corpo',
	city: 'citta',
	country: 'paese',
	feeling: 'emozione',
	emotion: 'emozione',
	occupation: 'mestiere',
	job: 'mestiere',
	sound: 'suono',
	'article of clothing': 'indumento',
	clothing: 'indumento',
	weather: 'meteo',
	superhero: 'supereroe',
	'historical figure': 'personaggio storico',
	fruit: 'frutta',
	vegetable: 'verdura',
	vehicle: 'veicolo',
	celebrity: 'personaggio famoso',
	exclamation: 'esclamazione',
	beverage: 'bevanda',
	drink: 'bevanda',
	insect: 'insetto',
	room: 'stanza',
	building: 'edificio',
	furniture: 'mobile',
	toy: 'giocattolo',
	tool: 'attrezzo',
	bird: 'uccello',
	fish: 'pesce',
	pet: 'animale domestico',
	monster: 'creatura',
	sport: 'sport',
	disease: 'malattia',
	dessert: 'dolce',
	candy: 'caramella',
	movie: 'film',
	song: 'canzone',
	'tv show': 'serie tv',
	planet: 'pianeta',
	month: 'mese',
	'day of the week': 'giorno della settimana',
	letter: 'lettera',
	word: 'parola',
	'silly word': 'parola buffa',
	superlative: 'superlativo',
	comparative: 'comparativo',
	'verb -ing': 'verbo al gerundio',
	'verb -ed': 'verbo al participio passato',
	'past tense verb': "verbo all'imperfetto",
	'boy name': 'nome maschile',
	'girl name': 'nome femminile',
	'last name': 'cognome',
};

// Leading words that don't change what kind of word is asked for: "Il tuo animale preferito", "Un tipo di frutto", "Un altro nome".
const FILLER = /^(?:il|lo|la|i|gli|le|un|uno|una|del|dello|della|dei|degli|delle|tuo|tua|tuoi|tue|suo|sua|suoi|sue|mio|mia|miei|mie|questo|questa|quel|quella|stesso|stessa|altro|altra|qualche|qualsiasi|un tipo di|tipo di|genere di|specie di|sorta di|nome di(?: un| una)?(?! (?:famiglia|maschio|femmina|ragazzo|ragazza|uomo|donna)\b)|the|a|an|your|same|random|another)\s+/;
// Leading words with an apostrophe: "l'animale", "un'altra città", "nome d'animale".
const FILLER_ELIDED = /^(?:l'|un'|dell'|nell'|nome d'(?:un |una |un')?|altro |altra )/;
// Words that follow a word type without changing it: "animale preferito", "frutto che ti piace".
const TRAILING = /\s+(preferito|preferita|preferiti|preferite|che .*|del giorno|fortunato|fortunata)$/;

function tidy(prompt: string): string {
	let t = fold(prompt)
		.toLowerCase()
		.replace(/\//g, ' o ')
		.replace(/[0-9()[\]{}"“”«»#:!?¡¿.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		t = t.replace(FILLER, '').replace(FILLER_ELIDED, '').replace(TRAILING, '');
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

/** Singular guesses for the first word of a plural word type: "animali" → "animale", "frutti" → "frutto", "verdure" → "verdura". */
function singularsOf(t: string): string[] {
	const [first, ...rest] = t.split(' ');
	if (!/[ie]$/.test(first) || first.length < 4) return [];
	const stem = first.slice(0, -1);
	const forms = first.endsWith('i') ? [`${stem}o`, `${stem}e`, `${stem}a`] : [`${stem}a`, `${stem}e`];
	if (first.endsWith('chi') || first.endsWith('che')) forms.push(`${first.slice(0, -3)}co`, `${first.slice(0, -3)}ca`);
	if (first.endsWith('ghi') || first.endsWith('ghe')) forms.push(`${first.slice(0, -3)}go`, `${first.slice(0, -3)}ga`);
	if (first === 'mestieri') forms.push('mestiere');
	return forms.map((f) => [f, ...rest].join(' '));
}

/** What a blank asks for: "Animali" or "Animale al plurale" → the animal category, plural. Null when it isn't recognised. */
function promptInfo(prompt: string): PromptInfo | null {
	const label = prompt.replace(/\s*\d+$/, '');
	let form: Form = 'indef';
	let t = tidy(label);
	if (!t) return null;
	const plural = t.match(/^(.+?) (al |in )?plurale$/) ?? t.match(/^plurale (di |dei |degli |delle |d')?(.+)$/);
	if (plural) {
		form = 'plural';
		t = (plural[0].startsWith('plurale') ? plural[2] : plural[1]).trim();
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
	// "Animale marino", "Grande animale": drop words from the back, then from the front.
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

/** "a, b e c". */
const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} e ${words[words.length - 1]}`);

/** Help text for a blank, e.g. "Un animale: elefante, giraffa, scoiattolo." */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	const { category, form } = info;
	if (form === 'indef' || category.kind === 'other') return category.hint;
	const examples = category.words.slice(0, 3).map((w) => shape(bare(w), info));
	const head = category.hint.replace(/\s*:.*$/, '');
	return `${head}. Al plurale, come ${list(examples)}.`;
}

/** A random wand word in the form the blank asks for, or '' when there is none. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(bare(words[Math.floor(Math.random() * words.length)]), info);
}

// ----- Agreement in the finished story -----

const MATCH_ADVERB = 'molto|troppo|più|meno|abbastanza|davvero|così|super|poco|piuttosto|assai|tanto|veramente|estremamente';
const MATCH_VERB = 'è|era|sarà|sarebbe|sembra|sembrava|appare|appariva|resta|restava|diventa|diventava|sono|erano|saranno|sembrano|sembravano|restano|diventano|stava|sta|stanno|pare|sembrerà';
const PREPOSITIONS = 'a|di|da|in|su';
/** The text before a blank ends with a determiner, maybe with a preposition: "al ", "di il ", "un ". */
const DETERMINER_END = new RegExp(`(^|[^\\p{L}'’])(?:(${PREPOSITIONS})\\s+)?(${DETERMINER_WORDS})(\\s+)$`, 'iu');
/** A possessive after an article: "il mio ", "nel tuo ", "di il suo ". */
const ARTICLE_POSSESSIVE_END = new RegExp(`(^|[^\\p{L}'’])(?:(${PREPOSITIONS})\\s+)?(${DEFINITE_WORDS})(\\s+)(${POSSESSIVE_WORDS})(\\s+)$`, 'iu');
/** A determiner, an optional adverb at the end of the text: "una molto ". */
const DETERMINER_ADVERB_END = new RegExp(`(^|[^\\p{L}'’])(${DETERMINER_WORDS})\\s+(?:(?:${MATCH_ADVERB})\\s+)?$`, 'iu');
/** "la casa era molto ", "i gatti ": determiner, a noun, maybe a verb like "era", maybe an adverb. */
const NOUN_AFTER_DETERMINER_END = new RegExp(`(^|[^\\p{L}'’])(${DETERMINER_WORDS})\\s+([\\p{L}-]+)\\s+(?:(?:${MATCH_VERB})\\s+)?(?:(?:${MATCH_ADVERB})\\s+)?$`, 'iu');
const NOUN_BLANK_AFTER = new RegExp(`^\\s+(?:(?:${MATCH_VERB})\\s+)?(?:(?:${MATCH_ADVERB})\\s+)?$`, 'i');
/** What the player typed starts with a determiner of their own, "la casa della nonna". */
const OWN_DETERMINER = /^((il|lo|la|i|gli|le|un|uno|una|questo|questa|quel|quella|mio|mia|tuo|tua|suo|sua|nostro|nostra|vostro|vostra|loro|al|allo|alla|ai|agli|alle|del|dello|della|dei|degli|delle|dal|nel|sul)\s+\S|(l|un|all|dell|dall|nell|sull)['’]\S)/i;
/** Between adjective blanks that describe the same noun: " ", ", " or " e ". */
const ADJECTIVE_LINK = /^(\s+|\s*,\s+|\s+e\s+)$/i;
const POSSESSIVE_FAMILIES = new Set(['mio', 'tuo', 'suo', 'nostro', 'vostro', 'loro']);
/** Relatives that take no article after a possessive in the singular: "mia zia", "suo fratello" (but "la loro zia", "i miei zii"). */
const KIN = new Set(['zio', 'zia', 'nonno', 'nonna', 'cugino', 'cugina', 'fratello', 'sorella', 'padre', 'madre', 'figlio', 'figlia', 'marito', 'moglie', 'nipote', 'madrina', 'padrino', 'suocero', 'suocera', 'cognato', 'cognata', 'genero', 'nuora', 'fratellastro', 'sorellastra', 'patrigno', 'matrigna', 'bisnonno', 'bisnonna']);

const matchCase = (word: string, like: string) => (like[0] === like[0].toUpperCase() && like[0] !== like[0].toLowerCase() ? word[0].toUpperCase() + word.slice(1) : word);

interface Head {
	/** Null when the noun can be either ("un/una artista") or its gender is unknown. */
	gender: 'm' | 'f' | null;
	plural: boolean;
	/** How the noun after the adjectives starts, when they stand before it ("un bel albero"); undefined when they follow it. */
	next?: Sound;
}

/**
 * Makes the words around the answers agree with them, in place:
 * - "un (Animale)" with "mucca" → "una mucca"; "il (Animale)" with "orso" → "l’orso"; "quel (Animale)" with "gnu" → "quel gnu".
 * - "al (Luogo)" with "spiaggia" → "alla spiaggia"; "del (Luogo)" with "zoo" → "dello zoo"; "il mio (Animale)" with "gatta" → "la mia gatta".
 * - "una (Aggettivo) (Animale)" with "piccolo" → "una piccola mucca"; "un (Aggettivo) (Animale)" with "bello", "albero" → "un bell’albero".
 * - "a" + "il parco" typed by the player → "al parco".
 * `prompts` are the blanks' labels by prompt index; `answered` says which have a player's word.
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	const wordInfo = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
	};
	const isNoun = (i: number) => wordInfo(i)?.category.kind === 'noun';
	const isAdjective = (i: number) => {
		const info = wordInfo(i);
		return info?.category.kind === 'adjective' && info.form === 'indef';
	};
	/** 'm' or 'f' when the blank asks for a boy's or a girl's first name. */
	const nameGender = (i: number): 'm' | 'f' | null => {
		const category = wordInfo(i)?.category;
		return category === FOLDED['nome maschile'] ? 'm' : category === FOLDED['nome femminile'] ? 'f' : null;
	};
	/** Gender and number of a noun blank's answer. */
	const nounHead = (i: number): Head & { word: string } => {
		const answer = segments[i].text;
		const gender = genderOf(answer);
		return { gender: gender === 'm' || gender === 'f' ? gender : null, plural: wordInfo(i)!.form === 'plural' || isPlural(answer), word: answer };
	};
	/** Index of the text before a run of adjective blanks ending at `i`: "una (Agg) (Agg) (Animale)". */
	const textBefore = (i: number): number => {
		let j = i - 1;
		while (j >= 2 && isAdjective(j - 1) && ADJECTIVE_LINK.test(segments[j].text)) j -= 2;
		return j;
	};

	// The head noun an adjective group agrees with, from the noun blank next to it or the noun written in the story.
	const headFor = (first: number, last: number): Head | null => {
		const lead = segments[first - 1]?.text ?? '';
		const after = segments[last + 1]?.text ?? '';
		const fromDeterminer = (text: string) => {
			const det = text.match(DETERMINER_ADVERB_END)?.[2];
			return det ? readDeterminer(det) : null;
		};
		// "una (Aggettivo) (Animale)": the noun after the adjectives.
		if (/^\s+$/.test(after) && isNoun(last + 2)) {
			const head = nounHead(last + 2);
			return { gender: head.gender ?? fromDeterminer(lead)?.gender ?? null, plural: head.plural, next: soundOf(head.word) };
		}
		// A masculine or feminine first name before the verb ("(Nome femminile) era (Aggettivo)") tells the gender too.
		if (first >= 2 && NOUN_BLANK_AFTER.test(lead) && nameGender(first - 2)) return { gender: nameGender(first - 2), plural: false };
		// "(Animale) (Aggettivo)" and "(Animale) era (Aggettivo)": the noun before them.
		if (first >= 2 && isNoun(first - 2) && NOUN_BLANK_AFTER.test(lead)) {
			const head = nounHead(first - 2);
			return { gender: head.gender ?? fromDeterminer(segments[first - 3]?.text ?? '')?.gender ?? null, plural: head.plural };
		}
		// A noun written in the story: "una (Aggettivo) casa", "la casa era (Aggettivo)", "il gatto (Aggettivo)".
		const det = lead.match(DETERMINER_ADVERB_END);
		if (det) {
			const read = readDeterminer(det[2]);
			const next = after.match(/^\s+([\p{L}'’-]+)/u)?.[1];
			const nextGender = next ? genderOf(next) : null;
			if (next && nextGender) return { gender: nextGender === 'c' ? read?.gender ?? null : nextGender, plural: isPlural(next) || !!read?.plural, next: soundOf(next) };
			return read ? { gender: read.gender, plural: !!read.plural } : null;
		}
		const subject = lead.match(NOUN_AFTER_DETERMINER_END);
		if (subject) {
			const read = readDeterminer(subject[2]);
			const gender = genderOf(subject[3]);
			if (gender) return { gender: gender === 'c' ? read?.gender ?? null : gender, plural: isPlural(subject[3]) || !!read?.plural };
			// A noun the game doesn't know: the story's determiner says it ("una lepre molto (Aggettivo)").
			if (read?.gender) return { gender: read.gender, plural: !!read.plural };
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
			const sound: Sound | undefined = head.next === undefined ? undefined : j < last ? soundOf(segments[j + 2].text) : head.next;
			segments[j].text = inflectLastWord(segments[j].text, (w) => adjectiveForm(w, head.gender, head.plural, sound));
			// "bell’" takes no space before the noun.
			if (segments[j].text.endsWith('’') && /^\s+$/.test(segments[j + 1]?.text ?? '')) segments[j + 1].text = '';
		}
	}

	// Nouns: the determiner before one follows its gender, number and first sound (or the first adjective's).
	for (let i = 1; i < segments.length; i += 2) {
		if (!isNoun(i)) continue;
		const at = textBefore(i);
		const lead = segments[at];
		const m = lead.text.match(DETERMINER_END);
		if (!m) continue;
		const read = readDeterminer(m[3], m[2]);
		if (!read) continue;
		const { gender, plural } = nounHead(i);
		// A noun the game doesn't know keeps the story's article.
		if (!genderOf(segments[i].text) && !OWN_DETERMINER.test(segments[i].text)) continue;
		const next = at < i - 1 ? segments[at + 1].text : segments[i].text;
		const sound = soundOf(next);
		if (OWN_DETERMINER.test(segments[i].text)) {
			// The player typed their own article: drop the story's, but keep the preposition ("al" becomes "a").
			// "il mio (Sostantivo)" with "la casa" drops "il mio" too.
			// "Il mio (Sostantivo)" at the start of a sentence: the answer takes over the capital letter.
			const capital = (word: string) => !read.prep && word[0] !== word[0].toLowerCase();
			const capitalise = () => (segments[i].text = segments[i].text[0].toUpperCase() + segments[i].text.slice(1));
			const ownPoss = POSSESSIVE_FAMILIES.has(read.family) ? lead.text.match(ARTICLE_POSSESSIVE_END) : null;
			if (ownPoss) {
				const art = readDeterminer(ownPoss[3], ownPoss[2]);
				if (!art?.prep && !ownPoss[2] && capital(ownPoss[3])) capitalise();
				lead.text = lead.text.replace(ARTICLE_POSSESSIVE_END, (_m, before: string, p: string | undefined, article: string, space: string) => before + (art?.prep ? `${matchCase(art.prep, p ?? article)}${space}` : ''));
				continue;
			}
			if (!m[2] && capital(m[3])) capitalise();
			lead.text = lead.text.replace(DETERMINER_END, (_, before: string, _p: string, _d: string, space: string) => before + (read.prep ? `${matchCase(read.prep, m[3])}${space}` : ''));
			continue;
		}
		// "il mio (Animale)": the article and the possessive both follow the noun.
		const poss = POSSESSIVE_FAMILIES.has(read.family) ? lead.text.match(ARTICLE_POSSESSIVE_END) : null;
		const kin = !plural && read.family !== 'loro' && KIN.has(segments[i].text.trim().toLowerCase().split(/\s+/)[0] ?? '');
		if (poss && kin) {
			// "il mio (Parente)" with "zia" → "mia zia", "al suo (Parente)" with "fratello" → "a suo fratello".
			const art = readDeterminer(poss[3], poss[2]);
			const joinedPoss = joinDeterminer({ ...read, prep: undefined }, gender, plural, sound);
			if (art && joinedPoss) {
				lead.text = lead.text.replace(ARTICLE_POSSESSIVE_END, (_m, before: string, p: string | undefined, article: string) => {
					const prep = p ?? art.prep;
					return before + (prep ? `${matchCase(prep, p ?? article)} ${joinedPoss.text}` : matchCase(joinedPoss.text, article)) + ' ';
				});
				continue;
			}
		}
		if (!poss && POSSESSIVE_FAMILIES.has(read.family) && plural) {
			// "mio (Parente)" with "cugini" → "i miei cugini", "a suo (Parente)" with "zii" → "ai suoi zii".
			const art = joinDeterminer({ family: 'il', gender: null, plural: null, prep: read.prep }, gender, plural, 'c');
			const joinedPoss = joinDeterminer({ ...read, prep: undefined }, gender, plural, sound);
			if (art && joinedPoss) {
				lead.text = lead.text.replace(DETERMINER_END, (_, before: string, prep: string | undefined, det: string, space: string) => before + matchCase(art.text, prep ?? det) + ' ' + joinedPoss.text + space);
				continue;
			}
		}
		if (poss) {
			const art = readDeterminer(poss[3], poss[2]);
			const artFamily = art && art.family === 'un' && art.plural ? { ...art, family: 'il', prep: 'di' } : art;
			const joinedArt = artFamily ? joinDeterminer(artFamily, gender, plural, 'c') : null;
			const joinedPoss = joinDeterminer({ ...read, prep: undefined }, gender, plural, sound);
			if (joinedArt && joinedPoss) {
				lead.text = lead.text.replace(ARTICLE_POSSESSIVE_END, (_m, before: string, _p: string, article: string, space: string) => before + matchCase(joinedArt.text, article) + space + joinedPoss.text + ' ');
				continue;
			}
		}
		const joined = joinDeterminer(read, gender, plural, sound);
		if (!joined) continue;
		lead.text = lead.text.replace(DETERMINER_END, (_, before: string, prep: string | undefined, det: string, space: string) => before + matchCase(joined.text, prep ?? det) + (joined.elided ? '' : space));
	}

	// "a" + "il parco" typed by the player → "al parco"; "a" + "ascoltare" → "ad ascoltare".
	for (let i = 1; i < segments.length; i += 2) {
		if (!wordInfo(i)) continue;
		const lead = segments[i - 1];
		const text = segments[i].text;
		const article = text.match(/^(?:(il|lo|la|i|gli|le)\s+|(l['’]))/i);
		const prep = lead.text.match(/(^|[^\p{L}'’])(a|di|da|in|su)\s+$/iu);
		const joined = prep && article ? contract(prep[2], (article[1] ?? article[2]).replace(/['’]$/, '’')) : null;
		if (prep && article && joined) {
			lead.text = lead.text.replace(/(^|[^\p{L}'’])(a|di|da|in|su)(\s+)$/iu, (_, before: string, p: string, space: string) => before + matchCase(joined.text, p) + (joined.elided ? '' : space));
			segments[i].text = text.replace(/^(?:(il|lo|la|i|gli|le)\s+|(l['’]))/i, '');
			continue;
		}
		// "a abbracciare" is "ad abbracciare", "e entrare" is "ed entrare": the same vowel twice gets a d ("od" is old-fashioned).
		const vowel = text.match(/^[ae]/i)?.[0];
		if (vowel) lead.text = lead.text.replace(new RegExp(`(^|[^\\p{L}'’])(${vowel})(\\s+)$`, 'iu'), (_, before: string, v: string, space: string) => `${before}${v}d${space}`);
	}
}

export { CATEGORIES };
