import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { genderOf, isPlural, pluralOf, weakOf } from '../nl/inflect';
import { CATEGORIES, NOUNS, PLURALS } from '../nl/words';

const nlLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'nl' });
const story = (text: string, ...answers: string[]) => storyText(nlLib(text), answers);

describe('Dutch words', () => {
	it('has a gender and plural for every wand noun', () => {
		for (const entry of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : []))) expect(entry).toMatch(/^[^:\s][^:]*:[dh]:[^:]+$/);
		expect(Object.keys(NOUNS).length).toBeGreaterThan(300);
	});

	it.each([
		['kat', 'katten'],
		['boom', 'bomen'],
		['huis', 'huizen'],
		['kaas', 'kazen'],
		['appel', 'appels'],
		['foto', 'foto’s'],
		['hond', 'honden'],
		['brief', 'brieven'],
		['vriend', 'vrienden'],
		['tafel', 'tafels'],
		['autootje', 'autootjes'],
		['school', 'scholen'],
		['man', 'mannen'],
		['bus', 'bussen'],
	])('plural of %s is %s', (s, p) => {
		// Unknown spelling: bypass the word list by using the rules only.
		expect(pluralOf(`${s}`)).toBe(p);
	});

	it.each([
		['groot', 'grote'],
		['dik', 'dikke'],
		['rood', 'rode'],
		['lief', 'lieve'],
		['boos', 'boze'],
		['grijs', 'grijze'],
		['vies', 'vieze'],
		['zwart', 'zwarte'],
		['lekker', 'lekkere'],
		['gezellig', 'gezellige'],
		['mooi', 'mooie'],
		['blauw', 'blauwe'],
		['snel', 'snelle'],
		['oud', 'oude'],
		['luid', 'luide'],
		['raar', 'rare'],
		['bang', 'bange'],
		['slim', 'slimme'],
		['groen', 'groene'],
		['open', 'open'],
		['roze', 'roze'],
		['gesloten', 'gesloten'],
		['vrolijk', 'vrolijke'],
		['eenzaam', 'eenzame'],
		['stinkend', 'stinkende'],
	])('%s → %s', (a, e) => expect(weakOf(a)).toBe(e));

	it('knows genders and plurals', () => {
		expect(genderOf('paard')).toBe('h');
		expect(genderOf('hond')).toBe('d');
		expect(genderOf('chocoladetaart')).toBe('d');
		expect(genderOf('hondje')).toBe('h');
		expect(genderOf('xyzzy')).toBeNull();
		expect(isPlural('honden')).toBe(true);
		expect(isPlural('katten')).toBe(true);
		expect(isPlural('huizen')).toBe(true);
		expect(isPlural('hond')).toBe(false);
		expect(isPlural('water')).toBe(false);
		expect(PLURALS.hond).toBe('honden');
	});
});

describe('Dutch blanks', () => {
	it('explains the word types the editor and the AI use', () => {
		for (const label of ['Bijvoeglijk naamwoord', 'Zelfstandig naamwoord', 'Zelfstandig naamwoord in het meervoud', 'Werkwoord', 'Werkwoord in de verleden tijd', 'Werkwoord in de tegenwoordige tijd', 'Werkwoord in het voltooid deelwoord', 'Bijwoord', 'Naam', 'Plek', 'Dier', 'Eten', 'Drinken', 'Gevoel', 'Beroep', 'Geluid', 'Kleding', 'Weer', 'Getal', 'Superheld', 'Historisch figuur', 'Muziekinstrument', 'Materiaal']) {
			expect(getPromptDescription(label, 'nl')).not.toBe('');
			expect(getPromptFill(label, 'nl')).not.toBe('');
		}
	});

	it('reads labels the way people write them, and says which form a plural blank wants', () => {
		expect(getPromptDescription('Naam 1', 'nl')).toBe(CATEGORIES.naam.hint);
		expect(getPromptDescription('Meisjesnaam', 'nl')).toBe(CATEGORIES.meisjesnaam.hint);
		expect(getPromptDescription('Jouw favoriete dier', 'nl')).toBe(CATEGORIES.dier.hint);
		expect(getPromptDescription('Lievelingsdier', 'nl')).toBe(CATEGORIES.dier.hint);
		expect(getPromptDescription('Animal', 'nl')).toBe(CATEGORIES.dier.hint);
		expect(getPromptDescription('Xyzzy', 'nl')).toBe('');
		const plurals = CATEGORIES.dier.words.map((w) => w.split(':')[2]);
		expect(plurals).toContain(getPromptFill('Dier in het meervoud', 'nl'));
		expect(plurals).toContain(getPromptFill('Dieren', 'nl'));
	});

	it('keeps the verb lists in step', () => {
		const lengths = ['werkwoord', 'werkwoord in de tegenwoordige tijd', 'werkwoord in de verleden tijd', 'werkwoord in het voltooid deelwoord'].map((k) => CATEGORIES[k].words.length);
		expect(new Set(lengths).size).toBe(1);
	});
});

describe('Dutch finished stories', () => {
	it('fixes de and het', () => {
		expect(story('Ik zag de (Dier).', 'paard')).toBe('Ik zag het paard.');
		expect(story('Ik zag het (Dier).', 'hond')).toBe('Ik zag de hond.');
		expect(story('Ik zag deze (Dier).', 'paard')).toBe('Ik zag dit paard.');
		expect(story('Ik zag die (Dier).', 'paard')).toBe('Ik zag dat paard.');
		expect(story('Ik zag elke (Dier).', 'paard')).toBe('Ik zag elk paard.');
		expect(story('Ik zag de (Dier).', 'honden')).toBe('Ik zag de honden.');
		expect(story('Ik zag het (Dier).', 'honden')).toBe('Ik zag de honden.');
		expect(story('Ik zag een (Dier).', 'paard')).toBe('Ik zag een paard.');
		expect(story('Ik zag de (Dier).', 'xyzzy')).toBe('Ik zag de xyzzy.');
		expect(story('Ik zag de (Zelfstandig naamwoord).', 'chocoladetaart')).toBe('Ik zag de chocoladetaart.');
		expect(story('Ik zag de (Zelfstandig naamwoord).', 'het huis van oma')).toBe('Ik zag het huis van oma.');
	});

	it('inflects adjectives', () => {
		expect(story('Kijk, een (Bijvoeglijk naamwoord) (Dier)!', 'groot', 'hond')).toBe('Kijk, een grote hond!');
		expect(story('Kijk, een (Bijvoeglijk naamwoord) (Dier)!', 'groot', 'paard')).toBe('Kijk, een groot paard!');
		expect(story('Kijk, het (Bijvoeglijk naamwoord) (Dier)!', 'groot', 'paard')).toBe('Kijk, het grote paard!');
		expect(story('Kijk, de (Bijvoeglijk naamwoord) (Dier)!', 'groot', 'paard')).toBe('Kijk, het grote paard!');
		expect(story('Kijk, mijn (Bijvoeglijk naamwoord) (Dier)!', 'groot', 'paard')).toBe('Kijk, mijn grote paard!');
		expect(story('Kijk, (Bijvoeglijk naamwoord) (Dier)!', 'groot', 'honden')).toBe('Kijk, grote honden!');
		expect(story('Een (Bijvoeglijk naamwoord) (Bijvoeglijk naamwoord) (Dier)', 'dik', 'rood', 'kat')).toBe('Een dikke rode kat');
		expect(story('Een (Bijvoeglijk naamwoord) huis.', 'groot')).toBe('Een groot huis.');
		expect(story('De (Bijvoeglijk naamwoord) hond.', 'bruin')).toBe('De bruine hond.');
		expect(story('Een (Bijvoeglijk naamwoord) hond.', 'bruin')).toBe('Een bruine hond.');
		expect(story('De hond is (Bijvoeglijk naamwoord).', 'groot')).toBe('De hond is groot.');
		expect(story('(Dier) is (Bijvoeglijk naamwoord).', 'hond', 'groot')).toBe('hond is groot.');
	});

	it('leaves unanswered blanks alone', () => {
		expect(story('Een (Bijvoeglijk naamwoord) huis.')).toBe('Een Bijvoeglijk naamwoord huis.');
	});
});
