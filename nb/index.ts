// Game rules for Norwegian (Bokmål) stories: what a blank asks for, its hint and wand words, and making the
// finished story agree with the answers ("en eple" → "et eple", "et stor hus" → "et stort hus").
import type { StorySegment } from '../lib';
import { articleFor, definiteOf, genderOf, inflectLastWord, neuterOf, pluralOf, weakOf } from './inflect';
import { bare, CATEGORIES, NOUNS, type Category } from './words';

type Form = 'indef' | 'def' | 'plural';
interface PromptInfo {
	category: Category;
	form: Form;
}

/** Ways of writing a word type, mapped to a category: "Gjøreord" → "verb", "Jentenavn" → "jentenavn". The order matters. */
const ALIASES: [RegExp, string][] = [
	[/^(verb|handling|gjøreord)\b.*-?ende\b/, 'verb -ende'],
	[/^(verb|handling|gjøreord)\b.*(perfektum|partisipp|\bhar\b)/, 'verb i perfektum'],
	[/^(verb|handling|gjøreord)\b.*(fortid|preteritum|-te\b|-et\b)/, 'verb i fortid'],
	[/^(verb|handling|gjøreord)\b.*(presens|nåtid|-e?r\b)/, 'verb i presens'],
	[/^(verb|handling|gjøreord|infinitiv)\b/, 'verb'],
	[/komparativ/, 'komparativ'],
	[/superlativ/, 'superlativ'],
	[/^(adj|adjektiv|beskrivende ord|beskrivelse|egenskap)\b/, 'adjektiv'],
	[/^(adverb|biord)\b/, 'adverb'],
	[/^(substantiv|subst|navneord|ting|gjenstand|objekt)$/, 'substantiv'],
	[/^(jente|kvinne|dame|pike)(-| )?navn$|^(jente|kvinne|dame)$/, 'jentenavn'],
	[/^(gutte|gutt|manns|mann)(-| )?navn$|^(gutt|mann|fyr)$/, 'guttenavn'],
	[/etternavn/, 'etternavn'],
	[/^(fornavn|personnavn|kallenavn|navn på en person)$/, 'navn'],
	[/^(bynavn|storby|tettsted)$/, 'by'],
	[/^(landnavn|nasjon)$/, 'land'],
	[/^(plass|lokasjon|stedsnavn)$/, 'sted'],
	[/^(del av kroppen|kroppsdeler)$/, 'kroppsdel'],
	[/^(drikk|drink|drikkevare)$/, 'drikke'],
	[/^(matrett|rett|middag)$/, 'mat'],
	[/^(humør|stemning|sinnsstemning)$/, 'følelse'],
	[/^(jobb|arbeid|profesjon)$/, 'yrke'],
	[/^(lydord|lydeffekt)$/, 'lyd'],
	[/^(plagg|klær|klesplagg)$/, 'klesplagg'],
	[/^(værtype|værforhold)$/, 'vær'],
	[/^(nummer|siffer)$/, 'tall'],
	[/^helt$/, 'superhelt'],
	[/^(kjent person|berømt person|berømthet|artist|sanger|influencer)$/, 'kjendis'],
	[/^(utrop|interjeksjon|banneord|kraftuttrykk)$/, 'utropsord'],
	[/^(tid|tidsperiode|tidsenhet|tidsmengde)$/, 'tidsrom'],
	[/^(transportmiddel|fremkomstmiddel)$/, 'kjøretøy'],
	[/^(serie|tv-program|tvserie|tv serie)$/, 'tv-serie'],
	[/^(låt|sangtittel)$/, 'sang'],
	[/^(filmtittel)$/, 'film'],
	[/^(godis|snop|søtsaker)$/, 'godteri'],
	[/^(firma|bedrift|selskap|merkevare)$/, 'merke'],
	[/^(tullord|rart ord|fjollete ord|tøyseord)$/, 'tulleord'],
	[/^fag$/, 'skolefag'],
	[/^(monster|eventyrfigur|vesen|eventyrvesen)$/, 'fantasivesen'],
	[/^(plage|sykdommer)$/, 'sykdom'],
	[/^(slektning)$/, 'familiemedlem'],
	[/^(dag|dag i uka)$/, 'ukedag'],
	[/^(leketøy)$/, 'leke'],
	[/^(redskap)$/, 'verktøy'],
	[/^(rom i et hus|rom i huset)$/, 'rom'],
];

/** English word types, for Norwegian stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'adjektiv',
	noun: 'substantiv',
	verb: 'verb',
	adverb: 'adverb',
	name: 'navn',
	place: 'sted',
	animal: 'dyr',
	food: 'mat',
	number: 'tall',
	color: 'farge',
	colour: 'farge',
	'body part': 'kroppsdel',
	city: 'by',
	country: 'land',
	emotion: 'følelse',
	feeling: 'følelse',
	occupation: 'yrke',
	job: 'yrke',
	sound: 'lyd',
	'article of clothing': 'klesplagg',
	clothing: 'klesplagg',
	weather: 'vær',
	superhero: 'superhelt',
	'historical figure': 'historisk person',
	instrument: 'instrument',
	material: 'materiale',
	fruit: 'frukt',
	vegetable: 'grønnsak',
	vehicle: 'kjøretøy',
	celebrity: 'kjendis',
	exclamation: 'utropsord',
	beverage: 'drikke',
	drink: 'drikke',
	insect: 'insekt',
	room: 'rom',
	building: 'bygning',
	furniture: 'møbel',
	toy: 'leke',
	tool: 'verktøy',
	bird: 'fugl',
	fish: 'fisk',
	pet: 'kjæledyr',
	monster: 'fantasivesen',
	sport: 'sport',
	disease: 'sykdom',
	dessert: 'dessert',
	candy: 'godteri',
	movie: 'film',
	song: 'sang',
	'tv show': 'tv-serie',
	planet: 'planet',
	month: 'måned',
	'day of the week': 'ukedag',
	letter: 'bokstav',
	word: 'ord',
	'silly word': 'tulleord',
	superlative: 'superlativ',
	comparative: 'komparativ',
	'verb -ed': 'verb i fortid',
	'past tense verb': 'verb i fortid',
	'verb -ing': 'verb -ende',
	'boy name': 'guttenavn',
	"boy's name": 'guttenavn',
	'girl name': 'jentenavn',
	"girl's name": 'jentenavn',
	'last name': 'etternavn',
};

// Leading words that don't change what kind of word is asked for: "Samme navn", "Ditt favorittdyr", "Et slags dyr".
const FILLER =
	/^(samme|en|ei|et|din|ditt|dine|min|mitt|mine|tilfeldig|tilfeldige|annen|annet|andre|noen|noe|type|slags|navn på( en| ei| et)?|the|a|an|your|same|random|another)\s+/;

function tidy(prompt: string): string {
	let t = prompt
		.normalize('NFKC')
		.toLowerCase()
		.replace(/\//g, ' eller ')
		.replace(/[0-9()[\]{}"“”«»#:!?.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		t = t.replace(FILLER, '').replace(/^favoritt-?\s*/, '');
	}
	return t;
}

/** The category key for a tidied word type, or null. */
function keyFor(t: string): string | null {
	if (CATEGORIES[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias) return alias;
	if (ENGLISH[t]) return ENGLISH[t];
	// Compounds name a kind of something: "favorittdyr", "husdyr" → "dyr", "julemat" → "mat".
	let best: string | null = null;
	for (const key of Object.keys(CATEGORIES)) {
		if (key.length >= 3 && !key.includes(' ') && t.endsWith(key) && (!best || key.length > best.length)) best = key;
	}
	return best;
}

/** What a blank asks for: "Dyr i flertall" → the animal category, plural. Null when it isn't recognised. */
function promptInfo(prompt: string): PromptInfo | null {
	let t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	let form: Form = 'indef';
	const plural = t.match(/^(.+?) (i )?flertall$/) ?? t.match(/^flertall (av )?(.+)$/) ?? t.match(/^plural (.+)$/) ?? t.match(/^(.+?) plural$/);
	const definite = t.match(/^(.+?) (i )?bestemt form( entall)?$/);
	if (plural) {
		form = 'plural';
		t = (plural[0].startsWith('flertall') ? plural[2] : plural[1]).trim();
		if (t === 'noun') t = 'substantiv';
	} else if (definite) {
		form = 'def';
		t = definite[1].trim();
	}
	let key = keyFor(t);
	// "Rart dyr", "Stort skummelt monster": drop words from the front.
	const words = t.split(' ');
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	return key ? { category: CATEGORIES[key], form } : null;
}

/** A word in the form the blank asks for. */
function shape(word: string, { category, form }: PromptInfo): string {
	if (category.kind === 'noun') return form === 'plural' ? pluralOf(word) : form === 'def' ? definiteOf(word) : word;
	if (category.kind === 'adjective' && form !== 'indef') return weakOf(word, form === 'plural');
	return word;
}

/** Help text for a blank, e.g. "Et dyr: elg, giraff, ekorn." */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	const { category, form } = info;
	if (form === 'indef' || category.kind === 'other') return category.hint;
	const examples = category.words.slice(0, 3).map((w) => shape(bare(w), info));
	const head = category.hint.replace(/:.*$/, '');
	return `${head}. ${form === 'plural' ? 'I flertall' : 'I bestemt form'}, som ${examples.slice(0, -1).join(', ')} og ${examples.at(-1)}.`;
}

/** A random wand word in the form the blank asks for, or '' when there is none. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(bare(words[Math.floor(Math.random() * words.length)]), info);
}

// Words right before a blank that decide its form.
const ARTICLE = /(^|[^\p{L}])(en|ei|et)(\s+)$/iu;
const OWN_ARTICLE = /^(en|ei|et)\s+\S/i;
const PLURAL_BEFORE = /(^|[^\p{L}])(de|disse|mine|dine|sine|våre|alle|mange|flere|noen|få|begge|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti)\s+$/iu;
const DEFINITE_BEFORE = /(^|[^\p{L}])(den|det|denne|dette|min|mitt|din|ditt|sin|sitt|vår|vårt|hans|hennes|dens|dets|deres)\s+$/iu;

/** Between a subject and a predicative adjective: " var ", " er veldig ". */
const PREDICATE_LEAD = /^\s+(?:var|er|ble|blir|virket|virker|føltes|føles)\s+(?:(?:veldig|så|ganske|litt|helt|ekstra)\s+)?$/i;
/** "Huset var ", "et hus er veldig ": a neuter noun in the story, then the verb. */
const NEUTER_SUBJECT = /(?:^|[^\p{L}])(?:et|det|dette|mitt|ditt|sitt|vårt)\s+([\p{L}]+)\s+(?:var|er|ble|blir|virket|virker|føltes|føles)\s+(?:(?:veldig|så|ganske|litt|helt|ekstra)\s+)?$/iu;

const matchCase = (word: string, like: string) => (like[0] === like[0].toUpperCase() ? word[0].toUpperCase() + word.slice(1) : word);

/**
 * Makes the words around the answers agree with them, in place:
 * - "en (Substantiv)" with "eple" → "et eple", when the noun's gender is known; adjective blanks in between follow.
 * - "et (Adjektiv) hus" with "stor" → "et stort hus"; "den/de (Adjektiv)" → "store" (and "lille"/"små" for "liten").
 * - "en (Substantiv)" with "et eple" → "et eple": the player's own article wins.
 * `prompts` are the blanks' labels by prompt index; `answered` says which have a player's word.
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	const wordInfo = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
	};
	const isAdjective = (i: number) => wordInfo(i)?.category.kind === 'adjective';
	/** Index of the text before a run of adjective blanks ending at `i`, and those blanks: "et (Adj) (Adj) (Noun)". */
	const leadIn = (i: number): { text: number; adjectives: number[] } => {
		const adjectives: number[] = [];
		let j = i - 1;
		while (j >= 2 && /^\s+$/.test(segments[j].text) && isAdjective(j - 1)) {
			adjectives.push(j - 1);
			j -= 2;
		}
		return { text: j, adjectives };
	};
	const done = new Set<number>();

	for (let i = 1; i < segments.length; i += 2) {
		const info = wordInfo(i);
		if (!info) continue;
		const prev = segments[i - 1];

		// The player typed their own article: drop the story's.
		if (OWN_ARTICLE.test(segments[i].text)) {
			if (ARTICLE.test(prev.text)) prev.text = prev.text.replace(ARTICLE, (_, before: string) => before);
			continue;
		}

		// A noun: the article before it (and any adjective blanks in between) follow its gender.
		if (info.category.kind === 'noun' && info.form === 'indef') {
			const gender = genderOf(segments[i].text);
			if (!gender) continue;
			const { text, adjectives } = leadIn(i);
			const lead = segments[text];
			const m = lead?.text.match(ARTICLE);
			if (!m) continue;
			lead.text = lead.text.replace(ARTICLE, (_, before: string, written: string, space: string) => before + matchCase(articleFor(gender, written), written) + space);
			for (const a of adjectives) {
				if (gender === 'n') segments[a].text = inflectLastWord(segments[a].text, neuterOf);
				done.add(a);
			}
		}
	}

	// Adjectives that no noun blank took care of follow the word before them: "et", "den", "de"…
	for (let i = 1; i < segments.length; i += 2) {
		const info = wordInfo(i);
		if (!info || info.category.kind !== 'adjective' || info.form !== 'indef' || done.has(i)) continue;
		const lead = segments[leadIn(i).text]?.text ?? '';
		// A predicative adjective follows its subject: "(Substantiv) var (Adjektiv)", "et hus var (Adjektiv)".
		const subject = i >= 3 && PREDICATE_LEAD.test(segments[i - 1].text) ? wordInfo(i - 2) : null;
		if (subject?.category.kind === 'noun') {
			if (subject.form === 'plural') segments[i].text = inflectLastWord(segments[i].text, (w) => weakOf(w, true));
			else if (subject.form === 'indef' && genderOf(segments[i - 2].text) === 'n') segments[i].text = inflectLastWord(segments[i].text, neuterOf);
			continue;
		}
		const writtenSubject = lead.match(NEUTER_SUBJECT)?.[1];
		if (writtenSubject && NOUNS[writtenSubject.toLowerCase()] === 'n') {
			segments[i].text = inflectLastWord(segments[i].text, neuterOf);
			continue;
		}
		const article = lead.match(ARTICLE)?.[2].toLowerCase();
		if (article === 'et') segments[i].text = inflectLastWord(segments[i].text, neuterOf);
		else if (PLURAL_BEFORE.test(lead)) segments[i].text = inflectLastWord(segments[i].text, (w) => weakOf(w, true));
		else if (DEFINITE_BEFORE.test(lead)) segments[i].text = inflectLastWord(segments[i].text, (w) => weakOf(w));
	}
}
