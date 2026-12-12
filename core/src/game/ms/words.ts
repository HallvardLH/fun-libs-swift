// Malay word types for blanks: a hint for each and wand words.
// Nouns are written "kata:penjodoh bilangan" with the classifier they take after se-/a number (ekor for animals, orang for people, biji for
// fruit and small round things, keping for flat things, batang for long things, helai for cloth and paper, cawan/gelas for drinks, pinggan/
// mangkuk for dishes, buah for big things and the rest); the finished story uses it in place of a written "sebuah"/"buah" before the blank
// ("sebuah (Haiwan)" with "kucing" → "seekor kucing"). A category can give a classifier for nouns the game doesn't know ("okapi" as an
// animal still gets "seekor"); otherwise it is buah. Plurals are made by doubling the first word ("kucing-kucing", "kapal-kapal terbang").

export type Kind = 'noun' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	kind: Kind;
	/** Wand words. Nouns are "kata[:penjodoh]". */
	words: string[];
	/** The classifier of an answer the game doesn't know, for noun types whose nouns mostly share one. */
	classifier?: string;
}

const make =
	(kind: Kind) =>
	(hint: string, words: string, classifier?: string): Category => ({ hint, kind, words: words.split(/,\s*/), ...(classifier ? { classifier } : {}) });
const noun = make('noun');
const other = make('other');

/** Keys are lowercase, as written in a story's blanks. */
export const CATEGORIES: Record<string, Category> = {
	'kata sifat': other(
		'Perkataan yang menerangkan sesuatu: besar, pelik, melekit.',
		'besar, kecil, pelik, melekit, berbulu, busuk, comel, seram, pemalu, malas, gemuk, kurus, berkilat, basah, kering, sejuk, panas, kuno, baharu, misteri, ajaib, lembut, keras, bising, lapar, penat, bulat, leper, bersepah, anggun, membosankan, hebat, gergasi, kecil molek, licin, berlendir, garang, wangi, masam, pedas, berkedut, gebu, buncit, rangup',
	),
	warna: other('Satu warna: merah, hijau, ungu.', 'merah, biru, hijau, kuning, merah jambu, ungu, jingga, hitam, putih, coklat, kelabu, emas, perak, biru laut, hijau pucuk pisang'),
	perasaan: other('Apa yang dirasai seseorang: gembira, sedih, keliru.', 'gembira, sedih, marah, takut, keliru, bangga, cemburu, malu, gementar, teruja, kecewa, sunyi, geram, bosan, terharu, risau, lega, seronok'),

	'kata nama': noun(
		'Benda yang boleh dilihat atau dipegang: stoking, payung, telur.',
		'stoking:helai, payung:kaki, berus gigi:batang, keju:ketul, basikal:buah, lampu:buah, belon:biji, bantal:biji, gelas:biji, garpu:batang, topi:buah, kerusi:buah, kunci:batang, sudu:batang, selendang:helai, teko:buah, telefon bimbit:buah, cermin:keping, telur:biji, peta:helai, kasut:pasang, jam loceng:buah, penyapu:batang, kuali:buah, beg galas:buah, bola:biji, keropok:keping, sosej:batang, buku:buah, baldi:buah, pensel:batang, bekas pensel:buah, tin biskut:buah, kipas angin:buah, pemadam:biji',
	),
	haiwan: noun(
		'Seekor haiwan: gajah, zirafah, harimau.',
		'gajah:ekor, zirafah:ekor, harimau:ekor, monyet:ekor, singa:ekor, lembu:ekor, kuda:ekor, kambing:ekor, kucing:ekor, anjing:ekor, serigala:ekor, beruang kutub:ekor, penguin:ekor, buaya:ekor, musang:ekor, tupai:ekor, katak:ekor, badak air:ekor, ikan paus:ekor, unta:ekor, kanggaru:ekor, ikan lumba-lumba:ekor, sotong kurita:ekor, kura-kura:ekor, landak:ekor, arnab:ekor, orang utan:ekor, kerbau:ekor, tapir:ekor, beruang madu:ekor, kancil:ekor, badak sumbu:ekor',
		'ekor',
	),
	'haiwan peliharaan': noun(
		'Haiwan yang dibela di rumah: kucing, arnab, ikan emas.',
		'kucing:ekor, arnab:ekor, ikan emas:ekor, burung kakak tua:ekor, hamster:ekor, kura-kura:ekor, ayam:ekor, iguana:ekor, ikan laga:ekor, anak kucing:ekor, anjing:ekor, anak anjing:ekor',
		'ekor',
	),
	burung: noun(
		'Seekor burung: burung kakak tua, burung hantu, merak.',
		'burung kakak tua:ekor, burung hantu:ekor, merak:ekor, gagak:ekor, burung pipit:ekor, burung merpati:ekor, helang:ekor, burung unta:ekor, flamingo:ekor, itik:ekor, angsa:ekor, ayam jantan:ekor, burung kenyalang:ekor, burung murai:ekor',
		'ekor',
	),
	ikan: noun(
		'Seekor ikan: jerung, ikan keli, ikan bilis.',
		'jerung:ekor, ikan keli:ekor, ikan bilis:ekor, ikan tuna:ekor, ikan salmon:ekor, belut:ekor, ikan badut:ekor, ikan buntal:ekor, ikan kembung:ekor, ikan patin:ekor, ikan tilapia:ekor, ikan siakap:ekor',
		'ekor',
	),
	serangga: noun(
		'Seekor serangga: nyamuk, semut, rama-rama.',
		'nyamuk:ekor, lalat:ekor, semut:ekor, lebah:ekor, rama-rama:ekor, labah-labah:ekor, kumbang:ekor, belalang:ekor, lipas:ekor, kelip-kelip:ekor, cengkerik:ekor, ulat:ekor, pepatung:ekor, anai-anai:ekor',
		'ekor',
	),
	'makhluk khayalan': noun(
		'Makhluk dari cerita dongeng: naga, pari-pari, toyol.',
		'naga:ekor, pari-pari:orang, unicorn:ekor, hantu:ekor, pontianak:ekor, toyol:ekor, zombi:ekor, puteri duyung:orang, gergasi:orang, ahli sihir:orang, makhluk asing:ekor, robot:buah, garuda:ekor, jembalang:ekor, orang bunian:orang, raksasa:ekor',
		'ekor',
	),
	makanan: noun(
		'Sesuatu untuk dimakan: nasi lemak, roti canai, satay.',
		'nasi lemak:bungkus, roti canai:keping, satay:cucuk, rendang:pinggan, laksa:mangkuk, mi goreng:pinggan, nasi goreng:pinggan, char kuey teow:pinggan, nasi kandar:pinggan, roti jala:keping, karipap:biji, murtabak:keping, pau:biji, nasi ayam:pinggan, capati:keping, tosai:keping, ayam goreng:ketul, keropok lekor:batang, piza:buah, burger:biji, sup tulang:mangkuk, bubur:mangkuk, nasi kerabu:pinggan, mi segera:bungkus, lemang:batang, ketupat:biji, yong tau foo:mangkuk, nasi briyani:pinggan',
	),
	'makanan manis': noun(
		'Sesuatu yang manis: kuih lapis, aiskrim, onde-onde.',
		'kuih lapis:keping, aiskrim:batang, onde-onde:biji, kek:biji, coklat:batang, donat:biji, puding:mangkuk, pisang goreng:keping, ais kacang:mangkuk, kuih bahulu:biji, dodol:ketul, gula-gula:biji, kek lapis Sarawak:keping, tart nanas:biji, kuih bangkit:biji, apam balik:keping, muruku:keping, laddu:biji, kuih bulan:biji, cendol:mangkuk, seri muka:keping',
	),
	minuman: noun(
		'Sesuatu untuk diminum: teh tarik, Milo ais, air kelapa.',
		'teh tarik:gelas, Milo ais:gelas, air kelapa:gelas, kopi:cawan, air sirap:gelas, sirap bandung:gelas, air tebu:gelas, kopi O:cawan, teh O ais limau:gelas, susu:gelas, jus tembikai:gelas, air mineral:botol, air soya:gelas, teh halia:cawan, air limau:gelas, air kosong:gelas, kopi tenom:cawan',
		'gelas',
	),
	buah: noun(
		'Sebiji buah: durian, rambutan, manggis.',
		'durian:biji, rambutan:biji, manggis:biji, langsat:biji, pisang:biji, epal:biji, oren:biji, tembikai:biji, anggur:biji, strawberi:biji, ciku:biji, nanas:biji, betik:biji, nangka:biji, cempedak:biji, mangga:biji, belimbing:biji, kelapa:biji, salak:biji, duku:biji, mata kucing:biji',
		'biji',
	),
	sayur: noun(
		'Sejenis sayur: lobak merah, kangkung, terung.',
		'lobak merah:batang, kangkung:ikat, terung:biji, kentang:biji, kubis:biji, brokoli:buah, timun:biji, tomato:biji, bawang:biji, labu:biji, cili:biji, jagung:tongkol, bayam:ikat, kacang panjang:batang, bendi:batang, sawi:ikat, petai:papan, ubi kayu:batang',
	),
	pekerjaan: noun(
		'Satu pekerjaan: doktor, cikgu, angkasawan.',
		'doktor:orang, cikgu:orang, ahli bomba:orang, polis:orang, petani:orang, tukang masak:orang, angkasawan:orang, tukang gunting rambut:orang, juruterbang:orang, pemandu teksi:orang, pemandu bas:orang, posmen:orang, pengaturcara:orang, ahli silap mata:orang, badut:orang, detektif:orang, doktor haiwan:orang, pelayan:orang, nelayan:orang, jurutera:orang, jururawat:orang, peniaga pasar malam:orang, penghantar makanan:orang, pengawal keselamatan:orang, doktor gigi:orang, YouTuber:orang',
		'orang',
	),
	pakaian: noun(
		'Sesuatu yang dipakai: baju kurung, songkok, selipar.',
		'baju kurung:pasang, songkok:buah, selipar:pasang, baju Melayu:pasang, sarung:helai, kain batik:helai, tudung:helai, kebaya:helai, sari:helai, cheongsam:helai, samfu:pasang, baju sejuk:helai, seluar:helai, stoking:pasang, topi:buah, selendang:helai, jaket:helai, skirt:helai, sarung tangan:pasang, kasut but:pasang, baju renang:helai, tali leher:helai, baju tidur:pasang, baju hujan:helai, kasut:pasang, tanjak:buah, kurta:helai',
	),
	'bahagian badan': noun(
		'Bahagian badan: hidung, siku, lutut.',
		'hidung:buah, siku:buah, jari kaki:batang, lutut:buah, telinga:belah, dagu:buah, pusat:buah, perut:buah, lidah:buah, jari:batang, kepala:buah, bulu kening:helai, punggung:buah, ketiak:buah, tangan:belah, kaki:belah, mata:belah, gigi:batang, rambut:helai, misai:helai',
	),
	'alat muzik': noun(
		'Satu alat muzik: gitar, kompang, sape.',
		'gitar:buah, kompang:buah, sape:buah, biola:buah, gendang:buah, piano:buah, seruling:batang, gamelan:set, erhu:buah, tabla:buah, rebab:buah, harmonika:buah, saksofon:buah, trompet:buah, ukulele:buah, rebana:buah, angklung:buah',
	),
	bahan: noun(
		'Bahan untuk membuat sesuatu: kayu, plastik, emas.',
		'kayu:batang, plastik:keping, emas:ketul, kaca:keping, benang bulu:gulung, kadbod:keping, batu:biji, getah:keping, kertas:helai, jeli:ketul, besi:batang, kulit:keping, buluh:batang, rotan:batang, tanah liat:ketul, kain:helai, plastisin:ketul',
	),
	cuaca: noun(
		'Keadaan cuaca: hujan, jerebu, ribut.',
		'hujan:buah, jerebu:buah, ribut:buah, salji:buah, matahari:buah, kabus:buah, hujan batu:buah, kilat:buah, angin:buah, gerimis:buah, pelangi:buah, puting beliung:buah, banjir kilat:buah, panas terik:buah, monsun:buah',
	),
	kenderaan: noun(
		'Sesuatu yang dinaiki: kereta, bas, beca.',
		'kereta:buah, bas:buah, beca:buah, traktor:buah, basikal:buah, perahu:buah, kapal terbang:buah, kereta api:buah, helikopter:buah, kapal selam:buah, roket:buah, teksi:buah, LRT:buah, motosikal:buah, lori:buah, sampan:buah, bot:buah, monorel:buah, skuter:buah, van:buah',
	),
	perabot: noun(
		'Sebuah perabot: sofa, almari, kerusi malas.',
		'sofa:buah, kerusi:buah, meja:buah, tilam:buah, almari:buah, rak buku:buah, kerusi malas:buah, meja tulis:buah, tikar:helai, katil:buah, buaian:buah, bangku:buah, kerusi rotan:buah',
	),
	mainan: noun(
		'Sesuatu untuk bermain: anak patung, gasing, wau.',
		'anak patung:buah, anak patung beruang:buah, gasing:biji, wau:buah, bola:biji, layang-layang:buah, yoyo:buah, teka-teki jigsaw:set, kereta mainan:buah, daun terup:set, robot:buah, guli:biji, congkak:set, batu seremban:set, kapal terbang kertas:buah',
	),
	alat: noun(
		'Satu alat: tukul, gergaji, parang.',
		'tukul:buah, gergaji:bilah, parang:bilah, pemutar skru:batang, gerudi:buah, playar:buah, kapak:bilah, pita pengukur:buah, penyodok:batang, sepana:batang, cangkul:bilah, pisau:bilah, gunting:bilah',
	),
	bilik: noun(
		'Bilik di rumah: dapur, bilik air, anjung.',
		'dapur:buah, bilik air:buah, anjung:buah, ruang tamu:buah, bilik tidur:buah, stor:buah, loteng:buah, garaj:buah, beranda:buah, bilik makan:buah',
	),
	bangunan: noun(
		'Sebuah bangunan: rumah panjang, istana, rumah api.',
		'sekolah:buah, rumah panjang:buah, istana:buah, rumah api:buah, hospital:buah, bangunan pencakar langit:buah, menara:buah, muzium:buah, stadium:buah, stesen kereta api:buah, rumah kampung:buah, balai bomba:buah, pejabat pos:buah, perpustakaan:buah',
	),
	tempat: noun(
		'Sebuah tempat: pasar malam, pantai, zoo.',
		'perpustakaan:buah, pasar raya:buah, taman:buah, pantai:buah, pusat beli-belah:buah, bulan:buah, hutan:buah, panggung wayang:buah, kolam renang:buah, zoo:buah, lapangan terbang:buah, kedai roti:buah, pasar malam:buah, kedai mamak:buah, sawah padi:petak, kampung:buah, gerai:buah, hutan hujan:buah, air terjun:buah, gua:buah, pulau:buah, kebun durian:buah, ladang kelapa sawit:buah',
	),
	sukan: noun(
		'Satu sukan atau permainan: bola sepak, badminton, sepak takraw.',
		'bola sepak:buah, badminton:buah, sepak takraw:buah, bola keranjang:buah, bola tampar:buah, catur:buah, silat:buah, renang:buah, lompat tali:buah, ping pong:buah, hoki:buah, boling:buah, karom:buah, congkak:buah, main gasing:buah, skuasy:buah',
	),
	penyakit: noun(
		'Sesuatu yang membuat orang sakit: sedu, selesema, demam.',
		'sedu:buah, selesema:buah, batuk:buah, demam:buah, sakit perut:buah, alahan:buah, sakit kepala:buah, sakit gigi:buah, masuk angin:buah, panau:buah, cacar air:buah, gatal-gatal:buah, sembelit:buah',
	),
	'ahli keluarga': noun(
		'Seseorang dalam keluarga: mak cik, atuk, sepupu.',
		'mak cik:orang, atuk:orang, sepupu:orang, emak:orang, ibu:orang, ayah:orang, abah:orang, pak cik:orang, nenek:orang, abang:orang, kakak:orang, adik:orang, pak long:orang, mak long:orang, pak ngah:orang, mak su:orang, cucu:orang, moyang:orang, ah ma:orang, ah kong:orang, paati:orang, thatha:orang',
		'orang',
	),

	'kata kerja': other(
		'Sesuatu yang dilakukan: menari, menyanyi, berdengkur.',
		'makan, melompat, menari, menyanyi, berlari, tidur, berenang, memanjat, menjerit, berbisik, bersin, menendang, membaling, berdengkur, menangis, ketawa, terbang, berbasikal, merangkak, bersendawa, menguap, menyalak, merungut, melambai, menggelongsor, bersiul, bertepuk tangan, memeluk, menggeletek, berjoget, bergolek, menyelam',
	),
	'kata keterangan': other(
		'Bagaimana sesuatu dilakukan: perlahan-lahan, diam-diam, tiba-tiba.',
		'perlahan-lahan, diam-diam, tiba-tiba, sekuat hati, dengan bangga, dengan gementar, dengan anggun, sambil mengantuk, dengan marah, tergesa-gesa, lintang-pukang, dengan bergaya, sambil lewa, dengan penuh semangat, terkedek-kedek, terkial-kial',
	),

	nama: other('Satu nama: Ahmad, Mei Ling, Raju.', 'Ahmad, Mei Ling, Raju, Siti, Ali, Aminah, Kavitha, Wei Jie, Nurul, Hafiz, Priya, Jason, Aisyah, Ah Chong, Dayang'),
	'nama lelaki': other('Nama budak lelaki atau lelaki: Ali, Wei Jie, Arjun.', 'Ali, Wei Jie, Arjun, Ahmad, Hafiz, Faizal, Amir, Kok Leong, Raju, Muthu, Jason, Daniel, Iskandar, Azlan, Jamal'),
	'nama perempuan': other('Nama budak perempuan atau perempuan: Siti, Mei Ling, Priya.', 'Siti, Mei Ling, Priya, Aminah, Nurul, Aisyah, Farah, Siew Lan, Kavitha, Lakshmi, Michelle, Sarah, Dayang, Melati, Puteri'),
	'nama keluarga': other('Nama keluarga: Tan, Lim, Pillai.', 'Tan, Lim, Pillai, Wong, Lee, Ng, Chong, Ong, Nair, Raj, Singh, Abdullah, Fernandez, Chin'),
	bandar: other(
		'Sebuah bandar: Kuala Lumpur, Ipoh, Kuching.',
		'Kuala Lumpur, Ipoh, Kuching, Johor Bahru, George Town, Melaka, Kota Kinabalu, Kota Bharu, Kuala Terengganu, Alor Setar, Seremban, Putrajaya, Miri, Sandakan, Shah Alam, Singapura, Tokyo, London, Paris, Bangkok',
	),
	negara: other('Sebuah negara: Malaysia, Jepun, Mesir.', 'Malaysia, Jepun, Mesir, Indonesia, Singapura, Thailand, Brunei, China, India, Brazil, Itali, Perancis, Amerika Syarikat, Australia, Kanada, Mexico, Belanda, Korea Selatan'),
	nombor: other('Satu nombor: 7, 42, sejuta.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, sejuta'),
	bunyi: other('Satu bunyi: dum, ngiau, plak.', 'dum, ngiau, plak, kokok, gedebuk, krek, kuek-kuek, ciap-ciap, wusy, mooo, nyam-nyam, hacum, pon-pon, tut-tut, prang'),
	seruan: other('Sesuatu yang dijerit: Alamak!, Wah!, Aduh!', 'Alamak!, Wah!, Aduh!, Hore!, Fuh!, Aiyoh!, Aiyaa!, Mak aih!, Syabas!, Tolong!, Gempak!, Biar betul!, Amboi!, Alahai!, Cayalah!'),
	'kata lucu': other('Perkataan lucu, boleh direka: gedebuk, cilukba, tralala.', 'gedebuk, cilukba, tralala, gedegang, wakaka, kelentang-kelentung, cikadak, ting-tong, gogogo, ketupat-ketapit'),
	adiwira: other('Wira dengan kuasa luar biasa: Keluang Man, Cicak-Man, Superman.', 'Keluang Man, Cicak-Man, Superman, Ejen Ali, Mechamato, Batman, Spider-Man, Wonder Woman, Hulk, Iron Man, Black Panther, Captain Marvel'),
	'tokoh sejarah': other(
		'Seseorang dari sejarah: Hang Tuah, Parameswara, Cleopatra.',
		'Hang Tuah, Parameswara, Cleopatra, Tun Fatimah, Laksamana Cheng Ho, Puteri Hang Li Po, Mat Kilau, Mat Salleh, Rentap, P. Ramlee, Ibnu Battuta, Napoleon, Albert Einstein, Leonardo da Vinci',
	),
	'orang terkenal': other(
		'Orang terkenal: Siti Nurhaliza, Lee Chong Wei, Michelle Yeoh.',
		'Siti Nurhaliza, Lee Chong Wei, Michelle Yeoh, Nicol David, Yuna, Jimmy Choo, Pandelela Rinong, Azizulhasni Awang, Zizan Razak, Lisa Surihani, Jackie Chan, Taylor Swift',
	),
	'tempoh masa': other('Berapa lama: tiga jam, setengah saat, seratus tahun.', 'tiga jam, setengah saat, seratus tahun, dua minggu, setahun, lima minit, seribu tahun, dua hari, semalaman, sebulan, sepuluh saat, tujuh tahun'),
	hari: other('Hari dalam seminggu: Isnin, Jumaat.', 'Isnin, Selasa, Rabu, Khamis, Jumaat, Sabtu, Ahad'),
	bulan: other('Satu bulan: Januari, Ogos.', 'Januari, Februari, Mac, April, Mei, Jun, Julai, Ogos, September, Oktober, November, Disember'),
	planet: other('Sebuah planet: Marikh, Musytari, Pluto.', 'Utarid, Zuhrah, Bumi, Marikh, Musytari, Zuhal, Uranus, Neptun, Pluto'),
	filem: other(
		'Sebuah filem: “Ola Bola”, “Hantu Kak Limah”, “Frozen”.',
		'“Ola Bola”, “Hantu Kak Limah”, “Frozen”, “Mat Kilau”, “Ejen Ali The Movie”, “Upin & Ipin: Keris Siamang Tunggal”, “Pendekar Bujang Lapok”, “Labu dan Labi”, “Polis Evo”, “Abang Long Fadil”, “Titanic”, “Harry Potter”, “Star Wars”',
	),
	lagu: other(
		'Sebuah lagu: “Rasa Sayang”, “Burung Kakak Tua”.',
		'“Rasa Sayang”, “Burung Kakak Tua”, “Lompat Si Katak Lompat”, “Bangau Oh Bangau”, “Chan Mali Chan”, “Enjit-Enjit Semut”, “Balik Kampung”, “Getaran Jiwa”, “Gong Xi Gong Xi”, “Selamat Hari Jadi”',
	),
	'rancangan tv': other(
		'Sebuah rancangan TV: “Upin & Ipin”, “BoBoiBoy”, “Keluang Man”.',
		'“Upin & Ipin”, “BoBoiBoy”, “Keluang Man”, “Ejen Ali”, “Didi & Friends”, “Usop Sontorian”, “Kampung Boy”, “Mechamato”, “Gegar Vaganza”, “Maharaja Lawak Mega”, “Senario”',
	),
	jenama: other('Satu jenama atau syarikat: Proton, Milo, Ramly.', 'Proton, Milo, Ramly, Perodua, AirAsia, Grab, Maggi, Petronas, Gardenia, Mamee, Shopee, Apple, Lego'),
	'mata pelajaran': other(
		'Mata pelajaran di sekolah: matematik, sains, sejarah.',
		'matematik, sains, sejarah, geografi, Bahasa Melayu, Bahasa Inggeris, Pendidikan Jasmani, Pendidikan Seni, muzik, Pendidikan Moral, Reka Bentuk dan Teknologi',
	),
	huruf: other('Satu huruf: Q, X, Z.', 'A, B, K, Q, X, Z, W, Y'),
	perkataan: other('Apa-apa perkataan.', 'pisang, tiba-tiba, stoking, gergasi, gedebuk, bersin, keropok, alamak, durian, ya'),
	tarian: other(
		'Sebuah tarian: zapin, joget, tarian singa.',
		'zapin, joget, tarian singa, tarian naga, bharatanatyam, sumazau, ngajat, inang, kuda kepang, poco-poco, tarian lilin, breakdance, moonwalk',
	),
	hobi: other(
		'Sesuatu yang dibuat pada masa lapang: memancing, mengumpul setem, main game.',
		'memancing, mengumpul setem, main game, melukis, mengait, berkebun, memasak, main papan selaju, karaoke, main wau, menonton drama Korea, main gasing, berbasikal, membaca komik, menyanyi di bilik air, mendaki bukit',
	),
};

/** Classifiers of nouns that aren't wand words. Compounds come before their first word so "anak kucing" isn't counted as a person. */
const MORE_NOUNS =
	'anak:orang, orang:orang, budak:orang, kawan:orang, lelaki:orang, perempuan:orang, bayi:orang, raja:orang, permaisuri:orang, puteri:orang, putera:orang, tetamu:orang, ' +
	'jiran:orang, murid:orang, pelajar:orang, guru:orang, lanun:orang, askar:orang, pahlawan:orang, pengantin:orang, mak:orang, pak:orang, ' +
	'anak ayam:ekor, anak itik:ekor, anak lembu:ekor, anak gajah:ekor, anak harimau:ekor, anak kambing:ekor, anak ikan:ekor, ' +
	'ayam:ekor, itik:ekor, burung:ekor, ikan:ekor, ular:ekor, tikus:ekor, cicak:ekor, biawak:ekor, cacing:ekor, biri-biri:ekor, ketam:ekor, udang:ekor, sotong:ekor, siput:ekor, ' +
	'pokok:batang, sungai:batang, jalan:batang, lilin:batang, bunga:kuntum, surat:pucuk, kad:keping, gambar:keping, foto:keping, roti:keping, kuih:biji, ' +
	'nasi:pinggan, teh:cawan, air:gelas, jus:gelas, kek lapis:keping, pinggan:biji, mangkuk:biji, cawan:biji, kotak:buah, botol:biji, beg:buah, rumah:buah, kedai:buah, kapal:buah';

/** The classifier of every noun the game knows one for, by lowercase word. */
export const CLASSIFIER: Record<string, string> = {};
export const bare = (entry: string) => entry.split(':')[0];
for (const entry of [...Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : [])), ...MORE_NOUNS.split(/,\s*/)]) {
	const [word, classifier] = entry.split(':');
	if (word && classifier && !CLASSIFIER[word.toLowerCase()]) CLASSIFIER[word.toLowerCase()] = classifier;
}
