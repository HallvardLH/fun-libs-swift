import { describe, expect, it } from '@jest/globals';
import { articleFor } from '../articles';
import { parseTextToLib, storyText } from '../lib';

describe('articleFor', () => {
	it.each([
		['apple', 'an'],
		['banana', 'a'],
		['hour', 'an'],
		['unicorn', 'a'],
		['umbrella', 'an'],
		['European', 'a'],
		['FBI', 'an'],
	])('%s takes %s', (word, article) => expect(articleFor(word)).toBe(article));
});

describe('storyText', () => {
	it('fixes the article before a filled word', () => {
		const lib = parseTextToLib('A (Adjective) cat met a (Animal) and an (Noun).');
		expect(storyText(lib, ['enormous', 'dog', 'umbrella'])).toBe('An enormous cat met a dog and an umbrella.');
		expect(storyText(lib, ['big', 'elephant', 'hat'])).toBe('A big cat met an elephant and a hat.');
	});

	it('leaves other words ending in "a" alone', () => {
		const lib = parseTextToLib('Visit Florida (Place).');
		expect(storyText(lib, ['Orlando'])).toBe('Visit Florida Orlando.');
	});
});
