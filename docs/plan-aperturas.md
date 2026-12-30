# Plan: aperturas a fondo

Escrito el 2026-12-28. Una fase por sesión, en orden. El usuario ha aprobado todas las propuestas; no hay que pedirle permiso entre fases.

**Objetivo:** que quien quiera dominar una apertura (empezando por el gambito danés) encuentre en Jaque lo que da una buena guía en vídeo:
qué busca cada jugada, por qué es buena, qué hacer si el rival responde esto o lo otro (también si se equivoca) y qué plan sigue. Y que quien
no sabe de aperturas encuentre la suya por cómo le gusta jugar.

## Punto de partida
- 30 repertorios (`src/content/repertoires/`), 499 líneas de unas 7 jugadas de media, con notas por jugada. Ninguno es de gambitos.
- «Añadir una línea» (`OpeningTrainer.tsx`) busca en `openings.json`: nombre y jugadas, sin explicación. Ahí salen hoy el danés y el Alien.
- Se reutiliza: entrenador y repaso, «Defiende tu repertorio» (`DefendRun`), huecos (`RepGaps`), estadísticas humanas
  (`scripts/build-explorer.ts`, `public/data/explorer/`), porqués (`moveWhy.ts`, `moveFacts.ts`), la apertura de cada partida
  (`gameOpening.ts`, `OpeningSheet.tsx`), lecciones y `validate:content`.

## Datos medidos (muestra de Lichess de 2026-11, 1,42 M de partidas con media 1000–1900)
| Posición | Partidas | Ganan blancas | Lo que responden |
|---|---|---|---|
| Danés, 3.c3 | 4.882 | 54 % | dxc3 70, Cc6 13, d5 4, d6 3, Cf6 3, d3 2 |
| Danés, un peón (4.Ac4) | 2.603 | 56 % | cxb2 44, Cc6 12, d6 11, Cf6 9, Ab4 5, Ac5 4 |
| Danés, dos peones (5.Axb2) | 1.131 | 56 % | Ab4+ 26, Cf6 19, Cc6 14, d6 14, De7 6, d5 6 |
| Alien, 5.Cg5 | 428 | 53 % | h6 48, Af5 17, e6 9, c5 9, Ag4 7, Ae6 2 |

Medido en la fase 2, desde blancas. El Alien, con muestra ampliada (media 1000–2300 y también partidas rápidas):
| Posición | Partidas | Ganan blancas | Lo que responden |
|---|---|---|---|
| Alien, 5.Cg5 | 2.038 | 55 % | h6 47, Af5 18, e6 12, c5 8, Ag4 6 |
| Alien, tras 7.Cf3 | 743 | 57 % | c5 30 (ahí las blancas solo ganan el 46 %) |
| Smith-Morra, 3.c3 | 4.434 | 51 % | toman el peón 70 |

Motor (prof. 20): danés con dos peones, negras +0,7 con 5…d5; Alien tras 6.Cxf7 Rxf7 7.Cf3, negras +2,2 con 7…c5. La muestra del Alien es
pequeña: decirlo así. No prometer que un gambito «gana solo».

## Reglas de contenido
- Texto propio, corto y claro. No se copian libros, vídeos ni cursos. Nunca inventar un porqué: si no se puede comprobar, no se dice.
- Toda jugada recomendada pasa por Stockfish. En un gambito se admite que el motor no la prefiera, pero **se dice** con su coste, y la línea queda
  marcada como tal en el validador (no se afloja el listón para lo demás).
- Las respuestas del rival se eligen con datos: las comunes, los errores comunes y las naturales aunque sean raras. Con pocos datos, se dice.
- Poco texto, visual, una flecha cada vez. Español e inglés. En la interfaz, nada de jerga sin explicar.
- Repo público: nada de datos ni nombres del usuario o de sus partidas.

## Propuestas aprobadas
1. **Cómo de en serio vas**: «La idea», «Saber defenderme», «Dominarla». Se sube de nivel sin perder lo aprendido.
2. **Guía definitiva**: recorrido con el tablero en el que juega el alumno; qué busca cada jugada, por qué y el plan.
3. **¿Y si me juega esto?**: respuestas del rival ordenadas por frecuencia, con qué hacer en cada una.
4. **Castiga el error**: ejercicios con los fallos típicos del rival.
5. **¿Y ahora qué?**: el plan al salir de la apertura (piezas, rupturas de peones, finales que convienen).
6. **Lo que no debes hacer**: los errores típicos de quien juega la apertura.
7. **¿Cómo te gusta jugar?**: pocas preguntas con dibujos, sin nombres de aperturas; recomienda 2 o 3.
8. **Buscar por lo que quieres**: poner trampas, atacar al rey, jugar tranquilo, estudiar poco.
9. **Ficha sincera**: riesgo, trampas, estudio necesario, motor y resultados reales.
10. **Gambitos**: danés, Alien, Smith-Morra, Evans, escocés, de Rey, Viena, Stafford; y cómo defenderse de ellos.
11. **Rival que se sale del guion**: partida desde la apertura con respuestas humanas según su frecuencia, y se sigue jugando.
12. **Lo que ya dominas**: **no es un árbol ni un mapa** (el usuario no quiere que repita el formato del camino de lecciones). Algo simple dentro
    de la ficha: cuánto llevas, y cada respuesta del rival como dominada, floja o sin ver, con un botón para practicar la que toca.
13. **Unido a tus partidas**: «aquí te saliste de tu apertura» y practicar justo eso.
14. **Partidas modelo**: 2 o 3 por apertura, históricas y comprobadas, con comentarios propios.

## Fases
1. ✅ **El danés completo, como modelo** (1–6). Formato de datos de una «guía» y su validador, pantalla de la apertura con los tres niveles, y el
   danés entero. El buscador lleva a la guía cuando existe. Es el molde de las demás: cuidar que el formato sirva para blancas y negras.
2. ✅ **Alien y Smith-Morra, con su ficha sincera** (9, parte de 10). Alien: también qué hacer si no juegan 5…h6 (la mitad de las veces).
3. ✅ **Encontrar tu apertura** (7, 8).
4. ✅ **Practicar y mantener** (11, 12, 13).
5. ✅ **Los demás gambitos, cómo defenderse de ellos y partidas modelo** (10, 14). Partida en dos para no bajar la calidad:
   - 5a. ✅ **Stafford** (primera guía con negras), **las defensas** contra el danés, el Alien, el Smith-Morra y el Stafford, y **12 partidas
     comentadas** repartidas entre las 8 guías.
   - 5b. ✅ **Evans, escocés, de Rey y Viena**: cada uno con su guía, su defensa y tres partidas comentadas.
6. **Los 30 repertorios con la misma profundidad.** Partir en tandas (6a, 6b…) antes que bajar la calidad; empezar por lo más jugado a nivel
   1000–1800: contra la Siciliana con blancas, y 1.e4 e5 con negras frente a 2.Ac4 y 2.Cc3.
   - 6a. ✅ **Contra la Siciliana con blancas** (Alapin). Ver «Lo que deja la fase 6a» y «Cómo se hace una guía».
   - 6b. ✅ **Con negras, 1.e4 e5 frente a 2.Ac4 y 2.Cc3**. Ver «Lo que deja la fase 6b».
   - 6c. ✅ **Italiana y Dos Caballos**, con blancas y con negras. Ver «Lo que deja la fase 6c».
   - 6d. ✅ **Londres y Gambito de Dama Rehusado**, las primeras de 1.d4. Ver «Lo que deja la fase 6d».
   - 6e. ✅ **Caro-Kann, Escandinava y Escocesa**. Ver «Lo que deja la fase 6e».
   - 6f. ✅ **Española y Berlinesa**. Ver «Lo que deja la fase 6f».
   - 6g. ✅ **Sicilianas con negras, primera parte: contra las antisicilianas, Kan y Taimanov**. Ver «Lo que deja la fase 6g».
   - 6g-2. ✅ **Dragón, Najdorf y la Siciliana abierta con blancas**. La 6g entera está hecha. Ver «Lo que deja la fase 6g-2».
   - 6h. ✅ **Eslava, Cambio, Catalana, Nimzoindia (con negras y contra ella), India de Dama, India de Rey y Grünfeld**, en tres sesiones a la vez.
     Ver «Lo que deja la 6h».
   - ✅ **Trampas a propósito** en las guías (pestaña «Trampas» y «Poner trampas»). Cómo se añade una: `docs/tandas/trampas.md`.

> **Orden que sigue (decidido):**
> 1. **Oleadas 1 a 7** de `docs/catalogo-aperturas.md`: 101 guías en 28 tandas, cuatro sesiones a la vez, y una que junta tras cada oleada.
> 2. **Bloque «Que abrir la app dé ganas»**, con su propio plan.
> 3. **Oleadas 8 a 12** del catálogo: el resto, 86 guías.
> 4. **Revisión final** (fases 7, 8 y 9: revisar, optimizar, tutorial e instalación), que incluye todo lo anterior.

7. **Revisar todo** (ver también «Pendientes para la fase 7»): que nada falla y que no se ha roto nada de lo anterior (repaso, repertorios guardados, sincronización, copia, análisis,
   torneos, sin conexión, inglés, 4 combinaciones de tema, 375 px). Leer las guías con ojos críticos y contrastar cada afirmación.
8. **Optimizar**: tamaño de datos y de la app, carga bajo demanda, fluidez en móviles modestos, código duplicado.
9. **Tutorial e instalación**: que la gente sepa que existe y cómo funciona; publicar y, si el móvil está conectado, instalar con copia previa.

**Hecho cuando** (cada fase): tipos, lint, Vitest, `validate:content`, build y Playwright pasan; mirado en móvil a 375 px en los dos temas y modos;
textos en inglés; sin regresiones; paso de tutorial provisional si la función ya se ve; `docs/STATUS.md` al día; commit y push (la web se publica
sola), comprobando que la web sirve la versión nueva.

## Cómo se hace una guía (hecho en la fase 1)
Una guía son tres JSON y una línea; las pantallas no se tocan.

| Fichero | Qué es |
|---|---|
| `src/content/guides/<id>.json` | La guía en español. Tipos y comprobaciones: `src/lib/guide.ts` (`Guide`, `checkGuide`) |
| `src/content/guides-en/<id>.json` | Diccionario «texto español → inglés», completo y sin sobras |
| `src/content/guide-stats/<id>.json` | Frecuencias. **Se genera**, no se escribe |
| `src/content/guideIndex.ts` | Una entrada: nombre en los dos idiomas, color, ECO, inicio y otras formas de buscarla |

**Pasos**
1. `node scripts/guide-stats.ts extract alien="e4 c6 d4 d5 …" morra="e4 c5 d4"` (≈1 min; varias aperturas a la vez). Pide la muestra de `.cache/`.
   La raíz debe ser la posición más temprana de la que salga alguna línea (en el danés, `e4 e5 d4`).
2. `node scripts/guide-stats.ts at <id> "e4 c5 d4 …" --min=5`: qué responden ahí y cómo les va. Suma los órdenes de jugadas distintos.
3. `node scripts/probe-position.ts "moves:…"` para elegir las respuestas. Escribir la guía.
4. `node scripts/guide-stats.ts write <id>` cada vez que cambien las líneas; después `npm run validate:content -- --guides` (≈2 min la primera
   vez; luego solo lo nuevo).

**El formato**
- `lines`: la primera es la principal (`depth` 1, `from` 0). Las demás llevan en `from` la media jugada del rival que les da nombre y acaban en
  jugada del alumno. `mistake`: la media jugada en la que el rival falla (`from` o posterior); así entra en «Castiga el error».
- `also`: otras jugadas buenas en una posición. Se aceptan sin contarlas como fallo. Ponerlas sobre todo en los castigos.
- `notes`: una por posición (jugadas hechas hasta ahí), compartida por todas las líneas que pasan por ella. Obligatoria en cada jugada del alumno
  desde `from` y en la respuesta del rival. `arrow`: lo que ataca o adonde va la pieza que está en la primera casilla. Máximo 170 caracteres.
- `cost`: lo que pierde la jugada según el motor. Obligatorio si pierde más de 60; la app lo enseña. Es lo que marca «gambito» sin aflojar el resto.
- `plans`: el rival no mueve mientras se colocan las piezas; ninguna puede dar jaque. `avoid`: el fallo, su castigo y la jugada buena (la misma
  que enseñan las líneas).
- Las jugadas dentro de un texto van entre llaves, en inglés: `{Nf3}`. Las columnas, sin llaves: «columna d».
- En una posición solo se enseña una jugada: el validador avisa si dos líneas se contradicen, aunque lleguen por distinto orden.
- Vale para negras: `color: "black"`. Con negras están el Stafford y tres defensas (fase 5a).

**Lo que comprueba el validador**: todo lo anterior, que las respuestas frecuentes (una de cada 200 partidas de la apertura) tienen línea, que cada
castigo gana algo y que cada error lo es. **Lo que no comprueba**: que el texto diga la verdad. Releer cada nota con la posición delante; en
el danés salieron así varias frases falsas (una pieza clavada que «ataca», quién recupera qué).

**Añadido en la fase 2**
- **Muestra pequeña**: `guide-stats.ts extract --wide …` admite media 1000–2300 y partidas muy rápidas. Hay que apuntar el id en `WIDE` (mismo
  fichero) para que la banda guardada sea la de verdad. Solo lo usa el Alien.
- **Trasposiciones**: si la respuesta del rival lleva a una posición que ya se enseña por otro orden, `uncovered` la da por contestada.
- `cost` de 100 o más se lee «te cuesta 1,8 peones».
- **Orden al cambiar una guía**: frecuencias (`guide-stats.ts write <id>`), validador (`--guides`) y ficha (`node scripts/guide-facts.ts`, menos de
  un minuto). Si la ficha se queda vieja, avisa el validador y falla Vitest.

**La ficha sincera** (`src/content/guideFacts.json`, se genera; tipos en `src/lib/guideFacts.ts`, cálculo en `guideFactsBuild.ts`)
| Dato | De dónde sale |
|---|---|
| `results` | Partidas reales que llegaron a la apertura: ganadas, tablas y perdidas, desde tu lado |
| `reach` | De cada 100 rivales, cuántos te dejan llegar a ella tras la primera jugada de cada uno |
| `gives` | Lo que entregas en la línea principal: lo que te falta durante al menos dos jugadas tuyas seguidas, aunque luego lo recuperes |
| `worst` | Motor a profundidad 20: lo peor que te queda siguiendo la guía si el rival acierta siempre |
| `traps` | De cada 100 rivales que entran, cuántos caen en un error que la guía castiga |
| `parts` | Partes que hay que estudiar en cada nivel |

**Para la fase 3 (encontrar tu apertura)**
- `GUIDE_FACTS` (`src/content/guideFacts.ts`) pesa menos de 1 KB: sirve para buscar y recomendar sin abrir las guías. `riskOf` da el riesgo (1 a 3).
- «Poner trampas» → `traps`; «jugar tranquilo» → `riskOf` y `gives`; «estudiar poco» → `parts`. «Atacar al rey» no sale de ningún dato:
  habrá que añadirlo a `guideIndex.ts` a mano y justificarlo.
- Solo hay tres guías, todas gambitos con blancas. Los 30 repertorios no tienen ficha: calcularles los mismos datos (frecuencias y motor) o
  decir que son recomendaciones sin ficha. No inventar cifras.
- `traps` y `results` son de aficionados y no prometen nada: `results` cuenta a quien ya elige esa apertura, sepa o no jugarla.

**Añadido en la fase 3 (encontrar tu apertura)**
- `src/content/openingIndex.ts`: las 29 aperturas que se pueden aprender (8 guías y los repertorios, agrupados por apertura). **Al hacer una guía
  o un repertorio nuevo hay que apuntarlo aquí** y ejecutar `node scripts/opening-facts.ts`; si falta, falla Vitest.
- `src/content/openingFacts.json` se genera, y todas las aperturas se miden igual: muestra de Lichess, media 1000–1900, tres tramos de nivel con el
  mismo peso (si no, una apertura parece distinta solo por quién la juega).

| Dato | Qué es | Para qué |
|---|---|---|
| `first` | De cada 100 partidas, quién comete el primer error grave (dos peones o más) en 12 jugadas: rival, nadie o tú | Trampas y tranquilo |
| `mates` | De cada 100, las que ganas con mate en 25 jugadas o menos | Atacar al rey |
| `pawns` | Peones cambiados en la jugada 12 | Abierto o cerrado |
| `worst`, `win` | Como en la ficha sincera | Riesgo |
| `study` | Jugadas tuyas distintas que se enseñan, en cada repertorio o en la guía hasta «Saber defenderme» | Estudiar poco |

- Nada está clasificado a mano. «Jugar tranquilo» pide además riesgo bajo y no entregar nada (`fitsGoal`): sin eso salía la Najdorf.
- `first` no es `traps` de la ficha: `traps` cuenta solo los errores que la guía enseña a castigar.
- Recomendar: `recommend` en `src/lib/openingPick.ts`. Los pesos de cada respuesta sí son una decisión nuestra; las cifras, no. Si ninguna apertura
  destaca en lo que se pide (contra 1.d4 no hay ninguna de trampas), se dice.
- Rehacerlo: `extract` tarda unos 3 minutos y el motor 6 la primera vez (luego usa `.cache/openings/`). `n4-w-nimzo` no se recomienda: no eliges
  tú que te la jueguen.

**Para la fase 4 (practicar y mantener)**
- Las líneas de cada partida medida están en `.cache/openings/<id>.txt` (30 medias jugadas), pero para el «rival que se sale del guion» valen más
  las frecuencias por posición: `guide-stats/<id>.json` en las guías y `public/data/explorer/` en los repertorios.
- `startRep` (`repertoireStore.ts`) mete un repertorio entero sin quitar nada; `OPENINGS` da el nombre corto en los dos idiomas.
- «Lo que ya dominas» va en la ficha de cada apertura. Los repertorios aún no tienen ficha propia: hoy se abre su línea principal.
- Al acabar la línea principal de un repertorio recomendado, el resto de sus líneas esperan en «Mi repertorio», «por aprender».

## Lo que deja la fase 4 (practicar y mantener)
- **Lógica**: `src/lib/openingBook.ts`. `openingBook(guide, start, extra)` junta todas las líneas por posición; con él se sabe qué dominas
  (`lineMastery`), qué puede jugar el rival fuera del guion (`surprises`, `pickSurprise`) y dónde te saliste en una partida (`followBook`,
  `groupSlips`). Un repertorio del curso se trata como una guía con `repAsGuide`.
- **Dominada**: todas las jugadas de la línea recordadas al menos dos veces, estabilidad FSRS de 7 días o más y sin estar olvidándose. En la
  práctica, hay que acertarla otro día. **Floja**: aprendida, pero aún no. **Sin ver**: le faltan tarjetas.
- **El rival que se sale del guion**: sale de las frecuencias (`guide-stats/` o `public/data/explorer/`); si la respuesta no está en las líneas,
  el motor juzga tus 4 jugadas siguientes en el momento (`src/lib/offScript.ts`) y el porqué sale de `moveWhy`. No hay datos que generar.
- Las sorpresas ya vistas se guardan en el ajuste `guide:<id>` con la clave `s:…`: se sincroniza como lo demás y Supabase no cambia.

**Para la fase 5 (los demás gambitos, defenderse y partidas modelo)**
- Una guía nueva tiene todo esto sin hacer nada más: basta su JSON, su `guide-stats/` y su entrada en `OPENINGS`. Esa entrada (`start`) hace
  falta: con ella se sabe si en una partida te saliste de la apertura o elegiste otra.
- Con negras funciona igual (tests con la Caro-Kann), pero aún no hay ninguna guía con negras: mirar sus pantallas.
- Cambiar los `id` de las líneas de una guía rompe los enlaces `parte=m:<línea>`; cambiar sus jugadas hace que la línea vuelva a «sin ver».
- Los repertorios siguen escritos en español. Su ficha en inglés enseña el nombre de la apertura y las jugadas, sin la idea; se resuelve en la fase 6.

## Lo que deja la fase 5a (Stafford, defensas y partidas comentadas)
**Campos nuevos de una guía** (`src/lib/guide.ts`)
- `against`: el id del gambito que se defiende. Con él, la guía sale en «¿Te juegan un gambito?», enlaza con el gambito (y al revés) y no entra en
  `OPENINGS`: una defensa no se elige, te la encuentras. Apuntarlo también en `guideIndex.ts`.
- `reachFrom`: desde qué media jugada se cuenta «te lo juegan N de cada 100» (2 si no se dice). 4 en el Stafford y en las defensas del danés,
  el Smith-Morra y el Stafford.
- `games`: partidas comentadas. `stops` son las paradas: `at` (medias jugadas hechas), `text`, `arrow`; `ask` pide la jugada siguiente al alumno y
  exige otra parada justo después que la explique; `bad` marca un error que el motor debe confirmar. La última parada es el final.
- El validador exige que lo preguntado tenga **una sola respuesta buena** (la segunda, al menos 40 centésimas peor). Si no, no se pregunta.
- Las partidas no cuentan como parte del nivel: se marcan como vistas (`j:<id>` en `guide:<id>`), sin tarjetas de repaso. Pantalla: `ModelGameRun.tsx`.

**De dónde salen las partidas**: de la base de maestros de Lichess (`explorer.lichess.ovh/masters/pgn/<id>`) y, la que dio nombre al Stafford, de
Wikipedia. El enlace va en `source` y se ve en la app. Los comentarios son nuestros. No usar chessgames.com (rechaza las consultas automáticas).

**Para la fase 5b (Evans, escocés, de Rey y Viena)**
- Son 4 guías, 4 defensas y unas 8 partidas. Si no caben, hacer parejas completas (gambito, defensa y partidas), no mitades.
- Guías con blancas: raíz de `guide-stats.ts extract` en la posición más temprana. La misma muestra (`.cache/guides/<id>.txt`) sirve para la defensa,
  copiándola con el otro id.
- Al añadir un gambito: su entrada en `OPENINGS`, `opening-facts.ts extract` y `opening-facts.ts` (≈10 min en total). Las defensas no lo necesitan.
- Textos que dicen cuántos gambitos hay: paso `openings-guide` del tutorial (`steps.ts`) y su traducción.
- Al releer, lo que más falló: «pieza de más» sin contar los peones, «está seguro» en casillas que sí se atacan y flechas tapadas por otra pieza.

## Lo que deja la fase 5b (Evans, escocés, de Rey y Viena)
- 16 guías en total: 8 gambitos y sus 8 defensas, 744 líneas y 24 partidas comentadas. Ya no quedan gambitos pendientes.
- `givenUp` (`guideFactsBuild.ts`) miraba solo el final de la línea principal: el Gambito de Rey decía que no das «nada» y el Viena, «dos peones».
  Ahora cuenta lo que falta un rato, no un instante. En las defensas sale siempre vacío, y hay prueba.
- Lista de Aperturas: los gambitos van en rejilla de dos columnas, como las defensas (`GuideTile`). La tarjeta ancha queda para el buscador.
- Orden que funciona al añadir: `guide-stats.ts write` → validador → `guide-facts.ts` → `opening-facts.ts`. Con las fichas al revés, falla.
- Al releer, lo que más falló aquí: «gana la dama» cuando el rival podía tapar, «sin ningún riesgo» y «sus piezas siguen en casa» con una ya fuera.

**Para la fase 6 (los 30 repertorios)**
- Una guía de gambito tiene unas 60 líneas y un repertorio, 17 de media, con notas solo en español. Son unas 500 líneas: no caben en una sesión.
- Decidir primero, en la 6a, cómo se unen las dos cosas. Propuesta: que un repertorio pase a ser una guía (mismo formato, validador, ficha, inglés
  y pantallas) sin perder el progreso guardado: las tarjetas van por `repId`, así que hay que conservar los ids o migrarlos con prueba.
- Varios repertorios son la misma apertura en niveles seguidos (Italiana 1, 2 y 3; Dos Caballos 1, 2 y 3; Gambito de Dama Rehusado 1, 2 y 3): una
  sola guía con sus tres niveles los sustituye y ahorra trabajo.
- Tandas, de lo más jugado a lo menos (media 1000–1800):

| Tanda | Qué | Por qué |
|---|---|---|
| 6a ✅ | Con blancas contra la Siciliana | Es la respuesta más común que hoy va más corta: 1 línea en el nivel 1, 2 en el 2 y 5 en el 3 |
| 6b ✅ | Con negras, 1.e4 e5 frente a 2.Ac4 y 2.Cc3 | Hoy hay una línea de cada una, y ninguna en el nivel 1. Enlazar con `contra-viena`, que ya cubre 2.Cc3 Cf6 3.f4 |
| 6c ✅ | Italiana y Dos Caballos (blancas y negras) | Las que más se recomiendan al empezar |
| 6d ✅ | Gambito de Dama Rehusado y Londres | Lo básico contra 1.d4 y con 1.d4 |
| 6e ✅ | Caro-Kann, Escandinava y Escocesa | Las defensas más jugadas contra 1.e4 tras …e5 y la Siciliana, y la otra gran apertura abierta |
| 6f ✅ | Española y Berlinesa | La Española es la más larga: 94 líneas |
| 6g ✅ | Lo común a las cuatro Sicilianas con negras (cuando el rival no entra en la abierta), Kan y Taimanov | Se partió para no bajar la calidad |
| 6g-2 ✅ | Dragón y Najdorf con negras. **Y la Siciliana abierta con blancas de `n5-w-espanola`** (20 líneas de nivel 5) | Son las mismas posiciones desde los dos lados: se analizan una vez |
| 6h ✅ | Eslava, Nimzoindia, India de Dama, India de Rey, Grünfeld, Cambio y Catalana | Lo menos jugado a este nivel |

- Muestra: `guide-stats.ts extract` con la raíz más temprana (`e4 c5` para la 6a; `e4 e5` para la 6b).
- «Encuentra tu apertura» recomienda por ficha: al convertir un repertorio, comprobar que `openingFacts.json` y `study` siguen cuadrando.

## Lo que deja la fase 6a (contra la Siciliana con blancas)
- **Guía `alapin`** (1.e4 c5 2.c3): 128 líneas (14, 55 y 59 por nivel), 20 errores del rival con su castigo, 6 planes, 6 avisos y 3 partidas comentadas.
  Es lo que ya enseñaban contra 1…c5 los repertorios `n1-w-italiana`, `n1-w-escocesa`, `n2-w-pianissimo`, `n3-w-pianissimo` y `n4-w-espanola`.
- La Siciliana abierta de `n5-w-espanola` no entró: pasa a la 6g-2.
- **Decisión: los repertorios no se tocan ni se convierten.** La guía va al lado y el repertorio la ofrece. Así las líneas y sus tarjetas siguen
  igual y no hay nada que migrar. Una línea con las mismas jugadas en los dos sitios es la misma línea, con el mismo repaso.
- El enlace sale solo: `guidesInside` (`guideIndex.ts`) busca las guías de ese color cuyo `start` está en alguna línea del repertorio. Se ve en la
  ficha del repertorio («Una parte, a fondo») y al practicar una línea.
- **Pruebas que valen para todas las tandas sin tocarlas:** `guideProgress.test.ts` (el progreso anterior no cambia y llega a otro dispositivo),
  `repertoires.test.ts` (ninguna línea publicada desaparece, y la guía nunca manda otra jugada que el repertorio). En esta última solo hay que
  actualizar la lista de repertorios de la Alapin si se añade otro.
- `gambit: true` en `guideIndex.ts` separa los gambitos de las demás aperturas en la lista. Las guías de la fase 6 van sin él.

## Cómo se hace una guía (6h en adelante)
Todo desde la raíz del repositorio. Plantilla: `scripts/guides/alapin.mjs`; constructor: `scripts/guides/maker.mjs`.
1. **Partidas**: `guide-stats.ts extract` con la raíz más temprana → `.cache/guides/<id>.txt`.
2. **Qué responden**: `node scripts/guides/tree.ts <id> <color> "<jugadas>"`, una llamada por rama y varias a la vez (`--procs=3`).
3. **Qué jugar**: primero lo que ya enseña el repertorio (la prueba lo exige). El borrador, por `node scripts/guides/draft.ts`. Las dudas, en un fichero y `node scripts/guides/probe.ts`.
4. **Partidas modelo**: `node scripts/guides/games.ts <id de maestros>` dice qué momentos se pueden preguntar.
5. **Escribir** `scripts/guides/<id>.mjs` en los dos idiomas a la vez y ejecutarlo. `node scripts/guides/check.ts <id>` avisa en un segundo.
6. **Apuntarla** en `GUIDES` y en `OPENINGS` (las defensas y las `met`, solo en `GUIDES`). Si la apertura ya está en `OPENINGS` con `reps`, decidir ahí mismo
   si pasa a `guide` o si conviven (`reps` y `guide`): entonces se empieza por el repertorio, que es corto.
7. **Datos, en este orden**: `guide-stats.ts write <id>` → `validate-content.ts --guides --guide=<id>` (la primera vez falla solo por la ficha) →
   `guide-facts.ts` → `opening-facts.ts extract` y `opening-facts.ts` (unos 3 min, en segundo plano) → otra vez el validador.
8. **Releer cada nota contra su posición** (`node scripts/guides/reread.mjs <id>`). Es donde salen los fallos. En la 6a: contar mal los peones entregados,
   «lo mejor para él es…» sin preguntar al motor, «nadie defiende h7» con la torre en h8, «caerá después» cuando la pieza podía
   irse y «no puede moverse» cuando podía con jaque.
9. Si se añaden líneas a un repertorio: `node scripts/guides/repertoire-lines.ts`. Quitar una no está permitido; para cambiarla, las jugadas de antes van en su `was`.
10. Tutorial (`openings-guide` en `steps.ts` y su inglés) si cambia lo que dice, y las pantallas a 375 px.

## Lo que deja la fase 6b (con negras, 1.e4 e5 frente a 2.Ac4 y 2.Cc3)
- **Dos guías**: `contra-alfil` (`e4 e5 Bc4`, 98 líneas: 21, 32 y 45 por nivel) y `contra-vienesa` (`e4 e5 Nc3`, 71: 12, 18 y 41), con tres partidas
  comentadas cada una. El Gambito Viena (3.f4) no se repite: solo se dice 3…d5 y se enlaza `contra-viena`.
- **`met: true`** en la guía y en `guideIndex.ts`: «no la eliges, te la encuentras». No va en `OPENINGS` (no se recomienda), solo se exige contestar lo
  que pasa dentro de su `start`, y la ficha dice «Te lo juegan N de cada 100».
- **`see: [ids]`** en `guideIndex.ts`: guías que se enseñan al final de otra («También te puede tocar»).
- **`guidesMet`**: ofrece las guías `met` a quien juega la jugada anterior (aquí `e4 e5`), aunque su repertorio no tenga esa línea. Así salen también
  en el nivel 1 sin tocar los repertorios. Se ve en la ficha del repertorio y en «Encuentra tu apertura» (preguntas y «lo que quieres hacer»).
- **La horquilla** (…Cxe4 y …d5) sale en las dos: sus líneas y textos están una sola vez, en `scripts/guides/fork.mjs`.
- Herramientas nuevas: `S()` en `maker.mjs` (línea y notas a la vez, sin repetir jugadas) y `reread.mjs` (cada nota con el material contado).
- Prueba nueva en `repertoires.test.ts`: la misma posición nunca se contesta distinto en dos guías de negras.
- Al releer, lo que falló aquí: «pieza de más» cuando solo era un peón (en la horquilla el negro ya había dado un caballo) y «cae la torre» en
  una partida sin mirar si la dama podía escaparse.

## Lo que deja la fase 6c (Italiana y Dos Caballos, blancas y negras)
- **Tres guías**: `italiana` (blancas, 3.Ac4: 104 líneas), `doscaballos` (negras, 3…Cf6: 83) y `piano` (negras, 3…Ac5: 97), con tres partidas comentadas
  cada una. El Evans, el escocés, la apertura del Alfil y la Vienesa no se repiten: se enlazan.
- **4.d3 en los Dos Caballos: se enseña 4…Ae7 en todas partes.** Para el ordenador 4…Ac5, 4…h6 y 4…Ae7 están a una décima (−0,16, −0,23 y −0,26) y a
  nivel 1000–1900 se gana lo mismo. Gana 4…Ae7 porque sigue igual en todos los repertorios de Dos Caballos y las tres jugadas siguientes son fijas.
  Las guías `doscaballos` y `contra-alfil` dan 4…Ac5 por buena (`also`).
- **`was` en una línea de repertorio** (`RepLine`): las jugadas que tuvo antes. Quien las guardó las conserva con su progreso y no recibe la nueva; quien
  empieza aprende la nueva. Lo usan `lineAsSaved` (`lib/repertoire.ts`), `addRepLines` y `repGuide`. **Es la forma de cambiar una línea publicada.**
- **Una apertura puede tener `reps` y `guide` a la vez** en `OPENINGS`: «Aprenderla» abre el repertorio, que es corto, y «Ver la guía» queda al lado.
- `scripts/guides/antes.mjs`: qué contestar si el rival no llega a la Italiana (Española, Escocesa, 2.Ac4…). Lo comparten las dos guías de negras y
  servirá en la 6f (Española y Berlinesa).
- La prueba de «misma posición, misma jugada» vale ya también para la Italiana. Se salta a propósito la posición tras 3.Ac4: ahí se elige.
- **Ojo con las muestras**: `contra-escoces.txt` y `contra-alfil.txt` tienen partidas recortadas tras 2.Cf3. Al juntar ficheros hay que quitar las recortadas o
  se cuentan dos veces. La buena para 1.e4 e5 completo es `negra.txt` (521.367 partidas).
- Al releer, lo que falló aquí: «error» en jugadas que solo eran flojas (4.h3), un aviso que no lo era (tomar en c3 con el caballo) y un mate perdido por los
  dos en una partida relámpago, que se cuenta tal cual.

## Lo que deja la fase 6d (Londres y Gambito de Dama Rehusado)
- **Dos guías**: `londres` (blancas, 218 líneas: 64, 92 y 62 por nivel) y `qgd` (negras, 167: 45, 75 y 47), con tres partidas comentadas cada una.
  El Rehusado contesta a todo 1.d4 d5: también al Londres, al Colle, a 2.Cc3 y al gambito con e4.
- **`starts`: varios órdenes de jugadas para la misma apertura.** En la guía (`save({ start, starts })`) y, repetido, en `GUIDES`. `start` es el normal y
  `starts` los demás. Lo entienden la ficha, las frecuencias, el rival fuera del guion, «lo que dominas» y «en tus partidas» (`startsOf` e `inOpening` en
  `lib/guideProgress.ts`, `startsOfRep` en `openingIndex.ts`). No hace falta listar todos los órdenes: se reconoce la posición, venga por donde venga.
- **Qué se enseña con negras, siempre igual**: …d5, …e6, …Cf6, …Ae7 y enroque; en d5 se retoma con el peón e; …dxc4 cuando el alfil de f1 ya se ha movido; y
  sin c4 del rival, golpe con …c5. Contra Af4 y Cc3 sin c4, …a6 (quita b5).
- **Los repertorios no se han tocado.** Una prueba nueva exige que cada repertorio corto juegue lo mismo que su guía, por cualquier orden.
- El alias «gambito de dama» es del Rehusado. Al buscar «gambito» sale, porque se llama así, aunque no lo sea.
- Al releer, lo que falló aquí: llamar «error» a jugadas que el motor no castiga (22 veces entre las dos guías; se marca solo si pierde 60 o más frente a la
  posición de antes), flechas que repiten una captura (la pieza ya no está) y una amenaza inventada, que se cazó preguntando al motor.
- Datos en `.cache/guides/`: `londres.txt` y `qgd.txt` (441.711 partidas de 1.d4 d5).

## Lo que deja la fase 6e (Caro-Kann, Escandinava y Escocesa)
- **Tres guías**: `caro` (negras, 1…c6: 181 líneas, 58, 69 y 54 por nivel), `escandinava` (negras, 1…d5: 160; 61, 55 y 44) y `escocesa` (blancas, 3.d4: 115;
  44, 47 y 24), con tres partidas comentadas cada una.
- **Los repertorios no se han tocado**: las guías juegan lo mismo que ellos. Con negras, la Caro y la Escandinava solo se separan en la primera jugada, donde se elige.
- **No se repite**: la Caro enlaza `contra-alien`; la Escandinava, `caro`; la Escocesa y el gambito escocés se enlazan la una a la otra. El Stafford se
  contesta con una línea y se remite a su guía.
- **Fichas**: la Escandinava es honesta con su precio (hasta un peón de desventaja si el rival acierta siempre); la Caro queda en medio peón; la Escocesa, igualada.
- **El buscador pone primero la guía que se llama justo así** (`findGuides`): «caro-kann» daba antes el Alien Gambit.
- Herramientas nuevas:
  - `node scripts/guides/draft.ts <muestra> <white|black> <líneas.txt> --procs=12`: repasa un borrador en 30 s, antes de escribir textos (dice qué respuestas
    faltan, qué jugadas pierden demasiado y dónde hay dos jugadas para la misma posición). **Empezar por aquí ahorra casi todos los errores del validador.**
  - `tree.ts --reps`: enseña qué juega ya el repertorio en cada rama.
  - `scripts/guides/sin-cc6.mjs`: la Philidor y la Petrov con blancas, compartidas por la Italiana y la Escocesa.
- `guide-facts.ts` va siempre **después** del validador: aprovecha lo que este ya calculó.
- Al releer, lo que falló aquí: «todo fuera» con un alfil aún en casa, «pieza sin apoyo» cuando la defendía un caballo, flechas que atraviesan una pieza y
  preguntar en una partida una jugada que no era la única buena.
- Datos en `.cache/guides/`: `escocesa.txt` es 1.e4 e5 completo.

## Lo que deja la fase 6f (Española y Berlinesa)
- **Dos guías**: `espanola` (blancas, 3.Ab5: 164 líneas; 29, 68 y 67 por nivel) y `berlinesa` (negras, 3…Cf6: 115; 24, 48 y 43), con tres partidas
  comentadas cada una.
- **La Española va por lo que se encuentra un aficionado**: 3…d6, 3…Cf6, 3…a6 y 3…Ac5 primero. La Breyer, la Zaitsev, el Marshall, el Arcángel y la Møller, solo en
  el nivel 3. La idea que se repite: si e4 está defendido, Axc6 y Cxe5 gana un peón.
- **Los repertorios no se han tocado**: las dos guías juegan lo mismo que ellos, y la prueba lo exige. El progreso guardado no cambia.
- **Tras 3.Ab5, con negras se elige**: …Cf6 en la Berlinesa, …a6 en lo corto de `doscaballos` y `piano` (`antes.mjs`), que dan …Cf6 por buena (`also`) y
  enlazan la Berlinesa. La prueba de «misma posición, misma jugada» se salta esa posición, como la de 3.Ac4, y ahora vigila también la Berlinesa.
- **No se repite**: 4.Cc3 contra la Berlinesa son los Cuatro Caballos y juega lo mismo que `contra-vienesa`; la Italiana sigue en `doscaballos` (4.d3 …Ae7, sin cambios).
- **Detalles que se deciden una vez**: con negras, tras Axc6 se retoma con el peón d si …Dd4 gana e5; con c3 o De2 jugados, con el b.
- El buscador también pone primero la que se llama así tras los dos puntos («berlinesa» → «Española: Berlinesa»).
- Compartido: `beforeSpanish` en `antes.mjs` (todo menos la Española) y `againstStafford` en `sin-cc6.mjs`.
- **`guide-stats.ts write` y `at` van unas 5 veces más rápido** y sin gastar 10 GB: dejan de seguir una partida cuando ya no puede llegar a ninguna posición pedida.
  Mismo resultado, comprobado en tres guías.
- **Ojo con las muestras**: en `escocesa.txt` y `negra.txt` las partidas con 3.Ab5 están recortadas a 8 medias jugadas. La buena para 1.e4 e5 completo es
  `espanola.txt` (521.367 partidas, 30 medias jugadas).
- Al releer, lo que falló aquí: «clavas» con un peón en medio (…Ab4 con el peón aún en d2), flechas que atraviesan una pieza y otra vez «error» en jugadas flojas (8).

## Lo que deja la fase 6g (contra las antisicilianas, Kan y Taimanov)
- **Tres guías con negras**: `antisiciliana` (125 líneas: 32, 54 y 39 por nivel), `kan` (136: 35, 55 y 46) y `taimanov` (145: 33, 56 y 56), con tres partidas
  comentadas cada una.
- **`antisiciliana` es lo común a las cuatro Sicilianas** (`met`, como `contra-alfil`): 2.Ac4, 2.c3, 2.d4 sin entrar en la abierta, 2.f4 y las raras. Vale igual
  para el Dragón y la Najdorf y ya sale en sus repertorios. No lleva 2.Cc3: tras …e6 y tras …d6 se juega distinto.
- `scripts/guides/sin-abierta-e6.mjs` (`notOpenE6`): 2.Cc3 e6, y 2.Cf3 e6 sin 3.d4 (o con 4.Dxd4, 4.Ac4…). Lo comparten Kan y Taimanov. Solo se separan tras 3.Cc3 (…a6 o …Cc6).
- **Una sola respuesta a la Alapin y al Smith-Morra en las cuatro: …Cf6.** La Kan y la Taimanov enseñaban …d5 y …dxc3; el Dragón, la Najdorf y `contra-morra`,
  …Cf6. Entre aficionados se gana lo mismo (…d5 y …Cf6, a menos de 2 puntos) y así se aprende una vez y vale siempre. Cambiadas tres líneas en cada uno de los
  dos repertorios con `was`: quien las tenía conserva sus jugadas y su progreso. …d5 y …dxc3 se dan por buenas (`also`).
- **2.Ac4 no estaba en ningún repertorio de Siciliana** y es lo segundo más jugado (13 de cada 100): añadida una línea en los cuatro, y 3.Ac4 en Kan y Taimanov.
- El buscador pone antes las que llevan lo escrito en el nombre («kan» daba antes la Caro-Kann).
- Pruebas: `repertoires.test.ts` exige la guía `met` en las cuatro Sicilianas y vigila que Kan, Taimanov y las demás no se contradigan (salta la posición tras
  4.Cxd4 y tras 3.Cc3, donde se elige).
- Al releer, lo que falló aquí: flechas que atraviesan una pieza (12), «dos damas» cuando solo había una, dos avisos que el motor no confirmaba (quitados) y una partida
  repetida en otra guía (lo caza `guide.test.ts`).
- Datos en `.cache/guides/`: `siciliana.txt` es 1.e4 c5 completo (158.490 partidas, 30 medias jugadas, sin ramas recortadas). Tarda más de un minuto en repasarse
  entera: hacer antes una muestra por rama y pasar varias a la vez.

**Para la 6g-2 (hecha)**
- Basta añadir `guide` a `dragon` y `najdorf` en `OPENINGS` y `see: ['antisiciliana', 'contra-morra']` en `GUIDES`.
- Falta su fichero compartido, como `sin-abierta-e6.mjs` pero con …d6: 2.Cc3 d6 (f4, g3, Ac4), 3.Ab5+, 3.c3, 3.Ac4, 3.Cc3, 3.d3 y 4.Dxd4. Las segundas jugadas se enlazan.
- En `repertoires.test.ts`, añadirlas a `own` y saltar 1.e4 c5 2.Cf3, 2.Cc3 (…e6 o …d6) y 5.Cc3 (…g6 o …a6).
- **Con blancas**: al escribir contra Kan y Taimanov, mirar `kan` y `taimanov` para no contradecirlas: contra la Kan la más exigente es 5.Ad3; 5.Cxc6 contra la Taimanov ayuda al negro.
- Orden que ha ido bien: borrador de líneas → `draft.ts` → escribir → `check.ts` → frecuencias → validador → ficha → releer.

## Lo que deja la fase 6g-2 (Dragón, Najdorf y la abierta con blancas)
- **Tres guías**: `dragon` (206 líneas: 41, 79 y 86 por nivel) y `najdorf` (200: 43, 75 y 82) con negras, y `abierta` (262: 41, 102 y 119) con blancas, con tres
  partidas comentadas cada una. **Con esto la 6g entera está hecha.**
- **La abierta va por la respuesta del rival**: contra …d6, un solo plan (Ae3, f3, Dd2, enroque largo y g4); contra …Cc6, según siga (…e5, …g6, …Cf6, …d6); contra …e6, la
  Kan (5.Ad3), la Taimanov (Cc3 y Ae3) y …Cf6; y las raras (…a6, …Cf6, …d5, …b6, …g6, …e5). La ficha dice para quién es: la que más promete y la que más estudio pide.
  La `alapin` sigue siendo la sencilla, y cada una enlaza la otra (`see`).
- **Blancas contra negras**: una prueba nueva (`repertoires.test.ts`) exige que la abierta conteste todo lo que enseñan Kan, Taimanov, Dragón y Najdorf en las posiciones que
  comparten, y que ninguna juegue lo que otra marca como error.
- **`scripts/guides/sin-abierta-d6.mjs`** (`notOpenD6`) es lo común al Dragón y la Najdorf cuando el rival no entra; las segundas jugadas se enlazan a `antisiciliana`.
- **Dos líneas de repertorio cambiadas, con `was`** (se conservan las jugadas de antes y su progreso): en el Dragón, contra 6.f4 ahora …Cc6; en la Najdorf, 13…O-O en vez de
  13…Cc5. Las dos, por el motor.
- La abierta comparte repertorio con la Española (`n5-w-espanola`): en `OPENINGS` va solo con su guía, sin `reps`.
- **`race` en `openingFacts.json`** (calculado: reyes enrocados en lados opuestos en la línea principal): esas aperturas no salen en «jugar tranquilo».
- Al releer, lo que falló aquí: «nadie cuida b6» cuando la cuidaba la dama, «su rey tiene que moverse» cuando un alfil podía tomar, flechas que atraviesan una pieza,
  nombres de línea repetidos y avisos que el motor no confirmaba (quitados).

**Para la 6h, hecha (Eslava, Nimzoindia, India de Dama, India de Rey, Grünfeld, Cambio y Catalana)**
- Son siete: partirla si hace falta, como la 6g. Una agrupación natural: Eslava, Cambio y Catalana (…d5); Nimzoindia e India de Dama (…e6); India de Rey y Grünfeld (…g6).
- **Lo que se comparte, una vez**: qué hacer si el rival no juega c4 (Londres, Cf3 y g3, Trompowsky). Mirar antes lo que ya enseñan `qgd` y `londres`, y seguir el modelo de
  `antisiciliana` (`met`) o de `sin-abierta-*.mjs`.
- Nimzoindia e India de Dama se reparten la misma primera parte (3.Cc3 o 3.Cf3): enlazarlas entre sí.
- Cambio y Catalana son de blancas: comprobar que no contradicen a `qgd`, y ampliar a ellas la prueba «vista desde los dos lados».
- Las entradas ya están en `OPENINGS` con `reps`: decidir en cada una si pasa a `guide` o conviven.
- Muestras: `qgd.txt` es solo 1.d4 d5 (vale para Eslava y Cambio); falta sacar 1.d4 Cf6 (`guide-stats.ts extract` con esa raíz).

## Lo que deja la 6h y juntar las trampas
- **Ocho guías**: `eslava` (186 líneas), `cambio` (283), `catalana` (316), `nimzo` (171), `indiadama` (163), `contra-nimzo` (78, `met`), `indiarey` (260) y `grunfeld`
  (248). Son 43 en total. Decisiones de cada una: `docs/tandas/6h-a.md`, `6h-b.md` y `6h-c.md`.
- **Si el rival no juega c4** hay tres versiones, a propósito: `sin-c4.mjs` (con …d5: Rehusado y Eslava), `sin-c4-e6.mjs` (Nimzoindia e India de Dama) y `sin-c4-g6.mjs` (India de
  Rey y Grünfeld). Encajan: donde llegan a la misma posición se juega lo mismo, salvo donde se elige defensa. La lista de esos sitios está en `repertoires.test.ts`.
- **Contradicciones encontradas al juntar, arregladas**: el Cambio y `contra-nimzo` contestaban distinto a …b6 con …Ab4 (ahora 5.Ad3 en las dos) y a …Cc6 (ahora 4.e4); y contra Cc3 con Ag5,
  las de …e6 jugaban …h6 y las de …g6 enrocaban (las dos valen en las dos).
- **Las pruebas no miraban lo de antes de la apertura**: `guidePositions` empieza en `start`, así que casi media guía de 1.d4 quedaba sin vigilar. `differ` y `whole`, en
  `repertoires.test.ts`, recorren las líneas enteras. **Usarlas en las tandas nuevas.**
- **Aperturas, por pestañas** (`GuideCards.tsx`): con blancas, contra 1.e4, contra 1.d4 y gambitos. Seis de un vistazo (las empezadas, delante; luego, por nivel) y «Ver las N». Se lee el
  progreso de todas de una vez (`useGuidesDone`). Una guía nueva cae sola en su pestaña por su color y su `start`.
- **Trampas de las guías nuevas**: ninguna. Buscadas en las ocho con las partidas y con el motor (en unos 100 s por guía, empezando por las posiciones que más se ven; las raras quedan sin mirar): lo que sale son capturas que pierden una pieza a la primera, sin nada que tiente, o cebos en los que casi nadie pica (el mejor, un 7 %). El gambito Halosar (la dama en b4 contra el Blackmar-Diemer) castiga de verdad, pero solo hay 14 partidas, no nace dentro de ninguna guía y el error llega una jugada tarde. Mejor sin trampas que con una floja.

## Plantilla para sesiones en paralelo
**Encargo de cada tanda** (copiar y rellenar): «Haz la tanda T__ del catálogo: guías __. Lee `CLAUDE.md`, «Cómo se hace una guía» y «Lo que deja la 6h» en `docs/plan-aperturas.md`, y la tanda en
`docs/catalogo-aperturas.md` («Depende de» y «No contradecir a»). Trabaja en tu copia; no publiques. Deja `docs/tandas/T__.md`.»
1. **Tocar solo lo suyo**: `<id>.mjs`, sus tres JSON y su fichero común, con el nombre de la tanda. Si hay que cambiar una guía ya hecha, se apunta en la nota; no se cambia.
2. **Índices** (`guideIndex.ts`, `openingIndex.ts`): solo sus entradas, en un bloque seguido y **una entrada por línea**. Chocan siempre, pero así se juntan solas.
3. **No subir** `guideFacts.json`, `openingFacts.json` ni `trapIndex.json`: se generan al juntar. `repertoireLines.json`, sí, y al juntar se regenera.
4. **Pruebas**: añadir las guías a `differ` y a «vista desde los dos lados», con los sitios donde se elige y por qué. En `guide.test.ts`, solo líneas nuevas: la lista de «londres» la tocaron las tres tandas.
5. **Trampas**: buscarlas al hacer la guía (`traps.ts`); si no salen, decirlo.
6. **Nota final**: decisiones, repertorios cambiados (`was`), búsquedas que deben salir, frase del tutorial y lo que falta por comprobar.
7. **Cuidar el equipo**: cada copia lanza muchos motores. Con cuatro sesiones, `--procs=3` y no compilar a la vez que las pruebas de pantalla.

**Al juntar, en este orden**: ramas de una en una (primero la que toque código común) → conflictos de los índices → `repertoire-lines.ts` → enlazar las muestras de `.cache/guides` y sumar
`guide-eval.json`, `guide-facts.json` y `repertoire-eval.json` de cada copia (ahorra casi todo el motor) → `repertoires.test.ts` → `guide-stats.ts write` de lo cambiado → trampas →
`trap-index.ts` → validador → `guide-facts.ts` → `opening-facts.ts extract` y `opening-facts.ts` → revisar, optimizar y tutorial.
**Lo que dio problemas**: git en Windows cambia los finales de línea (los scripts que buscan texto deben contar con `\r\n`, y un fichero puede salir «cambiado entero»: mirar con
`--ignore-cr-at-eol`); y las dudas entre tandas solo se ven con todas juntas, así que la que junta debe comparar línea a línea, no fiarse de que las pruebas estén en verde.

**Pendientes para la fase 7 (revisar todo)**
- ~~Flecha «NaN» en la consola~~: arreglada en la 6e (`Board.tsx`). Se dibujaba al quitar el tablero de la pantalla, no al abrirlo.
- ~~El buscador de aperturas queda muy abajo~~: sube arriba, y las guías van por pestañas (al juntar la 6h).
- La web publicada bloquea tres letras incrustadas por su regla de seguridad (`font-src 'self'` en `public/_headers`): salen avisos en la consola.
- En inglés, la ficha de los repertorios antiguos solo enseña el nombre y las jugadas: sus textos siguen en español.
- No se han leído todas las explicaciones del rival que se sale del guion: se escriben solas y son muchas.
- Las partidas comentadas no se han contrastado con una segunda fuente: jugadas, nombres, lugar y resultado son los de la base de maestros.
- **404 al publicar, en la 6b**: en el primer segundo tras el cambio de versión, una pestaña nueva (de cuatro) recibió 404 en seis ficheros
  (`App-….js` entre ellos). Se recuperó sola en unos 2 s. No se llegó a mirar qué ve quien ya tenía la app abierta en ese momento.
