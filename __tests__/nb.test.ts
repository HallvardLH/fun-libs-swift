import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { definiteOf, genderOf, neuterOf, pluralOf, weakOf } from '../nb/inflect';
import { bare, CATEGORIES } from '../nb/words';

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
	])('%s → %s', (word, plural) => expect(pluralOf(word)).toBe(plural));

	it.each([
		['hund', 'hunden'],
		['kake', 'kaka'],
		['eple', 'eplet'],
		['sykkel', 'sykkelen'],
		['bok', 'boka'],
	])('%s → %s', (word, definite) => expect(definiteOf(word)).toBe(definite));

	it('knows genders, also of compounds', () => {
		expect(genderOf('eple')).toBe('n');
		expect(genderOf('hund')).toBe('m');
		expect(genderOf('fotballsko')).toBe('m');
		expect(genderOf('Rosa enhjørning')).toBe('m');
		expect(genderOf('xyzzy')).toBeNull();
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
		expect(storyText(nbLib('Et (Adjektiv) og (Adjektiv) hus.'), ['stor', 'rar'])).toBe('Et stort og rar hus.');
		expect(storyText(nbLib('den (Adjektiv) katten'), ['gammel'])).toBe('den gamle katten');
		expect(storyText(nbLib('de (Adjektiv) hundene'), ['liten'])).toBe('de små hundene');
		expect(storyText(nbLib('min (Adjektiv) bror'), ['liten'])).toBe('min lille bror');
		expect(storyText(nbLib('en (Adjektiv) bil'), ['stor'])).toBe('en stor bil');
	});

	it('inflects predicative adjectives after their subject', () => {
		expect(storyText(nbLib('(Substantiv) var (Adjektiv).'), ['hus', 'stor'])).toBe('hus var stort.');
		expect(storyText(nbLib('(Substantiv) var veldig (Adjektiv).'), ['bil', 'stor'])).toBe('bil var veldig stor.');
		expect(storyText(nbLib('(Substantiv i flertall) var (Adjektiv).'), ['hus', 'stor'])).toBe('hus var store.');
		expect(storyText(nbLib('Et hus var (Adjektiv).'), ['stor'])).toBe('Et hus var stort.');
		expect(storyText(nbLib('Han var (Adjektiv).'), ['stor'])).toBe('Han var stor.');
	});

	it("lets the player's own article win", () => {
		expect(storyText(nbLib('Jeg så en (Substantiv) i dag.'), ['et eple'])).toBe('Jeg så et eple i dag.');
	});

	it('leaves unanswered blanks alone', () => {
		expect(storyText(nbLib('Et (Adjektiv) hus.'), [])).toBe('Et Adjektiv hus.');
	});

	it('does not apply English a/an rules', () => {
		expect(storyText(nbLib('Vi så a (Substantiv).'), ['eple'])).toBe('Vi så a eple.');
	});
});
