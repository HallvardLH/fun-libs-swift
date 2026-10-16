import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { genderOf, neuterOf, pluralOf, weakOf } from '../da/inflect';
import { CATEGORIES, NOUNS } from '../da/words';

const daLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'da' });
const story = (text: string, ...answers: string[]) => storyText(daLib(text), answers);

describe('Danish words', () => {
	it('has a gender and plural for every wand noun', () => {
		for (const entry of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : []))) expect(entry).toMatch(/^[^:]+:[et]:[^:]+$/);
		expect(Object.keys(NOUNS).length).toBeGreaterThan(300);
	});

	it.each([
		['stor', 'stort'],
		['rød', 'rødt'],
		['ny', 'nyt'],
		['gammel', 'gammelt'],
		['lille', 'lille'],
		['mærkelig', 'mærkeligt'],
		['dansk', 'dansk'],
		['sort', 'sort'],
		['glad', 'glad'],
		['bange', 'bange'],
		['sulten', 'sultent'],
	])('et %s → %s', (w, n) => expect(neuterOf(w)).toBe(n));

	it.each([
		['stor', 'store'],
		['gammel', 'gamle'],
		['sulten', 'sultne'],
		['lille', 'lille'],
		['blå', 'blå'],
		['bange', 'bange'],
	])('den %s → %s', (w, weak) => expect(weakOf(w)).toBe(weak));

	it('has the plural of lille as små', () => expect(weakOf('lille', true)).toBe('små'));

	it('knows genders and plurals', () => {
		expect(genderOf('hus')).toBe('t');
		expect(genderOf('hund')).toBe('e');
		expect(genderOf('chokoladekage')).toBe('e');
		expect(genderOf('xyzzy')).toBeNull();
		expect(pluralOf('hund')).toBe('hunde');
		expect(pluralOf('pige')).toBe('piger');
		expect(pluralOf('chokoladekage')).toBe('chokoladekager');
	});
});

describe('Danish blanks', () => {
	it('explains the word types the editor and the AI use', () => {
		for (const label of ['Tillægsord', 'Navneord', 'Navneord i flertal', 'Udsagnsord', 'Udsagnsord i datid', 'Udsagnsord i tillægsform', 'Biord', 'Navn', 'Sted', 'Dyr', 'Mad', 'Drikkevare', 'Følelse', 'Job', 'Lyd', 'Tøj', 'Vejr', 'Tal', 'Superhelt', 'Historisk person', 'Instrument', 'Materiale']) {
			expect(getPromptDescription(label, 'da')).not.toBe('');
			expect(getPromptFill(label, 'da')).not.toBe('');
		}
	});

	it('reads labels the way people write them, and says which form a plural blank wants', () => {
		expect(getPromptDescription('Navn 1', 'da')).toBe(CATEGORIES.navn.hint);
		expect(getPromptDescription('Pigenavn', 'da')).toBe(CATEGORIES.pigenavn.hint);
		expect(getPromptDescription('Dit yndlingsdyr', 'da')).toBe(CATEGORIES.dyr.hint);
		expect(getPromptDescription('Animal', 'da')).toBe(CATEGORIES.dyr.hint);
		expect(getPromptDescription('Xyzzy', 'da')).toBe('');
		expect(getPromptDescription('Dyr i flertal', 'da')).toBe('Et dyr. I flertal, som elefanter, køer og heste.');
		const plurals = CATEGORIES.dyr.words.map((w) => w.split(':')[2]);
		expect(plurals).toContain(getPromptFill('Dyr i flertal', 'da'));
	});

	it('keeps the verb lists in step', () => {
		const lengths = ['udsagnsord', 'udsagnsord i nutid', 'udsagnsord i datid', 'udsagnsord i tillægsform'].map((k) => CATEGORIES[k].words.length);
		expect(new Set(lengths).size).toBe(1);
	});
});

describe('Danish finished stories', () => {
	it('fixes the article before a noun it knows', () => {
		expect(story('Jeg spiste en (Navneord).', 'æg')).toBe('Jeg spiste et æg.');
		expect(story('Et (Dyr) kom ind.', 'hund')).toBe('En hund kom ind.');
		expect(story('Jeg så den (Navneord).', 'hus')).toBe('Jeg så det hus.');
		expect(story('Det er min (Navneord).', 'bord')).toBe('Det er mit bord.');
		expect(story('Jeg spiste en (Navneord).', 'xyzzy')).toBe('Jeg spiste en xyzzy.');
		expect(story('Jeg så en (Navneord) i dag.', 'et æg')).toBe('Jeg så et æg i dag.');
	});

	it('inflects adjectives', () => {
		expect(story('Se, en (Tillægsord) (Dyr)!', 'grøn', 'får')).toBe('Se, et grønt får!');
		expect(story('Et (Tillægsord) (Tillægsord) (Dyr)', 'stor', 'mærkelig', 'hund')).toBe('En stor mærkelig hund');
		expect(story('Et (Tillægsord) hus.', 'stor')).toBe('Et stort hus.');
		expect(story('den (Tillægsord) kat', 'gammel')).toBe('den gamle kat');
		expect(story('de (Tillægsord) hunde', 'lille')).toBe('de små hunde');
		expect(story('min (Tillægsord) bror', 'lille')).toBe('min lille bror');
		expect(story('(Navneord) var (Tillægsord).', 'hus', 'stor')).toBe('hus var stort.');
		expect(story('(Navneord i flertal) var (Tillægsord).', 'hus', 'stor')).toBe('hus var store.');
		expect(story('Han var (Tillægsord).', 'stor')).toBe('Han var stor.');
	});

	it('leaves unanswered blanks alone', () => {
		expect(story('Et (Tillægsord) hus.')).toBe('Et Tillægsord hus.');
	});
});
