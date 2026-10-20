# Truyện chính thức của Fun Libs bằng tiếng Việt

Mỗi truyện bắt đầu bằng "## Tiêu đề" (truyện mới) hoặc "## [id] Tiêu đề" (sửa dòng đó), rồi một dòng "tags:" (chủ đề trong ứng dụng, bằng
tiếng Anh, và nếu hợp thì thêm "; cho trẻ em"), rồi nội dung với các chỗ trống viết như trong trình soạn: (Tính từ), (Tên 1). Tạo SQL bằng
`node scripts/official-sql.mjs out.sql vi`. Chỗ trống phải là loại từ trò chơi biết (src/game/vi/words.ts); bài kiểm tra
src/game/__tests__/official.test.ts sẽ kiểm tra.

Quy tắc viết:
- Trước chỗ trống danh từ cần loại từ thì viết "cái": "một cái (Con vật)", "hai cái (Trái cây)", "cái (Danh từ) này". Trò chơi đổi thành
  con, quả, chiếc… theo câu trả lời. Đừng tự viết "con", "quả", "chiếc" ngay trước chỗ trống.
- Tính từ đứng sau danh từ: "con mèo (Tính từ)", "căn nhà rất (Tính từ)", "(Con vật) (Tính từ)".
- (Động từ) là động từ dùng được ngay trong câu: đặt ở chỗ động từ nào cũng hợp: "bắt đầu (Động từ)", "thích (Động từ)", "vừa (Động từ) vừa hát".
- (Câu cảm thán) đã có dấu "!" nên không thêm dấu câu sau nó. (Bài hát) và (Phim) đã có dấu ngoặc kép.
- Viết tiếng Việt tự nhiên, đọc được cả miền Bắc lẫn miền Nam. Bối cảnh Việt Nam: Tết, Trung thu, chợ, trường học, xe máy, gia đình.
