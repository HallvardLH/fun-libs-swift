// Portuguese word types for blanks: a hint for each and wand words in the form the blank asks for.
// The Portuguese is neutral, so one version works in Brazil and Portugal: the spelling of the 1990 agreement, words both
// countries use, no gerund (Brazil: "cantando", Portugal: "a cantar") and no "tu" or "você". Where each country has its own
// word, the lists hold both or leave it out.
// Nouns are written "word:gender" (m, f, or c for either, like "dentista") in their singular form; the gender lets the
// finished story fix o/a, um/uma, ao/à and the adjectives around them, and lets the wand give plurals.
import type { Gender } from './inflect';

export type Kind = 'noun' | 'adjective' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	/** What kind of word the answer is, so the story can agree with it. */
	kind: Kind;
	/** Wand words. Nouns carry their gender: "cão:m". Adjectives are masculine singular. */
	words: string[];
}

const make = (kind: Kind) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const noun = make('noun');
const adjective = make('adjective');
const other = make('other');

/**
 * Verb forms for the wand, one verb per row: infinitive, present (ele/ela), past (ele/ela) and past participle.
 * Every column of a row is the same verb, so the four word types read alike.
 */
const VERBS: [string, string, string, string][] = [
	['comer', 'come', 'comeu', 'comido'],
	['saltar', 'salta', 'saltou', 'saltado'],
	['dançar', 'dança', 'dançou', 'dançado'],
	['cantar', 'canta', 'cantou', 'cantado'],
	['correr', 'corre', 'correu', 'corrido'],
	['dormir', 'dorme', 'dormiu', 'dormido'],
	['nadar', 'nada', 'nadou', 'nadado'],
	['escalar', 'escala', 'escalou', 'escalado'],
	['gritar', 'grita', 'gritou', 'gritado'],
	['sussurrar', 'sussurra', 'sussurrou', 'sussurrado'],
	['espirrar', 'espirra', 'espirrou', 'espirrado'],
	['pontapear', 'pontapeia', 'pontapeou', 'pontapeado'],
	['atirar', 'atira', 'atirou', 'atirado'],
	['ressonar', 'ressona', 'ressonou', 'ressonado'],
	['chorar', 'chora', 'chorou', 'chorado'],
	['rir', 'ri', 'riu', 'rido'],
	['voar', 'voa', 'voou', 'voado'],
	['pedalar', 'pedala', 'pedalou', 'pedalado'],
	['tropeçar', 'tropeça', 'tropeçou', 'tropeçado'],
	['arrotar', 'arrota', 'arrotou', 'arrotado'],
	['chapinhar', 'chapinha', 'chapinhou', 'chapinhado'],
	['bocejar', 'boceja', 'bocejou', 'bocejado'],
	['ladrar', 'ladra', 'ladrou', 'ladrado'],
	['murmurar', 'murmura', 'murmurou', 'murmurado'],
	['acenar', 'acena', 'acenou', 'acenado'],
	['escorregar', 'escorrega', 'escorregou', 'escorregado'],
	['assobiar', 'assobia', 'assobiou', 'assobiado'],
	['aplaudir', 'aplaude', 'aplaudiu', 'aplaudido'],
	['trepar', 'trepa', 'trepou', 'trepado'],
	['abraçar', 'abraça', 'abraçou', 'abraçado'],
];
const verbs = (column: number) => VERBS.map((v) => v[column]).join(', ');

/** Keys are lowercase, as written in a story's blanks ("Substantivo" → "substantivo"); matching ignores accents. */
export const CATEGORIES: Record<string, Category> = {
	adjetivo: adjective('Uma palavra que descreve algo: grande, esquisito, pegajoso.', 'grande, pequeno, esquisito, zangado, doce, nojento, delicioso, assustador, bonito, azedo, tímido, preguiçoso, rápido, lento, pegajoso, viscoso, ridículo, gigante, minúsculo, engraçado, fantástico, molhado, seco, quente, frio, velho, novo, secreto, mágico, sujo, macio, duro, barulhento, faminto, cansado, fedorento, brilhante, redondo, plano, despenteado, encantador, monótono'),
	comparativo: other('Uma palavra que compara: maior, mais rápido, melhor.', 'maior, menor, mais esquisito, mais rápido, mais lento, mais engraçado, mais velho, mais assustado, mais doce, melhor, pior'),
	superlativo: adjective('Uma palavra no máximo: grandíssimo, rapidíssimo, esquisitíssimo.', 'grandíssimo, rapidíssimo, esquisitíssimo, lentíssimo, engraçadíssimo, deliciosíssimo, velhíssimo, bonzíssimo, malíssimo, docíssimo, simpaticíssimo'),
	cor: adjective('Uma cor: vermelho, verde, roxo.', 'vermelho, azul, verde, amarelo, rosa, roxo, laranja, preto, branco, turquesa, castanho, marrom, cinza'),
	emoção: adjective('Como alguém se sente: contente, triste, confuso.', 'contente, triste, zangado, assustado, confuso, orgulhoso, ciumento, envergonhado, nervoso, apaixonado, feliz, desiludido'),

	substantivo: noun('Uma coisa que se pode ver ou tocar: meia, bicicleta, ovo.', 'meia:f, guarda-chuva:m, escova:f, queijo:m, bicicleta:f, lâmpada:f, balão:m, almofada:f, caneca:f, garfo:m, chapéu:m, cadeira:f, chave:f, colher:f, cachecol:m, bule:m, telefone:m, espelho:m, ovo:m, quadro:m, janela:f, mapa:m, sapato:m, relógio:m, vassoura:f, frigideira:f, mochila:f, bola:f, salsicha:f, livro:m, balde:m, tesoura:f, pente:m, sabonete:m, toalha:f, cobertor:m, tapete:m, vela:f, carta:f, caixa:f, garrafa:f, saco:m, cesto:m'),
	animal: noun('Um animal: elefante, girafa, esquilo.', 'elefante:m, vaca:f, cavalo:m, porco:m, gato:m, cão:m, ovelha:f, lobo:m, urso:m, pinguim:m, girafa:f, crocodilo:m, raposa:f, esquilo:m, galinha:f, rã:f, hipopótamo:m, baleia:f, preguiça:f, camelo:m, macaco:m, golfinho:m, polvo:m, tartaruga:f, coelho:m, leão:m, tigre:m, zebra:f, canguru:m, panda:m, pato:m'),
	'animal de estimação': noun('Um animal para ter em casa: hamster, coelho, tartaruga.', 'hamster:m, coelho:m, periquito:m, tartaruga:f, gato:m, cão:m, canário:m, peixinho:m'),
	ave: noun('Uma ave: gaivota, coruja, papagaio.', 'gaivota:f, corvo:m, coruja:f, papagaio:m, pinguim:m, pardal:m, águia:f, avestruz:f, flamingo:m, galinha:f, pato:m, pombo:m, cisne:m'),
	peixe: noun('Um peixe: salmão, tubarão, atum.', 'salmão:m, atum:m, tubarão:m, truta:f, enguia:f, sardinha:f, bacalhau:m'),
	inseto: noun('Um bichinho: mosquito, formiga, borboleta.', 'mosquito:m, mosca:f, formiga:f, abelha:f, borboleta:f, aranha:f, joaninha:f, gafanhoto:m, vespa:f, barata:f, besouro:m, grilo:m'),
	criatura: noun('Um ser de conto ou da imaginação: dragão, duende, unicórnio.', 'troll:m, duende:m, dragão:m, unicórnio:m, fantasma:m, vampiro:m, sereia:f, fada:f, gigante:m, bruxa:f, esqueleto:m, mago:m, lobisomem:m'),
	comida: noun('Algo para comer: pizza, feijoada, bacalhau.', 'taco:m, pizza:f, hambúrguer:m, sopa:f, salada:f, lasanha:f, massa:f, pão:m, queijo:m, presunto:m, arroz:m, feijoada:f, bacalhau:m, pastel:m, croquete:m, torrada:f, cuscuz:m, frango:m, batata:f'),
	sobremesa: noun('Algo doce depois da refeição: gelado, pudim, bolo.', 'gelado:m, sorvete:m, pudim:m, bolo:m, brigadeiro:m, mousse:f, gelatina:f, crepe:m, waffle:m'),
	bebida: noun('Algo para beber: leite, limonada, chocolate.', 'leite:m, refrigerante:m, chocolate:m, sumo:m, suco:m, limonada:f, café:m, chá:m, água:f'),
	fruta: noun('Uma fruta: maçã, banana, morango.', 'maçã:f, banana:f, laranja:f, pera:f, kiwi:m, morango:m, ameixa:f, uva:f, melancia:f, limão:m, manga:f, cereja:f, melão:m, tangerina:f, abacate:m, framboesa:f, pêssego:m'),
	legume: noun('Um legume: cenoura, cebola, abóbora.', 'cenoura:f, cebola:f, pepino:m, tomate:m, milho:m, alface:f, espinafre:m, couve-flor:f, cogumelo:m, batata:f, ervilha:f, abóbora:f, beterraba:f, feijão:m'),
	profissão: noun('Um trabalho: médico, professor, astronauta.', 'médico:m, professor:m, bombeiro:m, polícia:c, carpinteiro:m, padeiro:m, astronauta:c, cabeleireiro:m, cozinheiro:m, piloto:c, dentista:c, eletricista:c, palhaço:m, bibliotecário:m, veterinário:m, agricultor:m, cantor:m, mágico:m, jardineiro:m, pintor:m, pescador:m'),
	roupa: noun('Algo que se veste: casaco, cachecol, gravata.', 'casaco:m, meia:f, cachecol:m, vestido:m, luva:f, bota:f, gravata:f, pijama:m, chapéu:m, saia:f, camisa:f, impermeável:m, sapato:m, sandália:f, cinto:m, boné:m'),
	'parte do corpo': noun('Uma parte do corpo: nariz, cotovelo, joelho.', 'nariz:m, cotovelo:m, joelho:m, orelha:f, queixo:m, umbigo:m, barriga:f, língua:f, dedo:m, cabeça:f, sobrancelha:f, tornozelo:m, axila:f, pé:m, mão:f, dente:m, cabelo:m, ombro:m, olho:m, boca:f, braço:m, perna:f, pescoço:m'),
	instrumento: noun('Um instrumento musical: guitarra, tuba, acordeão.', 'guitarra:f, violino:m, tambor:m, piano:m, flauta:f, tuba:f, triângulo:m, gaita:f, saxofone:m, trompete:m, banjo:m, acordeão:m, harpa:f, ukulele:m, cavaquinho:m, pandeiro:m'),
	material: noun('Do que algo é feito: madeira, plástico, ouro.', 'madeira:f, plástico:m, ouro:m, vidro:m, lã:f, cartão:m, pedra:f, borracha:f, chocolate:m, papel:m, algodão:m, metal:m, couro:m'),
	clima: noun('Como está o tempo: chuva, nevoeiro, tempestade.', 'chuva:f, neve:f, sol:m, nevoeiro:m, granizo:m, tempestade:f, trovão:m, vento:m, chuvisco:m, arco-íris:m, furacão:m, geada:f'),
	veículo: noun('Algo em que se anda: trator, submarino, foguete.', 'carro:m, trator:m, bicicleta:f, barco:m, avião:m, helicóptero:m, submarino:m, foguete:m, motocicleta:f, navio:m'),
	móvel: noun('Um móvel: sofá, estante, poltrona.', 'sofá:m, cadeira:f, mesa:f, cama:f, armário:m, estante:f, poltrona:f, banco:m, balcão:m'),
	brinquedo: noun('Algo com que brincar: boneca, ioiô, robô.', 'bola:f, boneca:f, pião:m, ioiô:m, carrinho:m, baralho:m, robô:m'),
	ferramenta: noun('Uma ferramenta: martelo, serra, alicate.', 'martelo:m, serra:f, alicate:m, machado:m, pá:f, serrote:m, régua:f'),
	'divisão da casa': noun('Uma divisão da casa: cozinha, sótão, varanda.', 'cozinha:f, sala:f, quarto:m, sótão:m, corredor:m, garagem:f, varanda:f, despensa:f, escritório:m'),
	edifício: noun('Um edifício: castelo, farol, cabana.', 'escola:f, igreja:f, castelo:m, cabana:f, farol:m, hospital:m, celeiro:m, torre:f, museu:m, estádio:m, palácio:m, arranha-céus:m'),
	lugar: noun('Um lugar: biblioteca, praia, piscina.', 'biblioteca:f, supermercado:m, parque:m, praia:f, cinema:m, escola:f, piscina:f, museu:m, aeroporto:m, padaria:f, floresta:f, lua:f, quintal:m, mercado:m, estação:f, jardim:m, farmácia:f, montanha:f'),
	modalidade: noun('Um desporto ou um jogo: futebol, xadrez, natação.', 'futebol:m, xadrez:m, golfe:m, natação:f, voleibol:m, ciclismo:m, surf:m, judo:m, atletismo:m'),
	doença: noun('Algo que faz adoecer: soluço, gripe, febre.', 'soluço:m, gripe:f, tosse:f, febre:f, varicela:f, alergia:f, enjoo:m, indigestão:f'),
	familiar: noun('Alguém da família: tia, avô, primo.', 'mãe:f, pai:m, tio:m, tia:f, avó:f, avô:m, primo:m, prima:f, irmão:m, irmã:f, madrinha:f, padrinho:m, sobrinho:m'),
	doce: noun('Algo doce para petiscar: chocolate, caramelo, bombom.', 'chocolate:m, caramelo:m, bombom:m, marshmallow:m, confeito:m'),

	verbo: other('Algo que se faz, como depois de «quer»: saltar, cantar, ressonar.', verbs(0)),
	'verbo no presente': other('Algo que alguém faz agora, para ele ou ela: salta, canta, ressona.', verbs(1)),
	'verbo no passado': other('Algo que alguém fez, para ele ou ela: saltou, cantou, ressonou.', verbs(2)),
	'verbo no particípio': other('Algo que já foi feito, como depois de «tem»: saltado, cantado, ressonado.', verbs(3)),
	advérbio: other('Como algo acontece: depressa, com cuidado, de repente.', 'depressa, devagar, com cuidado, de repente, em voz alta, em silêncio, felizmente, dramaticamente, desajeitadamente, elegantemente, em segredo, orgulhosamente, nervosamente, a toda a velocidade'),

	nome: other('Um nome: Ana, Pedro, Pipoca.', 'Ana, Pedro, Maria, João, Sofia, Miguel, Beatriz, Lucas, Laura, Gabriel, Carolina, Rafael, Bolinha, Pipoca'),
	'nome masculino': other('Um nome de homem ou de rapaz: João, Pedro, Miguel.', 'João, Pedro, Miguel, Lucas, Gabriel, Rafael, Bruno, André, Tiago, Mateus, Diogo, Daniel'),
	'nome feminino': other('Um nome de mulher ou de rapariga: Ana, Sofia, Beatriz.', 'Ana, Maria, Sofia, Beatriz, Laura, Carolina, Mariana, Clara, Júlia, Rita, Marta, Inês'),
	'nome de família': other('Um nome de família: Silva, Santos, Ferreira.', 'Silva, Santos, Ferreira, Pereira, Oliveira, Costa, Rodrigues, Martins, Sousa, Fernandes, Gomes, Lopes'),
	cidade: other('Uma cidade: Lisboa, São Paulo, Porto.', 'Lisboa, Porto, São Paulo, Rio de Janeiro, Coimbra, Salvador, Braga, Curitiba, Faro, Recife, Madrid, Paris, Tóquio'),
	país: other('Um país: Portugal, Brasil, Angola.', 'Portugal, Brasil, Espanha, França, Itália, Japão, Angola, Moçambique, Cabo Verde, Canadá, Austrália, Egito'),
	número: other('Um número: 7, 42, um milhão.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, 1.000.000'),
	som: other('Um som: pum, miau, splash.', 'pum, miau, au au, splash, boom, crac, quá, piu, zás, mu, nham, atchim'),
	exclamação: other('Algo que se grita: Caramba!, Ai!, Hurra!', 'Caramba!, Ai!, Uf!, Meu Deus!, Uau!, Hurra!, Ups!, Ora bolas!, Ufa!, Que horror!, Olé!'),
	'palavra maluca': other('Uma palavra maluca, de preferência inventada: zumbazum, patatá.', 'zumbazum, patatá, tchibum, trapalhada, bazófia, patacoada, cacarecos, tralalá'),
	'super-herói': other('Um herói com superpoderes: Super-Homem, Homem-Aranha, Hulk.', 'Super-Homem, Batman, Homem-Aranha, Mulher-Maravilha, Hulk, Homem de Ferro, Capitão América, Viúva Negra'),
	'personagem histórica': other('Alguém da história: Cleópatra, Napoleão, Santos Dumont.', 'Pedro Álvares Cabral, Vasco da Gama, Dom Pedro I, Cleópatra, Napoleão, Albert Einstein, Fernando Pessoa, Machado de Assis, Leonardo da Vinci, Santos Dumont, Luís de Camões, Marie Curie'),
	famoso: other('Uma pessoa famosa: Cristiano Ronaldo, Anitta, Pelé.', 'Cristiano Ronaldo, Neymar, Anitta, Pelé, Lionel Messi, Taylor Swift, Shakira, Ed Sheeran, Xuxa'),
	duração: other('Quanto tempo algo dura: três horas, meio segundo, uma eternidade.', 'três horas, duas semanas, um ano, cinco minutos, uma eternidade, meio segundo, cem anos, dois dias'),
	'dia da semana': other('Um dia da semana: segunda-feira, sexta-feira.', 'segunda-feira, terça-feira, quarta-feira, quinta-feira, sexta-feira, sábado, domingo'),
	mês: other('Um mês: janeiro, julho.', 'janeiro, fevereiro, março, abril, maio, junho, julho, agosto, setembro, outubro, novembro, dezembro'),
	planeta: other('Um planeta: Marte, Júpiter, Plutão.', 'Mercúrio, Terra, Marte, Júpiter, Saturno, Plutão'),
	filme: other('Um filme: O Rei Leão, Titanic, Shrek.', 'Frozen, O Rei Leão, Titanic, Harry Potter, Star Wars, Shrek, Toy Story, Cidade de Deus, Coco, Encanto'),
	canção: other('Uma canção: “Garota de Ipanema”, “Parabéns a você”.', '“Garota de Ipanema”, “Parabéns a você”, “Asa Branca”, “Atirei o pau ao gato”, “Despacito”, “Dancing Queen”, “Cai Cai Balão”'),
	série: other('Uma série de televisão: Peppa Pig, Os Simpsons.', 'Peppa Pig, Os Simpsons, Bob Esponja, Turma da Mônica, Masterchef, Big Brother, Sítio do Picapau Amarelo, Round 6'),
	marca: other('Uma marca ou empresa: Zara, Lego, Coca-Cola.', 'Zara, Coca-Cola, Nike, Lego, Apple, Nutella, Samsung, Adidas, Ikea'),
	disciplina: other('Uma disciplina da escola: Matemática, Música, Ciências.', 'Matemática, Português, Educação Física, Música, Ciências, Inglês, Arte, História, Geografia'),
	letra: other('Uma letra: Q, Ç, Z.', 'A, B, K, Q, X, Z, Ç'),
	palavra: other('Qualquer palavra.', 'banana, de repente, meia, gigante, patatá, nariz, salsicha, sim'),
	dança: other('Uma dança: samba, valsa, kizomba.', 'samba, valsa, forró, tango, kizomba, macarena, breakdance, pasodoble, salsa, vira'),
	passatempo: other('O que se faz nos tempos livres: tricô, pesca, ioga.', 'tricô, pesca, ioga, desenho, culinária, skate, remo, jardinagem, fotografia, jogos de vídeo'),
};

/** Accents don't matter when matching a label: "Emoção" and "Emocao" are the same word type. */
export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** The categories by accent-free key. */
export const FOLDED: Record<string, Category> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), c]));

// Nouns that aren't wand words but are common enough to know the gender of. "-o" and "-a" words that follow the usual
// pattern aren't needed (inflect.ts guesses those); these are the exceptions and the words with other endings.
const MORE_NOUNS =
	'dia:m, coração:m, mapa:m, planeta:m, problema:m, tema:m, sistema:m, programa:m, idioma:m, clima:m, drama:m, poema:m, pijama:m, fantasma:m, panorama:m, aroma:m, esquema:m, diploma:m, cinema:m, trauma:m, cometa:m, sofá:m, avô:m, pé:m, café:m, chá:m, robô:m, mão:f, foto:f, moto:f, tribo:f, avó:f, rã:f, maçã:f, irmã:f, manhã:f, lã:f, flor:f, cor:f, dor:f, colher:f, mulher:f, luz:f, voz:f, paz:f, cruz:f, vez:f, nuvem:f, ordem:f, noite:f, ponte:f, fome:f, mãe:f, chave:f, arte:f, gente:f, parte:f, morte:f, serpente:f, tarde:f, carne:f, classe:f, fonte:f, leite:m, nome:m, homem:m, parque:m, cabelo:m, mar:m, sol:m, sal:m, mel:m, papel:m, jornal:m, canal:m, pastel:m, hotel:m, lençol:m, animal:m, metal:m, funil:m, azul:m, nariz:m, giz:m, arroz:m, rapaz:m, juiz:m, país:m, mês:m, pires:m, lápis:m, ônibus:m, vírus:m, gás:m, catedral:f, capital:f, moral:f, espiral:f, cal:f, casa:f, coisa:f, porta:f, caminho:m, edifício:m, bosque:m, rio:m, lago:m, ilha:f, montanha:f, cidade:f, aldeia:f, jardim:m, teto:m, chão:m, parede:f, escada:f, elevador:m, festa:f, aniversário:m, presente:m, vela:f, jogo:m, equipa:f, partida:f, golo:m, prémio:m, surpresa:f, segredo:m, história:f, conto:m, canção:f, notícia:f, carta:f, mensagem:f, vídeo:m, computador:m, ecrã:m, teclado:m, nave:f, estrela:f, lua:f, terra:f, fogo:m, gelo:m, areia:f, onda:f, pirata:c, tesouro:m, gruta:f, comboio:m, trem:m, mala:f, bilhete:m, hotel:m, prato:m, copo:m, faca:f, panela:f, fogão:m, forno:m, frigorífico:m, geladeira:f, receita:f, massa:f, cabeleireira:f, ano:m, semana:f, minuto:m, hora:f, segundo:m, mês:m, tempo:m, vida:f, mundo:m, pessoa:f, criança:f, menino:m, menina:f, rapaz:m, tarte:f, rapariga:f, senhor:m, senhora:f, amigo:m, amiga:f, vizinho:m, vizinha:f, carteiro:m, chefe:c, colega:c, turma:f, aula:f, teste:m, nota:f, caderno:m, lápis:m, caneta:f, quadro:m, recreio:m, intervalo:m, lanche:m, almoço:m, jantar:m, ceia:f, bandeira:f, palavra:f, pergunta:f, resposta:f, sorriso:m, olhar:m, voz:f, medo:m, alegria:f, tristeza:f, saudade:f, amor:m, ideia:f, plano:m, erro:m, piada:f, magia:f, aventura:f, viagem:f, passeio:m, ferias:f, férias:f, fim:m, começo:m, rua:f, praça:f, loja:f, banco:m, correio:m, posto:m, polícia:f, cabine:f';

/** Every noun the game knows the gender of. */
export const NOUNS: Record<string, Gender> = {};
for (const entry of [...Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : [])), ...MORE_NOUNS.split(/,\s*/)]) {
	const [word, gender] = entry.split(':');
	if (word && gender && !NOUNS[word]) NOUNS[word] = gender as Gender;
}

/** A wand word without its gender: "cão:m" → "cão". */
export const bare = (entry: string) => entry.split(':')[0];
