// Game rules for Norwegian (Bokmål) stories: what a blank asks for, its hint and wand words, and making the
// finished story agree with the answers ("en eple" → "et eple", "et stor hus" → "et stort hus").
import type { StorySegment } from '../lib';
import { articleFor, definiteOf, genderOf, inflectLastWord, neuterOf, pluralOf, weakOf } from './inflect';
import { bare, CATEGORIES, MASS, NOUNS, type Category } from './words';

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
	const words = form === 'plural' ? category.words.filter((w) => !MASS.has(bare(w))) : category.words;
	const examples = words.slice(0, 3).map((w) => shape(bare(w), info));
	const head = category.hint.replace(/:.*$/, '');
	return `${head}. ${form === 'plural' ? 'I flertall' : 'I bestemt form'}, som ${examples.slice(0, -1).join(', ')} og ${examples.at(-1)}.`;
}

/** A random wand word in the form the blank asks for, or '' when there is none. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const all = info.category.words;
	const words = info.form === 'plural' && info.category.kind === 'noun' ? all.filter((w) => !MASS.has(bare(w))) : all;
	return shape(bare(words[Math.floor(Math.random() * words.length)]), info);
}

// Words right before a blank that decide its form. An intensifier may stand between: "et veldig (Adjektiv)".
const INTENSIFIER = '(?:veldig|så|ganske|litt|helt|ekstra|svært|utrolig|skikkelig|kjempe)';
const ARTICLE = new RegExp(`(^|[^\\p{L}])(en|ei|et)(\\s+(?:${INTENSIFIER}\\s+)?)$`, 'iu');
const ARTICLE_ONLY = /(^|[^\p{L}])(en|ei|et)(\s+)$/iu;
const OWN_ARTICLE = /^(en|ei|et)\s+(?=\S)/i;
const PLURAL_BEFORE = /(^|[^\p{L}])(de|disse|mine|dine|sine|våre|deres|alle|mange|flere|noen|få|begge|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|tolv|hundre|tusen|\d+)\s+$/iu;
const DEFINITE_BEFORE = /(^|[^\p{L}])(den|det|denne|dette|min|mitt|din|ditt|sin|sitt|vår|vårt|hans|hennes|dens|dets|deres|(?!(?:hvis|mens|plass|kurs|vers|buss)\s)\p{L}{3,}s)\s+$/iu;
/** "den mest (Adjektiv)", "planetens mest (Adjektiv) skapninger": the weak form. */
const MOST_BEFORE = /(^|[^\p{L}])mest\s+$/iu;
/** "noe (Adjektiv)" is neuter: "noe rart". */
const SOMETHING_BEFORE = /(^|[^\p{L}])(noe|intet|ikke noe)\s+$/iu;
/** A colour after "i" is neuter: "kledd i rødt", "ballonger i blått". */
const IN_BEFORE = /(^|[^\p{L}])i\s+$/iu;
/** Adjective blanks joined by "og", "eller" or a comma share their form: "et stort og rart hus". */
const AND = /^\s*(?:,\s*|,?\s+(?:og|eller)\s+)$/;

const VERB = '(?:var|er|ble|blir|virket|virker|føltes|føles)';
/** Between a subject and a predicative adjective: " var ", " er veldig ". */
const PREDICATE_LEAD = new RegExp(`^\\s+${VERB}\\s+(?:${INTENSIFIER}\\s+)?$`, 'i');
/** The written word before " var ", " er veldig "…: the subject of a predicative adjective. */
const WRITTEN_SUBJECT = new RegExp(
	`(?:^|[^\\p{L}])(?:(et|det|dette|mitt|ditt|sitt|vårt)\\s+)?(\\p{L}+)\\s+(?:(?:fortsatt|alltid|aldri|ikke|også|nå|jo|visst|egentlig|plutselig)\\s+)?${VERB}\\s+(?:${INTENSIFIER}\\s+)?$`,
	'iu',
);

/** Verbs that introduce or follow direct speech: «Huff», sa hun. */
const SPEECH = '(?:sa|sier|ropte|roper|skrek|skriker|svarte|svarer|hvisket|hvisker|mumlet|mumler|spurte|spør|breket|brølte)';

const matchCase = (word: string, like: string) => (like[0] === like[0].toUpperCase() ? word[0].toUpperCase() + word.slice(1) : word);

type AdjectiveForm = 'plain' | 'neuter' | 'weak' | 'plural';
const FORMS: Record<Exclude<AdjectiveForm, 'plain'>, (w: string) => string> = {
	neuter: neuterOf,
	weak: (w) => weakOf(w),
	plural: (w) => weakOf(w, true),
};

/** The definite singular of a neuter noun: "huset", "håret", "eplet". */
const isDefiniteNeuter = (word: string) =>
	[word.slice(0, -2), word.slice(0, -1)].some((stem) => stem.length > 1 && NOUNS[stem] === 'n' && definiteOf(stem) === word);

/** What a written subject before "var/er…" asks of a predicative adjective, or null. */
function subjectForm(lead: string): AdjectiveForm | null {
	const m = lead.match(WRITTEN_SUBJECT);
	if (!m) return null;
	const [, determiner, subject] = m;
	const word = subject.toLowerCase();
	if (determiner) return NOUNS[word] === 'n' ? 'neuter' : null;
	// "Det var kaldt", "Huset var stort", "Gresset er grønt".
	if (word === 'det' || word === 'dette' || isDefiniteNeuter(word)) return 'neuter';
	// "Vi var glade", "Debattene er morsomme": a plural subject. Names like "Irene" are left alone.
	if (/^(vi|de|dere|alle|begge)$/.test(word) || (word.length >= 5 && word.endsWith('ene') && !/^(irene|helene|selene)$/.test(word))) return 'plural';
	return null;
}

/** The first word of a text if it is a noun the game knows: " hus i hagen" → "hus". */
function nextNoun(text: string): string | null {
	const word = text.match(/^\s+(\p{L}+)/u)?.[1]?.toLowerCase();
	return word && NOUNS[word] ? word : null;
}

/**
 * Makes the words around the answers agree with them, in place:
 * - "en (Substantiv)" with "eple" → "et eple", when the noun's gender is known; adjective blanks in between follow.
 * - "et (Adjektiv) hus" with "stor" → "et stort hus"; "den/de (Adjektiv)" → "store" (and "lille"/"små" for "liten").
 * - "Huset var (Adjektiv)", "Det er (Adjektiv)", "noe (Adjektiv)" → neuter; "Vi ble (Adjektiv)" → plural.
 * - "en (Substantiv)" with "et eple" → "et eple": the player's own article wins.
 * - «(Utropsord)». with "Hurra!" → «Hurra!»: no full stop or comma after an answer's own ! or ?.
 * `prompts` are the blanks' labels by prompt index; `answered` says which have a player's word.
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	const wordInfo = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
	};
	const isAdjective = (i: number) => wordInfo(i)?.category.kind === 'adjective';
	/** Index of the text before a run of adjective blanks ending at `i`, and those blanks: "et (Adj) og (Adj) (Noun)". */
	const leadIn = (i: number): { text: number; adjectives: number[] } => {
		const adjectives: number[] = [];
		let j = i - 1;
		while (j >= 2 && (/^\s+$/.test(segments[j].text) || (adjectives.length > 0 && AND.test(segments[j].text))) && isAdjective(j - 1)) {
			adjectives.push(j - 1);
			j -= 2;
		}
		return { text: j, adjectives };
	};
	const forms = new Map<number, AdjectiveForm>();
	const setForm = (i: number, form: AdjectiveForm) => {
		forms.set(i, form);
		if (form !== 'plain') segments[i].text = inflectLastWord(segments[i].text, FORMS[form]);
	};

	for (let i = 1; i < segments.length; i += 2) {
		const info = wordInfo(i);
		if (!info) continue;
		const prev = segments[i - 1];

		// The player typed their own article: drop the story's, or move it in front of the adjective blanks before the noun.
		const own = segments[i].text.match(OWN_ARTICLE)?.[1];
		if (own) {
			const { text, adjectives } = info.category.kind === 'noun' ? leadIn(i) : { text: i - 1, adjectives: [] };
			const lead = segments[text];
			if (adjectives.length && lead?.text.match(ARTICLE)) {
				lead.text = lead.text.replace(ARTICLE, (_, before: string, written: string, space: string) => before + matchCase(own.toLowerCase(), written) + space);
				segments[i].text = segments[i].text.replace(/^(en|ei|et)\s+/i, '');
				for (const a of adjectives) setForm(a, own.toLowerCase() === 'et' ? 'neuter' : 'plain');
			} else if (ARTICLE_ONLY.test(prev.text)) prev.text = prev.text.replace(ARTICLE_ONLY, (_, before: string) => before);
			continue;
		}

		// A noun: the article before it (and any adjective blanks in between) follow its gender.
		if (info.category.kind === 'noun' && info.form === 'indef') {
			const gender = genderOf(segments[i].text);
			if (!gender) continue;
			const { text, adjectives } = leadIn(i);
			const lead = segments[text];
			if (!lead?.text.match(ARTICLE)) continue;
			lead.text = lead.text.replace(ARTICLE, (_, before: string, written: string, space: string) => before + matchCase(articleFor(gender, written), written) + space);
			for (const a of adjectives) setForm(a, gender === 'n' ? 'neuter' : 'plain');
		}
	}

	// Adjectives that no noun blank took care of follow the words around them.
	for (let i = 1; i < segments.length; i += 2) {
		const info = wordInfo(i);
		if (!info || info.category.kind !== 'adjective' || info.form !== 'indef' || forms.has(i)) continue;
		const form = adjectiveForm(i, info);
		if (form) setForm(i, form);
	}

	function adjectiveForm(i: number, info: PromptInfo): AdjectiveForm | null {
		const before = segments[i - 1].text;
		// "et stort og (Adjektiv) hus": the same form as the adjective before.
		if (i >= 3 && AND.test(before) && forms.has(i - 2)) return forms.get(i - 2)!;
		const lead = segments[leadIn(i).text]?.text ?? '';
		// A predicative adjective follows its subject: "(Substantiv) var (Adjektiv)".
		const subject = i >= 3 && PREDICATE_LEAD.test(before) ? wordInfo(i - 2) : null;
		if (subject?.category.kind === 'noun') {
			if (subject.form === 'plural') return 'plural';
			if (subject.form === 'indef' && genderOf(segments[i - 2].text) === 'n') return 'neuter';
			return null;
		}
		// The word before it: "et", "den", "de", "mest"…
		const article = lead.match(ARTICLE)?.[2].toLowerCase();
		if (article === 'et') return 'neuter';
		if (article) return 'plain';
		const core = lead.replace(new RegExp(`${INTENSIFIER}\\s+$`, 'iu'), '');
		if (PLURAL_BEFORE.test(core)) return 'plural';
		if (DEFINITE_BEFORE.test(core) || MOST_BEFORE.test(lead)) return 'weak';
		// The noun after it: "(Adjektiv) papir" → "gult papir", "(Adjektiv) (Dyr i flertall)" → "store elger".
		const after = segments[i + 1]?.text ?? '';
		const next = /^\s+$/.test(after) ? wordInfo(i + 2) : null;
		if (next?.category.kind === 'noun') return next.form === 'plural' ? 'plural' : null;
		const noun = nextNoun(after);
		if (noun) return NOUNS[noun] === 'n' ? 'neuter' : 'plain';
		const fromSubject = subjectForm(lead);
		if (fromSubject) return fromSubject;
		if (SOMETHING_BEFORE.test(lead)) return 'neuter';
		if (info.category === CATEGORIES.farge && IN_BEFORE.test(lead)) return 'neuter';
		return null;
	}

	// Punctuation and capitals around answers.
	for (let i = 1; i < segments.length; i += 2) {
		const s = segments[i];
		if (s.kind !== 'word' || !answered[s.promptIndex]) continue;
		const prev = segments[i - 1];
		const next = segments[i + 1];
		// An answer that starts a sentence gets a capital: ". (Tulleord) er…" → ". Tullball er…" (not after "17. ").
		if ((i === 1 && /^\s*$/.test(prev.text)) || /(?<!\d)[.!?]\s+[«‹]?$|\n\s*[«‹]?$/.test(prev.text)) {
			s.text = s.text.replace(/^(\P{L}*)(\p{Ll})/u, (_, lead: string, first: string) => lead + first.toUpperCase());
		}
		// A song title written with its quotes inside the story's quotes: ««Alle fugler»» → «Alle fugler».
		if (/«$/.test(prev.text) && /^«.*»$/.test(s.text.trim())) s.text = s.text.trim().slice(1, -1);
		if (!next) continue;
		const answer = s.text.trim();
		if (/[!?]$/.test(answer)) {
			// «Hurra!». → «Hurra!»   «Hurra!», ropte hun → «Hurra!» ropte hun   Hurra!! → Hurra!
			// A comma that separates clauses stays: «Oi!», men han gikk; «Oi!», eieren gråter.
			next.text = next.text.replace(/^([»›”"']?)[.!](?!\.)/, '$1').replace(new RegExp(`^([»›”"']?),(?=\\s+${SPEECH}\\b)`, 'u'), '$1');
		} else if (!/[.,;:…]$/.test(answer)) {
			// «Huff» sa hun → «Huff», sa hun
			next.text = next.text.replace(new RegExp(`^([»›])(\\s+${SPEECH}\\b)`, 'u'), '$1,$2');
		}
	}
}
