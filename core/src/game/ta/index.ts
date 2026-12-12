// Game rules for Tamil stories: what a blank asks for, its hint and wand words, and case endings glued to a blank joined to the answer
// with Tamil sandhi ("(இடம்)இல்" with "மரம்" → "மரத்தில்", "(விலங்கு)ஐ" with "பூனை" → "பூனையை", "(இடம்)க்கு" with "வீடு" →
// "வீட்டுக்கு", "(விலங்கு)கள்" with "பூ" → "பூக்கள்").
//
// Authors write each ending in one canonical spelling (ஐ, க்கு, இல், இன், உடன், ஆல், இலிருந்து, இடம், கள், and the particles உம், ஏ, ஆக);
// with a person "(பெயர்)இல்" becomes -இடம் (ராஜுவிடம்). The game also adds the doubling consonant after அந்த/இந்த/எந்த before an answer
// that starts with க ச த ப ("அந்தப் பூனை") and after a verb infinitive ("ஓடத் தொடங்கினான்"), and gives a colour in -அம் its combining
// form before நிற ("நீல நிறத் தொப்பி"). Verbs agree with their subject's gender, which the game can't know: the authoring rules keep
// person blanks of unknown gender away from gender-marked verbs (see supabase/official/ta.md).
import type { StorySegment } from '../lib';
import { attach, combiningForm, hardStart, isInfinitive, pluralOf, type WordClass } from './inflect';
import { CATEGORIES, type Category } from './words';

const fold = (s: string) => s.normalize('NFC').toLowerCase();
const FOLDED: Record<string, Category> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), c]));

/** Ways of writing a word type, mapped to a category: "பொருள்" → "பெயர்ச்சொல்", "வேலை" → "தொழில்". */
const ALIASES: [RegExp, string][] = [
	[/^(உரிச்சொல்|பெயர் உரிச்சொல்|விவரிக்கும் சொல்|வர்ணனை)$/, 'பெயரடை'],
	[/^(பெயர்ச் சொல்|பொருள்|சாமான்|பெயர்ச்சொல்)$/, 'பெயர்ச்சொல்'],
	[/^(வினை|வினைச் சொல்|செயல்|செயல் சொல்)$/, 'வினைச்சொல்'],
	[/^(வினை உரிச்சொல்|எப்படி)$/, 'வினையடை'],
	[/^(ஆண்|ஆணின்|பையன்|பையனின்|சிறுவன்|சிறுவனின்|பையன் பெயர்|சிறுவன் பெயர்|ஆணின் பெயர்)$/, 'ஆண் பெயர்'],
	[/^(பெண்|பெண்ணின்|சிறுமி|சிறுமியின்|சிறுமி பெயர்|பெண்ணின் பெயர்)$/, 'பெண் பெயர்'],
	[/^(ஒருவரின்|நபர்|நபரின்|செல்லப் பெயர்|புனைப்பெயர்|ஒருவரின் பெயர்)$/, 'பெயர்'],
	[/^(குடும்ப பெயர்|குலப் பெயர்|இனிஷியல்)$/, 'குடும்பப் பெயர்'],
	[/^(ஸ்தலம்|இடத்தின்|ஓர் இடம்)$/, 'இடம்'],
	[/^(ஊர்|பட்டணம்|நகர்|நகரத்தின்|ஊரின்)$/, 'நகரம்'],
	[/^(தேசம்|நாட்டின்)$/, 'நாடு'],
	[/^(மிருகம்|பிராணி|உயிரினம்|ஜந்து|விலங்கின்)$/, 'விலங்கு'],
	[/^(செல்லப் பிராணி|வளர்ப்புப் பிராணி|வளர்ப்பு பிராணி|வீட்டு விலங்கு|செல்லம்)$/, 'செல்லப்பிராணி'],
	[/^(அரக்கன்|பூதம்|கற்பனை விலங்கு|அசுரன்|மாய உயிரினம்)$/, 'கற்பனை உயிரினம்'],
	[/^(சாப்பாடு|தின்பண்டம்|சிற்றுண்டி|உணவுப் பொருள்|உணவின்|பலகாரம்)$/, 'உணவு'],
	[/^(மிட்டாய்|இனிப்பு வகை|இனிப்புப் பண்டம்)$/, 'இனிப்பு'],
	[/^(குடிபானம்|பானத்தின்|குடிக்கும் பொருள்)$/, 'பானம்'],
	[/^(மனநிலை|உணர்ச்சி)$/, 'உணர்வு'],
	[/^(வேலை|பணி|உத்தியோகம்)$/, 'தொழில்'],
	[/^(சத்தம்|ஓசை)$/, 'ஒலி'],
	[/^(ஆடை|துணி)$/, 'உடை'],
	[/^(நம்பர்|இலக்கம்|எண்ணிக்கை)$/, 'எண்'],
	[/^(சூப்பர்ஹீரோ|சூப்பர் ஹீரோ|மாவீரன்)$/, 'சூப்பர் ஹீரோ'],
	[/^(வரலாற்று மனிதர்|வரலாற்று நாயகன்|வரலாற்றுப் புகழ்பெற்றவர்|வரலாற்று நபர்)$/, 'வரலாற்று நபர்'],
	[/^(பிரபலமானவர்|புகழ்பெற்றவர்|நட்சத்திரம்|நடிகர்|நடிகை|பாடகர்|பாடகி|விளையாட்டு வீரர்)$/, 'பிரபலம்'],
	[/^(மூலப் பொருள்)$/, 'மூலப்பொருள்'],
	[/^(உறுப்பு|உடல் பாகம்|உடலின் பகுதி|உடல் பகுதி)$/, 'உடல் உறுப்பு'],
	[/^(வண்டி)$/, 'வாகனம்'],
	[/^(நேரம்|காலம்|எவ்வளவு நேரம்)$/, 'கால அளவு'],
	[/^(பாட்டு|பாடலின்)$/, 'பாடல்'],
	[/^(படம்|சினிமா|திரைப்படத்தின்|படத்தின்)$/, 'திரைப்படம்'],
	[/^(டிவி நிகழ்ச்சி|டிவி|நிகழ்ச்சி|தொடர்|கார்ட்டூன்)$/, 'தொலைக்காட்சி நிகழ்ச்சி'],
	[/^(நிறுவனம்|கம்பெனி)$/, 'பிராண்ட்'],
	[/^(பள்ளிப் பாடம்|பள்ளி பாடம்)$/, 'பாடம்'],
	[/^(அட்சரம்)$/, 'எழுத்து'],
	[/^(வேடிக்கையான சொல்|விசித்திரச் சொல்|கற்பனைச் சொல்|வேடிக்கை சொல்)$/, 'வேடிக்கைச் சொல்'],
	[/^(வியப்புச் சொல்|ஆச்சரிய சொல்|கூச்சல்|அலறல்)$/, 'ஆச்சரியச் சொல்'],
	[/^(நாட்டியம்|நடனத்தின்)$/, 'நடனம்'],
	[/^(ஹாபி)$/, 'பொழுதுபோக்கு'],
	[/^(வாரத்தின் நாள்|நாள்)$/, 'கிழமை'],
	[/^(கிரகம்)$/, 'கோள்'],
	[/^(கட்டிடம்|மாளிகை)$/, 'கட்டடம்'],
	[/^(தளவாடம்|பர்னிச்சர்|பர்னிச்சர்)$/, 'மரச்சாமான்'],
	[/^(ஆயுதம்|சாதனம்)$/, 'கருவி'],
	[/^(விளையாட்டுப் பொருள்|விளையாட்டுச் சாமான்|விளையாட்டு பொருள்)$/, 'பொம்மை'],
	[/^(ஸ்போர்ட்ஸ்)$/, 'விளையாட்டு'],
	[/^(வியாதி|உடல்நலக் குறைவு)$/, 'நோய்'],
	[/^(குடும்ப உறுப்பினர்|சொந்தக்காரர்|உறவு)$/, 'உறவினர்'],
	[/^(காய்|கறிகாய்)$/, 'காய்கறி'],
	[/^(இசைக் கருவி|வாத்தியம்)$/, 'இசைக்கருவி'],
	[/^(வீட்டின் அறை)$/, 'அறை'],
	[/^(பழத்தின்)$/, 'பழம்'],
	[/^(பறவையின்)$/, 'பறவை'],
	[/^(நிறத்தின்|கலர்|வண்ணம்)$/, 'நிறம்'],
];

/** English word types, for Tamil stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'பெயரடை',
	noun: 'பெயர்ச்சொல்',
	verb: 'வினைச்சொல்',
	adverb: 'வினையடை',
	name: 'பெயர்',
	'boy name': 'ஆண் பெயர்',
	'girl name': 'பெண் பெயர்',
	'male name': 'ஆண் பெயர்',
	'female name': 'பெண் பெயர்',
	'last name': 'குடும்பப் பெயர்',
	surname: 'குடும்பப் பெயர்',
	place: 'இடம்',
	animal: 'விலங்கு',
	food: 'உணவு',
	number: 'எண்',
	color: 'நிறம்',
	colour: 'நிறம்',
	'body part': 'உடல் உறுப்பு',
	city: 'நகரம்',
	country: 'நாடு',
	feeling: 'உணர்வு',
	emotion: 'உணர்வு',
	occupation: 'தொழில்',
	job: 'தொழில்',
	sound: 'ஒலி',
	'article of clothing': 'உடை',
	clothing: 'உடை',
	weather: 'வானிலை',
	superhero: 'சூப்பர் ஹீரோ',
	'historical figure': 'வரலாற்று நபர்',
	celebrity: 'பிரபலம்',
	fruit: 'பழம்',
	vegetable: 'காய்கறி',
	vehicle: 'வாகனம்',
	exclamation: 'ஆச்சரியச் சொல்',
	beverage: 'பானம்',
	drink: 'பானம்',
	insect: 'பூச்சி',
	room: 'அறை',
	building: 'கட்டடம்',
	furniture: 'மரச்சாமான்',
	toy: 'பொம்மை',
	tool: 'கருவி',
	bird: 'பறவை',
	fish: 'மீன்',
	pet: 'செல்லப்பிராணி',
	monster: 'கற்பனை உயிரினம்',
	sport: 'விளையாட்டு',
	disease: 'நோய்',
	dessert: 'இனிப்பு',
	candy: 'இனிப்பு',
	movie: 'திரைப்படம்',
	song: 'பாடல்',
	'tv show': 'தொலைக்காட்சி நிகழ்ச்சி',
	planet: 'கோள்',
	month: 'மாதம்',
	weekday: 'கிழமை',
	'day of the week': 'கிழமை',
	letter: 'எழுத்து',
	word: 'சொல்',
	'silly word': 'வேடிக்கைச் சொல்',
	instrument: 'இசைக்கருவி',
	material: 'மூலப்பொருள்',
	relative: 'உறவினர்',
	'amount of time': 'கால அளவு',
	brand: 'பிராண்ட்',
	'school subject': 'பாடம்',
	dance: 'நடனம்',
	hobby: 'பொழுதுபோக்கு',
};

// Words around a word type that don't change what is asked for: "ஒரு விலங்கு", "உனக்குப் பிடித்த உணவு", "இன்னொரு பெயர்".
const FILLER = /^(ஒரு|ஓர்|ஏதாவது|ஏதேனும்|ஏதாவது ஒரு|உன்|உன்னுடைய|உங்கள்|உனக்குப் பிடித்த|உனக்கு பிடித்த|உங்களுக்குப் பிடித்த|பிடித்த|விருப்பமான|இன்னொரு|இன்னும் ஒரு|வேறு|அதே|the|a|an|your|same|random|another|favou?rite)\s+/;
const TRAILING = /\s+(பெயர்|வகை)$/;

interface PromptInfo {
	category: Category;
	plural: boolean;
}

function tidy(prompt: string): string {
	let t = fold(prompt)
		.replace(/\//g, ' ')
		.replace(/[0-9௦-௯()[\]{}"“”#:!?.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		if (FOLDED[t] || ENGLISH[t]) break;
		t = t.replace(FILLER, '');
		const trimmed = t.replace(TRAILING, '');
		if (trimmed && !FOLDED[t] && !ALIASES.some(([re]) => re.test(t))) t = trimmed;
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

/** "விலங்குகள்", "பழங்கள்", "விலங்கு பன்மை", "plural animal": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	const m = t.match(/^(.+?) (பன்மை|plural)$/) ?? t.match(/^(?:பன்மை|plural|பல) (.+)$/);
	if (m) return m[1];
	if (!t.endsWith('கள்')) {
		const english = t.match(/^(.+?)e?s$/);
		return english && ENGLISH[english[1]] ? english[1] : english && ENGLISH[t.slice(0, -1)] ? t.slice(0, -1) : null;
	}
	const candidates = [t.slice(0, -3), t.replace(/க்கள்$/, ''), t.replace(/ங்கள்$/, 'ம்'), t.replace(/ற்கள்$/, 'ல்'), t.replace(/ட்கள்$/, 'ள்')];
	return candidates.find((c) => c && c !== t && keyFor(tidy(c))) ?? null;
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
	if (!key) return null;
	const category = FOLDED[key];
	return { category, plural: plural && (category.kind === 'noun' || category.kind === 'human') };
}

const shape = (word: string, info: PromptInfo) => (info.plural ? pluralOf(word) : word);

/** Help text for a blank: "ஒரு விலங்கு: யானை, …", or for a plural one "ஒரு விலங்கு. பன்மையில், எ.கா. யானைகள், …". */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	if (!info.plural) return info.category.hint;
	const examples = info.category.words.slice(0, 3).map((w) => shape(w, info));
	return `${info.category.hint.replace(/:.*$/, '')}. பன்மையில், எ.கா. ${examples.join(', ')}.`;
}

/** A random wand word in the form the blank asks for. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

const classOf = (category: Category | undefined): WordClass => ({
	name: category?.kind === 'name',
	number: category?.kind === 'number',
	human: category?.kind === 'name' || category?.kind === 'human',
});
const isTamil = (s: string) => /[ஂ-்]$/.test(s.trim());

/**
 * Makes the answers fit the text around them, in place:
 * - endings glued to a blank: "(இடம்)இல்" with "மரம்" → "மரத்தில்", "(விலங்கு)ஐ" with "பூனை" → "பூனையை", "(பெயர்)இல்" with "ராஜு" →
 *   "ராஜுவிடம்", "(விலங்கு)கள்" with "பூ" → "பூக்கள்"; a plural blank gets a plural answer ("(விலங்குகள்)" with "யானை" → "யானைகள்");
 * - the doubling consonant: "அந்த (விலங்கு)" with "பூனை" → "அந்தப் பூனை", "(வினைச்சொல்) தொடங்கினான்" with "ஓட" → "ஓடத் தொடங்கினான்";
 * - "(நிறம்) நிற" with "நீலம்" → "நீல நிற".
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	for (let i = 1; i < segments.length; i += 2) {
		const s = segments[i];
		const prev = segments[i - 1];
		const next = segments[i + 1];
		if (s.kind !== 'word' || !answered[s.promptIndex]) continue;
		const info = infos[s.promptIndex];
		const kind = info?.category.kind;

		// அந்த/இந்த/எந்த double a following க ச த ப: "அந்தப் பூனை", "அந்த யானை".
		if (prev?.kind === 'text') {
			const hard = hardStart(s.text);
			prev.text = prev.text.replace(/(^|[^஀-௿])([அஇஎ]ந்த)(?:[கசதப]்)?(\s+)$/, (_, before: string, word: string, space: string) => `${before}${word}${hard ? `${hard}்` : ''}${space}`);
		}
		if (info?.plural && isTamil(s.text)) s.text = pluralOf(s.text);
		if (next?.kind !== 'text') continue;

		if (kind === 'verb') {
			// An infinitive doubles a following க ச த ப: "ஓடத் தொடங்கினான்". A doubling the author wrote is redone for the answer.
			const m = next.text.match(/^(?:[கசதப]்)?(\s+)([கசதப])(?!்)/);
			if (m) next.text = (isInfinitive(s.text) ? `${m[2]}்` : '') + next.text.replace(/^[கசதப]்/, '');
			continue;
		}
		if (kind === 'adjective' || kind === 'fixed') continue;
		if (info?.category === CATEGORIES.நிறம் && /^\s+நிற/.test(next.text)) {
			s.text = combiningForm(s.text);
			continue;
		}
		const fitted = attach(s.text, next.text, classOf(info?.category));
		if (!fitted) continue;
		s.text = fitted.answer;
		next.text = fitted.after;
	}
}

export { CATEGORIES, pluralOf };
