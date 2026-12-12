// Game rules for Japanese stories: what a blank asks for, its hint and wand words, and two small fixes in the finished story:
// な or の after an adjective answer that comes right before a noun ("(形容詞)犬" with "静か" → "静かな犬", with "ふわふわ" → "ふわふわの犬")
// and a doubled の/な/と/に after an answer ("(形容詞)の" with "ふわふわの" → "ふわふわの").
import type { StorySegment } from '../lib';
import { CATEGORIES, NA_ENDING_IN_I, NO_ADJECTIVES, type Category } from './words';

/** Ways of writing a word type, mapped to a category: "もの" → "名詞", "仕事" → "職業". */
const ALIASES: [RegExp, string][] = [
	[/^(様子を表す言葉|ようすを表す言葉|形容|けいようし|い形容詞|な形容詞)$/, '形容詞'],
	[/^(もの|物|何か|なにか|物の名前|ものの名前|めいし)$/, '名詞'],
	[/^(動詞の?過去|過去形|過去の動詞|たけい|た形|動詞た形|したこと|動詞過去形)$/, '動詞の過去形'],
	[/^(動き|うごき|すること|動作|どうし|動詞辞書形|辞書形)$/, '動詞'],
	[/^(どんなふうに|様子|ふくし)$/, '副詞'],
	[/^(男の子|男性|男の人|男)(の名前)?$/, '男の子の名前'],
	[/^(女の子|女性|女の人|女)(の名前)?$/, '女の子の名前'],
	[/^(人の名前|あだ名|ニックネーム|なまえ)$/, '名前'],
	[/^(苗字|みょうじ|姓)$/, '名字'],
	[/^(ところ|所|地名|スポット)$/, '場所'],
	[/^(町|街|まち|市)$/, '都市'],
	[/^(くに|国名)$/, '国'],
	[/^(どうぶつ|生き物|いきもの)$/, '動物'],
	[/^(怪物|モンスター|妖怪|ようかい|おばけ|魔物)$/, '空想の生き物'],
	[/^(たべもの|料理|食事|ごはん|ご飯|メニュー)$/, '食べ物'],
	[/^(デザート|スイーツ|おかし|甘いもの|あまいもの)$/, 'お菓子'],
	[/^(のみもの|ドリンク)$/, '飲み物'],
	[/^(感情|きもち|気分)$/, '気持ち'],
	[/^(仕事|しごと|職|しょくぎょう)$/, '職業'],
	[/^(擬音語|擬音|効果音|おと|オノマトペ|鳴き声)$/, '音'],
	[/^(衣服|洋服|ふく|着る物|着るもの|服装)$/, '服'],
	[/^(てんき)$/, '天気'],
	[/^(数|かず|すうじ|番号)$/, '数字'],
	[/^(ヒーロー|英雄)$/, 'スーパーヒーロー'],
	[/^(偉人|歴史の人物|歴史人物)$/, '歴史上の人物'],
	[/^(芸能人|スター|歌手|俳優|女優|スポーツ選手|ユーチューバー|有名な人)$/, '有名人'],
	[/^(材料|ざいりょう|そざい)$/, '素材'],
	[/^(体の一部|からだの部分|からだの一部|体のパーツ|部位)$/, '体の部分'],
	[/^(のりもの|車|交通手段)$/, '乗り物'],
	[/^(時間|時間の長さ|じかん|長さ)$/, '期間'],
	[/^(曲|うた|歌の名前|曲名)$/, '歌'],
	[/^(えいが|映画の名前)$/, '映画'],
	[/^(番組|テレビ|アニメ|ドラマ)$/, 'テレビ番組'],
	[/^(会社|メーカー)$/, 'ブランド'],
	[/^(科目|授業|学校の教科)$/, '教科'],
	[/^(ひらがな|カタカナ|一文字)$/, '文字'],
	[/^(単語|ことば)$/, '言葉'],
	[/^(おもしろい言葉|面白い言葉|へんなことば|作った言葉|ふしぎな言葉)$/, '変な言葉'],
	[/^(さけび|叫び|叫び声|さけび声|感動詞|かんたんし)$/, '感嘆詞'],
	[/^(おどり|踊り)$/, 'ダンス'],
	[/^(しゅみ)$/, '趣味'],
	[/^(ようび|週の日)$/, '曜日'],
	[/^(つき|何月)$/, '月'],
	[/^(星|ほし|わくせい)$/, '惑星'],
	[/^(むし|昆虫|こんちゅう)$/, '虫'],
	[/^(とり)$/, '鳥'],
	[/^(さかな)$/, '魚'],
	[/^(たてもの|ビル)$/, '建物'],
	[/^(運動|競技|ゲーム)$/, 'スポーツ'],
	[/^(びょうき|症状)$/, '病気'],
	[/^(家族|かぞく|身内|しんせき)$/, '親戚'],
	[/^(くだもの|フルーツ)$/, '果物'],
	[/^(やさい)$/, '野菜'],
	[/^(がっき)$/, '楽器'],
	[/^(どうぐ)$/, '道具'],
	[/^(へや)$/, '部屋'],
	[/^(いろ|カラー)$/, '色'],
];

/** English word types, for Japanese stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: '形容詞',
	noun: '名詞',
	'plural noun': '名詞',
	verb: '動詞',
	'verb -ed': '動詞の過去形',
	'past tense verb': '動詞の過去形',
	adverb: '副詞',
	name: '名前',
	'boy name': '男の子の名前',
	'girl name': '女の子の名前',
	'last name': '名字',
	place: '場所',
	animal: '動物',
	food: '食べ物',
	number: '数字',
	color: '色',
	colour: '色',
	'body part': '体の部分',
	city: '都市',
	country: '国',
	feeling: '気持ち',
	emotion: '気持ち',
	occupation: '職業',
	job: '職業',
	sound: '音',
	'article of clothing': '服',
	clothing: '服',
	weather: '天気',
	superhero: 'スーパーヒーロー',
	'historical figure': '歴史上の人物',
	celebrity: '有名人',
	fruit: '果物',
	vegetable: '野菜',
	vehicle: '乗り物',
	exclamation: '感嘆詞',
	beverage: '飲み物',
	drink: '飲み物',
	insect: '虫',
	room: '部屋',
	building: '建物',
	furniture: '家具',
	toy: 'おもちゃ',
	tool: '道具',
	bird: '鳥',
	fish: '魚',
	pet: 'ペット',
	monster: '空想の生き物',
	sport: 'スポーツ',
	disease: '病気',
	dessert: 'お菓子',
	candy: 'お菓子',
	movie: '映画',
	song: '歌',
	'tv show': 'テレビ番組',
	planet: '惑星',
	month: '月',
	letter: '文字',
	word: '言葉',
	'silly word': '変な言葉',
	instrument: '楽器',
	material: '素材',
};

// Words around a word type that don't change what is asked for: "好きな動物", "あなたのお気に入りの食べ物", "別の名前".
const FILLER = /^(あなたの|きみの|君の|自分の|好きな|すきな|大好きな|お気に入りの|何かの|なにかの|ある|一つの|ひとつの|別の|べつの|同じ|おなじ|もう一つの|もうひとつの|ランダムな|適当な|the |a |an |your |same |random |another )/;
const TRAILING = /(の名前|の名|たち|達)$/;

function tidy(prompt: string): string {
	const raw = prompt.normalize('NFKC');
	if (/^[a-z]/i.test(raw.trim())) return raw.toLowerCase().replace(/[0-9()[\]{}"“”#:!?.*,]/g, ' ').replace(/\s+/g, ' ').trim();
	let t = raw.replace(/[0-9()[\]{}"“”「」『』#:!?.*,、。！？：・\s]/g, '').trim();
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
	// "かわいい動物", "日本の都市": the word type at the end.
	let best: string | null = null;
	for (const key of Object.keys(CATEGORIES)) if (key.length > 1 && t.endsWith(key) && (!best || key.length > best.length)) best = key;
	return best;
}

function categoryOf(prompt: string): Category | null {
	const t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	const key = keyFor(t) ?? keyFor(t.replace(/^.*の/, ''));
	return key ? CATEGORIES[key] : null;
}

/** Help text for a blank, e.g. "動物：ゾウ、キリン、タヌキ。" */
export function describe(prompt: string): string {
	return categoryOf(prompt)?.hint ?? '';
}

/** A random wand word for a blank. */
export function fill(prompt: string): string {
	const words = categoryOf(prompt)?.words;
	if (!words?.length) return '';
	return words[Math.floor(Math.random() * words.length)];
}

/** What can follow an adjective that isn't a noun: a copula, a particle, punctuation. */
const PREDICATE = /^(\s|$|[、。！？!?」』…ー〜]|です|でした|でしょう|だ|だった|じゃ|では|な|の|に|で|と|ね|よ|か|って|すぎ|そう|くて|かった|く)/;

/** The form an adjective answer takes right before a noun: "静か" → "静かな", "ふわふわ" → "ふわふわの", "大きい" stays. */
function attributive(answer: string): string {
	const a = answer.trim();
	if (!a || (/[なのい]$/.test(a) && !NA_ENDING_IN_I.has(a))) return answer;
	if (NO_ADJECTIVES.has(a)) return `${answer}の`;
	if (/だ$/.test(a)) return `${answer.replace(/だ\s*$/, '')}な`;
	return `${answer}な`;
}

/**
 * Makes the finished story read well, in place:
 * - "(形容詞)犬" with "静か" → "静かな犬"; with "ふわふわ" → "ふわふわの犬"; "大きい" and "静かな" stay as they are.
 * - "(形容詞)の(名詞)" with "ふわふわの" doesn't double the の; the same for な, と and に.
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
		const next = segments[i + 1]?.kind === 'text' ? segments[i + 1].text : '';
		const doubled = segments[i].text.match(/([のなとに])\s*$/)?.[1];
		if (doubled && next.startsWith(doubled)) {
			segments[i].text = segments[i].text.replace(/[のなとに]\s*$/, '');
			continue;
		}
		if (category.kind !== 'adjective') continue;
		const beforeNoun = next === '' ? categoryAt(i + 2)?.kind === 'noun' : !PREDICATE.test(next);
		if (beforeNoun) segments[i].text = attributive(segments[i].text);
	}
}

export { CATEGORIES };
