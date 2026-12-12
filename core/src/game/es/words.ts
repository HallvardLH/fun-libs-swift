// Spanish word types for blanks: a hint for each and wand words in the form the blank asks for.
// The Spanish is neutral and leans Latin American: tú (no vosotros), words that work everywhere.
// Nouns are written "word:gender" (m, f, or c for either, like "astronauta") in their singular form; the gender lets
// the finished story fix un/una, el/la and the adjectives around them, and lets the wand give plurals ("ardilla" → "ardillas").
import type { Gender } from './inflect';

export type Kind = 'noun' | 'adjective' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	/** What kind of word the answer is, so the story can agree with it. */
	kind: Kind;
	/** Wand words. Nouns carry their gender: "perro:m". Adjectives are masculine singular. */
	words: string[];
}

const make = (kind: Kind) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const noun = make('noun');
const adjective = make('adjective');
const other = make('other');

/**
 * Verb forms for the wand, one verb per row: infinitive, gerund, past participle, present (él/ella), past (él/ella).
 * Every column of a row is the same verb, so the five word types read alike.
 */
const VERBS: [string, string, string, string, string][] = [
	['comer', 'comiendo', 'comido', 'come', 'comió'],
	['saltar', 'saltando', 'saltado', 'salta', 'saltó'],
	['bailar', 'bailando', 'bailado', 'baila', 'bailó'],
	['cantar', 'cantando', 'cantado', 'canta', 'cantó'],
	['correr', 'corriendo', 'corrido', 'corre', 'corrió'],
	['dormir', 'durmiendo', 'dormido', 'duerme', 'durmió'],
	['nadar', 'nadando', 'nadado', 'nada', 'nadó'],
	['escalar', 'escalando', 'escalado', 'escala', 'escaló'],
	['gritar', 'gritando', 'gritado', 'grita', 'gritó'],
	['susurrar', 'susurrando', 'susurrado', 'susurra', 'susurró'],
	['estornudar', 'estornudando', 'estornudado', 'estornuda', 'estornudó'],
	['patear', 'pateando', 'pateado', 'patea', 'pateó'],
	['lanzar', 'lanzando', 'lanzado', 'lanza', 'lanzó'],
	['roncar', 'roncando', 'roncado', 'ronca', 'roncó'],
	['llorar', 'llorando', 'llorado', 'llora', 'lloró'],
	['reír', 'riendo', 'reído', 'ríe', 'rio'],
	['volar', 'volando', 'volado', 'vuela', 'voló'],
	['pedalear', 'pedaleando', 'pedaleado', 'pedalea', 'pedaleó'],
	['tropezar', 'tropezando', 'tropezado', 'tropieza', 'tropezó'],
	['eructar', 'eructando', 'eructado', 'eructa', 'eructó'],
	['chapotear', 'chapoteando', 'chapoteado', 'chapotea', 'chapoteó'],
	['bostezar', 'bostezando', 'bostezado', 'bosteza', 'bostezó'],
	['ladrar', 'ladrando', 'ladrado', 'ladra', 'ladró'],
	['murmurar', 'murmurando', 'murmurado', 'murmura', 'murmuró'],
	['saludar', 'saludando', 'saludado', 'saluda', 'saludó'],
	['resbalar', 'resbalando', 'resbalado', 'resbala', 'resbaló'],
	['silbar', 'silbando', 'silbado', 'silba', 'silbó'],
	['aplaudir', 'aplaudiendo', 'aplaudido', 'aplaude', 'aplaudió'],
	['trepar', 'trepando', 'trepado', 'trepa', 'trepó'],
	['abrazar', 'abrazando', 'abrazado', 'abraza', 'abrazó'],
];
const verbs = (column: number) => VERBS.map((v) => v[column]).join(', ');

/** Keys are lowercase, as written in a story's blanks ("Sustantivo" → "sustantivo"); matching ignores accents. */
export const CATEGORIES: Record<string, Category> = {
	adjetivo: adjective('Una palabra que describe algo: grande, raro, pegajoso.', 'grande, pequeño, raro, enojado, dulce, asqueroso, delicioso, espeluznante, hermoso, agrio, tímido, perezoso, rápido, lento, pegajoso, viscoso, ridículo, gigante, diminuto, gracioso, fantástico, mojado, seco, caliente, frío, viejo, nuevo, secreto, mágico, sucio, suave, duro, ruidoso, hambriento, cansado, apestoso, brillante, redondo, plano, despeinado, encantador, aburrido'),
	comparativo: other('Una palabra que compara: más grande, más rápido, mejor.', 'más grande, más pequeño, más raro, más rápido, más lento, más divertido, más viejo, más asustado, más dulce, mejor, peor'),
	superlativo: adjective('Una palabra llevada al máximo: grandísimo, rapidísimo, rarísimo.', 'grandísimo, rapidísimo, rarísimo, lentísimo, divertidísimo, riquísimo, viejísimo, buenísimo, malísimo, dulcísimo, simpatiquísimo'),
	color: adjective('Un color: rojo, verde, morado.', 'rojo, azul, verde, amarillo, rosa, morado, naranja, negro, blanco, turquesa, café, gris'),
	emoción: adjective('Cómo se siente alguien: contento, triste, confundido.', 'contento, triste, enojado, asustado, confundido, orgulloso, celoso, avergonzado, nervioso, enamorado, feliz, decepcionado'),

	sustantivo: noun('Una cosa que puedes ver o tocar: calcetín, bicicleta, huevo.', 'calcetín:m, paraguas:m, cepillo:m, queso:m, bicicleta:f, lámpara:f, globo:m, almohada:f, taza:f, tenedor:m, sombrero:m, silla:f, llave:f, cuchara:f, bufanda:f, tetera:f, teléfono:m, espejo:m, huevo:m, cuadro:m, ventana:f, mapa:m, zapato:m, reloj:m, escoba:f, sartén:f, mochila:f, pelota:f, galleta:f, salchicha:f, libro:m'),
	animal: noun('Un animal: elefante, jirafa, ardilla.', 'elefante:m, vaca:f, caballo:m, cerdo:m, gato:m, perro:m, oveja:f, lobo:m, oso:m, pingüino:m, jirafa:f, cocodrilo:m, zorro:m, ardilla:f, gallina:f, rana:f, hipopótamo:m, ballena:f, llama:f, perezoso:m, camello:m, mono:m, delfín:m, pulpo:m, tortuga:f'),
	mascota: noun('Un animal que puedes tener en casa: hámster, conejo, tortuga.', 'hámster:m, conejo:m, periquito:m, cobaya:f, tortuga:f, gato:m, perro:m, canario:m, pez:m'),
	ave: noun('Un ave: gaviota, búho, loro.', 'gaviota:f, cuervo:m, búho:m, loro:m, pingüino:m, gorrión:m, águila:f, avestruz:m, flamenco:m, gallina:f, pato:m, paloma:f'),
	pez: noun('Un pez: salmón, tiburón, atún.', 'salmón:m, atún:m, tiburón:m, trucha:f, anguila:f, sardina:f, bacalao:m, pez:m'),
	insecto: noun('Un bicho pequeño: mosquito, hormiga, mariposa.', 'mosquito:m, mosca:f, hormiga:f, abeja:f, mariposa:f, araña:f, mariquita:f, saltamontes:m, avispa:f, cucaracha:f, escarabajo:m, grillo:m'),
	criatura: noun('Un ser de cuento o de la imaginación: dragón, duende, unicornio.', 'troll:m, duende:m, dragón:m, unicornio:m, fantasma:m, vampiro:m, zombi:m, sirena:f, hada:f, gigante:m, bruja:f, esqueleto:m, ogro:m, mago:m'),
	comida: noun('Algo para comer: taco, paella, empanada.', 'taco:m, pizza:f, tortilla:f, paella:f, empanada:f, arepa:f, churro:m, ceviche:m, hamburguesa:f, sushi:m, sopa:f, ensalada:f, lasaña:f, espagueti:m, pan:m, queso:m, jamón:m, huevo:m, tamal:m, enchilada:f, croqueta:f'),
	postre: noun('Algo dulce después de comer: helado, flan, pastel.', 'helado:m, flan:m, pastel:m, pudín:m, brownie:m, gelatina:f, tiramisú:m, galleta:f, alfajor:m, natilla:f'),
	bebida: noun('Algo para beber: leche, limonada, chocolate.', 'leche:f, refresco:m, chocolate:m, jugo:m, limonada:f, café:m, té:m, agua:f, batido:m, horchata:f'),
	fruta: noun('Una fruta: manzana, plátano, fresa.', 'manzana:f, plátano:m, naranja:f, pera:f, kiwi:m, piña:f, fresa:f, ciruela:f, uva:f, sandía:f, limón:m, mango:m, cereza:f, melón:m, mandarina:f'),
	verdura: noun('Una verdura: zanahoria, brócoli, cebolla.', 'zanahoria:f, brócoli:m, cebolla:f, pepino:m, tomate:m, calabacín:m, maíz:m, pimiento:m, lechuga:f, espinaca:f, coliflor:f, aguacate:m, champiñón:m'),
	profesión: noun('Un trabajo: médico, maestro, astronauta.', 'médico:m, maestro:m, bombero:m, policía:c, carpintero:m, panadero:m, astronauta:c, peluquero:m, cocinero:m, piloto:m, dentista:c, plomero:m, payaso:m, bibliotecario:m, veterinario:m, granjero:m, cantante:c, mago:m'),
	prenda: noun('Algo que te pones: suéter, gorro, corbata.', 'suéter:m, pantalón:m, calcetín:m, gorro:m, bufanda:f, chaqueta:f, vestido:m, guante:m, bota:f, corbata:f, pijama:m, sombrero:m, zapatilla:f, falda:f, abrigo:m, camiseta:f, impermeable:m'),
	'parte del cuerpo': noun('Una parte del cuerpo: nariz, codo, rodilla.', 'nariz:f, codo:m, rodilla:f, oreja:f, barbilla:f, ombligo:m, trasero:m, barriga:f, lengua:f, dedo:m, cabeza:f, ceja:f, tobillo:m, axila:f, pie:m, mano:f, diente:m, pelo:m'),
	instrumento: noun('Un instrumento musical: guitarra, tuba, acordeón.', 'guitarra:f, violín:m, tambor:m, piano:m, flauta:f, tuba:f, triángulo:m, armónica:f, saxofón:m, trompeta:f, banjo:m, acordeón:m, arpa:f, ukelele:m'),
	material: noun('De qué está hecho algo: madera, plástico, oro.', 'madera:f, plástico:m, oro:m, vidrio:m, lana:f, cartón:m, piedra:f, goma:f, chocolate:m, papel:m, slime:m, algodón:m, metal:m, cuero:m'),
	clima: noun('Cómo está el tiempo: lluvia, niebla, tormenta.', 'lluvia:f, nieve:f, sol:m, niebla:f, granizo:m, tormenta:f, aguanieve:f, trueno:m, viento:m, llovizna:f, arcoíris:m, huracán:m'),
	vehículo: noun('Algo en lo que te puedes mover: tractor, tranvía, submarino.', 'auto:m, autobús:m, tractor:m, bicicleta:f, barco:m, avión:m, tren:m, helicóptero:m, submarino:m, cohete:m, tranvía:m, camión:m, motocicleta:f, excavadora:f'),
	mueble: noun('Un mueble: sofá, cómoda, mecedora.', 'sofá:m, silla:f, mesa:f, cama:f, lámpara:f, armario:m, estante:m, cómoda:f, sillón:m, mecedora:f, escritorio:m'),
	juguete: noun('Algo con lo que jugar: peluche, yoyó, rompecabezas.', 'peluche:m, pelota:f, muñeca:f, trompo:m, yoyó:m, rompecabezas:m, carrito:m, baraja:f, robot:m'),
	herramienta: noun('Una herramienta: martillo, sierra, destornillador.', 'martillo:m, sierra:f, destornillador:m, taladro:m, pinza:f, hacha:f, pala:f, serrucho:m'),
	habitación: noun('Un cuarto de la casa: cocina, sótano, ático.', 'cocina:f, baño:m, sala:f, dormitorio:m, sótano:m, ático:m, pasillo:m, garaje:m, lavandería:f, despensa:f, comedor:m, terraza:f'),
	edificio: noun('Un edificio: castillo, faro, cabaña.', 'escuela:f, iglesia:f, castillo:m, cabaña:f, faro:m, hospital:m, rascacielos:m, torre:f, granero:m, museo:m, estadio:m, palacio:m'),
	deporte: noun('Un deporte o un juego: fútbol, ajedrez, natación.', 'fútbol:m, baloncesto:m, béisbol:m, curling:m, ajedrez:m, golf:m, tenis:m, natación:f, voleibol:m, esquí:m, patinaje:m, ciclismo:m'),
	enfermedad: noun('Una enfermedad o un malestar: hipo, resfriado, gripe.', 'hipo:m, resfriado:m, gripe:f, tos:f, fiebre:f, varicela:f, indigestión:f, alergia:f'),
	familiar: noun('Alguien de la familia: tía, abuelo, primo.', 'mamá:f, papá:m, tío:m, tía:f, abuela:f, abuelo:m, primo:m, prima:f, hermano:m, hermana:f, madrina:f'),
	dulce: noun('Algo dulce para darse un gusto: regaliz, chicle, bombón.', 'chicle:m, chocolate:m, caramelo:m, regaliz:m, malvavisco:m, bombón:m, turrón:m, mazapán:m'),

	verbo: other('Una acción tal como va después de «quiero»: saltar, cantar, roncar.', verbs(0)),
	'verbo en presente': other('Lo que hace él o ella: salta, canta, ronca.', verbs(3)),
	'verbo en pasado': other('Lo que hizo él o ella: saltó, cantó, roncó.', verbs(4)),
	'verbo en gerundio': other('Una acción que termina en -ando o -iendo: saltando, cantando, roncando.', verbs(1)),
	'verbo en participio': other('Una acción tal como va después de «ha»: saltado, cantado, roncado.', verbs(2)),
	adverbio: other('Cómo pasa algo: rápidamente, con cuidado, de repente.', 'rápidamente, lentamente, con cuidado, de repente, en voz alta, en silencio, felizmente, dramáticamente, torpemente, elegantemente, en secreto, orgullosamente, nerviosamente, a toda velocidad'),

	nombre: other('Un nombre: Ana, Mateo, Bigotes.', 'Ana, Mateo, Sofía, Diego, Valentina, Pablo, Camila, Carlos, Lucía, Javier, Daniela, Santiago, Bigotes, Canela'),
	'nombre de niño': other('Un nombre de hombre o de niño: Mateo, Diego, Pablo.', 'Mateo, Santiago, Diego, Sebastián, Carlos, Javier, Pablo, Andrés, Nicolás, Alejandro, Hugo, Miguel'),
	'nombre de niña': other('Un nombre de mujer o de niña: Sofía, Camila, Lucía.', 'Sofía, Valentina, Camila, Lucía, Daniela, Isabella, Ximena, Carmen, Elena, Paula, Mariana, Martina'),
	apellido: other('Un apellido: García, López, Fernández.', 'García, Rodríguez, Martínez, López, González, Hernández, Pérez, Sánchez, Ramírez, Torres, Flores, Castillo'),
	lugar: other('Un lugar, con su artículo: la biblioteca, el parque, la playa.', 'la biblioteca, la tienda, el supermercado, el parque, la playa, el centro comercial, el baño, la luna, la cabaña, el sótano, el bosque, el cine, la escuela, la piscina, el zoológico, el museo, el aeropuerto'),
	ciudad: other('Una ciudad: Madrid, Lima, Buenos Aires.', 'Madrid, Barcelona, Ciudad de México, Buenos Aires, Bogotá, Lima, Santiago, Sevilla, Valencia, Medellín, Montevideo, París, Tokio, Cancún'),
	país: other('Un país: España, Japón, Brasil.', 'España, México, Argentina, Colombia, Chile, Perú, Japón, Brasil, Egipto, Italia, Canadá, Australia, Costa Rica'),
	número: other('Un número: 7, 42, un millón.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, 1 000 000'),
	sonido: other('Un sonido: pum, miau, chapoteo.', 'pum, miau, guau, chapoteo, bum, crac, croac, pío, zas, plaf, muuu, ñam, achís'),
	exclamación: other('Algo que se grita: ¡Caramba!, ¡Ay!, ¡Hurra!', '¡Caramba!, ¡Ay!, ¡Uf!, ¡Madre mía!, ¡Vaya!, ¡Hurra!, ¡Olé!, ¡Guau!, ¡Caray!, ¡Zas!, ¡Qué barbaridad!, ¡Uy!'),
	'palabra tonta': other('Una palabra tonta, mejor si la inventas: tiquitaca, zumbombo.', 'tiquitaca, zumbombo, chiribiri, pamplinas, patatús, tralarí, bobalicón, chachipiruli'),
	superhéroe: other('Un héroe con superpoderes: Superman, Spider-Man, Hulk.', 'Superman, Batman, Spider-Man, Mujer Maravilla, Hulk, Iron Man, El Chapulín Colorado, Capitán América, Viuda Negra'),
	'personaje histórico': other('Alguien de la historia: Frida Kahlo, Cleopatra, Napoleón.', 'Cristóbal Colón, Frida Kahlo, Simón Bolívar, Cleopatra, Napoleón, Albert Einstein, Pablo Picasso, Miguel de Cervantes, Leonardo da Vinci, Isabel la Católica'),
	famoso: other('Una persona famosa: Shakira, Messi, Rosalía.', 'Shakira, Bad Bunny, Lionel Messi, Rosalía, Karol G, Pedro Pascal, Penélope Cruz, Selena Gomez, Cristiano Ronaldo, Rafa Nadal'),
	duración: other('Cuánto dura algo: tres horas, medio segundo, una eternidad.', 'tres horas, dos semanas, un año, cinco minutos, una eternidad, medio segundo, cien años, dos días'),
	'día de la semana': other('Un día de la semana: lunes, viernes.', 'lunes, martes, miércoles, jueves, viernes, sábado, domingo'),
	mes: other('Un mes: enero, julio.', 'enero, febrero, marzo, abril, mayo, junio, julio, agosto, septiembre, octubre, noviembre, diciembre'),
	planeta: other('Un planeta: Marte, Júpiter, Plutón.', 'Mercurio, Venus, la Tierra, Marte, Júpiter, Saturno, Urano, Neptuno, Plutón'),
	película: other('Una película: Coco, Encanto, Titanic.', 'Coco, Encanto, El Rey León, Titanic, Harry Potter, Star Wars, Shrek, Toy Story, Frozen'),
	canción: other('Una canción: «Cielito lindo», «Los pollitos dicen».', '«Cielito lindo», «Los pollitos dicen», «Cumpleaños feliz», «La Cucaracha», «Despacito», «Waka Waka», «Estrellita», «Bailando»'),
	serie: other('Una serie de tele: El Chavo del 8, Los Simpson.', 'El Chavo del 8, La casa de papel, Los Simpson, Bob Esponja, Pasapalabra, MasterChef, Gran Hermano, Peppa Pig'),
	marca: other('Una marca o empresa: Zara, Lego, Coca-Cola.', 'Zara, Coca-Cola, Nike, Lego, Apple, Bimbo, Mercado Libre, Starbucks'),
	asignatura: other('Una materia de la escuela: matemáticas, música, ciencias.', 'matemáticas, lengua, educación física, música, ciencias, inglés, arte, historia'),
	letra: other('Una letra: Q, Ñ, Z.', 'A, B, K, Q, X, Z, Ñ'),
	palabra: other('Cualquier palabra.', 'plátano, de repente, calcetín, gigante, tiquitaca, moco, salchicha, sí'),
	baile: other('Un baile: salsa, vals, macarena.', 'salsa, vals, cumbia, macarena, tango, robot, flamenco, breakdance, twist'),
	pasatiempo: other('Algo que haces en tu tiempo libre: tejer, pescar, hornear.', 'tejer, pescar, hornear, dibujar, coleccionar sellos, hacer yoga, patinar, remar, observar aves, jugar videojuegos'),
};

/** Accents don't matter when matching a label: "Emoción" and "Emocion" are the same word type. */
export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** The categories by accent-free key. */
export const FOLDED: Record<string, Category> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), c]));

// Nouns that aren't wand words but are common enough to know the gender of. "-a" and "-o" words that follow the
// usual pattern aren't needed (inflect.ts guesses those); these are the exceptions and the words with other endings.
const MORE_NOUNS =
	'día:m, mapa:m, planeta:m, problema:m, tema:m, sistema:m, programa:m, idioma:m, clima:m, drama:m, poema:m, pijama:m, fantasma:m, panorama:m, aroma:m, esquema:m, diploma:m, mano:f, foto:f, moto:f, radio:f, tribu:f, flor:f, sal:f, piel:f, miel:f, luz:f, voz:f, paz:f, cruz:f, nuez:f, vez:f, mujer:f, ciudad:f, pared:f, red:f, sed:f, leche:f, noche:f, nube:f, calle:f, gente:f, fuente:f, clase:f, carne:f, parte:f, muerte:f, sangre:f, serpiente:f, tarde:f, madre:f, coliflor:f, labor:f, agua:f, arma:f, hacha:f, alma:f, hambre:f, ala:f, área:f, ave:f, mes:m, coche:m, nombre:m, hombre:m, padre:m, parque:m, postre:m, aceite:m, café:m, té:m, viaje:m, baile:m, cine:m, pie:m, dolor:m, árbol:m, papel:m, ratón:m, corazón:m, lápiz:m, arroz:m, camión:m, balón:m, camarón:m, color:m, sol:m, mar:m, cielo:m, tigre:m, león:m, lunes:m, martes:m, miércoles:m, jueves:m, viernes:m, sábado:m, domingo:m, cohete:m, mapa:m, menú:m, bebé:m, rey:m, ley:f, reina:f, niño:m, niña:f, chico:m, chica:f, amigo:m, amiga:f, casa:f, cosa:f, puerta:f, camino:m, edificio:m, bosque:m, río:m, lago:m, isla:f, montaña:f, playa:f, ciudad:f, pueblo:m, país:m, jardín:m, techo:m, suelo:m, pared:f, escalera:f, ascensor:m, fiesta:f, cumpleaños:m, regalo:m, pastel:m, vela:f, juego:m, equipo:m, partido:m, gol:m, premio:m, sorpresa:f, secreto:m, historia:f, cuento:m, canción:f, noticia:f, carta:f, mensaje:m, foto:f, video:m, computadora:f, pantalla:f, teclado:m, ratón:m, nave:f, estrella:f, luna:f, tierra:f, fuego:m, hielo:m, arena:f, playa:f, ola:f, barco:m, pirata:c, tesoro:m, isla:f, cueva:f, tren:m, estación:f, maleta:f, boleto:m, hotel:m, cama:f, cuarto:m, sopa:f, plato:m, vaso:m, cuchillo:m, olla:f, sartén:f, nevera:f, horno:m, estufa:f, delantal:m, cuaderno:m, mochila:f, humano:m, recreo:m, salón:m, cofre:m, tesoro:m, jaula:f, campana:f, uva:f, cucharada:f, noticia:f, oficina:f, jefe:c, vecino:m, vecina:f, cartero:m, maestra:f, maestro:m, profesor:m, profesora:f, abuela:f, abuelo:m, tía:f, tío:m, mamá:f, papá:m, hermano:m, hermana:f, primo:m, prima:f, cárcel:f, señal:f, catedral:f, postal:f, credencial:f, capital:f, espiral:f, col:f, cal:f, hiel:f, imagen:f, virgen:f, razón:f, crin:f, bici:f, metrópoli:f, césped:m, ataúd:m, laúd:m, huésped:m, disfraz:m, antifaz:m, tapiz:m, altavoz:m, matiz:m, barniz:m, cáliz:m, rinoceronte:m, mapache:m, bisonte:m, alce:m, coyote:m, chimpancé:m, gorila:m, koala:m, puma:m, panda:m, cometa:m, dilema:m, enigma:m, crucigrama:m, holograma:m, síntoma:m, puente:m, billete:m, paquete:m, juguete:m, diamante:m, peine:m, perfume:m, tanque:m, bote:m, cable:m, chile:m, filete:m, guisante:m, monte:m, valle:m, desastre:m, accidente:m, detective:c, estudiante:c, presidente:m, presidenta:f, cliente:c, fuente:f, suerte:f, frase:f, base:f, nieve:f, mente:f, frente:f, torre:f, llave:f, costumbre:f, hambre:f, nave:f';

/** Every noun the game knows the gender of. */
export const NOUNS: Record<string, Gender> = {};
for (const entry of [...Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : [])), ...MORE_NOUNS.split(/,\s*/)]) {
	const [word, gender] = entry.split(':');
	if (word && gender && !NOUNS[word]) NOUNS[word] = gender as Gender;
}

/** A wand word without its gender: "perro:m" → "perro". */
export const bare = (entry: string) => entry.split(':')[0];
