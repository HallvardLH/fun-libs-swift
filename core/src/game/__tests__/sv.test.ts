import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { genderOf, neuterOf, pluralOf, weakOf } from '../sv/inflect';
import { CATEGORIES, NOUNS } from '../sv/words';

const svLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'sv' });
const story = (text: string, ...answers: string[]) => storyText(svLib(text), answers);
const bare = (e: string) => e.split(':')[0];
const fills = (key: string) => CATEGORIES[key].words.map(bare);

describe('Swedish words', () => {
	it('has a gender and plural for every wand noun', () => {
		for (const entry of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : []))) expect(entry).toMatch(/^[^:]+:[et]:[^:]+$/);
		expect(Object.keys(NOUNS).length).toBeGreaterThan(300);
	});

	it.each([
		['stor', 'stort'],
		['röd', 'rött'],
		['ny', 'nytt'],
		['gammal', 'gammalt'],
		['liten', 'litet'],
		['vacker', 'vackert'],
		['hungrig', 'hungrigt'],
		['förvirrad', 'förvirrat'],
		['svart', 'svart'],
		['bra', 'bra'],
		['grön', 'grönt'],
		['trött', 'trött'],
		['mogen', 'moget'],
	])('ett %s → %s', (w, n) => expect(neuterOf(w)).toBe(n));

	it.each([
		['stor', 'stora'],
		['gammal', 'gamla'],
		['vacker', 'vackra'],
		['liten', 'lilla'],
		['bra', 'bra'],
		['blå', 'blå'],
		['enkel', 'enkla'],
		['öppen', 'öppna'],
	])('den %s → %s', (w, weak) => expect(weakOf(w)).toBe(weak));

	it('has the plural of liten as små', () => expect(weakOf('liten', true)).toBe('små'));

	it('knows genders and plurals', () => {
		expect(genderOf('hus')).toBe('t');
		expect(genderOf('hund')).toBe('e');
		expect(genderOf('chokladkaka')).toBe('e');
		expect(genderOf('xyzzy')).toBeNull();
		expect(pluralOf('hund')).toBe('hundar');
		expect(pluralOf('flicka')).toBe('flickor');
		expect(pluralOf('hus')).toBe('hus');
		expect(pluralOf('chokladkaka')).toBe('chokladkakor');
	});
});

describe('Swedish blanks', () => {
	it('explains the word types the editor and the AI use', () => {
		for (const label of ['Adjektiv', 'Substantiv', 'Substantiv i plural', 'Verb', 'Verb i preteritum', 'Verb i supinum', 'Adverb', 'Namn', 'Plats', 'Djur', 'Mat', 'Dryck', 'Känsla', 'Yrke', 'Ljud', 'Klädesplagg', 'Väder', 'Tal', 'Superhjälte', 'Historisk person', 'Instrument', 'Material']) {
			expect(getPromptDescription(label, 'sv')).not.toBe('');
			expect(getPromptFill(label, 'sv')).not.toBe('');
		}
	});

	it('reads labels the way people write them', () => {
		expect(getPromptDescription('Namn 1', 'sv')).toBe(CATEGORIES.namn.hint);
		expect(getPromptDescription('Flicknamn', 'sv')).toBe(CATEGORIES.flicknamn.hint);
		expect(getPromptDescription('Ditt favoritdjur', 'sv')).toBe(CATEGORIES.djur.hint);
		expect(getPromptDescription('Ett roligt djur', 'sv')).toBe(CATEGORIES.djur.hint);
		expect(getPromptDescription('Animal', 'sv')).toBe(CATEGORIES.djur.hint);
		expect(getPromptDescription('Xyzzy', 'sv')).toBe('');
	});

	it('says which form a plural blank wants and gives wand words in it', () => {
		expect(getPromptDescription('Djur i plural', 'sv')).toBe('Ett djur. I plural, som elefanter, kor och hästar.');
		const plurals = CATEGORIES.djur.words.map((w) => w.split(':')[2]);
		expect(plurals).toContain(getPromptFill('Djur i plural', 'sv'));
		expect(fills('djur')).toContain(getPromptFill('Djur', 'sv'));
		expect(fills('verb i preteritum')).toContain(getPromptFill('Verb i preteritum', 'sv'));
	});

	it('keeps the verb lists in step', () => {
		const lengths = ['verb', 'verb i presens', 'verb i preteritum', 'verb i supinum'].map((k) => CATEGORIES[k].words.length);
		expect(new Set(lengths).size).toBe(1);
	});
});

describe('Swedish finished stories', () => {
	it('fixes the article before a noun it knows', () => {
		expect(story('Jag åt en (Substantiv).', 'ägg')).toBe('Jag åt ett ägg.');
		expect(story('Ett (Djur) kom in.', 'hund')).toBe('En hund kom in.');
		expect(story('Jag såg den (Substantiv).', 'hus')).toBe('Jag såg det hus.');
		expect(story('Det är min (Substantiv).', 'bord')).toBe('Det är mitt bord.');
		expect(story('Jag åt en (Substantiv).', 'xyzzy')).toBe('Jag åt en xyzzy.');
		expect(story('Jag såg en (Substantiv) idag.', 'ett ägg')).toBe('Jag såg ett ägg idag.');
	});

	it('inflects adjectives', () => {
		expect(story('Se, en (Adjektiv) (Djur)!', 'grön', 'lejon')).toBe('Se, ett grönt lejon!');
		expect(story('Ett (Adjektiv) (Adjektiv) (Djur)', 'stor', 'konstig', 'hund')).toBe('En stor konstig hund');
		expect(story('Ett (Adjektiv) hus.', 'stor')).toBe('Ett stort hus.');
		expect(story('den (Adjektiv) katten', 'gammal')).toBe('den gamla katten');
		expect(story('de (Adjektiv) hundarna', 'liten')).toBe('de små hundarna');
		expect(story('min (Adjektiv) bror', 'liten')).toBe('min lilla bror');
		expect(story('en (Adjektiv) bil', 'stor')).toBe('en stor bil');
		expect(story('(Substantiv) var (Adjektiv).', 'hus', 'stor')).toBe('hus var stort.');
		expect(story('(Substantiv i plural) var (Adjektiv).', 'hus', 'stor')).toBe('hus var stora.');
		expect(story('Ett hus var (Adjektiv).', 'stor')).toBe('Ett hus var stort.');
		expect(story('Han var (Adjektiv).', 'stor')).toBe('Han var stor.');
	});

	it('leaves unanswered blanks alone and keeps English stories on the English rules', () => {
		expect(story('Ett (Adjektiv) hus.')).toBe('Ett Adjektiv hus.');
		expect(storyText({ ...parseTextToLib('Ett (Djur).'), language_code: 'en' }, ['hund'])).toBe('Ett hund.');
	});
});
