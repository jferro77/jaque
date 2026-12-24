# Plan 2: mejorar a fondo el análisis de partidas

Escrito el 2026-12-24. Continúa `docs/plan-analisis.md` (terminado) y usa `docs/investigacion-analisis.md`.
Una fase por sesión. Al acabar cada una: tests, `npm run eval:review -- --app`, `docs/STATUS.md` y commit.

**Objetivo:** que cada jugada reciba la clase que le daría Chess.com siempre que se pueda, que no haya etiquetas
absurdas y que la app explique **por qué esa clase y no la de al lado**.

**Qué significa «perfecto» aquí.** Un 100 % de coincidencia no es posible: Chess.com no publica su curva por rating, ni
los umbrales de Brillante, Gran jugada, Complicado y Oportunidad perdida. Tampoco usamos su mismo motor. Lo que sí se
puede exigir: cero fallos absurdos conocidos, reglas escritas y probadas, y el mismo resultado siempre.

## 1. Punto de partida (medido el 2026-12-24)

`npm run eval:review`, prof. 16, MultiPV 3: 49 partidas y 3.655 jugadas con la clase de Chess.com.

| Medida | Hoy |
|---|---|
| Misma clase exacta | 62,4 % (2.281) |
| Misma clase o la vecina | 90 % |
| Discrepancias graves (uno dice Error/Grave/Oportunidad perdida y el otro Buena o mejor) | 135 (3,7 %) |
| Precisión de partida | se desvía 7,6 puntos de media |

| Clase | Chess.com la pone | Jaque la encuentra | Cuando Jaque la pone, acierta |
|---|---|---|---|
| Brillante | 9 | 56 % | 71 % |
| Gran jugada | 109 | 66 % | 64 % |
| Mejor | 1.235 | 77 % | 73 % |
| Excelente | 769 | 53 % | 52 % |
| Buena | 297 | **20 %** | **26 %** |
| Imprecisión | 229 | **27 %** | **31 %** |
| Error | 326 | 56 % | 53 % |
| Oportunidad perdida | 123 | 50 % | 53 % |
| Error grave | 75 | 61 % | 49 % |
| Teoría / Forzada | 444 / 37 | 88 % / 100 % | 93 % / 100 % |

### Qué falla

1. **Posiciones ya decididas.** De los 75 fallos que Chess.com marca como Error, Grave u Oportunidad perdida y Jaque da
   por buenos, 58 (77 %) ocurren cuando un bando ya iba claramente ganando (más de ~4 peones). Nuestra curva casi no
   resta ahí. *Confirmado en la Fase 1: en 55 de los 58 el jugador ya iba perdiendo, no ganando. Hace falta una regla
   aparte, además de la curva.*
2. **Mejor / Excelente / Buena.** 659 de los 1.374 desacuerdos (48 %) son entre estas tres. En parte es ruido: en 133 de
   las 206 «Mejor» que damos como Excelente la pérdida es menor de 0,01.
3. **Los errores se detectan, pero se gradúan mal.** En 585 jugadas ambos ven un fallo; en 234 de ellas no coincide el
   grado.
4. **Evaluaciones que no son comparables.** Si la jugada hecha no está entre las 2 líneas del motor, su valor sale de otra
   búsqueda (la posición siguiente). En el móvil, además, el repaso puede mezclar profundidad 14 y 16 en la misma resta.
5. **El banco no mide exactamente la app.** El banco usa 3 líneas, sin tope de tiempo; la app usa 2, con topes de 4 s y
   1,5 s. Además, los umbrales se ajustaron con las mismas partidas con que se miden, así que el 62 % puede ser optimista.
6. **Pocos datos en niveles bajos.** Solo 7 partidas tienen algún jugador de 1000–1400, y 9 Brillantes y 2 Complicados no
   bastan para afinar esas clases.
7. **No se dice el porqué.** «No había nada mejor» o «La única buena» no explican la clase. En los fallos, el 69 % de las
   explicaciones no daba ni causa ni idea de la mejor, y 20 de las 42 de «queda sin defensa» eran falsas (arreglado en la Fase 0).
8. **Las partidas viejas conservan etiquetas viejas.** Solo se guarda el resultado, no la 2.ª línea completa: para aplicar
   reglas nuevas hay que volver a pasar Stockfish.

## 2. Criterios de partida

La nota de una jugada sale de los **puntos esperados** que pierde: 1 = victoria segura, 0,5 = igualdad, 0 = derrota.

| Clase | Pérdida en Chess.com | Pérdida en Jaque hoy | En Jaque, desde 0,0 | En Jaque, desde +5,0 |
|---|---|---|---|---|
| Mejor | 0 | 1.ª del motor o ≤ 0,002 | ~0 | ~0 |
| Excelente | hasta 0,02 | hasta 0,03 | hasta 0,2 peones | hasta 0,8 |
| Buena | 0,02–0,05 | 0,03–0,05 | hasta 0,4 | hasta 1,2 |
| Imprecisión | 0,05–0,10 | 0,05–0,08 | hasta 0,6 | hasta 1,7 |
| Error | 0,10–0,20 | 0,08–0,25 | hasta 2,0 | hasta 3,6 |
| Error grave | más de 0,20 | más de 0,25 y quedar peor | más de 2,0 | más de 3,6 (y quedar peor) |

Por eso perder medio peón es Imprecisión con la partida igualada, pero Excelente si ibas +5.

Clases que no dependen solo de la pérdida:

| Clase | Qué la distingue | Por qué no es la vecina |
|---|---|---|
| **Brillante** | Mejor o casi mejor **y** entrega una pieza de verdad; no quedas mal ni estabas ya ganado | Sin sacrificio real es Gran jugada o Mejor |
| **Gran jugada** | Única buena, o cambia el resultado | Si había otra casi igual, es Mejor |
| **Complicado** | Buena o Imprecisión que crea una amenaza difícil | Nunca es la mejor; si la mejor crea la misma amenaza, no cuenta |
| **Oportunidad perdida** | El rival falló y no lo aprovechas | Si además quedas perdido, es Error o Error grave |
| **Teoría** | Está en el libro de aperturas | No se juzga |
| **Forzada** | Solo había una jugada legal | No se juzga |

Fuentes: tabla y definiciones de Brillante, Gran jugada, Complicado y Oportunidad perdida, de la
[ayuda de Chess.com](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc)
(releída el 2026-12-24; no publica números para esas cuatro). Forzada y Teoría: datos propios. Columnas de Jaque:
`TUNING` en `src/lib/review.ts`.

## 3. Fases

Orden: la 0 (explicaciones falsas) ya está hecha. Después, saber qué es correcto (1) y medirlo bien (2); luego los datos del motor (3), las reglas (4–6), la
explicación (7–8), la precisión (9) y la salida (10).

### Fase 0 — Que la explicación de un fallo sea verdad ✅ (2026-12-24)
Pedida por el usuario: al cambiar un alfil por un caballo decía «tu alfil queda sin defensa y lo capturan».

- [x] Contar el intercambio entero, desde antes de la jugada hasta que se acaban las capturas (`src/lib/moveWhy.ts`).
- [x] Si el cambio es igualado, decirlo; no llamarlo pieza perdida.
- [x] Decir **cómo** se pierde: pieza gratis, cambio malo, defensor que se va, línea que se abre, amenaza ignorada o doble
      ataque.
- [x] No culpar a la jugada de algo que también se perdía con la mejor.
- [x] Decir **para qué** servía la mejor («ataca el alfil de e5»), solo si se comprueba en el tablero.
- [x] Lo mismo en «¿Por qué no?» de puzzles y lecciones, y en los temas de «Tus puntos débiles».
- [x] Medidor: `npm run check:why`.

Lo que queda (jugadas de estrategia sin causa concreta) se hace en la Fase 7.

### Fase 1 — Criterios definitivos ✅ (2026-12-24)
**Pregunta:** ¿por qué una jugada es Buena y no Excelente, Error y no Imprecisión, Brillante y no Gran jugada?

- [x] Partir de `investigacion-analisis.md`; buscar solo lo que falta: posiciones decididas, efecto del rating, Oportunidad
      perdida, Gran jugada y Complicado.
- [x] Comparar cómo tratan esos casos Lichess, Duolingo, WintrChess, Chesskit y En Croissant (ideas, nunca su código).
- [x] Clasificar los 1.374 desacuerdos por causa: motor, curva, regla, falta de datos o etiqueta dudosa de Chess.com.
- [x] Mirar una a una las 135 discrepancias graves y las 6 de Brillante.
- [x] Escribir una ficha por clase: definición, condiciones, exclusiones, **frontera con cada vecina** y 3 ejemplos
      (claro, límite y contraejemplo) sacados del banco.
- [x] Decidir los conflictos: mate que se alarga, ir perdido, recapturas, varias jugadas igual de buenas.
- [x] Marcar cada criterio como *oficial*, *observado en datos* o *decisión nuestra*.

**Entrega:** `docs/criterios-analisis.md` (y `docs/criterios-analisis-anexo.md`, con las 135 graves). **Sin tocar código de la app.**
Lo que debe hacer cada fase siguiente está en su sección 7.
**Hecho cuando:** las 12 clases tienen ficha y cada discrepancia grave tiene causa asignada.

### Fase 2 — Un banco de pruebas fiable ✅ (2026-12-24)
- [x] Separar partidas de **ajuste** (34, 2.511 jugadas) y de **examen** (15, 1.144), sin ningún jugador en los dos grupos:
      `scripts/fixtures/eval-split.json`, comprobado por un test. Los umbrales solo se ajustan con las primeras; el resultado
      que vale es el de las segundas.
- [x] Modo `--app`: mismas líneas, topes, repaso y perfil (ordenador, móvil, gama baja) que la app. Los dos leen
      `analysisPlan` (`src/lib/device.ts`). Los topes de tiempo se pasan a nodos, para que repetirlo dé siempre lo mismo.
- [x] Repartir el cálculo en varios procesos. Con la caché llena: 4 s el banco y 20 s los tres perfiles (antes, 102 s el banco).
- [x] Añadir al informe discrepancias graves, resultados por nivel y por tipo de posición (igualada, ventaja, decidida).
- [ ] Ampliar datos: **no se ha podido**. Chess.com pide cuenta y captcha para ver cualquier revisión, también las ya
      hechas. Faltan, como mínimo: unas 10 partidas entre jugadores de 400–1400 (en el examen solo hay 67 jugadas de ese
      nivel), ~20 Brillantes (hay 9) y ~28 Complicados (hay 2) para llegar a unos 30 de cada.
- [x] Convertir los 36 ejemplos de la Fase 1 en tests en `review.gold.test.ts`: 27 pasan y 9 quedan como `it.fails` con su
      fase (dos de la 4, dos de la 5 y cinco de la 6).
- [x] Revisar `nullMove`: ya no acepta posiciones en jaque, y salir de un jaque no cuenta como sacrificio.
- [x] Fijar la línea base nueva con el grupo de examen (`scripts/fixtures/eval-baseline.json`).

**Hecho:** `npm run eval:review -- --app` da la nota de cada perfil y acaba con error si el examen empeora.

Cómo trabajar con él en las fases siguientes:
- `npm run eval:review` (banco) mientras se prueba; `-- --app` antes de dar algo por bueno. `--detail` saca las matrices.
- `--try` mide las reglas propuestas de `scripts/lib/evalCandidates.ts` sin implantarlas.
- Si un cambio es bueno, `--save-baseline` (sin y con `--app`) y el nuevo `eval-baseline.json` va en el mismo commit.

Mejoras simuladas en la Fase 1, comprobadas ahora por separado (ordenador; en móvil y gama baja, parecido):

| Regla | Ajuste: aciertos · graves | Examen: aciertos · graves | Conclusión |
|---|---|---|---|
| Permitir mate en 3 o menos yendo perdido es Error | +10 · −10 | +1 · 0 (solo 3 casos) | No la contradice, pero el examen casi no tiene casos. Probar en la Fase 5 |
| Lo anterior + pieza en prise | +12 · +3 | +6 · +1 | Más aciertos, pero más graves: no |
| Error grave exige material o mate | +1 · 0 | +2 · 0 | Casi neutro; en gama baja el examen pierde 3 |
| Oportunidad perdida desde 0,30 | +5 · 0 | +2 · 0 | Mejora pequeña y coherente |
| Resto de la tabla de mates | +3 · −1 | +3 · −1 | Mejora pequeña y coherente |
| Bandas oficiales | −45 · −19 | −13 · −3 | Confirmado: primero la curva, luego las bandas |
| Brillante: «ya ganado» desde +6 | 0 · 0 | 0 · 0 (ningún caso) | Sin datos en el examen |

### Fase 3 — Evaluaciones comparables y guardadas ✅ (2026-12-24)
- [x] La jugada hecha y la mejor se evalúan **desde la misma posición y a la misma profundidad** (`searchmoves` cuando no sale
      entre las líneas). Neutro en conjunto: en los tres perfiles, 6.688 aciertos frente a 6.692 sin ello y 417 graves en
      ambos; en el examen gana en ordenador (+3) y móvil (+12, 31 → 26 graves) y pierde en gama baja (−10). No añade tiempo.
- [x] La memoria del motor se vacía en cada tramo de 8 posiciones: ya no influyen la partida anterior, cuántos motores hay ni
      cuál acaba antes. Los topes son en nodos, no en tiempo.
- [x] Si un tope corta la búsqueda, se usa la última profundidad completa y se anota.
- [x] Repasar las dudosas: probado y **descartado**. En el móvil, 6 dudosas suman 16 aciertos en el ajuste y 0 en el examen,
      con un 14 % más de tiempo y 3 graves más; en gama baja, 8 cuestan un 71 % más.
- [x] 2 o 3 líneas: **2**. Con 3, el móvil tarda un 52 % más y no mejora (examen 770 → 742 aciertos).
- [x] Evaluaciones guardadas por partida (tabla `gameEvals`): unos 9 KB, frente a unos 40 KB del análisis. Solo en el
      dispositivo, como los análisis; tampoco van en la copia de seguridad.
- [x] `reclassify` (`lib/gameEvals.ts`): 0,18 s por partida en el ordenador, sin motor. Al abrir la app con reglas nuevas, las
      partidas que tienen evaluaciones guardadas se ponen al día solas.

**Resultado.** Analizar dos veces da lo mismo (comprobado en la app: en lote o sola, con 6 motores o con 2) y la app coincide con
el banco en 228 de 228 jugadas. Tiempo estimado por partida: móvil 33,0 → 35,1 s (+6 %), gama baja 17,7 → 19,9 s (+12 %).
La nota no sube: sin cambiar reglas, el acierto se mueve dentro del ruido del motor. Cambiar solo el tamaño del tramo ya mueve
unos 20 aciertos en el examen: **una diferencia así, si cambian las evaluaciones, no demuestra nada**. Los cambios de reglas de
las Fases 4–6 no tienen ese ruido, porque se miden sobre las mismas evaluaciones.

### Fase 4 — Curva y clases base (Mejor, Excelente, Buena) ✅ (2026-12-24)
- [x] Curva nueva (más inclinada, ×2,5, con una cola recta): **descartada**. En el ajuste sumaba 113 aciertos en ordenador (26 graves
      menos), pero en el examen perdía 6 y sumaba 4 graves; en móvil, 12 menos y 10 graves más. Es el mejor ejemplo de por
      qué manda el examen, y de que el ajuste y el examen no se parecen: con más partidas habría que volver a probarla.
- [x] Pendiente por rating: probada junto con esa curva, de ×2 a ×3 en los dos sentidos; no mejora en conjunto. Sigue siendo única.
- [x] «Mejor»: el margen se queda en 0,002. Con 0,004 y 0,006 acierta menos; con 0,001, prácticamente igual.
- [x] Fronteras: Imprecisión pasa de 0,08 a **0,09**. Quita 9, 11 y 7 graves en el ajuste y 2, 2 y 6 en el examen. Las de
      0,03 y 0,05 no se tocan: moverlas sube unos aciertos y empeora otra cosa.
- [x] Mates (`mateRule` en `lib/review.ts`): alargarlo hasta 6 jugadas es Excelente; perder uno en 1 o 2 es Oportunidad perdida;
      perder uno largo sin dejar de ganar de calle, o permitir uno largo yendo a −10, es Buena.

**Resultado (examen, antes → ahora).** Ordenador 752 → 759 aciertos y 30 → 27 graves; móvil 770 → 786 y 26 → 23; gama baja 704 → 706
y 31 → 24. Fallo que sigue pendiente: en ventaja clara, +6 → +3 sale Error (34…Txc1 en los ejemplos).

Para probar umbrales sin tocar código: `npm run eval:review -- --app --tuning='{"excellent":0.035}'`.

### Fase 5 — Imprecisión, Error, Error grave y Oportunidad perdida ✅ (2026-12-24)
Cada variante se eligió mirando solo el ajuste (unas 100 combinaciones) y al examen fue únicamente la elegida de cada regla.

- [x] Permitir mate en 3 o menos: Error si ya perdías por más de 3 y, si no, Error grave.
- [x] Error grave exige perder al menos 1 punto de material frente a la mejor, o permitir mate. Con 2 puntos, como decían los
      criterios, acierta menos en el ajuste.
- [x] Oportunidad perdida: hay **regalo** si la jugada anterior del rival fue Error, Error grave u Oportunidad perdida y te dio 0,10
      puntos o más (`isGift`). Tiene que costar lo de un Error (una Imprecisión ya no lo es) y dejarte 0,30 o más (antes 0,40).
- [x] Alargar mucho un mate propio es Buena, nunca un fallo.
- [x] Fronteras: probadas Imprecisión / Error en 0,10 y 0,11 y Error / Error grave de 0,20 a 0,35. Se quedan en 0,09 y 0,25.
- [ ] Posiciones ya ganadas o perdidas: probadas dos reglas y **descartadas**; mejoran mucho el ajuste, pero no el examen.
- [x] Un test por cada frontera, justo por encima y justo por debajo (`review.test.ts`).

Efecto de cada regla por separado (aciertos · graves; ordenador, móvil, gama baja):

| Regla | Ajuste | Examen | |
|---|---|---|---|
| Permitir mate en 3 o menos | +11 · −11, +11 · −11, +10 · −8 | +2 · −1, +1 · 0, +1 · 0 | Entra |
| Error grave exige material o mate | +7 · 0, +7 · 0, +9 · 0 | +1 · 0, +2 · 0, +1 · 0 | Entra |
| Oportunidad perdida solo si es Error | +7 · −8, +5 · −5, +2 · −7 | 0 · −3, 0 · −1, 0 · −1 | Entra |
| Oportunidad perdida desde 0,30 | 0 · 0, 0 · 0, +4 · 0 | +1 · 0, +1 · 0, 0 · 0 | Entra |
| Alargar mucho un mate es Buena | +2 · −2, 0 · 0, 0 · 0 | 0 · −1, 0 · 0, 0 · 0 | Entra |
| De +3 o más a +2,5 o más, perdiendo hasta 0,15: Buena | +19 · −14, +16 · −12, +11 · −13 | +1 · **+3**, −1 · **+1**, +4 · **+1** | Descartada |
| Ya por debajo de −2, perdiendo hasta 0,14: una clase menos | +18 · −6, +8 · −8, +4 · −9 | **−7 · +4**, −6 · +5, −2 · +4 | Descartada |
| Mate corto + pieza en prise yendo perdido | +12 · +4, +12 · +2, +13 · +2 | +4 · 0, +5 · 0, +3 · +4 | Descartada |

**Resultado (examen, antes → ahora).** Ordenador 759 → 764 aciertos y 27 → 23 graves; móvil 786 → 791 y 23 → 22; gama baja 706 → 708
y 24 → 23. En el ajuste, 85 → 66, 84 → 68 y 131 → 116 graves.

**La meta no se alcanza:** en el banco quedan **103** graves (eran 121 tras la Fase 4 y 135 al empezar; la meta era menos de 70).
Lo que falta son sobre todo posiciones ya decididas, donde el ajuste y el examen piden cosas contrarias, igual que con la curva
de la Fase 4. Sin más partidas no se puede decidir. Por eso +6 a +3 sigue saliendo como fallo, y 34…Txc1, 13.a4 y 10.De2+
quedan en `PENDING` como «datos».

### Fase 6 — Brillante, Gran jugada, Complicado, Teoría y Forzada ✅ (2026-12-24)
Cada variante se eligió mirando solo el ajuste (unas 130) y al examen fue únicamente la elegida de cada regla.

- [x] Brillante: «ya ganado» desde que la segunda jugada da **+6** (antes +7), como pedía el criterio. En el ordenador ya no pone ningún
      Brillante que Chess.com no ponga. De los 9 siguen saliendo 5: a los otros 4 el motor les ve pérdida o una alternativa igual de buena.
- [x] Aceptar el sacrificio no le conviene al rival: comprobado con el motor en 18 de 18 sacrificios reales. No hace falta otra
      búsqueda en la app: la evaluación de después ya cuenta con la mejor respuesta del rival, incluida la de aceptar.
- [x] `brilliant-bank.json`: 32 casos (18 reales y 14 falsos: ya ganado, clavadas, canjes, un desperado y una salida de jaque), que
      `scripts/build-brilliant-bank.ts` pasa a `review.brilliant.test.ts`. Uno falla todavía: 48…hxg5, con la segunda en +5,9.
- [x] Gran jugada: comer algo que el rival dejó colgado, **también un peón**, es Mejor; y hay que quedar en 0,40 o más (antes 0,30).
      «Castiga el error del rival» no pesa más que el hueco: bajar el umbral tras un fallo añade más falsos que aciertos.
- [x] Complicado: no lo es si la única respuesta buena es retirar hacia atrás la pieza atacada. Con 2 ejemplos no se puede ajustar
      nada más; el resto de condiciones no se toca.
- [x] Teoría: la extensión hasta la jugada 6 **ayuda** (sin ella, 10, 9 y 12 aciertos menos en el ajuste) y se alarga: dos jugadas más de
      cada bando si el libro llegó más lejos.
- [x] Forzada: sin tocar (100 %).

Efecto de cada regla por separado (aciertos · graves; ordenador, móvil, gama baja):

| Regla | Ajuste | Examen | |
|---|---|---|---|
| Brillante: ya ganado desde +6 | +1 · 0, +1 · 0, 0 · 0 | 0 · 0, +1 · 0, 0 · 0 | Entra |
| Gran jugada: sin comer piezas ni peones colgados, y desde 0,40 | +11 · 0, +15 · 0, +14 · 0 | +4 · 0, +2 · 0, +3 · 0 | Entra |
| Complicado: sin retiradas obvias | +1 · 0, +1 · 0, +1 · 0 | 0 · 0, 0 · 0, 0 · 0 | Entra |
| Teoría: 4 medias jugadas tras el libro | +8 · 0, +5 · 0, +6 · 0 | 0 · 0, +3 · 0, +2 · 0 | Entra |
| Gran jugada: hueco de 0,05 tras un fallo del rival | −9 · 0, −5 · 0, −3 · 0 | sin mirar | Descartada |
| Complicado: sin admitir Errores de menos de 0,10 | 0 · 0, 0 · +1, 0 · 0 | sin mejora | Descartada: 18…Cd4, el ejemplo claro, dejaba de salir |
| Teoría: juzgar las de libro que pierden 0,09 o más | +6 · 0, +4 · 0, +5 · 0 | sin mirar | Descartada: el gambito Evans saldría como Error |

**Resultado (examen, antes → ahora).** Ordenador 764 → 768 aciertos, 23 graves; móvil 791 → 797, 22; gama baja 708 → 714, 23. Las graves
no cambian. En el ajuste, 1.560 → 1.581, 1.544 → 1.567 y 1.450 → 1.473.

**Lo que se pierde:** Gran jugada sale menos, pero más fiable. En el examen acierta 12 de 26 (antes 17) y, cuando la pone, es verdad el
55 % de las veces (antes 47 %); en el ajuste, 50 de 83 (antes 55) y el 76 % (antes 63 %).

**Sin resolver, por falta de datos:** 26…Thd8, 11…c6 y 2.a3 quedan en `PENDING` como «datos». El libro de Lichess incluye jugadas malas con
nombre, y por la pérdida no se distinguen de los gambitos buenos.

### Fase 7 — Por qué esta clase y no otra ✅ (2026-12-24)
- [x] El clasificador devuelve el **motivo** (`MoveReview.reason`): regla aplicada, pérdida, frontera más cercana (`nearestEdge`) y dato
      decisivo (lo que regaló el rival, el hueco con la segunda o la segunda mejor jugada).
- [x] Frases con datos de la posición en todas las clases salvo Teoría y Forzada: qué hace la jugada, qué pasaba con la segunda mejor
      (Gran jugada), qué se entrega (Brillante) y la única respuesta (Complicado).
- [x] Oportunidad perdida: «El rival acababa de fallar con 15… b6» solo si hubo regalo. Si ya ibas ganando o tenías mate, dice eso.
- [x] Causas de posición comprobables (`src/lib/posCause.ts`): enroque, rey con menos peones, peones doblados o aislados, pieza sin
      casillas, clavada, tiempo perdido, torre en la segunda fila, peón pasado, damas y pareja de alfiles. Cada una tiene que
      verse en la línea jugada y **no** en la de la mejor; peones, damas y alfiles no explican una pérdida de más de 0,15.
- [x] Ideas nuevas de la mejor: evitar la respuesta del rival, comer ya o con otra pieza, atacar o proteger un peón, clavar,
      ataque a la descubierta, ruptura de peón, jaques seguidos, rey activo.
- [x] Si no hay causa comprobable: «No veo una causa clara», con la línea que sigue y la mejor.
- [x] Textos con `t()` y su traducción al inglés.

| 747 fallos del banco | Antes | Ahora |
|---|---|---|
| Sin causa ni idea de la mejor | 266 (36 %) | **149 (20 %)** |
| Sin causa en la propia jugada (aunque diga para qué servía la mejor) | 509 (68 %) | 441 (59 %) |
| Dicen que pierdes material sin perderlo | 0 | 0 |

**Revisión a mano:** dos muestras de 69 explicaciones de todos los tipos (alguna se repite) contra la posición y la línea del motor.
Falsas: **0**. En la primera, 5 confusas, ya corregidas: 4 cortaban la línea antes de verse lo que se ganaba y 1 decía «Solo servía esta»
cuando la segunda dejaba igualdad. Antes, al elegir las reglas, se quitaron varias engañosas (rey «expuesto» que se había movido solo).

**Límites.** El 20 % que queda son sobre todo jugadas de plan o diferencias pequeñas del motor. Una causa de posición es un hecho
cierto que la mejor evitaba, pero puede no ser la única razón. Las clases no cambian en ningún perfil.

### Fase 8 — Pantalla de revisión ✅ (2026-12-24)
- [x] «¿Por qué?» en la ficha (`WhyBar`, datos en `lib/classWhy.ts`): una regla con las seis clases que dependen de la pérdida, sus
      fronteras (leídas de `TUNING`) y dónde cae la jugada. Si la clase la decidió otra regla, no sale la regla de pérdidas, sino lo
      que pesó: antes y después (mate, ya ganado), regalo y lo que se escapa, esta y la segunda, o solo el motivo.
- [x] Flechas (`review/arrows.ts`): tu jugada (fina), la mejor (gruesa, con estrella) y la amenaza (a rayas, con aviso), con leyenda bajo
      el tablero. La amenaza solo sale si se comprueba qué consigue y no era también la respuesta a la mejor jugada.
- [x] Momentos clave (`lib/keyMoments.ts`): cuenta lo que queda del cambio tres jugadas después, pesa más si cambia quién gana y menos
      si solo devuelve un regalo; también entra encontrar la única buena. «El giro» del resumen sale de aquí.
- [x] Guía «Las 12 clases» (`ClassGuide`), desde la ficha y desde la tabla del resumen: un ejemplo real por clase, clasificado al momento
      por la app (`lib/classGuide.json`, de `scripts/build-class-guide.ts`).
- [x] Revisado en los dos temas, claro y oscuro, y a 375 px.

**Comprobado.** En las 3.655 jugadas del banco, la marca de la barra cae siempre en la clase puesta. Las clases no cambian en ningún
perfil.

**Límites.** De las 49 partidas del banco, 45 tienen de 3 a 5 momentos; las otras 4 tienen 1 o 2, porque apenas hubo más cambios que
duraran. La flecha de amenaza sale en 229 de los 747 fallos: en el resto no hay una amenaza comprobable. El ejemplo de Imprecisión es
4.Ac4 (el contraejemplo de Buena), porque el suyo sigue pendiente de datos.

### Fase 9 — Precisión y nivel de la partida ✅ (2026-12-24)
- [x] Recalculado con las evaluaciones nuevas y comparado con las 96 precisiones de Chess.com (68 jugadores de ajuste, 28 de examen).
- [x] Fórmula nueva (`gameAccuracy`): 100 − 2,16 × lo que se pierde de media por jugada. La pérdida de cada jugada se mide con la curva
      neutra (`winProb`), no con la de las clases; la teoría cuenta como 100 y las forzadas no cuentan. Un solo parámetro ajustado.
- [x] Lo que fallaba era pesar por volatilidad y la media armónica: hundían las partidas con un fallo gordo e inflaban las malas.
- [x] Casos raros, con tests: con menos de 6 jugadas lo perdido se reparte entre 6 (el mate del loco ya no da 0 %); con menos de 10
      jugadas juzgadas (sin teoría ni forzadas) no se da nivel, ni cuenta para tu nivel de Inicio.
- [x] Nivel estimado: una recta (73 % ≈ 1500, 45 puntos por cada punto de precisión) en vez de la tabla de 10 tramos, redondeado a 50 y
      con el aviso «Nivel aproximado: con una sola partida puede variar unos 500 puntos».

**Resultado: meta alcanzada** (desvío medio; ninguna clase cambia en ningún perfil).

| Perfil | Examen: antes → ahora | Ajuste: antes → ahora | Ajuste con validación cruzada por partida |
|---|---|---|---|
| Ordenador | 7,7 → **2,7** | 7,3 → 3,3 | 3,4 |
| Móvil | 7,5 → **2,7** | 7,1 → 3,7 | 3,8 |
| Gama baja | 6,7 → **3,8** | 6,9 → 3,8 | 3,9 |
| Banco | 7,3 → **2,9** | 7,5 → 3,3 | 3,4 |

Se compararon unas 100 variantes solo con el ajuste (curva, caída, media simple, ponderada, geométrica y armónica, puntos por clase, con y
sin teoría), y al examen fue únicamente la elegida. Con la curva de las clases, la misma fórmula se quedaba en unos 4,1.

**Nivel.** Frente al rating real, el error medio baja de 583 a 474 puntos en el examen y de 597 a 502 en el ajuste. No da para más: la precisión de
una partida se parece poco al rating (correlación 0,5). Límites: el ajuste está dominado por un jugador de 2293 y el examen por jugadores de
~1500; el peso del resultado y del rival (35 %) no se ha podido calibrar, porque casi ninguna partida trae el resultado.

**Efectos.** La precisión por fase usa la misma fórmula, así que baja respecto a la de antes (un 85 pasa a ser un 70); los umbrales de
`gameSummary` y `insights` se han adaptado. Los logros de 85, 92 y 97 % no se han tocado: arriba cuestan unos 3 puntos más. Se revisan en
la Fase 10.

### Fase 10 — Prueba real y publicación
- [x] Medir en el móvil real tiempo, memoria y temperatura a prof. 14, que es la que elige la app (cifras abajo).
- [ ] Medir ahí la batería gastada: por USB el móvil carga y solo salen unos límites. Hace falta analizar sin cable.
- [ ] Revisar a mano 10 partidas tuyas de principio a fin.
- [x] `REVIEW_VERSION` (11 desde la Fase 9). Las partidas con evaluaciones guardadas se reclasifican solas; las anteriores muestran un
      botón para rehacerlas, en su ficha y en los ajustes del análisis, sin gastar batería por sorpresa.
- [x] Comprobar lo que depende de las clases: ejercicios de tus errores, puntos débiles, logros, brillantes y tablón de
      amigos. Que un Brillante que cambia de clase no deje avisos incoherentes.
- [x] Tests, lint, build, e2e y nota de antes y después en `STATUS.md`.

**Medido en el móvil real (Poco F3, 2026-12-24).** 10 partidas del banco seguidas (684 posiciones), dos tandas, con el plan de la app:
prof. 14, 2 motores y repaso a 16. Copia de pruebas aparte, pantalla encendida y enchufado por USB.

| | 1.ª tanda | 2.ª tanda |
|---|---|---|
| Segundos por partida: media (mín.–máx.) | 26,5 (16,3–37,1) | 26,6 (16,3–37,6) |
| Milisegundos por posición | 387 | 389 |
| Memoria máxima (RSS): WebView · app | 311 · 192 MB | 336 · 194 MB |
| Procesador, máximo | 62 °C | 62 °C |
| Batería | lectura no válida | 30,5 → 31,7 °C |
| Clases iguales a las del banco (perfil «Móvil») | 679 de 679 | 679 de 679 |

- **La prof. 14 es viable**: más rápida que los 35 s estimados, y la segunda tanda no va más lenta por el calor.
- El banco imita bien este móvil: da exactamente las mismas clases.
- **Batería gastada, sin medir.** Android no trae el consumo del procesador de este móvil (da 0 mAh). En la 2.ª tanda la carga bajó 15 mAh
  aun enchufado: el gasto es de al menos 1,5 mAh por partida, pantalla incluida. Si el cable dio sus 500 mA enteros, serían unos
  6 mAh (0,2 % de la batería). Es un cálculo, no una medida.

**10 partidas del usuario, rehechas en su móvil (2026-12-24).** 685 jugadas, unos 30 s por partida. Cambia la clase de 180 jugadas frente a la
versión 4. Repasadas con ayuda del motor las explicaciones de sus 79 fallos; falta que las mire él. En 17 dice «No veo una causa clara».
- **Una falsa, corregida**: `r1b1r1k1/pppnqpp1/5n1p/3pN3/3P3B/2P5/P1P1BPPP/R2Q1RK1 w`, 12.Ah5, decía «Pierdes el caballo» y se recupera.
  `lineBalance` daba por tranquilo un momento con la pieza aún por recuperar cuando la línea guardada (6 medias jugadas) acaba en
  medio del cambio. Ahora ese momento no cuenta: en el banco cambian 3 textos de 747 y ninguna clase. Ya no dice qué se pierde (un
  peón), porque no se ve en la línea. Solo con piezas: con peones quitaba también avisos correctos.
- **Dos dudosas, sin tocar** (el rival tiene ese material de más, pero hay compensación y no se dice):
  - `r1bqkbnr/pppp1ppp/2n5/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR b`, 3…d5: «Pierdes dos peones»; según la línea, uno se puede recuperar.
  - `rnb1kb1r/ppppqppp/5n2/4P3/2B5/8/PB3PPP/RN1QK1NR w`, 7.Cf3: «Das el alfil y solo recibes un peón», pero queda igualado
  (hay compensación y no se dice).

**Comprobado sin el móvil (2026-12-24).** Lo que fallaba y se ha corregido está en `STATUS.md`. Ninguna clase cambia en el banco.

**Logros de precisión: se quedan en 85, 92 y 97 (decisión del usuario, 2026-12-24).** Partidas de 10 jugadas propias o más (98 fichas del banco) que llegan a cada umbral:

| Umbral | Fórmula de antes (ordenador · móvil) | Ahora (ordenador · móvil) | Chess.com (96 de las 98) |
|---|---|---|---|
| 85 % | 25 · 26 | 16 · 14 | 18 |
| 92 % | 12 · 12 | 9 · 8 | 7 |
| 97 % | 3 · 3 | 1 · 0 | 1 |

Por encima de 80 %, la misma partida saca de 2 a 5 puntos menos. 85 y 92 cuestan ahora casi lo mismo que en
Chess.com. Se propuso bajar 97 a 95 (en el móvil no llega ninguna partida del banco) y se descartó. Los logros ya ganados no se pierden en ningún caso.

## 4. Metas finales

Se miden con el grupo de **examen**, analizando como la app (`npm run eval:review -- --app`). Ajustadas en la Fase 2: el examen
es más fácil que el banco completo (67,2 % frente a 62,4 % en las mismas condiciones), así que las metas suben con él.

| Medida | Ordenador | Móvil | Gama baja | Meta (ordenador y móvil) |
|---|---|---|---|---|
| Clase exacta | 67,1 % | 69,7 % | 62,4 % | 70 % o más |
| Clase exacta o vecina | 92,0 % | 93,2 % | 90,5 % | 95 % o más |
| Discrepancias graves | 2,0 % (23) | 1,9 % (22) | 2,0 % (23) | menos de 1,5 % |
| Precisión de partida | ±2,7 | ±2,7 | ±3,8 | menos de ±6 ✅ |
| Explicaciones falsas en la revisión a mano (evaluaciones del banco, prof. 16) | 0 de 138 | sin medir | sin medir | 0 de 50 |

Medidas tras la Fase 9 (las clases no cambian desde la 6). La gama baja no debe empeorar. Con 1.144 jugadas, el porcentaje exacto tiene un margen de unos ±3 puntos: las diferencias
pequeñas entre perfiles no significan nada, pero un cambio de reglas se compara sobre las mismas jugadas y sí se nota.

**Límites del examen.** Tres de cada cuatro jugadas son de jugadores de 1400–1799; hay 1 Brillante y 1 Complicado. Los umbrales
actuales y las reglas de la Fase 1 se eligieron viendo también estas partidas: solo es una prueba limpia para lo que se ajuste
desde ahora.

## 5. Reglas de trabajo

- Un cambio de regla cada vez, siempre medido antes y después.
- Un cambio que mejora el ajuste pero empeora el examen se descarta.
- No se cambia un umbral para arreglar una sola partida: hace falta una regla que lo justifique.
- Si una meta no se alcanza, se anota el motivo y el límite; no se fuerza el dato.
