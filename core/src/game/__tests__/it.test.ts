import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { adjectiveForm, genderOf, pluralOf } from '../it/inflect';
import { CATEGORIES, NOUNS } from '../it/words';

const itLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'it' });
const story = (text: string, ...answers: string[]) => storyText(itLib(text), answers);
const bare = (e: string) => e.split(':')[0];
const fills = (key: string) => CATEGORIES[key].words.map(bare);

describe('Italian words', () => {
	it('has a gender for every wand noun', () => {
		for (const entry of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : []))) expect(entry).toMatch(/^[^:\s][^:]*:[mfc]$/);
		expect(Object.keys(NOUNS).length).toBeGreaterThan(300);
	});

	it.each([
		['gatto', 'gatti'],
		['mela', 'mele'],
		['cane', 'cani'],
		['amico', 'amici'],
		['mucca', 'mucche'],
		['luogo', 'luoghi'],
		['ciliegia', 'ciliegie'],
		['farmacia', 'farmacie'],
		['zio', 'zii'],
		['uomo', 'uomini'],
		['città', 'città'],
		['film', 'film'],
	])('plural of %s is %s', (s, p) => expect(pluralOf(s)).toBe(p));

	it.each([
		['rosso', 'f', false, 'rossa'],
		['rosso', 'm', true, 'rossi'],
		['rosso', 'f', true, 'rosse'],
		['grande', 'f', false, 'grande'],
		['grande', 'm', true, 'grandi'],
		['rosa', 'm', true, 'rosa'],
		['blu', 'f', true, 'blu'],
		['lungo', 'm', true, 'lunghi'],
		['simpatico', 'm', true, 'simpatici'],
	] as [string, 'm' | 'f', boolean, string][])('%s (%s, plural %s) → %s', (a, g, p, r) => expect(adjectiveForm(a, g, p)).toBe(r));

	it('uses bel, bello, bell’ and buon before the noun', () => {
		expect(adjectiveForm('bello', 'm', false, 'c')).toBe('bel');
		expect(adjectiveForm('bello', 'm', false, 's')).toBe('bello');
		expect(adjectiveForm('bello', 'm', false, 'v')).toBe('bell’');
		expect(adjectiveForm('bello', 'm', true, 'c')).toBe('bei');
		expect(adjectiveForm('buono', 'm', false, 'c')).toBe('buon');
		expect(adjectiveForm('buono', 'f', false, 'c')).toBe('buona');
	});

	it('knows genders', () => {
		expect(genderOf('gatto')).toBe('m');
		expect(genderOf('mucca')).toBe('f');
		expect(genderOf('gatti')).toBe('m');
		expect(genderOf('mele')).toBe('f');
		expect(genderOf('canzone')).toBe('f');
		expect(genderOf('insegnante')).toBe('c');
	});
});

describe('Italian blanks', () => {
	it('explains the word types the editor and the AI use', () => {
		for (const label of ['Aggettivo', 'Sostantivo', 'Sostantivo al plurale', 'Verbo', 'Verbo al presente', 'Verbo all’imperfetto', 'Verbo al participio passato', 'Verbo al gerundio', 'Avverbio', 'Nome', 'Luogo', 'Animale', 'Cibo', 'Bevanda', 'Emozione', 'Mestiere', 'Suono', 'Indumento', 'Meteo', 'Numero', 'Supereroe', 'Personaggio storico', 'Strumento musicale', 'Materiale']) {
			expect(getPromptDescription(label, 'it')).not.toBe('');
			expect(getPromptFill(label, 'it')).not.toBe('');
		}
	});

	it('reads labels the way people write them, and says which form a plural blank wants', () => {
		expect(getPromptDescription('Nome 1', 'it')).toBe(CATEGORIES.nome.hint);
		expect(getPromptDescription('Nome femminile', 'it')).toBe(CATEGORIES['nome femminile'].hint);
		expect(getPromptDescription('Il tuo animale preferito', 'it')).toBe(CATEGORIES.animale.hint);
		expect(getPromptDescription('Animal', 'it')).toBe(CATEGORIES.animale.hint);
		expect(getPromptDescription('Xyzzy', 'it')).toBe('');
		expect(fills('animale')).toContain(getPromptFill('Animale', 'it'));
		const plurals = fills('animale').map(pluralOf);
		expect(plurals).toContain(getPromptFill('Animali', 'it'));
		expect(plurals).toContain(getPromptFill('Animale al plurale', 'it'));
	});

	it('keeps the verb lists in step', () => {
		const lengths = ['verbo', 'verbo al presente', 'verbo all’imperfetto', 'verbo al participio passato', 'verbo al gerundio'].map((k) => CATEGORIES[k].words.length);
		expect(new Set(lengths).size).toBe(1);
	});
});

describe('Italian finished stories', () => {
	it('fixes the article before a noun it knows', () => {
		expect(story('Ho mangiato un (Sostantivo).', 'mela')).toBe('Ho mangiato una mela.');
		expect(story('Ho visto il (Animale).', 'orso')).toBe('Ho visto l’orso.');
		expect(story('Ho visto il (Animale).', 'mucca')).toBe('Ho visto la mucca.');
		expect(story('Ho visto il (Animale).', 'zebra')).toBe('Ho visto la zebra.');
		expect(story('Ho visto il (Animale).', 'scoiattolo')).toBe('Ho visto lo scoiattolo.');
		expect(story('Ho visto un (Animale).', 'scoiattolo')).toBe('Ho visto uno scoiattolo.');
		expect(story('Ho visto un (Animale).', 'ape')).toBe('Ho visto un’ape.');
		expect(story('Ho visto quel (Animale).', 'mucca')).toBe('Ho visto quella mucca.');
		expect(story('Ho visto quel (Animale).', 'orso')).toBe('Ho visto quell’orso.');
		expect(story('Ho visto i (Animale).', 'gatti')).toBe('Ho visto i gatti.');
		expect(story('Ho visto i (Animale).', 'elefanti')).toBe('Ho visto gli elefanti.');
		expect(story('Ho visto il (Animale).', 'xyzzy')).toBe('Ho visto il xyzzy.');
	});

	it('joins prepositions with the article', () => {
		expect(story('Andiamo al (Luogo).', 'spiaggia')).toBe('Andiamo alla spiaggia.');
		expect(story('Andiamo al (Luogo).', 'zoo')).toBe('Andiamo allo zoo.');
		expect(story('Andiamo al (Luogo).', 'ospedale')).toBe('Andiamo all’ospedale.');
		expect(story('Andiamo al (Luogo).', 'parco')).toBe('Andiamo al parco.');
		expect(story('Il tetto del (Edificio) è alto.', 'scuola')).toBe('Il tetto della scuola è alto.');
		expect(story('Dormo nel (Stanza).', 'cucina')).toBe('Dormo nella cucina.');
		expect(story('Vengo dal (Luogo).', 'spiaggia')).toBe('Vengo dalla spiaggia.');
		expect(story('Sul (Mobile) c’è un gatto.', 'tavolo')).toBe('Sul tavolo c’è un gatto.');
		expect(story('Sul (Mobile) c’è un gatto.', 'sedia')).toBe('Sulla sedia c’è un gatto.');
	});

	it('handles possessives after an article', () => {
		expect(story('Il mio (Animale) dorme.', 'gatta')).toBe('La mia gatta dorme.');
		expect(story('Nel mio (Animale).', 'gatta')).toBe('Nella mia gatta.');
		expect(story('Il suo (Animale) dorme.', 'mucche')).toBe('Le sue mucche dorme.');
	});

	it('joins the preposition with an article the player typed', () => {
		expect(story('Andiamo a (Sostantivo).', 'il parco')).toBe('Andiamo al parco.');
		expect(story('Andiamo in (Sostantivo).', 'l’orto')).toBe('Andiamo nell’orto.');
		expect(story('Il tetto di (Sostantivo).', 'la casa')).toBe('Il tetto della casa.');
		expect(story('Ho visto il (Sostantivo).', 'la mia casa')).toBe('Ho visto la mia casa.');
		expect(story('Ho bevuto di (Sostantivo).', 'latte')).toBe('Ho bevuto di latte.');
		expect(story('Parla di (Sostantivo).', 'Lorenzo')).toBe('Parla di Lorenzo.');
		expect(story('Vuole (Verbo).', 'inciampare')).toBe('Vuole inciampare.');
		expect(story('Prova a (Verbo).', 'abbracciare')).toBe('Prova ad abbracciare.');
		expect(story('Prova a (Verbo).', 'saltare')).toBe('Prova a saltare.');
	});

	it('inflects adjectives', () => {
		expect(story('Guarda, una (Aggettivo) (Animale)!', 'verde', 'cavallo')).toBe('Guarda, un verde cavallo!');
		expect(story('Un (Aggettivo) (Animale)', 'piccolo', 'mucca')).toBe('Una piccola mucca');
		expect(story('Un (Aggettivo) (Animale)', 'bello', 'albero')).toBe('Un bell’albero');
		expect(story('Un (Aggettivo) (Animale)', 'bello', 'scoiattolo')).toBe('Un bello scoiattolo');
		expect(story('La (Animale) era (Aggettivo).', 'mucca', 'rosso')).toBe('La mucca era rossa.');
		expect(story('(Animale) erano (Aggettivo).', 'gatti', 'rosso')).toBe('gatti erano rossi.');
		expect(story('La casa era (Aggettivo).', 'piccolo')).toBe('La casa era piccola.');
		expect(story('I gatti erano (Aggettivo).', 'nero')).toBe('I gatti erano neri.');
		expect(story('Il gatto (Aggettivo).', 'nero')).toBe('Il gatto nero.');
		expect(story('Lui era (Aggettivo).', 'alto')).toBe('Lui era alto.');
	});

	it('handles hard plurals, stressed -ìa and plurals of -a nouns', () => {
		expect(pluralOf('psicologo')).toBe('psicologi');
		expect(pluralOf('dialogo')).toBe('dialoghi');
		expect(pluralOf('medico')).toBe('medici');
		expect(pluralOf('allergia')).toBe('allergie');
		expect(pluralOf('arancia')).toBe('arance');
		expect(adjectiveForm('simpatico', 'f', true)).toBe('simpatiche');
		expect(adjectiveForm('bianco', 'f', true)).toBe('bianche');
		expect(adjectiveForm('lungo', 'f', true)).toBe('lunghe');
		expect(adjectiveForm('greco', 'm', true)).toBe('greci');
		expect(genderOf('posti')).toBe('m');
		expect(genderOf('arance')).toBe('f');
		expect(genderOf('valigie')).toBe('f');
		expect(genderOf('ali')).toBe('f');
		expect(genderOf('orecchie')).toBe('f');
	});

	it('fixes the article for the answers players type', () => {
		expect(story('Vedo un (Sostantivo).', 'arance')).toBe('Vedo delle arance.');
		expect(story('Vedo un (Sostantivo).', 'posti')).toBe('Vedo dei posti.');
		expect(story('Vedo il (Sostantivo).', 'iodio')).toBe('Vedo lo iodio.');
		expect(story('Vedo un (Sostantivo).', 'pesce')).toBe('Vedo un pesce.');
		expect(story('Il mio (Sostantivo) è qui.', 'la casa')).toBe('La casa è qui.');
		expect(story('Un (Sostantivo) è qui.', 'il gatto')).toBe('Il gatto è qui.');
		expect(story('Al (Luogo) si va.', 'il parco')).toBe('Al parco si va.');
		expect(story('Ci vediamo il (Giorno della settimana).', 'domenica')).toBe('Ci vediamo la domenica.');
		expect(story('Balla il (Ballo).', 'tarantella')).toBe('Balla la tarantella.');
		expect(story('Adora il (Hobby).', 'yoga')).toBe('Adora lo yoga.');
	});

	it('drops the article for a singular relative after a possessive, and adds it in the plural', () => {
		expect(story('Lo dico al mio (Parente).', 'zia')).toBe('Lo dico a mia zia.');
		expect(story('Il suo (Parente) dorme.', 'fratello')).toBe('Suo fratello dorme.');
		expect(story('Il mio (Parente) dorme.', 'mamma')).toBe('La mia mamma dorme.');
		expect(story('Lo dico a mio (Parente).', 'cugini')).toBe('Lo dico ai miei cugini.');
		expect(story('La loro (Parente) dorme.', 'zia')).toBe('La loro zia dorme.');
	});

	it('uses ad/ed but not od', () => {
		expect(story('(Nome) e (Nome 2) o (Nome 3).', 'Anna', 'Elena', 'Olga')).toBe('Anna ed Elena o Olga.');
	});

	it('agrees adjectives with an unknown noun from its determiner, and comparatives too', () => {
		expect(story('Una lepre molto (Aggettivo).', 'stanco')).toBe('Una lepre molto stanca.');
		expect(story('Delle mutande (Colore).', 'giallo')).toBe('Delle mutande gialle.');
		expect(story('La casa era (Comparativo).', 'più vecchio')).toBe('La casa era più vecchia.');
	});

	it('leaves unanswered blanks alone', () => {
		expect(story('Un (Aggettivo) gatto.')).toBe('Un Aggettivo gatto.');
	});
});
