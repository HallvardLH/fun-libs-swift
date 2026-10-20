import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { pluralOf } from '../ta';
import { inflect } from '../ta/inflect';
import { CATEGORIES } from '../ta/words';

const taLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'ta' });
const story = (text: string, ...answers: string[]) => storyText(taLib(text), answers).normalize('NFC');

describe('Tamil blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'ta')).toBe(category.hint);
			expect(getPromptFill(label, 'ta')).not.toBe('');
			expect(category.hint).toMatch(/[.!]$/);
		}
	});

	it('knows the seven quick-insert labels', () => {
		for (const label of ['பெயரடை', 'பெயர்ச்சொல்', 'பெயர்', 'வினைச்சொல்', 'இடம்', 'விலங்கு', 'எண்']) expect(CATEGORIES[label]).toBeDefined();
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('விலங்கு 1', 'ta')).toBe(CATEGORIES.விலங்கு.hint);
		expect(getPromptDescription('ஒரு விலங்கு', 'ta')).toBe(CATEGORIES.விலங்கு.hint);
		expect(getPromptDescription('மிருகம்', 'ta')).toBe(CATEGORIES.விலங்கு.hint);
		expect(getPromptDescription('உனக்குப் பிடித்த உணவு', 'ta')).toBe(CATEGORIES.உணவு.hint);
		expect(getPromptDescription('பொருள்', 'ta')).toBe(CATEGORIES.பெயர்ச்சொல்.hint);
		expect(getPromptDescription('பையன் பெயர்', 'ta')).toBe(CATEGORIES['ஆண் பெயர்'].hint);
		expect(getPromptDescription('பெண்ணின் பெயர்', 'ta')).toBe(CATEGORIES['பெண் பெயர்'].hint);
		expect(getPromptDescription('நகரத்தின் பெயர்', 'ta')).toBe(CATEGORIES.நகரம்.hint);
		expect(getPromptDescription('வேலை', 'ta')).toBe(CATEGORIES.தொழில்.hint);
		expect(getPromptDescription('கட்டிடம்', 'ta')).toBe(CATEGORIES.கட்டடம்.hint);
		expect(getPromptDescription('Animal', 'ta')).toBe(CATEGORIES.விலங்கு.hint);
		expect(getPromptDescription('Girl name', 'ta')).toBe(CATEGORIES['பெண் பெயர்'].hint);
		expect(getPromptDescription('Xyzzy', 'ta')).toBe('');
	});

	it('understands plural labels', () => {
		expect(getPromptDescription('விலங்குகள்', 'ta')).toBe('ஒரு விலங்கு. பன்மையில், எ.கா. யானைகள், ஒட்டகச்சிவிங்கிகள், பாண்டாக்கள்.');
		expect(getPromptDescription('பழங்கள்', 'ta')).toBe(getPromptDescription('பழம் பன்மை', 'ta'));
		expect(getPromptDescription('பெயர்ச்சொற்கள்', 'ta')).toMatch(/^பார்க்கவோ தொடவோ முடிகிற ஒரு பொருள். பன்மையில்/);
		expect(getPromptDescription('Animals', 'ta')).toMatch(/பன்மையில்/);
		expect(getPromptFill('விலங்குகள்', 'ta')).toMatch(/கள்$/);
	});
});

describe('Tamil word forms', () => {
	it.each([
		// -அம் → -த்த்-
		['மரம்', 'ஐ', 'மரத்தை'],
		['மரம்', 'இல்', 'மரத்தில்'],
		['மரம்', 'க்கு', 'மரத்துக்கு'],
		['மரம்', 'இன்', 'மரத்தின்'],
		['மரம்', 'உடன்', 'மரத்துடன்'],
		['மரம்', 'ஆல்', 'மரத்தால்'],
		['மரம்', 'இலிருந்து', 'மரத்திலிருந்து'],
		['மரம்', 'உம்', 'மரமும்'],
		['மரம்', 'கள்', 'மரங்கள்'],
		['கோபம்', 'ஆக', 'கோபமாக'],
		['தயிர் சாதம்', 'ஐ', 'தயிர் சாதத்தை'],
		// -டு/-று doubling
		['வீடு', 'ஐ', 'வீட்டை'],
		['வீடு', 'இல்', 'வீட்டில்'],
		['வீடு', 'க்கு', 'வீட்டுக்கு'],
		['வீடு', 'உம்', 'வீடும்'],
		['வீடு', 'கள்', 'வீடுகள்'],
		['ஆறு', 'இல்', 'ஆற்றில்'],
		['காடு', 'இலிருந்து', 'காட்டிலிருந்து'],
		['வயிறு', 'இல்', 'வயிற்றில்'],
		['வரலாறு', 'இல்', 'வரலாற்றில்'],
		['பாட்டி வீடு', 'க்கு', 'பாட்டி வீட்டுக்கு'],
		// short -உ drops; stays in short words and after soft letters
		['பாட்டு', 'ஐ', 'பாட்டை'],
		['பாட்டு', 'க்கு', 'பாட்டுக்கு'],
		['கதவு', 'ஐ', 'கதவை'],
		['கதவு', 'இல்', 'கதவில்'],
		['குரங்கு', 'ஐ', 'குரங்கை'],
		['குரங்கு', 'கள்', 'குரங்குகள்'],
		['காற்று', 'இல்', 'காற்றில்'],
		['நண்டு', 'ஐ', 'நண்டை'],
		['பசு', 'ஐ', 'பசுவை'],
		['பசு', 'க்கு', 'பசுவுக்கு'],
		['பசு', 'கள்', 'பசுக்கள்'],
		['தெரு', 'இல்', 'தெருவில்'],
		['கொசு', 'கள்', 'கொசுக்கள்'],
		['கங்காரு', 'ஐ', 'கங்காருவை'],
		// vowel glides
		['பூனை', 'ஐ', 'பூனையை'],
		['பூனை', 'க்கு', 'பூனைக்கு'],
		['பூனை', 'இல்', 'பூனையில்'],
		['பூனை', 'உடன்', 'பூனையுடன்'],
		['பூனை', 'கள்', 'பூனைகள்'],
		['கிளி', 'க்கு', 'கிளிக்கு'],
		['அம்மா', 'ஐ', 'அம்மாவை'],
		['அம்மா', 'க்கு', 'அம்மாவுக்கு'],
		['பூ', 'ஐ', 'பூவை'],
		['பூ', 'கள்', 'பூக்கள்'],
		['தேனீ', 'கள்', 'தேனீக்கள்'],
		['ஈ', 'ஐ', 'ஈயை'],
		['ஆட்டோ', 'இல்', 'ஆட்டோவில்'],
		['சென்னை', 'இல்', 'சென்னையில்'],
		['இந்தியா', 'இல்', 'இந்தியாவில்'],
		// consonants
		['பால்', 'ஐ', 'பாலை'],
		['பால்', 'க்கு', 'பாலுக்கு'],
		['அவன்', 'க்கு', 'அவனுக்கு'],
		['நாய்', 'ஐ', 'நாயை'],
		['நாய்', 'க்கு', 'நாய்க்கு'],
		['நாய்', 'கள்', 'நாய்கள்'],
		['மீன்', 'இல்', 'மீனில்'],
		['கண்', 'ஐ', 'கண்ணை'],
		['கண்', 'உம்', 'கண்ணும்'],
		['பஸ்', 'இல்', 'பஸ்ஸில்'],
		['கல்', 'கள்', 'கற்கள்'],
		['நாள்', 'கள்', 'நாட்கள்'],
		['கேக்', 'ஐ', 'கேக்கை'],
		['கேக்', 'க்கு', 'கேக்குக்கு'],
		['சாக்லேட்', 'கள்', 'சாக்லேட்டுகள்'],
		['பைக்', 'இல்', 'பைக்கில்'],
		['ஆசிரியர்', 'க்கு', 'ஆசிரியருக்கு'],
		['சேலம்', 'இல்', 'சேலத்தில்'],
		['துபாய்', 'க்கு', 'துபாய்க்கு'],
	])('%s + %s → %s', (word, ending, expected) => {
		expect(inflect(word, ending).normalize('NFC')).toBe(expected.normalize('NFC'));
	});

	it('says names as they are', () => {
		expect(inflect('ராஜு', 'ஐ', { name: true })).toBe('ராஜுவை');
		expect(inflect('ராஜு', 'க்கு', { name: true })).toBe('ராஜுவுக்கு');
		expect(inflect('அன்பு', 'க்கு', { name: true })).toBe('அன்புவுக்கு');
		expect(inflect('ராம்', 'க்கு', { name: true })).toBe('ராமுக்கு');
		expect(inflect('அருண்', 'ஐ', { name: true })).toBe('அருணை');
		expect(inflect('கௌதம்', 'க்கு', { name: true })).toBe('கௌதமுக்கு');
		expect(inflect('ஆறுமுகம்', 'ஐ', { name: true })).toBe('ஆறுமுகத்தை');
		expect(inflect('அப்துல் கலாம்', 'இன்', { name: true })).toBe('அப்துல் கலாமின்');
		expect(inflect('கார்த்திக்', 'ஐ', { name: true })).toBe('கார்த்திக்கை');
		expect(inflect('விஜய்', 'க்கு', { name: true })).toBe('விஜய்க்கு');
	});

	it('leaves numbers undoubled and puts a hyphen before endings on other scripts', () => {
		expect(inflect('ஆறு', 'க்கு', { number: true })).toBe('ஆறுக்கு');
		expect(inflect('ஒரு லட்சம்', 'க்கு', { number: true })).toBe('ஒரு லட்சத்துக்கு');
		expect(inflect('7', 'க்கு')).toBe('7-க்கு');
		expect(inflect('42', 'இல்')).toBe('42-இல்');
		expect(inflect('iPhone', 'ஐ')).toBe('iPhone-ஐ');
		expect(inflect('Pizza', 'கள்')).toBe('Pizza-கள்');
		expect(inflect('“பாகுபலி”', 'ஐ')).toBe('“பாகுபலி”-ஐ');
	});

	it('makes plurals', () => {
		expect(pluralOf('யானை')).toBe('யானைகள்');
		expect(pluralOf('பழம்')).toBe('பழங்கள்');
		expect(pluralOf('பூ')).toBe('பூக்கள்');
		expect(pluralOf('பூனைகள்')).toBe('பூனைகள்');
		expect(pluralOf('Cat')).toBe('Cat');
	});
});

describe('Tamil stories', () => {
	it('joins endings glued to a blank', () => {
		expect(story('(இடம்)இல் ஒளிந்தது.', 'மரம்')).toBe('மரத்தில் ஒளிந்தது.');
		expect(story('(இடம்)க்குப் போனோம்.', 'வீடு')).toBe('வீட்டுக்குப் போனோம்.');
		expect(story('(விலங்கு)ஐப் பார்த்தான்.', 'பூனை')).toBe('பூனையைப் பார்த்தான்.');
		expect(story('(விலங்கு)ஐயும் கூட்டி வந்தாள்.', 'பசு')).toBe('பசுவையும் கூட்டி வந்தாள்.');
		expect(story('(விலங்கு)உடன் விளையாடினான்.', 'நாய்')).toBe('நாயுடன் விளையாடினான்.');
		expect(story('(விலங்கு)இன் வால்', 'குரங்கு')).toBe('குரங்கின் வால்');
		expect(story('(இடம்)இலிருந்து வந்தது.', 'காடு')).toBe('காட்டிலிருந்து வந்தது.');
		expect(story('(விலங்கு)கள் வந்தன.', 'பூ')).toBe('பூக்கள் வந்தன.');
		expect(story('(விலங்கு)களை விரட்டினார்.', 'மரம்')).toBe('மரங்களை விரட்டினார்.');
		expect(story('(விலங்கு)களுக்குச் சோறு', 'யானை')).toBe('யானைகளுக்குச் சோறு');
		expect(story('(உணர்வு)ஆகச் சிரித்தாள்.', 'கோபம்')).toBe('கோபமாகச் சிரித்தாள்.');
		expect(story('(உணர்வு)இல் குதித்தான்.', 'மகிழ்ச்சி')).toBe('மகிழ்ச்சியில் குதித்தான்.');
	});

	it('accepts the endings in other spellings', () => {
		expect(story('(விலங்கு)யை', 'பூனை')).toBe('பூனையை');
		expect(story('(விலங்கு)வை', 'பூனை')).toBe('பூனையை');
		expect(story('(இடம்)த்தில்', 'வீடு')).toBe('வீட்டில்');
		expect(story('(இடம்)ில்', 'மரம்')).toBe('மரத்தில்');
		expect(story('(இடம்)உக்கு', 'பள்ளி')).toBe('பள்ளிக்கு');
		expect(story('(இடம்)இற்கு', 'மரம்')).toBe('மரத்துக்கு');
		expect(story('(இடம்)க்கே', 'வீடு')).toBe('வீட்டுக்கே');
	});

	it('uses -இடம் with people', () => {
		expect(story('(பெயர்)இல் கேட்டான்.', 'ராஜு')).toBe('ராஜுவிடம் கேட்டான்.');
		expect(story('(உறவினர்)இலிருந்து ஒரு கடிதம்', 'பாட்டி')).toBe('பாட்டியிடமிருந்து ஒரு கடிதம்');
		expect(story('(விலங்கு)இடம் சொன்னான்.', 'யானை')).toBe('யானையிடம் சொன்னான்.');
		expect(story('(பெயர்)க்கு', 'மீனா')).toBe('மீனாவுக்கு');
		expect(story('(தொழில்)ஐ அழைத்தார்.', 'மருத்துவர்')).toBe('மருத்துவரை அழைத்தார்.');
	});

	it('gives plural blanks a plural answer', () => {
		expect(story('(விலங்குகள்) வந்தன.', 'யானை')).toBe('யானைகள் வந்தன.');
		expect(story('(விலங்குகள்)ஐ', 'யானைகள்')).toBe('யானைகளை');
		expect(story('(விலங்கு)கள்', 'யானைகள்')).toBe('யானைகள்');
	});

	it('adds the doubling consonant', () => {
		expect(story('அந்த (விலங்கு) ஓடியது.', 'பூனை')).toBe('அந்தப் பூனை ஓடியது.');
		expect(story('அந்த (விலங்கு) ஓடியது.', 'யானை')).toBe('அந்த யானை ஓடியது.');
		expect(story('இந்தப் (இடம்)இல்', 'அறை')).toBe('இந்த அறையில்');
		expect(story('எந்த (பெயரடை) (விலங்கு)?', 'பெரிய', 'யானை')).toBe('எந்தப் பெரிய யானை?');
		expect(story('(வினைச்சொல்) தொடங்கினான்.', 'ஓட')).toBe('ஓடத் தொடங்கினான்.');
		expect(story('(வினைச்சொல்) போனாள்.', 'சாப்பிட')).toBe('சாப்பிடப் போனாள்.');
		expect(story('(வினைச்சொல்) விரும்பியது.', 'பாட')).toBe('பாட விரும்பியது.');
		expect(story('(வினைச்சொல்)த் தொடங்கினான்.', 'ஓடு')).toBe('ஓடு தொடங்கினான்.');
	});

	it('gives colours their combining form before நிற', () => {
		expect(story('(நிறம்) நிறத் தொப்பி', 'நீலம்')).toBe('நீல நிறத் தொப்பி');
		expect(story('(நிறம்) நிறத் தொப்பி', 'சிவப்பு')).toBe('சிவப்பு நிறத் தொப்பி');
		expect(story('(நிறம்) நிறத் தொப்பி', 'தங்கம்')).toBe('தங்க நிறத் தொப்பி');
	});

	it('leaves the rest alone', () => {
		expect(story('(விலங்கு) வந்தது.', 'பூனை')).toBe('பூனை வந்தது.');
		expect(story('(விலங்கு) மற்றும் (விலங்கு 2)', 'பூனை', 'நாய்')).toBe('பூனை மற்றும் நாய்');
		expect(story('(பெயரடை)ஐ', 'பெரிய')).toBe('பெரியஐ');
		expect(story('“(ஆச்சரியச் சொல்)” என்றாள்.', 'அய்யோ!')).toBe('“அய்யோ!” என்றாள்.');
		expect(story('(இடம்)இல்', 'Paris')).toBe('Paris-இல்');
		expect(story('(எண்) பூனைகள்', '7')).toBe('7 பூனைகள்');
		expect(story('(இடம்)இல்')).toBe('இடம்இல்');
	});

	it('reads a whole story', () => {
		const text = 'பொங்கல் அன்று (பெண் பெயர் 1) (இடம்)க்குப் போனாள். அங்கே ஒரு (பெயரடை) (விலங்கு) (பெயர்ச்சொல்)ஐத் தின்றுகொண்டிருந்தது. (பெண் பெயர் 1) அதைப் பார்த்து (வினைச்சொல்) தொடங்கினாள்.';
		expect(story(text, 'மீனா', 'பாட்டி வீடு', 'குண்டான', 'பசு', 'கரும்பு', 'சிரிக்க')).toBe(
			'பொங்கல் அன்று மீனா பாட்டி வீட்டுக்குப் போனாள். அங்கே ஒரு குண்டான பசு கரும்பைத் தின்றுகொண்டிருந்தது. மீனா அதைப் பார்த்து சிரிக்கத் தொடங்கினாள்.',
		);
	});
});
