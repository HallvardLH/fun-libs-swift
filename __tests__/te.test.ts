import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, previewSegments, storyText, type ParsedLib } from '../lib';
import { pluralOf } from '../te';
import { attach, looksPlural } from '../te/inflect';
import { CATEGORIES } from '../te/words';

const teLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'te' });
const story = (text: string, ...answers: string[]) => storyText(teLib(text), answers).normalize('NFC');
const nfc = (s: string) => s.normalize('NFC');
const ZWNJ = '\u200C';

describe('Telugu blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'te')).toBe(category.hint);
			expect(getPromptFill(label, 'te')).not.toBe('');
			expect(category.hint).toMatch(/[.!]$/);
		}
	});

	it('knows the editor chips', () => {
		for (const label of ['విశేషణం', 'నామవాచకం', 'పేరు', 'క్రియ', 'ప్రదేశం', 'జంతువు', 'సంఖ్య']) expect(getPromptDescription(label, 'te')).not.toBe('');
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('జంతువు 1', 'te')).toBe(CATEGORIES.జంతువు.hint);
		expect(getPromptDescription('ఒక జంతువు', 'te')).toBe(CATEGORIES.జంతువు.hint);
		expect(getPromptDescription('నీకు ఇష్టమైన ఆహారం', 'te')).toBe(CATEGORIES.ఆహారం.hint);
		expect(getPromptDescription('వస్తువు', 'te')).toBe(CATEGORIES.నామవాచకం.hint);
		expect(getPromptDescription('అమ్మాయి', 'te')).toBe(CATEGORIES['అమ్మాయి పేరు'].hint);
		expect(getPromptDescription('ఉద్యోగం', 'te')).toBe(CATEGORIES.వృత్తి.hint);
		expect(getPromptDescription('Animal', 'te')).toBe(CATEGORIES.జంతువు.hint);
		expect(getPromptDescription('Noun 2', 'te')).toBe(CATEGORIES.నామవాచకం.hint);
		expect(getPromptDescription('Xyzzy', 'te')).toBe('');
	});

	it('understands plural labels', () => {
		expect(getPromptDescription('జంతువులు', 'te')).toBe('ఒక జంతువు, బహువచనంలో: ఏనుగులు, జిరాఫీలు, పాండాలు.');
		expect(getPromptDescription('పక్షులు', 'te')).toMatch(/^ఒక పక్షి, బహువచనంలో: చిలుకలు,/);
		expect(getPromptDescription('ప్రదేశాలు', 'te')).toMatch(/బహువచనంలో: బడులు, గ్రంథాలయాలు, మార్కెట్\u200Cలు\.$/);
		expect(getPromptDescription('జంతువు బహువచనం', 'te')).toBe(getPromptDescription('జంతువులు', 'te'));
		expect(getPromptDescription('Animals', 'te')).toBe(getPromptDescription('జంతువులు', 'te'));
		expect(getPromptFill('పండ్లు', 'te')).toMatch(/(లు|ళ్ళు)$/);
		expect(getPromptFill('వృత్తులు', 'te')).toMatch(/(లు|ళ్ళు)$/);
	});

	it('gives every noun wand word a plural that reads as one', () => {
		const shortLoans = new Set(['టీ', 'టై', 'జూ', 'ఫ్లూ', 'ఖో ఖో']);
		for (const category of Object.values(CATEGORIES)) {
			if (category.kind !== 'noun' && category.kind !== 'human') continue;
			for (const word of category.words) if (!shortLoans.has(word)) expect([word, looksPlural(pluralOf(word))]).toEqual([word, true]);
		}
	});
});

describe('Telugu word forms', () => {
	it.each([
		['పుస్తకం', 'పుస్తకాలు'],
		['గాలిపటం', 'గాలిపటాలు'],
		['పిల్లి', 'పిల్లులు'],
		['కోతి', 'కోతులు'],
		['కుక్క', 'కుక్కలు'],
		['ఆవు', 'ఆవులు'],
		['ఇల్లు', 'ఇళ్ళు'],
		['కాలు', 'కాళ్ళు'],
		['చెట్టు', 'చెట్లు'],
		['అరటిపండు', 'అరటిపండ్లు'],
		['తాబేలు', 'తాబేళ్ళు'],
		['కారు', 'కార్లు'],
		['రైలు', 'రైళ్ళు'],
		['బండి', 'బండ్లు'],
		['మొసలి', 'మొసళ్ళు'],
		['అమ్మాయి', 'అమ్మాయిలు'],
		['వైద్యుడు', 'వైద్యులు'],
		['కుర్రాడు', 'కుర్రాళ్ళు'],
		['బిర్యానీ', 'బిర్యానీలు'],
		['బర్గర్', `బర్గర్${ZWNJ}లు`],
		['బొమ్మ కారు', 'బొమ్మ కార్లు'],
		['పిల్లులు', 'పిల్లులు'],
		['Pizza', 'Pizzaలు'],
	])('%s → %s', (w, p) => expect(pluralOf(w)).toBe(p));

	it.each([
		['పిల్లులు', true],
		['పుస్తకాలు', true],
		['కుక్కలు', true],
		['చెట్లు', true],
		['కాళ్ళు', true],
		['పాలు', true],
		['కాలు', false],
		['తాబేలు', false],
		['కుందేలు', false],
		['ఇల్లు', false],
		['మోకాలు', false],
		['సైకిలు', false],
		['కర్నూలు', false],
		['రైలు', false],
		['మనవరాలు', false],
		['పావురాలు', true],
		['బత్తాయిలు', true],
		['శ్రీకృష్ణదేవరాయలు', true],
	])('%s looks plural: %s', (w, p) => expect(looksPlural(w)).toBe(p));

	it('leaves text without an ending alone', () => {
		expect(attach('పిల్లి', ' పరిగెత్తింది.')).toBeNull();
		expect(attach('పిల్లి', 'నిద్ర')).toBeNull();
		expect(attach('పిల్లి', '')).toBeNull();
	});
});

describe('Telugu stories', () => {
	it('fits the accusative and dative to -ం nouns', () => {
		expect(story('(నామవాచకం)ని చూశాడు.', 'పుస్తకం')).toBe(nfc('పుస్తకాన్ని చూశాడు.'));
		expect(story('(నామవాచకం)కి రంగు వేశాడు.', 'పుస్తకం')).toBe(nfc('పుస్తకానికి రంగు వేశాడు.'));
		expect(story('(నామవాచకం)లో దాచాడు.', 'పుస్తకం')).toBe(nfc('పుస్తకంలో దాచాడు.'));
		expect(story('(నామవాచకం)తో ఆడింది.', 'గాలిపటం')).toBe(nfc('గాలిపటంతో ఆడింది.'));
		expect(story('(నామవాచకం)లు కొన్నాడు.', 'పుస్తకం')).toBe(nfc('పుస్తకాలు కొన్నాడు.'));
		expect(story('(నామవాచకం)ని చూశాడు.', 'పుస్తకము')).toBe(nfc('పుస్తకాన్ని చూశాడు.'));
	});

	it('fits masculine -డు nouns and names', () => {
		expect(story('(అబ్బాయి పేరు)ని పిలిచింది.', 'రాముడు')).toBe(nfc('రాముడిని పిలిచింది.'));
		expect(story('(అబ్బాయి పేరు)కి ఆకలి వేసింది.', 'రాముడు')).toBe(nfc('రాముడికి ఆకలి వేసింది.'));
		expect(story('(అబ్బాయి పేరు)తో వెళ్ళింది.', 'రాముడు')).toBe(nfc('రాముడితో వెళ్ళింది.'));
		expect(story('(అబ్బాయి పేరు) కోసం వెతికింది.', 'రాముడు')).toBe(nfc('రాముడి కోసం వెతికింది.'));
		expect(story('(అబ్బాయి పేరు)యొక్క సైకిలు', 'రాముడు')).toBe(nfc('రాముడి యొక్క సైకిలు'));
		expect(story('(అబ్బాయి పేరు) యొక్క సైకిలు', 'రాముడు')).toBe(nfc('రాముడి యొక్క సైకిలు'));
		expect(story('(అబ్బాయి పేరు)ది ఈ సైకిలు.', 'రాముడు')).toBe(nfc('రాముడిది ఈ సైకిలు.'));
		expect(story('(పేరు)కి నవ్వు వచ్చింది.', 'చిట్టి')).toBe(nfc('చిట్టికి నవ్వు వచ్చింది.'));
		expect(story('(పేరు)ని చూసింది.', 'సీత')).toBe(nfc('సీతను చూసింది.'));
		expect(story('(పేరు)కి చెప్పింది.', 'రాము')).toBe(nfc('రాముకు చెప్పింది.'));
		expect(story('(పేరు)కి చెప్పింది.', 'అర్జున్')).toBe(nfc(`అర్జున్${ZWNJ}కు చెప్పింది.`));
		expect(story('(బంధువు)కి చెప్పింది.', 'తమ్ముడు')).toBe(nfc('తమ్ముడికి చెప్పింది.'));
		expect(story('(బంధువు)లు వచ్చారు.', 'తమ్ముడు')).toBe(nfc('తమ్ముళ్ళు వచ్చారు.'));
		expect(story('(బంధువు)ని పిలిచింది.', 'మనవరాలు')).toBe(nfc('మనవరాలిని పిలిచింది.'));
		expect(story('(వృత్తి)గా పని చేసింది.', 'డాక్టర్')).toBe(nfc(`డాక్టర్${ZWNJ}గా పని చేసింది.`));
		expect(story('(చారిత్రక వ్యక్తి)కి నమస్కారం.', 'పొట్టి శ్రీరాములు')).toBe(nfc('పొట్టి శ్రీరాములకు నమస్కారం.'));
	});

	it('does not take a short -ాడు word for a man', () => {
		expect(story('(నామవాచకం)ని లాగింది.', 'తాడు')).toBe(nfc('తాడును లాగింది.'));
		expect(story('(నామవాచకం)లు', 'తాడు')).toBe(nfc('తాళ్ళు'));
		expect(story('(బంధువు)ని పిలిచింది.', 'కుర్రాడు')).toBe(nfc('కుర్రాడిని పిలిచింది.'));
	});

	it('treats plural-only words as plurals', () => {
		expect(story('(పానీయం)ని తాగింది.', 'పాలు')).toBe(nfc('పాలను తాగింది.'));
		expect(story('(పానీయం)లో పడింది.', 'కొబ్బరి నీళ్ళు')).toBe(nfc('కొబ్బరి నీళ్ళలో పడింది.'));
		expect(story('(పక్షి)లు ఎగిరాయి.', 'పావురం')).toBe(nfc('పావురాలు ఎగిరాయి.'));
	});

	it('picks ని/కి after i-stems and ను/కు after the others', () => {
		expect(story('(జంతువు)ని చూసింది.', 'పిల్లి')).toBe(nfc('పిల్లిని చూసింది.'));
		expect(story('(జంతువు)కి పాలు పోసింది.', 'పిల్లి')).toBe(nfc('పిల్లికి పాలు పోసింది.'));
		expect(story('(జంతువు)కి గడ్డి పెట్టింది.', 'ఆవు')).toBe(nfc('ఆవుకు గడ్డి పెట్టింది.'));
		expect(story('(జంతువు)ని చూసింది.', 'ఆవు')).toBe(nfc('ఆవును చూసింది.'));
		expect(story('(జంతువు)ను చూసింది.', 'పిల్లి')).toBe(nfc('పిల్లిని చూసింది.'));
		expect(story('(జంతువు)కు చెప్పింది.', 'బిర్యానీ')).toBe(nfc('బిర్యానీకి చెప్పింది.'));
		expect(story('(జంతువు)ని చూసింది.', 'కుక్క')).toBe(nfc('కుక్కను చూసింది.'));
		expect(story('(జంతువు)తో ఆడింది.', 'కుక్క')).toBe(nfc('కుక్కతో ఆడింది.'));
	});

	it('uses the irregular obliques', () => {
		expect(story('(ప్రదేశం)కి వెళ్ళింది.', 'ఇల్లు')).toBe(nfc('ఇంటికి వెళ్ళింది.'));
		expect(story('(ప్రదేశం)లో ఉంది.', 'ఇల్లు')).toBe(nfc('ఇంట్లో ఉంది.'));
		expect(story('(ప్రదేశం)ని చూసింది.', 'ఇల్లు')).toBe(nfc('ఇంటిని చూసింది.'));
		expect(story('(ప్రదేశం)లో ఉంది.', 'అమ్మమ్మ ఇల్లు')).toBe(nfc('అమ్మమ్మ ఇంట్లో ఉంది.'));
		expect(story('(ప్రదేశం) నుండి వచ్చింది.', 'ఇల్లు')).toBe(nfc('ఇంటి నుండి వచ్చింది.'));
		expect(story('(ప్రదేశం)కి వెళ్ళింది.', 'ఊరు')).toBe(nfc('ఊరికి వెళ్ళింది.'));
		expect(story('(ప్రదేశం)లో ఉంది.', 'ఊరు')).toBe(nfc('ఊళ్ళో ఉంది.'));
		expect(story('(శరీర భాగం)ని కదిలించింది.', 'కాలు')).toBe(nfc('కాలిని కదిలించింది.'));
		expect(story('(నామవాచకం)ని ఎక్కింది.', 'చెట్టు')).toBe(nfc('చెట్టుని ఎక్కింది.'));
		expect(story('(నామవాచకం)కి కట్టింది.', 'చెట్టు')).toBe(nfc('చెట్టుకి కట్టింది.'));
		expect(story('(ప్రదేశం)లోకి దూరింది.', 'ఇల్లు')).toBe(nfc('ఇంట్లోకి దూరింది.'));
		expect(story('(ప్రదేశం)లోపల దాక్కుంది.', 'ఇల్లు')).toBe(nfc('ఇంటిలోపల దాక్కుంది.'));
	});

	it('fits places and cities', () => {
		expect(story('(నగరం)లో ఉంటుంది.', 'హైదరాబాద్')).toBe(nfc(`హైదరాబాద్${ZWNJ}లో ఉంటుంది.`));
		expect(story('(నగరం)కి వెళ్ళింది.', 'విశాఖపట్నం')).toBe(nfc('విశాఖపట్నానికి వెళ్ళింది.'));
		expect(story('(నగరం)కి వెళ్ళింది.', 'విజయవాడ')).toBe(nfc('విజయవాడకు వెళ్ళింది.'));
		expect(story('(నగరం)కి వెళ్ళింది.', 'తిరుపతి')).toBe(nfc('తిరుపతికి వెళ్ళింది.'));
		expect(story('(నగరం)కి వెళ్ళింది.', 'చెన్నై')).toBe(nfc('చెన్నైకి వెళ్ళింది.'));
		expect(story('(ప్రదేశం)కి వెళ్ళింది.', 'బడి')).toBe(nfc('బడికి వెళ్ళింది.'));
		expect(story('(ప్రదేశం)లో ఆడింది.', 'బీచ్')).toBe(nfc(`బీచ్${ZWNJ}లో ఆడింది.`));
		expect(story('(ప్రదేశం) నుంచి వచ్చింది.', 'పొలం')).toBe(nfc('పొలం నుంచి వచ్చింది.'));
	});

	it('makes plurals and plural cases', () => {
		expect(story('(జంతువు)లు వచ్చాయి.', 'పిల్లి')).toBe(nfc('పిల్లులు వచ్చాయి.'));
		expect(story('(జంతువు)లు వచ్చాయి.', 'కుక్క')).toBe(nfc('కుక్కలు వచ్చాయి.'));
		expect(story('(జంతువు)లు వచ్చాయి.', 'పిల్లులు')).toBe(nfc('పిల్లులు వచ్చాయి.'));
		expect(story('(జంతువు)లతో ఆడింది.', 'పిల్లి')).toBe(nfc('పిల్లులతో ఆడింది.'));
		expect(story('(జంతువు)లను చూసింది.', 'కుక్క')).toBe(nfc('కుక్కలను చూసింది.'));
		expect(story('(జంతువు)లకి తిండి పెట్టింది.', 'ఆవు')).toBe(nfc('ఆవులకు తిండి పెట్టింది.'));
		expect(story('(నామవాచకం)లలో దాచింది.', 'పుస్తకం')).toBe(nfc('పుస్తకాలలో దాచింది.'));
		expect(story('(నామవాచకం)ల్లో దాచింది.', 'ఇల్లు')).toBe(nfc('ఇళ్ళలో దాచింది.'));
		expect(story('(జంతువు)ల తోకలు', 'పిల్లి')).toBe(nfc('పిల్లుల తోకలు'));
		expect(story('(సంఖ్య) (జంతువు)లు', '7', 'పిల్లి')).toBe(nfc('7 పిల్లులు'));
		expect(story('(జంతువు)ని చూసింది.', 'పిల్లులు')).toBe(nfc('పిల్లులను చూసింది.'));
		expect(story('(జంతువులు)ని చూసింది.', 'కుక్కలు')).toBe(nfc('కుక్కలను చూసింది.'));
		expect(story('(జంతువులు)ని చూసింది.', 'పిల్లి')).toBe(nfc('పిల్లిని చూసింది.'));
	});

	it('glues endings to the -డం verbal noun', () => {
		expect(story('(క్రియ) మొదలుపెట్టింది.', 'ఎగరడం')).toBe(nfc('ఎగరడం మొదలుపెట్టింది.'));
		expect(story('(క్రియ)కి వెళ్ళింది.', 'ఈత కొట్టడం')).toBe(nfc('ఈత కొట్టడానికి వెళ్ళింది.'));
		expect(story('(క్రియ)లో దిట్ట.', 'ఎగరడం')).toBe(nfc('ఎగరడంలో దిట్ట.'));
		expect(story('(క్రియ)ని చూసింది.', 'డాన్స్ చేయడం')).toBe(nfc('డాన్స్ చేయడాన్ని చూసింది.'));
	});

	it('keeps Latin, digits, titles and adjectives as typed', () => {
		expect(story('(నామవాచకం)ని తిన్నాడు.', 'Pizza')).toBe(nfc('Pizzaని తిన్నాడు.'));
		expect(story('(సంఖ్య)కి లెక్కపెట్టింది.', '7')).toBe(nfc('7కి లెక్కపెట్టింది.'));
		expect(story('(సినిమా)లో చూసింది.', '“ఈగ”')).toBe(nfc('“ఈగ”లో చూసింది.'));
		expect(story('ఒక (విశేషణం) (జంతువు)', 'పెద్ద', 'పిల్లి')).toBe(nfc('ఒక పెద్ద పిల్లి'));
		expect(story('(భావం)గా చూసింది.', 'సంతోషం')).toBe(nfc('సంతోషంగా చూసింది.'));
		expect(story('(జంతువు) వచ్చింది.', 'పిల్లి')).toBe(nfc('పిల్లి వచ్చింది.'));
		expect(story('(జంతువు) కూడా వచ్చింది.', 'రాముడు')).toBe(nfc('రాముడు కూడా వచ్చింది.'));
		expect(story('(జంతువు) మరియు (జంతువు 2)', 'పిల్లి', 'ఆవు')).toBe(nfc('పిల్లి మరియు ఆవు'));
		expect(story('(జంతువు)నిద్రపోయింది.', 'పిల్లి')).toBe(nfc('పిల్లినిద్రపోయింది.'));
	});

	it('shows labels for unanswered blanks and clean previews', () => {
		expect(story('(జంతువు)ని చూసింది.')).toBe(nfc('జంతువుని చూసింది.'));
		expect(previewSegments(teLib('ఒక రోజు (జంతువు)ని చూసింది.'))).toEqual(['ఒక రోజు ', null, 'ని చూసింది.']);
	});

	it('reads a whole story', () => {
		const text =
			'సంక్రాంతి రోజు (అమ్మాయి పేరు 1) (ప్రదేశం)కి వెళ్ళింది. అక్కడ ఒక (విశేషణం) (జంతువు) గాలిపటం ఎగరేస్తోంది. ' +
			'(అమ్మాయి పేరు 1)కి నవ్వు వచ్చింది. ఆమె (జంతువు 2)లతో కలిసి (క్రియ)కి వెళ్ళింది.';
		expect(story(text, 'సిరి', 'ఇల్లు', 'బుజ్జి', 'కోతి', 'పిల్లి', 'ఈత కొట్టడం')).toBe(
			nfc('సంక్రాంతి రోజు సిరి ఇంటికి వెళ్ళింది. అక్కడ ఒక బుజ్జి కోతి గాలిపటం ఎగరేస్తోంది. సిరికి నవ్వు వచ్చింది. ఆమె పిల్లులతో కలిసి ఈత కొట్టడానికి వెళ్ళింది.'),
		);
	});
});

describe('Telugu పాటు after a time span', () => {
	it('takes the oblique plural', () => {
		expect(story('(సమయం) పాటు నిద్రపోయాడు.', 'మూడు గంటలు')).toBe(nfc('మూడు గంటల పాటు నిద్రపోయాడు.'));
	});
});
