// Game rules for Chinese (Simplified) stories: what a blank asks for, its hint and wand words, and two small fixes in the finished story:
// the measure word before a noun blank ("一个(动物)" with "猫" → "一只猫") and doubled 的/地 ("(形容词)的" with "大的" → "大的").
//
// Authors write 个 before a noun blank ("一个", "两个", "这个", "那个", "每个"); the game puts the noun's own measure word there when it knows it.
import type { StorySegment } from '../lib';
import { bare, CATEGORIES, MEASURE, type Category } from './words';

/** Ways of writing a word type, mapped to a category: "东西" → "名词", "工作" → "职业". */
const ALIASES: [RegExp, string][] = [
	[/^(形容|描述词|描述的词|形容的词)$/, '形容词'],
	[/^(东西|物品|物体|物件|复数名词|名词复数)$/, '名词'],
	[/^(动作|做的事|一个动作|动词短语)$/, '动词'],
	[/^(怎么做|方式)$/, '副词'],
	[/^(男孩|男生|男人|男|男的|男孩子)(的)?(名字)?$/, '男孩名字'],
	[/^(女孩|女生|女人|女|女的|女孩子)(的)?(名字)?$/, '女孩名字'],
	[/^(人名|昵称|外号|小名|人的名字|名)$/, '名字'],
	[/^(姓氏|姓名的姓)$/, '姓'],
	[/^(地点|场所|位置|去处|地儿)$/, '地方'],
	[/^(城市名|城市的名字|城)$/, '城市'],
	[/^(国名|国家名)$/, '国家'],
	[/^(小动物|野生动物|动物们)$/, '动物'],
	[/^(怪物|妖怪|神话生物|魔法生物|奇幻生物|怪兽)$/, '神奇生物'],
	[/^(吃的|菜|美食|一道菜|饭菜|零食)$/, '食物'],
	[/^(甜品|点心|甜食|糖果|糖)$/, '甜点'],
	[/^(喝的|饮品)$/, '饮料'],
	[/^(情绪|感觉|感受)$/, '心情'],
	[/^(工作|行业)$/, '职业'],
	[/^(声响|拟声词|音效|响声)$/, '声音'],
	[/^(衣物|服装|穿的|衣服鞋帽)$/, '衣服'],
	[/^(气候)$/, '天气'],
	[/^(数|号码|数目)$/, '数字'],
	[/^(英雄|超人)$/, '超级英雄'],
	[/^(古人|历史名人)$/, '历史人物'],
	[/^(明星|歌手|演员|网红|运动员|名星)$/, '名人'],
	[/^(材质)$/, '材料'],
	[/^(部位|器官|身体的一部分|身体部分)$/, '身体部位'],
	[/^(车|车辆|交通)$/, '交通工具'],
	[/^(时间|时长|多久|多长时间)$/, '一段时间'],
	[/^(歌|歌名)$/, '歌曲'],
	[/^(片名|影片)$/, '电影'],
	[/^(电视剧|节目|综艺|动画片)$/, '电视节目'],
	[/^(公司|牌子)$/, '品牌'],
	[/^(科目|课程|课)$/, '学科'],
	[/^(汉字)$/, '字'],
	[/^(词语|单词)$/, '词'],
	[/^(好笑的词|搞笑词|奇怪的词|编的词|怪词)$/, '搞笑的词'],
	[/^(感叹|叹词|口头禅|一句感叹)$/, '感叹词'],
	[/^(舞|跳舞)$/, '舞蹈'],
	[/^(兴趣|兴趣爱好)$/, '爱好'],
	[/^(星期|周几)$/, '星期几'],
	[/^(月)$/, '月份'],
	[/^(行星)$/, '星球'],
	[/^(虫子|小虫|虫)$/, '昆虫'],
	[/^(鸟儿|小鸟)$/, '鸟'],
	[/^(建筑物|楼|大楼)$/, '建筑'],
	[/^(体育运动|体育|游戏)$/, '运动'],
	[/^(病|毛病)$/, '疾病'],
	[/^(家人|家庭成员|亲人)$/, '亲戚'],
];

/** English word types, for Chinese stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: '形容词',
	noun: '名词',
	'plural noun': '名词',
	verb: '动词',
	adverb: '副词',
	name: '名字',
	'boy name': '男孩名字',
	'girl name': '女孩名字',
	'last name': '姓',
	place: '地方',
	animal: '动物',
	food: '食物',
	number: '数字',
	color: '颜色',
	colour: '颜色',
	'body part': '身体部位',
	city: '城市',
	country: '国家',
	feeling: '心情',
	emotion: '心情',
	occupation: '职业',
	job: '职业',
	sound: '声音',
	'article of clothing': '衣服',
	clothing: '衣服',
	weather: '天气',
	superhero: '超级英雄',
	'historical figure': '历史人物',
	celebrity: '名人',
	fruit: '水果',
	vegetable: '蔬菜',
	vehicle: '交通工具',
	exclamation: '感叹词',
	beverage: '饮料',
	drink: '饮料',
	insect: '昆虫',
	room: '房间',
	building: '建筑',
	furniture: '家具',
	toy: '玩具',
	tool: '工具',
	bird: '鸟',
	fish: '鱼',
	pet: '宠物',
	monster: '神奇生物',
	sport: '运动',
	disease: '疾病',
	dessert: '甜点',
	candy: '甜点',
	movie: '电影',
	song: '歌曲',
	'tv show': '电视节目',
	planet: '星球',
	month: '月份',
	letter: '字',
	word: '词',
	'silly word': '搞笑的词',
	instrument: '乐器',
	material: '材料',
};

// Words around a word type that don't change what is asked for: "一个动物", "你最喜欢的食物", "另一个名字", "动物的名字".
const FILLER = /^(一个|一种|一只|一样|一位|某个|某种|随便一个|随便|另一个|另外一个|同一个|同样的|你的|你最喜欢的|最喜欢的|喜欢的|一些|很多|几个|the |a |an |your |same |random |another )/;
const TRAILING = /(的名字|的名称|名称|们)$/;

function tidy(prompt: string): string {
	let t = prompt
		.normalize('NFKC')
		.toLowerCase()
		.replace(/[0-9()[\]{}"“”«»《》#:!?.*,，。！？、：（）\s]/g, '')
		.trim();
	if (/^[a-z]/.test(prompt.trim().toLowerCase())) t = prompt.toLowerCase().replace(/[0-9()[\]{}"“”#:!?.*,]/g, ' ').replace(/\s+/g, ' ').trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		t = t.replace(FILLER, '');
		const trimmed = t.replace(TRAILING, '');
		if (trimmed && !CATEGORIES[t]) t = trimmed;
	}
	return t;
}

function keyFor(t: string): string | null {
	if (CATEGORIES[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias) return alias;
	if (ENGLISH[t]) return ENGLISH[t];
	// "可爱的动物", "中国城市": the word type at the end.
	let best: string | null = null;
	for (const key of Object.keys(CATEGORIES)) if (t.endsWith(key) && (!best || key.length > best.length)) best = key;
	return best;
}

function categoryOf(prompt: string): Category | null {
	const t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	const key = keyFor(t) ?? keyFor(t.replace(/^.*的/, ''));
	return key ? CATEGORIES[key] : null;
}

/** Help text for a blank, e.g. "一种动物：大象、长颈鹿、熊猫。" */
export function describe(prompt: string): string {
	return categoryOf(prompt)?.hint ?? '';
}

/** A random wand word for a blank. */
export function fill(prompt: string): string {
	const words = categoryOf(prompt)?.words;
	if (!words?.length) return '';
	return bare(words[Math.floor(Math.random() * words.length)]);
}

const NUMERAL = '[一二两三四五六七八九十百千万几这那每哪半]|\\d+';
/** A written "一个", "这个", "3个" right before the blank. */
const GE_BEFORE = new RegExp(`(${NUMERAL})(\\s*)个(\\s*)$`);
/** An answer that brings its own number and measure word: "三把伞", "一只猫". */
const OWN_MEASURE = new RegExp(`^(?:${NUMERAL})\\s*[个只本条张把位头匹件双辆台座颗朵棵块杯碗片支架盏扇首部封套顶副场次阵根串粒枚艘列家所栋间道声团锅笼盘包瓶罐面幅口]`);

/** The measure word for an answer: the whole word, or the longest known noun it ends with ("大熊猫" → "熊猫" → 只). */
function measureOf(answer: string): string | null {
	const word = answer.trim();
	for (let i = 0; i < word.length; i++) {
		const m = MEASURE[word.slice(i)];
		if (m) return m;
	}
	return null;
}

/**
 * Makes the finished story read well, in place:
 * - "一个(动物)" with "猫" → "一只猫"; with "三把伞" the story's "一个" goes.
 * - "(形容词)的" with "大的" and "(副词)地" with "慢慢地" don't double the 的/地.
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const categories = prompts.map((p) => categoryOf(p));
	const categoryAt = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? categories[s.promptIndex] : null;
	};

	for (let i = 1; i < segments.length; i += 2) {
		const category = categoryAt(i);
		if (!category) continue;
		const next = segments[i + 1];
		if (next?.kind === 'text') {
			const doubled = segments[i].text.match(/([的地得])\s*$/)?.[1];
			if (doubled && next.text.startsWith(doubled)) segments[i].text = segments[i].text.replace(/[的地得]\s*$/, '');
		}
		if (category.kind !== 'noun') continue;

		// The measure word goes before the noun, or before the adjectives that describe it: "一个(形容词)的(动物)".
		let j = i - 1;
		while (j >= 2 && /^\s*的?\s*$/.test(segments[j].text) && categoryAt(j - 1)?.kind === 'adjective') j -= 2;
		const lead = segments[j];
		if (lead?.kind !== 'text' || !GE_BEFORE.test(lead.text)) continue;
		if (j === i - 1 && OWN_MEASURE.test(segments[i].text.trim())) {
			lead.text = lead.text.replace(GE_BEFORE, '');
			continue;
		}
		const measure = measureOf(segments[i].text);
		if (measure && measure !== '个') lead.text = lead.text.replace(GE_BEFORE, (_, n: string, a: string, b: string) => `${n}${a}${measure}${b}`);
	}
}

export { CATEGORIES };
