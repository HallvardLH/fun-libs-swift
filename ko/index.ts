// Game rules for Korean stories: what a blank asks for, its hint and wand words, and two fixes in the finished story:
// particles glued to a blank follow the answer's last sound ("(동물)이" with "고양이" → "고양이가", "(이름)아" with "민수" → "민수야")
// and an ending glued to a verb blank goes on the verb's stem ("(동사)고" with "춤추다" → "춤추고", "(동사)는" with "놀다" → "노는").
import type { StorySegment } from '../lib';
import { dropL, fitParticle, stemOf } from './inflect';
import { CATEGORIES, type Category } from './words';

/** Ways of writing a word type, mapped to a category: "물건" → "명사", "일" → "직업". */
const ALIASES: [RegExp, string][] = [
	[/^(꾸미는 말|수식어|형용어)$/, '형용사'],
	[/^(물건|사물|무언가|무엇|명사 아무거나)$/, '명사'],
	[/^(행동|하는 일|움직임|동작)$/, '동사'],
	[/^(어떻게)$/, '부사'],
	[/^(남자|남자아이|남자애|남자 사람)( 이름)?$/, '남자 이름'],
	[/^(여자|여자아이|여자애|여자 사람)( 이름)?$/, '여자 이름'],
	[/^(사람 이름|별명|닉네임)$/, '이름'],
	[/^(성씨)$/, '성'],
	[/^(곳|위치|장소 이름)$/, '장소'],
	[/^(동네|도시 이름)$/, '도시'],
	[/^(국가|나라 이름)$/, '나라'],
	[/^(짐승|동물 이름)$/, '동물'],
	[/^(애완동물|펫)$/, '반려동물'],
	[/^(괴물|몬스터|요괴|상상 속 동물|상상 속 생물|전설의 생물)$/, '상상의 생물'],
	[/^(먹을 것|요리|간식|메뉴)$/, '음식'],
	[/^(후식|달콤한 것|과자|사탕)$/, '디저트'],
	[/^(마실 것|음료수|드링크)$/, '음료'],
	[/^(감정|느낌|마음)$/, '기분'],
	[/^(일|직장|직종)$/, '직업'],
	[/^(의성어|효과음|울음소리)$/, '소리'],
	[/^(의류|옷차림|입을 것)$/, '옷'],
	[/^(수|번호)$/, '숫자'],
	[/^(영웅|히어로)$/, '슈퍼히어로'],
	[/^(위인|역사 속 인물|역사적 인물)$/, '역사 인물'],
	[/^(연예인|스타|가수|배우|운동선수|유튜버)$/, '유명인'],
	[/^(재질|소재)$/, '재료'],
	[/^(몸의 부분|몸|신체)$/, '신체 부위'],
	[/^(교통수단|차|교통)$/, '탈것'],
	[/^(시간|기간 동안|얼마 동안|시간의 길이)$/, '기간'],
	[/^(곡|노래 제목)$/, '노래'],
	[/^(영화 제목)$/, '영화'],
	[/^(프로그램|방송|드라마|예능|만화)$/, 'TV 프로그램'],
	[/^(회사|상표)$/, '브랜드'],
	[/^(수업|교과)$/, '과목'],
	[/^(한 글자|자음)$/, '글자'],
	[/^(말|낱말)$/, '단어'],
	[/^(이상한 말|재미있는 말|지어낸 말|아무 말)$/, '웃긴 말'],
	[/^(외침|감탄|비명)$/, '감탄사'],
	[/^(댄스|춤 이름)$/, '춤'],
	[/^(좋아하는 일)$/, '취미'],
	[/^(달|몇 월)$/, '월'],
	[/^(별)$/, '행성'],
	[/^(벌레)$/, '곤충'],
	[/^(생선)$/, '물고기'],
	[/^(빌딩)$/, '건물'],
	[/^(스포츠|게임)$/, '운동'],
	[/^(질병|아픈 곳)$/, '병'],
	[/^(친척|가족 구성원)$/, '가족'],
	[/^(야채)$/, '채소'],
	[/^(색)$/, '색깔'],
];

/** English word types, for Korean stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: '형용사',
	noun: '명사',
	'plural noun': '명사',
	verb: '동사',
	adverb: '부사',
	name: '이름',
	'boy name': '남자 이름',
	'girl name': '여자 이름',
	'last name': '성',
	place: '장소',
	animal: '동물',
	food: '음식',
	number: '숫자',
	color: '색깔',
	colour: '색깔',
	'body part': '신체 부위',
	city: '도시',
	country: '나라',
	feeling: '기분',
	emotion: '기분',
	occupation: '직업',
	job: '직업',
	sound: '소리',
	'article of clothing': '옷',
	clothing: '옷',
	weather: '날씨',
	superhero: '슈퍼히어로',
	'historical figure': '역사 인물',
	celebrity: '유명인',
	fruit: '과일',
	vegetable: '채소',
	vehicle: '탈것',
	exclamation: '감탄사',
	beverage: '음료',
	drink: '음료',
	insect: '곤충',
	room: '방',
	building: '건물',
	furniture: '가구',
	toy: '장난감',
	tool: '도구',
	bird: '새',
	fish: '물고기',
	pet: '반려동물',
	monster: '상상의 생물',
	sport: '운동',
	disease: '병',
	dessert: '디저트',
	candy: '디저트',
	movie: '영화',
	song: '노래',
	'tv show': 'TV 프로그램',
	planet: '행성',
	month: '월',
	letter: '글자',
	word: '단어',
	'silly word': '웃긴 말',
	instrument: '악기',
	material: '재료',
};

// Words around a word type that don't change what is asked for: "좋아하는 동물", "아무 음식", "다른 이름".
const FILLER = /^(좋아하는|제일 좋아하는|가장 좋아하는|아무|어떤|다른|같은|또 다른|한|하나의|너의|당신의|the|a|an|your|same|random|another)\s+/;
const TRAILING = /\s*(이름|하나|들)$/;

function tidy(prompt: string): string {
	let t = prompt
		.normalize('NFKC')
		.toLowerCase()
		.replace(/[0-9()[\]{}"“”〈〉《》#:!?.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		if (CATEGORIES[t] || ENGLISH[t]) break;
		t = t.replace(FILLER, '');
		const trimmed = t.replace(TRAILING, '').trim();
		if (trimmed && !CATEGORIES[t]) t = trimmed;
	}
	return t;
}

function keyFor(t: string): string | null {
	if (CATEGORIES[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias) return alias;
	if (ENGLISH[t]) return ENGLISH[t];
	return null;
}

function categoryOf(prompt: string): Category | null {
	const t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	let key = keyFor(t);
	const words = t.split(' ');
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
	return key ? CATEGORIES[key] : null;
}

/** Help text for a blank, e.g. "동물: 코끼리, 기린, 너구리." */
export function describe(prompt: string): string {
	return categoryOf(prompt)?.hint ?? '';
}

/** A random wand word for a blank. */
export function fill(prompt: string): string {
	const words = categoryOf(prompt)?.words;
	if (!words?.length) return '';
	return words[Math.floor(Math.random() * words.length)];
}

/**
 * Makes the words glued to the answers fit them, in place:
 * - "(동물)이 나타났다" with "고양이" → "고양이가 나타났다"; "(이름)아" with "민수" → "민수야"; "(장소)으로" with "서울" → "서울로".
 * - "(동사)고" with "춤추다" → "춤추고"; "(동사)는" with "놀다" → "노는".
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const categories = prompts.map((p) => categoryOf(p));
	for (let i = 1; i < segments.length; i += 2) {
		const s = segments[i];
		const next = segments[i + 1];
		if (s.kind !== 'word' || !answered[s.promptIndex] || next?.kind !== 'text') continue;
		const category = categories[s.promptIndex];
		if (category?.kind === 'verb') {
			if (!/^[가-힣]/.test(next.text)) continue;
			const stem = stemOf(s.text);
			s.text = next.text.startsWith('는') ? dropL(stem) : stem;
			continue;
		}
		if (category?.kind === 'adjective') continue;
		next.text = fitParticle(s.text, next.text);
	}
}

export { CATEGORIES };
