// Turkish word types for blanks: a hint for each and wand words. Verbs are given as the infinitive ("dans etmek"); names and places are
// proper nouns, which take an apostrophe before an ending ("Ali'ye").

export type Kind = 'noun' | 'proper' | 'verb' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	kind: Kind;
	words: string[];
}

const make = (kind: Kind) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const noun = make('noun');
const proper = make('proper');
const verb = make('verb');
const other = make('other');

/** Keys are lowercase (Turkish rules), as written in a story's blanks. */
export const CATEGORIES: Record<string, Category> = {
	sıfat: other('Bir şeyi anlatan kelime: büyük, tuhaf, yapış yapış.', 'büyük, küçük, tuhaf, yapış yapış, tüylü, kokmuş, sevimli, korkunç, utangaç, tembel, tombul, sıska, parlak, sırılsıklam, kupkuru, buz gibi, sıcacık, eski, yepyeni, gizemli, sihirli, yumuşacık, sert, gürültülü, aç, yorgun, yuvarlak, yassı, dağınık, şık, sıkıcı, havalı, şapşal, kocaman, minicik'),
	renk: other('Bir renk: kırmızı, yeşil, mor.', 'kırmızı, mavi, yeşil, sarı, pembe, mor, turuncu, siyah, beyaz, kahverengi, gri, altın sarısı'),
	duygu: other('Birinin nasıl hissettiği: mutlu, üzgün, şaşkın.', 'mutlu, üzgün, kızgın, korkmuş, şaşkın, gururlu, kıskanç, utanmış, gergin, heyecanlı, hayal kırıklığına uğramış, yalnız'),

	isim: noun('Görülebilen ya da tutulabilen bir şey: çorap, şemsiye, yumurta.', 'çorap, şemsiye, diş fırçası, peynir, bisiklet, lamba, balon, yastık, bardak, çatal, şapka, sandalye, anahtar, kaşık, atkı, çaydanlık, telefon, ayna, yumurta, harita, ayakkabı, çalar saat, süpürge, tava, sırt çantası, top, simit, sucuk, kitap, terlik'),
	hayvan: noun('Bir hayvan: fil, zürafa, kirpi.', 'fil, zürafa, panda, maymun, kaplan, aslan, inek, at, kedi, köpek, koyun, kurt, kutup ayısı, penguen, timsah, tilki, sincap, kurbağa, su aygırı, balina, deve, kanguru, yunus, ahtapot, kaplumbağa, kirpi, tavşan, keçi, eşek, ayı'),
	'evcil hayvan': noun('Evde beslenen bir hayvan: hamster, japon balığı, muhabbet kuşu.', 'hamster, japon balığı, muhabbet kuşu, tavşan, kedi, köpek, kaplumbağa, kanarya, iguana'),
	kuş: noun('Bir kuş: papağan, baykuş, leylek.', 'papağan, baykuş, tavus kuşu, karga, serçe, güvercin, kartal, devekuşu, flamingo, ördek, kuğu, horoz, leylek, martı'),
	balık: noun('Bir balık: köpekbalığı, hamsi, palamut.', 'köpekbalığı, hamsi, palamut, somon, yılan balığı, palyaço balığı, levrek, çipura, lüfer, sazan'),
	böcek: noun('Küçük bir böcek: sivrisinek, karınca, kelebek.', 'sivrisinek, sinek, karınca, arı, kelebek, örümcek, uğur böceği, çekirge, hamam böceği, ateş böceği, ağustos böceği, tırtıl'),
	'hayali yaratık': noun('Masallardan ya da hayalden bir yaratık: ejderha, peri, dev.', 'ejderha, peri, tek boynuzlu at, hayalet, vampir, zombi, deniz kızı, kurt adam, cin, dev, cadı, uzaylı, Anka kuşu, robot'),
	yemek: noun('Yenecek bir şey: lahmacun, mantı, kebap.', 'lahmacun, mantı, kebap, döner, pide, köfte, menemen, karnıyarık, sarma, mercimek çorbası, pilav, börek, kumpir, midye dolma, pizza, hamburger, simit, kokoreç, gözleme, tost'),
	tatlı: noun('Tatlı bir şey: baklava, sütlaç, lokum.', 'baklava, sütlaç, lokum, künefe, dondurma, kazandibi, revani, aşure, pasta, çikolata, pamuk şeker, helva'),
	içecek: noun('İçilecek bir şey: ayran, çay, şalgam.', 'ayran, çay, şalgam, Türk kahvesi, süt, portakal suyu, limonata, boza, salep, gazoz, su, şerbet'),
	meyve: noun('Bir meyve: elma, karpuz, incir.', 'elma, muz, karpuz, portakal, armut, üzüm, çilek, kiraz, şeftali, kavun, limon, kivi, ananas, incir, nar'),
	sebze: noun('Bir sebze: havuç, patlıcan, ıspanak.', 'havuç, patlıcan, ıspanak, patates, lahana, brokoli, salatalık, domates, soğan, kabak, biber, mısır, pırasa, bezelye'),
	meslek: noun('Bir iş: doktor, öğretmen, astronot.', 'doktor, öğretmen, itfaiyeci, polis, çiftçi, aşçı, astronot, berber, pilot, şoför, kurye, yazılımcı, sihirbaz, palyaço, dedektif, veteriner, garson, simitçi'),
	giysi: noun('Giyilen bir şey: kazak, şapka, kravat.', 'kazak, pantolon, çorap, şapka, atkı, mont, etek, eldiven, çizme, mayo, kravat, pijama, yağmurluk, terlik, takım elbise, eşofman'),
	'vücut parçası': noun('Vücudun bir parçası: burun, dirsek, diz.', 'burun, dirsek, ayak parmağı, diz, kulak, çene, göbek, karın, dil, parmak, kafa, kaş, popo, koltuk altı, el, ayak'),
	çalgı: noun('Bir müzik aleti: gitar, bağlama, davul.', 'gitar, keman, davul, piyano, flüt, bağlama, ney, darbuka, mızıka, saksafon, trompet, zurna, kanun, ud'),
	malzeme: noun('Bir şeyin yapıldığı şey: tahta, plastik, altın.', 'tahta, plastik, altın, cam, yün, karton, taş, lastik, çikolata, kâğıt, jöle, demir, deri, hamur'),
	hava: noun('Havanın durumu: yağmur, sis, fırtına.', 'yağmur, kar, güneş, sis, dolu, fırtına, gök gürültüsü, rüzgâr, çisenti, gökkuşağı, kasırga, lodos'),
	taşıt: noun('Binilen bir şey: dolmuş, traktör, denizaltı.', 'araba, otobüs, traktör, bisiklet, tekne, uçak, tren, helikopter, denizaltı, roket, dolmuş, vapur, minibüs, tramvay, at arabası'),
	mobilya: noun('Bir mobilya: kanepe, dolap, sallanan sandalye.', 'kanepe, sandalye, masa, yatak, dolap, kitaplık, sallanan sandalye, çalışma masası, divan, sehpa'),
	oyuncak: noun('Oynanacak bir şey: oyuncak ayı, topaç, uçurtma.', 'oyuncak ayı, top, bebek, uçurtma, yoyo, yapboz, oyuncak araba, iskambil, robot, topaç, misket, Rubik küpü'),
	alet: noun('Bir alet: çekiç, testere, tornavida.', 'çekiç, testere, tornavida, matkap, pense, balta, metre, kürek, İngiliz anahtarı, kazma'),
	oda: noun('Evde bir yer: mutfak, balkon, çatı katı.', 'mutfak, banyo, salon, yatak odası, bodrum, çatı katı, koridor, garaj, balkon, kiler, antre'),
	bina: noun('Bir bina: kale, deniz feneri, cami.', 'okul, cami, kale, saray, deniz feneri, hastane, gökdelen, kule, müze, stadyum, istasyon, hamam, kervansaray'),
	yer: noun('Bir yer: kütüphane, plaj, hayvanat bahçesi.', 'kütüphane, market, park, plaj, alışveriş merkezi, ay, orman, sinema, yüzme havuzu, hayvanat bahçesi, havalimanı, fırın, lunapark, pazar, çay bahçesi'),
	spor: noun('Bir spor ya da oyun: futbol, voleybol, tavla.', 'futbol, basketbol, voleybol, tenis, tavla, satranç, yağlı güreş, yüzme, ip atlama, okey, masa tenisi, bisiklet yarışı'),
	hastalık: noun('İnsanı hasta eden bir şey: hıçkırık, nezle, ateş.', 'hıçkırık, nezle, grip, öksürük, ateş, mide bulantısı, alerji, baş ağrısı, diş ağrısı, kas ağrısı'),
	akraba: noun('Aileden biri: amca, teyze, babaanne.', 'anne, baba, amca, dayı, teyze, hala, babaanne, anneanne, dede, kuzen, abla, ağabey, kardeş, yenge, enişte'),

	fiil: verb('Yapılan bir şey (-mek, -mak): dans etmek, şarkı söylemek, horlamak.', 'yemek, zıplamak, dans etmek, şarkı söylemek, koşmak, uyumak, yüzmek, tırmanmak, bağırmak, fısıldamak, hapşırmak, tekmelemek, fırlatmak, horlamak, ağlamak, gülmek, uçmak, bisiklete binmek, emeklemek, geğirmek, esnemek, havlamak, mırıldanmak, el sallamak, kaymak, ıslık çalmak, alkışlamak, sarılmak, gıdıklamak, göbek atmak'),
	zarf: other('Bir şeyin nasıl yapıldığı: yavaş yavaş, gizlice, aniden.', 'yavaş yavaş, gizlice, aniden, var gücüyle, titreyerek, usulca, neşeyle, gururla, telaşla, zarafetle, sakar sakar, geri geri, paldır küldür, sinsice'),

	ad: proper('Bir isim: Ali, Ayşe, Pamuk.', 'Ali, Ayşe, Mehmet, Zeynep, Mustafa, Elif, Emre, Fatma, Can, Deniz, Pamuk, Boncuk'),
	'erkek adı': proper('Bir oğlan ya da erkek adı: Ali, Mehmet, Emre.', 'Ali, Mehmet, Mustafa, Emre, Can, Burak, Murat, Kemal, Hasan, Kerem, Yusuf, Ahmet'),
	'kız adı': proper('Bir kız ya da kadın adı: Ayşe, Zeynep, Elif.', 'Ayşe, Zeynep, Elif, Fatma, Selin, Ece, Merve, Hülya, Emine, Defne, Nur, Gül'),
	soyadı: proper('Bir soyadı: Yılmaz, Kaya, Demir.', 'Yılmaz, Kaya, Demir, Şahin, Çelik, Yıldız, Yıldırım, Öztürk, Aydın, Özdemir, Arslan, Doğan'),
	şehir: proper('Bir şehir: İstanbul, İzmir, Trabzon.', 'İstanbul, Ankara, İzmir, Bursa, Antalya, Trabzon, Gaziantep, Konya, Eskişehir, Adana, Rize, Paris, Tokyo'),
	ülke: proper('Bir ülke: Türkiye, Brezilya, Mısır.', 'Türkiye, Azerbaycan, Japonya, Brezilya, Mısır, İtalya, Fransa, Amerika, Avustralya, Kanada, Meksika, Hollanda'),
	sayı: other('Bir sayı: 7, 42, bir milyon.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, bir milyon'),
	ses: other('Bir ses: güm, miyav, şapır şupur.', 'güm, miyav, hav hav, şıp, gürül gürül, çatır çatır, vak vak, cik cik, vın, möö, şapır şupur, hapşu'),
	ünlem: other('Bağırılan bir söz: Eyvah!, Vay be!, Aman Allahım!', 'Eyvah!, Vay be!, Aman Allahım!, Of!, Yaşasın!, Hoppala!, Oha!, Maşallah!, Yok artık!, İmdat!, Süper!, Ay!'),
	'komik kelime': other('Komik bir kelime, uydurma da olur: hödö, zıbızık.', 'hödö, zıbızık, cırtlak, fıstıkçı şahap, şıpsevdi, zırzop, pıtırcık, gıdıgıdı'),
	süperkahraman: proper('Süper güçleri olan bir kahraman: Süpermen, Örümcek Adam, Tarkan.', 'Süpermen, Batman, Örümcek Adam, Wonder Woman, Hulk, Demir Adam, Kaptan Amerika, Tarkan, Karaoğlan, Keloğlan'),
	'tarihi kişi': proper('Tarihten biri: Fatih Sultan Mehmet, Mimar Sinan, Napolyon.', 'Fatih Sultan Mehmet, Kanuni, Mimar Sinan, Nasreddin Hoca, Piri Reis, Evliya Çelebi, Hezarfen Ahmed Çelebi, Napolyon, Kleopatra, Einstein, Leonardo da Vinci'),
	ünlü: proper('Ünlü biri: Tarkan, Kemal Sunal, Arda Güler.', 'Tarkan, Kemal Sunal, Barış Manço, Sezen Aksu, Cem Yılmaz, Arda Güler, Hidayet Türkoğlu, Zeki Müren, Taylor Swift'),
	süre: other('Ne kadar süre: üç saat, yarım saniye, yüz yıl.', 'üç saat, iki hafta, bir yıl, beş dakika, bin yıl, yarım saniye, yüz yıl, iki gün, bütün gece'),
	gün: other('Haftanın bir günü: pazartesi, cuma.', 'pazartesi, salı, çarşamba, perşembe, cuma, cumartesi, pazar'),
	ay: other('Bir ay: ocak, temmuz.', 'ocak, şubat, mart, nisan, mayıs, haziran, temmuz, ağustos, eylül, ekim, kasım, aralık'),
	gezegen: other('Bir gezegen: Mars, Jüpiter, Plüton.', 'Merkür, Venüs, Dünya, Mars, Jüpiter, Satürn, Uranüs, Neptün, Plüton'),
	film: other('Bir film: Hababam Sınıfı, Titanik, Karlar Ülkesi.', 'Hababam Sınıfı, Arabalar, Titanik, Karlar Ülkesi, Harry Potter, Yıldız Savaşları, Aslan Kral, Recep İvedik, G.O.R.A., Babam ve Oğlum'),
	şarkı: other('Bir şarkı: “İyi ki doğdun”, “Şımarık”.', '“İyi ki doğdun”, “Şımarık”, “Daha dün annemizin”, “Arkadaşım eşek”, “Kuzu kuzu”, “Ankara’nın taşına bak”, “Bir kedi gördüm”'),
	'tv programı': other('Bir TV programı: haberler, Kim Milyoner Olmak İster?, Pepee.', 'haberler, Kim Milyoner Olmak İster?, Pepee, Kukuli, MasterChef, Kurtlar Vadisi, hava durumu, Survivor'),
	marka: other('Bir marka ya da şirket: Ülker, Arçelik, Koton.', 'Ülker, Arçelik, Koton, Beko, Eti, Türk Hava Yolları, Turkcell, Simit Sarayı, Apple, Lego'),
	ders: other('Okuldaki bir ders: matematik, Türkçe, beden eğitimi.', 'matematik, Türkçe, İngilizce, beden eğitimi, müzik, resim, tarih, coğrafya, fen bilimleri, din kültürü'),
	harf: other('Bir harf: Ğ, Ş, Ç.', 'A, Ç, Ğ, I, İ, Ö, Ş, Ü'),
	kelime: other('Herhangi bir kelime.', 'muz, aniden, çorap, kocaman, güm, hapşırık, simit, evet'),
	dans: other('Bir dans: halay, horon, zeybek.', 'halay, horon, zeybek, göbek dansı, vals, tango, breakdance, robot dansı, ay yürüyüşü, çiftetelli'),
	hobi: other('Boş zamanda yapılan bir şey: balık tutmak, pul biriktirmek, oyun oynamak.', 'balık tutmak, pul biriktirmek, oyun oynamak, resim yapmak, örgü örmek, bahçe işleri, yemek yapmak, kaykay, karaoke, uçurtma uçurmak, dizi izlemek'),
};
