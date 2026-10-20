// Game rules for Marathi stories: what a blank asks for, its hint and wand words, and making the finished story fit the answers.
// Authors glue endings straight onto a blank ("(प्राणी)ला", "(ठिकाण)त", "(प्राणी)चा", "(प्राणी)ने", "(प्राणी)बरोबर") and the game puts the
// answer in its सामान्यरूप first: "घोडा" → "घोड्याला", "शाळा" → "शाळेत", "घर" → "घरात", "मांजर" → "मांजरीला", a plural blank "घोडे" → "घोड्यांना".
// Possessives and adjectives in -आ before a noun ("(प्राणी)चा", "माझा", "मोठा", an adjective blank) take the noun's gender, number and case:
// "माझा (प्राणी)" with "मांजर" → "माझी मांजर", "(प्राणी)चा (नाम)त" → "वाघाच्या घरात". A verb blank is the verbal noun in -णे ("नाचणे"); glued
// endings give "(क्रियापद)ायला" → "नाचायला", "(क्रियापद)त" → "नाचत", "(क्रियापद)ून" → "नाचून", "(क्रियापद)साठी" → "नाचण्यासाठी".
import type { StorySegment } from '../lib';
import { adjectiveForm, isVariable, knownNoun, knownStem, obliqueAnswer, pluralOf, resolve, verbForm, type Agreement, type Gender, type VerbForm } from './inflect';
import { bare, CATEGORIES, fold, LOCATIVES, parseEntry, PROPER_OBLIQUES, type Category } from './words';

const FOLDED: Record<string, Category & { key: string }> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), { ...c, key: k }]));

/** Ways of writing a word type, mapped to a category (folded): "वस्तू" → "नाम", "जागा" → "ठिकाण", "नोकरी" → "व्यवसाय". */
const ALIASES: [RegExp, string][] = [
	[/^(वर्णन|वर्णनात्मक शब्द|गुणविशेषण)$/, 'विशेषण'],
	[/^(वस्तू|वस्तु|गोष्ट|सामान|चीज|नामे|संज्ञा)$/, 'नाम'],
	[/^(क्रिया|कृती|क्रियापदे|काहीतरी करणे)$/, 'क्रियापद'],
	[/^(क्रिया ?विशेषण|कसे|कसा|पद्धत)$/, 'क्रियाविशेषण'],
	[/^(मुलगा|पुरुष|माणूस|मुलाचं नाव|पुरुषाचे नाव|पुरुषाचं नाव|माणसाचे नाव|मुलाचे नाव)$/, 'मुलाचे नाव'],
	[/^(मुलगी|स्त्री|बाई|मुलीचं नाव|स्त्रीचे नाव|बाईचे नाव|मुलीचे नाव)$/, 'मुलीचे नाव'],
	[/^(व्यक्तीचे नाव|कोणाचे नाव|कोणाचंही नाव|टोपणनाव|नावं)$/, 'नाव'],
	[/^(उपनाव|आडनावं|कुटुंबाचे नाव)$/, 'आडनाव'],
	[/^(जागा|स्थळ|स्थान|जागेचे नाव|ठिकाणाचे नाव|ठिकाणे)$/, 'ठिकाण'],
	[/^(नगर|शहराचे नाव)$/, 'शहर'],
	[/^(राष्ट्र|देशाचे नाव)$/, 'देश'],
	[/^(जनावर|पशू|पशु|जानवर|जीव)$/, 'प्राणी'],
	[/^(पाळीव जनावर|पाळलेला प्राणी)$/, 'पाळीव प्राणी'],
	[/^(पाखरू|पक्षि)$/, 'पक्षी'],
	[/^(जलचर|पाण्यातला प्राणी)$/, 'मासा'],
	[/^(किडा|कीड|किटक)$/, 'कीटक'],
	[/^(राक्षस|भूत|अद्भुत प्राणी|काल्पनिक जीव|विचित्र प्राणी)$/, 'काल्पनिक प्राणी'],
	[/^(पदार्थ|खाऊ|जेवण|अन्न|खाद्य|खायचा पदार्थ|खाण्याचा पदार्थ|खाण्याची गोष्ट)$/, 'खाद्यपदार्थ'],
	[/^(गोड|मिठाई|गोडधोड|गोड खाऊ)$/, 'गोड पदार्थ'],
	[/^(पेये|ड्रिंक|प्यायची गोष्ट|पिण्याचा पदार्थ)$/, 'पेय'],
	[/^(भाजीपाला)$/, 'भाजी'],
	[/^(नोकरी|पेशा|धंदा|काम|व्यवसायाचे नाव)$/, 'व्यवसाय'],
	[/^(पोशाख|वस्त्र|घालायची वस्तू)$/, 'कपडा'],
	[/^(अवयव|शरीराचा भाग|अंग|शरीराचा अवयव)$/, 'शरीराचा अवयव'],
	[/^(वाद्ये|वाजवायचे वाद्य|वाद्य यंत्र)$/, 'वाद्य'],
	[/^(साहित्य|धातू|वस्तूचे साहित्य)$/, 'सामग्री'],
	[/^(हवा|वातावरण|मोसम)$/, 'हवामान'],
	[/^(गाडी|वाहने)$/, 'वाहन'],
	[/^(घरातले सामान)$/, 'फर्निचर'],
	[/^(खेळणी|खेळणं)$/, 'खेळणे'],
	[/^(हत्यार|साधन|अवजारे)$/, 'अवजार'],
	[/^(घरातली खोली|घराचा भाग)$/, 'खोली'],
	[/^(बिल्डिंग|वास्तू)$/, 'इमारत'],
	[/^(क्रीडा|खेळाचा प्रकार)$/, 'खेळ'],
	[/^(रोग|दुखणे|आजारपण)$/, 'आजार'],
	[/^(नातलग|नाते|नातेवाइक|कुटुंबातील व्यक्ती|घरातले कोणी)$/, 'नातेवाईक'],
	[/^(आकडा|अंक|नंबर)$/, 'संख्या'],
	[/^(ध्वनी|ध्वनि)$/, 'आवाज'],
	[/^(उद्गारवाचक शब्द|आरोळी|किंकाळी|उद्गारवाचक)$/, 'उद्गार'],
	[/^(मजेदार शब्द|विचित्र शब्द|खोटा शब्द|बनवलेला शब्द|गंमतशीर शब्द|गमतीशीर शब्द)$/, 'गमतीदार शब्द'],
	[/^(वेळ|किती वेळ|काळ|अवधी)$/, 'कालावधी'],
	[/^(आठवड्याचा दिवस|आठवड्याचा वार|दिवस)$/, 'वार'],
	[/^(मास)$/, 'महिना'],
	[/^(सिनेमा|पिक्चर|चित्रपटाचे नाव)$/, 'चित्रपट'],
	[/^(गीत|गाण्याचे नाव|गाणं)$/, 'गाणे'],
	[/^(मालिका|टीव्ही कार्यक्रम|कार्यक्रम|टीव्ही शो|टिव्ही मालिका)$/, 'टीव्ही मालिका'],
	[/^(कंपनी|ब्रॅंड|ब्रॅन्ड|ब्रांड)$/, 'ब्रँड'],
	[/^(विषय|शाळेतला विषय)$/, 'शाळेचा विषय'],
	[/^(वर्ण|मुळाक्षर)$/, 'अक्षर'],
	[/^(नाच|डान्स|नाचाचा प्रकार)$/, 'नृत्य'],
	[/^(आवड|हौस|छंद)$/, 'छंद'],
	[/^(सुपरहीरो|महानायक|सुपर हिरो)$/, 'सुपरहिरो'],
	[/^(इतिहासातील व्यक्ती|इतिहासातली व्यक्ती|ऐतिहासिक व्यक्तिमत्त्व)$/, 'ऐतिहासिक व्यक्ती'],
	[/^(सेलिब्रिटी|प्रसिद्ध माणूस|कलाकार|अभिनेता|अभिनेत्री|खेळाडू|गायक|गायिका|स्टार)$/, 'प्रसिद्ध व्यक्ती'],
	[/^(मनःस्थिती|मनस्थिती|मूड|भाव)$/, 'भावना'],
];

/** Plural ways of writing a word type: "फळे" → "फळ". */
const PLURAL_ALIASES: Record<string, string> = {
	फळे: 'फळ',
	भाज्या: 'भाजी',
	खेळणी: 'खेळणे',
	किडे: 'कीटक',
	मासे: 'मासा',
	पेये: 'पेय',
	वाद्ये: 'वाद्य',
	अवजारे: 'अवजार',
	कपडे: 'कपडा',
	वाहने: 'वाहन',
	इमारती: 'इमारत',
	खोल्या: 'खोली',
	वस्तू: 'नाम',
};

/** English word types, for Marathi stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'विशेषण',
	noun: 'नाम',
	verb: 'क्रियापद',
	adverb: 'क्रियाविशेषण',
	name: 'नाव',
	'boy name': 'मुलाचे नाव',
	'girl name': 'मुलीचे नाव',
	'male name': 'मुलाचे नाव',
	'female name': 'मुलीचे नाव',
	'last name': 'आडनाव',
	surname: 'आडनाव',
	place: 'ठिकाण',
	animal: 'प्राणी',
	pet: 'पाळीव प्राणी',
	bird: 'पक्षी',
	fish: 'मासा',
	insect: 'कीटक',
	monster: 'काल्पनिक प्राणी',
	food: 'खाद्यपदार्थ',
	dessert: 'गोड पदार्थ',
	candy: 'गोड पदार्थ',
	drink: 'पेय',
	beverage: 'पेय',
	fruit: 'फळ',
	vegetable: 'भाजी',
	occupation: 'व्यवसाय',
	job: 'व्यवसाय',
	clothing: 'कपडा',
	'article of clothing': 'कपडा',
	'body part': 'शरीराचा अवयव',
	instrument: 'वाद्य',
	material: 'सामग्री',
	weather: 'हवामान',
	vehicle: 'वाहन',
	furniture: 'फर्निचर',
	toy: 'खेळणे',
	tool: 'अवजार',
	room: 'खोली',
	building: 'इमारत',
	sport: 'खेळ',
	disease: 'आजार',
	illness: 'आजार',
	relative: 'नातेवाईक',
	city: 'शहर',
	country: 'देश',
	number: 'संख्या',
	color: 'रंग',
	colour: 'रंग',
	feeling: 'भावना',
	emotion: 'भावना',
	sound: 'आवाज',
	exclamation: 'उद्गार',
	'silly word': 'गमतीदार शब्द',
	superhero: 'सुपरहिरो',
	'historical figure': 'ऐतिहासिक व्यक्ती',
	celebrity: 'प्रसिद्ध व्यक्ती',
	'amount of time': 'कालावधी',
	'time span': 'कालावधी',
	day: 'वार',
	'day of the week': 'वार',
	weekday: 'वार',
	month: 'महिना',
	planet: 'ग्रह',
	movie: 'चित्रपट',
	film: 'चित्रपट',
	song: 'गाणे',
	'tv show': 'टीव्ही मालिका',
	brand: 'ब्रँड',
	'school subject': 'शाळेचा विषय',
	letter: 'अक्षर',
	word: 'शब्द',
	dance: 'नृत्य',
	hobby: 'छंद',
};

// Leading words that don't change what kind of word is asked for: "एखादा प्राणी", "तुमचा आवडता खाद्यपदार्थ", "आणखी एक नाव".
const FILLER =
	/^(कोणताही|कोणतीही|कोणतेही|कुठलाही|कुठलीही|कुठलेही|एखादा|एखादी|एखादे|एखादं|एक|तुमचा|तुमची|तुमचे|तुझा|तुझी|तुझे|आवडता|आवडती|आवडते|आवडीचा|आवडीची|आवडीचे|दुसरा|दुसरी|दुसरे|आणखी|अजून|तोच|तीच|तेच|the|a|an|your|same|random|another|favou?rite)\s+/;

interface PromptInfo {
	category: Category & { key: string };
	plural: boolean;
}

function tidy(prompt: string): string {
	let t = fold(prompt)
		.replace(/\//g, ' ')
		.replace(/[0-9०-९()[\]{}"“”«»#:!?.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		if (FOLDED[t]) break;
		t = t.replace(FILLER, '');
	}
	return t;
}

function keyFor(t: string): string | null {
	if (FOLDED[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias && FOLDED[fold(alias)]) return fold(alias);
	const english = ENGLISH[t] && fold(ENGLISH[t]);
	return english && FOLDED[english] ? english : null;
}

/** "प्राणी अनेकवचन", "अनेक प्राणी", "फळे", "Animals": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	const end = t.match(/^(.+?) (?:अनेकवचन|अनेकवचनी|अनेकवचनात|अ ?व|plural)$/);
	if (end) return end[1];
	const start = t.match(/^(?:अनेकवचनी|अनेकवचन|अनेक|खूप|बरेच|बरीच|बरेचसे|काही|plural|plural of|many|some) (.+)$/);
	if (start) return start[1];
	if (PLURAL_ALIASES[t]) return PLURAL_ALIASES[t];
	if (/^[a-z ]+s$/.test(t) && !ENGLISH[t] && ENGLISH[t.slice(0, -1)]) return t.slice(0, -1);
	return null;
}

function promptInfo(prompt: string): PromptInfo | null {
	let t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	let plural = false;
	const base = FOLDED[t] ? null : parsePlural(t);
	if (base) {
		plural = true;
		t = tidy(base);
	}
	let key = keyFor(t);
	const words = t.split(' ');
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
	if (!key) return null;
	return { category: FOLDED[key], plural: plural && FOLDED[key].kind === 'noun' };
}

/** A wand word in the form the blank asks for: the plural of a noun for a plural blank. */
function shape(entry: string, { category, plural }: PromptInfo): string {
	const word = bare(entry);
	if (!plural || category.kind !== 'noun') return word;
	const parsed = parseEntry(entry);
	if (!parsed) return word;
	// A phrase changes only in its last word: "सोनेरी मासा" → "सोनेरी मासे".
	const m = word.match(/^(.*\s)?(\S+)$/);
	if (!parsed.pluralForm && !parsed.plural && m?.[1]) {
		const last = knownNoun(m[2])?.entry ?? { ...parsed, word: m[2], oblique: undefined };
		return m[1] + pluralOf(m[2], last.gender, last);
	}
	return pluralOf(word, parsed.gender, parsed);
}

const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} आणि ${words[words.length - 1]}`);

/** Help text for a blank: "एखादा प्राणी: वाघ, माकड, हत्ती.", or for a plural one "एखादा प्राणी. अनेकवचनात, जसे वाघ, माकडे आणि हत्ती." */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	const { category, plural } = info;
	if (!plural) return category.hint;
	const examples = category.words.slice(0, 3).map((w) => shape(w, info));
	return `${category.hint.replace(/:.*$/, '')}. अनेकवचनात, जसे ${list(examples)}.`;
}

/** A random wand word in the form the blank asks for. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

const BOY_NAME = fold('मुलाचे नाव');
const GIRL_NAME = fold('मुलीचे नाव');

const DEVANAGARI_END = /[ऀ-ॿ]$/;
/** Endings glued to a noun blank that put the answer in its सामान्यरूप, longest first. */
const POSTPOSITIONS = [
	'मधल्या', 'सारख्या', 'तल्या', 'प्रमाणे', 'पर्यंत', 'बरोबर', 'मध्ये', 'मधून', 'मधला', 'मधली', 'मधले', 'पासून', 'पेक्षा', 'सारखा', 'सारखी', 'सारखे', 'शिवाय', 'विषयी', 'बद्दल', 'भोवती', 'मागून', 'नंतर',
	'सोबत', 'साठी', 'कडून', 'मुळे', 'समोर', 'ऐवजी', 'वरून', 'वरती', 'खाली', 'आधी', 'मधे', 'कडे', 'जवळ', 'मागे', 'पुढे', 'विना', 'तून', 'तला', 'तली', 'तले', 'हून', 'च्या', 'वर', 'चा', 'ची', 'चे',
	'चं', 'ला', 'ना', 'ने', 'नी', 'नं', 'शी', 'त',
].sort((a, b) => b.length - a.length);
const POSTPOSITION = new RegExp(`^(?:्या|ा|े)?(${POSTPOSITIONS.join('|')})(?=[^\\p{L}\\p{M}]|$|ही|च|सुद्धा|देखील|पण|सारख|वर|मध|ला|त|चा|ची|चे|च्या|पर्यंत)`, 'u');
/** Postpositions authors sometimes write apart from the blank; the game glues them on: "(प्राणी) ला" → "वाघाला". */
const SEPARATE = /^\s(ला|ने|चा|ची|चे|च्या|मध्ये|मधून|साठी|बरोबर|सोबत|कडे|कडून|पासून|पर्यंत|पेक्षा)(?![\p{L}\p{M}])/u;
/** The locative त after a stem in a consonant becomes मध्ये: "बसमध्ये", "iPhone-मध्ये"; "तून" becomes "मधून". */
const LOCATIVE_SWAP: Record<string, string> = { त: 'मध्ये', तून: 'मधून', तला: 'मधला', तली: 'मधली', तले: 'मधले', तल्या: 'मधल्या' };
const POSSESSIVE = /^(चा|ची|चे|च्या|चं)$/;

/** Verb endings glued to a (क्रियापद) blank. */
const VERB_ENDINGS: [RegExp, VerbForm][] = [
	[/^ा?यला/, 'ayla'],
	[/^(?:ून|ऊन|उन)/, 'un'],
	[/^त(?![\p{L}\p{M}])/u, 'at'],
	[/^ण/, 'stem'],
];

/** Fits a glued ending to an answer: the answer's new text and the text after it, or null when nothing is glued. */
function fitEnding(answer: string, after: string, info: PromptInfo, plural: boolean): { word: string; after: string; postposition: string } | null {
	const m = after.match(POSTPOSITION);
	if (!m) {
		// Something else glued on (a particle like "ही"): only an answer in another script needs a hyphen.
		if (/^[\p{L}\p{M}]/u.test(after) && !DEVANAGARI_END.test(answer.trimEnd())) return { word: `${answer.trimEnd()}-`, after, postposition: '' };
		return null;
	}
	let ending = m[1];
	const rest = after.slice(m[0].length);
	const trimmed = answer.trimEnd();
	// Doubled ending: the player already typed "शाळेत" for "(ठिकाण)त".
	const typed = trimmed.match(/([\p{L}\p{M}]+)$/u)?.[1] ?? '';
	if (fold(typed).endsWith(fold(ending)) && typed.length > ending.length) {
		const r = fold(typed).slice(0, -fold(ending).length);
		if (!knownNoun(typed) && (knownStem(r) || /(्या|्यां|ां|ीं)$/.test(r))) return { word: answer, after: rest, postposition: ending };
	}
	let word: string;
	let consonantal = false;
	if (!DEVANAGARI_END.test(trimmed)) {
		word = `${trimmed}-`;
		consonantal = true;
	} else if (info.category.kind === 'noun') {
		const locative = ending === 'त' && !plural ? LOCATIVES[fold(trimmed)] : undefined;
		if (locative) return { word: locative, after: rest, postposition: ending };
		word = obliqueAnswer(trimmed, plural);
	} else word = info.category.kind === 'proper' ? (PROPER_OBLIQUES[fold(trimmed)] ?? trimmed) : trimmed;
	if (!consonantal) consonantal = /[\u0915-\u0939\u0958-\u095F]़?$|[ोॉौ]$/.test(word);
	if (plural) ending = ending === 'ला' ? 'ना' : /^(ने|नं)$/.test(ending) ? 'नी' : ending;
	else ending = ending === 'ना' ? 'ला' : ending === 'नी' ? 'ने' : ending;
	if (consonantal && LOCATIVE_SWAP[ending]) ending = LOCATIVE_SWAP[ending];
	return { word, after: ending + rest, postposition: ending };
}

/** A noun written in the story, as the possessed noun after "चा" or the noun after an adjective blank: "शेपटी", "घरात" (with an ending). */
function writtenNoun(word: string): Agreement | null {
	const known = knownNoun(word);
	if (known) return { gender: known.entry.gender, plural: known.plural, oblique: false };
	const w = fold(word);
	for (const p of POSTPOSITIONS) {
		if (!w.endsWith(p) || w.length <= p.length) continue;
		const stem = knownStem(w.slice(0, -p.length));
		if (stem) return { gender: stem.entry.gender, plural: stem.plural, oblique: true };
	}
	if (w === fold('ठिकाणी')) return { gender: 'n', plural: false, oblique: true };
	return null;
}

const isWord = (w: string) => /^[\p{L}\p{M}]+$/u.test(w);

/** Changes the possessives, determiners and adjectives in -आ at the end of a text, back to the first word that isn't one: "राजाचा मोठा " → "राजाची मोठी ". */
function agreeTail(text: string, form: Agreement): string {
	const words = text.split(/(\s+)/);
	for (let k = words.length - 1; k >= 0; k--) {
		if (!words[k] || /^\s+$/.test(words[k])) continue;
		if (!isWord(words[k]) || !isVariable(words[k])) break;
		words[k] = adjectiveForm(words[k], form);
	}
	return words.join('');
}

function inflectLastWord(answer: string, form: (word: string) => string): string {
	const m = answer.match(/^(.*?)([\p{L}\p{M}]+)([^\p{L}\p{M}]*)$/u);
	if (!m) return answer;
	const [, before, word, after] = m;
	return before + form(word) + after;
}

/** Words that can sit between a subject and a predicative adjective: "(प्राणी) खूप (विशेषण) आहे". */
const PREDICATE_LEAD = /^\s+(?:(?:खूप|फार|अगदी|एकदम|किती|जरा|खरंच|खरोखर|फारच|खूपच|सगळ्यात|सर्वात|जास्त|आणखी|अजून|किंचित|भलताच|भलतीच|भलतेच)\s+)*$/u;
/** A verb after a predicative adjective that shows the subject's gender and number. */
const COPULA =
	/^\s+(होता|झाला|दिसला|वाटला|निघाला|राहिला|बनला|दिसतो|वाटतो|असतो|नव्हता|होती|झाली|दिसली|वाटली|निघाली|राहिली|बनली|नव्हती|होते|झाले|दिसले|वाटले|राहिले|बनले|नव्हते|होत्या|झाल्या|दिसल्या|वाटल्या|नव्हत्या)(?![\p{L}\p{M}])/u;
/** A copula that doesn't show gender, so a predicative adjective follows its subject: "आहे", "दिसते". */
const PRESENT = /^\s+(आहे|आहेत|असते|असतात|दिसते|दिसतात|वाटते|नाही|नाहीत)(?![\p{L}\p{M}])/u;

function formOfCopula(verb: string): Agreement {
	if (/्या$/.test(verb)) return { gender: 'f', plural: true, oblique: false };
	if (/ी$/.test(verb)) return { gender: 'f', plural: false, oblique: false };
	if (/े$/.test(verb)) return { gender: 'n', plural: false, oblique: false };
	return { gender: 'm', plural: false, oblique: false };
}

/**
 * Makes the story fit the answers, in place:
 * - "(प्राणी)ला" with "घोडा" → "घोड्याला"; "(ठिकाण)त" with "शाळा" → "शाळेत", with "बस" → "बसमध्ये"; "(प्राणी अनेकवचन)ला" with "घोडे" → "घोड्यांना".
 * - "माझा (प्राणी)" with "मांजर" → "माझी मांजर"; "(प्राणी)चा (नाम)त" → "वाघाच्या घरात"; "(विशेषण) (नाम)" with "मोठा", "घर" → "मोठे घर".
 * - "(प्राणी)चा शेपटी" → "वाघाची शेपटी"; "(विशेषण) मांजर" → "मोठी मांजर"; "(प्राणी) खूप (विशेषण) आहे" and "(विशेषण) होती" follow the subject.
 * - "(क्रियापद)ायला" with "नाचणे" → "नाचायला"; "(क्रियापद)साठी" → "नाचण्यासाठी".
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	const wordInfo = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
	};
	const kindAt = (i: number) => wordInfo(i)?.category.kind;
	const textAt = (i: number) => (segments[i]?.kind === 'text' ? segments[i].text : '');

	// What each noun answer is, read before any ending changes it.
	const nouns = new Map<number, { gender: Gender | null; plural: boolean }>();
	for (let i = 1; i < segments.length; i += 2) {
		const info = wordInfo(i);
		if (info?.category.kind !== 'noun') continue;
		const r = resolve(segments[i].text);
		nouns.set(i, { gender: r.gender, plural: info.plural || r.plural });
	}
	const oblique = new Set<number>();

	// Glued endings.
	for (let i = 1; i < segments.length; i += 2) {
		const info = wordInfo(i);
		const next = segments[i + 1];
		if (!info || next?.kind !== 'text') continue;
		const kind = info.category.kind;
		if (kind === 'verb') {
			const ending = VERB_ENDINGS.find(([re]) => re.test(next.text));
			const post = next.text.match(POSTPOSITION);
			if (ending?.[1] === 'stem') {
				// "(क्रियापद)णार", "(क्रियापद)ण्यासाठी": the stem, with the rest as written.
				segments[i].text = verbForm(segments[i].text, 'stem', '');
			} else if (ending) {
				segments[i].text = verbForm(segments[i].text, ending[1], '');
				next.text = next.text.replace(ending[0], '');
			} else if (post) {
				segments[i].text = verbForm(segments[i].text, 'noun', '');
				next.text = post[1] + next.text.slice(post[0].length);
			}
			continue;
		}
		if (kind === 'adjective') continue;
		if ((kind === 'noun' || kind === 'proper') && SEPARATE.test(next.text)) next.text = next.text.slice(1);
		const fit = fitEnding(segments[i].text, next.text, info, nouns.get(i)?.plural ?? false);
		if (!fit) continue;
		segments[i].text = fit.word;
		next.text = fit.after;
		if (fit.postposition) oblique.add(i);
	}

	// Possessives and adjectives before a noun blank take its gender, number and case.
	for (const [i, noun] of nouns) {
		const isOblique = oblique.has(i);
		if (!noun.gender && !isOblique) continue;
		const form: Agreement = { gender: noun.gender ?? 'm', plural: noun.plural, oblique: isOblique };
		let j = i - 1;
		while (j >= 2 && /^\s+$/.test(textAt(j)) && kindAt(j - 1) === 'adjective') {
			segments[j - 1].text = inflectLastWord(segments[j - 1].text, (w) => adjectiveForm(w, form, true));
			j -= 2;
		}
		if (segments[j]?.kind === 'text') segments[j].text = agreeTail(segments[j].text, form);
	}

	// A possessive glued to a blank before a written noun: "(प्राणी)चा शेपटी" → "वाघाची शेपटी".
	for (let i = 1; i < segments.length; i += 2) {
		if (!wordInfo(i) || segments[i + 1]?.kind !== 'text') continue;
		const next = segments[i + 1];
		const m = next.text.match(/^(चा)(\s+)([\p{L}\p{M}]+)/u);
		const form = m ? writtenNoun(m[3]) : null;
		if (m && form) next.text = adjectiveForm(m[1], form) + next.text.slice(m[1].length);
	}

	// Adjective blanks before a written noun, or predicative.
	for (let i = 1; i < segments.length; i += 2) {
		if (kindAt(i) !== 'adjective') continue;
		const after = textAt(i + 1);
		if (/^\s+$/.test(after) && (kindAt(i + 2) === 'noun' || kindAt(i + 2) === 'adjective')) continue;
		let form: Agreement | null = null;
		const next = after.match(/^\s+([\p{L}\p{M}]+)/u)?.[1];
		const written = next ? writtenNoun(next) : null;
		if (written) form = written;
		else if (COPULA.test(after)) form = formOfCopula(after.match(COPULA)![1]);
		else if (PRESENT.test(after)) {
			let subject: Agreement | null = null;
			if (i >= 3 && PREDICATE_LEAD.test(textAt(i - 1)) && wordInfo(i - 2)) {
				// A subject blank: "(प्राणी) खूप (विशेषण) आहे", "(मुलीचे नाव) खूप (विशेषण) आहे".
				const noun = nouns.get(i - 2);
				const key = fold(wordInfo(i - 2)!.category.key);
				const gender = noun?.gender ?? (key === BOY_NAME ? 'm' : key === GIRL_NAME ? 'f' : null);
				if (gender) subject = { gender, plural: noun?.plural ?? false, oblique: false };
			} else {
				// A written subject: "चहा खूप (विशेषण) आहे".
				const w = textAt(i - 1).match(/([\p{L}\p{M}]+)\s+(?:(?:खूप|फार|अगदी|एकदम|किती|जरा|खरंच|खरोखर|फारच|खूपच|सगळ्यात|सर्वात|जास्त)\s+)*$/u)?.[1];
				const known = w ? knownNoun(w) : null;
				if (known) subject = { gender: known.entry.gender, plural: known.plural, oblique: false };
			}
			form = subject;
			// A plural subject takes "आहेत": "बाबा खूप दमलेले आहेत".
			if (subject?.plural && /^\s+आहे(?![\p{L}\p{M}])/u.test(after)) segments[i + 1].text = after.replace('आहे', 'आहेत');
		}
		if (form) {
			const f = form;
			segments[i].text = inflectLastWord(segments[i].text, (w) => adjectiveForm(w, f, true));
		}
	}
}

export { CATEGORIES };
