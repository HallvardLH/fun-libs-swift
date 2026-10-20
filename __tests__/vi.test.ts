import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { CATEGORIES } from '../vi/words';

const viLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'vi' });
const story = (text: string, ...answers: string[]) => storyText(viLib(text), answers);

describe('Vietnamese blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'vi')).toBe(category.hint);
			expect(getPromptFill(label, 'vi')).not.toBe('');
			expect(getPromptFill(label, 'vi')).not.toContain(':');
		}
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('Con vật 1', 'vi')).toBe(CATEGORIES['con vật'].hint);
		expect(getPromptDescription('Một con vật', 'vi')).toBe(CATEGORIES['con vật'].hint);
		expect(getPromptDescription('Món ăn yêu thích', 'vi')).toBe(CATEGORIES['món ăn'].hint);
		expect(getPromptDescription('Đồ vật', 'vi')).toBe(CATEGORIES['danh từ'].hint);
		expect(getPromptDescription('Tên con gái', 'vi')).toBe(CATEGORIES['tên con gái'].hint);
		expect(getPromptDescription('Animal', 'vi')).toBe(CATEGORIES['con vật'].hint);
		expect(getPromptDescription('Công việc', 'vi')).toBe(CATEGORIES['nghề nghiệp'].hint);
		expect(getPromptDescription('Xyzzy', 'vi')).toBe('');
	});
});

describe('Vietnamese stories', () => {
	it('uses the classifier of the noun', () => {
		expect(story('Tôi thấy một cái (Con vật).', 'mèo')).toBe('Tôi thấy một con mèo.');
		expect(story('Cái (Con vật) chạy mất.', 'chó')).toBe('Con chó chạy mất.');
		expect(story('Nó ăn hai cái (Trái cây).', 'xoài')).toBe('Nó ăn hai quả xoài.');
		expect(story('Có một cái (Danh từ).', 'ô')).toBe('Có một cái ô.');
		expect(story('Có một cái (Danh từ).', 'xyzzy')).toBe('Có một cái xyzzy.');
		expect(story('Có một cái (Đồ chơi).', 'con quay')).toBe('Có một con quay.');
		expect(story('Có một cái (Danh từ).', 'quả bóng')).toBe('Có một quả bóng.');
		expect(story('Có một cái (Con vật).', 'mèo đen')).toBe('Có một con mèo đen.');
		expect(story('Tôi thích (Con vật).', 'mèo')).toBe('Tôi thích mèo.');
	});
});
