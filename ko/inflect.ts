// Korean word forms: particles that change with the last sound of the word before them (이/가, 을/를, 은/는…) and verb stems for
// endings glued to a verb blank ("춤추다" + "고" → "춤추고").

/** The final consonant of the last syllable: 'none', 'l' for ㄹ, 'other'; null when it can't be told (Latin letters, symbols). */
export function finalSound(word: string): 'none' | 'l' | 'other' | null {
	const m = word.trim().match(/([가-힣]|\d)[^가-힣\d]*$/);
	if (!m) return null;
	const c = m[1];
	if (/\d/.test(c)) {
		// How the number ends when read: 영 일 이 삼 사 오 육 칠 팔 구, and 십, 백, 천, 만 (all with a final consonant) for round numbers.
		const digits = word.trim().match(/\d+(?=\D*$)/)?.[0] ?? c;
		if (/[1-9]0+$/.test(digits)) return 'other';
		return (['other', 'l', 'none', 'other', 'none', 'none', 'other', 'l', 'l', 'none'] as const)[Number(digits.at(-1))];
	}
	const jong = (c.charCodeAt(0) - 0xac00) % 28;
	return jong === 0 ? 'none' : jong === 8 ? 'l' : 'other';
}

/** Particle pairs: [after a consonant, after a vowel]. (으)로 also takes 로 after ㄹ. Longest first when matching. */
export const PARTICLES: [string, string][] = [
	['이라고', '라고'],
	['이라는', '라는'],
	['이에요', '예요'],
	['이었다', '였다'],
	['이었어', '였어'],
	['이랑', '랑'],
	['이나', '나'],
	['이든', '든'],
	['이야', '야'],
	['이다', '다'],
	['으로', '로'],
	['이', '가'],
	['을', '를'],
	['은', '는'],
	['과', '와'],
	['아', '야'],
];

const PAIR_OF = new Map<string, [string, string]>();
for (const pair of PARTICLES) for (const p of pair) if (!PAIR_OF.has(p)) PAIR_OF.set(p, pair);
const PARTICLE_START = new RegExp(`^(${[...PAIR_OF.keys()].sort((a, b) => b.length - a.length).join('|')})(?![\\uAC00-\\uD7A3])`);

/** The text after a word with its particle fitted to the word: "(동물)이 왔다" with "고양이" → "가 왔다". */
export function fitParticle(word: string, after: string): string {
	const sound = finalSound(word);
	const m = after.match(PARTICLE_START);
	if (!sound || !m) return after;
	// A written "야" is read as the copula (이야/야): authors write the vocative as "아".
	const [consonantForm, vowelForm] = PAIR_OF.get(m[1])!;
	const fitted = sound === 'none' || (sound === 'l' && consonantForm === '으로') ? vowelForm : consonantForm;
	return fitted + after.slice(m[1].length);
}

/** The stem of a verb in its dictionary form: "춤추다" → "춤추", "코를 골다" → "코를 골". */
export const stemOf = (verb: string) => verb.replace(/다(\s*)$/, '$1');

/** Drops a final ㄹ from the stem before 는: "놀" → "노". */
export function dropL(stem: string): string {
	const last = stem.at(-1);
	if (!last || finalSound(last) !== 'l') return stem;
	return stem.slice(0, -1) + String.fromCharCode(last.charCodeAt(0) - 8);
}
