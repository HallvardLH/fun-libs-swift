import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { pluralOf } from '../id';
import { CATEGORIES } from '../id/words';

const idLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'id' });
const story = (text: string, ...answers: string[]) => storyText(idLib(text), answers);

describe('Indonesian blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'id')).toBe(category.hint);
			expect(getPromptFill(label, 'id')).not.toBe('');
			expect(getPromptFill(label, 'id')).not.toContain(':');
		}
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('Hewan 1', 'id')).toBe(CATEGORIES.hewan.hint);
		expect(getPromptDescription('Seekor hewan', 'id')).toBe(CATEGORIES.hewan.hint);
		expect(getPromptDescription('Makanan favoritmu', 'id')).toBe(CATEGORIES.makanan.hint);
		expect(getPromptDescription('Benda', 'id')).toBe(CATEGORIES['kata benda'].hint);
		expect(getPromptDescription('Nama perempuan', 'id')).toBe(CATEGORIES['nama perempuan'].hint);
		expect(getPromptDescription('Animal', 'id')).toBe(CATEGORIES.hewan.hint);
		expect(getPromptDescription('Profesi', 'id')).toBe(CATEGORIES.pekerjaan.hint);
		expect(getPromptDescription('Xyzzy', 'id')).toBe('');
	});

	it('doubles the word for plural blanks', () => {
		expect(pluralOf('kucing')).toBe('kucing-kucing');
		expect(pluralOf('burung beo')).toBe('burung-burung beo');
		expect(pluralOf('kupu-kupu')).toBe('kupu-kupu');
		expect(getPromptDescription('Hewan jamak', 'id')).toBe('Seekor hewan. Bentuk jamak, seperti gajah-gajah, jerapah-jerapah dan komodo-komodo.');
		expect(getPromptFill('Kata benda jamak', 'id')).toMatch(/-/);
		expect(getPromptDescription('Hewan-hewan', 'id')).toContain('Bentuk jamak');
		expect(getPromptDescription('Kupu-kupu', 'id')).toBe('');
	});
});

describe('Indonesian stories', () => {
	it('uses the classifier of the noun', () => {
		expect(story('Aku melihat sebuah (Hewan).', 'kucing')).toBe('Aku melihat seekor kucing.');
		expect(story('Sebuah (Pekerjaan) datang.', 'dokter')).toBe('Seorang dokter datang.');
		expect(story('Dia makan dua buah (Makanan).', 'sate')).toBe('Dia makan dua tusuk sate.');
		expect(story('Ada sebuah (Kata benda).', 'payung')).toBe('Ada sebuah payung.');
		expect(story('Ada sebuah (Kata benda).', 'xyzzy')).toBe('Ada sebuah xyzzy.');
		expect(story('Ada sebuah (Hewan).', 'kucing hitam')).toBe('Ada seekor kucing hitam.');
	});
});
