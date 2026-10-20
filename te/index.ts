// Game rules for Telugu stories: what a blank asks for, its hint and wand words, and case endings glued to a blank made to fit the answer
// ("(నామవాచకం)కి" with "పుస్తకం" → "పుస్తకానికి", with "పిల్లి" → "పిల్లికి", with "ఆవు" → "ఆవుకు"; "(ప్రదేశం)లో" with "ఇల్లు" → "ఇంట్లో";
// "(పేరు)ని" with "రాముడు" → "రాముడిని"; "(జంతువు)లు" with "పిల్లి" → "పిల్లులు"; "(పేరు) కోసం" with "రాముడు" → "రాముడి కోసం").
//
// Authors glue the ending straight onto the blank in its plain spelling (ని, కి, లో, తో, లు, లను, యొక్క…), and the game builds the oblique
// stem for the answer. Verbs agree with the subject's gender, which the game doesn't fix: story writers make noun blanks (things, animals)
// subjects only of the non-masculine form ("వచ్చింది"), people of unknown gender subjects only of the respectful "-ారు" form, and use
// (అబ్బాయి పేరు)/(అమ్మాయి పేరు) for a name that is a subject.
import type { StorySegment } from '../lib';
import { attach, looksPlural, pluralOf } from './inflect';
import { CATEGORIES, type Category } from './words';

const fold = (s: string) => s.normalize('NFC').toLowerCase();
const FOLDED: Record<string, Category> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), c]));

/** Ways of writing a word type, mapped to a category: "వస్తువు" → "నామవాచకం", "ఉద్యోగం" → "వృత్తి". */
const ALIASES: [RegExp, string][] = [
	[/^(వర్ణన|గుణం|వర్ణించే మాట|విశేషణము)$/, 'విశేషణం'],
	[/^(వస్తువు|ఏదైనా వస్తువు|నామవాచకము|సామాను|నౌన్)$/, 'నామవాచకం'],
	[/^(పని|చర్య|క్రియాపదం|క్రియాపదము|చేసే పని)$/, 'క్రియ'],
	[/^(ఎలా|క్రియావిశేషణం)$/, 'క్రియా విశేషణం'],
	[/^(అబ్బాయి|మగ పేరు|మగవారి పేరు|మగపిల్లవాడి పేరు|అబ్బాయిపేరు|పురుషుడి పేరు)$/, 'అబ్బాయి పేరు'],
	[/^(అమ్మాయి|ఆడ పేరు|ఆడవారి పేరు|ఆడపిల్ల పేరు|అమ్మాయిపేరు|స్త్రీ పేరు)$/, 'అమ్మాయి పేరు'],
	[/^(ముద్దుపేరు|ముద్దు పేరు|వ్యక్తి పేరు|మనిషి పేరు|ఎవరిదైనా పేరు)$/, 'పేరు'],
	[/^(ఇంటి పేరు|సర్\u200Cనేమ్|సర్నేమ్)$/, 'ఇంటిపేరు'],
	[/^(చోటు|స్థలం|ప్రాంతం|ప్రదేశము|జాగా)$/, 'ప్రదేశం'],
	[/^(పట్టణం|ఊరు|ఊరి పేరు|నగరం పేరు|సిటీ|పట్నం)$/, 'నగరం'],
	[/^(దేశం పేరు|దేశము)$/, 'దేశం'],
	[/^(మృగం|జంతువు పేరు|జీవి|జంతువు ఏదైనా)$/, 'జంతువు'],
	[/^(పెంపుడు జీవి|పెట్)$/, 'పెంపుడు జంతువు'],
	[/^(రాక్షసి|భూతం|దెయ్యం|మాయా జీవి|ఊహాజీవి|వింత జీవి|కల్పిత జంతువు)$/, 'కల్పిత జీవి'],
	[/^(తిండి|వంటకం|భోజనం|టిఫిన్|చిరుతిండి|తినేది)$/, 'ఆహారం'],
	[/^(స్వీటు|స్వీట్|తీపి|తీపి వంటకం|డెజర్ట్)$/, 'మిఠాయి'],
	[/^(డ్రింక్|తాగేది|పానీయము)$/, 'పానీయం'],
	[/^(అనుభూతి|ఫీలింగ్|మూడ్|భావన|మనోభావం|భావోద్వేగం)$/, 'భావం'],
	[/^(ఉద్యోగం|జాబ్|వృత్తి పేరు)$/, 'వృత్తి'],
	[/^(ధ్వని|చప్పుడు|సౌండ్)$/, 'శబ్దం'],
	[/^(బట్ట|బట్టలు|వస్త్రం|దుస్తు|డ్రెస్)$/, 'దుస్తులు'],
	[/^(అంకె|నంబర్|సంఖ్య ఏదైనా)$/, 'సంఖ్య'],
	[/^(సూపర్\u200Cహీరో|సూపర్హీరో|హీరో)$/, 'సూపర్ హీరో'],
	[/^(చరిత్రలో వ్యక్తి|చారిత్రక పురుషుడు|చరిత్ర వ్యక్తి)$/, 'చారిత్రక వ్యక్తి'],
	[/^(సెలబ్రిటీ|ప్రముఖుడు|ప్రముఖురాలు|స్టార్|ఆటగాడు|క్రీడాకారుడు|గాయకుడు|గాయని)$/, 'ప్రముఖ వ్యక్తి'],
	[/^(మెటీరియల్)$/, 'పదార్థం'],
	[/^(శరీర అవయవం|అవయవం|శరీరభాగం|ఒంట్లో భాగం)$/, 'శరీర భాగం'],
	[/^(బండి)$/, 'వాహనం'],
	[/^(కాలం|ఎంతసేపు|కాలవ్యవధి|సమయము)$/, 'సమయం'],
	[/^(పాట పేరు|గీతం)$/, 'పాట'],
	[/^(సినిమా పేరు|చిత్రం|మూవీ)$/, 'సినిమా'],
	[/^(టీవీ కార్యక్రమం|టీవీ ప్రోగ్రాం|టీవీ షో పేరు|కార్టూన్|సీరియల్)$/, 'టీవీ షో'],
	[/^(కంపెనీ)$/, 'బ్రాండ్'],
	[/^(సబ్జెక్ట్|పాఠం|బడి సబ్జెక్టు|విషయం)$/, 'సబ్జెక్టు'],
	[/^(అక్షరము)$/, 'అక్షరం'],
	[/^(మాట)$/, 'పదం'],
	[/^(వింత పదం|సరదా మాట|తమాషా పదం|కల్పిత పదం)$/, 'సరదా పదం'],
	[/^(ఆశ్చర్యార్థకం|అరుపు|ఆశ్చర్యార్థక పదం)$/, 'కేక'],
	[/^(డాన్స్|నాట్యం|డ్యాన్స్)$/, 'నృత్యం'],
	[/^(హాబీ)$/, 'అభిరుచి'],
	[/^(వారం రోజు|రోజు)$/, 'వారం'],
	[/^(మాసం)$/, 'నెల'],
	[/^(కీటకం|క్రిమి)$/, 'పురుగు'],
	[/^(కట్టడం|బిల్డింగ్)$/, 'భవనం'],
	[/^(రోగం|అనారోగ్యం)$/, 'జబ్బు'],
	[/^(కుటుంబ సభ్యుడు|చుట్టం|కుటుంబ సభ్యులు)$/, 'బంధువు'],
	[/^(కూర)$/, 'కూరగాయ'],
	[/^(వాయిద్యం)$/, 'సంగీత వాయిద్యం'],
	[/^(సాధనం|పరికరం)$/, 'పనిముట్టు'],
	[/^(ఫర్నీచర్|గృహోపకరణం|ఇంటి సామాను)$/, 'ఫర్నిచర్'],
	[/^(క్రీడ)$/, 'ఆట'],
	[/^(ఇంట్లో గది)$/, 'గది'],
];

/** English word types, for Telugu stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'విశేషణం',
	noun: 'నామవాచకం',
	verb: 'క్రియ',
	adverb: 'క్రియా విశేషణం',
	name: 'పేరు',
	'boy name': 'అబ్బాయి పేరు',
	'girl name': 'అమ్మాయి పేరు',
	'male name': 'అబ్బాయి పేరు',
	'female name': 'అమ్మాయి పేరు',
	'last name': 'ఇంటిపేరు',
	surname: 'ఇంటిపేరు',
	place: 'ప్రదేశం',
	animal: 'జంతువు',
	food: 'ఆహారం',
	number: 'సంఖ్య',
	color: 'రంగు',
	colour: 'రంగు',
	'body part': 'శరీర భాగం',
	city: 'నగరం',
	country: 'దేశం',
	feeling: 'భావం',
	emotion: 'భావం',
	occupation: 'వృత్తి',
	job: 'వృత్తి',
	sound: 'శబ్దం',
	'article of clothing': 'దుస్తులు',
	clothing: 'దుస్తులు',
	weather: 'వాతావరణం',
	superhero: 'సూపర్ హీరో',
	'historical figure': 'చారిత్రక వ్యక్తి',
	celebrity: 'ప్రముఖ వ్యక్తి',
	fruit: 'పండు',
	vegetable: 'కూరగాయ',
	vehicle: 'వాహనం',
	exclamation: 'కేక',
	beverage: 'పానీయం',
	drink: 'పానీయం',
	insect: 'పురుగు',
	room: 'గది',
	building: 'భవనం',
	furniture: 'ఫర్నిచర్',
	toy: 'బొమ్మ',
	tool: 'పనిముట్టు',
	bird: 'పక్షి',
	fish: 'చేప',
	pet: 'పెంపుడు జంతువు',
	monster: 'కల్పిత జీవి',
	sport: 'ఆట',
	game: 'ఆట',
	disease: 'జబ్బు',
	dessert: 'మిఠాయి',
	candy: 'మిఠాయి',
	sweet: 'మిఠాయి',
	movie: 'సినిమా',
	film: 'సినిమా',
	song: 'పాట',
	'tv show': 'టీవీ షో',
	planet: 'గ్రహం',
	month: 'నెల',
	day: 'వారం',
	weekday: 'వారం',
	letter: 'అక్షరం',
	word: 'పదం',
	'silly word': 'సరదా పదం',
	instrument: 'సంగీత వాయిద్యం',
	material: 'పదార్థం',
	relative: 'బంధువు',
	brand: 'బ్రాండ్',
	'school subject': 'సబ్జెక్టు',
	subject: 'సబ్జెక్టు',
	dance: 'నృత్యం',
	hobby: 'అభిరుచి',
	'amount of time': 'సమయం',
	time: 'సమయం',
};

/** Plural labels, made from the singular ones: "జంతువులు" → "జంతువు", "పక్షులు" → "పక్షి", "ప్రదేశాలు" → "ప్రదేశం". */
const PLURAL_LABELS: Record<string, string> = Object.fromEntries(
	Object.entries(CATEGORIES)
		.filter(([key, c]) => (c.kind === 'noun' || c.kind === 'human') && !looksPlural(key))
		.map(([key]) => [fold(pluralOf(key)), fold(key)]),
);

// Leading words that don't change what is asked for: "ఒక జంతువు", "నీకు ఇష్టమైన ఆహారం", "ఇంకో పేరు".
const FILLER = /^(ఒక|ఒక్క|ఏదైనా|ఏదో|ఏదైనా ఒక|ఎవరైనా|మీకు ఇష్టమైన|నీకు ఇష్టమైన|ఇష్టమైన|మీ|నీ|ఇంకో|ఇంకొక|మరో|మరొక|అదే|వేరే|the|a|an|your|same|random|another|favou?rite)\s+/;

interface PromptInfo {
	category: Category;
	plural: boolean;
}

function tidy(prompt: string): string {
	let t = fold(prompt)
		.replace(/\//g, ' ')
		.replace(/[0-9\u0C66-\u0C6F()[\]{}"“”#:!?.*,।]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		if (FOLDED[t] || ENGLISH[t]) break;
		t = t.replace(FILLER, '');
	}
	return t;
}

function keyFor(t: string): string | null {
	if (FOLDED[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias) return fold(alias);
	const english = ENGLISH[t];
	return english ? fold(english) : null;
}

/** "జంతువులు", "జంతువు బహువచనం", "బహువచనం జంతువు", "animals": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	if (PLURAL_LABELS[t]) return PLURAL_LABELS[t];
	const m = t.match(/^(.+?) (బహువచనం|బహువచనంలో|plural)$/) ?? t.match(/^(?:బహువచనం|plural|కొన్ని|చాలా) (.+)$/);
	if (m) return m[1];
	const s = t.match(/^([a-z ]+?)e?s$/);
	if (s && keyFor(s[1])) return s[1];
	return t.endsWith('s') && keyFor(t.slice(0, -1)) ? t.slice(0, -1) : null;
}

function promptInfo(prompt: string): PromptInfo | null {
	let t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	let plural = false;
	if (!keyFor(t)) {
		const base = parsePlural(t);
		if (base) {
			plural = true;
			t = tidy(base);
		}
	}
	let key = keyFor(t);
	const words = t.split(' ');
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
	if (!key || !FOLDED[key]) return null;
	const category = FOLDED[key];
	return { category, plural: plural && (category.kind === 'noun' || category.kind === 'human') };
}

const shape = (word: string, info: PromptInfo) => (info.plural ? pluralOf(word) : word);

/** Help text for a blank: "ఒక జంతువు: ఏనుగు, జిరాఫీ, ముళ్ళపంది.", or for a plural one "ఒక జంతువు, బహువచనంలో: ఏనుగులు, …". */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	if (!info.plural) return info.category.hint;
	const examples = info.category.words.slice(0, 3).map((w) => shape(w, info));
	return `${info.category.hint.replace(/:.*$/, '')}, బహువచనంలో: ${examples.join(', ')}.`;
}

/** A random wand word in the form the blank asks for. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	const words = info?.category.words;
	if (!info || !words?.length) return '';
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

/**
 * Makes the endings glued to the answers fit them, in place: "(నామవాచకం)కి" with "పుస్తకం" → "పుస్తకానికి", "(ప్రదేశం)లో" with "ఇల్లు" →
 * "ఇంట్లో", "(జంతువు)లు" with "పిల్లి" → "పిల్లులు", "(పేరు) కోసం" with "రాముడు" → "రాముడి కోసం". Adjective blanks are left alone.
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	for (let i = 1; i < segments.length; i += 2) {
		const s = segments[i];
		const next = segments[i + 1];
		if (s.kind !== 'word' || !answered[s.promptIndex] || next?.kind !== 'text') continue;
		const info = infos[s.promptIndex];
		if (info?.category.kind === 'adjective') continue;
		// A plural blank's answer counts as plural when it looks like one ("పిల్లులు"); a singular typed into it is left singular.
		const plural = looksPlural(s.text) || (!!info?.plural && /లు$/.test(s.text.trim()));
		const fitted = attach(s.text, next.text, plural);
		if (!fitted) continue;
		s.text = fitted.answer;
		next.text = fitted.after;
	}
}

export { CATEGORIES, pluralOf };
