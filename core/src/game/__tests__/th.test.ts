import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, previewSegments, storyText, type ParsedLib } from '../lib';
import { CATEGORIES, NOUNS } from '../th/words';

const thLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'th' });
const story = (text: string, ...answers: string[]) => storyText(thLib(text), answers);

describe('Thai words', () => {
	it('writes every wand noun with at most one classifier', () => {
		for (const category of Object.values(CATEGORIES)) {
			if (category.kind !== 'noun') continue;
			for (const entry of category.words) expect(entry).toMatch(/^[^:]+(:[^:]+)?$/);
		}
		expect(Object.keys(NOUNS).length).toBeGreaterThan(400);
		expect(NOUNS['แมว'].classifier).toBe('ตัว');
		expect(NOUNS['หนังสือ'].classifier).toBe('เล่ม');
	});

	it('has enough wand words in the open word types', () => {
		for (const label of ['คำคุณศัพท์', 'คำนาม', 'สัตว์', 'อาหาร', 'คำกริยา', 'สถานที่', 'อาชีพ']) expect(CATEGORIES[label].words.length).toBeGreaterThanOrEqual(25);
	});
});

describe('Thai blanks', () => {
	it('knows the fixed labels of the editor', () => {
		for (const label of ['คำคุณศัพท์', 'คำนาม', 'ชื่อ', 'คำกริยา', 'สถานที่', 'สัตว์', 'ตัวเลข']) expect(CATEGORIES[label]).toBeDefined();
	});

	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'th')).toBe(category.hint);
			expect(category.hint).toMatch(/^[^:]+(: .+)?$/);
			const fill = getPromptFill(label, 'th');
			expect(fill).not.toBe('');
			expect(fill).not.toContain(':');
		}
	});

	it.each([
		['สัตว์ 1', 'สัตว์'],
		['สัตว์ 12', 'สัตว์'],
		['สัตว์ ๒', 'สัตว์'],
		['สัตว์ที่ชอบ', 'สัตว์'],
		['สัตว์ป่า', 'สัตว์'],
		['สัตว์สักตัว', 'สัตว์'],
		['ชนิดของสัตว์', 'สัตว์'],
		['สัตว์เลี้ยง', 'สัตว์เลี้ยง'],
		['อาหารจานโปรด', 'อาหาร'],
		['อาหารอีสาน', 'อาหาร'],
		['สิ่งของ', 'คำนาม'],
		['คำนามพหูพจน์', 'คำนาม'],
		['คำวิเศษณ์', 'คำคุณศัพท์'],
		['กริยา', 'คำกริยา'],
		['ชื่อเมือง', 'เมือง'],
		['จังหวัด', 'เมือง'],
		['ชื่อเด็กผู้หญิง', 'ชื่อผู้หญิง'],
		['ชื่อผู้ชาย 2', 'ชื่อผู้ชาย'],
		['ชื่อเล่น', 'ชื่อ'],
		['สีโปรด', 'สี'],
		['หนัง', 'ภาพยนตร์'],
		['ชื่อเพลง', 'เพลง'],
		['ดารา', 'คนดัง'],
		['งาน', 'อาชีพ'],
		['โรค', 'อาการป่วย'],
		['ท่าเต้น', 'การเต้น'],
		['Animal', 'สัตว์'],
		['Animals', 'สัตว์'],
		['Plural noun', 'คำนาม'],
		['Your favorite food', 'อาหาร'],
		['Adjective 2', 'คำคุณศัพท์'],
		['Silly word', 'คำแปลกๆ'],
	])('reads (%s) as (%s)', (label, key) => expect(getPromptDescription(label, 'th')).toBe(CATEGORIES[key].hint));

	it('knows nothing about other labels', () => {
		expect(getPromptDescription('Xyzzy', 'th')).toBe('');
		expect(getPromptDescription('กขค', 'th')).toBe('');
		expect(getPromptFill('Xyzzy', 'th')).toBe('');
	});
});

describe('Thai classifiers', () => {
	it.each([
		['ฉันเห็น(สัตว์)อันหนึ่ง', 'แมว', 'ฉันเห็นแมวตัวหนึ่ง'],
		['ฉันเห็น(สัตว์)อันหนึ่ง', 'ช้าง', 'ฉันเห็นช้างตัวหนึ่ง'],
		['ยายซื้อ(ผลไม้)สามอัน', 'มังคุด', 'ยายซื้อมังคุดสามลูก'],
		['ยายซื้อ(ผลไม้) 3 อัน', 'ทุเรียน', 'ยายซื้อทุเรียน 3 ลูก'],
		['ยายซื้อ(ผลไม้)๓อัน', 'เงาะ', 'ยายซื้อเงาะ๓ลูก'],
		['(อาหาร)อันนี้อร่อยมาก', 'ส้มตำ', 'ส้มตำจานนี้อร่อยมาก'],
		['(อาหาร)อันนั้นเผ็ด', 'ก๋วยเตี๋ยว', 'ก๋วยเตี๋ยวชามนั้นเผ็ด'],
		['พ่อขับ(ยานพาหนะ)อันเดียว', 'ตุ๊กตุ๊ก', 'พ่อขับตุ๊กตุ๊กคันเดียว'],
		['มี(ยานพาหนะ)หลายอัน', 'เรือหางยาว', 'มีเรือหางยาวหลายลำ'],
		['(คำนาม)ทุกอันหายไป', 'หนังสือ', 'หนังสือทุกเล่มหายไป'],
		['ขอ(เครื่องดื่ม)อีกอัน', 'ชาเย็น', 'ขอชาเย็นอีกแก้ว'],
		['ขอ(เครื่องดื่ม)อีกสองอัน', 'น้ำมะพร้าว', 'ขอน้ำมะพร้าวอีกสองลูก'],
		['(อาชีพ)อันหนึ่งเดินมา', 'หมอ', 'หมอคนหนึ่งเดินมา'],
		['(ญาติ)อันที่ฉันรักที่สุด', 'ยาย', 'ยายคนที่ฉันรักที่สุด'],
		['บน(อาคาร)อันแรก', 'ปราสาท', 'บนปราสาทหลังแรก'],
		['ไป(สถานที่)อันหนึ่ง', 'ตลาดนัด', 'ไปตลาดนัดแห่งหนึ่ง'],
		['ไป(สถานที่)อันหนึ่ง', 'ร้านส้มตำ', 'ไปร้านส้มตำร้านหนึ่ง'],
		['(เสื้อผ้า)อันหนึ่ง', 'ถุงเท้า', 'ถุงเท้าคู่หนึ่ง'],
		['(เสื้อผ้า)อันหนึ่ง', 'กางเกงช้าง', 'กางเกงช้างตัวหนึ่ง'],
		['(ห้อง)อันหนึ่ง', 'ห้องครัว', 'ห้องครัวห้องหนึ่ง'],
	])('%s with %s → %s', (text, answer, out) => expect(story(text, answer)).toBe(out));

	it('uses the longest known noun the answer starts with', () => {
		expect(story('(สัตว์)อันหนึ่ง', 'แมวดำ')).toBe('แมวดำตัวหนึ่ง');
		expect(story('(คำนาม)อันหนึ่ง', 'บ้านต้นไม้ของยาย')).toBe('บ้านต้นไม้ของยายหลังหนึ่ง');
		expect(story('(ผลไม้)อันหนึ่ง', 'ส้มโอ')).toBe('ส้มโอลูกหนึ่ง');
		expect(story('(คำนาม)อันหนึ่ง', 'รถไฟฟ้า')).toBe('รถไฟฟ้าขบวนหนึ่ง');
	});

	it('keeps a specific category default for nouns of other categories', () => {
		expect(story('(อาหาร)อันหนึ่ง', 'หมูกระทะ')).toBe('หมูกระทะชุดหนึ่ง');
		expect(story('(อาหาร)อันหนึ่ง', 'หมูทอดกระเทียม')).toBe('หมูทอดกระเทียมจานหนึ่ง');
		expect(story('(คำนาม)อันหนึ่ง', 'หมูทอดกระเทียม')).toBe('หมูทอดกระเทียมตัวหนึ่ง');
	});

	it('falls back to the category, or leaves อัน', () => {
		expect(story('(สัตว์)อันหนึ่ง', 'โปเกมอน')).toBe('โปเกมอนตัวหนึ่ง');
		expect(story('(อาชีพ)อันหนึ่ง', 'นักเต้นแท็ป')).toBe('นักเต้นแท็ปคนหนึ่ง');
		expect(story('(คำนาม)อันหนึ่ง', 'ปลั๊กไฟ')).toBe('ปลั๊กไฟอันหนึ่ง');
		expect(story('(ส่วนของร่างกาย)อันหนึ่ง', 'จมูก')).toBe('จมูกอันหนึ่ง');
	});

	it('puts the classifier after adjective blanks and number blanks', () => {
		expect(story('(สัตว์)(คำคุณศัพท์)อันหนึ่ง', 'แมว', 'อ้วนกลม')).toBe('แมวอ้วนกลมตัวหนึ่ง');
		expect(story('(สัตว์) (คำคุณศัพท์) อันหนึ่ง', 'แมว', 'อ้วนกลม')).toBe('แมว อ้วนกลม ตัวหนึ่ง');
		expect(story('(สัตว์)อัน(คำคุณศัพท์)', 'หมา', 'ขี้เกียจ')).toBe('หมาตัวขี้เกียจ');
		expect(story('(ผลไม้)(ตัวเลข)อัน', 'มะม่วง', 'สิบสอง')).toBe('มะม่วงสิบสองลูก');
		expect(story('(ผลไม้) (ตัวเลข) อัน', 'มะม่วง', '12')).toBe('มะม่วง 12 ลูก');
		expect(story('(ผลไม้)(ตัวเลข)อัน', 'มะม่วง', '12')).toBe('มะม่วง 12 ลูก');
	});

	it('does not double a classifier the answer brings', () => {
		expect(story('ฉันเห็น(สัตว์)อันหนึ่ง', 'แมวตัวหนึ่ง')).toBe('ฉันเห็นแมวตัวหนึ่ง');
		expect(story('ฉันเห็น(สัตว์)สามอัน', 'แมวตัวหนึ่ง')).toBe('ฉันเห็นแมวสามตัว');
		expect(story('ฉันเห็น(สัตว์)อันนี้', 'หมา 2 ตัว')).toBe('ฉันเห็นหมาตัวนี้');
		expect(story('ฉันเห็น(สัตว์)อันหนึ่ง', 'ไดโนเสาร์สามตัว')).toBe('ฉันเห็นไดโนเสาร์ตัวหนึ่ง');
		expect(story('ฉันเห็น(สัตว์)ตัวหนึ่ง', 'แมวตัวหนึ่ง')).toBe('ฉันเห็นแมวตัวหนึ่ง');
		expect(story('ฉันเห็น(สัตว์)', 'แมวตัวหนึ่ง')).toBe('ฉันเห็นแมวตัวหนึ่ง');
	});

	it('does not take parts of a word for a classifier', () => {
		expect(story('(คำนาม)อันหนึ่ง', 'ลูกแก้วนี้')).toBe('ลูกแก้วนี้ลูกหนึ่ง');
		expect(story('(ยานพาหนะ)อันหนึ่ง', 'รถสองแถว')).toBe('รถสองแถวคันหนึ่ง');
		expect(story('(สัตว์)อันหนึ่ง', 'นกสองหัว')).toBe('นกสองหัวตัวหนึ่ง');
		expect(story('ไปที่(สถานที่)อันตรายมาก', 'ถ้ำ')).toBe('ไปที่ถ้ำอันตรายมาก');
		expect(story('(สัตว์)อันดับหนึ่ง', 'แมว')).toBe('แมวอันดับหนึ่ง');
	});

	it('leaves blanks without a classifier phrase, and blanks nobody filled', () => {
		expect(story('ฉันชอบ(สัตว์)มาก', 'แมว')).toBe('ฉันชอบแมวมาก');
		expect(story('ฉันเห็น(สัตว์)อันหนึ่ง')).toBe('ฉันเห็นสัตว์อันหนึ่ง');
		expect(story('(คำคุณศัพท์)อันหนึ่ง', 'แปลก')).toBe('แปลกอันหนึ่ง');
	});
});

describe('Thai seams', () => {
	it('drops a word written before the blank and typed again', () => {
		expect(story('นาย(ชื่อผู้ชาย)มาแล้ว', 'นายมานะ')).toBe('นายมานะมาแล้ว');
		expect(story('คุณ(ชื่อ)มาแล้ว', 'คุณากร')).toBe('คุณคุณากรมาแล้ว');
		expect(story('หมวกสี(สี)', 'สีแดง')).toBe('หมวกสีแดง');
		expect(story('หมวกสี(สี)', 'แดง')).toBe('หมวกสีแดง');
		expect(story('หมวก(สี)', 'สีแดง')).toBe('หมวกสีแดง');
		expect(story('ไปเที่ยวจังหวัด(เมือง)', 'จังหวัดเชียงใหม่')).toBe('ไปเที่ยวจังหวัดเชียงใหม่');
		expect(story('เล่น(กีฬา)ทั้งวัน', 'เล่นตะกร้อ')).toBe('เล่นตะกร้อทั้งวัน');
		expect(story('รู้สึก(ความรู้สึก)', 'รู้สึกดีใจ')).toBe('รู้สึกดีใจ');
		expect(story('ทุกวัน(ชื่อ)', 'วันเพ็ญ')).toBe('ทุกวันวันเพ็ญ');
		expect(story('ไปร้าน(สถานที่)อันหนึ่ง', 'ร้านส้มตำ')).toBe('ไปร้านส้มตำร้านหนึ่ง');
	});

	it('drops a word written after an adjective blank and typed again', () => {
		expect(story('บ้านหลังนี้(คำคุณศัพท์)มาก', 'สวยมาก')).toBe('บ้านหลังนี้สวยมาก');
		expect(story('บ้านหลังนี้(คำคุณศัพท์)มาก', 'สวย')).toBe('บ้านหลังนี้สวยมาก');
		expect(story('เขาเดิน(คำคุณศัพท์)ๆ', 'ช้าๆ')).toBe('เขาเดินช้าๆ');
	});

	it('puts spaces around Latin and digit answers', () => {
		expect(story('ฉันมี(คำนาม)อันหนึ่ง', 'iPhone')).toBe('ฉันมี iPhone อันหนึ่ง');
		expect(story('ฉันเห็น(สัตว์)อันหนึ่ง', 'Pikachu')).toBe('ฉันเห็น Pikachu ตัวหนึ่ง');
		expect(story('อายุ(ตัวเลข)ขวบ', '7')).toBe('อายุ 7 ขวบ');
		expect(story('อายุ (ตัวเลข) ขวบ', '7')).toBe('อายุ 7 ขวบ');
		expect(story('อายุ(ตัวเลข)ขวบ', 'เจ็ด')).toBe('อายุเจ็ดขวบ');
		expect(story('“(เพลง)”', 'Baby Shark')).toBe('“Baby Shark”');
	});
});

describe('Thai stories', () => {
	it('fills a whole story', () => {
		const text =
			'เช้าวันสงกรานต์ (ชื่อผู้หญิง 1)ถือ(ของเล่น)อันหนึ่งไปที่(สถานที่) ยายให้(ผลไม้)สามอันกับ(เครื่องดื่ม)อีกอัน (ชื่อผู้หญิง 1)ตะโกนว่า “(คำอุทาน)” แล้วก็(คำกริยา)(คำกริยาวิเศษณ์)';
		expect(story(text, 'ฝ้าย', 'ปืนฉีดน้ำ', 'ตลาดนัด', 'มะม่วง', 'ชาเย็น', 'เย้!', 'เต้น', 'อย่างมีความสุข')).toBe(
			'เช้าวันสงกรานต์ ฝ้ายถือปืนฉีดน้ำกระบอกหนึ่งไปที่ตลาดนัด ยายให้มะม่วงสามลูกกับชาเย็นอีกแก้ว ฝ้ายตะโกนว่า “เย้!” แล้วก็เต้นอย่างมีความสุข',
		);
	});

	it('reuses a numbered answer', () => {
		expect(story('(สัตว์ 1)อันหนึ่งเจอ(สัตว์ 2)อันหนึ่ง แล้ว(สัตว์ 1)ก็วิ่งหนี', 'หมา', 'ไดโนเสาร์')).toBe('หมาตัวหนึ่งเจอไดโนเสาร์ตัวหนึ่ง แล้วหมาก็วิ่งหนี');
	});

	it('shows previews unchanged', () => {
		expect(previewSegments(thLib('ฉันเห็น(สัตว์)อันหนึ่ง'))).toEqual(['ฉันเห็น', null, 'อันหนึ่ง']);
	});
});
