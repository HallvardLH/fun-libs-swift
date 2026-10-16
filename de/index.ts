// Game rules for German stories: what a blank asks for, its hint and wand words, and making the finished story agree
// with the answers ("einen (Tier)" with "Katze" → "eine Katze", "mit dem (Ort)" with "Schule" → "mit der Schule").
//
// Authors write the article in the masculine form of the case they need: "ein" (nominative), "einen" (accusative),
// "einem" (dative), "eines" (genitive), and "der/den/dem/des" the same way. The game turns it into the form the
// answer's gender and number ask for, joins it with a preposition ("in dem" → "im") and gives adjectives their ending.
import type { StorySegment } from '../lib';
import {
	adjectiveEnding,
	capitaliseNoun,
	caseAfter,
	DETERMINER_WORDS,
	genderOf,
	inflectLastWord,
	isPlural,
	genitiveForm,
	isWeak,
	joinDeterminer,
	PREPOSITIONS,
	pluralOf,
	readDeterminer,
	weakForm,
	withEnding,
	type Case,
	type Gender,
	type ReadDeterminer,
} from './inflect';
import { bare, CATEGORIES, fold, FOLDED, pluralEntry, type Category } from './words';

type Form = 'indef' | 'plural';
interface PromptInfo {
	category: Category;
	form: Form;
}

/** Ways of writing a word type, mapped to a category (umlaut-free): "Ding" → "substantiv", "Job" → "beruf". The order matters. */
const ALIASES: [RegExp, string][] = [
	[/^(verb|aktion|tatigkeit)\b.*(\bend\b|-end\b|partizip i\b|partizip 1\b)/, 'verb mit -end'],
	[/^(verb|aktion|tatigkeit)\b.*(partizip|perfekt|\bhat\b)/, 'verb im partizip'],
	[/^(verb|aktion|tatigkeit)\b.*(prateritum|vergangenheit|imperfekt|\bwar\b|gestern)/, 'verb im prateritum'],
	[/^(verb|aktion|tatigkeit)\b.*(prasens|gegenwart|jetzt)/, 'verb im prasens'],
	[/^(verb|aktion|tatigkeit|infinitiv)\b/, 'verb'],
	[/komparativ/, 'komparativ'],
	[/superlativ/, 'superlativ'],
	[/^(adj|adjektiv|eigenschaftswort|beschreibung|eigenschaft|beschreibendes wort)\b/, 'adjektiv'],
	[/^(adverb|umstandswort)\b/, 'adverb'],
	[/^(substantiv|nomen|hauptwort|ding|dinge|gegenstand|objekt|sache)$/, 'substantiv'],
	[/^(jungen|jungs|manner|herren)(-| )?name$|^(junge|mann)$/, 'jungenname'],
	[/^(madchen|frauen|damen)(-| )?name$|^(madchen|frau)$/, 'madchenname'],
	[/nachname|familienname/, 'nachname'],
	[/^(vorname|personenname|rufname|spitzname|name einer person)$/, 'name'],
	[/^(platz|stelle|schauplatz|ortlichkeit)$/, 'ort'],
	[/^(grossstadt|ortschaft)$/, 'stadt'],
	[/^(nation|staat)$/, 'land'],
	[/^(teil des korpers|korperteile?)$/, 'korperteil'],
	[/^(drink|getranke?)$/, 'getrank'],
	[/^(gericht|speise|mahlzeit|nahrung)$/, 'essen'],
	[/^(emotion|stimmung|laune|empfindung)$/, 'gefuhl'],
	[/^(job|arbeit|profession|tatigkeit|berufe)$/, 'beruf'],
	[/^(laut|klang|soundeffekt|gerausche?)$/, 'gerausch'],
	[/^(kleidung|kleidungsstucke?|bekleidung)$/, 'kleidungsstuck'],
	[/^(wetterlage|wetter)$/, 'wetter'],
	[/^(verkehrsmittel|transportmittel)$/, 'fahrzeug'],
	[/^(mobel)$/, 'mobelstuck'],
	[/^(raum|raum im haus|zimmer im haus)$/, 'zimmer'],
	[/^(bauwerk)$/, 'gebaude'],
	[/^(sport)$/, 'sportart'],
	[/^(verwandte|familienmitglied|verwandtschaft)$/, 'verwandter'],
	[/^(sussigkeiten?|naschwerk|schleckerei)$/, 'sussigkeit'],
	[/^(farben?|color|colour)$/, 'farbe'],
	[/^(nummer|ziffer)$/, 'zahl'],
	[/^(ausrufe?|interjektion|fluch)$/, 'ausruf'],
	[/^(albernes wort|unsinnswort|quatsch|fantasiewort|erfundenes wort|unsinnwort)$/, 'quatschwort'],
	[/^(held|superhelden)$/, 'superheld'],
	[/^(historische figur|geschichtliche person)$/, 'historische person'],
	[/^(promi|prominenter|prominente|star|celebrity|beruhmtheit|bekannte person|sanger|sangerin|schauspieler|schauspielerin|fussballer)$/, 'beruhmte person'],
	[/^(zeit|dauer|zeitraum|zeiteinheit|zeitdauer|zeitabschnitt)$/, 'zeitspanne'],
	[/^(song|liedtitel|musikstuck)$/, 'lied'],
	[/^(tv-serie|fernsehsendung|sendung|tv-show|show|fernsehserie)$/, 'serie'],
	[/^(firma|unternehmen)$/, 'marke'],
	[/^(fach|unterrichtsfach)$/, 'schulfach'],
	[/^(freizeitbeschaftigung|steckenpferd|freizeit)$/, 'hobby'],
	[/^(krabbeltier|bug)$/, 'insekt'],
	[/^(monster|fantasiewesen|marchenwesen|mythenwesen|marchenfigur)$/, 'fabelwesen'],
	[/^(dessert|nachspeise|susspeise)$/, 'nachtisch'],
	[/^(adjektiv)\b/, 'adjektiv'],
	[/^(substantiv)\b/, 'substantiv'],
	[/^verb\b/, 'verb'],
	[/^name\b|\bname$/, 'name'],
];

/** English word types, for German stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'adjektiv',
	noun: 'substantiv',
	verb: 'verb',
	adverb: 'adverb',
	name: 'name',
	place: 'ort',
	animal: 'tier',
	food: 'essen',
	number: 'zahl',
	color: 'farbe',
	colour: 'farbe',
	'body part': 'korperteil',
	city: 'stadt',
	country: 'land',
	emotion: 'gefuhl',
	feeling: 'gefuhl',
	occupation: 'beruf',
	job: 'beruf',
	sound: 'gerausch',
	clothing: 'kleidungsstuck',
	weather: 'wetter',
	superhero: 'superheld',
	instrument: 'instrument',
	material: 'material',
	fruit: 'obst',
	vegetable: 'gemuse',
	vehicle: 'fahrzeug',
	exclamation: 'ausruf',
	beverage: 'getrank',
	drink: 'getrank',
	insect: 'insekt',
	room: 'zimmer',
	building: 'gebaude',
	furniture: 'mobelstuck',
	toy: 'spielzeug',
	tool: 'werkzeug',
	bird: 'vogel',
	fish: 'fisch',
	pet: 'haustier',
	monster: 'fabelwesen',
	sport: 'sportart',
	disease: 'krankheit',
	dessert: 'nachtisch',
	candy: 'sussigkeit',
	movie: 'film',
	song: 'lied',
	planet: 'planet',
	month: 'monat',
	letter: 'buchstabe',
	word: 'wort',
	'silly word': 'quatschwort',
	'last name': 'nachname',
};

// Leading words that don't change what kind of word is asked for: "Dein Lieblingstier", "Eine Art Tier", "Der gleiche Name".
const FILLER = /^(ein|eine|einen|einem|einer|eines|dein|deine|deinen|mein|meine|dasselbe|derselbe|dieselbe|gleiche|der gleiche|das gleiche|die gleiche|zufalliges?|zufalliger|zufallige|andere[rs]?|irgendein|irgendeine|art von|sorte von|art|sorte|name von|name eines|name einer|von|der|die|das|noch ein|noch eine)\s+/;

function tidy(prompt: string): string {
	let t = fold(prompt)
		.toLowerCase()
		.replace(/\//g, ' oder ')
		.replace(/[0-9()[\]{}"“”„«»#:!?¡¿.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		t = t.replace(FILLER, '').replace(/^lieblings-?\s*/, '');
	}
	return t;
}

/** The umlaut-free category key for a tidied word type, or null. */
function keyFor(t: string): string | null {
	if (FOLDED[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias && FOLDED[alias]) return alias;
	if (ENGLISH[t] && FOLDED[ENGLISH[t]]) return ENGLISH[t];
	// Compounds name a kind of something: "Lieblingstier", "Haustier" → "tier", "Weihnachtsessen" → "essen".
	let best: string | null = null;
	for (const key of Object.keys(FOLDED)) {
		if (key.length >= 4 && !key.includes(' ') && t.endsWith(key) && (!best || key.length > best.length)) best = key;
	}
	return best;
}

/** What a blank asks for: "Tier im Plural" → the animal category, plural. Null when it isn't recognised. */
function promptInfo(prompt: string): PromptInfo | null {
	let t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	let form: Form = 'indef';
	const plural = t.match(/^(.+?) (im |in der )?(plural|mehrzahl)$/) ?? t.match(/^(plural|mehrzahl) (von |der )?(.+)$/);
	if (plural) {
		form = 'plural';
		t = (plural[1] === 'plural' || plural[1] === 'mehrzahl' ? plural[3] : plural[1]).trim();
	}
	let key = keyFor(t);
	// "Gruseliges Tier", "Lustiger kleiner Hund": drop words from the front.
	const words = t.split(' ');
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	return key ? { category: FOLDED[key], form } : null;
}

/** A wand entry in the form the blank asks for. */
function shape(entry: string, { category, form }: PromptInfo): string {
	const word = bare(entry);
	if (form !== 'plural') return word;
	if (category.kind === 'noun') return pluralEntry(entry) ?? pluralOf(word);
	return word;
}

/** "a, b und c". */
const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} und ${words[words.length - 1]}`);

/** Help text for a blank, e.g. "Ein Tier: Elefant, Giraffe, Eichhörnchen." */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	const { category, form } = info;
	if (form === 'indef' || category.kind !== 'noun') return category.hint;
	const examples = category.words.slice(0, 3).map((w) => shape(w, info));
	const head = category.hint.replace(/:.*$/, '');
	return `${head}. Im Plural, wie ${list(examples)}.`;
}

/** A random wand word in the form the blank asks for, or '' when there is none. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

// ----- Agreement in the finished story -----

/** The text before a blank ends with a determiner, maybe with a preposition: "mit dem ", "im ", "Ein ". */
const DETERMINER_END = new RegExp(`(^|[^\\p{L}])(?:(${PREPOSITIONS})\\s+)?(${DETERMINER_WORDS})(\\s+)$`, 'iu');
/** The text before a blank ends with a preposition: "mit ". */
const PREPOSITION_END = new RegExp(`(?:^|[^\\p{L}])(${PREPOSITIONS})\\s+$`, 'iu');
/** The text before a blank ends with a word that makes what follows a plural: "viele ", "zwei ", "mit allen ". */
const QUANTIFIER_END = new RegExp(`(?:^|[^\\p{L}])(?:(${PREPOSITIONS})\\s+)?(viele|vielen|einige|einigen|mehrere|mehreren|wenige|wenigen|alle|allen|beide|beiden|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|zwölf|zwanzig|hundert|\\d+)\\s+$`, 'iu');
/** What the player typed starts with an article of their own: "die Schule", "meinem Opa". */
const OWN_DETERMINER = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|mein|meine|meinen|meinem|dein|deine|deinen|deinem|sein|seine|seinen|seinem|ihr|ihre|ihren|ihrem|unser|unsere|unseren|unserem|dieser|diese|dieses|diesen|diesem|jeder|jede|jedes|jeden|jedem)\s+\S/i;
/** Between adjective blanks that describe the same noun: " ", ", " or " und ". */
const ADJECTIVE_LINK = /^(\s+|\s*,\s+|\s+und\s+)$/i;

const matchCase = (word: string, like: string) => (like[0] === like[0].toUpperCase() && like[0] !== like[0].toLowerCase() ? word[0].toUpperCase() + word.slice(1) : word);

interface NounInfo {
	read: ReadDeterminer | null;
	gender: Gender;
	plural: boolean;
}

/**
 * Makes the words around the answers agree with them, in place:
 * - "einen (Tier)" with "Katze" → "eine Katze"; "mit dem (Ort)" with "Schule" → "mit der Schule"; "im (Ort)" → "in der Schule".
 * - "einen (Adjektiv) (Tier)" with "klein" and "Katze" → "eine kleine Katze".
 * - "mit den (Tier)" with "Hunde" → "mit den Hunden"; "den (Tier)" with "Affe" → "den Affen".
 * - "ein (Substantiv)" with "hund" → "ein Hund": nouns get their capital letter, and the player's own article wins.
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
	/** Index of the text before a run of adjective blanks ending at `i`: "einen (Adj) (Adj) (Tier)". */
	const textBefore = (i: number): number => {
		let j = i - 1;
		while (j >= 2 && isAdjective(j - 1) && ADJECTIVE_LINK.test(segments[j].text)) j -= 2;
		return j;
	};
	const nouns = new Map<number, NounInfo>();

	// Nouns: the determiner before one (and any adjective blanks in between) follows its gender and number.
	for (let i = 1; i < segments.length; i += 2) {
		if (!isNoun(i)) continue;
		const info = wordInfo(i)!;
		segments[i].text = capitaliseNoun(segments[i].text);
		const answer = segments[i].text;
		const lead = segments[textBefore(i)];
		const m = lead.text.match(DETERMINER_END);

		if (OWN_DETERMINER.test(answer)) {
			// The player typed their own article: drop the story's, but keep the preposition ("im" becomes "in").
			if (m) {
				const read = readDeterminer(m[3], m[2]);
				lead.text = lead.text.replace(DETERMINER_END, (_, before: string, _p: string, _d: string, space: string) => before + (read?.preposition ? `${read.preposition}${space}` : ''));
			}
			continue;
		}
		const gender = genderOf(answer);
		const plural = info.form === 'plural' || isPlural(answer);
		if (!gender) continue;
		const read = m ? readDeterminer(m[3], m[2]) : null;
		nouns.set(i, { read, gender, plural });
		if (m && read) {
			const joined = joinDeterminer(read, gender, plural);
			lead.text = lead.text.replace(DETERMINER_END, (_, before: string, prep: string | undefined, det: string, space: string) => before + (joined ? matchCase(joined, prep ?? det) + space : ''));
		}
		const quantifier = lead.text.match(QUANTIFIER_END);
		const c: Case = read?.case ?? (quantifier ? caseAfter(quantifier[1]) : caseAfter(lead.text.match(PREPOSITION_END)?.[1]));
		if (plural && (c === 'dat' || (quantifier && /^(vielen|einigen|mehreren|wenigen|allen|beiden)$/i.test(quantifier[2])))) segments[i].text = segments[i].text.replace(/([^ns])$/i, '$1n');
		else if (!plural && gender === 'm' && (c === 'acc' || c === 'dat') && isWeak(answer.trim().split(/\s+/).at(-1) ?? '')) segments[i].text = inflectLastWord(segments[i].text, weakForm);
		else if (!plural && c === 'gen' && read) segments[i].text = inflectLastWord(segments[i].text, (w) => genitiveForm(w, gender));
	}

	// Adjectives, a run of blanks at a time: they take the ending the determiner and the noun ask for.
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
		let noun: { gender: Gender; plural: boolean; read: ReadDeterminer | null } | null = null;
		if (/^\s+$/.test(after) && isNoun(last + 2)) {
			noun = nouns.get(last + 2) ?? null;
			if (noun && !noun.read) {
				const m = lead.match(DETERMINER_END);
				noun = { ...noun, read: m ? readDeterminer(m[3], m[2]) : null };
			}
		} else {
			// A noun written in the story: "einen (Adjektiv) Hund".
			const next = after.match(/^\s+([A-ZÄÖÜ][\p{L}-]+)/u)?.[1];
			const gender = next ? genderOf(next) : null;
			if (gender) {
				const m = lead.match(DETERMINER_END);
				noun = { gender, plural: isPlural(next ?? ''), read: m ? readDeterminer(m[3], m[2]) : null };
			}
		}
		if (!noun) continue;
		// Without an article, a number or "viele" before the adjectives decides the plural and the case.
		const quantifier = noun.read ? null : lead.match(QUANTIFIER_END);
		const declension = quantifier && /^(alle|allen|beide|beiden)$/i.test(quantifier[2]) ? 'weak' : 'strong';
		const c: Case = noun.read?.case ?? (quantifier ? caseAfter(quantifier[1]) : caseAfter(lead.match(PREPOSITION_END)?.[1]));
		const ending = adjectiveEnding(noun.read?.declension ?? declension, c, noun.gender, noun.plural || !!quantifier);
		for (let j = first; j <= last; j += 2) segments[j].text = inflectLastWord(segments[j].text, (w) => withEnding(w, ending));
	}
}

export { CATEGORIES };
