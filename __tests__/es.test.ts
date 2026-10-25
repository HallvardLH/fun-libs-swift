import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { adjectiveForm, determinerFor, genderOf, isPlural, pluralOf } from '../es/inflect';
import { bare, CATEGORIES, NOUNS } from '../es/words';

const esLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'es' });
const fills = (key: string) => CATEGORIES[key].words.map(bare);
const story = (text: string, ...answers: string[]) => storyText(esLib(text), answers);

describe('Spanish nouns', () => {
	it.each([
		['ardilla', 'ardillas'],
		['perro', 'perros'],
		['elefante', 'elefantes'],
		['ratón', 'ratones'],
		['corazón', 'corazones'],
		['delfín', 'delfines'],
		['sartén', 'sartenes'],
		['luz', 'luces'],
		['pez', 'peces'],
		['lápiz', 'lápices'],
		['mujer', 'mujeres'],
		['papel', 'papeles'],
		['árbol', 'árboles'],
		['hámster', 'hámsteres'],
		['tenedor', 'tenedores'],
		['autobús', 'autobuses'],
		['país', 'países'],
		['mes', 'meses'],
		['tos', 'toses'],
		['café', 'cafés'],
		['mamá', 'mamás'],
		['menú', 'menús'],
		['kiwi', 'kiwis'],
		['robot', 'robots'],
		['avestruz', 'avestruces'],
		['joven', 'jóvenes'],
		['paraguas', 'paraguas'],
		['lunes', 'lunes'],
		['rascacielos', 'rascacielos'],
		['saltamontes', 'saltamontes'],
		['sacacorchos', 'sacacorchos'],
		['algodón de azúcar', 'algodones de azúcar'],
	])('%s → %s', (word, plural) => expect(pluralOf(word)).toBe(plural));

	it('makes a plural of every wand noun that reads as one', () => {
		for (const word of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words.map(bare) : []))) {
			const plural = pluralOf(word);
			expect(plural).toMatch(/^[a-záéíóúüñ]+$/);
			if (!['paraguas', 'rascacielos', 'rompecabezas', 'saltamontes'].includes(word)) if (!(isPlural(plural) || plural === word)) throw new Error(`${word} → ${plural}`);
		}
	});

	it('knows genders, from the list and from endings', () => {
		expect(genderOf('casa')).toBe('f');
		expect(genderOf('perro')).toBe('m');
		expect(genderOf('día')).toBe('m');
		expect(genderOf('mano')).toBe('f');
		expect(genderOf('canción')).toBe('f');
		expect(genderOf('felicidad')).toBe('f');
		expect(genderOf('avión')).toBe('m');
		expect(genderOf('unión')).toBeNull();
		expect(genderOf('astronauta')).toBe('c');
		expect(genderOf('pista')).toBe('f');
		expect(genderOf('gatos')).toBe('m');
		expect(genderOf('ratones')).toBe('m');
		expect(genderOf('luces')).toBe('f');
		expect(genderOf('tarta de manzana')).toBe('f');
		expect(genderOf('blorpe')).toBeNull();
	});

	it('guesses the gender of nouns that end in a consonant or a stressed vowel', () => {
		for (const w of ['animal', 'collar', 'celular', 'lugar', 'jardín', 'champú', 'chef', 'club', 'robot', 'hot dog', 'Pikachu', 'rinoceronte', 'gorila', 'césped', 'disfraz']) expect([w, genderOf(w)]).toEqual([w, 'm']);
		for (const w of ['cárcel', 'señal', 'imagen', 'razón', 'bici', 'pared', 'cancion', 'fuente', 'nariz']) expect([w, genderOf(w)]).toEqual([w, 'f']);
		expect(genderOf('lentes')).toBe('m');
		expect(genderOf('canciones')).toBe('f');
		expect(genderOf('animales')).toBe('m');
	});

	it('has a gender for every wand noun', () => {
		for (const entry of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : []))) expect(entry).toMatch(/^.+:[mfc]$/);
		expect(Object.keys(NOUNS).length).toBeGreaterThan(300);
	});

	it('spots plurals', () => {
		for (const w of ['gatos', 'casas', 'ratones', 'luces', 'tijeras', 'sofás', 'robots']) expect(isPlural(w)).toBe(true);
		for (const w of ['gato', 'casa', 'lunes', 'autobús', 'país', 'crisis', 'paraguas', 'mes', 'tos', 'tenis', 'dios']) expect(isPlural(w)).toBe(false);
	});
});

describe('Spanish determiners and adjectives', () => {
	it('matches a determiner to a noun', () => {
		expect(determinerFor('un', 'f', false)).toBe('una');
		expect(determinerFor('una', 'm', false)).toBe('un');
		expect(determinerFor('el', 'f', true)).toBe('las');
		expect(determinerFor('un', null, true)).toBe('unos');
		expect(determinerFor('una', null, true)).toBe('unas');
		expect(determinerFor('la', 'f', false, true)).toBe('el');
		expect(determinerFor('esta', 'f', false, true)).toBe('esta');
		expect(determinerFor('algún', 'f', false)).toBe('alguna');
		expect(determinerFor('mi', 'f', false)).toBeNull();
	});

	it.each<[string, 'm' | 'f', boolean, string]>([
		['rojo', 'f', false, 'roja'],
		['rojo', 'm', true, 'rojos'],
		['rojo', 'f', true, 'rojas'],
		['grande', 'f', false, 'grande'],
		['grande', 'f', true, 'grandes'],
		['feliz', 'm', true, 'felices'],
		['azul', 'f', true, 'azules'],
		['gris', 'm', true, 'grises'],
		['trabajador', 'f', false, 'trabajadora'],
		['gruñón', 'f', false, 'gruñona'],
		['gruñón', 'm', true, 'gruñones'],
		['francés', 'f', false, 'francesa'],
		['francés', 'm', true, 'franceses'],
		['marrón', 'f', false, 'marrón'],
		['mejor', 'f', true, 'mejores'],
		['rosa', 'm', true, 'rosas'],
		['dulcísimo', 'f', false, 'dulcísima'],
		['joven', 'm', true, 'jóvenes'],
		['español', 'f', false, 'española'],
		['grandote', 'f', false, 'grandota'],
		['multicolor', 'f', false, 'multicolor'],
		['multicolor', 'f', true, 'multicolores'],
	])('%s (%s, plural %s) → %s', (word, gender, plural, expected) => expect(adjectiveForm(word, gender, plural)).toBe(expected));

	it('shortens before a masculine singular noun', () => {
		expect(adjectiveForm('bueno', 'm', false, true)).toBe('buen');
		expect(adjectiveForm('bueno', 'f', false, true)).toBe('buena');
		expect(adjectiveForm('grande', 'f', false, true)).toBe('gran');
		expect(adjectiveForm('grande', 'm', true, true)).toBe('grandes');
		expect(adjectiveForm('malo', 'm', false)).toBe('malo');
	});
});

describe('Spanish blanks', () => {
	it('explains the word types the editor and the AI use', () => {
		for (const label of ['Adjetivo', 'Sustantivo', 'Sustantivo en plural', 'Verbo', 'Verbo en pasado', 'Verbo en gerundio', 'Adverbio', 'Nombre', 'Lugar', 'Animal', 'Comida', 'Bebida', 'Emoción', 'Profesión', 'Sonido', 'Prenda', 'Clima', 'Número', 'Superhéroe', 'Personaje histórico', 'Instrumento', 'Material']) {
			expect(getPromptDescription(label, 'es')).not.toBe('');
			expect(getPromptFill(label, 'es')).not.toBe('');
		}
	});

	it('reads labels the way people write them', () => {
		expect(getPromptDescription('Nombre 1', 'es')).toBe(CATEGORIES.nombre.hint);
		expect(getPromptDescription('Nombre de niña', 'es')).toBe(CATEGORIES['nombre de niña'].hint);
		expect(getPromptDescription('Nombre de un niño', 'es')).toBe(CATEGORIES['nombre de niño'].hint);
		expect(getPromptDescription('Nombre de un animal', 'es')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('Tu animal favorito', 'es')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('Un animal marino', 'es')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('Emocion', 'es')).toBe(CATEGORIES.emoción.hint);
		expect(getPromptDescription('Prenda de vestir', 'es')).toBe(CATEGORIES.prenda.hint);
		expect(getPromptDescription('Verbo -ando', 'es')).toBe(CATEGORIES['verbo en gerundio'].hint);
		expect(getPromptDescription('Verbo en participio', 'es')).toBe(CATEGORIES['verbo en participio'].hint);
		expect(getPromptDescription('Verbo que termina en -ó', 'es')).toBe(CATEGORIES.verbo.hint);
		expect(getPromptDescription('Cantidad de tiempo', 'es')).toBe(CATEGORIES.duración.hint);
		expect(getPromptDescription('Animal', 'es')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('Cat', 'es')).toBe('');
		expect(getPromptDescription('Xyzzy', 'es')).toBe('');
	});

	it('says which form a plural blank wants', () => {
		expect(getPromptDescription('Animal en plural', 'es')).toBe('Un animal. En plural, como elefantes, vacas y caballos.');
		expect(getPromptDescription('Animales', 'es')).toMatch(/En plural/);
		expect(getPromptDescription('Partes del cuerpo', 'es')).toMatch(/En plural/);
	});

	it('gives wand words in the asked form', () => {
		expect(fills('animal')).toContain(getPromptFill('Animal', 'es'));
		expect(fills('animal').map(pluralOf)).toContain(getPromptFill('Animal en plural', 'es'));
		expect(fills('animal').map(pluralOf)).toContain(getPromptFill('Animales', 'es'));
		expect(fills('verbo en pasado')).toContain(getPromptFill('Verbo en pasado', 'es'));
		expect(fills('animal')).toContain(getPromptFill('Cat'.replace('Cat', 'Animal'), 'es'));
		expect(getPromptFill('Xyzzy', 'es')).toBe('');
	});

	it('keeps the verb lists in step', () => {
		const lengths = ['verbo', 'verbo en presente', 'verbo en pasado', 'verbo en gerundio', 'verbo en participio'].map((k) => CATEGORIES[k].words.length);
		expect(new Set(lengths).size).toBe(1);
		expect(CATEGORIES['verbo en gerundio'].words.every((w) => /(ando|iendo|yendo)$/.test(w))).toBe(true);
		expect(CATEGORIES['verbo en participio'].words.every((w) => /(ado|ído|ido)$/.test(w))).toBe(true);
	});

	it('keeps English stories on the English rules', () => {
		expect(getPromptDescription('Adjective')).toBe('A word that describes something.');
		expect(getPromptDescription('Adjetivo')).not.toBe(CATEGORIES.adjetivo.hint);
	});
});

describe('Spanish finished stories', () => {
	it('fixes the article before a noun it knows', () => {
		expect(story('Comí un (Sustantivo).', 'manzana')).toBe('Comí una manzana.');
		expect(story('Una (Animal) entró.', 'perro')).toBe('Un perro entró.');
		expect(story('Vi el (Sustantivo).', 'luna')).toBe('Vi la luna.');
		expect(story('Vi los (Sustantivo).', 'gato')).toBe('Vi el gato.');
		expect(story('Vi unos (Animal).', 'ardilla')).toBe('Vi una ardilla.');
		expect(story('Vi un (Sustantivo).', 'xyzzy')).toBe('Vi un xyzzy.');
		expect(story('Vi un (Sustantivo).', 'astronauta')).toBe('Vi un astronauta.');
		expect(story('Vi una (Profesión).', 'astronauta')).toBe('Vi una astronauta.');
	});

	it('follows the number too', () => {
		expect(story('Vi un (Animal).', 'gatos')).toBe('Vi unos gatos.');
		expect(story('Vi las (Animal en plural).', 'perro')).toBe('Vi los perro.');
		expect(story('Vi el (Animal en plural).', 'ardillas')).toBe('Vi las ardillas.');
		expect(story('Vi un (Sustantivo en plural).', 'luces')).toBe('Vi unas luces.');
	});

	it('uses el before a feminine noun that starts with a stressed a', () => {
		expect(story('Bebí la (Bebida).', 'agua')).toBe('Bebí el agua.');
		expect(story('Vi un (Ave).', 'águila')).toBe('Vi un águila.');
		expect(story('Vi unas (Ave).', 'águila')).toBe('Vi un águila.');
		expect(story('Bebí el (Bebida).', 'agua')).toBe('Bebí el agua.');
		expect(story('Bebí el (Bebida).', 'leche')).toBe('Bebí la leche.');
	});

	it('contracts a/de with el', () => {
		expect(story('Fui a (Lugar).', 'el parque')).toBe('Fui al parque.');
		expect(story('Vengo de (Lugar).', 'el parque')).toBe('Vengo del parque.');
		expect(story('Fui a (Lugar).', 'la playa')).toBe('Fui a la playa.');
		expect(story('Fuimos al (Sustantivo).', 'playa')).toBe('Fuimos a la playa.');
		expect(story('Fuimos al (Sustantivo).', 'parque')).toBe('Fuimos al parque.');
		expect(story('Salimos del (Sustantivo).', 'casa')).toBe('Salimos de la casa.');
		expect(story('Fui a la (Sustantivo).', 'parque')).toBe('Fui al parque.');
		expect(story('A (Lugar) fui.', 'el parque')).toBe('Al parque fui.');
	});

	it('makes adjective blanks follow the noun', () => {
		expect(story('Vi una (Adjetivo) (Animal).', 'pequeño', 'perro')).toBe('Vi un pequeño perro.');
		expect(story('Vi un (Adjetivo) (Animal).', 'pequeño', 'ardilla')).toBe('Vi una pequeña ardilla.');
		expect(story('Vi un (Animal) (Adjetivo).', 'perro', 'pequeño')).toBe('Vi un perro pequeño.');
		expect(story('Vi un (Animal) (Adjetivo).', 'ardilla', 'pequeño')).toBe('Vi una ardilla pequeña.');
		expect(story('Vi un (Adjetivo) (Adjetivo) (Animal).', 'grande', 'rojo', 'ardilla')).toBe('Vi una gran roja ardilla.');
		expect(story('Vi un (Adjetivo) y (Adjetivo) (Animal).', 'rojo', 'blanco', 'vaca')).toBe('Vi una roja y blanca vaca.');
		expect(story('Vi un (Animal) (Adjetivo) y (Adjetivo).', 'vaca', 'rojo', 'blanco')).toBe('Vi una vaca roja y blanca.');
		expect(story('Vi unos (Animal en plural) (Adjetivo).', 'ardillas', 'rojo')).toBe('Vi unas ardillas rojas.');
		expect(story('Vi el (Animal) muy (Adjetivo).', 'gato', 'feliz')).toBe('Vi el gato muy feliz.');
		expect(story('El (Animal) estaba (Adjetivo).', 'vaca', 'cansado')).toBe('La vaca estaba cansada.');
		expect(story('Los (Animal en plural) estaban muy (Adjetivo).', 'vacas', 'cansado')).toBe('Las vacas estaban muy cansadas.');
	});

	it('gives adjectives after a boy or girl name their gender', () => {
		expect(story('(Nombre de niña) estaba (Adjetivo).', 'Ana', 'cansado')).toBe('Ana estaba cansada.');
		expect(story('(Nombre de niño) estaba muy (Adjetivo).', 'Luis', 'cansado')).toBe('Luis estaba muy cansado.');
		expect(story('(Nombre) estaba (Adjetivo).', 'Ana', 'cansado')).toBe('Ana estaba cansado.');
	});

	it('makes adjective blanks follow the noun written in the story', () => {
		expect(story('Una (Adjetivo) casa.', 'pequeño')).toBe('Una pequeña casa.');
		expect(story('Un (Adjetivo) perro.', 'bueno')).toBe('Un buen perro.');
		expect(story('Una (Adjetivo) casa.', 'bueno')).toBe('Una buena casa.');
		expect(story('Los (Adjetivo) gatos.', 'negro')).toBe('Los negros gatos.');
		expect(story('Las (Adjetivo) casas.', 'grande')).toBe('Las grandes casas.');
		expect(story('La casa era (Adjetivo).', 'viejo')).toBe('La casa era vieja.');
		expect(story('Los perros estaban muy (Adjetivo).', 'cansado')).toBe('Los perros estaban muy cansados.');
		expect(story('La casa (Adjetivo) de Ana.', 'viejo')).toBe('La casa vieja de Ana.');
		expect(story('Ella estaba (Adjetivo).', 'cansado')).toBe('Ella estaba cansado.');
	});

	it("lets the player's own article win", () => {
		expect(story('Vi un (Sustantivo) hoy.', 'la luna')).toBe('Vi la luna hoy.');
		expect(story('Fuimos al (Sustantivo).', 'la playa')).toBe('Fuimos a la playa.');
	});

	it('reads "un poco" as an adverb, not an article', () => {
		expect(story('La sopa estaba un poco (Adjetivo).', 'frío')).toBe('La sopa estaba un poco fría.');
		expect(story('Siempre está un poco (Adjetivo), dice.', 'grande')).toBe('Siempre está un poco grande, dice.');
		expect(story('Es un (Adjetivo).', 'bueno')).toBe('Es un bueno.');
		expect(story('Es un (Adjetivo) perro.', 'bueno')).toBe('Es un buen perro.');
	});

	it('takes the gender from the article when the noun is unknown', () => {
		expect(story('Los debates son (Adjetivo).', 'fantástico')).toBe('Los debates son fantásticos.');
		expect(story('Las uniones estaban (Adjetivo).', 'cansado')).toBe('Las uniones estaban cansadas.');
	});

	it('uses el/un before a stressed a only right before the noun', () => {
		expect(story('Vi una (Adjetivo) (Bebida).', 'grande', 'agua')).toBe('Vi una gran agua.');
		expect(story('Vi un (Adjetivo) (Ave).', 'blanco', 'águila')).toBe('Vi una blanca águila.');
		expect(story('Vi una (Ave).', 'águila')).toBe('Vi un águila.');
	});

	it('makes "todo" follow the article', () => {
		expect(story('Se comió todo el (Fruta).', 'manzana')).toBe('Se comió toda la manzana.');
		expect(story('Se comió todos los (Fruta en plural).', 'uvas')).toBe('Se comió todas las uvas.');
		expect(story('Lavó todas sus (Prenda en plural).', 'calcetines')).toBe('Lavó todas sus calcetines.');
	});

	it('keeps adjective answers that are phrases', () => {
		expect(story('Vi una casa (Adjetivo).', 'de color rojo')).toBe('Vi una casa de color rojo.');
		expect(story('Vi unas casas (Adjetivo).', 'a rayas')).toBe('Vi unas casas a rayas.');
	});

	it("lowercases the player's own capitalised article mid-sentence, but not a title", () => {
		expect(story('Vi (Animal) en la calle.', 'El perro')).toBe('Vi el perro en la calle.');
		expect(story('Fui a (Lugar).', 'El parque')).toBe('Fui al parque.');
		expect(story('(Lugar) estaba lleno.', 'El parque')).toBe('El parque estaba lleno.');
		expect(story('Fuimos a ver (Película).', 'El Rey León')).toBe('Fuimos a ver El Rey León.');
		expect(story('Fuimos a (Película).', 'El Rey León')).toBe('Fuimos a El Rey León.');
	});

	it('reads "Verbo (pasado)" as the past, not the participle', () => {
		expect(getPromptDescription('Verbo (pasado)', 'es')).toBe(CATEGORIES['verbo en pasado'].hint);
		expect(getPromptDescription('Verbo terminado en -ado', 'es')).toBe(CATEGORIES['verbo en participio'].hint);
		expect(getPromptDescription('Persona', 'es')).toBe(CATEGORIES.nombre.hint);
	});

	it('leaves unanswered blanks alone', () => {
		expect(story('Una (Adjetivo) casa.')).toBe('Una Adjetivo casa.');
	});

	it('does not apply the English or Norwegian rules', () => {
		expect(story('We saw a (Sustantivo).', 'apple')).toBe('We saw a apple.');
		expect(story('Jeg spiste en (Sustantivo).', 'eple')).toBe('Jeg spiste en eple.');
	});
});
