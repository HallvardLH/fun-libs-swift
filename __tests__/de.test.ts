import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { adjectiveEnding, type Case, type Declension, type Gender, determinerFor, genderOf, isPlural, joinDeterminer, pluralOf, readDeterminer, withEnding } from '../de/inflect';
import { bare, CATEGORIES, NOUNS, pluralEntry } from '../de/words';

const deLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'de' });
const fills = (key: string) => CATEGORIES[key].words.map(bare);
const story = (text: string, ...answers: string[]) => storyText(deLib(text), answers);

describe('German nouns', () => {
	it.each([
		['Hund', 'Hunde'],
		['Apfel', 'Äpfel'],
		['Schule', 'Schulen'],
		['Auto', 'Autos'],
		['Mädchen', 'Mädchen'],
		['Lehrer', 'Lehrer'],
		['Apfelbaum', 'Apfelbäume'],
		['Zeitung', 'Zeitungen'],
		['Freundin', 'Freundinnen'],
		['Tasse', 'Tassen'],
	])('%s → %s', (word, plural) => {
		expect(pluralOf(word)).toBe(plural);
	});

	it('has a gender and plural for every wand noun', () => {
		for (const entry of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : []))) {
			expect(entry).toMatch(/^[^:]+:[mfn]:[^:]+$/);
			expect(pluralEntry(entry)).toBeTruthy();
		}
		expect(Object.keys(NOUNS).length).toBeGreaterThan(300);
	});

	it('knows genders, from the list, compounds and endings', () => {
		expect(genderOf('Hund')).toBe('m');
		expect(genderOf('Katze')).toBe('f');
		expect(genderOf('Pferd')).toBe('n');
		expect(genderOf('Hunde')).toBe('m');
		expect(genderOf('Apfelbaum')).toBe('m');
		expect(genderOf('Zahnbürste')).toBe('f');
		expect(genderOf('Schokoladenkuchen')).toBe('m');
		expect(genderOf('Freiheit')).toBe('f');
		expect(genderOf('Mädchen')).toBe('n');
		expect(genderOf('großer Hund')).toBe('m');
		expect(genderOf('hund')).toBe('m');
		expect(genderOf('Xyzzy')).toBeNull();
	});

	it('spots known plurals', () => {
		expect(isPlural('Hunde')).toBe(true);
		expect(isPlural('Äpfel')).toBe(true);
		expect(isPlural('Hund')).toBe(false);
		expect(isPlural('Lehrer')).toBe(false);
	});
});

describe('German determiners and adjectives', () => {
	it('reads the masculine template of each case', () => {
		expect(readDeterminer('einen')).toMatchObject({ family: 'ein', case: 'acc' });
		expect(readDeterminer('dem')).toMatchObject({ family: 'der', case: 'dat' });
		expect(readDeterminer('im')).toMatchObject({ family: 'der', case: 'dat', preposition: 'in' });
		expect(readDeterminer('ins')).toMatchObject({ family: 'der', case: 'acc', preposition: 'in' });
		expect(readDeterminer('Haus')).toBeNull();
	});

	it('makes the determiner for a noun', () => {
		expect(determinerFor('ein', 'acc', 'f', false)).toBe('eine');
		expect(determinerFor('ein', 'acc', 'm', false)).toBe('einen');
		expect(determinerFor('ein', 'dat', 'f', false)).toBe('einer');
		expect(determinerFor('der', 'dat', 'f', false)).toBe('der');
		expect(determinerFor('der', 'dat', 'm', true)).toBe('den');
		expect(determinerFor('ein', 'nom', 'm', true)).toBeNull();
		expect(determinerFor('kein', 'nom', 'm', true)).toBe('keine');
		expect(determinerFor('mein', 'dat', 'n', false)).toBe('meinem');
		expect(determinerFor('dieser', 'acc', 'n', false)).toBe('dieses');
	});

	it('joins prepositions', () => {
		const dat = (prep?: string) => ({ family: 'der', case: 'dat' as const, declension: 'weak' as const, preposition: prep });
		expect(joinDeterminer(dat('in'), 'm', false)).toBe('im');
		expect(joinDeterminer(dat('in'), 'f', false)).toBe('in der');
		expect(joinDeterminer(dat('zu'), 'f', false)).toBe('zur');
		expect(joinDeterminer(dat('zu'), 'n', false)).toBe('zum');
		expect(joinDeterminer(dat('mit'), 'n', false)).toBe('mit dem');
		expect(joinDeterminer(dat('in'), 'm', true)).toBe('in den');
		expect(joinDeterminer({ ...dat('in'), case: 'acc' }, 'n', false)).toBe('ins');
		expect(joinDeterminer({ ...dat('in'), case: 'acc' }, 'm', false)).toBe('in den');
	});

	it.each<[Declension, Case, Gender, boolean, string]>([
		['weak', 'nom', 'm', false, 'e'],
		['weak', 'acc', 'm', false, 'en'],
		['weak', 'dat', 'f', false, 'en'],
		['weak', 'nom', 'f', false, 'e'],
		['mixed', 'nom', 'm', false, 'er'],
		['mixed', 'nom', 'n', false, 'es'],
		['mixed', 'acc', 'm', false, 'en'],
		['mixed', 'acc', 'n', false, 'es'],
		['mixed', 'dat', 'm', false, 'en'],
		['strong', 'nom', 'm', false, 'er'],
		['strong', 'dat', 'f', false, 'er'],
		['strong', 'dat', 'm', false, 'em'],
		['strong', 'nom', 'f', true, 'e'],
		['mixed', 'nom', 'f', true, 'en'],
	])('%s %s %s plural %s → -%s', (declension, c, gender, plural, ending) => expect(adjectiveEnding(declension, c, gender, plural)).toBe(ending));

	it.each([
		['groß', 'er', 'großer'],
		['dunkel', 'e', 'dunkle'],
		['sauer', 'es', 'saures'],
		['böse', 'er', 'böser'],
		['müde', 'en', 'müden'],
		['hoch', 'e', 'hohe'],
		['rosa', 'er', 'rosa'],
		['klein', 'en', 'kleinen'],
	])('%s + %s → %s', (word, ending, result) => expect(withEnding(word, ending)).toBe(result));
});

describe('German blanks', () => {
	it('explains the word types the editor and the AI use', () => {
		for (const label of ['Adjektiv', 'Substantiv', 'Substantiv im Plural', 'Verb', 'Verb im Präteritum', 'Verb im Partizip', 'Adverb', 'Name', 'Ort', 'Tier', 'Essen', 'Getränk', 'Gefühl', 'Beruf', 'Geräusch', 'Kleidungsstück', 'Wetter', 'Zahl', 'Superheld', 'Historische Person', 'Instrument', 'Material']) {
			expect(getPromptDescription(label, 'de')).not.toBe('');
			expect(getPromptFill(label, 'de')).not.toBe('');
		}
	});

	it('reads labels the way people write them', () => {
		expect(getPromptDescription('Name 1', 'de')).toBe(CATEGORIES.name.hint);
		expect(getPromptDescription('Mädchenname', 'de')).toBe(CATEGORIES.mädchenname.hint);
		expect(getPromptDescription('Madchenname', 'de')).toBe(CATEGORIES.mädchenname.hint);
		expect(getPromptDescription('Dein Lieblingstier', 'de')).toBe(CATEGORIES.tier.hint);
		expect(getPromptDescription('Ein lustiges Tier', 'de')).toBe(CATEGORIES.tier.hint);
		expect(getPromptDescription('Gefuhl', 'de')).toBe(CATEGORIES.gefühl.hint);
		expect(getPromptDescription('Job', 'de')).toBe(CATEGORIES.beruf.hint);
		expect(getPromptDescription('Weihnachtsessen', 'de')).toBe(CATEGORIES.essen.hint);
		expect(getPromptDescription('Verb im Partizip II', 'de')).toBe(CATEGORIES['verb im partizip'].hint);
		expect(getPromptDescription('Verb auf -end', 'de')).toBe(CATEGORIES['verb mit -end'].hint);
		expect(getPromptDescription('Verb im Präteritum', 'de')).toBe(CATEGORIES['verb im präteritum'].hint);
		expect(getPromptDescription('Animal', 'de')).toBe(CATEGORIES.tier.hint);
		expect(getPromptDescription('Xyzzy', 'de')).toBe('');
	});

	it('says which form a plural blank wants', () => {
		expect(getPromptDescription('Tier im Plural', 'de')).toBe('Ein Tier. Im Plural, wie Elefanten, Kühe und Pferde.');
		expect(getPromptDescription('Plural von Tier', 'de')).toMatch(/Im Plural/);
	});

	it('gives wand words in the asked form', () => {
		expect(fills('tier')).toContain(getPromptFill('Tier', 'de'));
		const plurals = CATEGORIES.tier.words.map((w) => pluralEntry(w));
		expect(plurals).toContain(getPromptFill('Tier im Plural', 'de'));
		expect(fills('verb im präteritum')).toContain(getPromptFill('Verb im Präteritum', 'de'));
		expect(getPromptFill('Xyzzy', 'de')).toBe('');
	});

	it('keeps the verb lists in step', () => {
		const lengths = ['verb', 'verb im präsens', 'verb im präteritum', 'verb im partizip', 'verb mit -end'].map((k) => CATEGORIES[k].words.length);
		expect(new Set(lengths).size).toBe(1);
		expect(CATEGORIES['verb mit -end'].words.every((w) => /nd$/.test(w))).toBe(true);
		expect(CATEGORIES.verb.words.every((w) => /n$/.test(w))).toBe(true);
	});

	it('keeps English stories on the English rules', () => {
		expect(getPromptDescription('Adjective')).toBe('A word that describes something.');
		expect(getPromptDescription('Adjektiv')).not.toBe(CATEGORIES.adjektiv.hint);
	});
});

describe('German finished stories', () => {
	it('fixes the article before a noun it knows', () => {
		expect(story('Das ist ein (Tier).', 'Katze')).toBe('Das ist eine Katze.');
		expect(story('Das ist ein (Tier).', 'Pferd')).toBe('Das ist ein Pferd.');
		expect(story('Er sah einen (Tier).', 'Katze')).toBe('Er sah eine Katze.');
		expect(story('Er sah einen (Tier).', 'Pferd')).toBe('Er sah ein Pferd.');
		expect(story('Er sah einen (Tier).', 'Hund')).toBe('Er sah einen Hund.');
		expect(story('Der (Tier) schläft.', 'Katze')).toBe('Die Katze schläft.');
		expect(story('Der (Tier) schläft.', 'Pferd')).toBe('Das Pferd schläft.');
		expect(story('Er sah den (Tier).', 'Katze')).toBe('Er sah die Katze.');
		expect(story('Er sah den (Tier).', 'Pferd')).toBe('Er sah das Pferd.');
		expect(story('Er hat einen (Substantiv).', 'xyzzy')).toBe('Er hat einen Xyzzy.');
	});

	it('uses the dative, and joins prepositions', () => {
		expect(story('Sie spielt mit dem (Tier).', 'Katze')).toBe('Sie spielt mit der Katze.');
		expect(story('Sie spielt mit einem (Tier).', 'Katze')).toBe('Sie spielt mit einer Katze.');
		expect(story('Sie spielt mit einem (Tier).', 'Pferd')).toBe('Sie spielt mit einem Pferd.');
		expect(story('Sie wohnt im (Ort).', 'Schule')).toBe('Sie wohnt in der Schule.');
		expect(story('Sie wohnt im (Ort).', 'Park')).toBe('Sie wohnt im Park.');
		expect(story('Sie wohnt in dem (Ort).', 'Kino')).toBe('Sie wohnt im Kino.');
		expect(story('Sie geht zum (Ort).', 'Bibliothek')).toBe('Sie geht zur Bibliothek.');
		expect(story('Sie geht zum (Ort).', 'Kino')).toBe('Sie geht zum Kino.');
		expect(story('Sie geht ins (Ort).', 'Kino')).toBe('Sie geht ins Kino.');
		expect(story('Sie geht ins (Ort).', 'Park')).toBe('Sie geht in den Park.');
		expect(story('Sie geht ins (Ort).', 'Schule')).toBe('Sie geht in die Schule.');
		expect(story('Sie fährt mit dem (Fahrzeug).', 'Straßenbahn')).toBe('Sie fährt mit der Straßenbahn.');
	});

	it('follows the number and the endings that go with it', () => {
		expect(story('Er sah die (Tier im Plural).', 'Hunde')).toBe('Er sah die Hunde.');
		expect(story('Er sah einen (Tier).', 'Hunde')).toBe('Er sah Hunde.');
		expect(story('Er spielt mit den (Tier im Plural).', 'Hunde')).toBe('Er spielt mit den Hunden.');
		expect(story('Er spielt mit dem (Tier).', 'Hunde')).toBe('Er spielt mit den Hunden.');
		expect(story('Er spielt mit den (Tier im Plural).', 'Katzen')).toBe('Er spielt mit den Katzen.');
		expect(story('Sie sah den (Tier).', 'Affe')).toBe('Sie sah den Affen.');
		expect(story('Sie sprach mit dem (Tier).', 'Elefant')).toBe('Sie sprach mit dem Elefanten.');
		expect(story('Der (Tier) schläft.', 'Affe')).toBe('Der Affe schläft.');
		expect(story('Sie sah keinen (Tier).', 'Hunde')).toBe('Sie sah keine Hunde.');
	});

	it('gives nouns their capital letter, and lets the own article win', () => {
		expect(story('Das ist ein (Substantiv).', 'hund')).toBe('Das ist ein Hund.');
		expect(story('Ich sah einen (Substantiv) heute.', 'die Katze')).toBe('Ich sah die Katze heute.');
		expect(story('Wir gehen zum (Substantiv).', 'der Park')).toBe('Wir gehen zu der Park.');
	});

	it('gives adjectives the ending before a noun', () => {
		expect(story('Das ist ein (Adjektiv) (Tier).', 'klein', 'Hund')).toBe('Das ist ein kleiner Hund.');
		expect(story('Das ist ein (Adjektiv) (Tier).', 'klein', 'Katze')).toBe('Das ist eine kleine Katze.');
		expect(story('Das ist ein (Adjektiv) (Tier).', 'klein', 'Pferd')).toBe('Das ist ein kleines Pferd.');
		expect(story('Er sah einen (Adjektiv) (Tier).', 'klein', 'Hund')).toBe('Er sah einen kleinen Hund.');
		expect(story('Er sah einen (Adjektiv) (Tier).', 'klein', 'Pferd')).toBe('Er sah ein kleines Pferd.');
		expect(story('Er sah den (Adjektiv) (Tier).', 'klein', 'Hund')).toBe('Er sah den kleinen Hund.');
		expect(story('Der (Adjektiv) (Tier) schläft.', 'klein', 'Hund')).toBe('Der kleine Hund schläft.');
		expect(story('Der (Adjektiv) (Tier) schläft.', 'klein', 'Katze')).toBe('Die kleine Katze schläft.');
		expect(story('Sie spielt mit dem (Adjektiv) (Tier).', 'klein', 'Katze')).toBe('Sie spielt mit der kleinen Katze.');
		expect(story('Er sah einen (Adjektiv), (Adjektiv) (Tier).', 'groß', 'dunkel', 'Pferd')).toBe('Er sah ein großes, dunkles Pferd.');
		expect(story('Er sah einen (Adjektiv) und (Adjektiv) (Tier).', 'groß', 'dunkel', 'Hund')).toBe('Er sah einen großen und dunklen Hund.');
		expect(story('Er sah die (Adjektiv) (Tier im Plural).', 'klein', 'Hunde')).toBe('Er sah die kleinen Hunde.');
		expect(story('Sie wohnt im (Adjektiv) (Ort).', 'alt', 'Schloss')).toBe('Sie wohnt im alten Schloss.');
	});

	it('gives adjectives the ending before a noun written in the story', () => {
		expect(story('Das ist ein (Adjektiv) Hund.', 'klein')).toBe('Das ist ein kleiner Hund.');
		expect(story('Das ist eine (Adjektiv) Katze.', 'klein')).toBe('Das ist eine kleine Katze.');
		expect(story('Er sah einen (Adjektiv) Hund.', 'klein')).toBe('Er sah einen kleinen Hund.');
		expect(story('Der (Adjektiv) Hund bellt.', 'klein')).toBe('Der kleine Hund bellt.');
		expect(story('Wir sahen einen (Adjektiv) Apfelbaum.', 'alt')).toBe('Wir sahen einen alten Apfelbaum.');
	});

	it('adds the genitive ending to the noun', () => {
		expect(story('Das ist die Mütze des (Tier).', 'Hund')).toBe('Das ist die Mütze des Hundes.');
		expect(story('Das ist die Mütze des (Tier).', 'Pferd')).toBe('Das ist die Mütze des Pferdes.');
		expect(story('Das ist die Mütze des (Beruf).', 'Lehrer')).toBe('Das ist die Mütze des Lehrers.');
		expect(story('Das ist die Mütze des (Tier).', 'Affe')).toBe('Das ist die Mütze des Affen.');
		expect(story('Das ist die Mütze eines (Tier).', 'Katze')).toBe('Das ist die Mütze einer Katze.');
		expect(story('Das ist die Mütze eines (Adjektiv) (Tier).', 'klein', 'Hund')).toBe('Das ist die Mütze eines kleinen Hundes.');
	});

	it('gives adjectives after a number or "viele" their ending', () => {
		expect(story('Er sah viele (Adjektiv) (Tier im Plural).', 'klein', 'Hunde')).toBe('Er sah viele kleine Hunde.');
		expect(story('Er sah 3 (Adjektiv) (Tier im Plural).', 'klein', 'Hunde')).toBe('Er sah 3 kleine Hunde.');
		expect(story('Er sah alle (Adjektiv) (Tier im Plural).', 'klein', 'Hunde')).toBe('Er sah alle kleinen Hunde.');
		expect(story('Er spielt mit vielen (Adjektiv) (Tier im Plural).', 'klein', 'Hunde')).toBe('Er spielt mit vielen kleinen Hunden.');
		expect(story('Er sah viele (Adjektiv) Hunde.', 'klein')).toBe('Er sah viele kleine Hunde.');
		expect(story('Er sah viele (Tier im Plural).', 'Hunde')).toBe('Er sah viele Hunde.');
		expect(story('Er spielt mit vielen (Tier im Plural).', 'Hunde')).toBe('Er spielt mit vielen Hunden.');
	});

	it('leaves predicative adjectives and unanswered blanks alone', () => {
		expect(story('Der Hund ist (Adjektiv).', 'klein')).toBe('Der Hund ist klein.');
		expect(story('Ein (Adjektiv) Hund.')).toBe('Ein Adjektiv Hund.');
	});

	it('does not apply the English or Spanish rules', () => {
		const asLanguage = (language: 'en' | 'es') => storyText({ ...parseTextToLib('Er sah einen (Tier).'), language_code: language }, ['Katze']);
		expect(asLanguage('es')).toBe('Er sah einen Katze.');
		expect(asLanguage('en')).toBe('Er sah einen Katze.');
	});
});
