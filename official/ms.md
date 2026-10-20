# Cerita rasmi Fun Libs dalam bahasa Melayu

Setiap cerita bermula dengan "## Tajuk" (baharu) atau "## [id] Tajuk" (mengemas kini baris itu), kemudian baris "tags:" (tema dalam aplikasi,
dalam bahasa Inggeris, dan jika perlu "; mesra kanak-kanak"), kemudian teks cerita dengan tempat kosong seperti dalam editor: (Kata Sifat),
(Nama 1). Buat SQL dengan `node scripts/official-sql.mjs out.sql ms`. Tempat kosong mestilah jenis perkataan yang dikenali permainan
(src/game/ms/words.ts); ujian src/game/__tests__/official.test.ts memeriksanya.

Peraturan menulis (pemain tidak nampak ayat itu):
- Sebelum tempat kosong kata nama, tulis "sebuah", atau "buah" selepas nombor: "sebuah (Haiwan)", "dua buah (Makanan)", "(Nombor) buah (Buah)".
  Permainan menukarnya kepada seekor, seorang, sebiji, sekeping, sebatang, sehelai, secawan, sepinggan… mengikut jawapan. Jangan tulis
  seekor, seorang, sebiji sendiri sebelum tempat kosong. Tanpa penjodoh bilangan pun boleh.
- Kata sifat datang selepas kata namanya: "seekor kucing (Kata Sifat)", "rumah yang (Kata Sifat)", "(Haiwan) yang (Kata Sifat)", "sangat (Kata Sifat)".
- (Kata Kerja) ialah kata kerja seperti dalam ayat (menari, berlari, makan); letakkan di tempat yang sesuai untuk apa-apa kata kerja:
  "mula (Kata Kerja)", "suka (Kata Kerja)", "sambil (Kata Kerja)", "tiba-tiba (Kata Kerja)". Jangan tambah imbuhan pada tempat kosong
  (bukan "di(Kata Kerja)", bukan "(Kata Nama)nya").
- Untuk banyak benda guna (… Jamak): "(Haiwan Jamak)" memberi "kucing-kucing". Selepas nombor guna bentuk tunggal: "tiga buah (Buah)".
- (Seruan) sudah membawa tanda serunya: Emak menjerit, “(Seruan)” tanpa tanda baca tambahan. (Lagu), (Filem) dan (Rancangan TV) sudah
  membawa tanda petik.
- Latar di Malaysia, mesra semua kaum: perayaan seperti Hari Raya, Tahun Baru Cina, Deepavali, Gawai dan Krismas boleh menjadi latar, dengan
  hormat; tiada gurauan tentang agama, politik atau orang sebenar.
