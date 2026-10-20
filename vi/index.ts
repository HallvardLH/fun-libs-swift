// Game rules for Vietnamese stories: what a blank asks for, its hint and wand words, and the classifier before a noun blank
// ("một cái (Con vật)" with "mèo" → "một con mèo", "hai cái (Trái cây)" with "xoài" → "hai quả xoài").
//
// Authors write "cái" before a noun blank; the game puts the noun's own classifier there when it knows it.
import type { StorySegment } from '../lib';
import { bare, CATEGORIES, CLASSIFIER, type Category } from './words';

/** Ways of writing a word type, mapped to a category: "đồ vật" → "danh từ", "công việc" → "nghề nghiệp". */
const ALIASES: [RegExp, string][] = [
	[/^(tính từ miêu tả|từ miêu tả|miêu tả)$/, 'tính từ'],
	[/^(đồ vật|vật|đồ|thứ gì đó|danh từ số nhiều|đồ vật số nhiều)$/, 'danh từ'],
	[/^(hành động|việc làm|động tác)$/, 'động từ'],
	[/^(cách làm|phó từ)$/, 'trạng từ'],
	[/^(tên (bạn |người )?(nam|con trai|đàn ông)|con trai|đàn ông|nam)$/, 'tên con trai'],
	[/^(tên (bạn |người )?(nữ|con gái|phụ nữ)|con gái|phụ nữ|nữ)$/, 'tên con gái'],
	[/^(tên người|biệt danh|tên một người|tên gọi)$/, 'tên'],
	[/^(dòng họ)$/, 'họ'],
	[/^(nơi|chỗ|địa danh)$/, 'địa điểm'],
	[/^(tỉnh|tỉnh thành|thành phố lớn)$/, 'thành phố'],
	[/^(nước|đất nước)$/, 'quốc gia'],
	[/^(động vật|loài vật|con thú)$/, 'con vật'],
	[/^(vật nuôi)$/, 'thú cưng'],
	[/^(quái vật|yêu quái|ma quỷ|sinh vật thần thoại)$/, 'sinh vật tưởng tượng'],
	[/^(đồ ăn|thức ăn|món|món ăn vặt|đồ ăn vặt)$/, 'món ăn'],
	[/^(đồ ngọt|tráng miệng|món tráng miệng|bánh kẹo)$/, 'món ngọt'],
	[/^(thức uống|nước uống|đồ uống lạnh)$/, 'đồ uống'],
	[/^(tâm trạng|cảm giác)$/, 'cảm xúc'],
	[/^(công việc|nghề)$/, 'nghề nghiệp'],
	[/^(tiếng động|tiếng kêu|từ tượng thanh)$/, 'âm thanh'],
	[/^(trang phục|đồ mặc|áo quần)$/, 'quần áo'],
	[/^(con số)$/, 'số'],
	[/^(anh hùng|siêu nhân)$/, 'siêu anh hùng'],
	[/^(danh nhân|nhân vật lịch sử nổi tiếng)$/, 'nhân vật lịch sử'],
	[/^(ca sĩ|diễn viên|ngôi sao|cầu thủ|người nổi tiếng nào đó)$/, 'người nổi tiếng'],
	[/^(vật liệu)$/, 'chất liệu'],
	[/^(bộ phận|phần cơ thể|bộ phận trên cơ thể)$/, 'bộ phận cơ thể'],
	[/^(xe|xe cộ|phương tiện giao thông)$/, 'phương tiện'],
	[/^(thời gian|bao lâu)$/, 'khoảng thời gian'],
	[/^(ca khúc|tên bài hát)$/, 'bài hát'],
	[/^(bộ phim|tên phim)$/, 'phim'],
	[/^(chương trình|chương trình truyền hình|phim hoạt hình)$/, 'chương trình tv'],
	[/^(công ty|nhãn hiệu|hãng)$/, 'thương hiệu'],
	[/^(môn)$/, 'môn học'],
	[/^(chữ)$/, 'chữ cái'],
	[/^(từ ngữ|một từ)$/, 'từ'],
	[/^(từ buồn cười|từ vô nghĩa|từ bịa|từ lạ)$/, 'từ ngộ nghĩnh'],
	[/^(câu cảm thán|cảm thán|tiếng hét|thán từ)$/, 'câu cảm thán'],
	[/^(nhảy|múa|điệu múa)$/, 'điệu nhảy'],
	[/^(thú vui)$/, 'sở thích'],
	[/^(ngày trong tuần)$/, 'thứ'],
	[/^(sao)$/, 'hành tinh'],
	[/^(sâu bọ|con bọ)$/, 'côn trùng'],
	[/^(con chim)$/, 'chim'],
	[/^(con cá)$/, 'cá'],
	[/^(công trình|ngôi nhà)$/, 'tòa nhà'],
	[/^(thể thao|trò chơi)$/, 'môn thể thao'],
	[/^(căn bệnh|ốm)$/, 'bệnh'],
	[/^(họ hàng|thành viên gia đình|gia đình)$/, 'người thân'],
	[/^(hoa quả|quả|trái)$/, 'trái cây'],
	[/^(rau|củ)$/, 'rau củ'],
	[/^(đàn|nhạc khí)$/, 'nhạc cụ'],
	[/^(đồ nghề)$/, 'dụng cụ'],
	[/^(căn phòng)$/, 'phòng'],
	[/^(nội thất)$/, 'đồ nội thất'],
	[/^(màu)$/, 'màu sắc'],
];

/** English word types, for Vietnamese stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'tính từ',
	noun: 'danh từ',
	'plural noun': 'danh từ',
	verb: 'động từ',
	adverb: 'trạng từ',
	name: 'tên',
	'boy name': 'tên con trai',
	'girl name': 'tên con gái',
	'last name': 'họ',
	place: 'địa điểm',
	animal: 'con vật',
	food: 'món ăn',
	number: 'số',
	color: 'màu sắc',
	colour: 'màu sắc',
	'body part': 'bộ phận cơ thể',
	city: 'thành phố',
	country: 'quốc gia',
	feeling: 'cảm xúc',
	emotion: 'cảm xúc',
	occupation: 'nghề nghiệp',
	job: 'nghề nghiệp',
	sound: 'âm thanh',
	'article of clothing': 'quần áo',
	clothing: 'quần áo',
	weather: 'thời tiết',
	superhero: 'siêu anh hùng',
	'historical figure': 'nhân vật lịch sử',
	celebrity: 'người nổi tiếng',
	fruit: 'trái cây',
	vegetable: 'rau củ',
	vehicle: 'phương tiện',
	exclamation: 'câu cảm thán',
	beverage: 'đồ uống',
	drink: 'đồ uống',
	insect: 'côn trùng',
	room: 'phòng',
	building: 'tòa nhà',
	furniture: 'đồ nội thất',
	toy: 'đồ chơi',
	tool: 'dụng cụ',
	bird: 'chim',
	fish: 'cá',
	pet: 'thú cưng',
	monster: 'sinh vật tưởng tượng',
	sport: 'môn thể thao',
	disease: 'bệnh',
	dessert: 'món ngọt',
	candy: 'món ngọt',
	movie: 'phim',
	song: 'bài hát',
	'tv show': 'chương trình tv',
	planet: 'hành tinh',
	month: 'tháng',
	letter: 'chữ cái',
	word: 'từ',
	'silly word': 'từ ngộ nghĩnh',
	instrument: 'nhạc cụ',
	material: 'chất liệu',
};

// Words around a word type that don't change what is asked for: "Một con vật", "Món ăn yêu thích", "Tên một loại trái cây".
const FILLER = /^(một|con|cái|loại|một loại|tên một|tên của một|kiểu|the|a|an|your|same|random|another)\s+/;
const TRAILING = /\s+(yêu thích|ưa thích|bất kỳ|nào đó|khác|số nhiều|nữa)$/;

function tidy(prompt: string): string {
	let t = prompt
		.normalize('NFC')
		.toLowerCase()
		.replace(/\//g, ' ')
		.replace(/[0-9()[\]{}"“”#:!?.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		if (CATEGORIES[t] || ENGLISH[t]) break;
		t = t.replace(FILLER, '').replace(TRAILING, '');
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

/** Help text for a blank, e.g. "Một con vật: voi, hươu cao cổ, trâu." */
export function describe(prompt: string): string {
	return categoryOf(prompt)?.hint ?? '';
}

/** A random wand word for a blank. */
export function fill(prompt: string): string {
	const words = categoryOf(prompt)?.words;
	if (!words?.length) return '';
	return bare(words[Math.floor(Math.random() * words.length)]);
}

/** Classifiers a player may type themselves at the start of an answer: "con quay", "quả bóng", "chiếc xe". */
const CLASSIFIERS = new Set([...Object.values(CLASSIFIER), 'cái', 'con', 'chiếc', 'quả', 'trái', 'cuốn', 'quyển', 'tấm', 'tờ', 'bông', 'cây', 'ngôi', 'người']);
/** A written "cái " right before the blank. */
const CAI = /(^|[^\p{L}])([Cc])ái(\s+)$/u;

/** The classifier for an answer: the whole answer, or the longest known noun it starts with ("mèo đen" → "mèo"). */
function classifierOf(answer: string): string | null {
	const words = answer.trim().toLowerCase().split(/\s+/);
	for (let i = words.length; i >= 1; i--) {
		const c = CLASSIFIER[words.slice(0, i).join(' ')];
		if (c) return c;
	}
	return null;
}

/** Makes the classifier before a noun answer fit it, in place: "một cái (Con vật)" with "mèo" → "một con mèo". */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const categories = prompts.map((p) => categoryOf(p));
	for (let i = 1; i < segments.length; i += 2) {
		const s = segments[i];
		if (s.kind !== 'word' || !answered[s.promptIndex] || categories[s.promptIndex]?.kind !== 'noun') continue;
		const lead = segments[i - 1];
		if (lead?.kind !== 'text' || !CAI.test(lead.text)) continue;
		const answer = s.text.trim().toLowerCase();
		const first = answer.split(/\s+/)[0];
		// "quả bóng", "con quay", "người ngoài hành tinh": the answer starts with a classifier (and isn't a noun that takes another one).
		const own = CLASSIFIERS.has(first) && answer.includes(' ') && (!CLASSIFIER[answer] || CLASSIFIER[answer] === first);
		if (own) {
			// The answer brings its own classifier: drop the story's.
			lead.text = lead.text.replace(CAI, (_, before: string) => before);
			continue;
		}
		const classifier = classifierOf(s.text);
		if (!classifier || classifier === 'cái') continue;
		lead.text = lead.text.replace(CAI, (_, before: string, c: string, space: string) => `${before}${c === 'C' ? classifier[0].toUpperCase() + classifier.slice(1) : classifier}${space}`);
	}
}

export { CATEGORIES };
