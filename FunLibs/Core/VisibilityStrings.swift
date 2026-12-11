import Foundation

/// Who can see a story: "Everyone" (Community) or "Only me", in the share sheet and on your own stories.
///
/// Native-only for now, like `GuestStrings`: the Expo app has no private stories. Move these into its
/// `src/i18n` (`en.ts` and the other 23) when Android gets them, then switch to the generated `str` groups.
nonisolated struct VisibilityStrings: Sendable {
	/// Heading of the choice in the share sheet.
	let whoCanSee: String
	let everyone: String
	let onlyMe: String
	/// Under the choice when "Only me" is picked.
	let onlyMeSub: String
	/// The sheet's main button for "Only me".
	let savePrivately: String
	/// The alert after saving privately, and its message.
	let savedPrivately: String
	let savedPrivatelySub: String
	/// The label on your own story: "Private" or "Public".
	let privateLabel: String
	let publicLabel: String
	/// Changing it from the profile: the confirmation's title and message.
	let makePrivate: String
	let makePrivateBody: String
	let makePublic: String
	let makePublicBody: String
	/// When the server doesn't support private stories yet.
	let notReady: String

	static func forLanguage(_ code: String) -> VisibilityStrings {
		all[code] ?? all["en"]!
	}

	private static let all: [String: VisibilityStrings] = [
		"en": .init(
			whoCanSee: "Who can see it?", everyone: "Everyone", onlyMe: "Only me",
			onlyMeSub: "Only you can see and play it, from your profile. You can share it with everyone later.",
			savePrivately: "Save privately", savedPrivately: "Saved privately", savedPrivatelySub: "Find it under your stories on your profile.",
			privateLabel: "Private", publicLabel: "Public",
			makePrivate: "Make private", makePrivateBody: "It leaves Community and your public profile. Only you can see and play it.",
			makePublic: "Share with everyone", makePublicBody: "It shows up in Community and on your profile for everyone.",
			notReady: "Private stories aren't available yet. Try again after the next update."
		),
		"nb": .init(
			whoCanSee: "Hvem kan se den?", everyone: "Alle", onlyMe: "Bare meg",
			onlyMeSub: "Bare du kan se og spille den, fra profilen din. Du kan dele den med alle senere.",
			savePrivately: "Lagre privat", savedPrivately: "Lagret privat", savedPrivatelySub: "Du finner den under historiene dine på profilen.",
			privateLabel: "Privat", publicLabel: "Offentlig",
			makePrivate: "Gjør privat", makePrivateBody: "Den forsvinner fra Fellesskap og den offentlige profilen din. Bare du kan se og spille den.",
			makePublic: "Del med alle", makePublicBody: "Den vises i Fellesskap og på profilen din for alle.",
			notReady: "Private historier er ikke tilgjengelige ennå. Prøv igjen etter neste oppdatering."
		),
		"es": .init(
			whoCanSee: "¿Quién puede verla?", everyone: "Todos", onlyMe: "Solo yo",
			onlyMeSub: "Solo tú puedes verla y jugarla, desde tu perfil. Puedes compartirla con todos más tarde.",
			savePrivately: "Guardar en privado", savedPrivately: "Guardada en privado", savedPrivatelySub: "La encontrarás en tus historias, en tu perfil.",
			privateLabel: "Privada", publicLabel: "Pública",
			makePrivate: "Hacer privada", makePrivateBody: "Sale de Comunidad y de tu perfil público. Solo tú puedes verla y jugarla.",
			makePublic: "Compartir con todos", makePublicBody: "Aparece en Comunidad y en tu perfil para todos.",
			notReady: "Las historias privadas aún no están disponibles. Inténtalo de nuevo tras la próxima actualización."
		),
		"de": .init(
			whoCanSee: "Wer kann sie sehen?", everyone: "Alle", onlyMe: "Nur ich",
			onlyMeSub: "Nur du kannst sie sehen und spielen, über dein Profil. Du kannst sie später mit allen teilen.",
			savePrivately: "Privat speichern", savedPrivately: "Privat gespeichert", savedPrivatelySub: "Du findest sie bei deinen Geschichten in deinem Profil.",
			privateLabel: "Privat", publicLabel: "Öffentlich",
			makePrivate: "Privat machen", makePrivateBody: "Sie verschwindet aus der Community und deinem öffentlichen Profil. Nur du kannst sie sehen und spielen.",
			makePublic: "Mit allen teilen", makePublicBody: "Sie erscheint für alle in der Community und in deinem Profil.",
			notReady: "Private Geschichten gibt es noch nicht. Versuch es nach dem nächsten Update noch einmal."
		),
		"pt": .init(
			whoCanSee: "Quem a pode ver?", everyone: "Todos", onlyMe: "Só eu",
			onlyMeSub: "Só você a pode ver e jogar, a partir do seu perfil. Pode partilhá-la com todos mais tarde.",
			savePrivately: "Guardar em privado", savedPrivately: "Guardada em privado", savedPrivatelySub: "Encontra-a nas suas histórias, no seu perfil.",
			privateLabel: "Privada", publicLabel: "Pública",
			makePrivate: "Tornar privada", makePrivateBody: "Sai da Comunidade e do seu perfil público. Só você a pode ver e jogar.",
			makePublic: "Partilhar com todos", makePublicBody: "Aparece na Comunidade e no seu perfil para todos.",
			notReady: "As histórias privadas ainda não estão disponíveis. Tente de novo após a próxima atualização."
		),
		"fr": .init(
			whoCanSee: "Qui peut la voir ?", everyone: "Tout le monde", onlyMe: "Moi seulement",
			onlyMeSub: "Vous seul pouvez la voir et y jouer, depuis votre profil. Vous pourrez la partager avec tout le monde plus tard.",
			savePrivately: "Enregistrer en privé", savedPrivately: "Enregistrée en privé", savedPrivatelySub: "Retrouvez-la parmi vos histoires, sur votre profil.",
			privateLabel: "Privée", publicLabel: "Publique",
			makePrivate: "Rendre privée", makePrivateBody: "Elle quitte la Communauté et votre profil public. Vous seul pouvez la voir et y jouer.",
			makePublic: "Partager avec tout le monde", makePublicBody: "Elle apparaît dans la Communauté et sur votre profil pour tout le monde.",
			notReady: "Les histoires privées ne sont pas encore disponibles. Réessayez après la prochaine mise à jour."
		),
		"sv": .init(
			whoCanSee: "Vem kan se den?", everyone: "Alla", onlyMe: "Bara jag",
			onlyMeSub: "Bara du kan se och spela den, från din profil. Du kan dela den med alla senare.",
			savePrivately: "Spara privat", savedPrivately: "Sparad privat", savedPrivatelySub: "Du hittar den bland dina berättelser på profilen.",
			privateLabel: "Privat", publicLabel: "Offentlig",
			makePrivate: "Gör privat", makePrivateBody: "Den försvinner från Gemenskap och din offentliga profil. Bara du kan se och spela den.",
			makePublic: "Dela med alla", makePublicBody: "Den visas i Gemenskap och på din profil för alla.",
			notReady: "Privata berättelser finns inte än. Försök igen efter nästa uppdatering."
		),
		"da": .init(
			whoCanSee: "Hvem kan se den?", everyone: "Alle", onlyMe: "Kun mig",
			onlyMeSub: "Kun du kan se og spille den, fra din profil. Du kan dele den med alle senere.",
			savePrivately: "Gem privat", savedPrivately: "Gemt privat", savedPrivatelySub: "Du finder den under dine historier på din profil.",
			privateLabel: "Privat", publicLabel: "Offentlig",
			makePrivate: "Gør privat", makePrivateBody: "Den forsvinder fra Fællesskab og din offentlige profil. Kun du kan se og spille den.",
			makePublic: "Del med alle", makePublicBody: "Den vises i Fællesskab og på din profil for alle.",
			notReady: "Private historier er ikke tilgængelige endnu. Prøv igen efter næste opdatering."
		),
		"it": .init(
			whoCanSee: "Chi può vederla?", everyone: "Tutti", onlyMe: "Solo io",
			onlyMeSub: "Solo tu puoi vederla e giocarla, dal tuo profilo. Potrai condividerla con tutti più tardi.",
			savePrivately: "Salva in privato", savedPrivately: "Salvata in privato", savedPrivatelySub: "La trovi tra le tue storie, nel tuo profilo.",
			privateLabel: "Privata", publicLabel: "Pubblica",
			makePrivate: "Rendi privata", makePrivateBody: "Esce dalla Community e dal tuo profilo pubblico. Solo tu puoi vederla e giocarla.",
			makePublic: "Condividi con tutti", makePublicBody: "Compare nella Community e sul tuo profilo per tutti.",
			notReady: "Le storie private non sono ancora disponibili. Riprova dopo il prossimo aggiornamento."
		),
		"nl": .init(
			whoCanSee: "Wie kan het zien?", everyone: "Iedereen", onlyMe: "Alleen ik",
			onlyMeSub: "Alleen jij kunt het zien en spelen, via je profiel. Je kunt het later met iedereen delen.",
			savePrivately: "Privé opslaan", savedPrivately: "Privé opgeslagen", savedPrivatelySub: "Je vindt het bij je verhalen op je profiel.",
			privateLabel: "Privé", publicLabel: "Openbaar",
			makePrivate: "Privé maken", makePrivateBody: "Het verdwijnt uit Community en je openbare profiel. Alleen jij kunt het zien en spelen.",
			makePublic: "Met iedereen delen", makePublicBody: "Het verschijnt voor iedereen in Community en op je profiel.",
			notReady: "Privéverhalen zijn nog niet beschikbaar. Probeer het opnieuw na de volgende update."
		),
		"hi": .init(
			whoCanSee: "इसे कौन देख सकता है?", everyone: "सभी", onlyMe: "सिर्फ़ मैं",
			onlyMeSub: "सिर्फ़ आप इसे अपनी प्रोफ़ाइल से देख और खेल सकते हैं। आप इसे बाद में सबके साथ साझा कर सकते हैं।",
			savePrivately: "निजी रूप से सहेजें", savedPrivately: "निजी रूप से सहेजा गया", savedPrivatelySub: "यह आपकी प्रोफ़ाइल पर आपकी कहानियों में मिलेगी।",
			privateLabel: "निजी", publicLabel: "सार्वजनिक",
			makePrivate: "निजी बनाएँ", makePrivateBody: "यह कम्युनिटी और आपकी सार्वजनिक प्रोफ़ाइल से हट जाएगी। सिर्फ़ आप इसे देख और खेल सकते हैं।",
			makePublic: "सबके साथ साझा करें", makePublicBody: "यह कम्युनिटी में और आपकी प्रोफ़ाइल पर सबको दिखेगी।",
			notReady: "निजी कहानियाँ अभी उपलब्ध नहीं हैं। अगले अपडेट के बाद फिर कोशिश करें।"
		),
		"zh": .init(
			whoCanSee: "谁可以看到？", everyone: "所有人", onlyMe: "仅自己",
			onlyMeSub: "只有你能在个人主页上查看和玩这个故事。你之后可以再分享给所有人。",
			savePrivately: "私密保存", savedPrivately: "已私密保存", savedPrivatelySub: "可以在个人主页的故事中找到它。",
			privateLabel: "私密", publicLabel: "公开",
			makePrivate: "设为私密", makePrivateBody: "它会从社区和你的公开主页中移除。只有你能查看和玩。",
			makePublic: "分享给所有人", makePublicBody: "所有人都能在社区和你的主页上看到它。",
			notReady: "私密故事暂不可用。请在下次更新后再试。"
		),
		"ja": .init(
			whoCanSee: "公開範囲", everyone: "全員", onlyMe: "自分のみ",
			onlyMeSub: "プロフィールから自分だけが見たり遊んだりできます。あとで全員に共有することもできます。",
			savePrivately: "非公開で保存", savedPrivately: "非公開で保存しました", savedPrivatelySub: "プロフィールの自分のストーリーにあります。",
			privateLabel: "非公開", publicLabel: "公開",
			makePrivate: "非公開にする", makePrivateBody: "コミュニティと公開プロフィールから外れます。自分だけが見たり遊んだりできます。",
			makePublic: "全員に共有", makePublicBody: "コミュニティとプロフィールで全員に表示されます。",
			notReady: "非公開ストーリーはまだ使えません。次のアップデート後にもう一度お試しください。"
		),
		"id": .init(
			whoCanSee: "Siapa yang bisa melihatnya?", everyone: "Semua orang", onlyMe: "Hanya saya",
			onlyMeSub: "Hanya kamu yang bisa melihat dan memainkannya, dari profilmu. Kamu bisa membagikannya ke semua orang nanti.",
			savePrivately: "Simpan secara pribadi", savedPrivately: "Disimpan secara pribadi", savedPrivatelySub: "Temukan di cerita-ceritamu di profil.",
			privateLabel: "Pribadi", publicLabel: "Publik",
			makePrivate: "Jadikan pribadi", makePrivateBody: "Cerita ini keluar dari Komunitas dan profil publikmu. Hanya kamu yang bisa melihat dan memainkannya.",
			makePublic: "Bagikan ke semua orang", makePublicBody: "Cerita ini muncul di Komunitas dan di profilmu untuk semua orang.",
			notReady: "Cerita pribadi belum tersedia. Coba lagi setelah pembaruan berikutnya."
		),
		"ko": .init(
			whoCanSee: "누가 볼 수 있나요?", everyone: "모두", onlyMe: "나만",
			onlyMeSub: "프로필에서 나만 보고 플레이할 수 있어요. 나중에 모두에게 공유할 수 있어요.",
			savePrivately: "비공개로 저장", savedPrivately: "비공개로 저장됨", savedPrivatelySub: "프로필의 내 이야기에서 찾을 수 있어요.",
			privateLabel: "비공개", publicLabel: "공개",
			makePrivate: "비공개로 전환", makePrivateBody: "커뮤니티와 공개 프로필에서 사라져요. 나만 보고 플레이할 수 있어요.",
			makePublic: "모두에게 공유", makePublicBody: "커뮤니티와 내 프로필에서 모두에게 보여요.",
			notReady: "비공개 이야기는 아직 사용할 수 없어요. 다음 업데이트 후 다시 시도해 주세요."
		),
		"vi": .init(
			whoCanSee: "Ai có thể xem?", everyone: "Mọi người", onlyMe: "Chỉ mình tôi",
			onlyMeSub: "Chỉ bạn có thể xem và chơi nó, từ hồ sơ của bạn. Bạn có thể chia sẻ với mọi người sau.",
			savePrivately: "Lưu riêng tư", savedPrivately: "Đã lưu riêng tư", savedPrivatelySub: "Bạn sẽ thấy nó trong các câu chuyện trên hồ sơ của mình.",
			privateLabel: "Riêng tư", publicLabel: "Công khai",
			makePrivate: "Đặt riêng tư", makePrivateBody: "Nó sẽ rời khỏi Cộng đồng và hồ sơ công khai của bạn. Chỉ bạn có thể xem và chơi.",
			makePublic: "Chia sẻ với mọi người", makePublicBody: "Nó sẽ hiện trong Cộng đồng và trên hồ sơ của bạn cho mọi người.",
			notReady: "Truyện riêng tư chưa khả dụng. Hãy thử lại sau bản cập nhật tới."
		),
		"tr": .init(
			whoCanSee: "Kimler görebilir?", everyone: "Herkes", onlyMe: "Yalnızca ben",
			onlyMeSub: "Yalnızca sen profilinden görebilir ve oynayabilirsin. Daha sonra herkesle paylaşabilirsin.",
			savePrivately: "Gizli kaydet", savedPrivately: "Gizli kaydedildi", savedPrivatelySub: "Profilindeki hikâyelerinde bulabilirsin.",
			privateLabel: "Gizli", publicLabel: "Herkese açık",
			makePrivate: "Gizli yap", makePrivateBody: "Topluluk'tan ve herkese açık profilinden kalkar. Yalnızca sen görebilir ve oynayabilirsin.",
			makePublic: "Herkesle paylaş", makePublicBody: "Topluluk'ta ve profilinde herkese görünür.",
			notReady: "Gizli hikâyeler henüz kullanılamıyor. Bir sonraki güncellemeden sonra tekrar dene."
		),
		"bn": .init(
			whoCanSee: "কে দেখতে পারবে?", everyone: "সবাই", onlyMe: "শুধু আমি",
			onlyMeSub: "শুধু আপনি আপনার প্রোফাইল থেকে এটি দেখতে ও খেলতে পারবেন। পরে সবার সাথে শেয়ার করতে পারবেন।",
			savePrivately: "ব্যক্তিগতভাবে সংরক্ষণ করুন", savedPrivately: "ব্যক্তিগতভাবে সংরক্ষিত", savedPrivatelySub: "আপনার প্রোফাইলে আপনার গল্পগুলোর মধ্যে এটি পাবেন।",
			privateLabel: "ব্যক্তিগত", publicLabel: "সর্বজনীন",
			makePrivate: "ব্যক্তিগত করুন", makePrivateBody: "এটি কমিউনিটি ও আপনার সর্বজনীন প্রোফাইল থেকে সরে যাবে। শুধু আপনি দেখতে ও খেলতে পারবেন।",
			makePublic: "সবার সাথে শেয়ার করুন", makePublicBody: "এটি কমিউনিটিতে ও আপনার প্রোফাইলে সবার কাছে দেখাবে।",
			notReady: "ব্যক্তিগত গল্প এখনও উপলব্ধ নয়। পরের আপডেটের পরে আবার চেষ্টা করুন।"
		),
		"ru": .init(
			whoCanSee: "Кто может видеть?", everyone: "Все", onlyMe: "Только я",
			onlyMeSub: "Только вы можете видеть и играть в неё — в своём профиле. Позже можно поделиться со всеми.",
			savePrivately: "Сохранить приватно", savedPrivately: "Сохранено приватно", savedPrivatelySub: "Она будет среди ваших историй в профиле.",
			privateLabel: "Приватная", publicLabel: "Публичная",
			makePrivate: "Сделать приватной", makePrivateBody: "Она исчезнет из Сообщества и вашего публичного профиля. Только вы сможете видеть и играть в неё.",
			makePublic: "Поделиться со всеми", makePublicBody: "Она появится в Сообществе и в вашем профиле для всех.",
			notReady: "Приватные истории пока недоступны. Попробуйте после следующего обновления."
		),
		"pl": .init(
			whoCanSee: "Kto może ją zobaczyć?", everyone: "Wszyscy", onlyMe: "Tylko ja",
			onlyMeSub: "Tylko ty możesz ją zobaczyć i zagrać w nią ze swojego profilu. Później możesz udostępnić ją wszystkim.",
			savePrivately: "Zapisz prywatnie", savedPrivately: "Zapisano prywatnie", savedPrivatelySub: "Znajdziesz ją wśród swoich historii na profilu.",
			privateLabel: "Prywatna", publicLabel: "Publiczna",
			makePrivate: "Ustaw jako prywatną", makePrivateBody: "Zniknie ze Społeczności i z twojego publicznego profilu. Tylko ty możesz ją zobaczyć i zagrać.",
			makePublic: "Udostępnij wszystkim", makePublicBody: "Pojawi się w Społeczności i na twoim profilu dla wszystkich.",
			notReady: "Prywatne historie nie są jeszcze dostępne. Spróbuj ponownie po następnej aktualizacji."
		),
		"uk": .init(
			whoCanSee: "Хто може бачити?", everyone: "Усі", onlyMe: "Лише я",
			onlyMeSub: "Лише ви можете бачити її та грати в неї — у своєму профілі. Пізніше можна поділитися з усіма.",
			savePrivately: "Зберегти приватно", savedPrivately: "Збережено приватно", savedPrivatelySub: "Вона буде серед ваших історій у профілі.",
			privateLabel: "Приватна", publicLabel: "Публічна",
			makePrivate: "Зробити приватною", makePrivateBody: "Вона зникне зі Спільноти та вашого публічного профілю. Лише ви зможете бачити її та грати.",
			makePublic: "Поділитися з усіма", makePublicBody: "Вона з'явиться у Спільноті та у вашому профілі для всіх.",
			notReady: "Приватні історії поки недоступні. Спробуйте після наступного оновлення."
		),
		"th": .init(
			whoCanSee: "ใครดูได้บ้าง?", everyone: "ทุกคน", onlyMe: "เฉพาะฉัน",
			onlyMeSub: "มีแค่คุณที่ดูและเล่นได้จากโปรไฟล์ของคุณ คุณแชร์ให้ทุกคนได้ภายหลัง",
			savePrivately: "บันทึกแบบส่วนตัว", savedPrivately: "บันทึกแบบส่วนตัวแล้ว", savedPrivatelySub: "ดูได้ในเรื่องของคุณบนโปรไฟล์",
			privateLabel: "ส่วนตัว", publicLabel: "สาธารณะ",
			makePrivate: "ตั้งเป็นส่วนตัว", makePrivateBody: "เรื่องนี้จะหายจากชุมชนและโปรไฟล์สาธารณะของคุณ มีแค่คุณที่ดูและเล่นได้",
			makePublic: "แชร์ให้ทุกคน", makePublicBody: "เรื่องนี้จะแสดงในชุมชนและบนโปรไฟล์ของคุณให้ทุกคนเห็น",
			notReady: "ยังใช้เรื่องส่วนตัวไม่ได้ ลองอีกครั้งหลังการอัปเดตครั้งถัดไป"
		),
		"ta": .init(
			whoCanSee: "யார் பார்க்கலாம்?", everyone: "அனைவரும்", onlyMe: "நான் மட்டும்",
			onlyMeSub: "உங்கள் சுயவிவரத்திலிருந்து நீங்கள் மட்டுமே இதைப் பார்த்து விளையாடலாம். பின்னர் அனைவருடனும் பகிரலாம்.",
			savePrivately: "தனிப்பட்டதாகச் சேமி", savedPrivately: "தனிப்பட்டதாகச் சேமிக்கப்பட்டது", savedPrivatelySub: "உங்கள் சுயவிவரத்தில் உங்கள் கதைகளில் இதைக் காணலாம்.",
			privateLabel: "தனிப்பட்டது", publicLabel: "பொது",
			makePrivate: "தனிப்பட்டதாக்கு", makePrivateBody: "இது சமூகம் மற்றும் உங்கள் பொது சுயவிவரத்திலிருந்து நீக்கப்படும். நீங்கள் மட்டுமே பார்த்து விளையாடலாம்.",
			makePublic: "அனைவருடனும் பகிர்", makePublicBody: "இது சமூகத்திலும் உங்கள் சுயவிவரத்திலும் அனைவருக்கும் தெரியும்.",
			notReady: "தனிப்பட்ட கதைகள் இன்னும் கிடைக்கவில்லை. அடுத்த புதுப்பிப்புக்குப் பிறகு மீண்டும் முயலவும்."
		),
		"ms": .init(
			whoCanSee: "Siapa boleh melihatnya?", everyone: "Semua orang", onlyMe: "Saya sahaja",
			onlyMeSub: "Hanya anda boleh melihat dan memainkannya, dari profil anda. Anda boleh berkongsinya dengan semua orang kemudian.",
			savePrivately: "Simpan secara peribadi", savedPrivately: "Disimpan secara peribadi", savedPrivatelySub: "Cari dalam cerita anda di profil.",
			privateLabel: "Peribadi", publicLabel: "Awam",
			makePrivate: "Jadikan peribadi", makePrivateBody: "Ia akan keluar dari Komuniti dan profil awam anda. Hanya anda boleh melihat dan memainkannya.",
			makePublic: "Kongsi dengan semua orang", makePublicBody: "Ia akan muncul dalam Komuniti dan di profil anda untuk semua orang.",
			notReady: "Cerita peribadi belum tersedia lagi. Cuba lagi selepas kemas kini seterusnya."
		),
	]
}
