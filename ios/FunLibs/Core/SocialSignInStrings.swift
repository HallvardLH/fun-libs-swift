import Foundation

/// Labels for the Google and email choices on the sign-in and create-account screens. Apple's button labels itself.
///
/// Native-only, like `GuestStrings`: the Expo app has no Google sign-in or account-choice screen, so these
/// aren't in its `src/i18n`. Move them into the Expo app's `en.ts` (and the other 23 languages) when Android
/// gets the same screens, then switch to the generated `str` groups.
nonisolated enum SocialSignInStrings {
	static func continueWithGoogle(_ language: String) -> String {
		google[language] ?? google["en"]!
	}

	static func continueWithEmail(_ language: String) -> String {
		email[language] ?? email["en"]!
	}

	private static let google: [String: String] = [
		"en": "Continue with Google",
		"nb": "Fortsett med Google",
		"es": "Continuar con Google",
		"de": "Weiter mit Google",
		"pt": "Continuar com o Google",
		"fr": "Continuer avec Google",
		"sv": "Fortsätt med Google",
		"da": "Fortsæt med Google",
		"it": "Continua con Google",
		"nl": "Doorgaan met Google",
		"hi": "Google से जारी रखें",
		"zh": "使用 Google 继续",
		"ja": "Google で続ける",
		"id": "Lanjutkan dengan Google",
		"ko": "Google로 계속하기",
		"vi": "Tiếp tục với Google",
		"tr": "Google ile devam et",
		"bn": "Google দিয়ে চালিয়ে যান",
		"ru": "Продолжить с Google",
		"pl": "Kontynuuj z Google",
		"uk": "Продовжити з Google",
		"th": "ดำเนินการต่อด้วย Google",
		"ta": "Google மூலம் தொடரவும்",
		"ms": "Teruskan dengan Google",
	]

	private static let email: [String: String] = [
		"en": "Continue with email",
		"nb": "Fortsett med e-post",
		"es": "Continuar con correo electrónico",
		"de": "Weiter mit E-Mail",
		"pt": "Continuar com e-mail",
		"fr": "Continuer avec l’e-mail",
		"sv": "Fortsätt med e-post",
		"da": "Fortsæt med e-mail",
		"it": "Continua con l’email",
		"nl": "Doorgaan met e-mail",
		"hi": "ईमेल से जारी रखें",
		"zh": "使用电子邮件继续",
		"ja": "メールで続ける",
		"id": "Lanjutkan dengan email",
		"ko": "이메일로 계속하기",
		"vi": "Tiếp tục với email",
		"tr": "E-posta ile devam et",
		"bn": "ইমেল দিয়ে চালিয়ে যান",
		"ru": "Продолжить с эл. почтой",
		"pl": "Kontynuuj z e-mailem",
		"uk": "Продовжити з ел. поштою",
		"th": "ดำเนินการต่อด้วยอีเมล",
		"ta": "மின்னஞ்சல் மூலம் தொடரவும்",
		"ms": "Teruskan dengan e-mel",
	]
}
