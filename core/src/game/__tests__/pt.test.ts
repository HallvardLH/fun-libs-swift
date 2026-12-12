import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { adjectiveForm, genderOf, isPlural, joinDeterminer, pluralOf, readDeterminer } from '../pt/inflect';
import { bare, CATEGORIES, NOUNS } from '../pt/words';

const ptLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'pt' });
const fills = (key: string) => CATEGORIES[key].words.map(bare);
const story = (text: string, ...answers: string[]) => storyText(ptLib(text), answers);

describe('Portuguese nouns', () => {
	it.each([
		['gato', 'gatos'],
		['maçã', 'maçãs'],
		['limão', 'limões'],
		['pão', 'pães'],
		['cão', 'cães'],
		['mão', 'mãos'],
		['irmão', 'irmãos'],
		['avião', 'aviões'],
		['animal', 'animais'],
		['papel', 'papéis'],
		['pastel', 'pastéis'],
		['azul', 'azuis'],
		['lençol', 'lençóis'],
		['funil', 'funis'],
		['pinguim', 'pinguins'],
		['flor', 'flores'],
		['luz', 'luzes'],
		['avestruz', 'avestruzes'],
		['mês', 'meses'],
		['país', 'países'],
		['português', 'portugueses'],
		['lápis', 'lápis'],
		['arco-íris', 'arco-íris'],
		['guarda-chuva', 'guarda-chuvas'],
		['couve-flor', 'couves-flores'],
		['café', 'cafés'],
		['robô', 'robôs'],
		['avó', 'avós'],
		['pardal', 'pardais'],
	])('%s → %s', (word, plural) => expect(pluralOf(word)).toBe(plural));

	it('makes a plural of every wand noun that reads as one', () => {
		for (const word of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words.map(bare) : []))) {
			const plural = pluralOf(word);
			expect(plural).toMatch(/^[a-zàáâãçéêíóôõúü-]+$/);
			if (plural !== word) expect(isPlural(plural)).toBe(true);
		}
	});

	it('has a gender for every wand noun', () => {
		for (const entry of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : []))) expect(entry).toMatch(/^.+:[mfc]$/);
		expect(Object.keys(NOUNS).length).toBeGreaterThan(300);
	});

	it('knows genders, from the list and from endings', () => {
		expect(genderOf('casa')).toBe('f');
		expect(genderOf('gato')).toBe('m');
		expect(genderOf('dia')).toBe('m');
		expect(genderOf('mão')).toBe('f');
		expect(genderOf('canção')).toBe('f');
		expect(genderOf('felicidade')).toBe('f');
		expect(genderOf('coração')).toBe('m');
		expect(genderOf('opinião')).toBeNull();
		expect(genderOf('dentista')).toBe('c');
		expect(genderOf('viagem')).toBe('f');
		expect(genderOf('gatos')).toBe('m');
		expect(genderOf('limões')).toBe('m');
		expect(genderOf('animais')).toBe('m');
		expect(genderOf('flores')).toBe('f');
		expect(genderOf('tarte de maçã')).toBe('f');
		expect(genderOf('xyzzy')).toBeNull();
	});

	it('spots plurals', () => {
		for (const w of ['gatos', 'casas', 'limões', 'animais', 'flores', 'maçãs']) expect(isPlural(w)).toBe(true);
		for (const w of ['gato', 'casa', 'lápis', 'país', 'mês', 'pires', 'ônibus', 'dois']) expect(isPlural(w)).toBe(false);
	});
});

describe('Portuguese determiners and adjectives', () => {
	it('matches a determiner and joins prepositions', () => {
		const join = (word: string, gender: 'm' | 'f' | null, plural: boolean | null, prep?: string) => joinDeterminer(readDeterminer(word, prep)!, gender, plural);
		expect(join('um', 'f', false)).toBe('uma');
		expect(join('uma', 'm', false)).toBe('um');
		expect(join('o', 'f', true)).toBe('as');
		expect(join('um', null, true)).toBe('uns');
		expect(join('uma', null, true)).toBe('umas');
		expect(join('ao', 'f', false)).toBe('à');
		expect(join('ao', 'f', true)).toBe('às');
		expect(join('do', 'f', false)).toBe('da');
		expect(join('no', 'f', false)).toBe('na');
		expect(join('no', 'm', true)).toBe('nos');
		expect(join('pelo', 'f', false)).toBe('pela');
		expect(join('o', 'f', false, 'em')).toBe('na');
		expect(join('um', 'f', false, 'em')).toBe('em uma');
		expect(join('num', 'f', false)).toBe('numa');
		expect(join('meu', 'f', false)).toBe('minha');
		expect(join('este', 'f', true)).toBe('estas');
		expect(join('dois', 'f', true)).toBe('duas');
		expect(join('vários', 'f', true)).toBe('várias');
		expect(readDeterminer('mais')).toBeNull();
	});

	it.each<[string, 'm' | 'f', boolean, string]>([
		['vermelho', 'f', false, 'vermelha'],
		['vermelho', 'm', true, 'vermelhos'],
		['vermelho', 'f', true, 'vermelhas'],
		['grande', 'f', false, 'grande'],
		['grande', 'f', true, 'grandes'],
		['feliz', 'm', true, 'felizes'],
		['azul', 'f', true, 'azuis'],
		['bom', 'f', false, 'boa'],
		['bom', 'm', true, 'bons'],
		['mau', 'f', false, 'má'],
		['encantador', 'f', false, 'encantadora'],
		['encantador', 'm', true, 'encantadores'],
		['português', 'f', false, 'portuguesa'],
		['português', 'm', true, 'portugueses'],
		['melhor', 'f', true, 'melhores'],
		['fácil', 'm', true, 'fáceis'],
		['cinza', 'f', false, 'cinza'],
		['superlativo', 'f', false, 'superlativa'],
	])('%s (%s, plural %s) → %s', (word, gender, plural, expected) => expect(adjectiveForm(word, gender, plural)).toBe(expected));
});

describe('Portuguese blanks', () => {
	it('explains the word types the editor and the AI use', () => {
		for (const label of ['Adjetivo', 'Substantivo', 'Substantivo no plural', 'Verbo', 'Verbo no passado', 'Advérbio', 'Nome', 'Lugar', 'Animal', 'Comida', 'Bebida', 'Emoção', 'Profissão', 'Som', 'Roupa', 'Clima', 'Número', 'Super-herói', 'Personagem histórica', 'Instrumento', 'Material']) {
			expect(getPromptDescription(label, 'pt')).not.toBe('');
			expect(getPromptFill(label, 'pt')).not.toBe('');
		}
	});

	it('reads labels the way people write them', () => {
		expect(getPromptDescription('Nome 1', 'pt')).toBe(CATEGORIES.nome.hint);
		expect(getPromptDescription('Nome feminino', 'pt')).toBe(CATEGORIES['nome feminino'].hint);
		expect(getPromptDescription('Nome de menina', 'pt')).toBe(CATEGORIES['nome feminino'].hint);
		expect(getPromptDescription('Nome de um rapaz', 'pt')).toBe(CATEGORIES['nome masculino'].hint);
		expect(getPromptDescription('Apelido', 'pt')).toBe(CATEGORIES['nome de família'].hint);
		expect(getPromptDescription('Sobrenome', 'pt')).toBe(CATEGORIES['nome de família'].hint);
		expect(getPromptDescription('Nome de família', 'pt')).toBe(CATEGORIES['nome de família'].hint);
		expect(getPromptDescription('Nome de família 1', 'pt')).toBe(CATEGORIES['nome de família'].hint);
		expect(getPromptDescription('Família', 'pt')).toBe(CATEGORIES.familiar.hint);
		expect(getPromptDescription('Nome de um animal', 'pt')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('O teu animal favorito', 'pt')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('Um animal marinho', 'pt')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('Emocao', 'pt')).toBe(CATEGORIES.emoção.hint);
		expect(getPromptDescription('Peça de roupa', 'pt')).toBe(CATEGORIES.roupa.hint);
		expect(getPromptDescription('Desporto', 'pt')).toBe(CATEGORIES.modalidade.hint);
		expect(getPromptDescription('Esporte', 'pt')).toBe(CATEGORIES.modalidade.hint);
		expect(getPromptDescription('Cômodo', 'pt')).toBe(CATEGORIES['divisão da casa'].hint);
		expect(getPromptDescription('Verbo no particípio', 'pt')).toBe(CATEGORIES['verbo no particípio'].hint);
		expect(getPromptDescription('Quantidade de tempo', 'pt')).toBe(CATEGORIES.duração.hint);
		expect(getPromptDescription('Animal', 'pt')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('Cat', 'pt')).toBe('');
		expect(getPromptDescription('Xyzzy', 'pt')).toBe('');
	});

	it('says which form a plural blank wants', () => {
		expect(getPromptDescription('Animal no plural', 'pt')).toBe('Um animal. No plural, como elefantes, vacas e cavalos.');
		expect(getPromptDescription('Animais', 'pt')).toMatch(/No plural/);
		expect(getPromptDescription('Partes do corpo', 'pt')).toMatch(/No plural/);
	});

	it('gives wand words in the asked form', () => {
		expect(fills('animal')).toContain(getPromptFill('Animal', 'pt'));
		expect(fills('animal').map(pluralOf)).toContain(getPromptFill('Animal no plural', 'pt'));
		expect(fills('animal').map(pluralOf)).toContain(getPromptFill('Animais', 'pt'));
		expect(fills('verbo no passado')).toContain(getPromptFill('Verbo no passado', 'pt'));
		expect(getPromptFill('Xyzzy', 'pt')).toBe('');
	});

	it('keeps the verb lists in step', () => {
		const lengths = ['verbo', 'verbo no presente', 'verbo no passado', 'verbo no particípio'].map((k) => CATEGORIES[k].words.length);
		expect(new Set(lengths).size).toBe(1);
		expect(CATEGORIES['verbo no particípio'].words.every((w) => /(ado|ido)$/.test(w))).toBe(true);
		expect(CATEGORIES.verbo.words.every((w) => /r$/.test(w))).toBe(true);
	});

	it('keeps English stories on the English rules', () => {
		expect(getPromptDescription('Adjective')).toBe('A word that describes something.');
		expect(getPromptDescription('Adjetivo')).not.toBe(CATEGORIES.adjetivo.hint);
	});
});

describe('Portuguese finished stories', () => {
	it('fixes the article before a noun it knows', () => {
		expect(story('Comi um (Substantivo).', 'maçã')).toBe('Comi uma maçã.');
		expect(story('Uma (Animal) entrou.', 'cão')).toBe('Um cão entrou.');
		expect(story('Vi o (Substantivo).', 'lua')).toBe('Vi a lua.');
		expect(story('Vi os (Substantivo).', 'gato')).toBe('Vi o gato.');
		expect(story('Vi uns (Animal).', 'vaca')).toBe('Vi uma vaca.');
		expect(story('Vi um (Substantivo).', 'xyzzy')).toBe('Vi um xyzzy.');
		expect(story('Vi um (Substantivo).', 'astronauta')).toBe('Vi um astronauta.');
		expect(story('Vi uma (Profissão).', 'astronauta')).toBe('Vi uma astronauta.');
		expect(story('Vi o meu (Animal).', 'vaca')).toBe('Vi a minha vaca.');
		expect(story('Fui no meu (Lugar).', 'praia')).toBe('Fui na minha praia.');
		expect(story('Vi meu (Animal).', 'vaca')).toBe('Vi minha vaca.');
	});

	it('follows the number too', () => {
		expect(story('Vi um (Animal).', 'gatos')).toBe('Vi uns gatos.');
		expect(story('Vi o (Animal no plural).', 'vacas')).toBe('Vi as vacas.');
		expect(story('Vi um (Substantivo no plural).', 'luzes')).toBe('Vi umas luzes.');
		expect(story('Vi um (Animal).', 'cães')).toBe('Vi uns cães.');
	});

	it('joins prepositions and articles', () => {
		expect(story('Fui ao (Lugar).', 'parque')).toBe('Fui ao parque.');
		expect(story('Fui ao (Lugar).', 'praia')).toBe('Fui à praia.');
		expect(story('Vim do (Lugar).', 'praia')).toBe('Vim da praia.');
		expect(story('Estou no (Lugar).', 'praia')).toBe('Estou na praia.');
		expect(story('Passei pelo (Lugar).', 'farmácia')).toBe('Passei pela farmácia.');
		expect(story('Fui ao (Lugar).', 'aeroportos')).toBe('Fui aos aeroportos.');
		expect(story('Fui ao (Lugar).', 'a praia')).toBe('Fui à praia.');
		expect(story('Estou no (Lugar).', 'o parque')).toBe('Estou no parque.');
		expect(story('Estou em (Lugar).', 'a praia')).toBe('Estou na praia.');
		expect(story('Falei com o (Lugar).', 'a praia')).toBe('Falei com a praia.');
		expect(story('Estou em um (Lugar).', 'praia')).toBe('Estou em uma praia.');
		expect(story('Estou num (Lugar).', 'praia')).toBe('Estou numa praia.');
	});

	it('reads a plain "a" after a verb of motion as the preposition', () => {
		expect(story('Fui a (Lugar).', 'praia')).toBe('Fui à praia.');
		expect(story('Fui a (Lugar).', 'parque')).toBe('Fui ao parque.');
		expect(story('Fui a (Lugar).', 'a praia')).toBe('Fui à praia.');
		expect(story('Chegou a (Lugar).', 'aeroportos')).toBe('Chegou aos aeroportos.');
		expect(story('Comi a (Substantivo).', 'maçã')).toBe('Comi a maçã.');
		expect(story('Comi a (Substantivo).', 'queijo')).toBe('Comi o queijo.');
	});

	it('gives adjectives after a masculine or feminine name their gender', () => {
		expect(story('(Nome feminino) estava (Adjetivo).', 'Ana', 'cansado')).toBe('Ana estava cansada.');
		expect(story('(Nome masculino) estava muito (Adjetivo).', 'João', 'cansado')).toBe('João estava muito cansado.');
		expect(story('(Nome) estava (Adjetivo).', 'Ana', 'cansado')).toBe('Ana estava cansado.');
	});

	it('makes adjective blanks follow the noun', () => {
		expect(story('Vi uma (Adjetivo) (Animal).', 'pequeno', 'cão')).toBe('Vi um pequeno cão.');
		expect(story('Vi um (Adjetivo) (Animal).', 'pequeno', 'vaca')).toBe('Vi uma pequena vaca.');
		expect(story('Vi um (Animal) (Adjetivo).', 'cão', 'pequeno')).toBe('Vi um cão pequeno.');
		expect(story('Vi um (Animal) (Adjetivo).', 'vaca', 'pequeno')).toBe('Vi uma vaca pequena.');
		expect(story('Vi um (Adjetivo) (Adjetivo) (Animal).', 'grande', 'vermelho', 'vaca')).toBe('Vi uma grande vermelha vaca.');
		expect(story('Vi um (Adjetivo) e (Adjetivo) (Animal).', 'vermelho', 'branco', 'vaca')).toBe('Vi uma vermelha e branca vaca.');
		expect(story('Vi um (Animal) (Adjetivo) e (Adjetivo).', 'vaca', 'vermelho', 'branco')).toBe('Vi uma vaca vermelha e branca.');
		expect(story('Vi uns (Animal no plural) (Adjetivo).', 'vacas', 'vermelho')).toBe('Vi umas vacas vermelhas.');
		expect(story('Vi o (Animal) muito (Adjetivo).', 'gato', 'feliz')).toBe('Vi o gato muito feliz.');
		expect(story('O (Animal) estava (Adjetivo).', 'vaca', 'cansado')).toBe('A vaca estava cansada.');
		expect(story('Os (Animal no plural) estavam muito (Adjetivo).', 'vacas', 'cansado')).toBe('As vacas estavam muito cansadas.');
		expect(story('Fui ao (Adjetivo) (Lugar).', 'velho', 'praia')).toBe('Fui à velha praia.');
	});

	it('makes adjective blanks follow the noun written in the story', () => {
		expect(story('Uma (Adjetivo) casa.', 'pequeno')).toBe('Uma pequena casa.');
		expect(story('Os (Adjetivo) gatos.', 'preto')).toBe('Os pretos gatos.');
		expect(story('As (Adjetivo) casas.', 'grande')).toBe('As grandes casas.');
		expect(story('A casa era (Adjetivo).', 'velho')).toBe('A casa era velha.');
		expect(story('Os cães estavam muito (Adjetivo).', 'cansado')).toBe('Os cães estavam muito cansados.');
		expect(story('A casa (Adjetivo) da Ana.', 'velho')).toBe('A casa velha da Ana.');
		expect(story('Ela estava (Adjetivo).', 'cansado')).toBe('Ela estava cansado.');
	});

	it('leaves unanswered blanks alone', () => {
		expect(story('Uma (Adjetivo) casa.')).toBe('Uma Adjetivo casa.');
	});

	it('does not apply the English or Spanish rules', () => {
		const asLanguage = (language: 'en' | 'es') => storyText({ ...parseTextToLib('Vi um (Animal).'), language_code: language }, ['vaca']);
		expect(asLanguage('en')).toBe('Vi um vaca.');
		expect(asLanguage('es')).toBe('Vi um vaca.');
	});
});
