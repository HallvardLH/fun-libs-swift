// Indonesian word types for blanks: a hint for each and wand words.
// Nouns are written "kata:penggolong" with the classifier they take after se-/a number (ekor for animals, orang for people, buah for
// most things); the finished story uses it in place of a written "sebuah"/"buah" before the blank ("sebuah (Hewan)" with "kucing" →
// "seekor kucing"). Nouns without one take buah. Plurals are made by doubling the word ("kucing-kucing").

export type Kind = 'noun' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	kind: Kind;
	/** Wand words. Nouns are "kata[:penggolong]". */
	words: string[];
}

const make = (kind: Kind) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const noun = make('noun');
const other = make('other');

/** Keys are lowercase, as written in a story's blanks. */
export const CATEGORIES: Record<string, Category> = {
	'kata sifat': other('Kata yang menjelaskan sesuatu: besar, aneh, lengket.', 'besar, kecil, aneh, lengket, berbulu, bau, lucu, seram, pemalu, malas, gendut, kurus, berkilau, basah, kering, dingin, panas, kuno, baru, misterius, ajaib, empuk, keras, berisik, lapar, capek, bulat, gepeng, berantakan, elegan, membosankan, keren, konyol, raksasa, mungil'),
	warna: other('Sebuah warna: merah, hijau, ungu.', 'merah, biru, hijau, kuning, merah muda, ungu, oranye, hitam, putih, cokelat, abu-abu, emas'),
	perasaan: other('Bagaimana perasaan seseorang: senang, sedih, bingung.', 'senang, sedih, marah, takut, bingung, bangga, cemburu, malu, gugup, bersemangat, kecewa, kesepian'),

	'kata benda': noun('Benda yang bisa dilihat atau dipegang: kaus kaki, payung, telur.', 'kaus kaki:buah, payung:buah, sikat gigi:buah, keju:buah, sepeda:buah, lampu:buah, balon:buah, bantal:buah, gelas:buah, garpu:buah, topi:buah, kursi:buah, kunci:buah, sendok:buah, syal:helai, teko:buah, ponsel:buah, cermin:buah, telur:butir, peta:lembar, sepatu:buah, jam weker:buah, sapu:batang, wajan:buah, ransel:buah, bola:buah, kerupuk:buah, sosis:buah, buku:buah, ember:buah'),
	hewan: noun('Seekor hewan: gajah, jerapah, komodo.', 'gajah:ekor, jerapah:ekor, komodo:ekor, monyet:ekor, harimau:ekor, singa:ekor, sapi:ekor, kuda:ekor, babi:ekor, kucing:ekor, anjing:ekor, kambing:ekor, serigala:ekor, beruang kutub:ekor, penguin:ekor, buaya:ekor, rubah:ekor, tupai:ekor, katak:ekor, kuda nil:ekor, paus:ekor, unta:ekor, kanguru:ekor, lumba-lumba:ekor, gurita:ekor, kura-kura:ekor, landak:ekor, kelinci:ekor, orangutan:ekor, kerbau:ekor'),
	'hewan peliharaan': noun('Hewan yang dipelihara di rumah: hamster, ikan mas, burung beo.', 'hamster:ekor, ikan mas:ekor, burung beo:ekor, kelinci:ekor, kucing:ekor, anjing:ekor, kura-kura:ekor, ayam:ekor, iguana:ekor'),
	burung: noun('Seekor burung: beo, burung hantu, merak.', 'burung beo:ekor, burung hantu:ekor, merak:ekor, gagak:ekor, pipit:ekor, merpati:ekor, elang:ekor, burung unta:ekor, flamingo:ekor, bebek:ekor, angsa:ekor, ayam jago:ekor, cenderawasih:ekor'),
	ikan: noun('Seekor ikan: hiu, lele, tuna.', 'hiu:ekor, lele:ekor, tuna:ekor, salmon:ekor, belut:ekor, ikan badut:ekor, ikan buntal:ekor, gurame:ekor, bandeng:ekor, nila:ekor'),
	serangga: noun('Seekor serangga: nyamuk, semut, kupu-kupu.', 'nyamuk:ekor, lalat:ekor, semut:ekor, lebah:ekor, kupu-kupu:ekor, laba-laba:ekor, kepik:ekor, belalang:ekor, kecoak:ekor, kunang-kunang:ekor, jangkrik:ekor, ulat:ekor'),
	'makhluk khayalan': noun('Makhluk dari dongeng atau khayalan: naga, peri, kuntilanak.', 'naga:ekor, peri:orang, unicorn:ekor, hantu:ekor, vampir:ekor, zombi:ekor, putri duyung:ekor, manusia serigala:ekor, raksasa:ekor, penyihir:orang, alien:ekor, tuyul:ekor, kuntilanak:ekor, pocong:ekor, robot:buah'),
	makanan: noun('Sesuatu untuk dimakan: nasi goreng, sate, rendang.', 'nasi goreng:piring, sate:tusuk, rendang:piring, bakso:mangkuk, mi ayam:mangkuk, gado-gado:piring, martabak:buah, soto:mangkuk, gorengan:buah, pempek:buah, nasi uduk:bungkus, pizza:buah, burger:buah, tempe goreng:potong, tahu bulat:buah, siomay:piring, ayam geprek:porsi, seblak:mangkuk, indomie:bungkus, pecel lele:porsi'),
	'makanan manis': noun('Sesuatu yang manis: klepon, es krim, martabak manis.', 'klepon:buah, es krim:buah, martabak manis:buah, kue lapis:potong, onde-onde:buah, cokelat:batang, donat:buah, puding:buah, kue cubit:buah, pisang goreng:buah, es campur:mangkuk, permen:buah'),
	minuman: noun('Sesuatu untuk diminum: es teh, kopi, jamu.', 'es teh:gelas, kopi:gelas, jamu:gelas, susu:gelas, es jeruk:gelas, cendol:gelas, teh botol:botol, air kelapa:gelas, jus alpukat:gelas, wedang jahe:gelas, bajigur:gelas, air putih:gelas'),
	buah: noun('Sebuah buah: mangga, pisang, durian.', 'mangga:buah, pisang:buah, durian:buah, apel:buah, jeruk:buah, semangka:buah, anggur:buah, stroberi:buah, rambutan:buah, salak:buah, manggis:buah, nanas:buah, pepaya:buah, nangka:buah, alpukat:buah'),
	sayuran: noun('Sebuah sayuran: wortel, kangkung, terong.', 'wortel:batang, kangkung:ikat, terong:buah, kentang:buah, kubis:buah, brokoli:buah, timun:buah, tomat:buah, bawang:siung, labu:buah, cabai:buah, jagung:tongkol, bayam:ikat'),
	pekerjaan: noun('Sebuah pekerjaan: dokter, guru, astronaut.', 'dokter:orang, guru:orang, pemadam kebakaran:orang, polisi:orang, petani:orang, koki:orang, astronaut:orang, tukang cukur:orang, pilot:orang, sopir:orang, kurir:orang, programmer:orang, pesulap:orang, badut:orang, detektif:orang, dokter hewan:orang, pelayan:orang, tukang parkir:orang, ojol:orang'),
	pakaian: noun('Sesuatu yang dipakai: sweter, topi, dasi.', 'sweter:buah, celana:buah, kaus kaki:pasang, topi:buah, syal:helai, jaket:buah, rok:buah, sarung tangan:pasang, sepatu bot:pasang, baju renang:buah, dasi:helai, piyama:pasang, jas hujan:buah, sandal jepit:pasang, batik:helai, sarung:helai, peci:buah, kebaya:buah'),
	'bagian tubuh': noun('Bagian dari tubuh: hidung, siku, lutut.', 'hidung:buah, siku:buah, jari kaki:buah, lutut:buah, telinga:buah, dagu:buah, pusar:buah, perut:buah, lidah:buah, jari:buah, kepala:buah, alis:helai, pantat:buah, ketiak:buah, tangan:buah, kaki:buah'),
	'alat musik': noun('Sebuah alat musik: gitar, angklung, gendang.', 'gitar:buah, biola:buah, gendang:buah, piano:buah, seruling:buah, angklung:buah, gamelan:perangkat, sasando:buah, harmonika:buah, saksofon:buah, terompet:buah, kolintang:buah, ukulele:buah'),
	bahan: noun('Bahan pembuat sesuatu: kayu, plastik, emas.', 'kayu:batang, plastik:lembar, emas:batang, kaca:lembar, wol:gulung, kardus:lembar, batu:buah, karet:buah, cokelat:batang, kertas:lembar, agar-agar:potong, besi:batang, kulit:lembar, bambu:batang'),
	cuaca: noun('Keadaan cuaca: hujan, kabut, badai.', 'hujan:buah, salju:buah, matahari:buah, kabut:buah, hujan es:buah, badai:buah, petir:buah, angin:buah, gerimis:buah, pelangi:buah, angin puting beliung:buah'),
	kendaraan: noun('Sesuatu yang dinaiki: angkot, bajaj, kapal selam.', 'mobil:buah, bus:buah, traktor:buah, sepeda:buah, perahu:buah, pesawat:buah, kereta:buah, helikopter:buah, kapal selam:buah, roket:buah, angkot:buah, bajaj:buah, becak:buah, motor:buah, delman:buah'),
	perabot: noun('Sebuah perabot: sofa, lemari, kursi goyang.', 'sofa:buah, kursi:buah, meja:buah, kasur:buah, lemari:buah, rak buku:buah, kursi goyang:buah, meja belajar:buah, tikar:lembar, dipan:buah'),
	mainan: noun('Sesuatu untuk bermain: boneka, gasing, layang-layang.', 'boneka beruang:buah, bola:buah, boneka:buah, layang-layang:buah, yoyo:buah, puzzle:buah, mobil-mobilan:buah, kartu:pak, robot:buah, gasing:buah, kelereng:butir, congklak:buah'),
	alat: noun('Sebuah alat: palu, gergaji, obeng.', 'palu:buah, gergaji:buah, obeng:buah, bor:buah, tang:buah, kapak:buah, meteran:buah, sekop:buah, kunci inggris:buah, cangkul:buah'),
	ruangan: noun('Ruangan di rumah: dapur, teras, gudang.', 'dapur:buah, kamar mandi:buah, ruang tamu:buah, kamar tidur:buah, gudang:buah, loteng:buah, lorong:buah, garasi:buah, teras:buah, musala:buah'),
	bangunan: noun('Sebuah bangunan: candi, mercusuar, masjid.', 'sekolah:buah, candi:buah, istana:buah, mercusuar:buah, rumah sakit:buah, gedung pencakar langit:buah, menara:buah, museum:buah, stadion:buah, stasiun:buah, masjid:buah, gereja:buah, monas:buah'),
	tempat: noun('Sebuah tempat: perpustakaan, pantai, kebun binatang.', 'perpustakaan:buah, supermarket:buah, taman:buah, pantai:buah, mal:buah, bulan:buah, hutan:buah, bioskop:buah, kolam renang:buah, kebun binatang:buah, bandara:buah, toko roti:buah, pasar malam:buah, warung:buah, sawah:petak'),
	olahraga: noun('Sebuah olahraga atau permainan: sepak bola, bulu tangkis, catur.', 'sepak bola:buah, bulu tangkis:buah, bola basket:buah, voli:buah, catur:buah, pencak silat:buah, renang:buah, lompat tali:buah, tenis meja:buah, sepak takraw:buah, panjat pinang:buah, balap karung:buah'),
	penyakit: noun('Sesuatu yang bikin sakit: cegukan, flu, demam.', 'cegukan:buah, flu:buah, batuk:buah, demam:buah, sakit perut:buah, alergi:buah, sakit kepala:buah, sakit gigi:buah, masuk angin:buah, panu:buah'),
	'anggota keluarga': noun('Seseorang di keluarga: om, tante, nenek.', 'ibu:orang, ayah:orang, om:orang, tante:orang, nenek:orang, kakek:orang, sepupu:orang, kakak:orang, adik:orang, pakde:orang, bude:orang, buyut:orang'),

	'kata kerja': other('Sesuatu yang dilakukan: menari, bernyanyi, mendengkur.', 'makan, melompat, menari, bernyanyi, berlari, tidur, berenang, memanjat, berteriak, berbisik, bersin, menendang, melempar, mendengkur, menangis, tertawa, terbang, bersepeda, merangkak, bersendawa, menguap, menggonggong, bergumam, melambai, meluncur, bersiul, bertepuk tangan, memeluk, menggelitik, berjoget'),
	'kata keterangan': other('Bagaimana sesuatu dilakukan: pelan-pelan, diam-diam, tiba-tiba.', 'pelan-pelan, diam-diam, tiba-tiba, sekuat tenaga, dengan bangga, dengan gugup, dengan anggun, sambil ngantuk, dengan marah, buru-buru, terbirit-birit, mundur-mundur, dengan gaya, asal-asalan'),

	nama: other('Sebuah nama: Budi, Siti, Ucok.', 'Budi, Siti, Agus, Dewi, Rudi, Putri, Joko, Ayu, Andi, Rina, Ucok, Mpok Ijah'),
	'nama laki-laki': other('Nama anak laki-laki atau pria: Budi, Agus, Joko.', 'Budi, Agus, Joko, Rudi, Andi, Bambang, Dimas, Rizky, Fajar, Ucok, Asep, Bayu'),
	'nama perempuan': other('Nama anak perempuan atau wanita: Siti, Dewi, Ayu.', 'Siti, Dewi, Ayu, Putri, Rina, Sri, Intan, Nurul, Fitri, Mega, Lestari, Kartini'),
	kota: other('Sebuah kota: Jakarta, Bandung, Makassar.', 'Jakarta, Bandung, Surabaya, Yogyakarta, Medan, Makassar, Semarang, Palembang, Denpasar, Malang, Bogor, Padang, Tokyo, Paris'),
	negara: other('Sebuah negara: Indonesia, Brasil, Mesir.', 'Indonesia, Malaysia, Jepang, Brasil, Mesir, Italia, Prancis, Amerika, Australia, Kanada, Meksiko, Belanda'),
	angka: other('Sebuah angka: 7, 42, sejuta.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, sejuta'),
	suara: other('Sebuah bunyi: duar, meong, byur.', 'duar, meong, guk-guk, byur, gedebuk, krek, kwek-kwek, cit-cit, wus, moo, nyam-nyam, hatchi'),
	seruan: other('Sesuatu yang diteriakkan: Waduh!, Wah!, Astaga!', 'Waduh!, Wah!, Astaga!, Aduh!, Hore!, Yaelah!, Anjay!, Masya Allah!, Ya ampun!, Mantap!, Busyet!, Tolong!'),
	'kata lucu': other('Kata yang lucu, boleh dikarang: gubrak, ciluk ba.', 'gubrak, ciluk ba, jeng jeng, gedubrak, cekrek, prikitiw, cihuy, kepo'),
	'pahlawan super': other('Pahlawan dengan kekuatan super: Gundala, Superman, Spider-Man.', 'Gundala, Superman, Batman, Spider-Man, Wonder Woman, Hulk, Iron Man, Si Buta dari Gua Hantu, Wiro Sableng, Satria Baja Hitam'),
	'tokoh sejarah': other('Seseorang dari sejarah: Gajah Mada, Kartini, Napoleon.', 'Gajah Mada, R.A. Kartini, Soekarno, Diponegoro, Cut Nyak Dien, Hayam Wuruk, Ki Hajar Dewantara, Napoleon, Kleopatra, Albert Einstein, Leonardo da Vinci'),
	'orang terkenal': other('Orang terkenal: Raisa, Iko Uwais, Rich Brian.', 'Raisa, Iko Uwais, Rich Brian, Agnez Mo, Rossa, Susi Susanti, Taufik Hidayat, Bunga Citra Lestari, Sule, Taylor Swift'),
	'lama waktu': other('Berapa lama: tiga jam, setengah detik, seratus tahun.', 'tiga jam, dua minggu, setahun, lima menit, seribu tahun, setengah detik, seratus tahun, dua hari, semalaman'),
	hari: other('Hari dalam seminggu: Senin, Jumat.', 'Senin, Selasa, Rabu, Kamis, Jumat, Sabtu, Minggu'),
	bulan: other('Sebuah bulan: Januari, Agustus.', 'Januari, Februari, Maret, April, Mei, Juni, Juli, Agustus, September, Oktober, November, Desember'),
	planet: other('Sebuah planet: Mars, Jupiter, Pluto.', 'Merkurius, Venus, Bumi, Mars, Jupiter, Saturnus, Uranus, Neptunus, Pluto'),
	film: other('Sebuah film: Laskar Pelangi, The Raid, Frozen.', 'Laskar Pelangi, The Raid, Pengabdi Setan, KKN di Desa Penari, Habibie & Ainun, Frozen, Titanic, Harry Potter, Star Wars, Dilan 1990'),
	lagu: other('Sebuah lagu: “Balonku”, “Cicak-Cicak di Dinding”.', '“Balonku”, “Cicak-Cicak di Dinding”, “Selamat Ulang Tahun”, “Bintang Kecil”, “Kebyar-Kebyar”, “Bengawan Solo”, “Gundul-Gundul Pacul”, “Tik Tik Tik”'),
	'acara tv': other('Sebuah acara TV: Si Unyil, Upin & Ipin, sinetron.', 'Si Unyil, Upin & Ipin, Laptop Si Unyil, Keluarga Cemara, sinetron azab, Indonesian Idol, berita pagi, Opera Van Java'),
	merek: other('Sebuah merek atau perusahaan: Indomie, Gojek, Teh Botol.', 'Indomie, Gojek, Teh Botol, Tokopedia, Kopiko, Garuda, Tolak Angin, Silverqueen, Apple, Lego'),
	'mata pelajaran': other('Pelajaran di sekolah: matematika, IPA, olahraga.', 'matematika, bahasa Indonesia, bahasa Inggris, olahraga, kesenian, sejarah, geografi, IPA, IPS, PKN, prakarya'),
	huruf: other('Sebuah huruf: Q, X, Z.', 'A, B, K, Q, X, Z, W, Y'),
	kata: other('Kata apa saja.', 'pisang, tiba-tiba, kaus kaki, raksasa, gubrak, bersin, kerupuk, iya'),
	tarian: other('Sebuah tarian: tari kecak, jaipong, joget.', 'tari kecak, jaipong, tari piring, saman, poco-poco, joget, dangdut, breakdance, tari pendet, moonwalk'),
	hobi: other('Sesuatu yang dilakukan di waktu luang: memancing, mengoleksi perangko, main game.', 'memancing, mengoleksi perangko, main game, menggambar, merajut, berkebun, memasak, main skateboard, karaoke, main layangan, nonton drakor'),
};

/** Classifiers of nouns that aren't wand words. */
const MORE_NOUNS =
	'anak:orang, orang:orang, teman:orang, laki-laki:orang, perempuan:orang, bayi:orang, raja:orang, ratu:orang, putri:orang, pangeran:orang, tamu:orang, tetangga:orang, ' +
	'murid:orang, siswa:orang, pak guru:orang, bu guru:orang, kakek-kakek:orang, nenek-nenek:orang, bajak laut:orang, prajurit:orang, ksatria:orang, pengantin:orang, ' +
	'ayam:ekor, bebek:ekor, burung:ekor, ikan:ekor, ular:ekor, tikus:ekor, cicak:ekor, kadal:ekor, kecoa:ekor, nyamuk:ekor, cacing:ekor, kerbau:ekor, domba:ekor, ' +
	'pohon:batang, rokok:batang, pensil:batang, lilin:batang, bunga:tangkai, kertas:lembar, foto:lembar, surat:pucuk, kain:helai, rambut:helai, nasi:piring, kopi:gelas, teh:gelas';

/** The classifier of every noun the game knows one for, by lowercase word. */
export const CLASSIFIER: Record<string, string> = {};
export const bare = (entry: string) => entry.split(':')[0];
for (const entry of [...Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : [])), ...MORE_NOUNS.split(/,\s*/)]) {
	const [word, classifier] = entry.split(':');
	if (word && classifier && !CLASSIFIER[word.toLowerCase()]) CLASSIFIER[word.toLowerCase()] = classifier;
}
