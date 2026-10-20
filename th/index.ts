// Game rules for Thai stories: what a blank asks for, its hint and wand words, and small fixes in the finished story.
// Thai doesn't inflect, and words aren't separated by spaces, so answers glue straight into the text ("ฉันเห็น(สัตว์)อันหนึ่ง").
// What changes is the classifier (ลักษณนาม) after a noun: authors write the placeholder อัน after a noun blank, with a number before it or
// หนึ่ง/นี้/นั้น/เดียว… after it ("(สัตว์)อันหนึ่ง", "(ผลไม้)สามอัน", "(อาหาร)อันนี้", "(สัตว์)อัน(คำคุณศัพท์)"), and the game puts the
// answer's own classifier there ("แมวตัวหนึ่ง", "มะม่วงสามลูก", "ส้มตำจานนี้"). An answer that brings its own classifier ("แมวตัวหนึ่ง")
// gives it to the story's phrase and loses its own, so nothing doubles. It also drops a word typed twice at the seam ("นาย(ชื่อ)" with
// "นายมานะ", "สี(สี)" with "สีแดง", "(คำคุณศัพท์)มาก" with "สวยมาก") and puts spaces around Latin or digit answers, as Thai typesetting does.
import type { StorySegment } from '../lib';
import { bare, CATEGORIES, CLASSIFIERS, norm, NOUNS, type Category } from './words';

/** Ways of writing a word type, mapped to a category: "สิ่งของ" → "คำนาม", "งาน" → "อาชีพ". */
const ALIASES: [RegExp, string][] = [
	[/^(คุณศัพท์|คำวิเศษณ์|วิเศษณ์|คำบอกลักษณะ|คำขยาย|คำคุณศัพท์บอกลักษณะ|ลักษณะ)$/, 'คำคุณศัพท์'],
	[/^(นาม|สิ่งของ|ของ|สิ่ง|วัตถุ|ของใช้|คำนามพหูพจน์|นามพหูพจน์)$/, 'คำนาม'],
	[/^(กริยา|การกระทำ|ท่าทาง|สิ่งที่ทำ)$/, 'คำกริยา'],
	[/^(กริยาวิเศษณ์|วิธีทำ|อย่างไร|ทำอย่างไร)$/, 'คำกริยาวิเศษณ์'],
	[/^(ชื่อ(เด็ก)?(ผู้)?ชาย|ชื่อเด็กชาย|ผู้ชาย|เด็กผู้ชาย|เด็กชาย|ชาย|ชื่อผู้ชายไทย)$/, 'ชื่อผู้ชาย'],
	[/^(ชื่อ(เด็ก)?(ผู้)?หญิง|ชื่อเด็กหญิง|ผู้หญิง|เด็กผู้หญิง|เด็กหญิง|หญิง|ชื่อผู้หญิงไทย)$/, 'ชื่อผู้หญิง'],
	[/^(ชื่อเล่น|ชื่อคน|ชื่อจริง|ชื่อเพื่อน|คน|ชื่อใครสักคน)$/, 'ชื่อ'],
	[/^(สกุล|ชื่อสกุล|นามสกุลคน)$/, 'นามสกุล'],
	[/^(ที่|สถานที่ท่องเที่ยว|ที่เที่ยว|แหล่ง|ที่ไหน)$/, 'สถานที่'],
	[/^(จังหวัด|ชื่อจังหวัด|ชื่อเมือง|นคร)$/, 'เมือง'],
	[/^(ชาติ|ชื่อประเทศ|ต่างประเทศ)$/, 'ประเทศ'],
	[/^(สัตว์ป่า|สัตว์โลก|ตัวสัตว์|สิงสาราสัตว์)$/, 'สัตว์'],
	[/^(สัตว์ประหลาด|ปีศาจ|สัตว์ในนิทาน|สัตว์ในจินตนาการ|สัตว์ในตำนาน|ตัวละครในนิทาน|ผีสาง|สิ่งมีชีวิตในนิทาน)$/, 'สิ่งมีชีวิตในจินตนาการ'],
	[/^(ของกิน|อาหารไทย|เมนู|เมนูอาหาร|กับข้าว|ของคาว)$/, 'อาหาร'],
	[/^(ของหวาน|ขนมหวาน|ของว่าง|ลูกกวาด)$/, 'ขนม'],
	[/^(น้ำ|ของดื่ม|เครื่องดื่มเย็น)$/, 'เครื่องดื่ม'],
	[/^(อารมณ์|ความรู้สึกตอนนี้)$/, 'ความรู้สึก'],
	[/^(งาน|อาชีพของคน)$/, 'อาชีพ'],
	[/^(เสียงประกอบ|เสียงสัตว์|คำเลียนเสียง)$/, 'เสียง'],
	[/^(เสื้อ|ชุด|เครื่องแต่งกาย|ของที่ใส่)$/, 'เสื้อผ้า'],
	[/^(อากาศ|ลมฟ้าอากาศ)$/, 'สภาพอากาศ'],
	[/^(เลข|จำนวน|ตัวเลขใดๆ|หมายเลข)$/, 'ตัวเลข'],
	[/^(ฮีโร่|ยอดมนุษย์)$/, 'ซูเปอร์ฮีโร่'],
	[/^(บุคคลสำคัญ|คนในประวัติศาสตร์|บุคคลสำคัญในประวัติศาสตร์)$/, 'บุคคลในประวัติศาสตร์'],
	[/^(ดารา|นักร้อง|นักแสดง|นักกีฬา|ยูทูบเบอร์|อินฟลูเอนเซอร์|คนมีชื่อเสียง|เซเลบ)$/, 'คนดัง'],
	[/^(วัตถุดิบ|ของที่ใช้ทำ)$/, 'วัสดุ'],
	[/^(อวัยวะ|ร่างกาย|ส่วนร่างกาย|ส่วนหนึ่งของร่างกาย)$/, 'ส่วนของร่างกาย'],
	[/^(พาหนะ|รถ|ยานยนต์)$/, 'ยานพาหนะ'],
	[/^(เวลา|ช่วงเวลา|นานเท่าไร|นานแค่ไหน)$/, 'ระยะเวลา'],
	[/^(ชื่อเพลง|บทเพลง)$/, 'เพลง'],
	[/^(หนัง|ชื่อหนัง|ชื่อภาพยนตร์)$/, 'ภาพยนตร์'],
	[/^(รายการ|ละคร|ซีรีส์|การ์ตูน|รายการโทรทัศน์)$/, 'รายการทีวี'],
	[/^(แบรนด์|บริษัท|ยี่ห้อสินค้า)$/, 'ยี่ห้อ'],
	[/^(รายวิชา|วิชาเรียน)$/, 'วิชา'],
	[/^(อักษร|พยัญชนะ)$/, 'ตัวอักษร'],
	[/^(คำศัพท์|ศัพท์)$/, 'คำ'],
	[/^(คำตลก|คำตลกๆ|คำแปลก|คำมั่ว|คำมั่วๆ|คำไร้สาระ)$/, 'คำแปลกๆ'],
	[/^(อุทาน|คำร้อง|คำพูดตอนตกใจ)$/, 'คำอุทาน'],
	[/^(ท่าเต้น|เต้น|ระบำ|การฟ้อนรำ|ฟ้อนรำ)$/, 'การเต้น'],
	[/^(อดิเรก|สิ่งที่ชอบทำ)$/, 'งานอดิเรก'],
	[/^(วัน|ชื่อวัน)$/, 'วันในสัปดาห์'],
	[/^(ชื่อเดือน)$/, 'เดือน'],
	[/^(ดาว|ดวงดาว)$/, 'ดาวเคราะห์'],
	[/^(แมง|แมงต่างๆ)$/, 'แมลง'],
	[/^(สิ่งก่อสร้าง|ตึก|บ้าน)$/, 'อาคาร'],
	[/^(การกีฬา|เกม|การละเล่น)$/, 'กีฬา'],
	[/^(โรค|ความเจ็บป่วย|อาการ)$/, 'อาการป่วย'],
	[/^(คนในครอบครัว|ครอบครัว|สมาชิกในครอบครัว)$/, 'ญาติ'],
	[/^(ผลไม้ไทย)$/, 'ผลไม้'],
	[/^(พืชผัก|ผักสวนครัว)$/, 'ผัก'],
	[/^(ดนตรี)$/, 'เครื่องดนตรี'],
	[/^(อุปกรณ์|เครื่องใช้)$/, 'เครื่องมือ'],
	[/^(ห้องในบ้าน)$/, 'ห้อง'],
	[/^(เครื่องเรือน)$/, 'เฟอร์นิเจอร์'],
	[/^(ของเล่นเด็ก)$/, 'ของเล่น'],
];

/** English word types, for Thai stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'คำคุณศัพท์',
	noun: 'คำนาม',
	'plural noun': 'คำนาม',
	object: 'คำนาม',
	thing: 'คำนาม',
	verb: 'คำกริยา',
	adverb: 'คำกริยาวิเศษณ์',
	name: 'ชื่อ',
	'boy name': 'ชื่อผู้ชาย',
	"boy's name": 'ชื่อผู้ชาย',
	'male name': 'ชื่อผู้ชาย',
	'girl name': 'ชื่อผู้หญิง',
	"girl's name": 'ชื่อผู้หญิง',
	'female name': 'ชื่อผู้หญิง',
	'last name': 'นามสกุล',
	surname: 'นามสกุล',
	place: 'สถานที่',
	location: 'สถานที่',
	animal: 'สัตว์',
	food: 'อาหาร',
	number: 'ตัวเลข',
	color: 'สี',
	colour: 'สี',
	'body part': 'ส่วนของร่างกาย',
	city: 'เมือง',
	country: 'ประเทศ',
	feeling: 'ความรู้สึก',
	emotion: 'ความรู้สึก',
	occupation: 'อาชีพ',
	job: 'อาชีพ',
	profession: 'อาชีพ',
	sound: 'เสียง',
	'article of clothing': 'เสื้อผ้า',
	clothing: 'เสื้อผ้า',
	weather: 'สภาพอากาศ',
	superhero: 'ซูเปอร์ฮีโร่',
	'historical figure': 'บุคคลในประวัติศาสตร์',
	celebrity: 'คนดัง',
	fruit: 'ผลไม้',
	vegetable: 'ผัก',
	vehicle: 'ยานพาหนะ',
	exclamation: 'คำอุทาน',
	beverage: 'เครื่องดื่ม',
	drink: 'เครื่องดื่ม',
	insect: 'แมลง',
	room: 'ห้อง',
	building: 'อาคาร',
	furniture: 'เฟอร์นิเจอร์',
	toy: 'ของเล่น',
	tool: 'เครื่องมือ',
	bird: 'นก',
	fish: 'ปลา',
	pet: 'สัตว์เลี้ยง',
	monster: 'สิ่งมีชีวิตในจินตนาการ',
	'fantasy creature': 'สิ่งมีชีวิตในจินตนาการ',
	sport: 'กีฬา',
	disease: 'อาการป่วย',
	illness: 'อาการป่วย',
	dessert: 'ขนม',
	candy: 'ขนม',
	sweet: 'ขนม',
	movie: 'ภาพยนตร์',
	film: 'ภาพยนตร์',
	song: 'เพลง',
	'tv show': 'รายการทีวี',
	planet: 'ดาวเคราะห์',
	month: 'เดือน',
	'day of the week': 'วันในสัปดาห์',
	weekday: 'วันในสัปดาห์',
	letter: 'ตัวอักษร',
	word: 'คำ',
	'silly word': 'คำแปลกๆ',
	instrument: 'เครื่องดนตรี',
	'musical instrument': 'เครื่องดนตรี',
	material: 'วัสดุ',
	relative: 'ญาติ',
	'family member': 'ญาติ',
	'amount of time': 'ระยะเวลา',
	'time span': 'ระยะเวลา',
	brand: 'ยี่ห้อ',
	'school subject': 'วิชา',
	subject: 'วิชา',
	dance: 'การเต้น',
	hobby: 'งานอดิเรก',
};

// Words around a word type that don't change what is asked for: "ชนิดของสัตว์", "สัตว์ที่ชอบ", "อาหารจานโปรด", "สัตว์สักตัว".
const FILLER = /^(ชื่อของ|ประเภทของ|ชนิดของ|ประเภท|ชนิด|อีก|อะไรก็ได้|หนึ่ง)/;
const TRAILING =
	/(ที่ชอบที่สุด|ที่ชอบ|ที่โปรดปราน|จานโปรด|ตัวโปรด|โปรด|อะไรก็ได้|สักอย่าง|สักตัว|สักอัน|สักคน|สักที่|สักแห่ง|สักเรื่อง|สักเพลง|ชนิดหนึ่ง|ประเภทหนึ่ง|อย่างหนึ่ง|หนึ่งอย่าง|หนึ่งตัว|หนึ่งอัน|อีกตัว|อีกอัน|อีกคน|อื่นๆ|อื่น|พหูพจน์|หลายตัว|หลายอัน|หลายคน|ต่างๆ|ใดๆ|ใดก็ได้|ไหนก็ได้)$/;
const ENGLISH_FILLER = /^(the|a|an|your|my|same|random|another|other|any|favou?rite|type of|kind of)\s+/;

function tidy(prompt: string): string {
	const raw = prompt.normalize('NFC').toLowerCase().trim();
	if (/^[a-z]/.test(raw)) {
		let t = raw.replace(/[0-9()[\]{}"“”#:!?.*,]/g, ' ').replace(/\s+/g, ' ').trim();
		for (let prev = ''; prev !== t; ) {
			prev = t;
			t = t.replace(ENGLISH_FILLER, '');
		}
		return t;
	}
	let t = raw.replace(/[0-9๐-๙()[\]{}"“”«»#:!?.*,\s]/g, '');
	for (let prev = ''; prev !== t; ) {
		prev = t;
		if (CATEGORIES[t]) break;
		const stripped = t.replace(FILLER, '').replace(TRAILING, '');
		if (stripped) t = stripped;
	}
	return t;
}

function keyFor(t: string): string | null {
	if (CATEGORIES[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias) return alias;
	if (ENGLISH[t]) return ENGLISH[t];
	if (/^[a-z]/.test(t) && t.endsWith('s') && ENGLISH[t.slice(0, -1)]) return ENGLISH[t.slice(0, -1)];
	return null;
}

/** The category key of a blank: "สัตว์ 2" → "สัตว์", "ชื่อเมือง" → "เมือง", "สัตว์ป่าที่ชอบ" → "สัตว์". */
function keyOf(prompt: string): string | null {
	const t = tidy(prompt.replace(/\s*[0-9๐-๙]+$/, ''));
	if (!t) return null;
	const key = keyFor(t) ?? (t.startsWith('ชื่อ') && t.length > 4 ? keyFor(t.slice(4)) : null);
	if (key) return key;
	// "สัตว์น่ารัก", "อาหารอีสาน": Thai puts the word type first.
	let best: string | null = null;
	for (const k of Object.keys(CATEGORIES)) if (k.length >= 2 && t.startsWith(k) && (!best || k.length > best.length)) best = k;
	return best;
}

const categoryOf = (prompt: string): Category | null => {
	const key = keyOf(prompt);
	return key ? CATEGORIES[key] : null;
};

/** Help text for a blank, e.g. "สัตว์อะไรก็ได้: ช้าง, ยีราฟ, จระเข้" */
export function describe(prompt: string): string {
	return categoryOf(prompt)?.hint ?? '';
}

/** A random wand word for a blank. */
export function fill(prompt: string): string {
	const words = categoryOf(prompt)?.words;
	if (!words?.length) return '';
	return bare(words[Math.floor(Math.random() * words.length)]);
}

const NUMBER = '[0-9๐-๙][0-9๐-๙,.]*|(?:หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า|สิบ|ยี่|เอ็ด|ร้อย|พัน|หมื่น|แสน|ล้าน)+';
/** What comes before a classifier: a number or a quantity word ("สาม", "3", "หลาย", "ทุก", "อีก"). */
const QUANTITY = `(?:อีก|ไม่|นับ|เป็น)?\\s*(?:${NUMBER}|หลาย|บาง|ทุก|กี่|สัก)|อีก`;
/** Words after a classifier that make a phrase you can drop with it: "ตัวหนึ่ง", "ตัวนี้", "ตัวเดียว". */
const DEMONSTRATIVE = 'หนึ่ง|นึง|นี้|นั้น|นั่น|โน้น|นู้น|ไหน|เดียว';
/** Other words that follow a classifier: "ตัวที่…", "ตัวแรก", "ตัวใหญ่". */
const AFTER_CLASSIFIER = `${DEMONSTRATIVE}|ที่(?!จริง)|แรก|สุดท้าย|ละ|เล็ก|ใหญ่|น้อย|โต|เก่า|ใหม่|อ้วน|ผอม|ยักษ์|จิ๋ว|โปรด`;
const CLS = CLASSIFIERS.join('|');
/** Classifiers a player's answer may end with as its own; not the body-part ones ("นกสองหัว" is a two-headed bird). */
const OWN_CLS = CLASSIFIERS.filter((c) => !['หัว', 'ข้าง', 'นิ้ว'].includes(c)).join('|');

/** The story's placeholder: "สามอัน", "3 อัน" (group 1 is what comes before อัน). */
const AN_AFTER_NUMBER = new RegExp(`^(\\s*(?:${QUANTITY})\\s*)อัน(?!ตราย|ดับ)`);
/** The story's placeholder: "อันหนึ่ง", "อันนี้", "อันที่…". */
const AN_BEFORE_WORD = new RegExp(`^(\\s*)อัน(?=${AFTER_CLASSIFIER})`);
/** อัน alone between a noun blank and an adjective blank, or right after a number blank: "(สัตว์)อัน(คำคุณศัพท์)", "(ตัวเลข)อัน". */
const AN_ALONE = /^(\s*)อัน(?!ตราย|ดับ|ที่จริง)/;
/** A classifier phrase the author wrote with a real classifier: "ตัวหนึ่ง", "สามตัว". */
const REAL_PHRASE = new RegExp(`^\\s*(?:(?:${QUANTITY})\\s*(?:${CLS})|(?:${CLS})(?:${AFTER_CLASSIFIER}))`);
/** An answer that brings its own classifier phrase: "แมวตัวหนึ่ง", "ทุเรียนสามลูก", "หมา 2 ตัว". */
const OWN_PHRASE = new RegExp(`^(.+?)\\s*(?:(${OWN_CLS})(?:${DEMONSTRATIVE})|(?:${QUANTITY})\\s*(${OWN_CLS}))$`);

/** Thai vowels and marks that can't start a word, so a prefix that ends right before one isn't a whole word ("คุณ" in "คุณากร"). */
const MID_WORD = /^[ะ-ฺๅ็-๎]/;

/** The classifier of an answer: the whole word, else the longest known noun it starts with ("แมวดำ" → แมว), else the category's. */
function classifierOf(answer: string, key: string): string | undefined {
	const word = norm(answer);
	const category = CATEGORIES[key];
	if (NOUNS[word]) return NOUNS[word].classifier;
	for (let n = word.length - 1; n >= 2; n--) {
		const known = NOUNS[word.slice(0, n)];
		if (!known || MID_WORD.test(word.slice(n))) continue;
		// "หมูกระทะ" for (อาหาร) starts with หมู, an animal: a specific category keeps its own default for nouns of other categories.
		if (key !== 'คำนาม' && known.category !== key && category.classifier) return category.classifier;
		return known.classifier;
	}
	return category.classifier;
}

/** The answer without a classifier phrase it brings, and that classifier: "แมวตัวหนึ่ง" → ["แมว", "ตัว"]. */
function ownClassifier(answer: string): [string, string] | null {
	const word = answer.trim();
	if (NOUNS[norm(word)]) return null;
	const m = word.match(OWN_PHRASE);
	if (!m) return null;
	const classifier = m[2] ?? m[3];
	// "ลูกแก้วนี้": ลูกแก้ว is one noun, not ลูก + แก้ว.
	if (NOUNS[norm(m[1] + classifier)]) return null;
	return [m[1].trim(), classifier];
}

/** Words a story may write right before a blank that players often type too: "นาย(ชื่อ)" with "นายมานะ". */
const PREFIXES: Record<string, string[]> = {
	ชื่อ: ['นางสาว', 'เด็กชาย', 'เด็กหญิง', 'นาย', 'นาง', 'คุณ', 'น้อง', 'พี่', 'ป้า', 'ลุง', 'ครู', 'เจ้า'],
	ชื่อผู้ชาย: ['เด็กชาย', 'นาย', 'คุณ', 'น้อง', 'พี่', 'ลุง', 'ครู'],
	ชื่อผู้หญิง: ['นางสาว', 'เด็กหญิง', 'นาง', 'คุณ', 'น้อง', 'พี่', 'ป้า', 'ครู'],
	อาชีพ: ['คุณ', 'นัก', 'ช่าง'],
	สถานที่: ['ร้าน', 'ตลาด', 'เกาะ', 'ดอย', 'ภูเขา', 'แม่น้ำ', 'หมู่บ้าน', 'โรงเรียน', 'ทะเล', 'ชายหาด', 'หาด', 'สวน', 'บ้าน', 'ถ้ำ', 'น้ำตก', 'สนาม', 'สถานี', 'ห้าง', 'ห้อง'],
	อาคาร: ['บ้าน', 'โรง', 'ตึก', 'หอ'],
	ห้อง: ['ห้อง'],
	เมือง: ['เมือง', 'จังหวัด', 'กรุง'],
	ประเทศ: ['ประเทศ'],
	สี: ['สี'],
	ความรู้สึก: ['ความ', 'รู้สึก'],
	วันในสัปดาห์: ['วัน'],
	เดือน: ['เดือน'],
	ดาวเคราะห์: ['ดาว'],
	วิชา: ['วิชา'],
	การเต้น: ['ท่า', 'เต้น'],
	นก: ['นก'],
	ปลา: ['ปลา'],
	แมลง: ['แมลง'],
	กีฬา: ['กีฬา', 'เล่น'],
	อาการป่วย: ['เป็น'],
	เสียง: ['เสียง'],
	เพลง: ['เพลง'],
	ภาพยนตร์: ['ภาพยนตร์', 'หนัง'],
	รายการทีวี: ['รายการ'],
	ยานพาหนะ: ['รถ', 'เรือ'],
	ผลไม้: ['ลูก'],
};
/** Words a story may write right after an adjective-like blank that players often type too: "(คำคุณศัพท์)มาก" with "สวยมาก". */
const SUFFIXES = ['ที่สุด', 'สุดๆ', 'มากๆ', 'มาก', 'จัง', 'เลย'];

const isThai = (ch: string | undefined) => !!ch && /[ก-๛]/.test(ch);
const isLatinOrDigit = (ch: string | undefined) => !!ch && /[A-Za-z0-9]/.test(ch);

/**
 * Makes the finished story read well, in place:
 * - "(สัตว์)อันหนึ่ง" with "แมว" → "แมวตัวหนึ่ง"; "(ผลไม้)สามอัน" with "มังคุด" → "มังคุดสามลูก"; with "แมวตัวหนึ่ง" the answer's ตัว is used.
 * - A word typed twice at the seam goes once: "นาย(ชื่อ)" with "นายมานะ", "(คำคุณศัพท์)มาก" with "สวยมาก", "(คำคุณศัพท์)ๆ" with "ช้าๆ".
 * - Latin and digit answers get a space from the Thai text around them: "ฉันมี iPhone สามเครื่อง", "อายุ 7 ขวบ".
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const keys = prompts.map((p) => keyOf(p));
	const keyAt = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? keys[s.promptIndex] : null;
	};
	const kindAt = (i: number) => {
		const s = segments[i];
		if (s?.kind !== 'word') return null;
		const key = keys[s.promptIndex];
		return key ? CATEGORIES[key].kind : null;
	};

	for (let i = 1; i < segments.length; i += 2) {
		const key = keyAt(i);
		if (!key) continue;
		const word = segments[i];
		const category = CATEGORIES[key];

		// Seams: a prefix written in the story and typed again ("สี(สี)" with "สีแดง"), a suffix after an adjective ("(คำคุณศัพท์)มาก" with "สวยมาก").
		const lead = segments[i - 1];
		if (lead?.kind === 'text') {
			const answer = word.text.trim();
			const prefix = PREFIXES[key]?.find((p) => lead.text.endsWith(p) && answer.startsWith(p) && answer.length > p.length && !MID_WORD.test(answer.slice(p.length)));
			if (prefix) lead.text = lead.text.slice(0, -prefix.length);
		}
		const next = segments[i + 1];
		if (next?.kind === 'text') {
			const answer = word.text.replace(/\s+$/, '');
			if (answer.endsWith('ๆ') && /^\s*ๆ/.test(next.text)) next.text = next.text.replace(/^\s*ๆ/, '');
			if (category.kind !== 'noun') {
				const suffix = SUFFIXES.find((s) => answer.endsWith(s) && answer.length > s.length && next.text.startsWith(s) && !MID_WORD.test(next.text.slice(s.length)));
				if (suffix) next.text = next.text.slice(suffix.length);
			}
		}
		if (category.kind !== 'noun') continue;

		// Where the classifier goes: right after the noun, after the adjectives that follow it ("(สัตว์)(คำคุณศัพท์)อันหนึ่ง"), or after a number blank.
		let k = i + 1;
		while (segments[k + 2]?.kind === 'text' && /^\s*$/.test(segments[k].text) && kindAt(k + 1) === 'adjective') k += 2;
		const tail = segments[k];
		if (tail?.kind !== 'text') continue;
		let replace: ((classifier: string) => void) | null = null;
		if (AN_AFTER_NUMBER.test(tail.text)) replace = (c) => (tail.text = tail.text.replace(AN_AFTER_NUMBER, (_, before: string) => before + c));
		else if (AN_BEFORE_WORD.test(tail.text)) replace = (c) => (tail.text = tail.text.replace(AN_BEFORE_WORD, (_, before: string) => before + c));
		else if (AN_ALONE.test(tail.text) && kindAt(k + 1) === 'adjective') replace = (c) => (tail.text = tail.text.replace(AN_ALONE, (_, before: string) => before + c));
		else if (/^\s*$/.test(tail.text) && kindAt(k + 1) === 'number' && segments[k + 2]?.kind === 'text' && AN_ALONE.test(segments[k + 2].text)) {
			const after = segments[k + 2];
			replace = (c) => (after.text = after.text.replace(AN_ALONE, (_, before: string) => before + c));
		}

		const own = ownClassifier(word.text);
		if (replace) {
			// The answer brings its own classifier ("แมวตัวหนึ่ง"): the story's phrase takes it, and the answer loses its own.
			if (own) word.text = own[0];
			const classifier = own?.[1] ?? classifierOf(word.text, key);
			if (classifier && classifier !== 'อัน') replace(classifier);
		} else if (own && REAL_PHRASE.test(tail.text) && k === i + 1) {
			// The author wrote a real classifier ("(สัตว์)ตัวหนึ่ง"): don't double it.
			word.text = own[0];
		}
	}

	// Spaces between Thai text and Latin or digit answers: "ฉันมีiPhone" → "ฉันมี iPhone". Looks past empty text between two blanks.
	const charBefore = (i: number) => {
		for (let j = i - 1; j >= 0; j--) if (segments[j].text) return segments[j].text.slice(-1);
		return undefined;
	};
	const charAfter = (i: number) => {
		for (let j = i + 1; j < segments.length; j++) if (segments[j].text) return segments[j].text[0];
		return undefined;
	};
	for (let i = 1; i < segments.length; i += 2) {
		const word = segments[i];
		if (word.kind !== 'word' || !answered[word.promptIndex] || !word.text) continue;
		const prev = segments[i - 1];
		const next = segments[i + 1];
		if (prev?.kind === 'text' && isLatinOrDigit(word.text[0]) && isThai(charBefore(i))) prev.text += ' ';
		if (next?.kind === 'text' && isLatinOrDigit(word.text.slice(-1)) && isThai(charAfter(i))) next.text = ' ' + next.text;
	}
}

export { CATEGORIES };
