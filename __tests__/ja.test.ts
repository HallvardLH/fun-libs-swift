import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { CATEGORIES } from '../ja/words';

const jaLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'ja' });
const story = (text: string, ...answers: string[]) => storyText(jaLib(text), answers);

describe('Japanese blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'ja')).toBe(category.hint);
			expect(getPromptFill(label, 'ja')).not.toBe('');
		}
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('動物 1', 'ja')).toBe(CATEGORIES.動物.hint);
		expect(getPromptDescription('好きな動物', 'ja')).toBe(CATEGORIES.動物.hint);
		expect(getPromptDescription('あなたのお気に入りの食べ物', 'ja')).toBe(CATEGORIES.食べ物.hint);
		expect(getPromptDescription('もの', 'ja')).toBe(CATEGORIES.名詞.hint);
		expect(getPromptDescription('女の子', 'ja')).toBe(CATEGORIES.女の子の名前.hint);
		expect(getPromptDescription('過去形', 'ja')).toBe(CATEGORIES.動詞の過去形.hint);
		expect(getPromptDescription('かわいい動物', 'ja')).toBe(CATEGORIES.動物.hint);
		expect(getPromptDescription('Animal', 'ja')).toBe(CATEGORIES.動物.hint);
		expect(getPromptDescription('仕事', 'ja')).toBe(CATEGORIES.職業.hint);
		expect(getPromptDescription('Xyzzy', 'ja')).toBe('');
	});

	it('keeps the verb lists in step', () => {
		expect(CATEGORIES.動詞.words.length).toBe(CATEGORIES.動詞の過去形.words.length);
	});
});

describe('Japanese stories', () => {
	it('gives adjectives before a noun な or の', () => {
		expect(story('(形容詞)犬がいた。', '静か')).toBe('静かな犬がいた。');
		expect(story('(形容詞)犬がいた。', '大きい')).toBe('大きい犬がいた。');
		expect(story('(形容詞)犬がいた。', '静かな')).toBe('静かな犬がいた。');
		expect(story('(形容詞)犬がいた。', 'ふわふわ')).toBe('ふわふわの犬がいた。');
		expect(story('(形容詞)犬がいた。', 'きれい')).toBe('きれいな犬がいた。');
		expect(story('(形容詞)(動物)がいた。', '変', 'ネコ')).toBe('変なネコがいた。');
		expect(story('(色)ぼうし', '緑')).toBe('緑のぼうし');
		expect(story('(色)ぼうし', '赤い')).toBe('赤いぼうし');
	});

	it('leaves predicative adjectives alone', () => {
		expect(story('ネコはとても(形容詞)です。', '静か')).toBe('ネコはとても静かです。');
		expect(story('ネコはとても(形容詞)。', '静か')).toBe('ネコはとても静か。');
		expect(story('(形容詞)、と言った。', '静か')).toBe('静か、と言った。');
	});

	it('does not double particles', () => {
		expect(story('(形容詞)の犬', 'ふわふわの')).toBe('ふわふわの犬');
		expect(story('(副詞)と歩いた。', '堂々と')).toBe('堂々と歩いた。');
	});
});
