import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { CATEGORIES } from '../bn/words';

const bnLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'bn' });
const story = (text: string, ...answers: string[]) => storyText(bnLib(text), answers).normalize('NFC');
const nfc = (s: string) => s.normalize('NFC');

describe('Bengali blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'bn')).toBe(category.hint);
			expect(getPromptFill(label, 'bn')).not.toBe('');
		}
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('প্রাণী 1', 'bn')).toBe(CATEGORIES.প্রাণী.hint);
		expect(getPromptDescription('একটা প্রাণী', 'bn')).toBe(CATEGORIES.প্রাণী.hint);
		expect(getPromptDescription('তোমার প্রিয় খাবার', 'bn')).toBe(CATEGORIES.খাবার.hint);
		expect(getPromptDescription('জিনিস', 'bn')).toBe(CATEGORIES.বিশেষ্য.hint);
		expect(getPromptDescription('মেয়ে', 'bn')).toBe(CATEGORIES['মেয়ের নাম'].hint);
		expect(getPromptDescription('Animal', 'bn')).toBe(CATEGORIES.প্রাণী.hint);
		expect(getPromptDescription('চাকরি', 'bn')).toBe(CATEGORIES.পেশা.hint);
		expect(getPromptDescription('Xyzzy', 'bn')).toBe('');
	});
});

describe('Bengali stories', () => {
	it('fits the genitive', () => {
		expect(story('(প্রাণী)র লেজ', 'বাঘ')).toBe(nfc('বাঘের লেজ'));
		expect(story('(প্রাণী)এর লেজ', 'বাঘ')).toBe(nfc('বাঘের লেজ'));
		expect(story('(আত্মীয়)ের বাড়ি', 'মামা')).toBe(nfc('মামার বাড়ি'));
		expect(story('(আত্মীয়)র বাড়ি', 'মা')).toBe(nfc('মায়ের বাড়ি'));
		expect(story('(বিশেষ্য)র পাতা', 'বই')).toBe(nfc('বইয়ের পাতা'));
		expect(story('(প্রাণী)র ডানা', 'পাখি')).toBe(nfc('পাখির ডানা'));
		expect(story('(নাম)র জুতো', 'রাজু')).toBe(nfc('রাজুর জুতো'));
		expect(story('(সংখ্যা)র ঘর', '৭')).toBe(nfc('৭-এর ঘর'));
		expect(story('(প্রাণী)র মতো', 'বাঘ')).toBe(nfc('বাঘের মতো'));
	});

	it('fits the locative and plurals', () => {
		expect(story('(জায়গা)তে গেল।', 'বাজার')).toBe(nfc('বাজারে গেল।'));
		expect(story('(শহর)ে থাকে।', 'ঢাকা')).toBe(nfc('ঢাকায় থাকে।'));
		expect(story('(জায়গা)য় গেল।', 'লাইব্রেরি')).toBe(nfc('লাইব্রেরিতে গেল।'));
		expect(story('(প্রাণী)রা এল।', 'বাঘ')).toBe(nfc('বাঘেরা এল।'));
		expect(story('(আত্মীয়)েরা এল।', 'মামা')).toBe(nfc('মামারা এল।'));
		expect(story('(প্রাণী)দের খাবার', 'বাঘ')).toBe(nfc('বাঘেদের খাবার'));
	});

	it('leaves endings that never change and the rest alone', () => {
		expect(story('(প্রাণী)কে দেখল।', 'বাঘ')).toBe(nfc('বাঘকে দেখল।'));
		expect(story('(প্রাণী)টা পালাল।', 'বাঘ')).toBe(nfc('বাঘটা পালাল।'));
		expect(story('(প্রাণী)গুলো পালাল।', 'বাঘ')).toBe(nfc('বাঘগুলো পালাল।'));
		expect(story('(প্রাণী) আর (প্রাণী 2)', 'বাঘ', 'হাতি')).toBe(nfc('বাঘ আর হাতি'));
		expect(story('(ক্রিয়া) শুরু করল।', 'নাচতে')).toBe(nfc('নাচতে শুরু করল।'));
	});
});
