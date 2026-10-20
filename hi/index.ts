// Game rules for Hindi stories: what a blank asks for, its hint and wand words, and making the finished story agree with the answers
// ("मेरा (जानवर)" with "बिल्ली" → "मेरी बिल्ली", "(जानवर) ने" with "घोड़ा" → "घोड़े ने", "(विशेषण) (संज्ञा)" with "बड़ा", "किताब" → "बड़ी किताब").
//
// Authors write possessives and adjectives in -आ in the masculine singular ("का", "मेरा", "बड़ा"), and nouns before a postposition in the
// direct form the player types; the game gives both the form the answer's gender, number and case ask for. A verb blank is the infinitive
// ("नाचना"); glue a suffix to it for other forms: "(क्रिया)ने लगा" → "नाचने लगा", "(क्रिया)ता है" → "नाचता है".
import type { StorySegment } from '../lib';
import { adjectiveForm, genderOf, isVariable, knownNoun, obliqueOf, pluralOf, type Gender, type NounForm } from './inflect';
import { bare, CATEGORIES, fold, type Category } from './words';

const FOLDED: Record<string, Category & { key: string }> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), { ...c, key: k }]));

/** Ways of writing a word type, mapped to a category (folded): "चीज़" → "संज्ञा", "नौकरी" → "पेशा". */
const ALIASES: [RegExp, string][] = [
	[/^(क्रिया|काम|करने का काम|कोई काम|एक्शन|क्रिया पद)$/, 'क्रिया'],
	[/^(क्रिया ?विशेषण|कैसे|ढंग|तरीका)$/, 'क्रियाविशेषण'],
	[/^(संज्ञा|चीज|वस्तु|सामान|नाउन)$/, 'संज्ञा'],
	[/^(लडका|लडके|आदमी|पुरुष|मर्द)( का नाम)?$|^(लडके|आदमी|पुरुष) का नाम$/, 'लडके का नाम'],
	[/^(लडकी|औरत|महिला|स्त्री)( का नाम)?$/, 'लडकी का नाम'],
	[/^(सरनेम|कुलनाम|परिवार का नाम)$/, 'उपनाम'],
	[/^(व्यक्ति का नाम|किसी का नाम|प्यार का नाम|निकनेम)$/, 'नाम'],
	[/^(स्थान|ठिकाना|जगहें)$/, 'जगह'],
	[/^(नगर|कस्बा|शहर का नाम)$/, 'शहर'],
	[/^(राष्ट्र|मुल्क|देश का नाम)$/, 'देश'],
	[/^(पशु|जंतु|जीव-जंतु|जीव जंतु)$/, 'जानवर'],
	[/^(चिडिया|परिंदा)$/, 'पक्षी'],
	[/^(कीट|कीडे-मकौडे|कीडा-मकोडा)$/, 'कीडा'],
	[/^(भूत-प्रेत|राक्षस|दैत्य|जीव|प्राणी|मॉन्स्टर)$/, 'काल्पनिक जीव'],
	[/^(भोजन|व्यंजन|पकवान|खाने की चीज|डिश)$/, 'खाना'],
	[/^(मीठा|डेजर्ट|मीठी चीज)$/, 'मिठाई'],
	[/^(पीने की चीज|ड्रिंक|पेय पदार्थ|शरबत)$/, 'पेय'],
	[/^(मनोभाव|मूड|एहसास|जज्बात|भाव)$/, 'भावना'],
	[/^(नौकरी|व्यवसाय|प्रोफेशन|काम-धंधा|धंधा)$/, 'पेशा'],
	[/^(ध्वनि|शोर)$/, 'आवाज'],
	[/^(कपडे|पोशाक|पहनावा|पहनने की चीज)$/, 'कपडा'],
	[/^(अंग|शरीर का हिस्सा|बदन का हिस्सा|शरीर के अंग)$/, 'शरीर का अंग'],
	[/^(बाजा|वाद्ययंत्र|साज|वाद्य)$/, 'वाद्य यंत्र'],
	[/^(पदार्थ|मटीरियल|जिससे चीज बनी हो)$/, 'सामग्री'],
	[/^(सवारी|गाडी|यातायात का साधन|परिवहन)$/, 'वाहन'],
	[/^(मकान|भवन|बिल्डिंग)$/, 'इमारत'],
	[/^(उपकरण|औजार)$/, 'औजार'],
	[/^(घर का कमरा|घर का हिस्सा)$/, 'कमरा'],
	[/^(खेलकूद|स्पोर्ट|स्पोर्ट्स)$/, 'खेल'],
	[/^(रोग|तकलीफ)$/, 'बीमारी'],
	[/^(परिवार का सदस्य|रिश्ता|परिवार वाला)$/, 'रिश्तेदार'],
	[/^(समय|अवधि|वक्त|कितना समय|कितनी देर)$/, 'समय अवधि'],
	[/^(हफ्ते का दिन|वार)$/, 'दिन'],
	[/^(नंबर|गिनती|अंक)$/, 'संख्या'],
	[/^(विस्मयादिबोधक|विस्मयादिबोधक शब्द|चीख|नारा|पुकार)$/, 'उद्गार'],
	[/^(बेतुका शब्द|मजेदार शब्द|बनाया हुआ शब्द|बकवास शब्द|बेमतलब शब्द)$/, 'अजीब शब्द'],
	[/^(हीरो|महानायक|सुपर हीरो)$/, 'सुपरहीरो'],
	[/^(ऐतिहासिक हस्ती|इतिहास का व्यक्ति|ऐतिहासिक पात्र)$/, 'ऐतिहासिक व्यक्ति'],
	[/^(सेलिब्रिटी|प्रसिद्ध व्यक्ति|मशहूर हस्ती|अभिनेता|अभिनेत्री|हीरोइन|गायक|गायिका|खिलाडी|स्टार)$/, 'मशहूर व्यक्ति'],
	[/^(गीत|गाने|गानों)$/, 'गाना'],
	[/^(पिक्चर|मूवी|सिनेमा)$/, 'फिल्म'],
	[/^(धारावाहिक|सीरियल|टीवी सीरियल|टीवी कार्यक्रम)$/, 'टीवी शो'],
	[/^(कंपनी)$/, 'ब्रांड'],
	[/^(विषय|पढाई का विषय)$/, 'स्कूल का विषय'],
	[/^(डांस|नृत्य)$/, 'नाच'],
	[/^(हॉबी|शौक़)$/, 'शौक'],
	[/^(रंगों)$/, 'रंग'],
	[/^(खिलौने)$/, 'खिलौना'],
	[/^(सब्जियाँ|सब्जियां)$/, 'सब्जी'],
	[/^(फलों)$/, 'फल'],
];

/** English word types, for Hindi stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'विशेषण',
	noun: 'संज्ञा',
	verb: 'क्रिया',
	adverb: 'क्रियाविशेषण',
	name: 'नाम',
	'boy name': 'लड़के का नाम',
	'girl name': 'लड़की का नाम',
	'last name': 'उपनाम',
	place: 'जगह',
	animal: 'जानवर',
	food: 'खाना',
	number: 'संख्या',
	color: 'रंग',
	colour: 'रंग',
	'body part': 'शरीर का अंग',
	city: 'शहर',
	country: 'देश',
	feeling: 'भावना',
	emotion: 'भावना',
	occupation: 'पेशा',
	job: 'पेशा',
	sound: 'आवाज़',
	'article of clothing': 'कपड़ा',
	clothing: 'कपड़ा',
	weather: 'मौसम',
	superhero: 'सुपरहीरो',
	'historical figure': 'ऐतिहासिक व्यक्ति',
	celebrity: 'मशहूर व्यक्ति',
	fruit: 'फल',
	vegetable: 'सब्ज़ी',
	vehicle: 'वाहन',
	exclamation: 'उद्गार',
	beverage: 'पेय',
	drink: 'पेय',
	insect: 'कीड़ा',
	room: 'कमरा',
	building: 'इमारत',
	furniture: 'फ़र्नीचर',
	toy: 'खिलौना',
	tool: 'औज़ार',
	bird: 'पक्षी',
	fish: 'मछली',
	pet: 'पालतू जानवर',
	monster: 'काल्पनिक जीव',
	sport: 'खेल',
	disease: 'बीमारी',
	dessert: 'मिठाई',
	candy: 'मिठाई',
	movie: 'फ़िल्म',
	song: 'गाना',
	'tv show': 'टीवी शो',
	planet: 'ग्रह',
	month: 'महीना',
	letter: 'अक्षर',
	word: 'शब्द',
	'silly word': 'अजीब शब्द',
	instrument: 'वाद्य यंत्र',
	material: 'सामग्री',
};

// Leading words that don't change what kind of word is asked for: "कोई जानवर", "तुम्हारा पसंदीदा खाना", "एक और नाम".
const FILLER = /^(कोई|एक|किसी|और|अपना|अपनी|अपने|तुम्हारा|तुम्हारी|तुम्हारे|आपका|आपकी|आपके|मेरा|मेरी|मेरे|पसंदीदा|मनपसंद|दूसरा|दूसरी|दूसरे|वही|उसी|the|a|an|your|same|random|another)\s+/;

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
		t = t.replace(FILLER, '');
	}
	return t;
}

function keyFor(t: string): string | null {
	if (FOLDED[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias && FOLDED[alias]) return alias;
	const english = ENGLISH[t] && fold(ENGLISH[t]);
	if (english && FOLDED[english]) return english;
	return null;
}

/** "जानवर बहुवचन", "बहुवचन जानवर", "कई जानवर", "Animal plural": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	const end = t.match(/^(.+?) (?:का |की |के |में )?(?:बहुवचन|plural)$/);
	if (end) return end[1];
	return t.match(/^(?:बहुवचन|plural|plural of|कई|बहुत से|बहुत सी|बहुत सारे|बहुत सारी|ढेर सारे|ढेर सारी|सारे) (.+)$/)?.[1] ?? null;
}

function promptInfo(prompt: string): PromptInfo | null {
	let t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	let plural = false;
	const base = parsePlural(t);
	if (base) {
		plural = true;
		t = tidy(base);
	}
	let key = keyFor(t);
	const words = t.split(' ');
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
	if (!key) return null;
	return {
		category: FOLDED[key],
		plural: plural && FOLDED[key].kind === 'noun',
	};
}

function shape(entry: string, { category, plural }: PromptInfo): string {
	const word = bare(entry);
	if (!plural || category.kind !== 'noun') return word;
	const gender = entry.split(':')[1] === 'f' ? 'f' : 'm';
	return entry.split(':')[2] ?? pluralOfPhrase(word, gender);
}

/** The plural of a noun that may be several words: only the last one changes ("सुनहरी मछली" → "सुनहरी मछलियाँ"). */
function pluralOfPhrase(phrase: string, gender: Gender): string {
	const m = phrase.match(/^(.*?)([\p{L}\p{M}]+)$/u);
	return m ? m[1] + pluralOf(m[2], gender) : phrase;
}

const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} और ${words[words.length - 1]}`);

/** Help text for a blank: "कोई जानवर: हाथी, बंदर, ऊँट।", or for a plural one "कोई जानवर। बहुवचन में, जैसे हाथी, बंदर और ऊँट।" */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	const { category, plural } = info;
	if (!plural) return category.hint;
	const examples = category.words.slice(0, 3).map((w) => shape(w, info));
	return `${category.hint.replace(/:.*$/, '')}। बहुवचन में, जैसे ${list(examples)}।`;
}

/** A random wand word in the form the blank asks for. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

const BOY_NAME = fold('लड़के का नाम');
const GIRL_NAME = fold('लड़की का नाम');

const LETTERS = /[\p{L}\p{M}]/u;
/** A postposition right after a noun puts it in the oblique form: "घोड़े ने", "केलों में", "बिल्ली की तरह". */
const POSTPOSITION = /^\s+(ने|को|से|में|पर|का|की|के|तक|वाला|वाली|वाले|वालों|जैसा|जैसी|जैसे|समेत)(?![\p{L}\p{M}])/u;
/** Words that can sit between a subject and a predicative adjective: "(जानवर) बहुत (विशेषण) था". */
const PREDICATE_LEAD = /^\s+(?:(?:बहुत|काफ़ी|काफी|ज़्यादा|ज्यादा|थोड़ा|थोड़ी|बड़ा|बड़ी|सच में|एकदम|बिल्कुल|इतना|इतनी|कितना|कितनी|सबसे)\s+)*$/u;
/** A verb after a predicative adjective that shows the subject's gender: "था", "थी", "हो गए", "लगती"… */
const COPULA = /^\s+(?:हो\s+)?(था|थी|थीं|थे|गया|गई|गयी|गए|गये|लगा|लगी|लगे|लगता|लगती|लगते|दिखता|दिखती|दिखते|रहा|रही|रहे)(?![\p{L}\p{M}])/u;
/** "है"/"हैं"/"था": a copula after a predicative adjective, when the subject is a blank. */
const PRESENT = /^\s+(है|हैं|था|थी|थे|थीं|हो|हुआ|हुई|हुए)(?![\p{L}\p{M}])/u;

const genderOfCopula = (verb: string): NounForm =>
	/(ी|ीं|ई|यी)$/.test(verb) ? { gender: 'f', plural: false } : /(े|ए|ये)$/.test(verb) ? { gender: 'm', plural: true } : { gender: 'm', plural: false };

function inflectLastWord(answer: string, form: (word: string) => string): string {
	const m = answer.match(/^(.*?)([\p{L}\p{M}-]+)([^\p{L}\p{M}]*)$/u);
	if (!m) return answer;
	const [, before, word, after] = m;
	return before + form(word) + after;
}

/** Changes the possessives and adjectives in -आ at the end of a text, back to the first word that isn't one: "राम का बड़ा " → "राम की बड़ी ". */
function agreeTail(text: string, form: NounForm): string {
	const words = text.split(/(\s+)/);
	for (let k = words.length - 1; k >= 0; k--) {
		if (!words[k] || /^\s+$/.test(words[k])) continue;
		if (!LETTERS.test(words[k]) || !isVariable(words[k])) break;
		words[k] = adjectiveForm(words[k], form.gender, form.plural);
	}
	return words.join('');
}

/**
 * Makes the words around the answers agree with them, in place:
 * - "(जानवर) ने" with "घोड़ा" → "घोड़े ने"; "(जानवर बहुवचन) को" with "बिल्लियाँ" → "बिल्लियों को".
 * - "मेरा (जानवर)" with "बिल्ली" → "मेरी बिल्ली"; "राजा का (संज्ञा) में" with "घड़ा" → "राजा के घड़े में".
 * - "(विशेषण) (संज्ञा)" and "(विशेषण) किताब" → "बड़ी किताब"; "(संज्ञा) बहुत (विशेषण) था" follows the subject; "(विशेषण) थी" → "बड़ी थी".
 * - "(क्रिया)ने लगा" with "नाचना" → "नाचने लगा".
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	const wordInfo = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
	};
	const kindAt = (i: number) => wordInfo(i)?.category.kind;
	const textAt = (i: number) => (segments[i]?.kind === 'text' ? segments[i].text : '');
	/** The gender and number of the noun answer at i, from what was typed and what the blank asks for. */
	const nounAt = (i: number): NounForm | null => {
		const info = wordInfo(i);
		if (!info || info.category.kind !== 'noun') return null;
		const typed = genderOf(segments[i].text);
		if (!typed) return null;
		return { gender: typed.gender, plural: info.plural || typed.plural };
	};
	const nameGender = (i: number): Gender | null => {
		const key = fold(wordInfo(i)?.category.key ?? '');
		return key === BOY_NAME ? 'm' : key === GIRL_NAME ? 'f' : null;
	};

	for (let i = 1; i < segments.length; i += 2) {
		const info = wordInfo(i);
		if (!info) continue;

		if (info.category.kind === 'verb') {
			// A suffix glued to the blank takes the stem: "नाचना" + "ने लगा" → "नाचने लगा".
			if (LETTERS.test(textAt(i + 1).charAt(0))) segments[i].text = inflectLastWord(segments[i].text, (w) => w.replace(/ना$/, ''));
			continue;
		}
		if (info.category.kind !== 'noun') continue;

		const noun = nounAt(i);
		if (!noun) continue;
		const oblique = POSTPOSITION.test(textAt(i + 1));
		if (oblique) segments[i].text = inflectLastWord(segments[i].text, (w) => obliqueOf(w, noun.gender, noun.plural));
		const form: NounForm = {
			gender: noun.gender,
			plural: noun.plural || (noun.gender === 'm' && oblique),
		};

		// Adjective blanks right before the noun, then what the story wrote before them.
		let j = i - 1;
		while (j >= 2 && /^\s+$/.test(textAt(j)) && kindAt(j - 1) === 'adjective') {
			segments[j - 1].text = inflectLastWord(segments[j - 1].text, (w) => adjectiveForm(w, form.gender, form.plural, true));
			j -= 2;
		}
		if (segments[j]?.kind === 'text') segments[j].text = agreeTail(segments[j].text, form);
	}

	for (let i = 1; i < segments.length; i += 2) {
		if (kindAt(i) !== 'adjective') continue;
		const after = textAt(i + 1);
		// Before a noun blank: done above.
		if (/^\s+$/.test(after) && (kindAt(i + 2) === 'noun' || kindAt(i + 2) === 'adjective')) continue;
		let form: NounForm | null = null;
		const next = after.match(/^\s+([\p{L}\p{M}]+)/u)?.[1];
		const written = next ? knownNoun(next) : null;
		if (written) {
			const oblique = POSTPOSITION.test(after.slice(after.indexOf(next!) + next!.length));
			form = {
				gender: written.gender,
				plural: written.plural || (written.gender === 'm' && oblique),
			};
		} else if (COPULA.test(after)) {
			form = genderOfCopula(after.match(COPULA)![1]);
		} else if (i >= 3 && PREDICATE_LEAD.test(textAt(i - 1)) && PRESENT.test(after)) {
			// A predicative adjective follows its subject: "(जानवर) बहुत (विशेषण) है".
			const subject = nounAt(i - 2);
			const name = nameGender(i - 2);
			form = subject ?? (name ? { gender: name, plural: false } : null);
		} else if (PRESENT.test(after)) {
			// A written subject: "चाय बहुत (विशेषण) है".
			const written = textAt(i - 1).match(/([\p{L}\p{M}]+)\s+(?:(?:बहुत|काफ़ी|काफी|ज़्यादा|ज्यादा|थोड़ी|थोड़ा|सच में|एकदम|बिल्कुल|इतनी|इतना|सबसे)\s+)*$/u)?.[1];
			form = written ? knownNoun(written) : null;
		}
		if (form) {
			const { gender, plural } = form;
			segments[i].text = inflectLastWord(segments[i].text, (w) => adjectiveForm(w, gender, plural, true));
		}
	}
}

export { CATEGORIES };
