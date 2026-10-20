// Game rules for Bengali stories: what a blank asks for, its hint and wand words, and case endings glued to a blank made to fit the answer
// ("(প্রাণী)র লেজ" with "বাঘ" → "বাঘের লেজ", with "মামা" → "মামার"; "(জায়গা)তে" with "বাজার" → "বাজারে", with "ঢাকা" → "ঢাকায়").
//
// Bengali verbs don't change for gender, so the only fixes are the endings. Authors glue them to the blank in any of their forms.
import type { StorySegment } from '../lib';
import { fitEnding } from './inflect';
import { CATEGORIES, type Category } from './words';

const fold = (s: string) => s.normalize('NFC').toLowerCase();
const FOLDED: Record<string, Category> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), c]));

/** Ways of writing a word type, mapped to a category: "জিনিস" → "বিশেষ্য", "চাকরি" → "পেশা". */
const ALIASES: [RegExp, string][] = [
	[/^(বর্ণনা|গুণবাচক শব্দ)$/, 'বিশেষণ'],
	[/^(জিনিস|বস্তু|কোনো জিনিস|নাউন)$/, 'বিশেষ্য'],
	[/^(কাজ|ক্রিয়াপদ|করার কাজ)$/, 'ক্রিয়া'],
	[/^(ক্রিয়াবিশেষণ|কীভাবে)$/, 'ক্রিয়া-বিশেষণ'],
	[/^(ছেলে|পুরুষ|পুরুষের নাম|ছেলের নাম)$/, 'ছেলের নাম'],
	[/^(মেয়ে|মহিলা|মহিলার নাম|মেয়ের নাম)$/, 'মেয়ের নাম'],
	[/^(ডাকনাম|কারও নাম|মানুষের নাম)$/, 'নাম'],
	[/^(উপাধি|পারিবারিক নাম)$/, 'পদবি'],
	[/^(স্থান|জায়গার নাম)$/, 'জায়গা'],
	[/^(শহরের নাম|নগর)$/, 'শহর'],
	[/^(দেশের নাম|রাষ্ট্র)$/, 'দেশ'],
	[/^(পশু|জন্তু|জানোয়ার|জীবজন্তু)$/, 'প্রাণী'],
	[/^(পোষ্য)$/, 'পোষা প্রাণী'],
	[/^(দানব|রূপকথার প্রাণী|অদ্ভুত প্রাণী|ভূতপ্রেত)$/, 'কাল্পনিক প্রাণী'],
	[/^(খাদ্য|পদ|খাবারের নাম|জলখাবার)$/, 'খাবার'],
	[/^(মিষ্টান্ন|ডেজার্ট|মিষ্টি খাবার)$/, 'মিষ্টি'],
	[/^(পান করার জিনিস|ড্রিংক)$/, 'পানীয়'],
	[/^(আবেগ|মেজাজ|মন)$/, 'অনুভূতি'],
	[/^(চাকরি|কাজের নাম|জীবিকা)$/, 'পেশা'],
	[/^(ধ্বনি|শব্দধ্বনি)$/, 'আওয়াজ'],
	[/^(জামাকাপড়|জামা|কাপড়)$/, 'পোশাক'],
	[/^(নম্বর|অঙ্ক সংখ্যা)$/, 'সংখ্যা'],
	[/^(নায়ক|সুপার হিরো)$/, 'সুপারহিরো'],
	[/^(ইতিহাসের মানুষ|মনীষী)$/, 'ঐতিহাসিক ব্যক্তি'],
	[/^(তারকা|গায়ক|অভিনেতা|অভিনেত্রী|খেলোয়াড়|সেলিব্রিটি)$/, 'বিখ্যাত মানুষ'],
	[/^(উপাদান|জিনিসের উপাদান)$/, 'উপকরণ'],
	[/^(অঙ্গ|শরীরের অংশ|দেহের অঙ্গ)$/, 'শরীরের অঙ্গ'],
	[/^(গাড়ি|যান)$/, 'যানবাহন'],
	[/^(সময়কাল|কতক্ষণ)$/, 'সময়'],
	[/^(গানের নাম)$/, 'গান'],
	[/^(ছবি|চলচ্চিত্র|ফিল্ম)$/, 'সিনেমা'],
	[/^(টিভি শো|অনুষ্ঠান|কার্টুন)$/, 'টিভি অনুষ্ঠান'],
	[/^(কোম্পানি)$/, 'ব্র্যান্ড'],
	[/^(স্কুলের বিষয়|পাঠ্য বিষয়)$/, 'বিষয়'],
	[/^(বর্ণ)$/, 'অক্ষর'],
	[/^(অদ্ভুত শব্দ|বানানো শব্দ|উদ্ভট শব্দ)$/, 'মজার শব্দ'],
	[/^(বিস্ময়সূচক শব্দ|উচ্ছ্বাস|আর্তনাদ)$/, 'চিৎকার'],
	[/^(নৃত্য)$/, 'নাচ'],
	[/^(অবসরের কাজ)$/, 'শখ'],
	[/^(সপ্তাহের দিন|দিন)$/, 'বার'],
	[/^(পোকামাকড়|কীট)$/, 'পোকা'],
	[/^(বাড়ি|দালান|ইমারত)$/, 'ভবন'],
	[/^(রোগ|অসুস্থতা)$/, 'অসুখ'],
	[/^(পরিবারের কেউ|আত্মীয়স্বজন)$/, 'আত্মীয়'],
	[/^(তরকারি|শাকসবজি)$/, 'সবজি'],
	[/^(বাজনা)$/, 'বাদ্যযন্ত্র'],
	[/^(যন্ত্র)$/, 'যন্ত্রপাতি'],
	[/^(কামরা|বাড়ির ঘর)$/, 'ঘর'],
	[/^(আসবাবপত্র|ফার্নিচার)$/, 'আসবাব'],
	[/^(রঙ)$/, 'রং'],
];

/** English word types, for Bengali stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'বিশেষণ',
	noun: 'বিশেষ্য',
	'plural noun': 'বিশেষ্য',
	verb: 'ক্রিয়া',
	adverb: 'ক্রিয়া-বিশেষণ',
	name: 'নাম',
	'boy name': 'ছেলের নাম',
	'girl name': 'মেয়ের নাম',
	'last name': 'পদবি',
	place: 'জায়গা',
	animal: 'প্রাণী',
	food: 'খাবার',
	number: 'সংখ্যা',
	color: 'রং',
	colour: 'রং',
	'body part': 'শরীরের অঙ্গ',
	city: 'শহর',
	country: 'দেশ',
	feeling: 'অনুভূতি',
	emotion: 'অনুভূতি',
	occupation: 'পেশা',
	job: 'পেশা',
	sound: 'আওয়াজ',
	'article of clothing': 'পোশাক',
	clothing: 'পোশাক',
	weather: 'আবহাওয়া',
	superhero: 'সুপারহিরো',
	'historical figure': 'ঐতিহাসিক ব্যক্তি',
	celebrity: 'বিখ্যাত মানুষ',
	fruit: 'ফল',
	vegetable: 'সবজি',
	vehicle: 'যানবাহন',
	exclamation: 'চিৎকার',
	beverage: 'পানীয়',
	drink: 'পানীয়',
	insect: 'পোকা',
	room: 'ঘর',
	building: 'ভবন',
	furniture: 'আসবাব',
	toy: 'খেলনা',
	tool: 'যন্ত্রপাতি',
	bird: 'পাখি',
	fish: 'মাছ',
	pet: 'পোষা প্রাণী',
	monster: 'কাল্পনিক প্রাণী',
	sport: 'খেলা',
	disease: 'অসুখ',
	dessert: 'মিষ্টি',
	candy: 'মিষ্টি',
	movie: 'সিনেমা',
	song: 'গান',
	'tv show': 'টিভি অনুষ্ঠান',
	planet: 'গ্রহ',
	month: 'মাস',
	letter: 'অক্ষর',
	word: 'শব্দ',
	'silly word': 'মজার শব্দ',
	instrument: 'বাদ্যযন্ত্র',
	material: 'উপকরণ',
};

// Leading words that don't change what is asked for: "একটা প্রাণী", "তোমার প্রিয় খাবার", "অন্য একটা নাম".
const FILLER = /^(একটা|একটি|একজন|কোনো|যে-কোনো|তোমার|আপনার|প্রিয়|পছন্দের|অন্য|আরেকটা|আরও একটা|the|a|an|your|same|random|another)\s+/;

function tidy(prompt: string): string {
	let t = fold(prompt)
		.replace(/\//g, ' ')
		.replace(/[0-9০-৯()[\]{}"“”#:!?.*,।]/g, ' ')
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

function categoryOf(prompt: string): Category | null {
	const t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	let key = keyFor(t);
	const words = t.split(' ');
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
	return key ? FOLDED[key] : null;
}

/** Help text for a blank, e.g. "একটা প্রাণী: হাতি, জিরাফ, রয়েল বেঙ্গল টাইগার।" */
export function describe(prompt: string): string {
	return categoryOf(prompt)?.hint ?? '';
}

/** A random wand word for a blank. */
export function fill(prompt: string): string {
	const words = categoryOf(prompt)?.words;
	if (!words?.length) return '';
	return words[Math.floor(Math.random() * words.length)];
}

/** Makes the endings glued to the answers fit them, in place: "(প্রাণী)র" with "বাঘ" → "বাঘের", "(জায়গা)তে" with "ঢাকা" → "ঢাকায়". */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const categories = prompts.map((p) => categoryOf(p));
	for (let i = 1; i < segments.length; i += 2) {
		const s = segments[i];
		const next = segments[i + 1];
		if (s.kind !== 'word' || !answered[s.promptIndex] || next?.kind !== 'text') continue;
		if (categories[s.promptIndex] === CATEGORIES.ক্রিয়া) continue;
		next.text = fitEnding(s.text, next.text);
	}
}

export { CATEGORIES };
