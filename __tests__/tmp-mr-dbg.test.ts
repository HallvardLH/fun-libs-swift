import { describe, expect, it } from '@jest/globals';
import { jest } from '@jest/globals';
jest.mock('../te', () => ({ describe: () => '', fill: () => '', agree: () => undefined }));
import { getPromptDescription, getPromptFill, parseTextToLib, previewSegments, storyText, type ParsedLib } from '../lib';
import { adjectiveForm, obliqueAnswer, pluralOf, pluralStemOf, resolve, stemOf, verbForm, type Agreement, type Gender } from '../mr/inflect';
import { CATEGORIES, NOUNS, parseEntry } from '../mr/words';

const mrLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'mr' });
const story = (text: string, ...answers: string[]) => storyText(mrLib(text), answers);
const agr = (gender: Gender, plural = false, oblique = false): Agreement => ({ gender, plural, oblique });
const noun = (word: string) => NOUNS[word] ?? null;

describe('Marathi words', () => {
	it('has a gender for every wand noun', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			if (category.kind !== 'noun') continue;
			for (const entry of category.words) expect([label, parseEntry(entry) ? 'ok' : entry]).toEqual([label, 'ok']);
		}
		expect(Object.keys(NOUNS).length).toBeGreaterThan(400);
	});

	it.each([
		['मुलगा', 'मुला'],
		['घोडा', 'घोड्या'],
		['आंबा', 'आंब्या'],
		['ससा', 'सशा'],
		['कुत्रा', 'कुत्र्या'],
		['वारा', 'वाऱ्या'],
		['घर', 'घरा'],
		['वाघ', 'वाघा'],
		['शाळा', 'शाळे'],
		['नदी', 'नदी'],
		['वही', 'वही'],
		['भाऊ', 'भावा'],
		['लिंबू', 'लिंबा'],
		['मांजर', 'मांजरी'],
		['गाय', 'गायी'],
		['वीट', 'विटे'],
		['बहीण', 'बहिणी'],
		['दूध', 'दुधा'],
		['केळे', 'केळ्या'],
		['पाणी', 'पाण्या'],
		['शेतकरी', 'शेतकऱ्या'],
		['हत्ती', 'हत्ती'],
		['राजा', 'राजा'],
		['बस', 'बस'],
		['पाऊस', 'पावसा'],
		['बाबा', 'बाबां'],
	])('the सामान्यरूप of %s is %s', (word, stem) => expect(stemOf(word, null, noun(word))).toBe(stem));

	it.each([
		['घोडा', 'घोडे', 'घोड्यां'],
		['वाघ', 'वाघ', 'वाघां'],
		['शाळा', 'शाळा', 'शाळां'],
		['नदी', 'नद्या', 'नद्यां'],
		['परी', 'पऱ्या', 'पऱ्यां'],
		['मांजर', 'मांजरी', 'मांजरीं'],
		['वीट', 'विटा', 'विटां'],
		['घर', 'घरे', 'घरां'],
		['केळे', 'केळी', 'केळ्यां'],
		['लिंबू', 'लिंबे', 'लिंबां'],
		['मुलगा', 'मुलगे', 'मुलां'],
		['मुलगी', 'मुली', 'मुलीं'],
		['आई', 'आया', 'आयां'],
	])('the plural of %s is %s, before an ending %s', (word, plural, stem) => {
		expect(pluralOf(word, null, noun(word))).toBe(plural);
		expect(pluralStemOf(word, null, noun(word))).toBe(stem);
	});

	it('knows genders and plurals', () => {
		expect(resolve('मांजर')).toMatchObject({ gender: 'f', plural: false });
		expect(resolve('घर')).toMatchObject({ gender: 'n', plural: false });
		expect(resolve('घोडे')).toMatchObject({ gender: 'm', plural: true });
		expect(resolve('बाबा')).toMatchObject({ gender: 'm', plural: true });
		expect(resolve('केळं')).toMatchObject({ gender: 'n', plural: false });
		expect(resolve('पिवळा वाघ')).toMatchObject({ gender: 'm', plural: false });
		// Unknown words: a telling ending, or nothing.
		expect(resolve('गुब्बारा')).toMatchObject({ gender: 'm' });
		expect(resolve('टोपलीवाली')).toMatchObject({ gender: 'f' });
		expect(resolve('लॅपटॉप')).toMatchObject({ gender: null });
		expect(resolve('banana')).toMatchObject({ gender: null });
	});

	it('builds the oblique of whole answers', () => {
		expect(obliqueAnswer('पिवळा वाघ', false)).toBe('पिवळ्या वाघा');
		expect(obliqueAnswer('उसाचा रस', false)).toBe('उसाच्या रसा');
		expect(obliqueAnswer('घोडे', true)).toBe('घोड्यां');
		expect(obliqueAnswer('घोडा', true)).toBe('घोड्यां');
		expect(obliqueAnswer('घोड़ा', false)).toBe('घोड्या');
		expect(obliqueAnswer('लॅपटॉप', false)).toBe('लॅपटॉप');
		expect(obliqueAnswer('पतंग उडवणे', false)).toBe('पतंग उडवण्या');
	});

	it.each([
		['मोठा', agr('m'), 'मोठा'],
		['मोठा', agr('f'), 'मोठी'],
		['मोठा', agr('n'), 'मोठे'],
		['मोठा', agr('m', true), 'मोठे'],
		['मोठा', agr('f', true), 'मोठ्या'],
		['मोठा', agr('n', true), 'मोठी'],
		['मोठा', agr('n', false, true), 'मोठ्या'],
		['मोठी', agr('m'), 'मोठा'],
		['चा', agr('f'), 'ची'],
		['चा', agr('n'), 'चे'],
		['चा', agr('m', false, true), 'च्या'],
		['माझा', agr('f'), 'माझी'],
		['पांढरा', agr('f', true), 'पांढऱ्या'],
		['नवा', agr('f'), 'नवी'],
		['हा', agr('f'), 'ही'],
		['घाबरलेला', agr('f'), 'घाबरलेली'],
		['सुंदर', agr('f'), 'सुंदर'],
		['लाल', agr('n', false, true), 'लाल'],
		['ढेरपोट्या', agr('f'), 'ढेरपोट्या'],
	] as [string, Agreement, string][])('%s agrees as %s', (word, form, out) => expect(adjectiveForm(word, form, true)).toBe(out));

	it.each([
		['नाचणे', 'ayla', 'नाचायला'],
		['नाचणे', 'at', 'नाचत'],
		['नाचणे', 'un', 'नाचून'],
		['खाणे', 'ayla', 'खायला'],
		['खाणे', 'at', 'खात'],
		['खाणे', 'un', 'खाऊन'],
		['पिणे', 'ayla', 'प्यायला'],
		['पिणे', 'at', 'पीत'],
		['पिणे', 'un', 'पिऊन'],
		['लिहिणे', 'ayla', 'लिहायला'],
		['लिहिणे', 'un', 'लिहून'],
		['घेणे', 'ayla', 'घ्यायला'],
		['येणे', 'ayla', 'यायला'],
		['होणे', 'ayla', 'व्हायला'],
		['धुणे', 'ayla', 'धुवायला'],
		['करणे', 'un', 'करून'],
		['उडी मारणे', 'ayla', 'उडी मारायला'],
		['नाचायला', 'at', 'नाचत'],
		['dance', 'ayla', 'dance करायला'],
		['डान्स', 'un', 'डान्स करून'],
	] as const)('%s as %s is %s', (answer, form, out) => expect(verbForm(answer, form, '')).toBe(out));
});

describe('Marathi blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'mr')).toBe(category.hint);
			expect(getPromptFill(label, 'mr')).not.toBe('');
			expect(category.hint).toMatch(/[.!]$/);
		}
	});

	it('has the seven quick-insert labels', () => {
		for (const label of ['विशेषण', 'नाम', 'नाव', 'क्रियापद', 'ठिकाण', 'प्राणी', 'संख्या']) expect(CATEGORIES[label]).toBeDefined();
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('प्राणी 1', 'mr')).toBe(CATEGORIES.प्राणी.hint);
		expect(getPromptDescription('एखादा प्राणी', 'mr')).toBe(CATEGORIES.प्राणी.hint);
		expect(getPromptDescription('तुमचा आवडता खाद्यपदार्थ', 'mr')).toBe(CATEGORIES.खाद्यपदार्थ.hint);
		expect(getPromptDescription('वस्तू', 'mr')).toBe(CATEGORIES.नाम.hint);
		expect(getPromptDescription('जागा', 'mr')).toBe(CATEGORIES.ठिकाण.hint);
		expect(getPromptDescription('मुलगी', 'mr')).toBe(CATEGORIES['मुलीचे नाव'].hint);
		expect(getPromptDescription('मुलीचं नाव', 'mr')).toBe(CATEGORIES['मुलीचे नाव'].hint);
		expect(getPromptDescription('नोकरी', 'mr')).toBe(CATEGORIES.व्यवसाय.hint);
		expect(getPromptDescription('Animal', 'mr')).toBe(CATEGORIES.प्राणी.hint);
		expect(getPromptDescription('Boy name', 'mr')).toBe(CATEGORIES['मुलाचे नाव'].hint);
		expect(getPromptDescription('Verb', 'mr')).toBe(CATEGORIES.क्रियापद.hint);
		expect(getPromptDescription('Xyzzy', 'mr')).toBe('');
	});

	it('gives plural wand words for plural blanks', () => {
		const plurals = CATEGORIES.फळ.words.map((e) => {
			const entry = parseEntry(e)!;
			return pluralOf(entry.word, entry.gender, entry);
		});
		for (const label of ['फळ अनेकवचन', 'अनेक फळ', 'फळे', 'फळ 2 अनेकवचन', 'Fruits']) expect(plurals).toContain(getPromptFill(label, 'mr'));
		expect(getPromptDescription('प्राणी अनेकवचन', 'mr')).toBe('एखादा प्राणी. अनेकवचनात, जसे वाघ, माकडे आणि हत्ती.');
		expect(getPromptDescription('प्राणी अ.व.', 'mr')).toBe('एखादा प्राणी. अनेकवचनात, जसे वाघ, माकडे आणि हत्ती.');
		expect(getPromptDescription('नाम अनेकवचन', 'mr')).toContain('छत्र्या, चमचे आणि उशा');
		expect(getPromptDescription('विशेषण अनेकवचन', 'mr')).toBe(CATEGORIES.विशेषण.hint);
	});
});

describe('Marathi stories', () => {
	it('puts nouns in the सामान्यरूप before a glued ending', () => {
		expect(story('(नाव)ने (प्राणी)ला हाक मारली.', 'सई', 'मुलगा')).toBe('सईने मुलाला हाक मारली.');
		expect(story('(प्राणी)ला गवत दिले.', 'घोडा')).toBe('घोड्याला गवत दिले.');
		expect(story('(फळ)चा रस', 'आंबा')).toBe('आंब्याचा रस');
		expect(story('ते (ठिकाण)त गेले.', 'घर')).toBe('ते घरात गेले.');
		expect(story('ते (ठिकाण)त गेले.', 'शाळा')).toBe('ते शाळेत गेले.');
		expect(story('ते (ठिकाण)त गेले.', 'नदी')).toBe('ते नदीत गेले.');
		expect(story('(नाम)त लिहिले.', 'वही')).toBe('वहीत लिहिले.');
		expect(story('(नातेवाईक)ला सांगितले.', 'भाऊ')).toBe('भावाला सांगितले.');
		expect(story('(फळ)चा वास', 'लिंबू')).toBe('लिंबाचा वास');
		expect(story('(प्राणी)ला', 'वाघ')).toBe('वाघाला');
		expect(story('(प्राणी)ला', 'मांजर')).toBe('मांजरीला');
		expect(story('(प्राणी)ला', 'गाय')).toBe('गायीला');
		expect(story('(प्राणी)ने केळे खाल्ले.', 'घोडा')).toBe('घोड्याने केळे खाल्ले.');
		expect(story('(प्राणी)बरोबर', 'मांजर')).toBe('मांजरीबरोबर');
		expect(story('(प्राणी)मध्ये', 'घोडा')).toBe('घोड्यामध्ये');
		expect(story('(व्यवसाय)ला', 'शेतकरी')).toBe('शेतकऱ्याला');
		expect(story('(नाम)वर बसला.', 'टेबल')).toBe('टेबलावर बसला.');
		expect(story('(ठिकाण)तून', 'घर')).toBe('घरातून');
		expect(story('(नाम)ला', 'पिवळा फुगा')).toBe('पिवळ्या फुग्याला');
	});

	it('uses the other locatives', () => {
		expect(story('त्या (ठिकाण)त', 'ठिकाण')).toBe('त्या ठिकाणी');
		expect(story('(वाहन)त बसले.', 'बस')).toBe('बसमध्ये बसले.');
		expect(story('(वाहन)तून उतरले.', 'लोकल')).toBe('लोकलमधून उतरले.');
		expect(story('(ठिकाण)त', 'लॅपटॉप')).toBe('लॅपटॉपमध्ये');
		expect(story('(शहर)त', 'नागपूर')).toBe('नागपूरमध्ये');
		expect(story('(शहर)त', 'मुंबई')).toBe('मुंबईत');
		expect(story('(शहर)त', 'पुणे')).toBe('पुण्यात');
		expect(story('(शहर)ला', 'सातारा')).toBe('साताऱ्याला');
		expect(story('(देश)त', 'अमेरिका')).toBe('अमेरिकेत');
		expect(story('(देश)चा झेंडा', 'भारत')).toBe('भारताचा झेंडा');
	});

	it('leaves names and unknown words as they are, and puts a hyphen after other scripts', () => {
		expect(story('(मुलाचे नाव)ला', 'आदित्य')).toBe('आदित्यला');
		expect(story('(मुलीचे नाव)चे घर', 'सई')).toBe('सईचे घर');
		expect(story('(नाम)ला', 'लॅपटॉप')).toBe('लॅपटॉपला');
		expect(story('(प्राणी)ला', 'हत्ती')).toBe('हत्तीला');
		expect(story('(नाम)ला', 'iPhone')).toBe('iPhone-ला');
		expect(story('(नाम)त', 'iPhone')).toBe('iPhone-मध्ये');
		expect(story('(संख्या)ला', '7')).toBe('7-ला');
		expect(story('(नाम)चा (नाम 2)', 'iPhone', 'घर')).toBe('iPhone-चे घर');
		expect(story('(प्राणी)ला', 'zebra')).toBe('zebra-ला');
	});

	it('handles doubled endings, particles, endings written apart and nuktas', () => {
		expect(story('(ठिकाण)त गेलो.', 'शाळेत')).toBe('शाळेत गेलो.');
		expect(story('(प्राणी)ला', 'वाघाला')).toBe('वाघाला');
		expect(story('(खाद्यपदार्थ)ला', 'भात')).toBe('भाताला');
		expect(story('(प्राणी)ही आला.', 'वाघ')).toBe('वाघही आला.');
		expect(story('(प्राणी)लाही', 'वाघ')).toBe('वाघालाही');
		expect(story('(प्राणी) ला', 'वाघ')).toBe('वाघाला');
		expect(story('(ठिकाण)ात', 'शाळा')).toBe('शाळेत');
		expect(story('(प्राणी)ला', 'घोड़ा')).toBe('घोड्याला');
		expect(story('(नाम)त', 'केळं')).toBe('केळ्यात');
	});

	it('uses plural endings for plural blanks and honorifics', () => {
		expect(story('(प्राणी अनेकवचन)ला खाऊ दिला.', 'घोडे')).toBe('घोड्यांना खाऊ दिला.');
		expect(story('(प्राणी अनेकवचन)ने', 'मांजरी')).toBe('मांजरींनी');
		expect(story('(फळ अनेकवचन)चा ढीग', 'आंबे')).toBe('आंब्यांचा ढीग');
		expect(story('(ठिकाण अनेकवचन)त', 'शाळा')).toBe('शाळांत');
		expect(story('(नातेवाईक)ला', 'बाबा')).toBe('बाबांना');
		expect(story('(नातेवाईक)ने', 'आजोबा')).toBe('आजोबांनी');
		expect(story('(खाद्यपदार्थ)ला', 'पोहे')).toBe('पोह्यांना');
	});

	it('makes possessives and adjectives agree with a noun blank', () => {
		expect(story('माझा (प्राणी) कुठे आहे?', 'मांजर')).toBe('माझी मांजर कुठे आहे?');
		expect(story('राजाचा (प्राणी)', 'मांजर')).toBe('राजाची मांजर');
		expect(story('राजाचा (नाम)', 'घर')).toBe('राजाचे घर');
		expect(story('राजाचा (नाम)त', 'घर')).toBe('राजाच्या घरात');
		expect(story('(प्राणी)चा (नाम)त', 'वाघ', 'घर')).toBe('वाघाच्या घरात');
		expect(story('(प्राणी)चा (नाम)', 'वाघ', 'छत्री')).toBe('वाघाची छत्री');
		expect(story('(प्राणी)चे (नाम अनेकवचन)', 'वाघ', 'घरे')).toBe('वाघाची घरे');
		expect(story('(प्राणी)चा (विशेषण) (नाम)त', 'वाघ', 'नवा', 'छत्री')).toBe('वाघाच्या नव्या छत्रीत');
		expect(story('हा (प्राणी)', 'मांजर')).toBe('ही मांजर');
		expect(story('हा (नाम)', 'घर')).toBe('हे घर');
		expect(story('माझा (खाद्यपदार्थ)', 'पोहे')).toBe('माझे पोहे');
		expect(story('माझा (नातेवाईक)', 'बाबा')).toBe('माझे बाबा');
		expect(story('माझा (प्राणी)', 'zebra')).toBe('माझा zebra');
		expect(story('एक मोठा (प्राणी)', 'मांजर')).toBe('एक मोठी मांजर');
		expect(story('तो मोठा. (प्राणी) आला', 'मांजर')).toBe('तो मोठा. मांजर आला');
	});

	it('gives adjective blanks the form of their noun', () => {
		expect(story('एक (विशेषण) (नाम)', 'मोठा', 'घर')).toBe('एक मोठे घर');
		expect(story('(विशेषण) (प्राणी)ला', 'मोठा', 'घोडा')).toBe('मोठ्या घोड्याला');
		expect(story('(रंग) (प्राणी अनेकवचन)', 'काळा', 'मांजरी')).toBe('काळ्या मांजरी');
		expect(story('(विशेषण) मांजर', 'मोठा')).toBe('मोठी मांजर');
		expect(story('(विशेषण) घरात', 'मोठा')).toBe('मोठ्या घरात');
		expect(story('(विशेषण) (नाम)', 'सुंदर', 'घर')).toBe('सुंदर घर');
		expect(story('(प्राणी) खूप (विशेषण) आहे.', 'मांजर', 'मोठा')).toBe('मांजर खूप मोठी आहे.');
		expect(story('(मुलीचे नाव) खूप (भावना) आहे.', 'सई', 'घाबरलेला')).toBe('सई खूप घाबरलेली आहे.');
		expect(story('(नातेवाईक) खूप (भावना) आहे.', 'बाबा', 'दमलेला')).toBe('बाबा खूप दमलेले आहेत.');
		expect(story('घर खूप (विशेषण) आहे.', 'मोठा')).toBe('घर खूप मोठे आहे.');
		expect(story('ती (भावना) होती.', 'घाबरलेला')).toBe('ती घाबरलेली होती.');
		expect(story('सगळे (भावना) होते.', 'घाबरलेला')).toBe('सगळे घाबरलेले होते.');
		expect(story('(प्राणी)चा शेपटी', 'वाघ')).toBe('वाघाची शेपटी');
		expect(story('(प्राणी)चा घरात', 'वाघ')).toBe('वाघाच्या घरात');
		expect(story('(प्राणी)चा कुत्रा', 'वाघ')).toBe('वाघाचा कुत्रा');
	});

	it('builds verb forms from the -णे answer', () => {
		expect(story('त्याला (क्रियापद) आवडते.', 'नाचणे')).toBe('त्याला नाचणे आवडते.');
		expect(story('ती (क्रियापद)ायला लागली.', 'नाचणे')).toBe('ती नाचायला लागली.');
		expect(story('ती (क्रियापद)ायला लागली.', 'खाणे')).toBe('ती खायला लागली.');
		expect(story('तो (क्रियापद)त आला.', 'धावणे')).toBe('तो धावत आला.');
		expect(story('ती (क्रियापद)ून दमली.', 'पोहणे')).toBe('ती पोहून दमली.');
		expect(story('(क्रियापद)साठी', 'नाचणे')).toBe('नाचण्यासाठी');
		expect(story('(क्रियापद)ची हौस', 'नाचणे')).toBe('नाचण्याची हौस');
		expect(story('(क्रियापद)णारा राजा', 'येणे')).toBe('येणारा राजा');
		expect(story('ती (क्रियापद)ायला लागली.', 'dance')).toBe('ती dance करायला लागली.');
		expect(story('ती (क्रियापद)ायला लागली.', 'लाथ मारणे')).toBe('ती लाथ मारायला लागली.');
	});

	it('tells a whole story', () => {
		const text =
			'गणेशोत्सवात (मुलाचे नाव 1) माझा (प्राणी 1) घेऊन आला. तो (प्राणी 1)ला घेऊन (ठिकाण)त गेला आणि (क्रियापद)ायला लागला. ' +
			'आजी म्हणाली, "(उद्गार)" आणि तिने (प्राणी 1)ला (खाद्यपदार्थ)चे (संख्या) तुकडे दिले. (मुलाचे नाव 1) खूप (भावना) होता.';
		expect(story(text, 'ओंकार', 'मांजर', 'शाळा', 'नाचणे', 'अरे बापरे!', 'मोदक', '7', 'घाबरलेला')).toBe(
			'गणेशोत्सवात ओंकार माझी मांजर घेऊन आला. तो मांजरीला घेऊन शाळेत गेला आणि नाचायला लागला. आजी म्हणाली, "अरे बापरे!" आणि तिने मांजरीला मोदकाचे 7 तुकडे दिले. ओंकार खूप घाबरलेला होता.',
		);
	});

	it('keeps unanswered blanks readable and previews clean', () => {
		expect(story('(प्राणी)ला (नाम) दिले.')).toBe('प्राणीला नाम दिले.');
		expect(previewSegments(mrLib('एका (विशेषण) दिवशी (प्राणी)ला'))).toEqual(['एका ', null, ' दिवशी ', null, 'ला']);
	});
});
