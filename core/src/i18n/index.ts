// The app languages and their strings, as plain data for core/build.mjs and the tests.
// Each app picks the language itself (device language, or the user's pick in the app) and reads strings
// through the bundle: Swift `str.…` (ios/FunLibs/Core) and Kotlin `str.…` (android/app/.../core).
import { bn } from './bn';
import { da } from './da';
import { de } from './de';
import { en, type Strings } from './en';
import { es } from './es';
import { fr } from './fr';
import { hi } from './hi';
import { id } from './id';
import { it } from './it';
import { ja } from './ja';
import { ko } from './ko';
import { ms } from './ms';
import { nb } from './nb';
import { nl } from './nl';
import { pl } from './pl';
import { pt } from './pt';
import { ru } from './ru';
import { sv } from './sv';
import { ta } from './ta';
import { th } from './th';
import { tr } from './tr';
import { uk } from './uk';
import { vi } from './vi';
import { zh } from './zh';

/** Languages the app is translated into, and the only ones stories can be written in. Matches the database's `locale` values. */
export type Language = 'en' | 'nb' | 'es' | 'de' | 'pt' | 'fr' | 'sv' | 'da' | 'it' | 'nl' | 'hi' | 'zh' | 'ja' | 'id' | 'ko' | 'vi' | 'tr' | 'bn' | 'ru' | 'pl' | 'uk' | 'th' | 'ta' | 'ms';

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
	{ code: 'ta', name: 'தமிழ்' },
	{ code: 'ms', name: 'Bahasa Melayu' },
];

export const STRINGS: Record<Language, Strings> = { en, nb, es, de, pt, fr, sv, da, it, nl, hi, zh, ja, id, ko, vi, tr, bn, ru, pl, uk, th, ta, ms };

export type { Strings };
