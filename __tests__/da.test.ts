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
		['gammeldags', 'gammeldags'],
		['tilfreds', 'tilfreds'],
		['nervøs', 'nervøst'],
		['super', 'super'],
		['jaloux', 'jaloux'],
		['pjusket', 'pjusket'],
		['hvid', 'hvidt'],
		['langsom', 'langsomt'],
	])('et %s → %s', (w, n) => expect(neuterOf(w)).toBe(n));

	it.each([
		['stor', 'store'],
		['gammel', 'gamle'],
		['sulten', 'sultne'],
		['lille', 'lille'],
		['blå', 'blå'],
		['bange', 'bange'],
		['smuk', 'smukke'],
		['grøn', 'grønne'],
		['mørkegrøn', 'mørkegrønne'],
		['træt', 'trætte'],
		['tør', 'tørre'],
		['lækker', 'lækre'],
		['ulækker', 'ulækre'],
		['pjusket', 'pjuskede'],
		['klistret', 'klistrede'],
		['forvirret', 'forvirrede'],
		['langsom', 'langsomme'],
		['frossen', 'frosne'],
		['ny', 'nye'],
		['jaloux', 'jaloux'],
		['sort', 'sorte'],
		['charmerende', 'charmerende'],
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
		expect(pluralOf('måge')).toBe('måger');
		expect(pluralOf('klovn')).toBe('klovne');
		expect(pluralOf('træ')).toBe('træer');
		expect(genderOf('hagl')).toBe('t');
		expect(genderOf('land')).toBe('t');
		expect(genderOf('fjord')).toBe('e');
		expect(genderOf('tyggegummi')).toBe('t');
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
		expect(story('(Navneord) var (Tillægsord).', 'hus', 'stor')).toBe('Hus var stort.');
		expect(story('(Navneord i flertal) var (Tillægsord).', 'hus', 'stor')).toBe('Hus var store.');
		expect(story('Han var (Tillægsord).', 'stor')).toBe('Han var stor.');
	});

	it('uses the strong form after noget, intet, hvert and "et meget"', () => {
		expect(story('Der var noget (Tillægsord) i sengen.', 'mærkelig')).toBe('Der var noget mærkeligt i sengen.');
		expect(story('Der var intet (Tillægsord) ved det.', 'sjov')).toBe('Der var intet sjovt ved det.');
		expect(story('Der boede et meget (Tillægsord) græskar.', 'stor')).toBe('Der boede et meget stort græskar.');
		expect(story('Der boede en meget (Tillægsord) mand.', 'træt')).toBe('Der boede en meget træt mand.');
		expect(story('Vi så hvert (Tillægsord) hus.', 'gul')).toBe('Vi så hvert gult hus.');
	});

	it('uses the weak form after "den mest" and "de mest"', () => {
		expect(story('Du er den mest (Tillægsord) person, jeg kender.', 'sød')).toBe('Du er den mest søde person, jeg kender.');
		expect(story('en af de mest (Tillægsord) dyr', 'smuk')).toBe('en af de mest smukke dyr');
		expect(story('det mest (Tillægsord) dyr', 'træt')).toBe('det mest trætte dyr');
	});

	it('fixes den/det before a written adjective and a noun blank', () => {
		expect(story('Vi sov i den nye (Rum).', 'køkken')).toBe('Vi sov i det nye køkken.');
		expect(story('Vi sov i den nye (Rum).', 'stue')).toBe('Vi sov i den nye stue.');
		expect(story('Hun tog min gamle (Tøj) på.', 'halstørklæde')).toBe('Hun tog mit gamle halstørklæde på.');
	});

	it("keeps the story's determiner when the player types their own article", () => {
		expect(story('Jeg fandt en (Tillægsord) (Navneord).', 'stor', 'et æg')).toBe('Jeg fandt et stort æg.');
		expect(story('Det er min (Navneord).', 'en kat')).toBe('Det er min kat.');
		expect(story('Vi så den nye (Navneord).', 'et TV')).toBe('Vi så det nye TV.');
	});

	it('writes the genitive of names ending in s, x or z with an apostrophe', () => {
		expect(story('(Drengenavn 1)s rygsæk og (Navn 2)s hat', 'Anders', 'Max')).toBe("Anders' rygsæk og Max' hat");
		expect(story('Det er (Pigenavn)s tur.', 'Anna')).toBe('Det er Annas tur.');
	});

	it('capitalises an answer that starts a sentence', () => {
		expect(story('(Tidsrum) går. Hun sagde: "(Lyd)".', 'tre timer', 'bum')).toBe('Tre timer går. Hun sagde: "Bum".');
		expect(story('Klokken er syv. (Navn) kommer.', 'anna')).toBe('Klokken er syv. Anna kommer.');
		expect(story('Han bor på (Tal). sal.', '3')).toBe('Han bor på 3. sal.');
	});

	it("doesn't double the punctuation an exclamation brings", () => {
		expect(story('Vi råbte "(Udråb)!", og hun skreg.', 'Hurra!')).toBe('Vi råbte "Hurra!", og hun skreg.');
		expect(story('"(Udråb)", siger far.', 'Ups!')).toBe('"Ups!" siger far.');
		expect(story('"(Udråb)", siger far.', 'hov')).toBe('"Hov", siger far.');
		expect(story('Han sagde: "(Udråb)."', 'Wow!')).toBe('Han sagde: "Wow!"');
		expect(story('Folk sagde "(Udråb)", men et barn råbte.', 'Uha!')).toBe('Folk sagde "Uha!", men et barn råbte.');
		expect(story('Mor råbte "(Udråb)".', 'Juhu!')).toBe('Mor råbte "Juhu!"');
	});

	it('leaves unanswered blanks alone', () => {
		expect(story('Et (Tillægsord) hus.')).toBe('Et Tillægsord hus.');
	});
});
