// Game rules for Polish stories: what a blank asks for, its hint and wand words, and declining the answers into the case the sentence needs.
// Players type nouns and adjectives in the nominative; the game declines them ("w (Miejsce)" with "szkoła" → "w szkole", "z (Zwierzę)" with
// "kot" → "z kotem", "o (Przymiotnik) (Zwierzę)" with "duży", "krowa" → "o dużej krowie").
//
// The case comes from the preposition right before the blank (w/we, na, o, przy, po: locative; z/ze, nad, pod, przed, między, za: instrumental;
// do, od, bez, dla, u, obok, koło, około, podczas, zamiast, oprócz, wśród…: genitive; ku, dzięki, przeciw: dative; przez: accusative), or from
// a marker the author writes right before it, which isn't shown: {m} mianownik (nominative), {d} dopełniacz (genitive: "z {d}(Miasto)" =
// from), {c} celownik (dative), {b} biernik (accusative: "zjadł {b}(Jedzenie)", "jedzie w {b}(Miejsce)"), {n} narzędnik (instrumental),
// {ms} miejscownik (locative), {w} wołacz (vocative). "w"/"z" become "we"/"ze" where Polish needs it (we Wrocławiu, ze szkoły), and places
// that take "na" get it: "w (Miejsce)" with "plaża" → "na plaży", "do (Miejsce)" with "działka" → "na działkę".
import type { StorySegment } from '../lib';
import { ACC_AS_GEN, declineAdjective, declineNoun, genderOf, headWord, isAdjective, looksPlural, looksVirile, pluralOf, PLURAL_ONLY, type Case, type NounForm } from './inflect';
import { CATEGORIES, type Category } from './words';

/** Lowercase without Polish diacritics, so "zwierze" finds "zwierzę". */
const fold = (s: string) =>
	s
		.toLowerCase()
		.replace(/[ąćęłńóśźż]/g, (ch) => ({ ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z' })[ch] ?? ch);
const FOLDED: Record<string, Category & { key: string }> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), { ...c, key: k }]));

/** Ways of writing a word type, mapped to a category (folded): "rzecz" → "rzeczownik", "praca" → "zawód". */
const ALIASES: [RegExp, string][] = [
	[/^(przym|opis|jaki|jaka|jakie|cecha)$/, 'przymiotnik'],
	[/^(rzecz|przedmiot|obiekt|cos|rzecz codzienna)$/, 'rzeczownik'],
	[/^(czynnosc|bezokolicznik|co robic|czasownik w bezokoliczniku)$/, 'czasownik'],
	[/^(jak|w jaki sposob|przysl)$/, 'przyslowek'],
	[/^(imie chlopca|imie mezczyzny|chlopiec|mezczyzna|meskie imie)$/, 'imie meskie'],
	[/^(imie dziewczynki|imie kobiety|dziewczynka|kobieta|zenskie imie)$/, 'imie zenskie'],
	[/^(ksywka|przezwisko|imie osoby|osoba|imie zwierzaka)$/, 'imie'],
	[/^(lokalizacja|lokal|gdzies)$/, 'miejsce'],
	[/^(miejscowosc|miasteczko)$/, 'miasto'],
	[/^(panstwo)$/, 'kraj'],
	[/^(zwierzak|zwierzatko)$/, 'zwierze'],
	[/^(pupil|zwierzak domowy)$/, 'zwierze domowe'],
	[/^(potwor|stwor|stworek|stworzenie|postac z bajki|istota fantastyczna|stworzenie fantastyczne|fantastyczne stworzenie)$/, 'basniowe stworzenie'],
	[/^(danie|potrawa|posilek|jedzonko)$/, 'jedzenie'],
	[/^(slodycz|slodkosc|ciasto|ciastko)$/, 'deser'],
	[/^(picie)$/, 'napoj'],
	[/^(emocja|nastroj)$/, 'uczucie'],
	[/^(praca|profesja)$/, 'zawod'],
	[/^(odglos|onomatopeja)$/, 'dzwiek'],
	[/^(czesc garderoby|ciuch|ubior|element garderoby)$/, 'ubranie'],
	[/^(cyfra|ilosc)$/, 'liczba'],
	[/^(bohater)$/, 'superbohater'],
	[/^(postac z historii|bohater historyczny|historyczna postac)$/, 'postac historyczna'],
	[/^(celebryta|celebrytka|gwiazda|piosenkarz|piosenkarka|aktor|aktorka|sportowiec|znana osoba|slawny czlowiek|slawna postac|youtuber)$/, 'slawna osoba'],
	[/^(organ)$/, 'czesc ciala'],
	[/^(srodek transportu|samochod|wehikul)$/, 'pojazd'],
	[/^(czas|czas trwania|ile czasu|odcinek czasu|przedzial czasu)$/, 'okres czasu'],
	[/^(utwor|tytul piosenki)$/, 'piosenka'],
	[/^(kino|bajka|kreskowka)$/, 'film'],
	[/^(serial|program|program tv|audycja)$/, 'program telewizyjny'],
	[/^(firma)$/, 'marka'],
	[/^(lekcja|przedmiot w szkole)$/, 'przedmiot szkolny'],
	[/^(zmyslone slowo|dziwne slowo|glupie slowo|wymyslone slowo)$/, 'smieszne slowo'],
	[/^(wykrzyknik|wykrzyknienie)$/, 'okrzyk'],
	[/^(pasja|zainteresowanie)$/, 'hobby'],
	[/^(robak|robaczek)$/, 'owad'],
	[/^(dom|budowla)$/, 'budynek'],
	[/^(pokoj)$/, 'pomieszczenie'],
	[/^(dyscyplina|gra|dyscyplina sportowa)$/, 'sport'],
	[/^(dolegliwosc)$/, 'choroba'],
	[/^(krewny|krewna|ktos z rodziny)$/, 'czlonek rodziny'],
	[/^(instrument)$/, 'instrument muzyczny'],
	[/^(warzywko)$/, 'warzywo'],
	[/^(owocek)$/, 'owoc'],
	[/^(ptaszek)$/, 'ptak'],
	[/^(rybka)$/, 'ryba'],
	[/^(dzien)$/, 'dzien tygodnia'],
];

/** English word types, for Polish stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'przymiotnik',
	noun: 'rzeczownik',
	verb: 'czasownik',
	adverb: 'przysłówek',
	name: 'imię',
	'boy name': 'imię męskie',
	'girl name': 'imię żeńskie',
	'last name': 'nazwisko',
	place: 'miejsce',
	animal: 'zwierzę',
	food: 'jedzenie',
	number: 'liczba',
	color: 'kolor',
	colour: 'kolor',
	'body part': 'część ciała',
	city: 'miasto',
	country: 'kraj',
	feeling: 'uczucie',
	emotion: 'uczucie',
	occupation: 'zawód',
	job: 'zawód',
	sound: 'dźwięk',
	'article of clothing': 'ubranie',
	clothing: 'ubranie',
	weather: 'pogoda',
	superhero: 'superbohater',
	'historical figure': 'postać historyczna',
	celebrity: 'sławna osoba',
	fruit: 'owoc',
	vegetable: 'warzywo',
	vehicle: 'pojazd',
	exclamation: 'okrzyk',
	beverage: 'napój',
	drink: 'napój',
	insect: 'owad',
	room: 'pomieszczenie',
	building: 'budynek',
	furniture: 'mebel',
	toy: 'zabawka',
	tool: 'narzędzie',
	bird: 'ptak',
	fish: 'ryba',
	pet: 'zwierzę domowe',
	monster: 'baśniowe stworzenie',
	sport: 'sport',
	disease: 'choroba',
	dessert: 'deser',
	candy: 'deser',
	movie: 'film',
	song: 'piosenka',
	'tv show': 'program telewizyjny',
	planet: 'planeta',
	month: 'miesiąc',
	'day of the week': 'dzień tygodnia',
	weekday: 'dzień tygodnia',
	letter: 'litera',
	word: 'słowo',
	'silly word': 'śmieszne słowo',
	instrument: 'instrument muzyczny',
	material: 'materiał',
	relative: 'członek rodziny',
	brand: 'marka',
	dance: 'taniec',
	hobby: 'hobby',
	'school subject': 'przedmiot szkolny',
	'period of time': 'okres czasu',
	'amount of time': 'okres czasu',
};

/** Plural word types written as a plural noun (folded), mapped to their singular. */
const PLURAL_LABELS: Record<string, string> = { zwierzeta: 'zwierzę', rzeczy: 'rzeczownik', przedmioty: 'rzeczownik', rzeczowniki: 'rzeczownik', ptaki: 'ptak', ryby: 'ryba', owady: 'owad', owoce: 'owoc', warzywa: 'warzywo', desery: 'deser', slodycze: 'deser', zabawki: 'zabawka', narzedzia: 'narzędzie', zawody: 'zawód', 'czlonkowie rodziny': 'członek rodziny', krewni: 'członek rodziny', miejsca: 'miejsce', budynki: 'budynek', meble: 'mebel', pojazdy: 'pojazd', ubrania: 'ubranie', potwory: 'baśniowe stworzenie', stworzenia: 'baśniowe stworzenie', 'basniowe stworzenia': 'baśniowe stworzenie', napoje: 'napój', instrumenty: 'instrument muzyczny', 'czesci ciala': 'część ciała', 'zwierzeta domowe': 'zwierzę domowe', pomieszczenia: 'pomieszczenie' };

// Words around a word type that don't change what is asked for: "Jakieś zwierzę", "Twoje ulubione jedzenie", "Jeszcze jedno imię".
const FILLER = /^(jakies|jakis|jakas|dowolne|dowolny|dowolna|twoje|twoj|twoja|ulubione|ulubiony|ulubiona|jeszcze jedno|jeszcze jeden|jeszcze jedna|jeszcze|inne|inny|inna|kolejne|kolejny|kolejna|the|a|an|your|same|random|another)\s+/;

/** Word types with no sensible plural: names, cities, countries, planets, months. */
const SINGULAR_ONLY = new Set(['imię', 'imię męskie', 'imię żeńskie', 'miasto', 'kraj', 'planeta', 'miesiąc']);

interface PromptInfo {
	category: Category & { key: string };
	plural: boolean;
}

function tidy(prompt: string): string {
	let t = fold(prompt)
		.replace(/\//g, ' ')
		.replace(/[0-9()[\]{}"„”«»#:!?.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		if (FOLDED[t] || ENGLISH[t]) break;
		t = t.replace(FILLER, '');
	}
	return t;
}

function keyFor(t: string): string | null {
	if (FOLDED[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias && FOLDED[alias]) return alias;
	const english = ENGLISH[t] && fold(ENGLISH[t]);
	return english && FOLDED[english] ? english : null;
}

/** "Zwierzę w l.mn.", "zwierzę w liczbie mnogiej", "Zwierzęta": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	const m = t.match(/^(.+?) (w )?(l mn|lmn|lm|liczbie mnogiej|liczba mnoga|mn|plural)$/) ?? t.match(/^(?:plural|duzo|kilka|wiele) (.+)$/);
	if (m) return PLURAL_LABELS[m[1]] ?? m[1];
	return PLURAL_LABELS[t] ?? null;
}

function promptInfo(prompt: string): PromptInfo | null {
	let t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	let plural = false;
	if (!keyFor(t)) {
		const base = parsePlural(t);
		if (base) {
			plural = true;
			t = tidy(base);
		}
	}
	let key = keyFor(t);
	const words = t.split(' ');
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
	if (!key) return null;
	return { category: FOLDED[key], plural: plural && FOLDED[key].kind === 'noun' && !SINGULAR_ONLY.has(FOLDED[key].key) };
}

const shape = (word: string, info: PromptInfo) => (info.plural && !PLURAL_ONLY.has(word.toLowerCase()) ? pluralOf(word, !!info.category.person) : word);

/** Help text for a blank: "Zwierzę: słoń, żyrafa, jeż.", or for a plural one "Zwierzę. W liczbie mnogiej, np. …". */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	if (!info.plural) return info.category.hint;
	const examples = info.category.words.slice(0, 3).map((w) => shape(w, info));
	return `${info.category.hint.replace(/:.*$/, '')}. W liczbie mnogiej, np. ${examples.slice(0, -1).join(', ')} i ${examples.at(-1)}.`;
}

/** A random wand word in the form the blank asks for. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

/** Hidden case markers written right before a blank. */
const MARKER = /\{(?:ms|m|d|c|b|n|w)\}/g;
const MARKER_END = /\{(ms|m|d|c|b|n|w)\}\s*$/;
const MARKER_CASE: Record<string, Case> = { m: 'nom', d: 'gen', c: 'dat', b: 'acc', n: 'ins', ms: 'loc', w: 'voc' };
const PREPOSITION_CASE: [RegExp, Case][] = [
	[/^(do|od|ode|bez|beze|dla|u|obok|kolo|kolo|okolo|podczas|zamiast|oprocz|procz|wsrod|sposrod|spod|spode|zza|sprzed|znad|naprzeciwko|naprzeciw|wokol|dookola|wedlug|blisko|wzdluz|sponad|spoza|zamiast|posrod|srodkiem)$/, 'gen'],
	[/^(ku|dzieki|przeciw|przeciwko|wbrew)$/, 'dat'],
	[/^(przez|przeze|poprzez)$/, 'acc'],
	[/^(z|ze|nad|nade|pod|pode|przed|przede|miedzy|pomiedzy|za|poza)$/, 'ins'],
	[/^(w|we|na|o|przy|po)$/, 'loc'],
];

/** The case for a blank, from a marker or the preposition right before it; the preposition; the text with the marker taken out. */
function caseBefore(text: string): { case: Case; preposition: string | null; marked: boolean; text: string } {
	const marker = text.match(MARKER_END);
	const clean = text.replace(MARKER, '');
	const word = clean.match(/(?:^|[^\p{L}])(\p{L}+)\s+$/u)?.[1];
	// Folding drops diacritics, so "że" (that) would read as "ze" (with); it isn't a preposition.
	const preposition = word && word.toLowerCase() !== 'że' ? fold(word) : null;
	if (marker) return { case: MARKER_CASE[marker[1]], preposition, marked: true, text: clean };
	const found = preposition ? PREPOSITION_CASE.find(([re]) => re.test(preposition))?.[1] : undefined;
	return { case: found ?? 'nom', preposition: found ? preposition : null, marked: false, text: clean };
}

/** Places that take "na" rather than "w"/"do": "na plaży", "na działkę", "na Mazurach", "na Węgrzech". */
const NA_PLACES = new Set(
	'plaża, stadion, lodowisko, poczta, dworzec, rynek, targ, wieś, działka, koncert, plac zabaw, plac, mazury, hel, węgry, litwa, łotwa, słowacja, ukraina, białoruś, kuba, malta, islandia, sycylia, kreta, cypr, madagaskar, filipiny, hawaje, bahamy, malediwy, jamajka, alaska, grenlandia, korsyka, sardynia, księżyc, mars, wenus, ziemia, strych, balkon, uniwersytet, lotnisko, wesele, urodziny, imieniny, łąka, pole, ulica, podwórko, boisko, przystanek, festyn, wycieczka, lekcja, przerwa, korytarz, dach, wyspa, wawel, kasprowy wierch, giewont, rysy, śnieżka, ślub, komisariat, budowa, kolonie, obóz, basen, kemping, biwak, polana, molo, peron, dyskoteka, zabawa, bal, impreza, stacja benzynowa, stok, sanki, łyżwy, narty, Księżyc'
		.split(', ')
		.map((w) => w.toLowerCase()),
);
const takesNa = (answer: string) => {
	const a = answer.trim().toLowerCase();
	return NA_PLACES.has(a) || NA_PLACES.has(headWord(a));
};

/** "ze" before s, z, ś, ź, ż or sz followed by a consonant: "ze szkoły", "ze słoniem", "ze zwierzęciem", but "z szafą", "z kotem". */
const needsZe = (a: string) => {
	const rest = a.replace(/^(sz|[szśźż])/, '');
	return rest !== a && !!rest && !/^[aąeęioóuy]/.test(rest);
};

/** "w (Miasto)" with "Wrocław" → "we Wrocławiu"; "z (Zwierzę)" with "słoń" → "ze słoniem"; "w (Miejsce)" with "plaża" → "na plaży". */
function fixPreposition(text: string, next: string, na: boolean): string {
	const a = next.trim().toLowerCase();
	return text
		.replace(/(^|[^\p{L}])([Ww])[Ee]?(\s+)$/u, (_, before: string, w: string, space: string) => (na ? `${before}${w === 'W' ? 'N' : 'n'}a${space}` : `${before}${w}${/^[wf][^aąeęioóuy]/.test(a) ? 'e' : ''}${space}`))
		.replace(/(^|[^\p{L}])([Dd])o(\s+)$/u, (m, before: string, d: string, space: string) => (na ? `${before}${d === 'D' ? 'N' : 'n'}a${space}` : m))
		.replace(/(^|[^\p{L}])([Zz])[Ee]?(\s+)$/u, (_, before: string, z: string, space: string) => `${before}${z}${needsZe(a) ? 'e' : ''}${space}`);
}

/** Animals and other living things a player might type for any noun blank: "pies" in (Rzeczownik) is still "widzę psa". */
const ANIMATE = new Set(
	Object.values(CATEGORIES)
		.filter((c) => c.animate)
		.flatMap((c) => c.words.map((w) => headWord(w).toLowerCase())),
);

/**
 * Declines the answers into the cases the story needs, in place:
 * - "w (Miejsce)" with "szkoła" → "w szkole"; "zjadł {b}(Jedzenie)" with "kiełbasa" → "zjadł kiełbasę"; "z (Zwierzę)" with "pies" → "z psem".
 * - "(Przymiotnik) (Zwierzę)" agree: "o (Przymiotnik) (Zwierzę)" with "duży", "krowa" → "o dużej krowie".
 * - "(Zwierzę) jest bardzo (Przymiotnik)" with "krowa", "gruby" → "krowa jest bardzo gruba".
 * - "w"/"z" become "we"/"ze" where needed, and "w"/"do" become "na" for places like "plaża"; the {b}-style markers never show.
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	const infoAt = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
	};
	const isNoun = (info: PromptInfo | null | undefined) => info?.category.kind === 'noun';
	const formOf = (i: number): NounForm | null => {
		const info = infoAt(i);
		if (!info || !isNoun(info)) return null;
		const head = headWord(segments[i].text);
		const lower = head.toLowerCase();
		const key = info.category.key;
		const person = !!info.category.person;
		// A plural blank answered with a clear singular ("kot", "okno") is declined as the singular it is.
		const plural = (info.plural ? !/([^aąeęioóuy]|[oę]|um)$/i.test(head) : looksPlural(head)) || PLURAL_ONLY.has(segments[i].text.trim().toLowerCase());
		const named = key === 'imię męskie' ? 'm' : key === 'imię żeńskie' ? 'f' : null;
		const gender = plural ? (person && looksVirile(head) ? 'm' : 'f') : (named ?? genderOf(head));
		const animate = !!info.category.animate || ANIMATE.has(lower) || ACC_AS_GEN.has(lower);
		return { gender, plural, animate, person, genA: key === 'miasto' ? true : key === 'kraj' ? false : undefined };
	};
	const cases: (Case | null)[] = segments.map(() => null);
	// "w (Miejsce)" / "do (Miejsce)" with a place that takes "na".
	const nas: boolean[] = segments.map(() => false);

	// Cases from markers and prepositions, before anything changes the text.
	for (let i = 1; i < segments.length; i += 2) {
		let j = i - 1;
		// Adjective blanks before a noun share its case; the case comes from the text before the first of them.
		while (j >= 2 && /^\s+$/.test(segments[j].text) && infoAt(j - 1)?.category.kind === 'adjective') j -= 2;
		// An adjective right before a noun blank takes the noun's case: leave the marker before it for the noun.
		const beforeNoun = infoAt(i)?.category.kind === 'adjective' && /^\s+$/.test(segments[i + 1]?.text ?? 'x') && (infoAt(i + 2)?.category.kind === 'noun' || infoAt(i + 2)?.category.kind === 'adjective');
		if (!infoAt(i) || beforeNoun || segments[j]?.kind !== 'text') continue;
		const { case: c, preposition, marked, text } = caseBefore(segments[j].text);
		segments[j].text = text;
		cases[i] = c;
		if (isNoun(infoAt(i)) && takesNa(segments[i].text)) {
			if ((preposition === 'w' || preposition === 'we') && (c === 'loc' || c === 'acc')) nas[i] = true;
			if (preposition === 'do' && c === 'gen' && !marked) {
				nas[i] = true;
				cases[i] = 'acc';
			}
		}
	}
	for (const s of segments) if (s.kind === 'text') s.text = s.text.replace(MARKER, '');

	for (let i = 1; i < segments.length; i += 2) {
		const form = formOf(i);
		if (!form) continue;
		const c = cases[i] ?? 'nom';
		const info = infoAt(i)!;
		const answer = segments[i].text;
		// Men's names in -y/-i decline like adjectives: "Jerzy" → "Jerzego".
		const adjectival = !form.plural && form.gender === 'm' && /^imi/.test(info.category.key) && /[yi]$/.test(answer.trim()) && !/\s/.test(answer.trim());
		segments[i].text = adjectival ? declineAdjective(answer, c, form) : declineNoun(answer, c, form);
		let j = i - 1;
		while (j >= 2 && /^\s+$/.test(segments[j].text) && infoAt(j - 1)?.category.kind === 'adjective') {
			segments[j - 1].text = segments[j - 1].text.replace(/[\p{L}]+$/u, (w) => (isAdjective(w) ? declineAdjective(w, c, form) : w));
			j -= 2;
		}
		if (segments[j]?.kind === 'text') segments[j].text = fixPreposition(segments[j].text, segments[j + 1].text, nas[i]);
	}

	// A predicative adjective after its subject: "(Zwierzę) jest bardzo (Przymiotnik)", "(Zwierzęta) są (Przymiotnik)".
	for (let i = 3; i < segments.length; i += 2) {
		if (infoAt(i)?.category.kind !== 'adjective') continue;
		if (/^\s+$/.test(segments[i + 1]?.text ?? 'x') && isNoun(infoAt(i + 2))) continue;
		if (!/^\s+(?:jest|są|—|-)\s+(?:(?:bardzo|taki|taka|takie|tacy|strasznie|okropnie|niesamowicie|naprawdę|zupełnie|całkiem|trochę|ogromnie|wyjątkowo|niezwykle|okropnie|potwornie|cały|cała|całe)\s+)*$/u.test(segments[i - 1].text)) continue;
		const subject = formOf(i - 2);
		if (subject && (cases[i - 2] ?? 'nom') === 'nom') segments[i].text = segments[i].text.replace(/[\p{L}]+$/u, (w) => (isAdjective(w) ? declineAdjective(w, 'nom', subject) : w));
	}
}

/** Takes the hidden case markers out of story text that is shown without the answers, like card previews. */
export const clean = (text: string) => text.replace(MARKER, '');

export { CATEGORIES };
