import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { adjectiveForm, genderOf, obliqueOf, pluralOf } from '../hi/inflect';
import { CATEGORIES, NOUNS } from '../hi/words';

const hiLib = (text: string): ParsedLib => ({
	...parseTextToLib(text),
	language_code: 'hi',
});
const story = (text: string, ...answers: string[]) => storyText(hiLib(text), answers);

describe('Hindi words', () => {
	it('has a gender for every wand noun', () => {
		for (const entry of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : []))) expect(entry).toMatch(/^[^:]+:[mf](:[^:]+)?$/);
		expect(Object.keys(NOUNS).length).toBeGreaterThan(300);
	});

	it.each([
		['केला', 'm', 'केले'],
		['घर', 'm', 'घर'],
		['पिता', 'm', 'पिता'],
		['कछुआ', 'm', 'कछुए'],
		['किताब', 'f', 'किताबें'],
		['लड़की', 'f', 'लड़कियाँ'],
		['गुड़िया', 'f', 'गुड़ियाँ'],
		['माता', 'f', 'माताएँ'],
		['मिठाई', 'f', 'मिठाइयाँ'],
	] as [string, 'm' | 'f', string][])('plural of %s is %s', (s, g, p) => expect(pluralOf(s, g)).toBe(p));

	it.each([
		['केला', 'm', false, 'केले'],
		['पिता', 'm', false, 'पिता'],
		['घर', 'm', false, 'घर'],
		['बिल्ली', 'f', false, 'बिल्ली'],
		['केले', 'm', true, 'केलों'],
		['केला', 'm', true, 'केलों'],
		['घर', 'm', true, 'घरों'],
		['हाथी', 'm', true, 'हाथियों'],
		['किताबें', 'f', true, 'किताबों'],
		['लड़कियाँ', 'f', true, 'लड़कियों'],
		['माताएँ', 'f', true, 'माताओं'],
		['आलू', 'm', true, 'आलुओं'],
	] as [string, 'm' | 'f', boolean, string][])('oblique of %s (%s, plural %s) is %s', (w, g, p, o) => expect(obliqueOf(w, g, p)).toBe(o));

	it.each([
		['बड़ा', 'f', false, 'बड़ी'],
		['बड़ा', 'm', true, 'बड़े'],
		['बड़ा', 'm', false, 'बड़ा'],
		['नया', 'f', false, 'नई'],
		['नया', 'm', true, 'नए'],
		['का', 'f', false, 'की'],
		['का', 'm', true, 'के'],
		['मेरी', 'm', false, 'मेरा'],
		['सुंदर', 'f', false, 'सुंदर'],
		['लाल', 'm', true, 'लाल'],
		['ज़्यादा', 'f', false, 'ज़्यादा'],
		['बढ़िया', 'f', false, 'बढ़िया'],
		['ताज़ा', 'f', false, 'ताज़ा'],
	] as [string, 'm' | 'f', boolean, string][])('%s (%s, plural %s) → %s', (a, g, p, r) => expect(adjectiveForm(a, g, p, true)).toBe(r));

	it('knows genders', () => {
		expect(genderOf('बिल्ली')).toEqual({ gender: 'f', plural: false });
		expect(genderOf('हाथी')).toEqual({ gender: 'm', plural: false });
		expect(genderOf('केले')).toEqual({ gender: 'm', plural: true });
		expect(genderOf('किताबें')).toEqual({ gender: 'f', plural: true });
		expect(genderOf('गुब्बारा')).toEqual({ gender: 'm', plural: false });
		expect(genderOf('पानी')).toEqual({ gender: 'm', plural: false });
		expect(genderOf('सुनहरी मछली')).toEqual({ gender: 'f', plural: false });
		expect(genderOf('banana')).toBeNull();
	});
});

describe('Hindi blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'hi')).toBe(category.hint);
			expect(getPromptFill(label, 'hi')).not.toBe('');
		}
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('जानवर 1', 'hi')).toBe(CATEGORIES.जानवर.hint);
		expect(getPromptDescription('कोई जानवर', 'hi')).toBe(CATEGORIES.जानवर.hint);
		expect(getPromptDescription('तुम्हारा पसंदीदा खाना', 'hi')).toBe(CATEGORIES.खाना.hint);
		expect(getPromptDescription('चीज़', 'hi')).toBe(CATEGORIES.संज्ञा.hint);
		expect(getPromptDescription('लडकी का नाम', 'hi')).toBe(CATEGORIES['लड़की का नाम'].hint);
		expect(getPromptDescription('औरत', 'hi')).toBe(CATEGORIES['लड़की का नाम'].hint);
		expect(getPromptDescription('Animal', 'hi')).toBe(CATEGORIES.जानवर.hint);
		expect(getPromptDescription('नौकरी', 'hi')).toBe(CATEGORIES.पेशा.hint);
		expect(getPromptDescription('Xyzzy', 'hi')).toBe('');
	});

	it('gives plural wand words for plural blanks', () => {
		const plurals = CATEGORIES.फल.words.map((e) => pluralOf(e.split(':')[0], e.split(':')[1] as 'm' | 'f'));
		expect(plurals).toContain(getPromptFill('फल बहुवचन', 'hi'));
		expect(plurals).toContain(getPromptFill('कई फल', 'hi'));
		expect(getPromptDescription('जानवर बहुवचन', 'hi')).toBe('कोई जानवर। बहुवचन में, जैसे हाथी, बंदर और ऊँट।');
		expect(getPromptDescription('संज्ञा बहुवचन', 'hi')).toContain('जूते, छाते और अंडे');
	});
});

describe('Hindi stories', () => {
	it('puts nouns in the oblique form before a postposition', () => {
		expect(story('(जानवर) ने दरवाज़ा खोला।', 'घोड़ा')).toBe('घोड़े ने दरवाज़ा खोला।');
		expect(story('(जानवर) ने दरवाज़ा खोला।', 'बिल्ली')).toBe('बिल्ली ने दरवाज़ा खोला।');
		expect(story('(संज्ञा) में छेद था।', 'गुब्बारा')).toBe('गुब्बारे में छेद था।');
		expect(story('(जानवर) को देखो।', 'पिता')).toBe('पिता को देखो।');
		expect(story('(जानवर बहुवचन) को खाना दो।', 'बिल्लियाँ')).toBe('बिल्लियों को खाना दो।');
		expect(story('(फल बहुवचन) से भरा थैला', 'केले')).toBe('केलों से भरा थैला');
		expect(story('(जानवर) दौड़ा।', 'घोड़ा')).toBe('घोड़ा दौड़ा।');
	});

	it('makes possessives and adjectives in -आ agree with the noun', () => {
		expect(story('मेरा (जानवर) कहाँ है?', 'बिल्ली')).toBe('मेरी बिल्ली कहाँ है?');
		expect(story('राजा का (संज्ञा) कहाँ है?', 'घड़ी')).toBe('राजा की घड़ी कहाँ है?');
		expect(story('राजा का (संज्ञा) में पानी था।', 'घड़ा')).toBe('राजा के घड़े में पानी था।');
		expect(story('वहाँ एक बड़ा (संज्ञा) है।', 'कुर्सी')).toBe('वहाँ एक बड़ी कुर्सी है।');
		expect(story('मेरे (जानवर बहुवचन) कहाँ हैं?', 'घोड़े')).toBe('मेरे घोड़े कहाँ हैं?');
		expect(story('मेरा (जानवर बहुवचन) कहाँ हैं?', 'बिल्लियाँ')).toBe('मेरी बिल्लियाँ कहाँ हैं?');
		expect(story('मेरा (जानवर)', 'zebra')).toBe('मेरा zebra');
	});

	it('gives adjective blanks the ending of their noun', () => {
		expect(story('वहाँ एक (विशेषण) (जानवर) है।', 'बड़ा', 'बिल्ली')).toBe('वहाँ एक बड़ी बिल्ली है।');
		expect(story('मेरा (विशेषण) (संज्ञा) में', 'नया', 'थैला')).toBe('मेरे नए थैले में');
		expect(story('वहाँ एक (विशेषण) (जानवर) है।', 'सुंदर', 'बिल्ली')).toBe('वहाँ एक सुंदर बिल्ली है।');
		expect(story('एक (विशेषण) लड़की', 'मोटा')).toBe('एक मोटी लड़की');
		expect(story('(विशेषण) लड़के ने कहा', 'मोटा')).toBe('मोटे लड़के ने कहा');
		expect(story('खाना (विशेषण) था।', 'ठंडी')).toBe('खाना ठंडा था।');
		expect(story('चाय (विशेषण) थी।', 'ठंडा')).toBe('चाय ठंडी थी।');
		expect(story('(जानवर) बहुत (विशेषण) है।', 'गाय', 'प्यारा')).toBe('गाय बहुत प्यारी है।');
		expect(story('(लड़की का नाम) बहुत (विशेषण) है।', 'प्रिया', 'मोटा')).toBe('प्रिया बहुत मोटी है।');
		expect(story('चाय बहुत (विशेषण) है।', 'ठंडा')).toBe('चाय बहुत ठंडी है।');
		expect(story('वह बहुत (विशेषण) है।', 'ठंडा')).toBe('वह बहुत ठंडा है।');
	});

	it('gives verb blanks with a glued suffix the stem', () => {
		expect(story('वह (क्रिया)ने लगा।', 'नाचना')).toBe('वह नाचने लगा।');
		expect(story('वह (क्रिया)ता है।', 'खर्राटे लेना')).toBe('वह खर्राटे लेता है।');
		expect(story('उसे (क्रिया) पसंद है।', 'नाचना')).toBe('उसे नाचना पसंद है।');
	});
});
