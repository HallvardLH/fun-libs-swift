import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { finalSound } from '../ko/inflect';
import { CATEGORIES } from '../ko/words';

const koLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'ko' });
const story = (text: string, ...answers: string[]) => storyText(koLib(text), answers);

describe('Korean words', () => {
	it.each([
		['고양이', 'none'],
		['강아지', 'none'],
		['곰', 'other'],
		['서울', 'l'],
		['7', 'l'],
		['3', 'other'],
		['2', 'none'],
		['100', 'other'],
		['대박!', 'other'],
		['〈기생충〉', 'other'],
		['BTS', null],
	] as [string, string | null][])('%s ends in %s', (w, s) => expect(finalSound(w)).toBe(s));
});

describe('Korean blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'ko')).toBe(category.hint);
			expect(getPromptFill(label, 'ko')).not.toBe('');
		}
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('동물 1', 'ko')).toBe(CATEGORIES.동물.hint);
		expect(getPromptDescription('좋아하는 동물', 'ko')).toBe(CATEGORIES.동물.hint);
		expect(getPromptDescription('물건', 'ko')).toBe(CATEGORIES.명사.hint);
		expect(getPromptDescription('여자', 'ko')).toBe(CATEGORIES['여자 이름'].hint);
		expect(getPromptDescription('Animal', 'ko')).toBe(CATEGORIES.동물.hint);
		expect(getPromptDescription('일', 'ko')).toBe(CATEGORIES.직업.hint);
		expect(getPromptDescription('Xyzzy', 'ko')).toBe('');
	});
});

describe('Korean stories', () => {
	it('fits particles to the answer', () => {
		expect(story('(동물)이 나타났다.', '고양이')).toBe('고양이가 나타났다.');
		expect(story('(동물)가 나타났다.', '곰')).toBe('곰이 나타났다.');
		expect(story('(음식)를 먹었다.', '김밥')).toBe('김밥을 먹었다.');
		expect(story('(음식)을 먹었다.', '피자')).toBe('피자를 먹었다.');
		expect(story('(이름)은 웃었다.', '민수')).toBe('민수는 웃었다.');
		expect(story('(도시)으로 갔다.', '서울')).toBe('서울로 갔다.');
		expect(story('(도시)로 갔다.', '부산')).toBe('부산으로 갔다.');
		expect(story('(이름)아, 일어나!', '민수')).toBe('민수야, 일어나!');
		expect(story('(이름)아, 일어나!', '지은')).toBe('지은아, 일어나!');
		expect(story('(동물)와 (동물 2)', '곰', '토끼')).toBe('곰과 토끼');
		expect(story('(숫자)이 넘었다.', '7')).toBe('7이 넘었다.');
		expect(story('(동물)이 나타났다.', 'BTS')).toBe('BTS이 나타났다.');
		expect(story('(동물) 한 마리가 왔다.', '곰')).toBe('곰 한 마리가 왔다.');
	});

	it('puts endings on the verb stem', () => {
		expect(story('그는 (동사)고 싶었다.', '춤추다')).toBe('그는 춤추고 싶었다.');
		expect(story('(동사)기 시작했다.', '코를 골다')).toBe('코를 골기 시작했다.');
		expect(story('(동사)는 것을 좋아한다.', '놀다')).toBe('노는 것을 좋아한다.');
		expect(story('(동사) 준비가 됐다.', '춤추다')).toBe('춤추다 준비가 됐다.');
	});
});
