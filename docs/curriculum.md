# Temario de Jaque: cinco escalones, seis pilares

El temario de Jaque es una escalera de cinco niveles. Su columna vertebral es el Método de los Pasos: cada nivel añade motivos tácticos nuevos y también exige calcular más jugadas. A esa escalera se le suman el orden de finales de Silman y De la Villa, los elementos posicionales de Nimzowitsch y los desequilibrios de Silman, y los hábitos de pensamiento de Heisman, Kotov y Aagaard. **La profundidad de cálculo sirve como meta medible por nivel**: unas 2–4 medias jugadas en Iniciación, 3–6 en Club bajo, 5–8 en Club, 7–10 en Avanzado y 9 o más en Experto. Todos los libros de finales consultados siguen el mismo orden: mates básicos, rey y peón, pieza contra peón, técnica de peones, torres y, por último, piezas menores, damas y fortalezas. Las bandas de Silman coinciden casi exactamente con los cinco niveles de la app. En estrategia, por debajo de 1200 bastan los principios (centro, desarrollo, rey seguro, piezas activas, debilidades de peones sencillas). Las familias de estructuras de Soltis y Flores Ríos empiezan en Avanzado. En formato, la app combina cuatro modelos: los puzzles temáticos gratuitos de Lichess filtrados por etiqueta, la repetición espaciada de Chessable (aquí con FSRS), los ciclos Woodpecker sobre un conjunto fijo y el diagnóstico por áreas de Aimchess para analizar las partidas propias. Los repertorios siguen dos hilos de continuidad. El de 1.e4 e5 va de la Italiana al Pianissimo y de ahí a la Española. El de …c6/…d5 va de la Escandinava a la Caro-Kann y de ahí a la Eslava. Este documento será `docs/curriculum.md`. **Toda partida, posición o FEN citada lleva la marca "(validar)"** porque debe pasar el validador (chess.js + Stockfish) antes de convertirse en lección.

## Principios, progresión y mapa de fuentes

### Cómo progresa la escalera
Cada nivel enseña primero los motivos de uno en uno, en bloques etiquetados (aprender el patrón). Después los mezcla sin etiqueta (reconocer el patrón). Al final llegan los ciclos Woodpecker: un conjunto fijo de 100–300 puzzles por nivel que se repasa en ciclos con un tiempo objetivo cada vez menor. En la versión original del método los ciclos son unos siete y el tiempo se reduce aproximadamente a la mitad en cada uno. La velocidad y el reconocimiento importan más que memorizar ([Quality Chess](https://blog.qualitychess.co.uk/?p=6598); [Chess.com](https://www.chess.com/blog/thrillchester/my-first-experience-with-the-woodpecker-method)). Las pruebas de eficacia del método son anecdóticas: un usuario reporta ~80 % de acierto en el nivel intermedio y ~48 % en el avanzado. Por eso el ciclo es una herramienta y no un dogma. La programación de repasos con FSRS a nivel de puzzle encaja de forma natural con ese ciclo.

El orden de los motivos tácticos coincide en Pasos, Yusupov y Polgar. Primero va el ataque doble; después la clavada y la eliminación del defensor; luego el ataque y el jaque a la descubierta; después los rayos X; luego atracción, desviación, interferencia y despeje; después la ruptura y la carrera de peones; y al final los motivos combinados y las jugadas tranquilas ([Beginchess](https://beginchess.com/2009/07/23/the-step-method-in-chess/); [GrandPatzer](https://grandpatzerchess.blogspot.com/2009/07/build-up-your-chess-2-by-artur-yusupov.html); [Chess.com](https://chess.com/article/view/book-review-chess-tactics-for-champions)). El cálculo crece en paralelo. Empieza con el hábito anti-"Hope Chess" de Heisman: antes de mover, comprobar qué amenaza el rival y qué jaques, capturas y amenazas hay. Sigue con las jugadas candidatas y el árbol de Kotov, que conviene enseñar sin rigidez porque Dvoretsky y Aagaard lo corrigieron. Termina con la caja de herramientas de Aagaard: comparación, eliminación, jugadas intermedias, profilaxis, imaginación y trampas ([Heisman](https://www.chess.com/article/view/passive-vs-basic-hope-chess); [Leitão](https://rafaelleitao.com/candidate-moves-technique); [NIC](https://www.newinchess.com/media/wysiwyg/product_pdf/7114.pdf)). Yusupov dedica capítulos explícitos a las "jugadas candidatas" y a las "prioridades al calcular" en su primer nivel. Por eso el método de pensamiento formal entra en Club como muy tarde.

### Qué fuente alimenta cada nivel

| Nivel | Táctica y cálculo | Finales | Estrategia / medio juego | Formato y apps |
|---|---|---|---|---|
| 1 Iniciación (0–800) | Pasos 1–2; Heisman ("¿qué amenaza?") | Silman sin clasificar–999; De la Villa *100 Basic* caps. 1, 4 | Principios de apertura; partidas comentadas al estilo de Chernev | Lichess Practice "Piece Checkmates I"; puzzles `mateIn1`/`hangingPiece` |
| 2 Club bajo (800–1200) | Paso 3; rutina "Real Chess" de Heisman | Silman E; De la Villa *Basic* caps. 4–9 | Columnas, 7.ª fila, debilidades de peones | Lichess "Learn from your mistakes"; mazo personal FSRS |
| 3 Club (1200–1600) | Paso 4; Yusupov *Build Up* (U1500); Kotov; Polgar; Woodpecker fácil+intermedio | Silman D–C (incluye Lucena/Philidor); De la Villa *Basic* caps. 8–14 | Desequilibrios de Silman; *Mi sistema* de Nimzowitsch (elementos) | Puzzles con tiempo; ciclos Woodpecker |
| 4 Avanzado (1600–2000) | Paso 5; Yusupov *Boost* (U1800); Aagaard (comparación, eliminación, intermedias) | Silman B–A; De la Villa *100 Endgames* | Soltis / Flores Ríos (familias de estructuras); profilaxis | Diagnóstico tipo Aimchess; Woodpecker avanzado |
| 5 Experto (2000+) | Paso 6; Yusupov *Evolve* (U2100); Aagaard (imaginación, trampas, posiciones difíciles) | Silman Expert–Master; Dvoretsky (núcleo esencial) | Transformación de ventajas; profilaxis avanzada | Pruebas con tiempo; puzzles `master`/`superGM` |

Los números de rating de las fuentes no coinciden entre sí. La introducción del método dice que el Paso 5 lleva a ~1900 y el Paso 6 a ~2100; otras fuentes colocan el Paso 4 en ~1750. Yusupov rotula sus niveles como U1500/U1800/U2100, pero Quality Chess los vende como U2000/U2200/U2400 ([Beginchess](https://beginchess.com/2009/07/23/the-step-method-in-chess/); [GrandPatzer](https://grandpatzerchess.blogspot.com/2009/07/build-up-your-chess-2-by-artur-yusupov.html)). La asignación de este temario toma el punto medio y debe calibrarse con datos reales de la app.

### Convenciones para quien escriba las lecciones
Cada lección tiene un id estable `N{nivel}-{pilar}-{nn}`. Los pilares son `TAC` (Táctica), `CAL` (Cálculo), `FIN` (Finales), `EST` (Estrategia y estructuras), `MED` (Medio juego típico) y `ANA` (Análisis de partidas propias). Las etiquetas de puzzle son claves de Lichess tomadas de `puzzleTheme.xml` ([lila](https://github.com/lichess-org/lila/blob/master/translation/source/puzzleTheme.xml)). Las notas de investigación abreviaban algunos patrones de mate (por ejemplo "smothered"); aquí se escriben con el sufijo `Mate` (`smotheredMate`, `backRankMate`…), que es como aparecen en el CSV de puzzles, pero conviene confirmarlo (ver lagunas). Las referencias a partidas y posiciones llevan dos marcas. "(validar)" significa que la referencia viene de las notas de investigación. "(propuesta; validar)" significa que la añadió el redactor por conocimiento general y necesita además comprobar jugadores, año y jugadas. Solo se incluyen FEN que aparecen en las notas. El resto de posiciones debe construirse y validarse al escribir la lección. Los textos se redactan siempre con palabras propias; los libros son solo referencia.

---

## Nivel 1 — Iniciación (0–800)

Meta de cálculo: 1–2 medias jugadas, como máximo 2–4. Pregunta central: "¿hay algo colgando y qué amenaza su última jugada?". Material de referencia: Pasos 1–2 y Silman sin clasificar–999.

### Táctica (N1-TAC)
1. **N1-TAC-01 — ¿Cuánto vale cada pieza?** Objetivos: comparar el valor de las piezas; decidir si un cambio conviene. Conceptos: valores aproximados, cambio favorable, "ganar material". Ejemplos: posiciones construidas de captura simple. Lichess: `hangingPiece`, `oneMove`.
2. **N1-TAC-02 — Piezas colgadas: cazarlas y protegerlas.** Objetivos: detectar piezas sin defensa propias y ajenas. Conceptos: atacada/defendida, contar atacantes contra defensores. Ejemplos: construidas. Lichess: `hangingPiece`, `oneMove`.
3. **N1-TAC-03 — Jaque, mate y mate en 1.** Objetivos: distinguir jaque, mate y ahogado; encontrar mates en una jugada. Conceptos: las tres formas de salir del jaque. Ejemplos: construidas. Lichess: `mateIn1`, `mate`.
4. **N1-TAC-04 — El mate del pasillo.** Objetivos: reconocer el rey encerrado por sus propios peones; prevenirlo. Conceptos: primera fila, "hacer luft". Ejemplos: construidas. Lichess: `backRankMate`, `mateIn1`.
5. **N1-TAC-05 — Ataque doble de dama y caballo.** Objetivos: encontrar jugadas que atacan dos objetivos a la vez. Conceptos: el doble ataque según el método de los Pasos (uno o más atacantes contra dos objetivos, que pueden ser material o el rey) ([Lichess/HanSchut](https://www.lichess.org/@/HanSchut/blog/the-steps-method-attacking-targets/0L2Mbyvw)); horquilla. Ejemplos: construidas. Lichess: `fork`, `short`.
6. **N1-TAC-06 — Horquillas de peón y de rey.** Objetivos: usar las piezas "pequeñas" para atacar dos veces. Conceptos: el peón ataca en diagonal; el rey también ataca. Lichess: `fork`.
7. **N1-TAC-07 — Coronar el peón.** Objetivos: coronar con seguridad; elegir la pieza adecuada. Conceptos: casilla de coronación, coronar con jaque. Lichess: `promotion`, `advancedPawn`.
8. **N1-TAC-08 — El punto débil f2/f7.** Objetivos: entender por qué f7 es frágil al inicio; defenderse del mate del pastor. Conceptos: casilla defendida solo por el rey. Ejemplos: Mate del pastor, 1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6?? 4.Qxf7# (validar). Lichess: `attackingF2F7`, `mateIn1`.
9. **N1-TAC-09 — La captura al paso.** Objetivos: saber cuándo es legal y cuándo conviene. Lichess: `enPassant`.

### Cálculo (N1-CAL)
1. **N1-CAL-01 — ¿Qué quiere mi rival?** Objetivos: preguntarse antes de cada jugada qué amenaza la última jugada contraria. Conceptos: el antídoto contra el "Hope Chess" de Heisman, es decir, jugar sin comprobar si el rival tiene una amenaza que no podremos parar ([Chess.com/Heisman](https://www.chess.com/article/view/passive-vs-basic-hope-chess)). Lichess: `hangingPiece`, `defensiveMove`.
2. **N1-CAL-02 — Contar atacantes y defensores.** Objetivos: decidir si una captura gana o pierde material. Conceptos: secuencia de cambios en una casilla. Lichess: `hangingPiece`.
3. **N1-CAL-03 — Jaques, capturas y amenazas.** Objetivos: revisar en este orden las jugadas forzantes propias y ajenas. Conceptos: la lista de comprobación JCA. Lichess: `oneMove`, `mateIn1`.
4. **N1-CAL-04 — Ver la respuesta del rival.** Objetivos: imaginar la jugada propia y la mejor respuesta (2 medias jugadas). Conceptos: "¿y luego qué?". Lichess: `short`.
5. **N1-CAL-05 — Resolver sin mover las piezas.** Objetivos: encontrar el mate en 1 mirando el tablero sin arrastrar piezas. Conceptos: visualización básica. Lichess: `mateIn1`.
6. **N1-CAL-06 — Parar un mate en 1.** Objetivos: encontrar la defensa ante una amenaza de mate. Lichess: `defensiveMove`, `mateIn1`.

### Finales (N1-FIN)
1. **N1-FIN-01 — El ahogado: cómo no regalar tablas.** Objetivos: reconocer el ahogado y evitarlo cuando se va ganando. Conceptos: el rey sin movimientos legales y sin estar en jaque. Ejemplos: construidas. Lichess: `endgame`.
2. **N1-FIN-02 — Mate de la escalera con dos piezas pesadas.** Objetivos: dar mate con dos torres o con dama y torre. Conceptos: las piezas se turnan para cortar filas. Lichess: `mate`, `endgame`.
3. **N1-FIN-03 — Rey y dama contra rey.** Objetivos: dar mate en menos de diez jugadas. Conceptos: encajonar al rey, acercar el rey propio, cuidado con el ahogado. Lichess: `queenEndgame`, `mate`.
4. **N1-FIN-04 — Rey y torre contra rey.** Objetivos: dar mate con la técnica de la caja. Conceptos: reducir el espacio del rey, oposición de los reyes, jugadas de espera. Lichess: `rookEndgame`, `mate`.
5. **N1-FIN-05 — La regla del cuadrado.** Objetivos: saber sin calcular si el rey alcanza a un peón pasado. Conceptos: cuadrado del peón, salida desde la segunda fila. Lichess: `pawnEndgame`, `advancedPawn`.
6. **N1-FIN-06 — Rey y peón contra rey: el rey delante.** Objetivos: saber que el rey debe ir delante de su peón. Conceptos: escoltar el peón; apartar al rey rival con el propio. Lichess: `pawnEndgame`.

### Estrategia y estructuras (N1-EST)
1. **N1-EST-01 — El centro manda.** Objetivos: ocupar o controlar e4/d4/e5/d5. Conceptos: espacio, movilidad.
2. **N1-EST-02 — Desarrollar todas las piezas.** Objetivos: sacar caballos y alfiles antes de mover dos veces la misma pieza. Conceptos: tiempos, ventaja de desarrollo.
3. **N1-EST-03 — El enroque y la seguridad del rey.** Objetivos: enrocar pronto y no debilitar el escudo de peones. Lichess: `castling`.
4. **N1-EST-04 — No saques la dama demasiado pronto.** Objetivos: entender por qué una dama expuesta pierde tiempos.
5. **N1-EST-05 — Piezas activas y piezas pasivas.** Objetivos: comparar cuántas casillas controla cada pieza. Conceptos: movilidad, coordinación.
6. **N1-EST-06 — Si vas ganando, cambia piezas.** Objetivos: simplificar cuando se tiene más material. Conceptos: ventaja material y simplificación.

Ejemplos del pilar: partidas cortas comentadas jugada a jugada, siguiendo el espíritu de *Logical Chess* de Chernev, que comenta 33 partidas completas de 1889–1952 ([Chess.com](https://www.chess.com/blog/Larceny/review-logical-chess)). Elegir partidas anteriores a 1950 de esa colección (validar).

### Medio juego típico (N1-MED)
1. **N1-MED-01 — Después de la apertura: conectar las torres.** Objetivos: terminar el desarrollo y llevar las torres al centro.
2. **N1-MED-02 — Buscar objetivos: piezas sueltas y rey en el centro.** Objetivos: elegir qué atacar. Lichess: `hangingPiece`, `exposedKing`.
3. **N1-MED-03 — Castigar al rey sin enrocar.** Objetivos: abrir líneas contra un rey que no se ha enrocado. Ejemplos: el mate de Légal (Légal–Saint Brie, París c. 1750; jugadores y fecha tradicionales e inciertos) (validar). Lichess: `exposedKing`, `attackingF2F7`.
4. **N1-MED-04 — Torre en columna abierta.** Objetivos: poner la torre donde no hay peones. Conceptos: columna abierta.
5. **N1-MED-05 — Empujar el peón pasado.** Objetivos: reconocer un peón pasado y apoyarlo. Lichess: `advancedPawn`, `promotion`.
6. **N1-MED-06 — Ganar con ventaja de material.** Objetivos: plan de tres pasos (no regalar nada, cambiar piezas, coronar).

### Análisis de partidas propias (N1-ANA)
1. **N1-ANA-01 — Guardar y repasar la partida.** Objetivos: importar la partida y recorrerla tras jugar.
2. **N1-ANA-02 — Dos preguntas: ¿regalé algo? ¿perdí un mate?** Objetivos: localizar solo piezas regaladas y mates en 1 no vistos. Lichess: `hangingPiece`, `mateIn1`.
3. **N1-ANA-03 — Tu error se convierte en puzzle.** Objetivos: guardar cada fallo como un ejercicio del mazo personal (FSRS).

---

## Nivel 2 — Club bajo (800–1200)

Meta de cálculo: 2–4 medias jugadas, con mate en 2. Pregunta central: rutina "Real Chess" en cada jugada. Material de referencia: Paso 3, Silman E, De la Villa *100 Basic Endgames* (rey y peón, peones pasados y dama contra peón).

### Táctica (N2-TAC)
1. **N2-TAC-01 — Ataque doble con todas las piezas.** Objetivos: encontrar dobles ataques de torre, alfil y rey además de dama y caballo. Lichess: `fork`.
2. **N2-TAC-02 — La clavada.** Objetivos: distinguir clavada absoluta y relativa; aprovechar una pieza clavada. Lichess: `pin`.
3. **N2-TAC-03 — La enfilada.** Objetivos: atacar una pieza valiosa que, al apartarse, deja otra atrás. Lichess: `skewer`.
4. **N2-TAC-04 — Ataque a la descubierta.** Objetivos: mover una pieza para destapar el ataque de otra. Lichess: `discoveredAttack`.
5. **N2-TAC-05 — Eliminar al defensor.** Objetivos: capturar o expulsar la pieza que sostiene a otra. Lichess: `capturingDefender`.
6. **N2-TAC-06 — Pieza atrapada.** Objetivos: atrapar piezas sin retirada (alfil en a7/h7, caballo en el borde). Lichess: `trappedPiece`.
7. **N2-TAC-07 — Patrones de mate I: ahogado, Anastasia y árabe.** Objetivos: reconocer tres redes de mate clásicas. Lichess: `smotheredMate`, `anastasiaMate`, `arabianMate`.
8. **N2-TAC-08 — Patrones de mate II: mate de la Ópera y mate de Morphy.** Lichess: `operaMate`, `morphysMate`, `mateIn2`.
9. **N2-TAC-09 — Defenderse de dobles ataques y clavadas.** Objetivos: prever el doble ataque antes de que ocurra (contenido del Paso 3). Lichess: `defensiveMove`, `fork`, `pin`.

### Cálculo (N2-CAL)
1. **N2-CAL-01 — La rutina antes de mover.** Objetivos: aplicar cuatro pasos fijos: amenaza del rival, candidatas propias, JCA y comprobación final de seguridad. Conceptos: "Real Chess" frente a "Hope Chess" ([Heisman](https://www.chess.com/blog/danheisman/types-of-chess-thought-process-errors)). Para que el control de errores no quede vago, se formula como acciones concretas ([crítica en Lichess](https://lichess.org/@/CheckRaiseMate/blog/how-do-you-stop-blundering/UOFOoIir)).
2. **N2-CAL-02 — Mate en 2: jugada, respuesta, mate.** Objetivos: calcular 3 medias jugadas revisando todas las defensas. Lichess: `mateIn2`.
3. **N2-CAL-03 — Las jugadas forzantes primero.** Objetivos: probar antes jaques y capturas que jugadas lentas. Lichess: `short`, `mateIn2`.
4. **N2-CAL-04 — Contar una secuencia de cambios.** Objetivos: calcular el saldo de material tras 2–4 capturas. Lichess: `capturingDefender`.
5. **N2-CAL-05 — ¿Qué responde el rival a mi táctica?** Objetivos: buscar la defensa contraria, incluidas las jugadas intermedias simples. Lichess: `defensiveMove`.
6. **N2-CAL-06 — Ejercicios de 2–4 medias jugadas a ciegas.** Objetivos: resolver sin mover las piezas, con límite de tiempo suave. Lichess: `short`.

### Finales (N2-FIN)
1. **N2-FIN-01 — La oposición directa.** Objetivos: ganar o hacer tablas en rey y peón contra rey usando la oposición. Lichess: `pawnEndgame`.
2. **N2-FIN-02 — Casillas clave.** Objetivos: identificar las casillas que, si las ocupa el rey, ganan seguro. Conceptos: casillas críticas según la fila del peón.
3. **N2-FIN-03 — Oposición diagonal y regla de "apartar al rey".** Objetivos: ampliar la oposición; usar el rey como escudo.
4. **N2-FIN-04 — El peón de torre: tablas casi siempre.** Objetivos: saber por qué el rey defensor en la esquina hace tablas.
5. **N2-FIN-05 — Rey y dos peones contra rey.** Objetivos: coordinar dos peones; peones que se protegen solos.
6. **N2-FIN-06 — Carreras de peones y coronar con jaque.** Objetivos: contar tiempos; anticipar que la dama nueva dé jaque o capture. Lichess: `pawnEndgame`, `promotion`.
7. **N2-FIN-07 — Dama contra peón en séptima.** Objetivos: ganar contra peón central o de caballo; conocer las excepciones de los peones de torre y de alfil. Lichess: `queenEndgame`.
8. **N2-FIN-08 — La idea de Réti: dos objetivos a la vez.** Objetivos: ver que el rey puede perseguir un peón y apoyar el propio al mismo tiempo. Ejemplos: estudio de Réti (1921), FEN `7K/8/k1P5/7p/8/8/8/8 w - - 0 1` (validar). Lichess: `pawnEndgame`.
9. **N2-FIN-09 (optativa) — Mate con dos alfiles.** Objetivos: empujar al rey a la esquina con rey y alfiles coordinados.

### Estrategia y estructuras (N2-EST)
1. **N2-EST-01 — Columnas abiertas y semiabiertas.** Objetivos: elegir la columna para cada torre.
2. **N2-EST-02 — La séptima fila.** Objetivos: invadir la séptima con torre o dama. Conceptos: elemento central de *Mi sistema* de Nimzowitsch ([Wikipedia](https://en.wikipedia.org/wiki/My_System)).
3. **N2-EST-03 — Pieza buena y pieza mala.** Objetivos: detectar piezas sin futuro y mejorarlas.
4. **N2-EST-04 — Peones aislados, doblados y retrasados.** Objetivos: reconocer las tres debilidades básicas y atacarlas.
5. **N2-EST-05 — El peón pasado como ventaja.** Objetivos: crear un pasado y bloquear el del rival.
6. **N2-EST-06 — Cambiar con criterio.** Objetivos: decidir qué piezas cambiar según la ventaja (material, rey expuesto, pieza mala).
7. **N2-EST-07 — Casillas débiles cerca del rey.** Objetivos: ver qué crea cada avance de peón delante del enroque. Lichess: `kingsideAttack`.

### Medio juego típico (N2-MED)
1. **N2-MED-01 — Desarrollo, clavada y sacrificio: la partida de la Ópera.** Objetivos: ver cómo la ventaja de desarrollo se convierte en ataque. Ejemplos: Morphy – Duque Karl de Brunswick y Conde Isouard, París 1858 (validar). Lichess: `operaMate`, `pin`.
2. **N2-MED-02 — El plan de la Italiana lenta.** Objetivos: preparar c3 y d4 sin prisa; maniobrar Nbd2–f1–g3. Conecta con el repertorio N2.
3. **N2-MED-03 — Doblar torres y entrar.** Objetivos: concentrar las torres en una columna y penetrar.
4. **N2-MED-04 — Dama y caballo contra el rey.** Objetivos: reconocer la pareja de ataque más peligrosa. Lichess: `kingsideAttack`, `mateIn2`.
5. **N2-MED-05 — Atacar un peón débil.** Objetivos: sumar atacantes sobre un peón aislado o retrasado.
6. **N2-MED-06 — Convertir una pieza de ventaja.** Objetivos: seguir un plan seguro hasta el final ganado.

### Análisis de partidas propias (N2-ANA)
1. **N2-ANA-01 — Error, error grave y oportunidad perdida.** Objetivos: etiquetar las jugadas con las categorías de los motores (imprecisión, error, error grave, oportunidad perdida) ([Chess.com](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-move)).
2. **N2-ANA-02 — ¿Lo habría evitado la rutina?** Objetivos: comprobar para cada error grave si N2-CAL-01 lo habría detectado.
3. **N2-ANA-03 — ¿En qué fase fallo?** Objetivos: marcar cada error como apertura, medio juego o final.
4. **N2-ANA-04 — Aprender de los errores paso a paso.** Objetivos: rehacer la partida buscando la jugada mejor en cada error, como en "Learn from your mistakes" de Lichess. Esa función de Lichess no incluye repetición espaciada, y por eso la app la añade ([Lichess](https://lichess.org/@/lichess/blog/learn-from-your-mistakes/WFvLpiQA)).

---

## Nivel 3 — Club (1200–1600)

Meta de cálculo: 4–6 medias jugadas, con jugadas candidatas explícitas. Material de referencia: Paso 4, Yusupov *Build Up* (U1500), Polgar por motivos, Woodpecker (fácil + intermedio), Silman D–C y *Mi sistema*.

### Táctica (N3-TAC)
1. **N3-TAC-01 — Jaque a la descubierta.** Objetivos: usar el jaque descubierto para ganar material con la pieza que se mueve. Lichess: `discoveredCheck`.
2. **N3-TAC-02 — Jaque doble.** Objetivos: entender por qué solo se responde moviendo el rey. Ejemplos: Réti – Tartakower, Viena 1910 (sacrificio de dama y jaque doble) (validar). Lichess: `doubleCheck`.
3. **N3-TAC-03 — Desviación.** Objetivos: alejar a un defensor de su tarea. Lichess: `deflection`.
4. **N3-TAC-04 — Atracción (el "imán").** Objetivos: forzar a una pieza o al rey a ir a una casilla mala. Ejemplos: Ed. Lasker – Thomas, Londres 1912 (caza del rey) (validar). Lichess: `attraction`, `exposedKing`.
5. **N3-TAC-05 — Rayos X.** Objetivos: atacar o defender a través de otra pieza. Lichess: `xRayAttack`.
6. **N3-TAC-06 — Tácticas de séptima fila y peón avanzado.** Objetivos: combinar torre en séptima y peones cerca de coronar. Lichess: `advancedPawn`, `promotion`.
7. **N3-TAC-07 — Patrones de mate III: Boden, gancho, cola de milano y charreteras.** Lichess: `bodenMate`, `hookMate`, `dovetailMate`, `epauletteMate`, `mateIn3`.
8. **N3-TAC-08 — Defensa táctica.** Objetivos: encontrar la única jugada que salva. Lichess: `defensiveMove`, `long`.
9. **N3-TAC-09 — Bloque mixto sin etiquetas.** Objetivos: reconocer el motivo sin pista previa; primer ciclo Woodpecker del nivel. Lichess: mezcla de las anteriores, `long`.

### Cálculo (N3-CAL)
1. **N3-CAL-01 — Jugadas candidatas.** Objetivos: listar 2–4 candidatas antes de calcular ninguna. Conceptos: Kotov propone 3–5 candidatas, cada una calculada en orden ([Leitão](https://rafaelleitao.com/candidate-moves-technique)). Se presenta como guía flexible, no como regla rígida.
2. **N3-CAL-02 — El árbol de variantes.** Objetivos: organizar el cálculo en ramas cortas y no saltar de una a otra.
3. **N3-CAL-03 — Prioridades al calcular.** Objetivos: empezar por las jugadas forzantes y por las del rival. Conceptos: capítulo explícito de Yusupov ([GrandPatzer](https://grandpatzerchess.blogspot.com/2009/07/build-up-your-chess-2-by-artur-yusupov.html)).
4. **N3-CAL-04 — Ver la posición final.** Objetivos: "fotografiar" el tablero al final de la variante y contar el material.
5. **N3-CAL-05 — Los recursos del defensor.** Objetivos: buscar la mejor defensa antes de dar una combinación por buena. Lichess: `defensiveMove`.
6. **N3-CAL-06 — Mate en 3 sin mover piezas.** Objetivos: calcular 5 medias jugadas en mates forzados. Lichess: `mateIn3`.
7. **N3-CAL-07 — Ciclo Woodpecker I.** Objetivos: repetir un conjunto fijo (fácil + intermedio) en dos ciclos con menos tiempo cada vez. Conceptos: el reconocimiento de patrones antes que la memoria.

### Finales (N3-FIN)
1. **N3-FIN-01 — Oposición a distancia.** Objetivos: calcular la oposición con los reyes alejados. Lichess: `pawnEndgame`.
2. **N3-FIN-02 — Triangulación.** Objetivos: perder un tiempo con el rey para pasar el turno al rival. Lichess: `zugzwang`, `pawnEndgame`.
3. **N3-FIN-03 — Pasado alejado y pasado protegido.** Objetivos: usar el pasado para desviar al rey rival.
4. **N3-FIN-04 — La ruptura de peones.** Objetivos: crear un pasado sacrificando peones (tres contra tres). Lichess: `pawnEndgame`, `advancedPawn`.
5. **N3-FIN-05 — Caballo o alfil contra peón.** Objetivos: saber cuándo la pieza menor detiene al peón. Lichess: `knightEndgame`, `bishopEndgame`.
6. **N3-FIN-06 — Peón de torre y alfil del color equivocado.** Objetivos: reconocer estas tablas teóricas.
7. **N3-FIN-07 — Torre contra peón.** Objetivos: cortar al rey y contar tiempos. Lichess: `rookEndgame`.
8. **N3-FIN-08 — La posición de Lucena: construir el puente.** Objetivos: ganar con torre y peón contra torre. Ejemplos: FEN `1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1` (validar) ([Wikipedia](https://en.wikipedia.org/wiki/Rook_and_pawn_versus_rook_endgame)). Lichess: `rookEndgame`.
9. **N3-FIN-09 — La posición de Philidor: defensa en tercera fila.** Objetivos: hacer tablas con la torre en la tercera fila y dar jaques desde atrás cuando avance el peón. Ejemplos: FEN `4k3/7R/1r6/5K2/4P3/8/8/8 b - - 0 1` (validar). Lichess: `rookEndgame`.
10. **N3-FIN-10 — Torre activa y torre detrás del pasado.** Objetivos: aplicar los dos principios prácticos de los finales de torres. Ejemplos: Capablanca – Tartakower, Nueva York 1924 (torre en séptima y rey activo) (validar).

### Estrategia y estructuras (N3-EST)
1. **N3-EST-01 — Desequilibrios: leer la posición.** Objetivos: evaluar comparando piezas menores, estructura, espacio, material, columnas, casillas, desarrollo, iniciativa y seguridad del rey. La lista de desequilibrios viene de conocimiento general y debe contrastarse con el texto de Silman.
2. **N3-EST-02 — Puestos avanzados.** Objetivos: crear y ocupar una casilla que ningún peón rival pueda atacar.
3. **N3-EST-03 — Alfil bueno y alfil malo.** Objetivos: relacionar el alfil con el color de los propios peones.
4. **N3-EST-04 — Casillas débiles y complejos de color.** Objetivos: atacar casillas que ya nadie puede proteger con peones.
5. **N3-EST-05 — Cadenas de peones: atacar la base.** Objetivos: elegir la ruptura correcta contra una cadena. Conceptos: la cadena como elemento de Nimzowitsch.
6. **N3-EST-06 — Bloquear un peón pasado.** Objetivos: situar una pieza (idealmente un caballo) delante del pasado.
7. **N3-EST-07 — Ventaja de espacio.** Objetivos: usar el espacio para maniobrar; evitar cambios que alivien al rival.
8. **N3-EST-08 — Pareja de alfiles.** Objetivos: abrir la posición cuando se tienen los dos alfiles.
9. **N3-EST-09 — El peón aislado de dama (introducción).** Objetivos: saber cuándo da actividad y cuándo es una debilidad ([Wikibooks](https://en.wikibooks.org/wiki/Chess_Strategy/Pawn_structure)).

### Medio juego típico (N3-MED)
1. **N3-MED-01 — El sacrificio griego (Bxh7+).** Objetivos: comprobar las condiciones: caballo a g5, dama que llega por la columna h, h7 sin defensa y defensor sin reagrupación posible. Ejemplos: Colle – O'Hanlon, Niza 1930 (validar) ([Wikipedia](https://en.wikipedia.org/wiki/Greek_gift_sacrifice)). Lichess: `sacrifice`, `kingsideAttack`.
2. **N3-MED-02 — El doble sacrificio de alfiles.** Objetivos: romper el enroque con dos alfiles. Ejemplos: Lasker – Bauer, Ámsterdam 1889 (validar). Lichess: `sacrifice`, `kingsideAttack`.
3. **N3-MED-03 — Bloqueo y zugzwang en el medio juego.** Objetivos: inmovilizar al rival hasta que cualquier jugada lo empeore. Ejemplos: la partida de Copenhague 1923 entre Sämisch y Nimzowitsch, la llamada "inmortal del zugzwang". Sämisch llevaba las blancas (validar). Lichess: `zugzwang`.
4. **N3-MED-04 — Planes del Pianissimo.** Objetivos: decidir entre d4 y el ataque en el flanco de rey (Nf1–g3, Bg5). Conecta con el repertorio N3.
5. **N3-MED-05 — Planes de la Caro-Kann Clásica.** Objetivos: ruptura …c5/…e5, actividad del alfil de f5 y enroque largo del blanco. Conecta con el repertorio N3.
6. **N3-MED-06 — El ataque de minorías (introducción).** Objetivos: avanzar b4–b5 en la estructura Carlsbad para crear un peón débil en c6 ([Wikipedia](https://en.wikipedia.org/wiki/Minority_attack)). Conecta con QGD Cambio en el repertorio N3.
7. **N3-MED-07 — Cómo piensa un maestro.** Objetivos: seguir una partida comentada con planes explicados. Ejemplos: Pitschak – Flohr, Liebwerda 1934 (de *Logical Chess*) (validar).

### Análisis de partidas propias (N3-ANA)
1. **N3-ANA-01 — Primero tú, luego el motor.** Objetivos: anotar a mano los momentos críticos, planes, candidatas y tiempo de reloj antes de abrir el motor.
2. **N3-ANA-02 — Encontrar el momento crítico.** Objetivos: localizar las 2–3 posiciones donde se decidió la partida.
3. **N3-ANA-03 — ¿Por qué me equivoqué?** Objetivos: clasificar cada error por su causa: visión táctica, cálculo, evaluación, tiempo o conocimiento de apertura.
4. **N3-ANA-04 — Compararme con mi repertorio.** Objetivos: ver dónde me salí de la teoría y qué hice después.
5. **N3-ANA-05 — Mazo personal etiquetado.** Objetivos: etiquetar cada error con temas de Lichess para entrenarlo con FSRS.

---

## Nivel 4 — Avanzado (1600–2000)

Meta de cálculo: 7–10 medias jugadas en ejercicios largos con tiempo. Material de referencia: Paso 5, Yusupov *Boost*, Aagaard (comparación, eliminación, jugadas intermedias, profilaxis), Silman B–A, De la Villa *100 Endgames*, Soltis y Flores Ríos.

### Táctica (N4-TAC)
1. **N4-TAC-01 — Interferencia.** Objetivos: cortar la línea entre dos piezas rivales. Lichess: `interference`.
2. **N4-TAC-02 — Despeje de líneas y casillas.** Objetivos: quitar una pieza propia de en medio con ganancia de tiempo. Lichess: `clearance`.
3. **N4-TAC-03 — La jugada intermedia.** Objetivos: insertar un jaque o una amenaza antes de recapturar. Lichess: `intermezzo`.
4. **N4-TAC-04 — Jugadas tranquilas en combinaciones.** Objetivos: encontrar la jugada sin jaque ni captura que decide. Lichess: `quietMove`.
5. **N4-TAC-05 — El molino.** Objetivos: encadenar jaques descubiertos para ganar material. Material de referencia: *Boost Your Chess 1* empieza con el molino. Lichess: `discoveredCheck`.
6. **N4-TAC-06 — Coronación menor.** Objetivos: coronar caballo o torre cuando la dama ahoga o no basta. Ejemplos: posición de Saavedra (1895), FEN `8/8/1KP5/3r4/8/8/8/k7 w - - 0 1` (validar). Lichess: `underPromotion`.
7. **N4-TAC-07 — Ruptura y carrera de peones.** Objetivos: calcular rupturas de peones en finales (Paso 5). Lichess: `pawnEndgame`, `advancedPawn`.
8. **N4-TAC-08 — Zugzwang táctico.** Lichess: `zugzwang`.
9. **N4-TAC-09 — Salvar la partida: tácticas defensivas hacia la igualdad.** Lichess: `equality`, `defensiveMove`.
10. **N4-TAC-10 — Combinaciones largas.** Lichess: `veryLong`, `mateIn4`, `sacrifice`.

### Cálculo (N4-CAL)
1. **N4-CAL-01 — Comparar posiciones finales.** Objetivos: elegir entre dos variantes evaluando dónde termina cada una. Conceptos: capítulo "Comparison" de Aagaard ([NIC](https://www.newinchess.com/media/wysiwyg/product_pdf/7114.pdf)).
2. **N4-CAL-02 — Eliminación.** Objetivos: descartar candidatas rápidamente para quedarse con la única viable.
3. **N4-CAL-03 — Intermedias dentro del cálculo.** Objetivos: revisar en cada rama si existe una intermedia del rival. Lichess: `intermezzo`.
4. **N4-CAL-04 — Profilaxis: ¿qué quiere el rival?** Objetivos: preguntar por el plan contrario antes de elegir el propio.
5. **N4-CAL-05 — La mejor defensa del rival.** Objetivos: no calcular "esperando" respuestas cómodas.
6. **N4-CAL-06 — Cálculo largo en un final.** Objetivos: seguir una variante forzada de 10 o más medias jugadas. Ejemplos: Botvinnik – Capablanca, AVRO 1938 (validar). Lichess: `veryLong`.
7. **N4-CAL-07 — Ejercicios con reloj de 20–30 minutos.** Objetivos: escribir las variantes, como en los ejercicios de Aagaard con tiempo.
8. **N4-CAL-08 — Ciclo Woodpecker II.** Objetivos: repasar el conjunto avanzado, que entrena más el cálculo que la visión.

### Finales (N4-FIN)
1. **N4-FIN-01 — Alfiles de distinto color: bloqueo y fortaleza.** Objetivos: saber cuándo dos peones de ventaja no bastan. Lichess: `bishopEndgame`.
2. **N4-FIN-02 — Alfiles del mismo color con peón.** Objetivos: técnica de desvío y corte de la diagonal.
3. **N4-FIN-03 — Alfil contra caballo con peones.** Objetivos: evaluar según estructura y flancos. Lichess: `bishopEndgame`, `knightEndgame`.
4. **N4-FIN-04 — Torre y dos peones contra torre.** Objetivos: ganar con peones unidos o separados. Lichess: `rookEndgame`.
5. **N4-FIN-05 — Posición de Vančura.** Objetivos: defender contra el peón de torre con jaques laterales. Ejemplos: FEN `R7/6k1/P4r2/8/2K5/8/8/8 b - - 0 1` (Vančura, 1924) (validar).
6. **N4-FIN-06 — Defensa desde el lado corto.** Objetivos: colocar la torre en el flanco largo para dar jaques laterales (Tarrasch, 1906) (validar).
7. **N4-FIN-07 — Dama contra peón: teoría completa.** Lichess: `queenEndgame`.
8. **N4-FIN-08 — Dama contra torre.** Objetivos: ganar la posición de Philidor de dama contra torre.
9. **N4-FIN-09 — Mate con alfil y caballo.** Objetivos: llevar al rey a la esquina del color del alfil. La práctica de Lichess "Piece Checkmates II" lo incluye ([Lichess](https://lichess.org/practice)).
10. **N4-FIN-10 — Casillas minadas y casillas correspondientes (introducción).** Lichess: `pawnEndgame`, `zugzwang`.

### Estrategia y estructuras (N4-EST)
Soltis agrupa las estructuras en 17 familias y Flores Ríos en 28 ([Wikipedia](https://Www.wikipedia.org/wiki/Hanging_pawns)). Las lecciones de este nivel cubren las que aparecen en el repertorio del alumno.
1. **N4-EST-01 — El peón aislado de dama a fondo.** Objetivos: jugar con y contra el aislado; casilla de bloqueo; ruptura d5.
2. **N4-EST-02 — Peones colgantes.** Objetivos: reconocer cuándo son fuertes (avance) y cuándo débiles (presión frontal).
3. **N4-EST-03 — Estructura Carlsbad.** Objetivos: comparar el ataque de minorías con el plan de ruptura central (f3/e4).
4. **N4-EST-04 — Estructura Caro-Eslava.** Objetivos: actividad del alfil de casillas claras y rupturas …c5/…e5.
5. **N4-EST-05 — Cadena francesa.** Objetivos: atacar la cadena con …c5 y …f6.
6. **N4-EST-06 — Estructuras sicilianas: Scheveningen y Dragón.** Objetivos: contrajuego en la columna c y ruptura …d5.
7. **N4-EST-07 — Maroczy, India de Rey y Stonewall.** Objetivos: espacio contra ruptura; planes de flanco.
8. **N4-EST-08 — Profilaxis y sobreprotección.** Objetivos: impedir el plan rival; proteger de más los puntos fuertes (*Mi sistema*, segunda parte).
9. **N4-EST-09 — El principio de las dos debilidades.** Objetivos: crear una segunda debilidad para desbordar la defensa.
10. **N4-EST-10 — Cambiar la estructura.** Objetivos: decidir cuándo transformar un tipo de estructura en otro.

### Medio juego típico (N4-MED)
1. **N4-MED-01 — Ataque de minorías completo.** Objetivos: ejecutar el plan b4–b5 hasta el final con peón débil en c6. Los ejemplos de Wikipedia son posteriores a 1950 (Petrosian – Krogius, Tiflis 1959). Falta un ejemplo anterior a 1950 (validar).
2. **N4-MED-02 — Enroques opuestos: carrera de peones.** Objetivos: lanzar los peones contra el rey rival y medir la velocidad de ambos ataques. Lichess: `kingsideAttack`, `queensideAttack`.
3. **N4-MED-03 — Romper la cadena francesa.** Objetivos: ver la ruptura central …c5/…f6 en acción.
4. **N4-MED-04 — Atacar con el aislado.** Objetivos: usar las piezas para atacar el enroque gracias al espacio que da el peón aislado. Ejemplos: Botvinnik – Vidmar, Nottingham 1936 (propuesta; validar).
5. **N4-MED-05 — Jugar contra el aislado.** Objetivos: bloquear en d5 (o d4), cambiar piezas e ir al final.
6. **N4-MED-06 — Pasar al final correcto.** Objetivos: elegir el cambio que deja un final de alfil bueno contra alfil malo.
7. **N4-MED-07 — Defensa activa.** Objetivos: buscar contrajuego en vez de esperar. Lichess: `defensiveMove`, `equality`.
8. **N4-MED-08 — Maniobras de la Española cerrada.** Objetivos: plan Nbd2–f1–g3, d4 y juego en ambos flancos. Conecta con el repertorio N4.

### Análisis de partidas propias (N4-ANA)
1. **N4-ANA-01 — Patrones en 10–20 partidas.** Objetivos: buscar errores repetidos, como hace la herramienta Insights de Lichess ([Lichess](https://lichess.org/@/lichess/blog/chess-insights/VmZbaigA)).
2. **N4-ANA-02 — Seis áreas de diagnóstico.** Objetivos: puntuarse en táctica, finales, convertir ventajas, recursos en posiciones malas, gestión del tiempo y apertura. Estas son las seis áreas que usa Aimchess, que compara al jugador con otros de su mismo rating ([Aimchess](https://aimchess.com)).
3. **N4-ANA-03 — Mi fichero de aperturas.** Objetivos: anotar las desviaciones del rival y las respuestas a preparar.
4. **N4-ANA-04 — Mi fichero de finales.** Objetivos: guardar los finales jugados y compararlos con la teoría del nivel.
5. **N4-ANA-05 — Apuros de tiempo.** Objetivos: medir el tiempo gastado por jugada y detectar los momentos de sobrepensar.

---

## Nivel 5 — Experto (2000+)

Meta de cálculo: 9 o más medias jugadas, con pruebas cronometradas. Material de referencia: Paso 6, en el que la táctica ocupa un solo capítulo, Yusupov *Evolve*, Aagaard (imaginación, trampas, posiciones difíciles), Dvoretsky (núcleo esencial) y las bandas Expert y Master de Silman.

### Táctica (N5-TAC)
1. **N5-TAC-01 — Mezcla de partidas de maestros.** Objetivos: resolver sin pista posiciones de partidas reales. Lichess: `master`, `superGM`.
2. **N5-TAC-02 — Mates largos.** Lichess: `mateIn5`, `veryLong`.
3. **N5-TAC-03 — Patrones de mate raros.** Lichess: `vukovicMate`, `killBoxMate`, `triangleMate`, `balestraMate`, `blindSwineMate`, `swallowstailMate`, `pillsburysMate`, `cornerMate`, `doubleBishopMate`.
4. **N5-TAC-04 — Defensa táctica de alto nivel.** Objetivos: encontrar la defensa única en posiciones de rating alto. Lichess: `defensiveMove`, `equality`.
5. **N5-TAC-05 — Combinaciones en el final.** Lichess: `endgame`, `underPromotion`, `zugzwang`.
6. **N5-TAC-06 — Sacrificios posicionales.** Objetivos: sacrificar material por compensación duradera, no por mate. Lichess: `sacrifice`, `advantage`.
7. **N5-TAC-07 — Ciclo Woodpecker de maestría.** Objetivos: completar ciclos con tiempo objetivo sobre el conjunto avanzado.

### Cálculo (N5-CAL)
1. **N5-CAL-01 — Imaginación.** Objetivos: considerar jugadas "imposibles" (sacrificios, retrocesos).
2. **N5-CAL-02 — Trampas al calcular.** Objetivos: detectar los errores típicos del propio cálculo.
3. **N5-CAL-03 — Posiciones difíciles.** Objetivos: decidir cuando ninguna variante es concluyente.
4. **N5-CAL-04 — Calcular desde la posición inicial.** Objetivos: seguir variantes largas a ciegas.
5. **N5-CAL-05 — Pruebas por rating.** Objetivos: hacer tests cronometrados como los de Aagaard, cuyo tiempo depende del rating.
6. **N5-CAL-06 — Intuición frente a cálculo.** Objetivos: repartir el tiempo de reloj; saber cuándo jugar sin calcular todo.

### Finales (N5-FIN)
1. **N5-FIN-01 — Casillas correspondientes.** Lichess: `pawnEndgame`.
2. **N5-FIN-02 — Torres con tres contra cuatro en el mismo flanco.** Lichess: `rookEndgame`.
3. **N5-FIN-03 — Torre contra alfil y torre contra caballo.**
4. **N5-FIN-04 — Dama y peón contra dama.** Lichess: `queenEndgame`.
5. **N5-FIN-05 — Fortalezas.** Objetivos: construir y romper posiciones inexpugnables.
6. **N5-FIN-06 — Los principios del maestro.** Objetivos: aplicar las dos debilidades, "no te precipites" y la activación del rey (banda Master de Silman) ([Chess.com](https://www.chess.com/news/view/endgames-are-fun)).
7. **N5-FIN-07 — Selección del Manual de Dvoretsky.** Objetivos: estudiar las posiciones esenciales. El manual distingue con otro color de impresión lo esencial del material avanzado ([ChessBase](https://en.chessbase.com/post/dvoretsky-s-endgame-manual-chessbase-edition)). La lista exacta está por confirmar.

### Estrategia y estructuras (N5-EST)
1. **N5-EST-01 — El erizo.** Objetivos: esperar con la estructura y romper con …b5/…d5.
2. **N5-EST-02 — Estructuras Benoni.** Objetivos: mayoría de peones y contrajuego dinámico.
3. **N5-EST-03 — Profilaxis avanzada.** Objetivos: estudiar profilaxis al nivel de la serie *Excelling* de Aagaard.
4. **N5-EST-04 — Factores estáticos y dinámicos.** Objetivos: decidir si jugar con ventaja inmediata o duradera.
5. **N5-EST-05 — Transformar ventajas.** Objetivos: convertir un tipo de ventaja en otro más útil.
6. **N5-EST-06 — Sacrificio de calidad posicional.** Objetivos: cambiar torre por pieza menor a cambio de casillas o estructura.
7. **N5-EST-07 — Decidir los cambios.** Objetivos: valorar qué pieza cambiar en posiciones equilibradas.

### Medio juego típico (N5-MED)
1. **N5-MED-01 — Ataques de la Najdorf y del Dragón.** Objetivos: comparar el Ataque Inglés con los planes de …b5. Conecta con el repertorio N5.
2. **N5-MED-02 — India de Rey: ataque frente a flanco de dama.** Objetivos: medir el ataque …f5–f4 frente a la expansión c5 de las blancas.
3. **N5-MED-03 — Presión catalana.** Objetivos: atacar la diagonal larga y el flanco de dama.
4. **N5-MED-04 — Maniobra en posiciones cerradas.** Objetivos: estudiar la Española cerrada, el Ataque Marshall y el juego con iniciativa. Ejemplos: Capablanca – Marshall, Nueva York 1918, primera partida del Ataque Marshall (propuesta; validar).
5. **N5-MED-05 — Convertir posiciones mejores.** Objetivos: restringir al rival antes de forzar.
6. **N5-MED-06 — Defensa de posiciones inferiores.** Objetivos: crear dificultades prácticas y buscar fortalezas.

### Análisis de partidas propias (N5-ANA)
1. **N5-ANA-01 — Anotación profunda.** Objetivos: anotar cada posición crítica con variantes y evaluación verbal.
2. **N5-ANA-02 — Plan de entrenamiento por debilidades.** Objetivos: convertir el diagnóstico en un plan semanal.
3. **N5-ANA-03 — Posiciones ganadas que se perdieron.** Objetivos: rejugar contra el motor las posiciones ganadas que terminaron mal, como en los ejercicios de Aimchess.
4. **N5-ANA-04 — Preparar al rival.** Objetivos: preparar la apertura a partir de partidas propias y del rival.
5. **N5-ANA-05 — Base de posiciones críticas.** Objetivos: construir un mazo de posiciones críticas propias para repasar con FSRS.

---

## Repertorios de aperturas

Todos los nombres y códigos ECO se comprobaron contra `lichess-org/chess-openings` (ficheros a.tsv–e.tsv, 3.865 filas) ([LICHESS](https://github.com/lichess-org/chess-openings)). Un mismo nombre corresponde a varias filas (distintos órdenes de jugadas). Por eso **la app debe identificar la apertura por el prefijo PGN más largo que coincida**, no solo por el nombre. Hay nombres con caracteres no ASCII (Grünfeld, Sämisch, Réti, Kostić), que deben normalizarse a UTF-8. Las trampas de Légal, del elefante y el mate del pastor no tienen fila propia en el dataset, así que se enlazan con la apertura madre. Todas las secuencias deben pasar el validador.

La base comparte consenso amplio: principios antes que memoria, la Italiana como primera apertura con blancas y 1…e5 contra 1.e4 ([Chess.com](https://www.chess.com/article/view/the-best-chess-openings-for-beginners); [Chess.com plan](https://www.chess.com/article/view/study-plan-for-beginners-the-opening)). Los datos de partidas de Lichess muestran que en ratings bajos 1.e4 domina y 1.d4 es raro. Tras 1.d4 Nf6, las jugadas 2.Nf3 y 2.Bf4 superan a 2.c4 en ratings bajos. Las líneas principales de la Nimzo (4.Qc2/4.e3) solo se vuelven frecuentes hacia 2200 ([Zwischenzug](https://www.zwischenzug.gg/p/openings-vs-ratings)). La asignación de aperturas a niveles es juicio experto: ninguna fuente da umbrales de rating por apertura.

### Repertorio N1 — Iniciación (solo principios, 6–8 jugadas)

| Bando | Opción | Jugadas (SAN) | ECO | Nombre Lichess |
|---|---|---|---|---|
| Blancas | A | 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 | C50 | Italian Game: Giuoco Piano |
| Blancas | B | 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 | C45 | Scotch Game |
| vs 1.e4 | A | 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 | C55 | Italian Game: Two Knights Defense |
| vs 1.e4 | B | 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 | C50 | Italian Game: Giuoco Piano |
| vs 1.d4 | A | 1.d4 d5 2.c4 e6 | D30 | Queen's Gambit Declined |

**Por qué encaja:** la Italiana y la Escocesa enseñan centro, desarrollo y enroque con muy pocas líneas. La Italiana tiene "solo 2–3 líneas principales" según el consenso de principiantes. La Escocesa abre el centro y deja pocas variantes. Con negras, 1…e5 repite la lógica que el alumno ya usa con blancas. El Gambito de Dama Rehusado aplica la misma idea del centro clásico contra 1.d4.

**Planes:** con blancas, c3 y d3, enroque y d4 cuando esté preparado; con negras, …d6, …O-O y no salir de la defensa de e5 sin motivo.

**Trampas (todas a validar):**
- **Fried Liver**, como atacante y como defensor: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 (C57, "Italian Game: Two Knights Defense, Fried Liver Attack"). Contra 4.Ng5, el negro debe conocer 4…d5 5.exd5 Na5 (C58).
- **Gambito Blackburne-Kostić** (C50, "Italian Game: Blackburne-Kostić Gambit"), una advertencia contra la codicia: 3…Nd4 4.Nxe5? Qg5 5.Nxf7 Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3#.
- **Mate del pastor**: cómo defenderse de 1.e4 e5 2.Bc4 Nc6 3.Qh5. No tiene fila en el dataset.
- **Trampa del elefante**, como idea general, sin fila: no capturar un peón si el rival lo recupera con una clavada o un doble ataque.

**Continuidad:** ambos bandos mantienen 1.e4 e5 con …Nc6, que pasa intacto al Pianissimo del nivel 2.

### Repertorio N2 — Club bajo (primer repertorio, ~8 jugadas, planes)

| Bando | Opción | Jugadas (SAN) | ECO | Nombre Lichess |
|---|---|---|---|---|
| Blancas | A | 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 | C50 | Italian Game: Giuoco Pianissimo |
| Blancas | A' | 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.Nc3 | C50 | Italian Game: Giuoco Pianissimo, Italian Four Knights Variation |
| Blancas | B | 1.d4 d5 2.Nf3 Nf6 3.Bf4 c5 4.e3 Nc6 5.Nbd2 e6 6.c3 | D02 | Queen's Pawn Game: London System |
| Blancas | B' | 1.d4 d5 2.Bf4 | D00 | Queen's Pawn Game: Accelerated London System |
| vs 1.e4 | A | 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 / 2…Nf6 | C55 / C42 | Italian Game: Two Knights Defense / Petrov's Defense |
| vs 1.e4 | B | 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 | B01 | Scandinavian Defense: Main Line |
| vs 1.e4 | B' | 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qd6 | B01 | Scandinavian Defense: Gubinsky-Melts Defense |
| vs 1.d4 | A | 1.d4 d5 2.c4 e6 3.Nc3 Nf6 + …Be7, …O-O, …Nbd7 | D31→D60 | Queen's Gambit Declined: Queen's Knight Variation → Orthodox Defense |

**Por qué encaja:** el Pianissimo es la Italiana del nivel 1 sin la tensión inmediata. La London es optativa, con poca teoría, y sirve de puente hacia 1.d4. ChessBase advierte que jugarla en exclusiva perjudica a largo plazo, porque el jugador ve siempre la misma estructura ([ChessBase](https://en.chessbase.com/newsroom/post/the-london-system-an-opening-for-you?page=0)). En Lichess la London aparece con otros nombres según el orden de jugadas: "Indian Defense: London System" (A46) y "London System" (A48). La Escandinava tiene poca teoría y su esquema (…c6, …Bf5, …e6) prepara la Caro-Kann. El esquema ortodoxo del Gambito de Dama Rehusado (…d5/…e6/…c5) sirve también contra la London.

**Planes:**
- Pianissimo: c3, d4 lento, h3, Re1, Nbd2–f1–g3.
- London: e3/c3/Bd3, salto Ne5 y ataque en el flanco de rey; vigilar la presión …c5/…Qb6 contra b2.
- Escandinava: desarrollo rápido y dama segura en a5 o d6.

**Trampas (validar):**
- **Trampa de Légal**, enlazada con "Philidor Defense" (C41): 1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3 g6? 5.Nxe5! Bxd1 6.Bxf7+ Ke7 7.Nd5#.
- **Trampa del elefante**, enlazada con el Gambito de Dama Rehusado: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Nbd7 5.cxd5 exd5 6.Nxd5?? Nxd5! 7.Bxe7 Bb4+ 8.Qd2 Bxd2+ 9.Kxd2 Kxe7.
- **Fried Liver**, repaso.

**Continuidad:** el Pianissimo se profundiza en el nivel 3. La Escandinava cede el sitio a la Caro-Kann. La London deriva hacia 1.d4 2.c4.

### Repertorio N3 — Club (estructuras, ~10 jugadas)

| Bando | Opción | Jugadas (SAN) | ECO | Nombre Lichess |
|---|---|---|---|---|
| Blancas | A | Pianissimo ampliado; conocer 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 | C50 / C51 | Italian Game: Giuoco Pianissimo / Italian Game: Evans Gambit |
| Blancas | B | 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 | D35 | Queen's Gambit Declined: Exchange Variation |
| vs 1.e4 | A | 1.e4 c6 2.d4 d5 3.Nd2 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Nf3 Nd7 | B18/B19 | Caro-Kann Defense: Classical Variation |
| vs 1.e4 | A (resto) | Variante del Avance 3.e5 (B12: "Short Variation" 4.Nf3; "Botvinnik-Carls Defense" 3…c5), Cambio y Panov-Botvinnik (B13–B14), Dos Caballos (B10) | B10–B14 | Caro-Kann Defense: Advance Variation / Exchange Variation / Panov Attack / Two Knights Attack |
| vs 1.e4 | B | Mantener 1…e5 (Dos Caballos o Petrov) | C55 / C42 | ver N2 |
| vs 1.d4 | A | 1.d4 d5 2.c4 c6 3.Nf3 Nf6 | D11 | Slav Defense: Modern Line |
| vs 1.d4 | A (resto) | 1.d4 d5 2.c4 c6 3.cxd5 cxd5 | D10 | Slav Defense: Exchange Variation |
| vs 1.d4 | B | Mantener el Gambito de Dama Rehusado del nivel 2 | D30–D60 | Queen's Gambit Declined |

**Por qué encaja:** a partir de este nivel las estructuras son el contenido principal. La Variante del Cambio del Gambito de Dama Rehusado enseña el ataque de minorías, un plan modelo (N3-MED-06). La Caro-Kann y la Eslava comparten …c6/…d5 y el alfil a f5, así que el alumno aprende una sola estructura para las dos. La Panov-Botvinnik introduce el peón aislado (N3-EST-09).

**Planes:**
- Gambito de Dama Rehusado, Cambio: b4–b5 contra c6.
- Caro-Kann Clásica: …e6, …Ngf6, …Qc7 y enroque largo o corto según el blanco; contra el Avance, …c5 y …Bf5–e6.
- Eslava: …Bf5, …e6 y ruptura …c5 o …e5.

**Trampas (validar):**
- **Caro-Kann con Qe2:** el negro que juega …Nd7 sin enrocar debe vigilar el mate Nd6#. Línea: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Qe2 Ngf6?? 6.Nd6#. Esta línea viene de conocimiento general; ninguna fuente de las notas la cita.
- **Gambito Evans:** conocerlo con ambos colores.
- **Panov:** tácticas típicas del peón aislado en d4/d5.

**Continuidad:** del Pianissimo a la Española cerrada, porque los planes c3/d4 y Nbd2–f1–g3 son los mismos. Del Gambito de Dama Rehusado (Cambio) al juego con Nc3 contra la Nimzo. La Caro-Kann sigue en el nivel 4, y la Eslava abre paso al complejo …e6.

### Repertorio N4 — Avanzado (líneas principales ambiciosas)

| Bando | Opción | Jugadas (SAN) | ECO | Nombre Lichess |
|---|---|---|---|---|
| Blancas | A | 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 | C84–C92 | Ruy Lopez: Closed |
| Blancas | A (conocer) | 3…Nf6 (C65); 4.Bxc6 (C68); Ataque Marshall (C89) | C65 / C68 / C89 | Ruy Lopez: Berlin Defense / Exchange Variation / Marshall Attack |
| Blancas | B | 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.e3 | E40/E41 | Nimzo-Indian Defense: Rubinstein System |
| vs 1.e4 | A | 1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 Nc6 5.Nc3 a6 | B44–B46 | Sicilian Defense: Taimanov Variation |
| vs 1.e4 | A' | 1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 a6 | B41 | Sicilian Defense: Kan Variation |
| vs 1.e4 | A (antisicilianas) | 2.c3 / 2.d4 cxd4 3.c3 / 2.Nc3 | B22 / B21 / B23–B26 | Sicilian Defense: Alapin Variation / Smith-Morra Gambit / Closed |
| vs 1.e4 | B | Caro-Kann ampliada (continuidad) | B10–B19 | ver N3 |
| vs 1.d4 | A | 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 | E20 | Nimzo-Indian Defense |
| vs 1.d4 | A' | 1.d4 Nf6 2.c4 e6 3.Nf3 b6 | E12 | Queen's Indian Defense |
| vs 1.d4 | B | Gambito de Dama Rehusado tras 3.Nf3 (Lasker D53/D56, Tartakower D58/D59) | D53–D59 | Queen's Gambit Declined: Lasker Defense / Tartakower Defense |

**Por qué encaja:** la Española es el paso natural desde los planes c3/d4 de la Italiana. Sielecki muestra que un repertorio sencillo de 1.e4 sigue siendo válido entre ~1500 y 2300 ([New in Chess](https://newinchess.com/keep-it-simple-1-e4)), así que nadie está obligado a pasar a líneas pesadas. La Taimanov y la Kan son flexibles y exigen menos teoría que la Najdorf. Contra la Nimzo, el Sistema Rubinstein (4.e3) basta hasta ~2200, que es cuando 4.Qc2/4.e3 se vuelven teoría frecuente. El jugador del Gambito de Dama Rehusado llega a la Nimzo y a la India de Dama por el complejo …e6 que ya conoce.

**Planes:**
- Española cerrada: maniobra Nbd2–f1–g3 y ruptura d4.
- Taimanov/Kan: …Qc7, …b5 y contrajuego por la columna c.
- Nimzo: cambiar en c3 para doblar peones y bloquear con …c5/…d6.

**Trampas y alertas (validar):**
- **Marshall:** saber qué concede el blanco con 8.c3 d5.
- **Smith-Morra:** el desarrollo blanco a cambio de un peón.

**Continuidad:** de la Española cerrada a la Española completa y la Siciliana abierta. De la Rubinstein a la Catalana. De la Taimanov a la Najdorf. De la Nimzo a la India de Rey o la Grünfeld, o se mantiene.

### Repertorio N5 — Experto (teoría completa)

| Bando | Opción | Jugadas (SAN) | ECO | Nombre Lichess |
|---|---|---|---|---|
| Blancas | A | Española completa + Siciliana abierta (1.e4 c5 2.Nf3 … 3.d4) | C60–C92 / B32–B33 | Ruy Lopez / Sicilian Defense: Open |
| Blancas | B | 1.d4 Nf6 2.c4 e6 3.g3 (Abierta …dxc4 / Cerrada …Be7) | E00 / E01 / E06 | Catalan Opening / Catalan Opening: Open Defense / Catalan Opening: Closed |
| vs 1.e4 | A | 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 (Ataque Inglés 6.Be3 e5 7.Nb3 Be6 8.f3; principal 6.Bg5 e6 7.f4) | B90–B98 | Sicilian Defense: Najdorf Variation / Najdorf Variation, English Attack |
| vs 1.e4 | B | …5…g6 | B70/B72 | Sicilian Defense: Dragon Variation |
| vs 1.e4 | C | 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 / Marshall (…7…O-O 8.c3 d5) | C65 / C89 | Ruy Lopez: Berlin Defense / Ruy Lopez: Marshall Attack |
| vs 1.d4 | A | 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 | E91–E97 | King's Indian Defense: Orthodox Variation |
| vs 1.d4 | B | 1.d4 Nf6 2.c4 g6 3.Nc3 d5 (Cambio 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3; Rusa 4.Nf3 Bg7 5.Qb3) | D80 / D85 / D96–D97 | Grünfeld Defense / Exchange Variation / Russian Variation |
| vs 1.d4 | C | Mantener Nimzo + India de Dama / Gambito de Dama Rehusado | E20 / E12 / D30–D60 | ver N4 |

**Por qué encaja:** desde ~2200 la teoría pesa de verdad, y estas son las aperturas donde la preparación marca diferencias. Najdorf, India de Rey y Grünfeld son defensas dinámicas que conectan con N5-EST-02 y N5-MED-01/02.

**Planes:**
- Najdorf: …e5/…Be6 o …e6/…b5, con contraataque por el flanco de dama.
- India de Rey: …Nc6–e7, …f5–f4 y ataque al rey.
- Grünfeld: presión …c5/…Bg7 contra el centro blanco.
- Catalana: presión sobre la diagonal larga y recuperar c4.

**Continuidad:** el repertorio queda abierto. Las dos rutas del jugador siguen disponibles. Con negras, 1…e5 desemboca en Berlinesa o Marshall. Con blancas, la ruta de 1.d4 desemboca en la Catalana.

---

## Lagunas e incertidumbres por verificar

**Fuentes primarias que no se consultaron:**
- No hubo acceso a la página oficial del Método de los Pasos con las lecciones de los Pasos 4–6 (el sitio es una versión de pruebas); el reparto de motivos procede de una fuente secundaria.
- Tampoco a los índices completos de Yusupov (libros 1 y 3–9), de *1001 Chess Exercises for Beginners*, de *Reassess Your Chess* de Silman ni de la serie *Excelling* de Aagaard.
- Faltan los capítulos de las bandas B, A y Expert de Silman (la ubicación de Vančura no está confirmada), las 100 posiciones de *100 Endgames*, la lista esencial de Dvoretsky y los 17 capítulos de Soltis.
- La lista de desequilibrios de Silman (N3-EST-01) viene de conocimiento general.

**Calibración de niveles:** las cifras de rating de Pasos y Yusupov no coinciden entre fuentes. La asignación de este temario debe ajustarse con datos de acierto reales.

**Etiquetas de Lichess:**
- Comprobar en `puzzleTheme.xml` y en el CSV de puzzles los sufijos `Mate` (`smotheredMate`, `operaMate`, `morphysMate`, `pillsburysMate`, `vukovicMate`, `killBoxMate`, `triangleMate`, `balestraMate`, `blindSwineMate`, `swallowstailMate`, `cornerMate`, `doubleBishopMate`…). También `discoveredCheck`, `collinearMove`, `castling` y `queensideAttack`.
- No se obtuvo la taxonomía de ChessTempo. La lista de secciones de Lichess Practice solo se conoce por un resumen, porque la página devolvió 403.

**Partidas y posiciones:**
- No se encontraron ejemplos modelo anteriores a 1950 para el ataque de minorías, los peones colgantes ni los ataques con enroques opuestos.
- Botvinnik – Vidmar 1936 y Capablanca – Marshall 1918 son propuestas del redactor.
- Las notas proponían Kasparov – Topalov (Wijk aan Zee 1999) para cálculo profundo. Se dejó fuera por ser posterior a 1950; puede añadirse si se relaja la regla.
- ~~Confirmar colores en Sämisch – Nimzowitsch, Copenhague 1923~~ (resuelto: Sämisch con blancas).
- La fecha y los jugadores del mate de Légal son tradicionales.
- Los FEN de Réti, Saavedra, Lucena, Philidor y Vančura se reconstruyeron a partir de diagramas y deben pasar el validador.

**Aperturas:**
- La asignación de aperturas a niveles es juicio experto.
- La London es la opción más discutida: unos la ven como atajo útil y otros como freno al aprendizaje.
- Las líneas de trampas (Légal, elefante, Blackburne-Kostić, Nd6# en la Caro-Kann) se escribieron de memoria y deben validarse con motor.
- No se encontró ninguna recomendación primaria de Yusupov, de los Pasos ni de la federación alemana sobre aperturas concretas.

**Análisis de partidas:** no se recuperó ninguna fuente primaria de entrenador (Dvoretsky, De la Maza) sobre rutinas de análisis por nivel. El pilar ANA se apoya en las herramientas (Chess.com, Lichess, Aimchess) y en inferencias.

**Heisman y Kotov:** no se consultó la fuente primaria del concepto "Seeing" de Heisman. Tampoco se verificó la cita textual de Kotov sobre analizar cada rama una sola vez.

## Conclusión

Este temario no reparte el contenido por temas aislados. Cada nivel queda definido por tres metas comprobables: cuántas medias jugadas se calculan, qué etiquetas de Lichess se dominan y qué posiciones teóricas de final se saben jugar. Eso permite que la app mida el progreso con sus propios datos (acierto por etiqueta, tiempo por ciclo Woodpecker, errores del mazo personal). El análisis de partidas propias funciona como bisagra: lo que falla en las partidas del alumno vuelve como puzzle etiquetado al mismo sistema FSRS que entrena la táctica. Ninguna de las apps estudiadas cierra ese ciclo completo de forma gratuita.

Los repertorios no deben cambiar de apertura en cada nivel, sino profundizar la misma familia. La secuencia Italiana → Pianissimo → Española y la secuencia Escandinava → Caro-Kann → Eslava reutilizan estructuras ya aprendidas, igual que las lecciones de estrategia. El riesgo principal del proyecto es la calidad de los datos, no la pedagogía. Antes de escribir la primera lección conviene pasar por el validador todas las referencias marcadas "(validar)" y confirmar las claves exactas de etiquetas.

## Fuentes

- Método de los Pasos: [Beginchess](https://beginchess.com/2009/07/23/the-step-method-in-chess/); [Stappenmethode (PDF)](https://www.stappenmethode.nl/en/lp/en_lp_h6.pdf); [Han Schut, Lichess](https://www.lichess.org/@/HanSchut/blog/the-steps-method-attacking-targets/0L2Mbyvw)
- Yusupov: [GrandPatzer](https://grandpatzerchess.blogspot.com/2009/07/build-up-your-chess-2-by-artur-yusupov.html); [NIC, Build Up 1](https://newinchess.com/media/wysiwyg/product_pdf/Build-up-Your-Chess-1-exceprt.pdf)
- Polgar: [Chess.com](https://chess.com/article/view/book-review-chess-tactics-for-champions); [Patzer's Review](https://patzersreview.blogspot.com/2021/01/chess-tactics-for-champions.html?m=1)
- Woodpecker: [Simon & Schuster](https://www.simonandschuster.ca/books/Woodpecker-Method/Axel-Smith/9781784830540); [Chess.com](https://www.chess.com/blog/thrillchester/my-first-experience-with-the-woodpecker-method); [Quality Chess](https://blog.qualitychess.co.uk/?p=6598); [Lichess](https://lichess.org/@/zig_zag_zug_zwang/blog/a-data-driven-approach-to-chess-improvement-part-1-srs--woodpecker-method/i2k8ZqAn)
- Heisman: [Chess.com](https://www.chess.com/article/view/passive-vs-basic-hope-chess); [Chess.com](https://www.chess.com/blog/danheisman/types-of-chess-thought-process-errors); [Lichess](https://lichess.org/@/TomEaton/blog/hope-chess/SxRLomNz); [Lichess](https://lichess.org/@/CheckRaiseMate/blog/how-do-you-stop-blundering/UOFOoIir)
- Kotov: [Leitão](https://rafaelleitao.com/candidate-moves-technique); [Chess.com](https://www.chess.com/article/view/quotthink-like-a-grandmasterquot-by-alexander-kotov)
- Aagaard: [NIC](https://www.newinchess.com/media/wysiwyg/product_pdf/7114.pdf); [Goodreads](https://www.goodreads.com/book/show/52820841); [Silman](https://www.jeremysilman.com/book-review/grandmaster-preparation-calculation/)
- Análisis de partidas y herramientas: [Chess.com, clasificación de jugadas](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-move); [Chess.com, Game Review](https://www.chess.com/terms/game-review); [Aimchess](https://aimchess.com); [reseña de Aimchess](https://www.chess.com/blog/SheldonOfOsaka/aimchess-a-review); [Lichess, aprender de los errores](https://lichess.org/@/lichess/blog/learn-from-your-mistakes/WFvLpiQA); [Lichess Insights](https://lichess.org/@/lichess/blog/chess-insights/VmZbaigA); [chess-self-coach](https://pypi.org/project/chess-self-coach/)
- Chessable y puzzles de Lichess: [App Store](https://apps.apple.com/us/app/chessable/id1523279049); [Matuschak](https://notes.andymatuschak.org/z8MgFD7B7QRqqGZXsJqeGpm5PJhroPwb6BW2V); [Lichess, actualización de puzzles](https://lichess.org/@/lichess/blog/puzzles-update/WDY6cCEA); [lila puzzleTheme.xml](https://github.com/lichess-org/lila/blob/master/translation/source/puzzleTheme.xml); [Lichess Practice](https://lichess.org/practice)
- Finales: [Chess.com, Silman](https://www.chess.com/news/view/endgames-are-fun); [Patzer's Review](https://patzersreview.blogspot.com/2023/10/the-only-endgame-book-you-need.html); [Chess.com](https://www.chess.com/blog/Skyrunner2/mastering-the-endgame-part-three); [NIC, Workbook De la Villa](https://www.newinchess.com/media/wysiwyg/product_pdf/9076.pdf); [NIC, 100 Basic Endgames](https://www.newinchess.com/media/wysiwyg/product_pdf/9242.pdf); [Chess Tigers](https://shop.chess-tigers.de/cdn/shop/files/100endgames.pdf); [Wikipedia, torre y peón contra torre](https://en.wikipedia.org/wiki/Rook_and_pawn_versus_rook_endgame); [ChessBase, Dvoretsky](https://en.chessbase.com/post/dvoretsky-s-endgame-manual-chessbase-edition); [Everand](https://www.everand.com/book/523754605/Dvoretsky-s-Endgame-Manual-FastTrack-Edition-FastTrack-Edition); [Wikipedia, literatura de finales](https://wikipedia.com/wiki/Chess_endgame_literature)
- Estrategia y medio juego: [Wikipedia, My System](https://en.wikipedia.org/wiki/My_System); [Wikipedia, estructuras](https://Www.wikipedia.org/wiki/Hanging_pawns); [Wikibooks](https://en.wikibooks.org/wiki/Chess_Strategy/Pawn_structure); [Chess.com, Logical Chess](https://www.chess.com/blog/Larceny/review-logical-chess); [chessgames.com](https://www.chessgames.com/perl/chesscollection?user=GNBC); [Chess.com, foro](https://www.chess.com/forum/view/game-analysis/logical-chess-move-by-move-1); [Wikipedia, ataque de minorías](https://en.wikipedia.org/wiki/Minority_attack); [Wikipedia, sacrificio griego](https://en.wikipedia.org/wiki/Greek_gift_sacrifice)
- Aperturas: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings); [Chess.com, aperturas para principiantes](https://www.chess.com/article/view/the-best-chess-openings-for-beginners); [Chess.com, plan de estudio](https://www.chess.com/article/view/study-plan-for-beginners-the-opening); [foro de Lichess](https://lichess.org/forum/general-chess-discussion/beginners-should-play-open-games-1e4-e5-if-they-want-to-improve-why); [foro de Chess.com sobre la London](https://chess.com/forum/view/chess-openings/london-system-is-bad-for-beginners); [blog de Lichess sobre la London](https://lichess.org/forum/community-blog-discussions/ublog-ZQkaBYOI?page=2); [ChessBase, London](https://en.chessbase.com/newsroom/post/the-london-system-an-opening-for-you?page=0); [ChessHotel](https://www.chesshotel.com/guides/openings/opening-study-plan-for-beginners); [Zwischenzug](https://www.zwischenzug.gg/p/openings-vs-ratings); [foro de Lichess, Pasos frente a Yusupov](https://lichess.org/forum/general-chess-discussion/improving-play---step-method-versus-yusupov-courses?page=2); [ChessBase, Andrew Martin](https://en.chessbase.com/post/andrew-martin-first-steps-in-opening-play-2); [New in Chess, Sielecki](https://newinchess.com/keep-it-simple-1-e4); [Simon & Schuster, Sielecki](https://www.simonandschuster.ca/books/Keep-It-Simple-1-e4-2-0/Christof-Sielecki-Christof-Sielecki/9789083328454)
