import Foundation

/// What the finished story's icon buttons do, shown in the sheet each one opens.
///
/// Native-only for now, like `GuestStrings`: move them into the Expo app's i18n when it gets the same
/// icon row, then switch to the generated `str.story` group.
nonisolated struct StoryActionStrings: Sendable {
	let copyBody: String
	let playAgainBody: String
	let newRoundBody: String

	static func forLanguage(_ code: String) -> StoryActionStrings {
		all[code] ?? all["en"]!
	}

	private static let all: [String: StoryActionStrings] = [
		"en": .init(
			copyBody: "Copies the title and the whole story with your words, so you can paste it into a chat or a note.",
			playAgainBody: "Fill in new words for the same story. The story stays hidden until you're done.",
			newRoundBody: "Play another round of this story. You can change the players before you start."
		),
		"nb": .init(
			copyBody: "Kopierer tittelen og hele historien med ordene dine, så du kan lime den inn i en chat eller et notat.",
			playAgainBody: "Fyll inn nye ord i den samme historien. Historien er skjult til du er ferdig.",
			newRoundBody: "Spill en ny runde av denne historien. Du kan endre spillerne før dere starter."
		),
		"es": .init(
			copyBody: "Copia el título y la historia completa con tus palabras, para pegarla en un chat o una nota.",
			playAgainBody: "Rellena palabras nuevas en la misma historia. La historia sigue oculta hasta que termines.",
			newRoundBody: "Juega otra ronda de esta historia. Puedes cambiar los jugadores antes de empezar."
		),
		"de": .init(
			copyBody: "Kopiert den Titel und die ganze Geschichte mit deinen Wörtern, damit du sie in einen Chat oder eine Notiz einfügen kannst.",
			playAgainBody: "Füll neue Wörter in dieselbe Geschichte ein. Die Geschichte bleibt verborgen, bis du fertig bist.",
			newRoundBody: "Spielt eine weitere Runde dieser Geschichte. Ihr könnt die Spieler vor dem Start ändern."
		),
		"pt": .init(
			copyBody: "Copia o título e a história completa com as suas palavras, para colar numa conversa ou nota.",
			playAgainBody: "Preencha palavras novas na mesma história. A história fica escondida até terminar.",
			newRoundBody: "Joguem outra ronda desta história. Pode mudar os jogadores antes de começar."
		),
		"fr": .init(
			copyBody: "Copie le titre et toute l'histoire avec tes mots, pour la coller dans une discussion ou une note.",
			playAgainBody: "Remplis de nouveaux mots dans la même histoire. L'histoire reste cachée jusqu'à la fin.",
			newRoundBody: "Jouez une autre manche de cette histoire. Tu peux changer les joueurs avant de commencer."
		),
		"sv": .init(
			copyBody: "Kopierar titeln och hela berättelsen med dina ord, så att du kan klistra in den i en chatt eller anteckning.",
			playAgainBody: "Fyll i nya ord i samma berättelse. Berättelsen är dold tills du är klar.",
			newRoundBody: "Spela en ny runda av den här berättelsen. Du kan ändra spelarna innan ni börjar."
		),
		"da": .init(
			copyBody: "Kopierer titlen og hele historien med dine ord, så du kan indsætte den i en chat eller en note.",
			playAgainBody: "Udfyld nye ord i den samme historie. Historien er skjult, indtil du er færdig.",
			newRoundBody: "Spil en ny runde af denne historie. Du kan ændre spillerne, før I starter."
		),
		"it": .init(
			copyBody: "Copia il titolo e tutta la storia con le tue parole, da incollare in una chat o in una nota.",
			playAgainBody: "Inserisci parole nuove nella stessa storia. La storia resta nascosta finché non hai finito.",
			newRoundBody: "Giocate un altro round di questa storia. Puoi cambiare i giocatori prima di iniziare."
		),
		"nl": .init(
			copyBody: "Kopieert de titel en het hele verhaal met jouw woorden, zodat je het in een chat of notitie kunt plakken.",
			playAgainBody: "Vul nieuwe woorden in voor hetzelfde verhaal. Het verhaal blijft verborgen tot je klaar bent.",
			newRoundBody: "Speel nog een ronde van dit verhaal. Je kunt de spelers aanpassen voordat jullie beginnen."
		),
		"hi": .init(
			copyBody: "शीर्षक और आपके शब्दों वाली पूरी कहानी कॉपी करता है, ताकि आप इसे किसी चैट या नोट में पेस्ट कर सकें।",
			playAgainBody: "उसी कहानी के लिए नए शब्द भरें। पूरा होने तक कहानी छिपी रहती है।",
			newRoundBody: "इस कहानी का एक और राउंड खेलें। शुरू करने से पहले आप खिलाड़ी बदल सकते हैं।"
		),
		"zh": .init(
			copyBody: "复制标题和填入你的词语的完整故事，方便粘贴到聊天或备忘录中。",
			playAgainBody: "为同一个故事填入新的词语。完成之前故事会一直隐藏。",
			newRoundBody: "再玩一轮这个故事。开始前可以更换玩家。"
		),
		"ja": .init(
			copyBody: "タイトルとあなたの言葉が入ったストーリー全体をコピーします。チャットやメモに貼り付けられます。",
			playAgainBody: "同じストーリーに新しい言葉を入れます。終わるまでストーリーは隠れたままです。",
			newRoundBody: "このストーリーをもう一度遊びます。始める前にプレイヤーを変更できます。"
		),
		"id": .init(
			copyBody: "Menyalin judul dan seluruh cerita dengan kata-katamu, agar bisa ditempel di obrolan atau catatan.",
			playAgainBody: "Isi kata-kata baru untuk cerita yang sama. Cerita tetap tersembunyi sampai kamu selesai.",
			newRoundBody: "Mainkan satu ronde lagi dari cerita ini. Kamu bisa mengganti pemain sebelum mulai."
		),
		"ko": .init(
			copyBody: "제목과 내가 넣은 단어가 담긴 이야기 전체를 복사해서 채팅이나 메모에 붙여 넣을 수 있어요.",
			playAgainBody: "같은 이야기에 새 단어를 채워요. 다 채울 때까지 이야기는 숨겨져 있어요.",
			newRoundBody: "이 이야기로 한 라운드 더 해요. 시작하기 전에 플레이어를 바꿀 수 있어요."
		),
		"vi": .init(
			copyBody: "Sao chép tiêu đề và toàn bộ câu chuyện với các từ của bạn, để dán vào cuộc trò chuyện hoặc ghi chú.",
			playAgainBody: "Điền từ mới cho cùng câu chuyện. Câu chuyện sẽ được ẩn cho đến khi bạn điền xong.",
			newRoundBody: "Chơi thêm một vòng với câu chuyện này. Bạn có thể đổi người chơi trước khi bắt đầu."
		),
		"tr": .init(
			copyBody: "Başlığı ve senin kelimelerinle tüm hikâyeyi kopyalar; bir sohbete ya da nota yapıştırabilirsin.",
			playAgainBody: "Aynı hikâyeye yeni kelimeler yaz. Hikâye sen bitirene kadar gizli kalır.",
			newRoundBody: "Bu hikâyeyle bir tur daha oynayın. Başlamadan önce oyuncuları değiştirebilirsin."
		),
		"bn": .init(
			copyBody: "শিরোনাম আর তোমার শব্দসহ পুরো গল্পটি কপি করে, যাতে কোনো চ্যাট বা নোটে পেস্ট করতে পারো।",
			playAgainBody: "একই গল্পে নতুন শব্দ বসাও। শেষ না হওয়া পর্যন্ত গল্পটি লুকানো থাকে।",
			newRoundBody: "এই গল্পের আরেকটি রাউন্ড খেলো। শুরু করার আগে খেলোয়াড় বদলাতে পারো।"
		),
		"ru": .init(
			copyBody: "Копирует название и всю историю с вашими словами, чтобы вставить её в чат или заметку.",
			playAgainBody: "Впишите новые слова в ту же историю. История скрыта, пока вы не закончите.",
			newRoundBody: "Сыграйте ещё один раунд этой истории. Перед началом можно изменить игроков."
		),
		"pl": .init(
			copyBody: "Kopiuje tytuł i całą historię z twoimi słowami, żeby wkleić ją do czatu albo notatki.",
			playAgainBody: "Wpisz nowe słowa do tej samej historii. Historia jest ukryta, dopóki nie skończysz.",
			newRoundBody: "Zagrajcie kolejną rundę tej historii. Przed startem możesz zmienić graczy."
		),
		"uk": .init(
			copyBody: "Копіює назву й усю історію з вашими словами, щоб вставити її в чат або нотатку.",
			playAgainBody: "Впишіть нові слова в ту саму історію. Історія прихована, доки ви не закінчите.",
			newRoundBody: "Зіграйте ще один раунд цієї історії. Перед початком можна змінити гравців."
		),
		"th": .init(
			copyBody: "คัดลอกชื่อเรื่องและเรื่องทั้งหมดพร้อมคำของคุณ เพื่อนำไปวางในแชตหรือโน้ต",
			playAgainBody: "เติมคำใหม่ให้เรื่องเดิม เรื่องจะถูกซ่อนไว้จนกว่าคุณจะเติมเสร็จ",
			newRoundBody: "เล่นเรื่องนี้อีกรอบ คุณเปลี่ยนผู้เล่นได้ก่อนเริ่ม"
		),
		"ta": .init(
			copyBody: "தலைப்பையும் உங்கள் சொற்களுடன் முழுக் கதையையும் நகலெடுக்கிறது, அரட்டையிலோ குறிப்பிலோ ஒட்டலாம்.",
			playAgainBody: "அதே கதைக்குப் புதிய சொற்களை நிரப்புங்கள். முடிக்கும் வரை கதை மறைந்திருக்கும்.",
			newRoundBody: "இந்தக் கதையை இன்னொரு சுற்று விளையாடுங்கள். தொடங்கும் முன் வீரர்களை மாற்றலாம்."
		),
		"ms": .init(
			copyBody: "Menyalin tajuk dan seluruh cerita dengan perkataan anda, supaya boleh ditampal dalam sembang atau nota.",
			playAgainBody: "Isi perkataan baharu untuk cerita yang sama. Cerita kekal tersembunyi sehingga anda selesai.",
			newRoundBody: "Main satu pusingan lagi cerita ini. Anda boleh menukar pemain sebelum bermula."
		),
	]
}
