# Cerita resmi Fun Libs dalam bahasa Indonesia

Setiap cerita dimulai dengan "## Judul" (baru) atau "## [id] Judul" (memperbarui baris itu), lalu baris "tags:" (tema di aplikasi, dalam
bahasa Inggris, dan bila perlu "ramah anak"), lalu teks cerita dengan bagian kosong seperti di editor: (Kata sifat), (Nama 1). Buat SQL dengan
`node scripts/official-sql.mjs out.sql id`. Bagian kosong harus jenis kata yang dikenal permainan (src/game/id/words.ts); tes
src/game/__tests__/official.test.ts memeriksanya.

Aturan menulis:
- Sebelum bagian kosong kata benda yang butuh kata penggolong, tulis "sebuah", atau "buah" setelah angka: "sebuah (Hewan)", "dua buah (Makanan)".
  Permainan mengubahnya menjadi seekor, seorang, sepiring, segelas… sesuai jawaban.
- Kata sifat ada setelah kata bendanya: "seekor kucing (Kata sifat)", "rumah yang (Kata sifat)", "(Hewan) yang (Kata sifat)".
- (Kata kerja) adalah kata kerja seperti dipakai dalam kalimat (menari, berlari, makan); taruh di tempat yang cocok untuk kata kerja apa pun:
  "mulai (Kata kerja)", "suka (Kata kerja)", "sambil (Kata kerja)". Jangan menambahkan awalan atau akhiran pada bagian kosong.
- Untuk banyak benda pakai (… jamak): "(Hewan jamak)" memberi "kucing-kucing". Setelah angka pakai bentuk tunggal: "tiga buah (Buah)".
- (Seruan) sudah membawa tanda serunya: Ayah berteriak, "(Seruan)" tanpa tanda baca tambahan. (Lagu) sudah membawa tanda kutip.
