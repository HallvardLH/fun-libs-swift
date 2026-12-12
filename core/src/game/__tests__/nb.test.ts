import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { definiteOf, genderOf, neuterOf, pluralOf, weakOf } from '../nb/inflect';
import { bare, CATEGORIES, MASS } from '../nb/words';

const nbLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'nb' });
const fills = (key: string) => CATEGORIES[key].words.map(bare);

describe('Norwegian nouns', () => {
	it.each([
		['hund', 'hunder'],
		['eple', 'epler'],
		['hus', 'hus'],
		['sykkel', 'sykler'],
		['lærer', 'lærere'],
		['gås', 'gjess'],
		['sjokoladekake', 'sjokoladekaker'],
		['dovendyr', 'dovendyr'],
		['helikopter', 'helikoptre'],
		['papegøye', 'papegøyer'],
		['vindu', 'vinduer'],
		['bonde', 'bønder'],
		['kamel', 'kameler'],
		['mygg', 'mygg'],
		['tang', 'tenger'],
		['gulrot', 'gulrøtter'],
		['jordbær', 'jordbær'],
		['målebånd', 'målebånd'],
		['marsvin', 'marsvin'],
		['øyenbryn', 'øyenbryn'],
		['brannmann', 'brannmenn'],
		['museum', 'museer'],
		['tre', 'trær'],
		['hulder', 'huldrer'],
	])('%s → %s', (word, plural) => expect(pluralOf(word)).toBe(plural));

	it.each([
		['hund', 'hunden'],
		['kake', 'kaka'],
		['eple', 'eplet'],
		['sykkel', 'sykkelen'],
		['bok', 'boka'],
		['kne', 'kneet'],
		['te', 'teen'],
		['skje', 'skjea'],
		['museum', 'museet'],
		['marsvin', 'marsvinet'],
	])('%s → %s', (word, definite) => expect(definiteOf(word)).toBe(definite));

	it('knows genders, also of compounds', () => {
		expect(genderOf('eple')).toBe('n');
		expect(genderOf('hund')).toBe('m');
		expect(genderOf('fotballsko')).toBe('m');
		expect(genderOf('Rosa enhjørning')).toBe('m');
		expect(genderOf('xyzzy')).toBeNull();
		expect(genderOf('ring')).toBe('m');
		expect(genderOf('parkering')).not.toBe('n');
	});
});

describe('Norwegian adjectives', () => {
	it.each([
		['stor', 'stort'],
		['grønn', 'grønt'],
		['viktig', 'viktig'],
		['norsk', 'norsk'],
		['frisk', 'friskt'],
		['ny', 'nytt'],
		['blå', 'blått'],
		['god', 'godt'],
		['glad', 'glad'],
		['liten', 'lite'],
		['gammel', 'gammelt'],
		['moderne', 'moderne'],
		['rosa', 'rosa'],
		['søt', 'søtt'],
		['svart', 'svart'],
		['forelsket', 'forelsket'],
		['flau', 'flaut'],
		['grei', 'greit'],
		['høy', 'høyt'],
		['turkis', 'turkis'],
	])('et %s → et %s', (word, neuter) => expect(neuterOf(word)).toBe(neuter));

	it.each([
		['stor', 'store'],
		['gammel', 'gamle'],
		['sulten', 'sultne'],
		['vakker', 'vakre'],
		['dum', 'dumme'],
		['blå', 'blå'],
		['ny', 'nye'],
		['grønn', 'grønne'],
		['liten', 'lille'],
	])('den %s → den %s', (word, weak) => expect(weakOf(word)).toBe(weak));

	it('uses "små" for more than one', () => expect(weakOf('liten', true)).toBe('små'));
});

describe('Norwegian blanks', () => {
	it('explains the word types the editor and the AI use', () => {
		for (const label of ['Adjektiv', 'Substantiv', 'Substantiv i flertall', 'Verb', 'Verb i fortid', 'Adverb', 'Navn', 'Sted', 'Dyr', 'Mat', 'Drikke', 'Følelse', 'Yrke', 'Lyd', 'Klesplagg', 'Vær', 'Tall', 'Superhelt', 'Historisk person', 'Instrument', 'Materiale']) {
			expect(getPromptDescription(label, 'nb')).not.toBe('');
		}
	});

	it('reads labels the way people write them', () => {
		expect(getPromptDescription('Navn 1', 'nb')).toBe(CATEGORIES.navn.hint);
		expect(getPromptDescription('Jentenavn', 'nb')).toBe(CATEGORIES.jentenavn.hint);
		expect(getPromptDescription('Ditt favorittdyr', 'nb')).toBe(CATEGORIES.dyr.hint);
		expect(getPromptDescription('Et rart dyr', 'nb')).toBe(CATEGORIES.dyr.hint);
		expect(getPromptDescription('Verb som slutter på -er', 'nb')).toBe(CATEGORIES['verb i presens'].hint);
		expect(getPromptDescription('Animal', 'nb')).toBe(CATEGORIES.dyr.hint);
		expect(getPromptDescription('Xyzzy', 'nb')).toBe('');
	});

	it('says which form a plural or definite blank wants', () => {
		expect(getPromptDescription('Dyr i flertall', 'nb')).toMatch(/I flertall, som elger, kuer og hester\./);
		expect(getPromptDescription('Substantiv i bestemt form', 'nb')).toMatch(/I bestemt form, som sokken/);
	});

	it('gives wand words in the asked form', () => {
		expect(fills('dyr')).toContain(getPromptFill('Dyr', 'nb'));
		expect(fills('dyr').map(pluralOf)).toContain(getPromptFill('Dyr i flertall', 'nb'));
		expect(fills('substantiv').map(definiteOf)).toContain(getPromptFill('Substantiv i bestemt form', 'nb'));
		expect(fills('verb i fortid')).toContain(getPromptFill('Verb i fortid', 'nb'));
		expect(fills('dyr')).toContain(getPromptFill('Animal', 'nb'));
		expect(getPromptFill('Xyzzy', 'nb')).toBe('');
	});

	it('keeps song titles with commas in one piece', () => {
		expect(fills('sang')).toContain('«Ja, vi elsker»');
		expect(fills('sang').every((w) => /^«[^«»]+»$/.test(w))).toBe(true);
	});

	it('leaves mass nouns out of plural wand words', () => {
		for (let i = 0; i < 200; i++) expect(MASS.has(getPromptFill('Mat i flertall', 'nb'))).toBe(false);
		expect(getPromptDescription('Mat i flertall', 'nb')).not.toMatch(/brunoster|lapskauser/);
	});

	it('keeps English stories on the English rules', () => {
		expect(getPromptDescription('Adjective')).toBe('A word that describes something.');
		expect(getPromptDescription('Adjektiv')).not.toBe(CATEGORIES.adjektiv.hint);
	});
});

describe('Norwegian finished stories', () => {
	it('fixes the article before a noun it knows', () => {
		expect(storyText(nbLib('Jeg spiste en (Substantiv).'), ['eple'])).toBe('Jeg spiste et eple.');
		expect(storyText(nbLib('Et (Dyr) kom inn.'), ['hund'])).toBe('En hund kom inn.');
		expect(storyText(nbLib('Det var ei (Dyr).'), ['ku'])).toBe('Det var ei ku.');
		expect(storyText(nbLib('Han fant en (Substantiv).'), ['xyzzy'])).toBe('Han fant en xyzzy.');
	});

	it('makes adjective blanks before a noun blank follow the noun', () => {
		expect(storyText(nbLib('Se, en (Adjektiv) (Dyr)!'), ['grønn', 'ekorn'])).toBe('Se, et grønt ekorn!');
		expect(storyText(nbLib('Et (Adjektiv) (Adjektiv) (Dyr)'), ['stor', 'rar', 'elg'])).toBe('En stor rar elg');
	});

	it('inflects adjectives after the word before them', () => {
		expect(storyText(nbLib('Et (Adjektiv) hus.'), ['stor'])).toBe('Et stort hus.');
		expect(storyText(nbLib('Et (Adjektiv) og (Adjektiv) hus.'), ['stor', 'rar'])).toBe('Et stort og rart hus.');
		expect(storyText(nbLib('den (Adjektiv) katten'), ['gammel'])).toBe('den gamle katten');
		expect(storyText(nbLib('de (Adjektiv) hundene'), ['liten'])).toBe('de små hundene');
		expect(storyText(nbLib('min (Adjektiv) bror'), ['liten'])).toBe('min lille bror');
		expect(storyText(nbLib('en (Adjektiv) bil'), ['stor'])).toBe('en stor bil');
	});

	it('inflects predicative adjectives after their subject', () => {
		expect(storyText(nbLib('Mitt (Substantiv) var (Adjektiv).'), ['hus', 'stor'])).toBe('Mitt hus var stort.');
		expect(storyText(nbLib('Min (Substantiv) var veldig (Adjektiv).'), ['bil', 'stor'])).toBe('Min bil var veldig stor.');
		expect(storyText(nbLib('Alle (Substantiv i flertall) var (Adjektiv).'), ['hus', 'stor'])).toBe('Alle hus var store.');
		expect(storyText(nbLib('Et hus var (Adjektiv).'), ['stor'])).toBe('Et hus var stort.');
		expect(storyText(nbLib('Han var (Adjektiv).'), ['stor'])).toBe('Han var stor.');
	});

	it("lets the player's own article win", () => {
		expect(storyText(nbLib('Jeg så en (Substantiv) i dag.'), ['et eple'])).toBe('Jeg så et eple i dag.');
		expect(storyText(nbLib('Jeg så en (Adjektiv) (Substantiv).'), ['stor', 'et eple'])).toBe('Jeg så et stort eple.');
	});

	it('inflects adjectives from the words around them', () => {
		const one = (text: string, answers: string[]) => storyText(nbLib(text), answers);
		expect(one('Det var (Adjektiv).', ['stor'])).toBe('Det var stort.');
		expect(one('Noe (Adjektiv) skjedde.', ['rar'])).toBe('Noe rart skjedde.');
		expect(one('Ballongene var (Farge).', ['gul'])).toBe('Ballongene var gule.');
		expect(one('Vi ble (Følelse).', ['glad'])).toBe('Vi ble glade.');
		expect(one('Han så at håret fortsatt var (Adjektiv).', ['liten'])).toBe('Han så at håret fortsatt var lite.');
		expect(one('Det var den mest (Adjektiv) dagen.', ['sulten'])).toBe('Det var den mest sultne dagen.');
		expect(one('Planetens mest (Adjektiv) dyr.', ['rar'])).toBe('Planetens mest rare dyr.');
		expect(one('Han var kledd i (Farge).', ['rød'])).toBe('Han var kledd i rødt.');
		expect(one('Han hadde (Farge) hår og (Farge 2) papir.', ['rød', 'gul'])).toBe('Han hadde rødt hår og gult papir.');
		expect(one('Et veldig (Adjektiv) hus.', ['stor'])).toBe('Et veldig stort hus.');
		expect(one('Se, (Adjektiv) (Dyr i flertall)!', ['stor', 'elger'])).toBe('Se, store elger!');
		expect(one('Min (Følelse) mann.', ['flau'])).toBe('Min flaue mann.');
		expect(one('Et (Adjektiv) og (Adjektiv 2) (Dyr).', ['stor', 'grønn', 'ekorn'])).toBe('Et stort og grønt ekorn.');
		expect(one('Han var (Adjektiv).', ['stor'])).toBe('Han var stor.');
	});

	it('fixes punctuation and capitals around answers', () => {
		const one = (text: string, answers: string[]) => storyText(nbLib(text), answers);
		expect(one('Han ropte «(Utropsord)». Så gikk han.', ['Hurra!'])).toBe('Han ropte «Hurra!» Så gikk han.');
		expect(one('«(Utropsord)», sa hun.', ['Oi!'])).toBe('«Oi!» sa hun.');
		expect(one('«(Utropsord)» sa hun.', ['Huff'])).toBe('«Huff», sa hun.');
		expect(one('Hun ropte «(Utropsord)», men ingen hørte.', ['Hjelp!'])).toBe('Hun ropte «Hjelp!», men ingen hørte.');
		expect(one('Det var stille. (Tulleord) er et ord. Den 17. (Måned) kom.', ['tullball', 'mai'])).toBe('Det var stille. Tullball er et ord. Den 17. mai kom.');
		expect(one('Hun sang «(Sang)».', ['«Alle fugler»'])).toBe('Hun sang «Alle fugler».');
	});

	it('leaves unanswered blanks alone', () => {
		expect(storyText(nbLib('Et (Adjektiv) hus.'), [])).toBe('Et Adjektiv hus.');
	});

	it('does not apply English a/an rules', () => {
		expect(storyText(nbLib('Vi så a (Substantiv).'), ['eple'])).toBe('Vi så a eple.');
	});
});
