// App language. The UI follows the device's language when the app has it, English otherwise, unless the
// user picked one in the app. Strings live in ./en.ts, ./nb.ts, ./es.ts, ./de.ts, ./pt.ts, ./fr.ts, ./sv.ts, ./da.ts, ./it.ts, ./nl.ts, ./hi.ts, ./zh.ts, ./ja.ts, ./id.ts, ./ko.ts, ./vi.ts, ./tr.ts, ./bn.ts, ./ru.ts, ./pl.ts, ./uk.ts, ./th.ts, ./mr.ts, ./ta.ts, ./te.ts, ./fil.ts, ./sw.ts and ./ms.ts; screens read them with useStrings().
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales, useLocales, type Locale } from 'expo-localization';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { bn } from './bn';
import { da } from './da';
import { de } from './de';
import { en, type Strings } from './en';
import { es } from './es';
import { fil } from './fil';
import { fr } from './fr';
import { hi } from './hi';
import { id } from './id';
import { it } from './it';
import { ja } from './ja';
import { ko } from './ko';
import { mr } from './mr';
import { ms } from './ms';
import { nb } from './nb';
import { nl } from './nl';
import { pl } from './pl';
import { pt } from './pt';
import { ru } from './ru';
import { sv } from './sv';
import { sw } from './sw';
import { ta } from './ta';
import { te } from './te';
import { th } from './th';
import { tr } from './tr';
import { uk } from './uk';
import { vi } from './vi';
import { zh } from './zh';

/** Languages the app is translated into, and the only ones stories can be written in. Matches the database's `locale` values. */
export type Language = 'en' | 'nb' | 'es' | 'de' | 'pt' | 'fr' | 'sv' | 'da' | 'it' | 'nl' | 'hi' | 'zh' | 'ja' | 'id' | 'ko' | 'vi' | 'tr' | 'bn' | 'ru' | 'pl' | 'uk' | 'th' | 'mr' | 'ta' | 'te' | 'fil' | 'sw' | 'ms';

export const LANGUAGES: { code: Language; name: string }[] = [
	{ code: 'en', name: 'English' },
	{ code: 'nb', name: 'Norsk' },
	{ code: 'es', name: 'Español' },
	{ code: 'de', name: 'Deutsch' },
	{ code: 'pt', name: 'Português' },
	{ code: 'fr', name: 'Français' },
	{ code: 'sv', name: 'Svenska' },
	{ code: 'da', name: 'Dansk' },
	{ code: 'it', name: 'Italiano' },
	{ code: 'nl', name: 'Nederlands' },
	{ code: 'hi', name: 'हिंदी' },
	{ code: 'zh', name: '中文' },
	{ code: 'ja', name: '日本語' },
	{ code: 'id', name: 'Bahasa Indonesia' },
	{ code: 'ko', name: '한국어' },
	{ code: 'vi', name: 'Tiếng Việt' },
	{ code: 'tr', name: 'Türkçe' },
	{ code: 'bn', name: 'বাংলা' },
	{ code: 'ru', name: 'Русский' },
	{ code: 'pl', name: 'Polski' },
	{ code: 'uk', name: 'Українська' },
	{ code: 'th', name: 'ไทย' },
	{ code: 'mr', name: 'मराठी' },
	{ code: 'ta', name: 'தமிழ்' },
	{ code: 'te', name: 'తెలుగు' },
	{ code: 'fil', name: 'Filipino' },
	{ code: 'sw', name: 'Kiswahili' },
	{ code: 'ms', name: 'Bahasa Melayu' },
];

const STRINGS: Record<Language, Strings> = { en, nb, es, de, pt, fr, sv, da, it, nl, hi, zh, ja, id, ko, vi, tr, bn, ru, pl, uk, th, mr, ta, te, fil, sw, ms };

/** The device's preferred app language: the first of its languages the app has, else English. Nynorsk and plain "no" get Bokmål. */
function fromLocales(locales: Locale[]): Language {
	for (const l of locales) {
		const code = l.languageCode?.toLowerCase();
		if (code === 'en') return 'en';
		if (code === 'nb' || code === 'nn' || code === 'no') return 'nb';
		if (code === 'es') return 'es';
		if (code === 'de') return 'de';
		if (code === 'pt') return 'pt';
		if (code === 'fr') return 'fr';
		if (code === 'sv') return 'sv';
		if (code === 'da') return 'da';
		if (code === 'it') return 'it';
		if (code === 'nl') return 'nl';
		if (code === 'hi') return 'hi';
		if (code === 'zh') return 'zh';
		if (code === 'ja') return 'ja';
		if (code === 'id' || code === 'in') return 'id';
		if (code === 'ko') return 'ko';
		if (code === 'vi') return 'vi';
		if (code === 'tr') return 'tr';
		if (code === 'bn') return 'bn';
		if (code === 'ru') return 'ru';
		if (code === 'pl') return 'pl';
		if (code === 'uk') return 'uk';
		if (code === 'th') return 'th';
		if (code === 'mr') return 'mr';
		if (code === 'ta') return 'ta';
		if (code === 'te') return 'te';
		if (code === 'fil' || code === 'tl') return 'fil';
	}
	return 'en';
}

interface LanguageState {
	/** Language picked in the app. Null follows the device. */
	override: Language | null;
	/** Story languages picked in the filters. Null shows stories in the app language. */
	storyLanguages: Language[] | null;
	setOverride: (l: Language | null) => void;
	setStoryLanguages: (l: Language[] | null) => void;
}

export const useLanguageStore = create<LanguageState>()(
	persist(
		(set) => ({
			override: null,
			storyLanguages: null,
			setOverride: (override) => set({ override }),
			setStoryLanguages: (storyLanguages) => set({ storyLanguages }),
		}),
		{ name: 'fun-libs-language', storage: createJSONStorage(() => AsyncStorage), partialize: (s) => ({ override: s.override, storyLanguages: s.storyLanguages }) },
	),
);

/** The language the app is shown in. Re-renders when the device language or the user's pick changes. */
export function useLanguage(): Language {
	const device = fromLocales(useLocales());
	return useLanguageStore((s) => s.override) ?? device;
}

/** The language the device asks for, before any pick in the app. */
export function deviceLanguage(): Language {
	return fromLocales(getLocales());
}

/** The current language, for code outside components. */
export function currentLanguage(): Language {
	return useLanguageStore.getState().override ?? deviceLanguage();
}

/** Story languages shown in feeds: the user's pick from the filters, or just the app language. */
export function useStoryLanguages(): Language[] {
	const lang = useLanguage();
	return useLanguageStore((s) => s.storyLanguages) ?? [lang];
}

/** The UI strings in the current language. */
export function useStrings(): Strings {
	return STRINGS[useLanguage()];
}

/** The strings in a given language, for text that follows a story's language rather than the app's. */
export function stringsFor(language: Language): Strings {
	return STRINGS[language];
}

/** The UI strings, for code outside components (errors, toasts, share text). */
export function strings(): Strings {
	return STRINGS[currentLanguage()];
}

export type { Strings };
