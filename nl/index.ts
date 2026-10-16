// Game rules for Dutch stories: what a blank asks for, its hint and wand words, and making the finished story agree with
// the answers ("de (Dier)" with "paard" → "het paard", "een (Bijvoeglijk naamwoord) (Dier)" with "groot", "hond" → "een grote hond").
//
// Authors write the article in the de-form: "de", "deze", "die", "elke", "onze". The game turns it into "het", "dit", "dat", "elk",
// "ons" for a het-word, and gives an adjective its -e unless it stands before a singular het-word after "een" ("een groot huis").
import type { StorySegment } from '../lib';
import { adjectiveTakesE, DETERMINER_WORDS, genderOf, inflectLastWord, isPlural, joinDeterminer, pluralOf, readDeterminer, singularCandidates, weakOf } from './inflect';
import { bare, CATEGORIES, fold, FOLDED, pluralEntry, type Category } from './words';

type Form = 'indef' | 'plural';
interface PromptInfo {
	category: Category;
	form: Form;
}

/** Ways of writing a word type, mapped to a category (accent-free): "Ding" → "zelfstandig naamwoord", "Baan" → "beroep". The order matters. */
const ALIASES: [RegExp, string][] = [
	[/^(werkwoord|actie|handeling)\b.*(voltooid deelwoord|deelwoord|\bheeft\b|\bhad\b|gehad)/, 'werkwoord in het voltooid deelwoord'],
	[/^(werkwoord|actie|handeling)\b.*(verleden|vroeger|gisteren|\bdeed\b)/, 'werkwoord in de verleden tijd'],
	[/^(werkwoord|actie|handeling)\b.*(tegenwoordig|presens|\bnu\b|vandaag)/, 'werkwoord in de tegenwoordige tijd'],
	[/^(werkwoord|actie|handeling|infinitief)\b/, 'werkwoord'],
	[/vergrotende/, 'vergrotende trap'],
	[/overtreffende/, 'overtreffende trap'],
	[/^(bijvoeglijk|bnw|adjectief|beschrijvend|eigenschap|beschrijving|beschrijvend woord)\b/, 'bijvoeglijk naamwoord'],
	[/^(bijwoord|bw|adverbium)\b/, 'bijwoord'],
	[/^(zelfstandig|znw|substantief|ding|dingen|voorwerp|spul|object|zaak)\b/, 'zelfstandig naamwoord'],
	[/^(jongensnaam|mannennaam|naam van een jongen|naam van een man|jongen|man)$/, 'jongensnaam'],
	[/^(meisjesnaam|vrouwennaam|naam van een meisje|naam van een vrouw|meisje|vrouw)$/, 'meisjesnaam'],
	[/^(familienaam|achternaam)$/, 'achternaam'],
	[/^(voornaam|eigennaam|bijnaam|persoonsnaam|roepnaam)$/, 'naam'],
	[/^(locatie|plaats|oord)$/, 'plek'],
	[/^(hoofdstad|dorp|gemeente|grote stad)$/, 'stad'],
	[/^(natie|staat)$/, 'land'],
	[/^(beestje|kriebeldier|diertje)$/, 'insect'],
	[/^(monster|sprookjesfiguur|fabelwezen|wezen|sprookjeswezen)$/, 'fantasiewezen'],
	[/^(dier thuis|knuffeldier|dier in huis)$/, 'huisdier'],
	[/^(gerecht|maaltijd|voedsel|eten en drinken|kost|eetwaar)$/, 'eten'],
	[/^(dessert|nagerecht)$/, 'toetje'],
	[/^(snoepgoed|zoetigheid|snoepje)$/, 'snoep'],
	[/^(drankje|drank|dranken|drink)$/, 'drinken'],
	[/^(emotie|stemming|gemoedstoestand|humeur)$/, 'gevoel'],
	[/^(baan|werk|job|professie|functie)$/, 'beroep'],
	[/^(kledingstuk|kleren|outfit)$/, 'kleding'],
	[/^(klank|onomatopee|geluidseffect|klanken)$/, 'geluid'],
	[/^(weertype|klimaat|weersgesteldheid|weersomstandigheid)$/, 'weer'],
	[/^(tijd|periode|tijdsperiode|hoeveelheid tijd|tijdsspanne|tijdseenheid)$/, 'tijdsduur'],
	[/^(vervoermiddel|vervoer)$/, 'voertuig'],
	[/^(meubilair|meubels)$/, 'meubel'],
	[/^(bouwwerk|constructie)$/, 'gebouw'],
	[/^(werktuig|stuk gereedschap|apparaat)$/, 'gereedschap'],
	[/^(vertrek|ruimte|kamer in huis|kamer in een huis)$/, 'kamer'],
	[/^(stof|grondstof)$/, 'materiaal'],
	[/^(familie|verwant|verwanten)$/, 'familielid'],
	[/^(vak|les|onderwijsvak|schoolvak)$/, 'schoolvak'],
	[/^(vrijetijdsbesteding|bezigheid|activiteit|tijdverdrijf)$/, 'hobby'],
	[/^(held|superhelden|superhero)$/, 'superheld'],
	[/^(historisch persoon|historische figuur|historische persoon)$/, 'historisch figuur'],
	[/^(bekende|beroemdheid|beroemd persoon|celebrity|ster|bekende nederlander|zanger|zangeres|acteur|actrice|voetballer|influencer)$/, 'bekend persoon'],
	[/^(liedje|nummer|muziekstuk|songtitel|titel van een lied)$/, 'lied'],
	[/^(filmtitel|speelfilm)$/, 'film'],
	[/^(tv-serie|tv serie|serie|televisieprogramma|programma|show|tv-show)$/, 'tv-programma'],
	[/^(bedrijf|firma|onderneming|brand|winkel)$/, 'merk'],
	[/^(gek woord|grappig woord|verzonnen woord|raar woord|onzinwoord|dom woord|mop woord)$/, 'prutswoord'],
	[/^(tussenwerpsel|kreet|interjectie|vloek)$/, 'uitroep'],
	[/^(weekdag|dag)$/, 'dag van de week'],
	[/^(kleuren)$/, 'kleur'],
	[/^(nummer|cijfer)\b/, 'getal'],
	[/^getal\b/, 'getal'],
	[/^stad\b/, 'stad'],
	[/^dier\b/, 'dier'],
	[/^naam\b/, 'naam'],
];

/** English word types, for Dutch stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'bijvoeglijk naamwoord',
	noun: 'zelfstandig naamwoord',
	verb: 'werkwoord',
	adverb: 'bijwoord',
	name: 'naam',
	place: 'plek',
	animal: 'dier',
	food: 'eten',
	number: 'getal',
	color: 'kleur',
	colour: 'kleur',
	'body part': 'lichaamsdeel',
	city: 'stad',
	country: 'land',
	feeling: 'gevoel',
	emotion: 'gevoel',
	occupation: 'beroep',
	job: 'beroep',
	sound: 'geluid',
	'article of clothing': 'kleding',
	clothing: 'kleding',
	weather: 'weer',
	superhero: 'superheld',
	'historical figure': 'historisch figuur',
	fruit: 'fruit',
	vegetable: 'groente',
	vehicle: 'voertuig',
	celebrity: 'bekend persoon',
	exclamation: 'uitroep',
	beverage: 'drinken',
	drink: 'drinken',
	insect: 'insect',
	room: 'kamer',
	building: 'gebouw',
	furniture: 'meubel',
	toy: 'speelgoed',
	tool: 'gereedschap',
	bird: 'vogel',
	fish: 'vis',
	pet: 'huisdier',
	monster: 'fantasiewezen',
	sport: 'sport',
	disease: 'ziekte',
	dessert: 'toetje',
	candy: 'snoep',
	movie: 'film',
	song: 'lied',
	'tv show': 'tv-programma',
	planet: 'planeet',
	month: 'maand',
	'day of the week': 'dag van de week',
	letter: 'letter',
	word: 'woord',
	'silly word': 'prutswoord',
	superlative: 'overtreffende trap',
	comparative: 'vergrotende trap',
	'verb -ing': 'werkwoord',
	'verb -ed': 'werkwoord in het voltooid deelwoord',
	'past tense verb': 'werkwoord in de verleden tijd',
	'boy name': 'jongensnaam',
	'girl name': 'meisjesnaam',
	'last name': 'achternaam',
};

// Leading words that don't change what kind of word is asked for: "Jouw favoriete dier", "Een soort fruit", "Nog een naam".
const FILLER = /^(?:de|het|een|deze|dit|die|dat|jouw|je|uw|zijn|haar|mijn|hetzelfde|dezelfde|nog een|ander|andere|willekeurig|willekeurige|favoriete|lievelings|leukste|type|soort|soort van|naam van(?: een| de| het)?(?! (?:familie|jongen|meisje|man|vrouw)\b)|the|a|an|your|same|random|another)\s+/;
// Words that follow a word type without changing it: "dier dat je leuk vindt".
const TRAILING = /\s+(favoriet|favoriete|dat .*|die .*|van de dag|naar keuze)$/;

function tidy(prompt: string): string {
	let t = fold(prompt)
		.toLowerCase()
		.replace(/\//g, ' of ')
		.replace(/[0-9()[\]{}"“”«»#:!?¡¿.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.replace(/^(lievelings|favoriete?)(?=[a-z])/, '');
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

/** Singular guesses for the first word of a plural word type: "dieren" → "dier", "vruchten" → "vrucht", "kleuren" → "kleur". */
function singularsOf(t: string): string[] {
	const [first, ...rest] = t.split(' ');
	if (!/(?:en|s)$/.test(first) || first.length < 4) return [];
	return singularCandidates(first).map((f) => [f, ...rest].join(' '));
}

/** What a blank asks for: "Dieren" or "Dier in het meervoud" → the animal category, plural. Null when it isn't recognised. */
function promptInfo(prompt: string): PromptInfo | null {
	const label = prompt.replace(/\s*\d+$/, '');
	let form: Form = 'indef';
	let t = tidy(label);
	if (!t) return null;
	const plural = t.match(/^(.+?) (in het |in de |als )?meervoud$/) ?? t.match(/^meervoud (van |van het |van de )?(.+)$/);
	if (plural) {
		form = 'plural';
		t = (plural[0].startsWith('meervoud') ? plural[2] : plural[1]).trim();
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
	// "Zeedier", "Groot dier": drop words from the back, then from the front.
	const words = t.split(' ');
	for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	return key ? { category: FOLDED[key], form } : null;
}

/** A wand word in the form the blank asks for. */
function shape(entry: string, { category, form }: PromptInfo): string {
	if (form !== 'plural') return bare(entry);
	if (category.kind === 'noun') return pluralEntry(entry);
	if (category.kind === 'adjective') return weakOf(bare(entry));
	return bare(entry);
}

/** "a, b en c". */
const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} en ${words[words.length - 1]}`);

/** Help text for a blank, e.g. "Een dier: olifant, giraf, eekhoorn." */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	const { category, form } = info;
	if (form === 'indef' || category.kind === 'other') return category.hint;
	const examples = category.words.slice(0, 3).map((w) => shape(w, info));
	const head = category.hint.replace(/\s*:.*$/, '');
	return `${head}. In het meervoud, zoals ${list(examples)}.`;
}

/** A random wand word in the form the blank asks for, or '' when there is none. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

// ----- Agreement in the finished story -----

const MATCH_ADVERB = 'erg|heel|zo|te|zeer|best|vrij|behoorlijk|ontzettend|razend|ietwat|nogal|super|echt|waanzinnig';
/** The text before a blank ends with a determiner: "de ", "een ". */
const DETERMINER_END = new RegExp(`(^|[^\\p{L}'’])(${DETERMINER_WORDS})(\\s+)$`, 'iu');
/** A determiner, an optional adverb at the end of the text: "een heel ". */
const DETERMINER_ADVERB_END = new RegExp(`(^|[^\\p{L}'’])(${DETERMINER_WORDS})\\s+(?:(?:${MATCH_ADVERB})\\s+)?$`, 'iu');
/** What the player typed starts with a determiner of their own, "het huis van oma". */
const OWN_DETERMINER = /^(de|het|een|deze|dit|die|dat|mijn|jouw|zijn|haar|ons|onze|hun|uw|jullie)\s+\S/i;
/** Between adjective blanks that describe the same noun: " ", ", " or " en ". */
const ADJECTIVE_LINK = /^(\s+|\s*,\s+|\s+en\s+)$/i;

const matchCase = (word: string, like: string) => (like[0] === like[0].toUpperCase() && like[0] !== like[0].toLowerCase() ? word[0].toUpperCase() + word.slice(1) : word);

/**
 * Makes the words around the answers agree with them, in place:
 * - "de (Dier)" with "paard" → "het paard"; "deze (Dier)" with "paard" → "dit paard"; "de (Dier)" with "honden" → "de honden".
 * - "een (Bijvoeglijk naamwoord) (Dier)" with "groot", "hond" → "een grote hond", with "paard" → "een groot paard"; "het" + "groot" + "paard" → "het grote paard".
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
	/** Gender and number of a noun blank's answer. */
	const nounHead = (i: number) => {
		const answer = segments[i].text;
		return { gender: genderOf(answer), plural: wordInfo(i)!.form === 'plural' || isPlural(answer) };
	};
	/** Index of the text before a run of adjective blanks ending at `i`: "een (Adj) (Adj) (Dier)". */
	const textBefore = (i: number): number => {
		let j = i - 1;
		while (j >= 2 && isAdjective(j - 1) && ADJECTIVE_LINK.test(segments[j].text)) j -= 2;
		return j;
	};

	// Adjectives, a run of blanks at a time. Only those before their noun change: after it ("de hond is groot") they never do.
	const done = new Set<number>();
	for (let i = 1; i < segments.length; i += 2) {
		if (!isAdjective(i) || done.has(i)) continue;
		let first = i;
		while (first >= 3 && isAdjective(first - 2) && ADJECTIVE_LINK.test(segments[first - 1].text)) first -= 2;
		let last = i;
		while (last + 2 < segments.length && isAdjective(last + 2) && ADJECTIVE_LINK.test(segments[last + 1].text)) last += 2;
		for (let j = first; j <= last; j += 2) done.add(j);
		const lead = segments[first - 1]?.text ?? '';
		const after = segments[last + 1]?.text ?? '';
		let head: { gender: 'd' | 'h' | null; plural: boolean } | null = null;
		if (/^\s+$/.test(after) && isNoun(last + 2)) head = nounHead(last + 2);
		else {
			const next = after.match(/^\s+([\p{L}'’-]+)/u)?.[1];
			if (next && (genderOf(next) || isPlural(next))) head = { gender: genderOf(next), plural: isPlural(next) };
		}
		if (!head) continue;
		const read = lead.match(DETERMINER_ADVERB_END)?.[2];
		const det = read ? readDeterminer(read) : null;
		// A determiner that the noun changes ("de" → "het") says nothing about the noun's own gender.
		const takesE = adjectiveTakesE(det?.definite ?? false, head.gender, head.plural);
		if (takesE === null) continue;
		if (!takesE) continue;
		for (let j = first; j <= last; j += 2) segments[j].text = inflectLastWord(segments[j].text, weakOf);
	}

	// Nouns: the determiner before one follows its gender and number.
	for (let i = 1; i < segments.length; i += 2) {
		if (!isNoun(i)) continue;
		const at = textBefore(i);
		const lead = segments[at];
		const m = lead.text.match(DETERMINER_END);
		if (!m) continue;
		const read = readDeterminer(m[2]);
		if (!read) continue;
		if (OWN_DETERMINER.test(segments[i].text)) {
			// The player typed their own article: drop the story's.
			lead.text = lead.text.replace(DETERMINER_END, (_, before: string) => before);
			continue;
		}
		const { gender, plural } = nounHead(i);
		const joined = joinDeterminer(read, gender, plural);
		if (!joined || joined === read.word) continue;
		lead.text = lead.text.replace(DETERMINER_END, (_, before: string, det: string, space: string) => before + matchCase(joined, det) + space);
	}
}

export { CATEGORIES, pluralOf };
