// Vietnamese word types for blanks: a hint for each and wand words.
// Nouns are written "từ:loại từ" with the classifier they take (con for animals, cái for most things, quả for fruit, chiếc for vehicles…);
// the finished story uses it in place of a written "cái" before the blank ("một cái (Con vật)" with "mèo" → "một con mèo").

export type Kind = 'noun' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	kind: Kind;
	/** Wand words. Nouns are "từ[:loại từ]". */
	words: string[];
}

const make = (kind: Kind) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const noun = make('noun');
const other = make('other');

/** Keys are lowercase, as written in a story's blanks. */
export const CATEGORIES: Record<string, Category> = {
	'tính từ': other('Từ miêu tả một thứ gì đó: to, kỳ quặc, dính dính.', 'to, nhỏ xíu, kỳ quặc, dính dính, lông xù, hôi rình, dễ thương, đáng sợ, nhút nhát, lười biếng, mũm mĩm, gầy nhom, lấp lánh, ướt nhẹp, khô khốc, lạnh ngắt, nóng hổi, cổ lỗ sĩ, mới toanh, bí ẩn, thần kỳ, mềm oặt, cứng ngắc, ồn ào, đói meo, mệt rã rời, tròn vo, bẹp dí, bừa bộn, sang chảnh, chán ngắt, ngầu, ngớ ngẩn, khổng lồ'),
	'màu sắc': other('Một màu: đỏ, xanh lá, tím.', 'đỏ, xanh dương, xanh lá, vàng, hồng, tím, cam, đen, trắng, nâu, xám, vàng kim'),
	'cảm xúc': other('Ai đó cảm thấy thế nào: vui, buồn, bối rối.', 'vui, buồn, giận, sợ, bối rối, tự hào, ghen tị, xấu hổ, hồi hộp, phấn khích, thất vọng, cô đơn'),

	'danh từ': noun('Một đồ vật nhìn thấy hoặc cầm được: chiếc tất, cái ô, quả trứng.', 'tất:chiếc, ô:cái, bàn chải đánh răng:cái, phô mai:miếng, xe đạp:chiếc, đèn:cái, bóng bay:quả, gối:cái, cốc:cái, nĩa:cái, mũ:cái, ghế:cái, chìa khóa:chiếc, thìa:cái, khăn quàng:chiếc, ấm trà:cái, điện thoại:chiếc, gương:cái, trứng:quả, bản đồ:tấm, giày:chiếc, đồng hồ báo thức:cái, chổi:cái, chảo:cái, ba lô:cái, quả bóng:quả, bánh quy:cái, xúc xích:cây, sách:cuốn, nồi cơm điện:cái'),
	'con vật': noun('Một con vật: voi, hươu cao cổ, trâu.', 'voi:con, hươu cao cổ:con, gấu trúc:con, khỉ:con, hổ:con, sư tử:con, bò:con, ngựa:con, lợn:con, mèo:con, chó:con, cừu:con, sói:con, gấu bắc cực:con, chim cánh cụt:con, cá sấu:con, cáo:con, sóc:con, ếch:con, hà mã:con, cá voi:con, lạc đà:con, chuột túi:con, cá heo:con, bạch tuộc:con, rùa:con, nhím:con, thỏ:con, trâu:con, dê:con'),
	'thú cưng': noun('Con vật nuôi trong nhà: chuột hamster, cá vàng, vẹt.', 'chuột hamster:con, cá vàng:con, vẹt:con, thỏ:con, mèo:con, chó:con, rùa:con, kỳ nhông:con'),
	chim: noun('Một loài chim: vẹt, cú mèo, công.', 'vẹt:con, cú mèo:con, công:con, quạ:con, chim sẻ:con, bồ câu:con, đại bàng:con, đà điểu:con, hồng hạc:con, vịt:con, thiên nga:con, gà trống:con'),
	cá: noun('Một loài cá: cá mập, cá lóc, cá ngừ.', 'cá mập:con, cá lóc:con, cá ngừ:con, cá hồi:con, lươn:con, cá hề:con, cá nóc:con, cá chép:con, cá rô:con, cá tra:con'),
	'côn trùng': noun('Một con côn trùng: muỗi, kiến, bướm.', 'muỗi:con, ruồi:con, kiến:con, ong:con, bướm:con, nhện:con, bọ rùa:con, châu chấu:con, gián:con, đom đóm:con, ve sầu:con, sâu:con'),
	'sinh vật tưởng tượng': noun('Sinh vật trong truyện hay tưởng tượng: rồng, tiên, kỳ lân.', 'rồng:con, tiên:cô, kỳ lân:con, ma:con, ma cà rồng:con, xác sống:con, nàng tiên cá:nàng, người sói:con, yêu tinh:con, khổng lồ:gã, phù thủy:mụ, người ngoài hành tinh:người, robot:con'),
	'món ăn': noun('Thứ để ăn: phở, bánh mì, bún chả.', 'phở:bát, bánh mì:ổ, bún chả:suất, cơm tấm:đĩa, bánh xèo:cái, gỏi cuốn:cuốn, chả giò:cái, bún bò Huế:tô, bánh chưng:cái, mì tôm:gói, xôi:gói, bánh cuốn:đĩa, lẩu:nồi, cơm rang:đĩa, pizza:cái, hamburger:cái, trứng vịt lộn:quả, bánh bao:cái, cá kho:nồi, nem chua:cái'),
	'món ngọt': noun('Thứ gì đó ngọt: chè, kem, bánh flan.', 'chè:cốc, kem:cây, bánh flan:cái, bánh bông lan:cái, sô-cô-la:thanh, bánh rán:cái, kẹo:viên, bánh trung thu:cái, tào phớ:bát, kẹo bông:cây, bánh chuối:cái'),
	'đồ uống': noun('Thứ để uống: trà sữa, cà phê sữa đá, nước mía.', 'trà sữa:cốc, cà phê sữa đá:ly, nước mía:cốc, trà đá:cốc, sữa:hộp, nước cam:cốc, nước dừa:quả, sinh tố bơ:ly, nước ngọt:lon, trà chanh:cốc, nước lọc:chai, sữa đậu nành:cốc'),
	'trái cây': noun('Một loại trái cây: xoài, chuối, sầu riêng.', 'xoài:quả, chuối:quả, sầu riêng:quả, táo:quả, cam:quả, dưa hấu:quả, nho:chùm, dâu tây:quả, chôm chôm:quả, măng cụt:quả, thanh long:quả, mít:quả, vải:quả, nhãn:chùm, bưởi:quả'),
	'rau củ': noun('Một loại rau củ: cà rốt, rau muống, cà tím.', 'cà rốt:củ, rau muống:bó, cà tím:quả, khoai tây:củ, bắp cải:cái, súp lơ:cái, dưa chuột:quả, cà chua:quả, hành tây:củ, bí đỏ:quả, ớt:quả, ngô:bắp, củ cải:củ, mướp:quả'),
	'nghề nghiệp': noun('Một nghề: bác sĩ, giáo viên, phi hành gia.', 'bác sĩ:người, giáo viên:người, lính cứu hỏa:người, cảnh sát:người, nông dân:người, đầu bếp:người, phi hành gia:người, thợ cắt tóc:người, phi công:người, tài xế:người, shipper:người, lập trình viên:người, ảo thuật gia:người, chú hề:người, thám tử:người, bác sĩ thú y:người, bồi bàn:người, xe ôm:người'),
	'quần áo': noun('Thứ để mặc: áo len, mũ, cà vạt.', 'áo len:chiếc, quần:chiếc, tất:đôi, mũ:chiếc, khăn quàng:chiếc, áo khoác:chiếc, váy:chiếc, găng tay:đôi, ủng:đôi, đồ bơi:bộ, cà vạt:chiếc, đồ ngủ:bộ, áo mưa:chiếc, dép tông:đôi, áo dài:chiếc, nón lá:chiếc'),
	'bộ phận cơ thể': noun('Một phần của cơ thể: mũi, khuỷu tay, đầu gối.', 'mũi:cái, khuỷu tay:cái, ngón chân:cái, đầu gối:cái, tai:cái, cằm:cái, rốn:cái, bụng:cái, lưỡi:cái, ngón tay:cái, đầu:cái, lông mày:cái, mông:cái, nách:cái, tay:cái, chân:cái'),
	'nhạc cụ': noun('Một nhạc cụ: đàn ghi-ta, đàn bầu, trống.', 'đàn ghi-ta:cây, vĩ cầm:cây, trống:cái, đàn piano:cây, sáo:cây, đàn bầu:cây, đàn tranh:cây, kèn harmonica:cái, kèn saxophone:cây, kèn trumpet:cây, đàn t\'rưng:cây, đàn ukulele:cây'),
	'chất liệu': noun('Thứ dùng để làm ra đồ vật: gỗ, nhựa, vàng.', 'gỗ:miếng, nhựa:miếng, vàng:thỏi, thủy tinh:miếng, len:cuộn, bìa các-tông:tấm, đá:hòn, cao su:miếng, sô-cô-la:thanh, giấy:tờ, thạch:miếng, sắt:thanh, da:miếng, tre:cây'),
	'thời tiết': noun('Thời tiết thế nào: mưa, sương mù, bão.', 'mưa:cơn, tuyết:trận, nắng:cơn, sương mù:màn, mưa đá:trận, bão:cơn, sấm:tiếng, gió:cơn, mưa phùn:cơn, cầu vồng:cái, nồm:đợt, gió Lào:cơn'),
	'phương tiện': noun('Thứ để đi lại: xe máy, xích lô, tàu ngầm.', 'xe máy:chiếc, ô tô:chiếc, xe buýt:chiếc, máy cày:chiếc, xe đạp:chiếc, thuyền:chiếc, máy bay:chiếc, tàu hỏa:đoàn, trực thăng:chiếc, tàu ngầm:chiếc, tên lửa:quả, xích lô:chiếc, xe ba gác:chiếc, thuyền thúng:chiếc'),
	'đồ nội thất': noun('Một món đồ trong nhà: ghế sofa, tủ, võng.', 'ghế sofa:cái, ghế:cái, bàn:cái, giường:cái, tủ:cái, giá sách:cái, võng:cái, bàn học:cái, chiếu:cái, sập gụ:cái'),
	'đồ chơi': noun('Thứ để chơi: gấu bông, con quay, diều.', 'gấu bông:con, bóng:quả, búp bê:con, diều:con, yo-yo:cái, xếp hình:bộ, ô tô đồ chơi:chiếc, bộ bài:bộ, robot:con, con quay:con, đèn ông sao:cái, súng nước:khẩu'),
	'dụng cụ': noun('Một dụng cụ: búa, cưa, tua vít.', 'búa:cái, cưa:cái, tua vít:cái, máy khoan:cái, kìm:cái, rìu:cái, thước dây:cái, xẻng:cái, cờ lê:cái, cuốc:cái'),
	phòng: noun('Một chỗ trong nhà: bếp, ban công, gác xép.', 'bếp:cái, phòng tắm:cái, phòng khách:cái, phòng ngủ:cái, tầng hầm:cái, gác xép:cái, hành lang:cái, gara:cái, ban công:cái, nhà kho:cái, sân thượng:cái'),
	'tòa nhà': noun('Một công trình: chùa, ngọn hải đăng, lâu đài.', 'trường học:ngôi, chùa:ngôi, lâu đài:tòa, ngọn hải đăng:cái, bệnh viện:cái, tòa nhà chọc trời:tòa, tháp:ngọn, bảo tàng:cái, sân vận động:cái, nhà ga:cái, nhà thờ:ngôi, chợ Bến Thành:cái'),
	'địa điểm': noun('Một nơi: thư viện, bãi biển, sở thú.', 'thư viện:cái, siêu thị:cái, công viên:cái, bãi biển:cái, trung tâm thương mại:cái, mặt trăng:cái, khu rừng:cái, rạp chiếu phim:cái, hồ bơi:cái, sở thú:cái, sân bay:cái, tiệm bánh:cái, chợ đêm:cái, quán cà phê:cái, ruộng lúa:cái'),
	'môn thể thao': noun('Một môn thể thao hay trò chơi: bóng đá, cầu lông, cờ tướng.', 'bóng đá:môn, cầu lông:môn, bóng rổ:môn, bóng chuyền:môn, cờ tướng:môn, võ:môn, bơi:môn, nhảy dây:môn, bóng bàn:môn, đá cầu:môn, kéo co:môn, nhảy bao bố:môn'),
	bệnh: noun('Thứ làm ai đó bị ốm: nấc cụt, cảm cúm, sốt.', 'nấc cụt:cơn, cảm cúm:trận, ho:cơn, sốt:cơn, đau bụng:cơn, dị ứng:cơn, đau đầu:cơn, đau răng:cơn, trúng gió:cơn, say xe:cơn'),
	'người thân': noun('Một người trong gia đình: chú, dì, bà ngoại.', 'mẹ:người, bố:người, chú:người, dì:người, cô:người, bác:người, bà ngoại:người, ông nội:người, anh họ:người, chị:người, em trai:người, cụ:người'),

	'động từ': other('Việc ai đó làm: nhảy, hát, ngáy.', 'ăn, nhảy, nhảy múa, hát, chạy, ngủ, bơi, leo, hét, thì thầm, hắt xì, đá, ném, ngáy, khóc, cười, bay, đạp xe, bò, ợ, ngáp, sủa, lẩm bẩm, vẫy tay, trượt, huýt sáo, vỗ tay, ôm, cù, lắc mông'),
	'trạng từ': other('Làm việc gì đó như thế nào: chầm chậm, lén lút, bất thình lình.', 'chầm chậm, lén lút, bất thình lình, hết sức, run rẩy, nhẹ nhàng, hớn hở, tự hào, hồi hộp, duyên dáng, vụng về, giật lùi, cuống cuồng, hiên ngang'),

	tên: other('Một cái tên: Nam, Lan, Bông.', 'Nam, Lan, Minh, Hoa, Tuấn, Mai, Hùng, Linh, Đức, Hương, Bông, Tũn'),
	'tên con trai': other('Tên của bạn trai hay đàn ông: Nam, Tuấn, Hùng.', 'Nam, Tuấn, Hùng, Minh, Đức, Long, Khoa, Bảo, Tèo, Tí, Quang, Dũng'),
	'tên con gái': other('Tên của bạn gái hay phụ nữ: Lan, Mai, Hương.', 'Lan, Mai, Hương, Hoa, Linh, Thảo, Trang, Ngọc, Hằng, Thu, Nở, Vy'),
	họ: other('Một họ: Nguyễn, Trần, Lê.', 'Nguyễn, Trần, Lê, Phạm, Hoàng, Huỳnh, Phan, Vũ, Võ, Đặng, Bùi, Đỗ'),
	'thành phố': other('Một thành phố: Hà Nội, Đà Nẵng, Huế.', 'Hà Nội, Thành phố Hồ Chí Minh, Đà Nẵng, Huế, Hải Phòng, Cần Thơ, Đà Lạt, Nha Trang, Hội An, Vũng Tàu, Paris, Tokyo'),
	'quốc gia': other('Một nước: Việt Nam, Brazil, Ai Cập.', 'Việt Nam, Lào, Nhật Bản, Hàn Quốc, Brazil, Ai Cập, Ý, Pháp, Mỹ, Úc, Canada, Mexico'),
	số: other('Một con số: 7, 42, một triệu.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, một triệu'),
	'âm thanh': other('Một âm thanh: đùng, meo, tõm.', 'đùng, meo, gâu gâu, tõm, ầm ầm, choang, cạp cạp, chít chít, vèo, ò ó o, chụt, hắt xì'),
	'câu cảm thán': other('Thứ người ta hét lên: Ối giời ơi!, Trời ơi!, Hú hồn!', 'Ối giời ơi!, Trời ơi!, Hú hồn!, Ôi!, Yeah!, Chết rồi!, Tuyệt vời!, Á à!, Cứu với!, Đỉnh quá!, Ơ kìa!, Úi chà!'),
	'từ ngộ nghĩnh': other('Một từ buồn cười, tự bịa cũng được: lọ mọ, bùm chíu.', 'lọ mọ, bùm chíu, xì xụp, lộp độp, tưng tửng, lạch bạch, ú òa, chít chít'),
	'siêu anh hùng': other('Anh hùng có siêu năng lực: Superman, Người Nhện, Thánh Gióng.', 'Superman, Batman, Người Nhện, Wonder Woman, Hulk, Người Sắt, Đội trưởng Mỹ, Thánh Gióng, Tôn Ngộ Không, Siêu nhân Gao'),
	'nhân vật lịch sử': other('Một người trong lịch sử: Hai Bà Trưng, Trần Hưng Đạo, Napoléon.', 'Hai Bà Trưng, Trần Hưng Đạo, Lý Thường Kiệt, Quang Trung, Bà Triệu, Lê Lợi, Nguyễn Trãi, Napoléon, Cleopatra, Einstein, Leonardo da Vinci'),
	'người nổi tiếng': other('Một người nổi tiếng: Sơn Tùng M-TP, Quang Hải, Mỹ Tâm.', 'Sơn Tùng M-TP, Mỹ Tâm, Quang Hải, Hoài Linh, Trấn Thành, Đen Vâu, Ánh Viên, Hà Anh Tuấn, Taylor Swift'),
	'khoảng thời gian': other('Bao lâu: ba tiếng, nửa giây, một trăm năm.', 'ba tiếng, hai tuần, một năm, năm phút, nghìn năm, nửa giây, một trăm năm, hai ngày, cả đêm'),
	thứ: other('Một ngày trong tuần: thứ Hai, Chủ nhật.', 'thứ Hai, thứ Ba, thứ Tư, thứ Năm, thứ Sáu, thứ Bảy, Chủ nhật'),
	tháng: other('Một tháng: tháng Giêng, tháng Bảy.', 'tháng Một, tháng Hai, tháng Ba, tháng Tư, tháng Năm, tháng Sáu, tháng Bảy, tháng Tám, tháng Chín, tháng Mười, tháng Mười Một, tháng Chạp'),
	'hành tinh': other('Một hành tinh: sao Hỏa, sao Mộc, sao Diêm Vương.', 'sao Thủy, sao Kim, Trái Đất, sao Hỏa, sao Mộc, sao Thổ, sao Thiên Vương, sao Hải Vương, sao Diêm Vương'),
	phim: other('Một bộ phim: “Bố già”, “Tấm Cám”, “Titanic”.', '“Bố già”, “Tấm Cám: Chuyện chưa kể”, “Mắt biếc”, “Hai Phượng”, “Titanic”, “Nữ hoàng băng giá”, “Harry Potter”, “Chiến tranh giữa các vì sao”, “Vua sư tử”'),
	'bài hát': other('Một bài hát: “Chúc mừng sinh nhật”, “Con cò bé bé”.', '“Chúc mừng sinh nhật”, “Con cò bé bé”, “Một con vịt”, “Bống bống bang bang”, “Lạc trôi”, “Ngày Tết quê em”, “Happy New Year”, “Hai con thằn lằn con”'),
	'chương trình tv': other('Một chương trình TV: Táo Quân, Ai là triệu phú, thời sự.', 'Táo Quân, Ai là triệu phú, Rap Việt, Gặp nhau cuối năm, Đường lên đỉnh Olympia, thời sự 19 giờ, dự báo thời tiết, Thần tượng âm nhạc'),
	'thương hiệu': other('Một thương hiệu hay công ty: Vinamilk, Grab, Trung Nguyên.', 'Vinamilk, Grab, Trung Nguyên, Viettel, Hảo Hảo, Biti\'s, Highlands Coffee, Honda, Apple, Lego'),
	'môn học': other('Một môn học ở trường: Toán, Văn, Thể dục.', 'Toán, Văn, Tiếng Anh, Thể dục, Âm nhạc, Mỹ thuật, Lịch sử, Địa lý, Vật lý, Hóa học, Sinh học'),
	'chữ cái': other('Một chữ cái: Q, Ư, Đ.', 'A, Ă, Â, Đ, Ê, Ô, Ơ, Ư, Q, X'),
	từ: other('Từ gì cũng được.', 'chuối, bất thình lình, chiếc tất, khổng lồ, bùm, hắt xì, bánh tráng, vâng'),
	'điệu nhảy': other('Một điệu nhảy: múa lân, nhảy hiện đại, cha cha cha.', 'múa lân, nhảy hiện đại, cha cha cha, valse, tango, breakdance, nhảy sạp, nhảy robot, moonwalk, tập thể dục buổi sáng'),
	'sở thích': other('Việc làm lúc rảnh: câu cá, sưu tầm tem, chơi game.', 'câu cá, sưu tầm tem, chơi game, vẽ tranh, đan len, làm vườn, nấu ăn, trượt ván, hát karaoke, thả diều, xem phim Hàn'),
};

/** Classifiers of nouns that aren't wand words. */
const MORE_NOUNS =
	'người:người, bạn:người, cô giáo:cô, thầy giáo:thầy, em bé:em, ông:ông, bà:bà, vua:ông, hoàng hậu:bà, công chúa:nàng, hoàng tử:chàng, khách:người, hàng xóm:người, ' +
	'học sinh:cậu, cướp biển:tên, chiến binh:người, cô dâu:cô, chú rể:chú, gà:con, vịt:con, chim:con, cá:con, rắn:con, chuột:con, thằn lằn:con, sâu:con, ' +
	'cây:cây, hoa:bông, nhà:ngôi, đường:con, sông:dòng, núi:ngọn, thư:lá, ảnh:tấm, giấy:tờ, bút:cây, nến:cây, bánh:cái, kẹo:viên, xe:chiếc, thuyền:con, dao:con, tem:con';

/** The classifier of every noun the game knows one for, by lowercase word. */
export const CLASSIFIER: Record<string, string> = {};
export const bare = (entry: string) => entry.split(':')[0];
for (const entry of [...Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : [])), ...MORE_NOUNS.split(/,\s*/)]) {
	const [word, classifier] = entry.split(':');
	if (word && classifier && !CLASSIFIER[word.toLowerCase()]) CLASSIFIER[word.toLowerCase()] = classifier;
}
