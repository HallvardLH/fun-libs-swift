# Historias oficiales de Fun Libs en español (neutro, con aire latinoamericano)

Cada historia es «## Título» (nueva) o «## [id] Título» (actualiza esa fila), luego una línea «tags:» (los temas de la
app, en inglés, y opcionalmente «apta para niños»), y después el texto con huecos como en el editor: (Adjetivo), (Nombre 1).
Crea el SQL con `node scripts/official-sql.mjs out.sql es`. Los huecos deben ser tipos de palabra que el juego conozca
(src/game/es/words.ts); la prueba src/game/__tests__/official.test.ts lo comprueba.

Reglas para escribir (el juego arregla un/una, el/la y las terminaciones de los adjetivos alrededor de un hueco):
- Un adjetivo va justo antes o justo después del sustantivo al que describe: «una (Adjetivo) (Animal)», «un (Animal) (Adjetivo)».
  Nunca pongas un adjetivo escrito a mano justo después de un hueco de sustantivo («un (Animal) rápido»).
- Un adjetivo con sujeto escrito: «la maestra estaba muy (Adjetivo)». Después de (Nombre) el género no se conoce: usa (Nombre masculino) o (Nombre femenino), o evítalo.
- Un adjetivo escrito a mano no cambia: no lo pongas junto a un hueco de sustantivo («un (Animal) volador»), ni «todos los (Animal en plural)» o «los mejores (Postre en plural)».
- Los verbos no se conjugan: (Verbo) es infinitivo, (Verbo en gerundio) termina en -ando/-iendo, (Verbo en pasado) va solo
  tras un sujeto singular de tercera persona, y (Verbo en participio) va tras «había» o «ha».
- (Lugar) trae su propio artículo: «fue a (Lugar)», sin artículo delante. (Exclamación) trae sus signos y (Canción) sus comillas: «(Exclamación)», cantamos (Canción).
- Para un nombre de persona con género usa (Nombre masculino) o (Nombre femenino); (Nombre) es para quien puede ser cualquiera.

## El cumpleaños de la abuela
tags: Kids, Funny; apta para niños

Hoy es el cumpleaños de la abuela (Nombre femenino), y toda la familia llegó a su casa a las (Número 1) de la tarde. Mi tío (Nombre masculino) trajo un (Sustantivo) (Adjetivo) y mucha comida, y mi prima apareció con un (Fruta) gigante porque «a la abuela le encanta».

La abuela sopló las velas de un solo intento y pidió un deseo: (Sustantivo en plural). Todos aplaudimos, menos el perro, que se comió un (Postre) de un solo bocado sin que nadie lo viera.

Después hubo música. Mi tío bailó (Baile) (Adverbio) y se le cayó el (Prenda), y la abuela se rio durante (Duración).

Antes de irnos, la abuela nos hizo prometer que el año que viene vendremos todos disfrazados de (Animal). «(Exclamación)», dijo mi papá. Ya veremos quién se atreve.

## La excursión al zoológico
tags: School, Animals, Kids; apta para niños

La clase de la maestra (Apellido) fue de excursión a (Lugar), y ella prometió que todo saldría (Adverbio).

No fue así. Apenas bajaron del autobús, un (Animal 1) (Adjetivo) se escapó de su jaula y se llevó la mochila de (Nombre 1). Dentro iban el almuerzo, un (Fruta) y tres (Sustantivo en plural).

Todos corrieron detrás del animal durante (Duración). La maestra venía (Verbo en gerundio) detrás de todos, gritando «(Exclamación)».

Al final, el (Animal 1) devolvió la mochila, pero se quedó con el (Comida). Esa tarde, de regreso en el autobús, (Nombre 1) escribió en su cuaderno: «Hoy aprendí que no hay que confiar en (Animal en plural)».

## El pronóstico del tiempo
tags: Funny

Buenas noches y bienvenidos al pronóstico del tiempo. Soy (Nombre) y hoy llevo una (Prenda) (Adjetivo 1) porque nuestro estilista está enfermo.

Mañana tendremos (Clima 1) en todo el país, con ratos de (Clima 2) y una lluvia de (Sustantivo en plural). En el norte podrían caer hasta (Número 1) centímetros de (Comida). Recomendamos quedarse en casa y (Verbo).

En la costa lloverá, como siempre. Lleva lloviendo desde (Mes), y nadie recuerda cómo es el sol.

El sábado tendremos un día (Adjetivo 2) y precioso, pero solo en (Ciudad), y solo entre las (Número 2) y las (Número 3).

Cerramos con la foto de un televidente: un (Animal) sentado en el techo de un auto, con cara de (Sustantivo). Gracias por vernos, ¡y no olviden el paraguas!

## La cena de Nochebuena
tags: Holiday, Funny

La cena de Nochebuena de este año fue en casa de la tía (Nombre femenino), que había decorado el árbol con (Sustantivo en plural 1) y una estrella hecha de (Material).

Había pavo, (Comida) y una sopa (Adjetivo 1) que sabía a (Bebida).

Antes de comer, el abuelo (Nombre masculino) dio un discurso que duró (Duración) y trató sobre (Sustantivo en plural 2).

Entonces apareció mi primo disfrazado de (Criatura), y el gato, asustado, se subió al (Mueble). A medianoche todos cantamos (Canción) (Adverbio).

Cuando abrimos los regalos, a mí me tocó un (Juguete) (Adjetivo 2), y a mi hermana, un (Verdura). Todavía no sabemos quién está más decepcionado.

## La paella perfecta
tags: Food, Funny

Mi papá decidió preparar la paella perfecta para toda la familia. Se puso un delantal (Color), sacó una sartén gigante y empezó a cocinar mientras escuchaba (Canción) a todo volumen.

Primero echó el arroz, después un poco de (Verdura) y por último (Comida 1). «Es la receta de mi abuelo», dijo muy serio.

El aroma fue tan (Adjetivo 1) que vinieron los vecinos, el cartero (Nombre masculino) y hasta un (Animal).

Cuando por fin nos sentamos a comer, la paella estaba (Adjetivo 2), pero nadie dijo nada. Mi papá sonrió, se quitó el delantal y pidió una (Comida 2) a domicilio.

## La carta de amor
tags: Romance, Funny

Hola, (Nombre 1):

Desde que te vi en (Lugar), no puedo dejar de pensar en ti. Tus ojos brillan como (Sustantivo en plural) y tu sonrisa me recuerda a un (Postre).

Cada mañana me despierto (Verbo en gerundio) tu nombre. Quiero (Verbo 1) contigo en (Ciudad), comer (Comida) bajo la luna y (Verbo 2) hasta que seamos viejitos.

Prometo regalarte cada día un (Sustantivo) (Adjetivo) y cantarte (Canción) aunque desafine.

Con todo mi corazón,
(Nombre 2)

P. D.: Si no me contestas antes del (Día de la semana), se lo cuento a tu (Familiar).

## El primer día de clase
tags: School, Kids; apta para niños

Hoy fue el primer día de clase de (Nombre 1). Se puso una camiseta (Color), se colgó una mochila llena de (Sustantivo en plural) y salió corriendo hacia la escuela.

En la puerta esperaba la maestra (Apellido), que tenía una sonrisa (Adjetivo). Pasaron lista y (Nombre 1) tuvo que presentarse: «Me llamo (Nombre 1), me gusta (Pasatiempo) y mi animal favorito es el (Animal)».

En el recreo, un niño le ofreció (Dulce) y (Nombre 1) le respondió con un enorme «(Sonido)». Así empezó una gran amistad.

A la hora de volver a casa, (Nombre 1) le dijo a su (Familiar): «Mañana quiero (Verbo) otra vez». Pero primero había que dormir.

## El viaje en carretera
tags: Adventure, Funny

La familia (Apellido) salió de viaje a las (Número 1) de la madrugada. En el maletero iban (Sustantivo en plural 1), un (Mascota) en una jaula y una nevera llena de (Comida 1).

Después de (Duración 1) de camino, mi hermano preguntó: «¿Falta mucho?», y mi papá respondió, muy serio: «Ya casi llegamos».

Paramos en (Ciudad) a comer (Comida 2), pero el restaurante estaba cerrado, así que comimos (Fruta en plural) en el auto. Mi mamá puso su canción favorita, (Canción), y todos cantamos (Adverbio) hasta que se pinchó una rueda.

Un (Profesión) muy amable nos ayudó a cambiarla, aunque tardó (Duración 2) porque le temblaban las manos.

Llegamos al hotel a la medianoche, cansados, despeinados y sin (Sustantivo en plural 2). Pero fue el mejor viaje de nuestra vida.

## El diario de mi gato
tags: Animals, Funny; apta para niños

Querido diario:

Hoy me desperté a las (Número) de la mañana, porque quería desayunar. Mi humano (Nombre 1) dormía como un (Animal), así que le pisé la (Parte del cuerpo).

Me sirvieron (Comida 1) en mi plato, pero yo quería (Comida 2), así que tiré el plato al suelo. Después perseguí a un (Insecto) durante (Duración). Nunca atrapé nada, pero me divertí mucho.

Por la tarde dormí en el (Mueble 1) de (Nombre 1), que huele a mí. Por la noche escuché un ruido muy raro: «(Sonido)». Me escondí debajo del (Mueble 2), (Verbo en gerundio) hasta que amaneció.

Conclusión: los humanos son (Adjetivo), pero los quiero. Mañana, más.

## La piñata
tags: Kids, Funny; apta para niños

En la fiesta de (Nombre 1) colgaron una piñata con forma de (Animal 1). Dentro había (Dulce 1), (Dulce 2) y, por error, un (Sustantivo).

Primero le tocó a (Nombre 2), que se tapó los ojos con una (Prenda) y empezó a girar. Giró tanto que terminó (Verbo en gerundio) frente al (Mueble).

Luego (Nombre 3) agarró el palo, falló por mucho y le dio un golpe a la mesa. «(Exclamación)», gritó.

Por fin la piñata se rompió y todos se lanzaron al suelo. Los dulces salieron volando y cayeron sobre el (Animal 2) de la casa, que (Verbo en pasado) durante (Duración).

Esa noche (Nombre 1) dijo que era la mejor fiesta del mundo, y todos estuvimos de acuerdo.

## El fantasma de la casa vieja
tags: Spooky, Kids; apta para niños

Todos en el barrio decían que en la casa vieja de la calle (Apellido) vivía un fantasma. Una noche de (Clima), (Nombre 1) y (Nombre 2) decidieron entrar con una linterna y una bolsa de (Dulce en plural 1).

La puerta se abrió con un crujido: «(Sonido)». Dentro había telarañas, un (Mueble) sin patas y un olor a (Comida).

De repente apareció el fantasma. Era blanco, tenía una voz de (Animal) y se había puesto un (Prenda) en la cabeza.

—¡Buuu! —dijo—. Hace (Duración) que no tengo visitas.

Los chicos se miraron. Entonces (Nombre 1) le ofreció (Dulce en plural 1), y el fantasma se puso tan contento que les enseñó a (Verbo 1).

Desde entonces, cada viernes los tres se reúnen en la casa vieja para (Verbo 2) hasta la medianoche.

## El partido de fútbol
tags: Funny

¡Muy buenas tardes y bienvenidos al estadio (Apellido)! Hoy se enfrentan los (Animal en plural 1) de (Ciudad 1) y los (Animal en plural 2) de (Ciudad 2).

El árbitro (Nombre masculino 1) hace sonar el silbato y empieza el partido. En el minuto (Número 1), el delantero (Nombre masculino 2) recibe el balón, se quita a (Número 2) defensas y dispara con el (Parte del cuerpo).

«(Exclamación)». ¡Qué jugada! El portero, que estaba (Verbo en gerundio) cerca del banderín de córner, no pudo hacer nada.

El público corea (Canción) mientras un (Animal) invade el campo y se lleva el balón.

Final del partido: empate a (Número 3). Los jugadores se abrazan y el público (Verbo en presente). Les habló (Nombre 3), y recuerden: el fútbol es como una caja de (Sustantivo en plural).

## La mudanza
tags: Funny

Hoy nos mudamos a una casa nueva. Mi papá alquiló un (Vehículo) y contrató a (Nombre masculino 1), que dijo ser «experto en mudanzas».

Lo primero que bajamos fue el (Mueble). Como no cabía por la puerta, hubo que usar la ventana, con la ayuda de una (Herramienta) y (Número 1) vecinos.

En una caja con la etiqueta «(Habitación 1)» encontramos (Sustantivo en plural), una (Prenda) de la abuela y el (Juguete 1) de mi hermano.

Cuando por fin terminamos, (Nombre masculino 1) cobró (Número 2) monedas y se fue silbando (Canción).

Esa noche dormimos en el suelo de la (Habitación 2), abrazados a un (Juguete 2). La casa es (Adjetivo), pero ya extrañamos la anterior.

## El tesoro del pirata
tags: Adventure, Kids; apta para niños

El capitán (Apellido) era el pirata más (Adjetivo) de los siete mares. Su barco se llamaba «El (Animal 1) (Color)» y su tripulación eran (Número 1) marineros que solo sabían (Verbo).

Un día encontraron un mapa del tesoro. Decía: «Camina (Número 2) pasos hacia el norte, salta sobre un (Animal 2) y cava junto a la (Fruta)».

Cavaron durante (Duración) y por fin encontraron un cofre. Dentro no había oro ni joyas, sino (Comida), (Sustantivo en plural) y una nota: «Gracias por venir. Atentamente, (Nombre)».

El capitán no se enfadó. Dijo «(Exclamación)» y se comió el tesoro.

## Las doce uvas
tags: Holiday, Funny

Cada Nochevieja, mi familia come doce uvas cuando suenan las campanadas de medianoche, una por cada campanada. Este año, mi tía (Nombre femenino) cambió las uvas por doce (Fruta en plural). «Es más saludable», explicó.

Mi abuelo se puso un (Prenda) en la cabeza para dar suerte. A las doce menos un minuto todos estábamos en la mesa, con la boca llena y el reloj a punto de (Verbo).

Cuando sonó la última campanada, mi primo gritó «(Exclamación)» y (Nombre 2) se atragantó con una (Fruta). Entonces pedimos nuestros deseos: yo pedí (Sustantivo en plural).

Y como manda la tradición, salimos a dar una vuelta con una maleta para viajar este año a (País). Al volver, el (Animal) de la casa se había comido todas las uvas que quedaban.

Será un año (Adjetivo).

## La receta secreta de la abuela
tags: Food, Funny; apta para niños

Todos en la familia sabían que la abuela (Nombre femenino) hacía un (Comida 1) de otro mundo, pero nadie conocía su receta secreta.

Un día, (Nombre 2) se escondió detrás de la cortina y la espió. Primero la abuela echó (Número) cucharadas de (Comida 2) y una pizca de (Material). Luego cantó (Canción) (Adverbio) y bailó (Baile) tres veces.

Por último, le dio un beso a la masa.

—¿Ese es el secreto? —preguntó (Nombre 2), saliendo de su escondite.

La abuela sonrió.

—Claro que no. El verdadero secreto es hacerlo todo con mucho (Sustantivo).

## La reunión de los lunes
tags: Funny

Todos los lunes a las (Número 1) de la mañana hay reunión en la oficina. Hoy el jefe, (Nombre masculino), entró con un (Sustantivo 1) (Adjetivo) y dijo: «Tengo (Número 2) noticias importantes».

La primera noticia es que a partir de hoy habrá una máquina de (Comida 1) en cada piso. La segunda es que el viernes celebraremos el «día de (Sustantivo 2)», y todos deberán venir disfrazados de (Animal).

Mientras tanto, (Nombre 2), de contabilidad, estaba (Verbo en gerundio) en su silla. Nadie entendió nada, pero todos asintieron (Adverbio).

La reunión duró (Duración). Antes de salir, el jefe nos recordó: «El próximo lunes traigan (Comida 2) para todos». Y así empezó la semana.

## Una noche de camping
tags: Adventure, Funny

Para el campamento llevamos una tienda de campaña, (Número 1) linternas y una (Comida 1) gigante para la cena.

Armar la tienda nos tomó (Duración), porque (Nombre 1) leyó las instrucciones al revés. Al final quedó con forma de (Sustantivo). Hicimos una fogata y asamos (Comida 2) y (Fruta) en la parrilla.

Cuando se hizo de noche, escuchamos un ruido: «(Sonido)». Salimos con las linternas y vimos a un (Animal 1) (Adjetivo) que nos miraba fijamente.

—No se muevan —susurró (Nombre 2)—. ¿Y si es un (Criatura)?

Gritamos «(Exclamación)» y corrimos a la tienda, que se cayó encima de nosotros. Dormimos apretados como (Sustantivo en plural) en una lata.

A la mañana siguiente, el (Animal 1) seguía allí: había (Verbo en participio) toda la noche encima de nuestro desayuno.

## Papá cocina hoy
tags: Funny, Kids; apta para niños

Mamá salió de viaje y papá anunció con orgullo: «Hoy cocino yo». Se puso un delantal con un dibujo de (Animal), abrió el recetario en la página (Número 1) y suspiró.

La receta decía: «Corte (Verdura 1) en trozos pequeños, agregue una taza de (Bebida) y mezcle durante (Duración)».

Papá mezcló todo en una olla, le echó (Número 2) cucharadas de (Comida 1) por si acaso y puso la música: (Canción).

Cuando por fin nos sentamos, el plato parecía un (Sustantivo). Mi hermana lo probó y dijo: «(Exclamación)». Yo probé un bocado. El plato estaba (Adjetivo), pero me lo comí todo para no hacerle sentir mal.

Esa noche pedimos una (Comida 2) a domicilio, y papá prometió que la próxima vez usaría el microondas.

## El examen sorpresa
tags: School, Funny; apta para niños

Era lunes y (Nombre 1) entró al salón con una sonrisa. De pronto, el profesor (Apellido) anunció: «Hoy hay examen sorpresa de (Asignatura)».

(Nombre 1) sintió que le temblaban las (Parte del cuerpo en plural). La primera pregunta decía: «¿Quién descubrió el (Sustantivo 1)?». (Nombre 1) pensó un momento y escribió: «Fue (Personaje histórico), en el año (Número 1)».

La segunda pregunta era aún más difícil: «Explica con tus palabras qué es un (Sustantivo 2)». (Nombre 1) no sabía qué escribir, así que dibujó un (Animal) (Verbo en gerundio).

Cuando el profesor recogió las hojas, soltó una carcajada.

—Nunca había visto una respuesta tan (Adjetivo) —dijo—. Le pongo un (Número 2).

Esa tarde, (Nombre 1) le contó a su (Familiar) que le había ido (Adverbio).
