import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, previewSegments, storyText, type ParsedLib } from '../lib';
import { declineAdjective, declineNoun, genderOf, pluralOf, type Case, type NounForm } from '../pl/inflect';
import { CATEGORIES } from '../pl/words';

const plLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'pl' });
const story = (text: string, ...answers: string[]) => storyText(plLib(text), answers);
const form = (gender: 'm' | 'f' | 'n', animate = false, plural = false, person = false): NounForm => ({ gender, animate, plural, person });

describe('Polish words', () => {
	it.each([
		['szkoła', 'loc', form('f'), 'szkole'],
		['szkoła', 'acc', form('f'), 'szkołę'],
		['ręka', 'loc', form('f'), 'ręce'],
		['ręka', 'gen', form('f'), 'ręki'],
		['noga', 'dat', form('f'), 'nodze'],
		['mucha', 'loc', form('f', true), 'musze'],
		['siostra', 'dat', form('f', true), 'siostrze'],
		['rzeka', 'loc', form('f'), 'rzece'],
		['babcia', 'gen', form('f', true), 'babci'],
		['babcia', 'voc', form('f', true), 'babciu'],
		['historia', 'gen', form('f'), 'historii'],
		['Hiszpania', 'loc', form('f'), 'Hiszpanii'],
		['kuchnia', 'loc', form('f'), 'kuchni'],
		['lekcja', 'gen', form('f'), 'lekcji'],
		['szyja', 'gen', form('f'), 'szyi'],
		['ulica', 'loc', form('f'), 'ulicy'],
		['kapusta', 'loc', form('f'), 'kapuście'],
		['gwiazda', 'loc', form('f'), 'gwieździe'],
		['mama', 'voc', form('f', true), 'mamo'],
		['noc', 'gen', form('f'), 'nocy'],
		['kość', 'ins', form('f'), 'kością'],
		['sól', 'gen', form('f'), 'soli'],
		['Łódź', 'loc', form('f'), 'Łodzi'],
		['kot', 'acc', form('m', true), 'kota'],
		['kot', 'loc', form('m', true), 'kocie'],
		['kot', 'dat', form('m', true), 'kotu'],
		['stół', 'acc', form('m'), 'stół'],
		['stół', 'gen', form('m'), 'stołu'],
		['stół', 'loc', form('m'), 'stole'],
		['pies', 'gen', form('m', true), 'psa'],
		['pies', 'loc', form('m', true), 'psie'],
		['pies', 'ins', form('m', true), 'psem'],
		['dzień', 'gen', form('m'), 'dnia'],
		['ołówek', 'gen', form('m'), 'ołówka'],
		['palec', 'loc', form('m'), 'palcu'],
		['las', 'loc', form('m'), 'lesie'],
		['miasto', 'loc', form('n'), 'mieście'],
		['Kraków', 'loc', form('m'), 'Krakowie'],
		['Kraków', 'gen', form('m', false, false, false), 'Krakowa'],
		['Wrocław', 'loc', form('m'), 'Wrocławiu'],
		['Poznań', 'loc', form('m'), 'Poznaniu'],
		['park', 'loc', form('m'), 'parku'],
		['brzeg', 'loc', form('m'), 'brzegu'],
		['dom', 'loc', form('m'), 'domu'],
		['dom', 'gen', form('m'), 'domu'],
		['ser', 'gen', form('m'), 'sera'],
		['koń', 'loc', form('m', true), 'koniu'],
		['koń', 'ins', form('m', true), 'koniem'],
		['brzuch', 'ins', form('m'), 'brzuchem'],
		['ptak', 'ins', form('m', true), 'ptakiem'],
		['samochód', 'loc', form('m'), 'samochodzie'],
		['ząb', 'gen', form('m'), 'zęba'],
		['banan', 'acc', form('m'), 'banana'],
		['walc', 'acc', form('m'), 'walca'],
		['okno', 'loc', form('n'), 'oknie'],
		['jabłko', 'loc', form('n'), 'jabłku'],
		['jabłko', 'ins', form('n'), 'jabłkiem'],
		['pole', 'loc', form('n'), 'polu'],
		['krzesło', 'loc', form('n'), 'krześle'],
		['imię', 'gen', form('n'), 'imienia'],
		['zwierzę', 'ins', form('n', true), 'zwierzęciem'],
		['muzeum', 'loc', form('n'), 'muzeum'],
		['kakao', 'gen', form('n'), 'kakao'],
		['tata', 'dat', form('m', true, false, true), 'tacie'],
		['tata', 'acc', form('m', true, false, true), 'tatę'],
		['kierowca', 'gen', form('m', true, false, true), 'kierowcy'],
		['ojciec', 'voc', form('m', true, false, true), 'ojcze'],
		['chłopiec', 'gen', form('m', true, false, true), 'chłopca'],
		['Piotr', 'voc', form('m', true, false, true), 'Piotrze'],
		['Tomek', 'voc', form('m', true, false, true), 'Tomku'],
		['Zakopane', 'loc', form('n'), 'Zakopanem'],
		['teściowa', 'ins', form('f', true, false, true), 'teściową'],
		['biały niedźwiedź', 'ins', form('m', true), 'białym niedźwiedziem'],
		['świnka morska', 'acc', form('f', true), 'świnkę morską'],
		['kotlet schabowy', 'acc', form('m', true), 'kotleta schabowego'],
		['szczoteczka do zębów', 'ins', form('f'), 'szczoteczką do zębów'],
		['plac zabaw', 'loc', form('m'), 'placu zabaw'],
		['koty', 'dat', form('f', true, true), 'kotom'],
		['psy', 'ins', form('f', true, true), 'psami'],
		['konie', 'ins', form('f', true, true), 'końmi'],
		['pierogi', 'loc', form('f', false, true), 'pierogach'],
		['pierogi', 'acc', form('f', false, true), 'pierogi'],
		['dzieci', 'ins', form('f', true, true, true), 'dziećmi'],
		['ludzie', 'loc', form('m', true, true, true), 'ludziach'],
		['lekarze', 'acc', form('m', true, true, true), 'lekarzy'],
		['policjanci', 'acc', form('m', true, true, true), 'policjantów'],
		['policjanci', 'dat', form('m', true, true, true), 'policjantom'],
		['Niemcy', 'loc', form('f', false, true), 'Niemczech'],
		['Mazury', 'loc', form('f', false, true), 'Mazurach'],
		['Katowice', 'gen', form('f', false, true), 'Katowic'],
	] as [string, Case, NounForm, string][])('%s in %s is %s', (w, c, f, out) => expect(declineNoun(w, c, f)).toBe(out));

	it.each([
		['duży', 'ins', form('f'), 'dużą'],
		['duży', 'loc', form('m'), 'dużym'],
		['duży', 'nom', form('n'), 'duże'],
		['duży', 'gen', form('f'), 'dużej'],
		['duża', 'nom', form('m'), 'duży'],
		['czerwony', 'acc', form('m', true), 'czerwonego'],
		['czerwony', 'acc', form('m'), 'czerwony'],
		['wielki', 'gen', form('m'), 'wielkiego'],
		['wielki', 'nom', form('f'), 'wielka'],
		['tani', 'gen', form('f'), 'taniej'],
		['głupi', 'nom', form('n'), 'głupie'],
		['mały', 'ins', form('f', false, true), 'małymi'],
		['mały', 'nom', form('m', true, true, true), 'mali'],
		['dobry', 'nom', form('m', true, true, true), 'dobrzy'],
		['wysoki', 'nom', form('m', true, true, true), 'wysocy'],
		['zmęczony', 'nom', form('m', true, true, true), 'zmęczeni'],
		['duży', 'acc', form('m', true, true, true), 'dużych'],
		['duży', 'acc', form('f', true, true), 'duże'],
	] as [string, Case, NounForm, string][])('%s in %s → %s', (a, c, f, out) => expect(declineAdjective(a, c, f)).toBe(out));

	it('keeps titles with a comma whole', () => {
		expect(CATEGORIES.piosenka.words).toContain('„Jadą, jadą misie”');
	});

	it('knows genders and plurals', () => {
		expect(genderOf('krowa')).toBe('f');
		expect(genderOf('kot')).toBe('m');
		expect(genderOf('okno')).toBe('n');
		expect(genderOf('noc')).toBe('f');
		expect(genderOf('miłość')).toBe('f');
		expect(genderOf('gość')).toBe('m');
		expect(genderOf('tata')).toBe('m');
		expect(genderOf('artysta')).toBe('m');
		expect(genderOf('zwierzę')).toBe('n');
		expect(pluralOf('kot')).toBe('koty');
		expect(pluralOf('pies')).toBe('psy');
		expect(pluralOf('krzesło')).toBe('krzesła');
		expect(pluralOf('słoń')).toBe('słonie');
		expect(pluralOf('złota rybka')).toBe('złote rybki');
		expect(pluralOf('dziecko')).toBe('dzieci');
		expect(pluralOf('człowiek')).toBe('ludzie');
		expect(pluralOf('lekarz', true)).toBe('lekarze');
		expect(pluralOf('policjant', true)).toBe('policjanci');
		expect(pluralOf('strażak', true)).toBe('strażacy');
		expect(pluralOf('nauczycielka', true)).toBe('nauczycielki');
		expect(pluralOf('Zakopane')).toBe('Zakopane');
	});
});

describe('Polish blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'pl')).toBe(category.hint);
			expect(getPromptFill(label, 'pl')).not.toBe('');
		}
	});

	it('knows the fixed labels', () => {
		for (const label of ['Przymiotnik', 'Rzeczownik', 'Imię', 'Czasownik', 'Miejsce', 'Zwierzę', 'Liczba']) expect(getPromptDescription(label, 'pl')).not.toBe('');
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('Zwierzę 1', 'pl')).toBe(CATEGORIES.zwierzę.hint);
		expect(getPromptDescription('zwierze', 'pl')).toBe(CATEGORIES.zwierzę.hint);
		expect(getPromptDescription('Twoje ulubione jedzenie', 'pl')).toBe(CATEGORIES.jedzenie.hint);
		expect(getPromptDescription('Rzecz', 'pl')).toBe(CATEGORIES.rzeczownik.hint);
		expect(getPromptDescription('Imię dziewczynki', 'pl')).toBe(CATEGORIES['imię żeńskie'].hint);
		expect(getPromptDescription('Praca', 'pl')).toBe(CATEGORIES.zawód.hint);
		expect(getPromptDescription('Animal', 'pl')).toBe(CATEGORIES.zwierzę.hint);
		expect(getPromptDescription('Xyzzy', 'pl')).toBe('');
		expect(getPromptDescription('Zwierzęta', 'pl')).toContain('W liczbie mnogiej');
		expect(getPromptDescription('Zwierzę w l.mn.', 'pl')).toContain('W liczbie mnogiej, np. słonie, żyrafy i pandy.');
		expect(getPromptDescription('Imię w l.mn.', 'pl')).toBe(CATEGORIES.imię.hint);
	});

	it('fills plural blanks with plurals', () => {
		const words = new Set(CATEGORIES['zawód'].words.map((w) => pluralOf(w, true)));
		for (let i = 0; i < 20; i++) expect(words).toContain(getPromptFill('Zawód w l.mn.', 'pl'));
	});
});

describe('Polish stories', () => {
	it('declines nouns after prepositions', () => {
		expect(story('Spotkaliśmy się w (Miejsce).', 'szkoła')).toBe('Spotkaliśmy się w szkole.');
		expect(story('Przyszedł z (Zwierzę).', 'kot')).toBe('Przyszedł z kotem.');
		expect(story('Prezent dla (Członek rodziny).', 'babcia')).toBe('Prezent dla babci.');
		expect(story('Idę do (Imię męskie).', 'Bartek')).toBe('Idę do Bartka.');
		expect(story('Rozmawialiśmy o (Zwierzę).', 'pies')).toBe('Rozmawialiśmy o psie.');
		expect(story('Kot śpi pod (Mebel).', 'stół')).toBe('Kot śpi pod stołem.');
		expect(story('Dzięki (Zawód) wszystko się udało.', 'strażak')).toBe('Dzięki strażakowi wszystko się udało.');
		expect(story('Szliśmy przez (Miejsce).', 'las')).toBe('Szliśmy przez las.');
		expect(story('Mieszka w (Miasto).', 'Kraków')).toBe('Mieszka w Krakowie.');
		expect(story('Jedziemy do (Miasto).', 'Zakopane')).toBe('Jedziemy do Zakopanego.');
		expect(story('Mieszka w (Miasto).', 'Zakopane')).toBe('Mieszka w Zakopanem.');
		expect(story('Wrócił z {d}(Kraj).', 'Egipt')).toBe('Wrócił z Egiptu.');
		expect(story('Nad (Miejsce) świeci słońce.', 'Bałtyk')).toBe('Nad Bałtykiem świeci słońce.');
		expect(story('Gra na (Instrument muzyczny).', 'skrzypce')).toBe('Gra na skrzypcach.');
		expect(story('W (Miasto) pada.', 'Tokio')).toBe('W Tokio pada.');
	});

	it('writes w/we and z/ze as Polish needs', () => {
		expect(story('Mieszka w (Miasto).', 'Wrocław')).toBe('Mieszka we Wrocławiu.');
		expect(story('W (Kraj) jest ciepło.', 'Włochy')).toBe('We Włoszech jest ciepło.');
		expect(story('We (Kraj) jest ciepło.', 'Polska')).toBe('W Polsce jest ciepło.');
		expect(story('Spotkamy się w {b}(Dzień tygodnia).', 'wtorek')).toBe('Spotkamy się we wtorek.');
		expect(story('Spotkamy się w {b}(Dzień tygodnia).', 'środa')).toBe('Spotkamy się w środę.');
		expect(story('Wrócił z {d}(Budynek).', 'szkoła')).toBe('Wrócił ze szkoły.');
		expect(story('Tańczy z (Zwierzę).', 'słoń')).toBe('Tańczy ze słoniem.');
		expect(story('Walczy z (Mebel).', 'szafa')).toBe('Walczy z szafą.');
		expect(story('Ze (Zwierzę) jest wesoło.', 'kot')).toBe('Z kotem jest wesoło.');
	});

	it('uses "na" for places that take it', () => {
		expect(story('Byliśmy w (Miejsce).', 'plaża')).toBe('Byliśmy na plaży.');
		expect(story('Jedziemy do (Miejsce).', 'działka')).toBe('Jedziemy na działkę.');
		expect(story('Jedziemy do (Miejsce).', 'Mazury')).toBe('Jedziemy na Mazury.');
		expect(story('Byliśmy w (Miejsce).', 'Mazury')).toBe('Byliśmy na Mazurach.');
		expect(story('W (Kraj) jest zimno.', 'Węgry')).toBe('Na Węgrzech jest zimno.');
		expect(story('Jedziemy w {b}(Miejsce).', 'góry')).toBe('Jedziemy w góry.');
		expect(story('Jedziemy do (Miejsce).', 'szkoła')).toBe('Jedziemy do szkoły.');
	});

	it('follows markers and hides them', () => {
		expect(story('Zjadł {b}(Jedzenie).', 'kiełbasa')).toBe('Zjadł kiełbasę.');
		expect(story('Zjadł {b}(Jedzenie).', 'pączek')).toBe('Zjadł pączka.');
		expect(story('Zobaczyłem {b}(Zwierzę).', 'kot')).toBe('Zobaczyłem kota.');
		expect(story('Zobaczyłem {b}(Rzeczownik).', 'stół')).toBe('Zobaczyłem stół.');
		expect(story('Zobaczyłem {b}(Rzeczownik).', 'pies')).toBe('Zobaczyłem psa.');
		expect(story('Nie mam {d}(Rzeczownik).', 'parasol')).toBe('Nie mam parasola.');
		expect(story('Dał {c}(Imię męskie) prezent.', 'Jerzy')).toBe('Dał Jerzemu prezent.');
		expect(story('Chce zostać {n}(Zawód).', 'kosmonauta')).toBe('Chce zostać kosmonautą.');
		expect(story('Kocham cię, {w}(Imię żeńskie)!', 'Kasia')).toBe('Kocham cię, Kasiu!');
		expect(story('Cześć, {w}(Członek rodziny)!', 'dziadek')).toBe('Cześć, dziadku!');
		expect(story('Tańczymy {b}(Taniec).', 'polonez')).toBe('Tańczymy poloneza.');
		expect(story('Gramy w {b}(Sport).', 'piłka nożna')).toBe('Gramy w piłkę nożną.');
		expect(story('Jedzie do pracy {n}(Pojazd).', 'tramwaj')).toBe('Jedzie do pracy tramwajem.');
		expect(story('Wrócił z {d}(Miejsce).', 'plaża')).toBe('Wrócił z plaży.');
		expect(story('Jedziemy w {b}(Miejsce).', 'plaża')).toBe('Jedziemy na plażę.');
		expect(story('Leży na (Rzeczownik w l.mn.).', 'poduszki')).toBe('Leży na poduszkach.');
		expect(story('Zjadł {b}(Jedzenie).')).toBe('Zjadł Jedzenie.');
		expect(previewSegments(plLib('Zjadł {b}(Jedzenie) rano w {ms}(Miejsce).'))).toEqual(['Zjadł ', null, ' rano w ', null, '.']);
	});

	it('declines plurals', () => {
		expect(story('Bawię się z (Zwierzę w l.mn.).', 'koty')).toBe('Bawię się z kotami.');
		expect(story('Myślę o (Zawód w l.mn.).', 'lekarze')).toBe('Myślę o lekarzach.');
		expect(story('Widzę {b}(Zawód w l.mn.).', 'policjanci')).toBe('Widzę policjantów.');
		expect(story('Widzę {b}(Zwierzę w l.mn.).', 'psy')).toBe('Widzę psy.');
		expect(story('(Przymiotnik) (Zawód w l.mn.) tańczą.', 'mały', 'strażacy')).toBe('mali strażacy tańczą.');
		expect(story('(Przymiotnik) (Zwierzę w l.mn.) tańczą.', 'mały', 'psy')).toBe('małe psy tańczą.');
		expect(story('Lepimy {b}(Jedzenie).', 'pierogi')).toBe('Lepimy pierogi.');
		expect(story('Bawię się z (Zwierzę w l.mn.).', 'kot')).toBe('Bawię się z kotem.');
	});

	it('makes adjectives agree', () => {
		expect(story('o (Przymiotnik) (Zwierzę)', 'duży', 'krowa')).toBe('o dużej krowie');
		expect(story('Była tam (Przymiotnik) (Zwierzę).', 'czerwony', 'krowa')).toBe('Była tam czerwona krowa.');
		expect(story('z (Przymiotnik) (Przymiotnik 2) (Zwierzę)', 'niebieski', 'gruby', 'kot')).toBe('z niebieskim grubym kotem');
		expect(story('Zakłada {b}(Przymiotnik) (Ubranie).', 'śmierdzący', 'kurtka')).toBe('Zakłada śmierdzącą kurtkę.');
		expect(story('Spotyka {b}(Przymiotnik) (Baśniowe stworzenie).', 'wielki', 'smok')).toBe('Spotyka wielkiego smoka.');
		expect(story('w (Kolor) (Pojazd)', 'zielony', 'tramwaj')).toBe('w zielonym tramwaju');
		expect(story('(Zwierzę) jest bardzo (Przymiotnik).', 'krowa', 'gruby')).toBe('krowa jest bardzo gruba.');
		expect(story('(Zawód w l.mn.) są (Uczucie).', 'lekarze', 'szczęśliwy')).toBe('lekarze są szczęśliwi.');
		expect(story('Do kuchni wchodzi (Zwierzę).', 'krowa')).toBe('Do kuchni wchodzi krowa.');
	});

	it('leaves names of famous people and odd answers alone', () => {
		expect(story('Przyszedł z (Sławna osoba).', 'Robert Lewandowski')).toBe('Przyszedł z Robert Lewandowski.');
		expect(story('Rozmawiał z (Zwierzę).', 'T-Rex 3000')).toBe('Rozmawiał z T-Rex 3000.');
		expect(story('Jest w (Miejsce).', 'IKEA')).toBe('Jest w IKEA.');
	});
});

describe('Polish "że" before a blank', () => {
	it('is not read as "ze"', () => {
		expect(story('Okazało się, że (Imię męskie) uciekł.', 'Kuba')).toBe('Okazało się, że Kuba uciekł.');
		expect(story('Idę ze (Zwierzę).', 'kot')).toBe('Idę z kotem.');
	});
});
