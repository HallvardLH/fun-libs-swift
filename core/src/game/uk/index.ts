// Game rules for Ukrainian stories: what a blank asks for, its hint and wand words, and declining the answers into the case the sentence needs.
// Players type nouns and adjectives in the nominative; the game declines them ("у (Місце)" with "школа" → "у школі", "з (Тварина)" with
// "кіт" → "з котом", "(Прикметник) (Тварина)" after "з" with "великий", "кішка" → "з великою кішкою").
//
// The case comes from the preposition right before the blank (у/в, на, по, при: locative; з/із/зі, над, під, перед, між, за: instrumental;
// до, від, без, для, біля, після, коло, серед, замість, крім, протягом…: genitive; про, через, крізь, повз: accusative; завдяки: dative),
// or from a marker the author writes right before it, which isn't shown: {н} nominative, {р} genitive, {д} dative, {з} accusative
// ("з'їв {з}(Їжа)", "поїхав у {з}(Місто)"), {о} instrumental, {м} locative, {к} vocative ("Привіт, {к}(Ім'я)!" → "Привіт, Олено!").
// The game also picks у or в and з, із or зі from the sounds around them ("у школі", "в Одесі", "зі школи", "із села"), and на for places
// that take it ("у (Місце)" with "пляж" → "на пляжі").
import type { StorySegment } from '../lib';
import { declineAdjective, declineNoun, genderOf, isAdjective, looksPlural, MASCULINE_A, norm, pluralOf, PLURAL_ONLY, type Case, type NounForm } from './inflect';
import { CATEGORIES, type Category } from './words';

const fold = (s: string) => norm(s).replace(/ґ/g, 'г');
const FOLDED: Record<string, Category & { key: string }> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), { ...c, key: k }]));

/** Ways of writing a word type, mapped to a category (folded): "річ" → "іменник", "робота" → "професія". */
const ALIASES: [RegExp, string][] = [
	[/^(прикм|прикметн|опис|який|яка|яке)$/, 'прикметник'],
	[/^(ім|іменн|предмет|річ|штука|об'єкт|щось|що-небудь)$/, 'іменник'],
	[/^(дія|інфінітив|що робити)$/, 'дієслово'],
	[/^(як|присл)$/, 'прислівник'],
	[/^(ім'я хлопчика|ім'я хлопця|ім'я чоловіка|хлопчик|хлопець|чоловік|чоловіче)$/, "чоловіче ім'я"],
	[/^(ім'я дівчинки|ім'я дівчини|ім'я жінки|дівчинка|дівчина|жінка|жіноче)$/, "жіноче ім'я"],
	[/^(імя|кличка|прізвисько|ім'я людини)$/, "ім'я"],
	[/^(локація|місце дії|місцевість)$/, 'місце'],
	[/^(населений пункт|містечко|село)$/, 'місто'],
	[/^(держава)$/, 'країна'],
	[/^(звір|звірятко|звірина)$/, 'тварина'],
	[/^(улюбленець|домашній улюбленець|свійська тварина)$/, 'домашня тварина'],
	[/^(пташка)$/, 'птах'],
	[/^(чудовисько|монстр|міфічна істота|істота|нечисть)$/, 'казкова істота'],
	[/^(страва|продукт|харчі)$/, 'їжа'],
	[/^(десерт|солодке|цукерки|ласощі|солодощ)$/, 'солодощі'],
	[/^(питво|пиття)$/, 'напій'],
	[/^(емоція|настрій)$/, 'почуття'],
	[/^(робота|заняття|фах)$/, 'професія'],
	[/^(звуконаслідування)$/, 'звук'],
	[/^(предмет одягу|вбрання|одежа)$/, 'одяг'],
	[/^(цифра|кількість)$/, 'число'],
	[/^(герой)$/, 'супергерой'],
	[/^(історичний персонаж|історична постать|історична особистість)$/, 'історична особа'],
	[/^(зірка|співак|співачка|актор|акторка|спортсмен|спортсменка|блогер|блогерка|відома людина|відома особа)$/, 'знаменитість'],
	[/^(частина тіла людини|орган)$/, 'частина тіла'],
	[/^(транспортний засіб|машина)$/, 'транспорт'],
	[/^(час|термін|тривалість)$/, 'проміжок часу'],
	[/^(назва пісні)$/, 'пісня'],
	[/^(кіно|кінофільм|мультфільм|мультик)$/, 'фільм'],
	[/^(передача|серіал|тв-шоу|шоу)$/, 'телепередача'],
	[/^(компанія|марка)$/, 'бренд'],
	[/^(урок|предмет у школі)$/, 'шкільний предмет'],
	[/^(вигадане слово|дивне слово|дурне слово|кумедне слово)$/, 'смішне слово'],
	[/^(окрик|вигукування)$/, 'вигук'],
	[/^(танок)$/, 'танець'],
	[/^(захоплення|дозвілля)$/, 'хобі'],
	[/^(жук|комашка)$/, 'комаха'],
	[/^(споруда|будинок|дім)$/, 'будівля'],
	[/^(спорт|гра)$/, 'вид спорту'],
	[/^(недуга)$/, 'хвороба'],
	[/^(член родини|член сім'ї)$/, 'родич'],
	[/^(ягода)$/, 'фрукт'],
	[/^(буква)$/, 'літера'],
	[/^(предмет меблів|меблі)$/, 'меблі'],
	[/^(інструмент музичний)$/, 'музичний інструмент'],
];

/** English word types, for Ukrainian stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'прикметник',
	noun: 'іменник',
	verb: 'дієслово',
	adverb: 'прислівник',
	name: "ім'я",
	'boy name': "чоловіче ім'я",
	'girl name': "жіноче ім'я",
	'male name': "чоловіче ім'я",
	'female name': "жіноче ім'я",
	'last name': 'прізвище',
	place: 'місце',
	animal: 'тварина',
	food: 'їжа',
	number: 'число',
	color: 'колір',
	colour: 'колір',
	'body part': 'частина тіла',
	city: 'місто',
	country: 'країна',
	feeling: 'почуття',
	emotion: 'почуття',
	occupation: 'професія',
	job: 'професія',
	sound: 'звук',
	'article of clothing': 'одяг',
	clothing: 'одяг',
	weather: 'погода',
	superhero: 'супергерой',
	'historical figure': 'історична особа',
	celebrity: 'знаменитість',
	fruit: 'фрукт',
	vegetable: 'овоч',
	vehicle: 'транспорт',
	exclamation: 'вигук',
	beverage: 'напій',
	drink: 'напій',
	insect: 'комаха',
	room: 'кімната',
	building: 'будівля',
	furniture: 'меблі',
	toy: 'іграшка',
	tool: 'інструмент',
	bird: 'птах',
	fish: 'риба',
	pet: 'домашня тварина',
	monster: 'казкова істота',
	sport: 'вид спорту',
	disease: 'хвороба',
	dessert: 'солодощі',
	candy: 'солодощі',
	movie: 'фільм',
	song: 'пісня',
	'tv show': 'телепередача',
	planet: 'планета',
	month: 'місяць',
	letter: 'літера',
	word: 'слово',
	'silly word': 'смішне слово',
	instrument: 'музичний інструмент',
	material: 'матеріал',
	relative: 'родич',
	dance: 'танець',
	hobby: 'хобі',
};

/** Plural word types written as a plural noun, mapped to their singular (folded). */
const PLURAL_LABELS: Record<string, string> = {
	тварини: 'тварина',
	предмети: 'іменник',
	іменники: 'іменник',
	речі: 'іменник',
	птахи: 'птах',
	риби: 'риба',
	комахи: 'комаха',
	фрукти: 'фрукт',
	ягоди: 'фрукт',
	овочі: 'овоч',
	іграшки: 'іграшка',
	інструменти: 'інструмент',
	професії: 'професія',
	родичі: 'родич',
	місця: 'місце',
	будівлі: 'будівля',
	кімнати: 'кімната',
	міста: 'місто',
	країни: 'країна',
	хвороби: 'хвороба',
	страви: 'їжа',
	напої: 'напій',
	'казкові істоти': 'казкова істота',
	'домашні тварини': 'домашня тварина',
	'частини тіла': 'частина тіла',
	'музичні інструменти': 'музичний інструмент',
};

// Words around a word type that don't change what is asked for: "Якась тварина", "Твоя улюблена їжа", "Ще одне ім'я".
const FILLER =
	/^(якесь|якийсь|якась|які-небудь|яке-небудь|який-небудь|яка-небудь|будь-яке|будь-який|будь-яка|твоє|твій|твоя|улюблене|улюблений|улюблена|ще одне|ще один|ще одна|ще|інше|інший|інша|одне|один|одна|той самий|те саме|та сама|the|a|an|your|same|random|another)\s+/;

interface PromptInfo {
	category: Category & { key: string };
	plural: boolean;
}

function tidy(prompt: string): string {
	let t = fold(prompt)
		.replace(/\//g, ' ')
		.replace(/[0-9()[\]{}"“”«»#:!?.*,]/g, ' ')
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
	if (alias && FOLDED[fold(alias)]) return fold(alias);
	const english = ENGLISH[t] && fold(ENGLISH[t]);
	return english && FOLDED[english] ? english : null;
}

/** "Тварина мн.", "тварини у множині", "Тварини": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	const m = t.match(/^(.+?) (у |в )?(мн ч|мн|множина|множині|plural)$/) ?? t.match(/^(?:plural|багато|кілька|декілька) (.+)$/);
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
	return { category: FOLDED[key], plural: plural && FOLDED[key].kind === 'noun' };
}

const shape = (word: string, info: PromptInfo) => (info.plural && !PLURAL_ONLY.has(norm(word)) ? pluralOf(word) : word);

/** Help text for a blank: "Тварина: слон, жираф, їжак.", or for a plural one "Тварина. У множині, наприклад …". */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	if (!info.plural) return info.category.hint;
	const examples = info.category.words.slice(0, 3).map((w) => shape(w, info));
	return `${info.category.hint.replace(/:.*$/, '')}. У множині, наприклад ${examples.slice(0, -1).join(', ')} і ${examples.at(-1)}.`;
}

/** A random wand word in the form the blank asks for. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

/** Hidden case markers written right before a blank ({в}, {т}, {п} and {и} are accepted for authors used to the Russian ones). */
const MARKER = /\{([нирдзвотмпк])\}/g;
const MARKER_END = /\{([нирдзвотмпк])\}\s*$/;
const MARKER_CASE: Record<string, Case> = { н: 'nom', и: 'nom', р: 'gen', д: 'dat', з: 'acc', в: 'acc', о: 'ins', т: 'ins', м: 'loc', п: 'loc', к: 'voc' };
const PREPOSITION_CASE: [RegExp, Case][] = [
	[/^(до|від|од|без|для|біля|після|коло|серед|посеред|замість|крім|окрім|протягом|навколо|довкола|кругом|проти|навпроти|напроти|близько|поблизу|вздовж|уздовж|всередині|усередині|позаду|попереду|щодо|заради|задля|з-під|з-за|із-за|з-поміж|внаслідок|мимо)$/, 'gen'],
	[/^(завдяки|назустріч|всупереч|наперекір)$/, 'dat'],
	[/^(про|через|крізь|повз|понад)$/, 'acc'],
	[/^(з|із|зі|зо|над|наді|під|піді|перед|переді|між|поміж|за|поза)$/, 'ins'],
	[/^(у|в|на|по|при)$/, 'loc'],
];
const LETTER = "а-яіїєґ'ʼ’";

/** The case for a blank, from a marker or the preposition right before it; the text with the marker taken out. */
function caseBefore(text: string): { case: Case; locative: boolean; text: string } {
	const marker = text.match(MARKER_END);
	if (marker) return { case: MARKER_CASE[marker[1]], locative: false, text: text.replace(MARKER_END, '').replace(MARKER, '') };
	const clean = text.replace(MARKER, '');
	const word = clean.match(new RegExp(`(?:^|[^${LETTER}-])([${LETTER}-]+)\\s+$`, 'iu'))?.[1]?.toLowerCase();
	const found = word ? PREPOSITION_CASE.find(([re]) => re.test(word))?.[1] : undefined;
	return { case: found ?? 'nom', locative: !!word && /^(у|в|на)$/.test(word), text: clean };
}

/** Places that take "на" rather than "у/в": "на пляжі", "на стадіоні", "на дачі". */
/** Games among NA_PLACES: "на футболі", but "грати у футбол". */
const SPORTS = new Set(['футбол', 'хокей']);

const NA_PLACES = new Set(
	"пляж, стадіон, ковзанка, ринок, базар, пошта, вокзал, острів, дача, кухня, вулиця, площа, майдан, концерт, місяць, балкон, горище, завод, фабрика, північ, південь, захід, схід, урок, робота, весілля, іспит, виставка, станція, зупинка, ярмарок, сцена, дах, поверх, подвір'я, город, пасіка, берег, полонина, хутір, ставок, озеро, річка, море, кладовище, пікнік, футбол, хокей, лекція, дискотека, майданчик, дитячий майданчик, галявина, поле, луг, марс, корабель, батут, гойдалка, екскурсія, свято, закарпаття, поділля, волинь, буковина, гуцульщина"
		.split(', '),
);

const VOWELS = 'аеєиіїоуюяaeiouy';
/** у or в from the sounds around it: "в Одесі", "брат у Києві", "сестра в Києві", "у Львові", "у Франції". */
function uOrV(before: string, word: string): string {
	if (!word) return 'у';
	if (VOWELS.includes(word[0])) return 'в';
	if (/^[вфу]|^(льв|св|тв|хв|зв|дв|сх)/.test(word)) return 'у';
	return before && VOWELS.includes(before) ? 'в' : 'у';
}
/** з, із or зі from the sounds around it: "з Києва", "зі школи", "із села", "кіт із собакою". */
function zIzZi(before: string, word: string): string {
	if (/^[зсцчшщж][^аеєиіїоуюя]/.test(word)) return 'зі';
	if (/^[зсцчшщж]/.test(word)) return 'із';
	return before && !VOWELS.includes(before) && word && !VOWELS.includes(word[0]) ? 'із' : 'з';
}

/** Fixes the preposition right before a declined answer: у/в, з/із/зі by sound; у/в → на for places that take на. */
function fixPreposition(text: string, earlier: string, answer: string, c: Case): string {
	const m = text.match(new RegExp(`(^|[^${LETTER}-])(у|в|з|із|зі)(\\s+)$`, 'iu'));
	if (!m) return text;
	const a = norm(answer.trim());
	const place = a.replace(/^.*\s/, '');
	const head = text.slice(0, text.length - m[0].length) + m[1];
	// The sound before the preposition: the last letter before it, or nothing after a pause (punctuation, the start).
	const context = /\S/.test(head) ? head : earlier + head;
	const before = new RegExp(`[${LETTER}a-z]\\s*$`, 'iu').test(context) ? norm(context.trim().at(-1) ?? '') : '';
	const prep = m[2].toLowerCase();
	let out: string;
	if (prep === 'у' || prep === 'в') out = (c === 'loc' || (c === 'acc' && !SPORTS.has(a))) && (NA_PLACES.has(a) || NA_PLACES.has(place) || /щина$/.test(a)) ? 'на' : uOrV(before, a);
	else out = zIzZi(before, a);
	if (m[2][0] !== m[2][0].toLowerCase()) out = out[0].toUpperCase() + out.slice(1);
	return head + out + m[3];
}

/**
 * Declines the answers into the cases the story needs, in place:
 * - "у (Місце)" with "школа" → "у школі"; "побачив {з}(Тварина)" with "кіт" → "побачив кота"; "з (Тварина)" with "їжак" → "з їжаком".
 * - "(Прикметник) (Тварина)" agree: "з (Прикметник) (Тварина)" with "великий", "кішка" → "з великою кішкою".
 * - "(Тварина) — дуже (Прикметник)" with "кішка", "товстий" → "кішка — дуже товста".
 * - у/в and з/із/зі before a declined answer follow its sound; the {з}-style markers never show.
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
		const last = segments[i].text.trim().split(/\s+/).at(-1) ?? '';
		const key = info.category.key;
		const animate = !!info.category.animate;
		const named = key === "чоловіче ім'я" ? 'm' : key === "жіноче ім'я" ? 'f' : null;
		const gender = named ?? (MASCULINE_A.has(norm(last)) ? 'm' : genderOf(last, animate));
		return { gender, plural: info.plural || looksPlural(last), animate, place: info.category.place };
	};
	const cases: (Case | null)[] = segments.map(() => null);
	// After у/в/на the locative is a place, where some nouns end in -у ("у саду", "на мосту").
	const locatives: boolean[] = segments.map(() => false);

	// Cases from markers and prepositions, before anything changes the text.
	for (let i = 1; i < segments.length; i += 2) {
		let j = i - 1;
		// Adjective blanks before a noun share its case; the case comes from the text before the first of them.
		while (j >= 2 && /^\s+$/.test(segments[j].text) && infoAt(j - 1)?.category.kind === 'adjective') j -= 2;
		// An adjective right before a noun blank takes the noun's case: leave the marker before it for the noun.
		const beforeNoun = infoAt(i)?.category.kind === 'adjective' && /^\s+$/.test(segments[i + 1]?.text ?? 'x') && (infoAt(i + 2)?.category.kind === 'noun' || infoAt(i + 2)?.category.kind === 'adjective');
		if (!infoAt(i) || beforeNoun || segments[j]?.kind !== 'text') continue;
		const { case: c, locative, text } = caseBefore(segments[j].text);
		segments[j].text = text;
		cases[i] = c;
		locatives[i] = locative;
	}
	for (const s of segments) if (s.kind === 'text') s.text = s.text.replace(MARKER, '');

	for (let i = 1; i < segments.length; i += 2) {
		const form = formOf(i);
		if (!form) continue;
		const c = cases[i] ?? 'nom';
		const answer = segments[i].text;
		segments[i].text = declineNoun(answer, c, form, locatives[i]);
		let j = i - 1;
		while (j >= 2 && /^\s+$/.test(segments[j].text) && infoAt(j - 1)?.category.kind === 'adjective') {
			segments[j - 1].text = segments[j - 1].text.replace(new RegExp(`[${LETTER}]+$`, 'iu'), (w) => (isAdjective(w) ? declineAdjective(w, c, form) : w));
			j -= 2;
		}
		if (segments[j]?.kind === 'text' && c !== 'nom') segments[j].text = fixPreposition(segments[j].text, segments[j - 1]?.text ?? '', j === i - 1 ? answer : segments[j + 1].text, c);
	}

	// A predicative adjective after its subject: "(Тварина) — дуже (Прикметник)".
	for (let i = 3; i < segments.length; i += 2) {
		if (infoAt(i)?.category.kind !== 'adjective') continue;
		if (/^\s+$/.test(segments[i + 1]?.text ?? 'x') && isNoun(infoAt(i + 2))) continue;
		if (!/^\s+—\s+(?:(?:дуже|зовсім|страшенно|неймовірно|жахливо|просто|надзвичайно|геть|трохи|ну дуже)\s+)*$/.test(segments[i - 1].text)) continue;
		const subject = formOf(i - 2);
		if (subject && (cases[i - 2] ?? 'nom') === 'nom') segments[i].text = segments[i].text.replace(new RegExp(`[${LETTER}]+$`, 'iu'), (w) => (isAdjective(w) ? declineAdjective(w, 'nom', subject) : w));
	}
}

/** Takes the hidden case markers out of story text that is shown without the answers, like card previews. */
export const clean = (text: string) => text.replace(MARKER, '');

export { CATEGORIES };
