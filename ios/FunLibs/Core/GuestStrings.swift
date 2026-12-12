import Foundation

/// What the Create, AI and Profile tabs let you do once you have an account, shown to guests.
///
/// Native-only for now: the Expo app has no such lists, and `FunLibsCore.js` is generated from its
/// `src/i18n`, so these can't live there yet. Move them into the Expo app's `en.ts` (and the other 23
/// languages) when it gets the same screens, then switch to the generated `str` groups.
nonisolated struct GuestStrings: Sendable {
	let createTitle: String
	let create: [String]
	let aiTitle: String
	/// The last line has a `%d` for the free stories a month.
	let ai: [String]
	let profile: [String]

	static func forLanguage(_ code: String) -> GuestStrings {
		all[code] ?? all["en"]!
	}

	func aiLines(freeLimit: Int) -> [String] {
		ai.map { $0.replacingOccurrences(of: "%d", with: String(freeLimit)) }
	}

	private static let all: [String: GuestStrings] = [
		"en": .init(
			createTitle: "Write your own stories",
			create: ["Write a story with blanks for others to fill in", "Publish it in Community for everyone to play", "Drafts save as you type, so you can finish later"],
			aiTitle: "Make a story with AI",
			ai: ["Describe a birthday, a class trip or an inside joke", "AI writes a Fun Libs story about it in seconds", "%d free AI stories every month"],
			profile: ["See how often your stories are played and liked", "Find the stories you liked in one place", "Pick your own username and avatar"]
		),
		"nb": .init(
			createTitle: "Skriv dine egne historier",
			create: ["Skriv en historie med tomrom som andre fyller inn", "Publiser den i Fellesskap så alle kan spille den", "Utkast lagres mens du skriver, så du kan fullføre senere"],
			aiTitle: "Lag en historie med KI",
			ai: ["Beskriv en bursdag, en klassetur eller en intern spøk", "KI skriver en Fun Libs-historie om det på sekunder", "%d gratis KI-historier hver måned"],
			profile: ["Se hvor ofte historiene dine blir spilt og likt", "Finn historiene du har likt på ett sted", "Velg ditt eget brukernavn og avatar"]
		),
		"es": .init(
			createTitle: "Escribe tus propias historias",
			create: ["Escribe una historia con huecos para que otros los rellenen", "Publícala en Comunidad para que todos la jueguen", "Los borradores se guardan mientras escribes, para terminar luego"],
			aiTitle: "Crea una historia con IA",
			ai: ["Describe un cumpleaños, una excursión o una broma interna", "La IA escribe una historia de Fun Libs sobre ello en segundos", "%d historias con IA gratis cada mes"],
			profile: ["Mira cuántas veces se juegan y gustan tus historias", "Encuentra en un solo lugar las historias que te gustaron", "Elige tu nombre de usuario y tu avatar"]
		),
		"de": .init(
			createTitle: "Schreib deine eigenen Geschichten",
			create: ["Schreib eine Geschichte mit Lücken, die andere ausfüllen", "Veröffentliche sie in der Community, damit alle sie spielen können", "Entwürfe werden beim Tippen gespeichert, also mach später weiter"],
			aiTitle: "Mach eine Geschichte mit KI",
			ai: ["Beschreib einen Geburtstag, einen Klassenausflug oder einen Insider-Witz", "Die KI schreibt in Sekunden eine Fun-Libs-Geschichte darüber", "%d kostenlose KI-Geschichten jeden Monat"],
			profile: ["Sieh, wie oft deine Geschichten gespielt und geliked werden", "Finde die Geschichten, die dir gefallen, an einem Ort", "Wähle deinen eigenen Benutzernamen und Avatar"]
		),
		"pt": .init(
			createTitle: "Escreva as suas próprias histórias",
			create: ["Escreva uma história com espaços para os outros preencherem", "Publique-a na Comunidade para todos jogarem", "Os rascunhos são guardados enquanto escreve, para terminar depois"],
			aiTitle: "Crie uma história com IA",
			ai: ["Descreva um aniversário, uma visita de estudo ou uma piada interna", "A IA escreve uma história Fun Libs sobre isso em segundos", "%d histórias com IA grátis todos os meses"],
			profile: ["Veja quantas vezes as suas histórias são jogadas e gostadas", "Encontre num só lugar as histórias de que gostou", "Escolha o seu nome de utilizador e avatar"]
		),
		"fr": .init(
			createTitle: "Écris tes propres histoires",
			create: ["Écris une histoire à trous que les autres remplissent", "Publie-la dans la Communauté pour que tout le monde y joue", "Les brouillons s’enregistrent pendant que tu écris, pour finir plus tard"],
			aiTitle: "Crée une histoire avec l’IA",
			ai: ["Décris un anniversaire, une sortie de classe ou une blague entre amis", "L’IA en fait une histoire Fun Libs en quelques secondes", "%d histoires IA gratuites chaque mois"],
			profile: ["Vois combien de fois tes histoires sont jouées et aimées", "Retrouve au même endroit les histoires que tu aimes", "Choisis ton nom d’utilisateur et ton avatar"]
		),
		"sv": .init(
			createTitle: "Skriv dina egna berättelser",
			create: ["Skriv en berättelse med luckor som andra fyller i", "Publicera den i Communityn så att alla kan spela den", "Utkast sparas medan du skriver, så du kan bli klar senare"],
			aiTitle: "Gör en berättelse med AI",
			ai: ["Beskriv ett kalas, en klassresa eller ett internskämt", "AI skriver en Fun Libs-berättelse om det på några sekunder", "%d gratis AI-berättelser varje månad"],
			profile: ["Se hur ofta dina berättelser spelas och gillas", "Hitta berättelserna du gillat på ett ställe", "Välj ditt eget användarnamn och din avatar"]
		),
		"da": .init(
			createTitle: "Skriv dine egne historier",
			create: ["Skriv en historie med huller, som andre udfylder", "Udgiv den i Fællesskabet, så alle kan spille den", "Kladder gemmes, mens du skriver, så du kan gøre den færdig senere"],
			aiTitle: "Lav en historie med AI",
			ai: ["Beskriv en fødselsdag, en klassetur eller en intern joke", "AI skriver en Fun Libs-historie om det på få sekunder", "%d gratis AI-historier hver måned"],
			profile: ["Se hvor tit dine historier bliver spillet og liket", "Find de historier, du har liket, ét sted", "Vælg dit eget brugernavn og din avatar"]
		),
		"it": .init(
			createTitle: "Scrivi le tue storie",
			create: ["Scrivi una storia con spazi vuoti che gli altri riempiono", "Pubblicala nella Community perché tutti possano giocarci", "Le bozze si salvano mentre scrivi, così puoi finire dopo"],
			aiTitle: "Crea una storia con l’IA",
			ai: ["Descrivi un compleanno, una gita scolastica o una battuta tra amici", "L’IA ne scrive una storia Fun Libs in pochi secondi", "%d storie IA gratis ogni mese"],
			profile: ["Guarda quante volte le tue storie vengono giocate e apprezzate", "Ritrova in un unico posto le storie che ti sono piaciute", "Scegli il tuo nome utente e il tuo avatar"]
		),
		"nl": .init(
			createTitle: "Schrijf je eigen verhalen",
			create: ["Schrijf een verhaal met gaten die anderen invullen", "Publiceer het in de Community zodat iedereen het kan spelen", "Concepten worden bewaard terwijl je typt, zodat je later verder kunt"],
			aiTitle: "Maak een verhaal met AI",
			ai: ["Beschrijf een verjaardag, een schoolreisje of een interne grap", "AI schrijft er in een paar seconden een Fun Libs-verhaal over", "%d gratis AI-verhalen per maand"],
			profile: ["Zie hoe vaak je verhalen gespeeld en geliket worden", "Vind de verhalen die je leuk vond op één plek", "Kies je eigen gebruikersnaam en avatar"]
		),
		"hi": .init(
			createTitle: "अपनी कहानियाँ लिखें",
			create: ["खाली जगहों वाली कहानी लिखें, जिन्हें दूसरे भरें", "इसे कम्युनिटी में पब्लिश करें ताकि सब खेल सकें", "लिखते समय ड्राफ़्ट सेव होता रहता है, बाद में पूरा करें"],
			aiTitle: "AI से कहानी बनाएँ",
			ai: ["किसी जन्मदिन, स्कूल ट्रिप या अंदरूनी मज़ाक के बारे में बताएँ", "AI कुछ ही सेकंड में उस पर Fun Libs कहानी लिखता है", "हर महीने %d मुफ़्त AI कहानियाँ"],
			profile: ["देखें आपकी कहानियाँ कितनी बार खेली और पसंद की गईं", "पसंद की गई कहानियाँ एक ही जगह पाएँ", "अपना यूज़रनेम और अवतार चुनें"]
		),
		"zh": .init(
			createTitle: "写你自己的故事",
			create: ["写一个带空格的故事，让别人来填", "发布到社区，让所有人都能玩", "边写边自动保存草稿，随时回来继续"],
			aiTitle: "用 AI 写故事",
			ai: ["描述一个生日、一次班级出游或一个圈内梗", "AI 几秒钟就能写出一个 Fun Libs 故事", "每月 %d 个免费 AI 故事"],
			profile: ["查看你的故事被玩和被点赞了多少次", "在一个地方找到你点赞过的故事", "选择你自己的用户名和头像"]
		),
		"ja": .init(
			createTitle: "自分だけのストーリーを書こう",
			create: ["空欄のあるストーリーを書いて、みんなに埋めてもらおう", "コミュニティに公開して、みんなに遊んでもらおう", "下書きは入力中に保存されるので、あとで続きを書けます"],
			aiTitle: "AIでストーリーを作ろう",
			ai: ["誕生日やクラス旅行、内輪ネタを説明するだけ", "AIが数秒でFun Libsのストーリーにします", "毎月%d本のAIストーリーが無料"],
			profile: ["ストーリーが遊ばれた回数やいいねの数がわかります", "いいねしたストーリーをまとめて見られます", "ユーザー名とアバターを自由に選べます"]
		),
		"id": .init(
			createTitle: "Tulis ceritamu sendiri",
			create: ["Tulis cerita dengan bagian kosong untuk diisi orang lain", "Terbitkan di Komunitas agar semua orang bisa memainkannya", "Draf tersimpan saat kamu mengetik, jadi bisa dilanjutkan nanti"],
			aiTitle: "Bikin cerita dengan AI",
			ai: ["Ceritakan ulang tahun, karyawisata kelas, atau lelucon internal", "AI menulis cerita Fun Libs tentang itu dalam hitungan detik", "%d cerita AI gratis setiap bulan"],
			profile: ["Lihat seberapa sering ceritamu dimainkan dan disukai", "Temukan cerita yang kamu sukai di satu tempat", "Pilih nama pengguna dan avatarmu sendiri"]
		),
		"ko": .init(
			createTitle: "나만의 이야기를 써 보세요",
			create: ["다른 사람이 채울 빈칸이 있는 이야기를 써요", "커뮤니티에 공개해서 모두가 플레이할 수 있어요", "쓰는 동안 임시 저장되니 나중에 이어서 써요"],
			aiTitle: "AI로 이야기 만들기",
			ai: ["생일, 수학여행, 우리끼리 농담을 설명해 보세요", "AI가 몇 초 만에 Fun Libs 이야기로 만들어 줘요", "매달 무료 AI 이야기 %d개"],
			profile: ["내 이야기가 얼마나 플레이되고 좋아요를 받았는지 봐요", "좋아요한 이야기를 한곳에서 찾아요", "사용자 이름과 아바타를 직접 골라요"]
		),
		"vi": .init(
			createTitle: "Viết truyện của riêng bạn",
			create: ["Viết truyện có chỗ trống để người khác điền vào", "Đăng lên Cộng đồng để ai cũng chơi được", "Bản nháp tự lưu khi bạn gõ, để viết tiếp sau"],
			aiTitle: "Tạo truyện bằng AI",
			ai: ["Mô tả một sinh nhật, chuyến đi của lớp hay một câu đùa nội bộ", "AI viết thành truyện Fun Libs chỉ trong vài giây", "%d truyện AI miễn phí mỗi tháng"],
			profile: ["Xem truyện của bạn được chơi và thích bao nhiêu lần", "Tìm lại truyện bạn đã thích ở một chỗ", "Tự chọn tên người dùng và ảnh đại diện"]
		),
		"tr": .init(
			createTitle: "Kendi hikâyelerini yaz",
			create: ["Başkalarının dolduracağı boşluklu bir hikâye yaz", "Herkes oynayabilsin diye Topluluk’ta yayımla", "Taslaklar sen yazarken kaydedilir, sonra bitirebilirsin"],
			aiTitle: "AI ile hikâye yap",
			ai: ["Bir doğum gününü, sınıf gezisini ya da bir iç şakayı anlat", "AI saniyeler içinde bunu bir Fun Libs hikâyesine çevirir", "Her ay %d ücretsiz AI hikâyesi"],
			profile: ["Hikâyelerinin ne kadar oynandığını ve beğenildiğini gör", "Beğendiğin hikâyeleri tek yerde bul", "Kendi kullanıcı adını ve avatarını seç"]
		),
		"bn": .init(
			createTitle: "নিজের গল্প লেখো",
			create: ["ফাঁকা জায়গাসহ গল্প লেখো, যা অন্যরা পূরণ করবে", "কমিউনিটিতে প্রকাশ করো, যাতে সবাই খেলতে পারে", "লেখার সময়ই খসড়া সেভ হয়, পরে শেষ করতে পারো"],
			aiTitle: "AI দিয়ে গল্প বানাও",
			ai: ["একটা জন্মদিন, ক্লাস ট্রিপ বা নিজেদের মজার কথা বলো", "AI কয়েক সেকেন্ডে তা নিয়ে Fun Libs গল্প লিখে দেয়", "প্রতি মাসে %dটি ফ্রি AI গল্প"],
			profile: ["দেখো তোমার গল্প কতবার খেলা ও লাইক করা হয়েছে", "লাইক করা গল্পগুলো এক জায়গায় পাও", "নিজের ইউজারনেম আর অবতার বেছে নাও"]
		),
		"ru": .init(
			createTitle: "Пиши свои истории",
			create: ["Напиши историю с пропусками, которые заполнят другие", "Опубликуй её в Сообществе, чтобы все могли играть", "Черновики сохраняются по ходу, можно закончить позже"],
			aiTitle: "Создай историю с ИИ",
			ai: ["Опиши день рождения, школьную поездку или шутку для своих", "ИИ за секунды напишет об этом историю Fun Libs", "Бесплатные истории с ИИ каждый месяц: %d"],
			profile: ["Смотри, сколько раз твои истории сыграли и лайкнули", "Все понравившиеся истории в одном месте", "Выбери своё имя пользователя и аватар"]
		),
		"pl": .init(
			createTitle: "Pisz własne historie",
			create: ["Napisz historię z lukami, które wypełnią inni", "Opublikuj ją w Społeczności, żeby każdy mógł zagrać", "Szkice zapisują się w trakcie pisania, więc dokończysz później"],
			aiTitle: "Stwórz historię z AI",
			ai: ["Opisz urodziny, wycieczkę klasową albo wasz wewnętrzny żart", "AI w kilka sekund napisze o tym historię Fun Libs", "Darmowe historie z AI co miesiąc: %d"],
			profile: ["Zobacz, ile razy twoje historie zagrano i polubiono", "Znajdź polubione historie w jednym miejscu", "Wybierz własną nazwę użytkownika i awatar"]
		),
		"uk": .init(
			createTitle: "Пиши власні історії",
			create: ["Напиши історію з пропусками, які заповнять інші", "Опублікуй її в Спільноті, щоб усі могли грати", "Чернетки зберігаються під час писання, тож можна закінчити пізніше"],
			aiTitle: "Створи історію з ШІ",
			ai: ["Опиши день народження, шкільну поїздку чи жарт для своїх", "ШІ за секунди напише про це історію Fun Libs", "Безкоштовні історії з ШІ щомісяця: %d"],
			profile: ["Дивись, скільки разів твої історії зіграли й вподобали", "Усі вподобані історії в одному місці", "Обери власне ім’я користувача й аватар"]
		),
		"th": .init(
			createTitle: "เขียนเรื่องของคุณเอง",
			create: ["เขียนเรื่องที่มีช่องว่างให้คนอื่นเติม", "เผยแพร่ในชุมชนให้ทุกคนเล่นได้", "ฉบับร่างบันทึกอัตโนมัติขณะพิมพ์ กลับมาเขียนต่อได้"],
			aiTitle: "สร้างเรื่องด้วย AI",
			ai: ["เล่าถึงวันเกิด ทริปกับเพื่อนร่วมชั้น หรือมุกในกลุ่ม", "AI จะเขียนเป็นเรื่อง Fun Libs ให้ในไม่กี่วินาที", "เรื่อง AI ฟรี %d เรื่องทุกเดือน"],
			profile: ["ดูว่าเรื่องของคุณถูกเล่นและถูกใจกี่ครั้ง", "เจอเรื่องที่คุณถูกใจได้ในที่เดียว", "เลือกชื่อผู้ใช้และอวาตาร์ของคุณเอง"]
		),
		"ta": .init(
			createTitle: "உங்கள் சொந்தக் கதைகளை எழுதுங்கள்",
			create: ["மற்றவர்கள் நிரப்ப இடைவெளிகளுடன் ஒரு கதையை எழுதுங்கள்", "எல்லோரும் விளையாட அதைச் சமூகத்தில் வெளியிடுங்கள்", "தட்டச்சு செய்யும்போதே வரைவு சேமிக்கப்படும், பிறகு முடிக்கலாம்"],
			aiTitle: "AI மூலம் கதை உருவாக்குங்கள்",
			ai: ["ஒரு பிறந்தநாள், பள்ளிச் சுற்றுலா அல்லது உங்களுக்குள்ளான நகைச்சுவையை விவரியுங்கள்", "AI சில நொடிகளில் அதைப் பற்றி ஒரு Fun Libs கதை எழுதும்", "ஒவ்வொரு மாதமும் %d இலவச AI கதைகள்"],
			profile: ["உங்கள் கதைகள் எத்தனை முறை விளையாடப்பட்டன, விரும்பப்பட்டன என்று பாருங்கள்", "நீங்கள் விரும்பிய கதைகளை ஒரே இடத்தில் காணுங்கள்", "உங்கள் பயனர்பெயரையும் அவதாரத்தையும் தேர்ந்தெடுங்கள்"]
		),
		"ms": .init(
			createTitle: "Tulis cerita anda sendiri",
			create: ["Tulis cerita dengan tempat kosong untuk diisi orang lain", "Terbitkan dalam Komuniti supaya semua orang boleh bermain", "Draf disimpan semasa anda menaip, jadi boleh habiskan kemudian"],
			aiTitle: "Cipta cerita dengan AI",
			ai: ["Terangkan hari jadi, lawatan kelas atau jenaka dalaman", "AI menulis cerita Fun Libs tentangnya dalam beberapa saat", "%d cerita AI percuma setiap bulan"],
			profile: ["Lihat berapa kerap cerita anda dimainkan dan disukai", "Cari cerita yang anda suka di satu tempat", "Pilih nama pengguna dan avatar anda sendiri"]
		),
	]
}
