import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { CATEGORIES, MEASURE } from '../zh/words';

const zhLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'zh' });
const story = (text: string, ...answers: string[]) => storyText(zhLib(text), answers);

describe('Chinese words', () => {
	it('has a measure word for every wand noun', () => {
		for (const entry of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : []))) expect(entry).toMatch(/^[^:]+:[^:]$/);
		expect(Object.keys(MEASURE).length).toBeGreaterThan(300);
	});
});

describe('Chinese blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'zh')).toBe(category.hint);
			expect(getPromptFill(label, 'zh')).not.toBe('');
			expect(getPromptFill(label, 'zh')).not.toContain(':');
		}
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('动物 1', 'zh')).toBe(CATEGORIES.动物.hint);
		expect(getPromptDescription('一种动物', 'zh')).toBe(CATEGORIES.动物.hint);
		expect(getPromptDescription('你最喜欢的食物', 'zh')).toBe(CATEGORIES.食物.hint);
		expect(getPromptDescription('东西', 'zh')).toBe(CATEGORIES.名词.hint);
		expect(getPromptDescription('女孩的名字', 'zh')).toBe(CATEGORIES.女孩名字.hint);
		expect(getPromptDescription('可爱的动物', 'zh')).toBe(CATEGORIES.动物.hint);
		expect(getPromptDescription('Animal', 'zh')).toBe(CATEGORIES.动物.hint);
		expect(getPromptDescription('工作', 'zh')).toBe(CATEGORIES.职业.hint);
		expect(getPromptDescription('Xyzzy', 'zh')).toBe('');
	});
});

describe('Chinese stories', () => {
	it('uses the measure word of the noun', () => {
		expect(story('我看见一个(动物)。', '猫')).toBe('我看见一只猫。');
		expect(story('他买了两个(名词)。', '书')).toBe('他买了两本书。');
		expect(story('这个(动物)真可爱。', '大熊猫')).toBe('这只大熊猫真可爱。');
		expect(story('一个(形容词)的(动物)', '胖乎乎', '狗')).toBe('一条胖乎乎的狗');
		expect(story('我看见一个(名词)。', '咕噜')).toBe('我看见一个咕噜。');
		expect(story('我买了一个(名词)。', '三把伞')).toBe('我买了三把伞。');
		expect(story('我有(动物)。', '猫')).toBe('我有猫。');
	});

	it('does not double 的 or 地', () => {
		expect(story('一个(形容词)的(动物)', '大的', '猫')).toBe('一只大的猫');
		expect(story('他(副词)地跑了。', '慢慢地')).toBe('他慢慢地跑了。');
	});
});
