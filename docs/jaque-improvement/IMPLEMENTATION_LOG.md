# Registro de implementación (etapa «Mejora continua»)

Una entrada por propuesta aprobada e implementada: fecha, ID, ficheros creados/modificados (de `git diff --stat`),
decisiones, desviaciones respecto a la especificación (consultadas antes con el usuario), tests y commit.
Solo se implementa lo que figure como «Aprobada» en `APPROVAL_BACKLOG.md`.

## I1 · NEW-001 Jugar contra el entrenador + MEJ-003 Juega esta posición (2026-12-15)
**Ficheros nuevos**: `src/lib/bot.ts` (+ `bot.test.ts`, 9 tests), `src/features/play/{PlayPage,BotGame,botLook}.tsx|ts`,
`src/i18n/en/play.ts`. **Modificados**: `App.tsx` (vista `match`, entrada «Jugar» en la barra/lateral, `onPlay` a
Análisis y Lecciones), `lib/route.ts` (`{ name: 'match' }` → `?v=match`), `lib/types.ts` (`source: 'jaque'`,
`practice?`), `lib/format.ts` (velocidad «Sin reloj»), `features/plan/level.ts` (excluye `practice`),
`review/GameRow.tsx` (etiqueta «Jaque»), `review/GameReviewView.tsx` (sin «Estudiar a…» en partidas propias),
`review/PlayVsEngine.tsx` (ahora usa `BotGame`), `engine/AnalysisPage.tsx` y `lessons/LessonViewer.tsx` (botón),
`i18n/en/index.ts`.

Decisiones:
- Rival: `pickBotMove` (puro) elige entre MultiPV 4–6 las jugadas con pérdida ≤ `maxLoss` (N1 300 cp … N5 30 cp), con
  peso `exp(-pérdida/temperatura)`; N1–N2 a veces no ven un mate a favor. Profundidad y `movetime` bajos por nivel
  (250–700 ms) por batería. Ya no se usa `Skill Level` (sigue en `engine.play`, sin otros usos nuevos).
- 5 rivales originales (Pipo, Bruna, Nilo, Greta, Sombra) con glifo y color de pilar; por defecto el de tu nivel.
- Ayudas (activables, por defecto todas): aviso de peligro = `explainWrong` sin motor (pieza sin defensa o mate en
  una) antes de confirmar («Pensar otra» / «Jugar igual»); pista = mejor jugada del motor → círculo en la pieza;
  deshacer = vuelve a tu último turno. Usar cualquiera (o que salte el aviso) marca la partida `practice: true`: se
  guarda y se analiza, pero `loadGamePerformances` la excluye del nivel.
- Guardado: `ownGame` → `db.games` con `source: 'jaque'` (el brief decía `site`; el campo real es `source`),
  `speed: 'untimed'`, rating aproximado del rival; luego `runAnalysis([id])`. Análisis, Insights y «Tus errores»
  funcionan sin cambios (comprobado en la vista previa). Partidas sin jugadas propias no se guardan.
- Partida a medias en `localStorage` (`jaque:play-current`): se retoma al volver a «Jugar». Ajustes en `jaque:play-setup`.
- Tablas por acuerdo (el rival acepta si su evaluación ≤ +30 cp y ≥ 30 medias jugadas) y rendición con confirmación.
- No hecho (fuera del alcance de I1 según el brief): reloj opcional, tarea en el plan diario, recomendación de rival
  según resultados. Las partidas `jaque` no se sincronizan (las `games` nunca se han sincronizado).
- MEJ-003: «Juega esta posición» en Análisis (posición actual, juegas con el bando que mueve) y en lecciones (icono en
  el pie del paso, solo cuando el paso está hecho para no destripar ejercicios; color = `orientation` del paso o el
  que mueve). Abre la vista `play` existente, que ahora usa el mismo rival y ayudas; no se guarda como partida.

Pruebas: `npm test` (346), `npm run lint`, `npm run build` pasan. Vista previa a 375 px (configuración, partida con
negras, aviso, pista, deshacer, retomar tras recargar, rendirse → «Ver análisis» con la partida analizada) y en
escritorio (800 y 1280 px: Análisis → jugar; lección N1-TAC-03 → jugar). Sin errores en consola.

## I2 · NEW-020 ¿Y si…? Explorar variantes en tus partidas (2026-12-15)
**Ficheros nuevos**: `src/lib/variationTree.ts` (+ `variationTree.test.ts`, 11 tests), `src/features/review/{useVariations,variationLook}.ts`,
`review/VariationCard.tsx`, `src/i18n/en/variations.ts`. **Modificados**: `review/GameReviewView.tsx`, `engine/AnalysisPage.tsx`,
`board/Board.tsx` (`blueArrows`), `lib/db.ts` (tabla `variations`, versión 6), `lib/backup.ts` (la incluye), `i18n/en/index.ts`.

Decisiones:
- Árbol puro e inmutable (`VariationTree`): el primer hijo es la continuación principal; repetir una jugada existente
  reutiliza su nodo, así que la partida nunca se pierde. Ids estables (`n1…` = jugadas de la partida).
- Valoración: `judgeTry` llama a `buildReview` con la posición de antes (`startFen`) y las dos evaluaciones → mismos
  umbrales que `analyzeGame` (incluidos «Brillante» y mate en contra). Motor compartido, MultiPV 1, prof. 14 o 900 ms;
  caché por FEN; mover de nuevo o salir cancela (bandera por efecto + `stop` del motor solo si se usó).
- Tablero `movable="both"` en toda la revisión (también desde «Ver la mejor»: la rama sale de la posición de antes).
  Flecha verde = mejor jugada del bando que movió si la jugada es «buena» o peor (`NEEDS_BEST`); flecha azul = tu mejor
  respuesta tras una jugada del rival. Veredicto: frases cortas propias; en tus errores, `explainWrong` (refutación).
- Variante en violeta (`calc`): anillo en el tablero, miga «Partida › Tu variante · n», ramas como chips bajo su
  jugada en la lista; «Respuesta del rival» (opcional), «Volver a la partida» y papelera (borra la jugada y lo que sigue).
- Guardado: `db.variations` (gameId → ramas con su valoración y la posición del padre, para no colgarlas mal si la
  partida cambia). No se sincroniza (como `games`/`reviews`); sí entra en la copia de seguridad.
- Play, flechas, teclado y momentos clave vuelven a la partida; mover pausa la reproducción.
- Análisis usa el mismo árbol: jugar en medio abre una rama (entre paréntesis en la lista) sin borrar lo posterior.
- No hecho: «celebración» más allá de la insignia animada y el entrenador `celebra` (no se añadió confeti).

Pruebas: `npm test` (357), `npm run lint`, `npm run build` pasan. Vista previa a 375 px (variante De7 «error» con
flecha verde y azul, Cxf7 «mejor», «Respuesta del rival» → Dxe4+, teclado ←, recarga conserva la rama, Play se para
en el momento importante) y a 1280 px (revisión en variante; Análisis con PGN y rama 2.Ac4 Cf6). Sin errores en consola.

## I3 · NEW-002 Prácticas jugables, parte 1: paso `play` y prácticas N1–N2 (2026-12-15)
**Ficheros nuevos**: `src/lib/practice.ts` (+ `practice.test.ts`, 10 tests), `src/features/lessons/steps/PlayStep.tsx`,
`lessons/{PracticeList,PracticeRunner}.tsx`, `lessons/{practices,practiceLook}.ts`, `src/i18n/en/practices.ts`.
**Modificados**: `content/schema.ts` (`PlayStep`), `lib/lesson.ts` (estructura + `assessPlayStart`, tests),
`scripts/validate-content.ts` (motor a profundidad 24 en la posición inicial), `play/BotGame.tsx` (`judge`, `renderEnd`,
`drawOffer`, `botSub`, `before`/`after`, evaluaciones del rival en el resultado; columna derecha más ancha a 1024 px),
`lib/bot.ts` (`FULL_STRENGTH`), `lessons/{StepView,LessonViewer,LessonReview,LessonList}.tsx`, `lib/lessonObjectives.ts`
y `lessonRules.ts` (cuentan `play`), `content/lessons.ts` + `vite.config.ts` (prácticas en el índice), `lib/route.ts`
(`pestana=practicas`, `practica=`), `App.tsx`, 15 lecciones `N1-FIN-*`/`N2-FIN-*` (un paso `play` al final de cada una).

Decisiones:
- Objetivos: `mate`; `win` = mate o rey solo contra tu dama/torre; `promote` = coronar sin que la pieza nueva se pueda
  capturar; `draw` = aguantar `maxMoves` (obligatorio) o llegar a tablas / dejar al rival sin material. Fallo si el
  motor, tras tu jugada, ya no ve el objetivo (< +200 cp; con tablas, ≤ −400), por ahogado/repetición, o al agotar
  `maxMoves`. Las evaluaciones salen gratis de la búsqueda del rival (sin motor extra).
- Rival a fuerza completa: `FULL_STRENGTH` (MultiPV 1, prof. 18, 1,2 s) con `pickBotMove`. Ayudas: solo pista.
- Fallo: el entrenador dice el motivo y la jugada crítica (la primera tras la que el objetivo deja de verse, o la última
  en ahogado/pieza perdida) y `explainWrong` si aplica; «Reintentar desde el fallo» (descuenta las jugadas ya hechas) o
  «Desde el principio». En la lección, tras 2 intentos, «Seguir sin superarla».
- Repaso: al superarla se califica la tarjeta `lesson:<id>#<paso>` (Bien a la primera, Difícil con reintentos/pista);
  el repaso de lecciones ya existente las sirve (y el plan diario las cuenta). Pestaña «Prácticas» en Lecciones (miniatura,
  objetivo, estado superada / toca repasar; insignia con las pendientes) y vista suelta con «Siguiente práctica».
- Contenido: 15 posiciones originales comprobadas con `probe-position` (KQK, KRK, escalera, ahogado, cuadrado, KPK,
  oposición, peón de torre, dos peones, carrera, D contra peón en 7.ª, idea de Réti con otra geometría, dos alfiles).
- Pendiente para I4: prácticas de las lecciones FIN de N3 y pasar NEW-002 a «Implementada».

Pruebas: `npm test` (372), `npm run lint`, `npm run build` y `npm run validate:content` pasan. Vista previa a 1024 px
(N1-FIN-01: Db6 → «¡Ahogado!» con la jugada fallida, reintento y mate; tarjeta FSRS creada) y a 375 px (N1-FIN-06: Rc5 y
Rf5 → «Se escapó la victoria», «Reintentar desde el fallo» vuelve a la posición correcta; N1-FIN-05 dentro de la lección
con negras → superada y «Terminar» activo; pestaña «Prácticas»). Sin errores en consola.

## I4 · NEW-002 (prácticas N3), NEW-003 Remata tu ventaja y NEW-005 Ruta del nivel (2026-12-15)
**Ficheros nuevos**: `src/lib/convert.ts` (+ `convert.test.ts`, 6 tests), `src/lib/levelPath.ts` (+ `levelPath.test.ts`,
8 tests), `src/features/review/{ConvertPage.tsx,convertSpots.ts}`, `src/features/home/{LevelPath.tsx,levelPathData.ts}`,
`src/i18n/en/{convert,levelPath}.ts`. **Modificados**: 10 lecciones `N3-FIN-*` (un paso `play` al final), `lib/practice.ts`
(`winAt`, test), `lessons/steps/PlayStep.tsx` (`winAt`, `onFail`), `lib/srs.ts` (tarjetas `convert`), `lib/plan.ts`
(tarea `convert`, tests), `plan/todayPlan.ts`, `plan/DailyPlan.tsx`, `review/InsightsView.tsx`, `lib/route.ts`
(`?v=convert&id=`), `App.tsx`, `gamification/ProgressPage.tsx`, `i18n/en/index.ts`.

Decisiones:
- Prácticas N3 (originales, comprobadas con `probe-position` y `validate:content`): oposición a distancia (solo Re2
  gana), espera con peón de reserva (no se encontró una triangulación pura validable: búsqueda de fuerza bruta sin
  resultado), pasado alejado como señuelo, ruptura g6, caballo contra peón (tablas en 8), alfil bueno con peón de torre
  (la defensa con el alfil malo da −65…−100 en Stockfish lite y no pasa el umbral de tablas de −60), torre contra peón,
  Lucena, Philidor con negras (tablas en 12) y torre detrás del pasado (Tb1/Tb8).
- NEW-003: `findConversions` toma, por partida terminada y no ganada, la primera posición con el usuario al turno y
  ventaja ≥ +300 cp o mate a favor (evaluación tras la jugada anterior; se saltan las 6 primeras medias jugadas).
  Estado: nueva (sin tarjeta), pendiente (vencida) o rematada. Se juega con el paso `play` (`goal: 'win'`); como desde un
  medio juego dar mate es muy largo, «ganar» también se cumple al llegar a `winAt` = máx(+10, ventaja inicial + 5)
  tras tu jugada (con mate a favor, hay que darlo). Fallo → tarjeta «Otra vez» (vuelve); superada → Bien/Difícil y XP
  de error resuelto (`source: 'mistake'`, `ref: convert:…`, contado aparte en el plan). Entrada: botón «Remata tus
  ventajas (n)» bajo el radar del Informe (habilidad «Aprovechar ventaja»); tarea del plan tras «Tus errores» (1, o 2
  con 20 min). Las posiciones salen de las partidas del dispositivo (las partidas no se sincronizan).
- NEW-005: requisitos por nivel como datos (`LEVEL_PATH`): 80 % de lecciones del nivel, 80 % de sus prácticas de
  finales (se omite si el nivel no tiene), rating de puzzles (800/1200/1600/2000/2200; el provisional no cuenta y se
  muestra «?»), partidas analizadas (3/10/20/30/40) y líneas de repertorio aprendidas (desde N2; como mucho las que
  tenga). Tarjeta con un anillo por requisito (glifo + cifra; ✓ al cumplirlo) en Inicio (columna del nivel) y Progreso;
  cada anillo lleva a Lecciones, Prácticas, Puzzles, Partidas o Aperturas. Al completarlo: celebración una vez por
  nivel con «Prueba de nivel» como examen opcional. No bloquea nada.

Pruebas: `npm test` (389), `npm run lint`, `npm run build` y `npm run validate:content` pasan. Vista previa en el
servidor ya abierto (otra sesión tenía el 5173): 1280 px (Inicio con la ruta, Informe → «Remata tus ventajas», partida
de prueba con mate en 2: fallo con Rxd1 → «Se escapó la victoria», reintento y mate → tarjeta `convert` y XP; Progreso)
y 375 px (resultado superado, lista «¡Todas rematadas!», anillos de la ruta, anillo → Partidas; práctica N3-FIN-10: a8=D
→ «La pieza nueva se pierde», reintento con Tb8 y coronación). Sin errores en consola. Datos de prueba borrados.

## I5 · NEW-004 Visión del tablero + NEW-007 Tácticas a ciegas (2026-12-20)
Archivos: `lib/vision.ts` (+ test: casillas, colores, saltos de caballo por BFS, casillas atacadas en tablero vacío,
medallas, estadística por casilla y pesos de repaso), `lib/blind.ts` (+ test: «Ver lejos», profundidad, rating,
preguntas de Memoria), `features/vision/` (`GridBoard.tsx` tablero de casillas tocables sin chessground con piezas,
fantasmas y marcas; `VisionPage.tsx`; `BlindPage.tsx`; `store.ts`), `lib/db.ts` (versión 7: tabla `visionStats`,
solo en el dispositivo), `lib/xp.ts` (fuentes `vision` y `blind`), `lib/plan.ts` (tarea `vision`, + test),
`plan/DailyPlan.tsx`, `lib/route.ts` (`?v=vision`, `?v=blind`), `App.tsx` (pestaña «Visión» en Puzzles),
`gamification/PuzzleRun.tsx` (4.º modo «A ciegas» desde N3), `gamification/medalLook.ts` (`MEDAL_METAL` compartido),
`index.css` (`.piece-icon`), `i18n/en/vision.ts`.

Decisiones:
- NEW-004: cuatro juegos de 60 s. Encuentra la casilla (tablero sin coordenadas), ¿de qué color es? (dos botones con
  los colores del tablero; fallo −1), ruta del caballo (de 2 a 4 saltos; punto si llegas en el mínimo) y ¿qué ataca?
  (pieza sola; un punto por casilla, fallo −1). Medallas bronce/plata/oro por récord (`MEDAL_AT`); récords en
  `settings` (`vision:best`, se sincronizan). Estadística por casilla (aciertos, fallos, tiempo) en las dos primeras;
  «Tus casillas difíciles» con mapa de calor y repaso de «Encuentra la casilla» ponderado por fallos y lentitud.
  Botón para girar el tablero. XP `vision` (mín. 1 por partida) → cuenta para la tarea «Calentamiento» del plan,
  que sale primera solo en N1 (1 min). No se añadieron logros a `achievements.ts`: las medallas viven en la pantalla.
- NEW-007: «Ver lejos» muestra la posición inicial del puzzle; la jugada del rival y las forzadas van en texto
  (2k−1 medias jugadas) y se juega la k-ésima tuya tocando origen y destino (o escribiéndola). Jugada ilegal en la
  posición imaginada: aviso sin penalizar. k = 1…3: sube con 2 aciertos seguidos, baja con un fallo; solo puzzles
  con solución larga (`fitsDepth`); se busca rating − 150·(k−1) y la dificultad Glicko es rating + 150·(k−1).
  Fantasma opcional: piezas que se van, translúcidas; las que llegan, al 50 % con borde. «Memoria»: posición 5 s
  (o «Ya lo tengo»), luego 3 preguntas (¿dónde está…? con piezas únicas; ¿qué hay en…? con 4 opciones); el número
  de piezas crece con el rating; cuenta como acierto si aciertas las 3. Rating propio Glicko-2 (`blind:progress` en
  `settings`), 6 XP `blind` por acierto. La tarjeta «A ciegas» de Retos solo se ve con nivel ≥ 3.

Pruebas: `npm test` (400), `npm run lint` y `npm run build` pasan. Vista previa a 375 px (los cuatro juegos, fin de
partida con récord, mapa de calor y repaso; Ver lejos con fantasma y respuesta escrita; Memoria) y a 1024 px (Retos
con la tarjeta en N3 y sin ella en N1, A ciegas, ruta del caballo, tarea del plan en Inicio → Visión).

## I6 · MEJ-001, MEJ-002, MEJ-005, MEJ-010 + NEW-006 ¿Cuál no pierde? (2026-12-20)
Archivos: `features/puzzles/PuzzleTrainer.tsx` (modo «Últimos», «Repetir», tema más flojo, temas con enlace),
`lib/learning.ts` (`weakestTheme`, `lessonForTheme`, + test), `lib/lessonSearch.ts` (+ test),
`features/lessons/LessonList.tsx` (buscador), `lib/safeMove.ts` (+ test), `features/review/SafeMoveGame.tsx`,
`scripts/build-safe-moves.ts` (`npm run data:safe-moves`) → `public/data/safe-moves.json` (315 posiciones, 29 KB),
`features/board/Board.tsx` (prop `brushArrows`), `lib/route.ts` (`?v=mistakes&modo=nopierde`, + test), `App.tsx`
(pestañas «Reintentar» / «¿Cuál no pierde?» en Tus errores; `onLesson` a Puzzles), `ui/Icon.tsx` (`search`),
`i18n/en/improve6.ts`.

Decisiones:
- MEJ-001: tercera pestaña «Últimos» en Puzzles con los 50 últimos intentos (✓/✗, rating, tema; el motivo táctico
  antes que la fase). «Repetir» carga el puzzle sin tocar rating, repaso ni XP; al terminar, «Últimos puzzles» vuelve.
- MEJ-002: tarjeta «Entrena tu tema más flojo» (peor acierto con ≥ 6 intentos, `MASTERY`) encima del selector de tema.
- MEJ-005: al terminar un puzzle, cada tema es una píldora con icono de libro que abre la lección de nivel más bajo
  cuyo `puzzleThemes` lo incluye; las fases (apertura, medio juego, final) no enlazan.
- MEJ-010: búsqueda sin tildes por título, id, pilar y temas de puzzles (todas las palabras); resultados de todos los
  niveles, primero los que coinciden en el título.
- NEW-006: tandas de 10; primero tus errores (`db.mistakes`, solo `blunder`/`mistake`: la jugada hecha frente a la
  mejor), luego posiciones de puzzles cerca de tu rating. En el script, `moves[0]` del puzzle (el fallo del rival) es
  la que pierde y la mejor de Stockfish (prof. 14, ≥ −80 cp y ≥ 250 cp mejor que el fallo) la que no. Flechas A
  (azul) y B (amarilla) y dos botones grandes; también vale mover la pieza. Cuenta la racha (récord en `settings`,
  `safe:best`) y da XP `mistake` solo al llegar a 3, 5 y 10 seguidas. «¿Por qué pierde?» juega el fallo, pinta la
  refutación y la explica con `WhyWrong`. No se pide «marcar la pieza en peligro» (la racha ya reduce el azar).

Pruebas: `npm test` (409), `npm run lint` y `npm run build` pasan. Vista previa a 375 px (Últimos, Repetir sin
nuevo intento, enlace a la lección, tema más flojo, buscador, tanda completa con récord y XP) y a 1024 px.

## I7 · MEJ-004, MEJ-006, MEJ-007, MEJ-008, MEJ-009, MEJ-011, MEJ-012 (2026-12-20)
Archivos: `lib/share.ts` (+ test), `ui/ShareMenu.tsx`, `lib/reviewCap.ts` (+ test), `lib/db.ts` (`dueCards` con tope,
contador en `gradeCard`, + test), `lib/daySummary.ts` (+ test), `features/plan/todayPlan.ts` (`summaryLine`),
`ui/hotkeys.ts`, `ui/ShortcutsHelp.tsx`, `ui/movePrefs.ts`, `features/board/Board.tsx` (prop `confirm`),
`lib/coachLines.ts` (+ test), `features/lessons/resume.ts`, `features/home/ContinueLesson.tsx`,
`features/account/sections/StudySection.tsx`, `ui/Icon.tsx` (`share`, `copy`), `i18n/en/improve7.ts`; retoques en
PuzzleTrainer, PuzzleSolver, MistakeTrainer, SafeMoveGame, BotGame, AnalysisPage, GameReviewView, LessonViewer,
LessonList, GuessStep, OpeningTrainer y App.

Decisiones:
- MEJ-004: botón «Compartir» en Análisis (línea hasta la posición + su continuación) y en cada partida (PGN con
  cabeceras y `[FEN]` si no empieza en la inicial). Menú de fichas: Copiar FEN, Copiar PGN y, si existe
  `navigator.share`, Compartir. No se instala `@capacitor/share`: en Android el WebView cae a copiar.
- MEJ-006: ajuste «Repasos máximos al día» (15/30/50/100/∞, por defecto 50) en Cuenta → Entrenamiento, en
  `settings.reviewCap` (se sincroniza). `dueCards` devuelve solo las vencidas que caben hoy, las más antiguas
  primero, contando puzzles, aperturas, errores y lecciones juntos; `gradeCard` suma al contador del día
  (`settings.reviewsDone`) cuando repasa una tarjeta vencida. Lo que sobra sigue vencido y sale después. «Remata tu
  ventaja» queda fuera del tope. Lo respetan el plan, los avisos, Puzzles → Repaso, Tus errores, Repaso de lecciones
  y Aperturas.
- MEJ-007: al terminar el plan, el subtítulo dice «Hoy: +14 de rating, 3 errores corregidos, 1 línea nueva» (solo lo
  que haya, máx. 3) y las cifras van también en la tabla de la celebración.
- MEJ-008: `?` abre la ayuda en cualquier pantalla (y botón en Ajustes, solo con ratón). Puzzles y Tus errores:
  P / S / Enter; Análisis: ←/→, Inicio/Fin, F; Partidas: ←/→, Inicio/Fin; Jugar: P pista, U deshacer; lecciones:
  Enter continuar; ¿Cuál no pierde?: A / B / Enter; confirmar jugada: Enter / Esc. No actúan escribiendo ni con un
  diálogo abierto; Enter no actúa con el foco en un botón.
- MEJ-009: casilla «Confirmar cada jugada» (por dispositivo, `jaque:confirm-move`). Puzzles con rating y partidas
  (Jugar y Juega esta posición): el tablero enseña la jugada hecha con «Cancelar» / «Confirmar». Las jugadas
  escritas no piden confirmación. Visión y A ciegas no usan tablero de jugadas, así que no aplica.
- MEJ-011: 4–6 variantes para acierto, fallo, «sigue» y racha, al azar sin repetir la anterior (Puzzles, puzzle del
  día/Retos, Tus errores, lecciones y racha de ¿Cuál no pierde?).
- MEJ-012: tarjeta «Continuar: paso 4 de 9» con barra en Inicio (la última lección a medias) y el mismo texto en la
  tarjeta «Tu siguiente lección» de Lecciones si ya está empezada.

Pruebas: `npm test` (422), `npm run lint` y `npm run build` pasan. Vista previa en escritorio (Continuar → lección
en el paso 4, ayuda `?`, ajustes, puzzle con confirmar/cancelar, P/S/Enter, frase variada, Compartir y F/Inicio en
Análisis, resumen del plan) y a 375 px (resumen, Compartir en Análisis y en una partida con PGN válido, Jugar con
confirmación y U, Inicio).


## I8 · NEW-009 Huecos del repertorio (2026-12-20)
- `lib/deviations.ts` (+tests): `rivalReplies` recoge las jugadas del rival mientras la partida sigue tu repertorio
  (solo donde tu línea continúa; para en el primer hueco o si te sales tú); `countReplies` lleva el contador por
  posición (una vez por partida); `replyStatus` / `repertoireGaps` / `coverage` lo comparan con el repertorio de
  hoy (añadir o borrar líneas cambia el estado sin recalcular); `REP_LIMITS` por nivel (líneas 20/40/60/90/130 y
  profundidad 10/14/18/24/30 medias jugadas).
- Datos: tabla Dexie `repReplies` (versión 8), solo local (sale de las partidas, que tampoco se sincronizan: no va en
  `syncSpecs`); incluida en la copia de seguridad (`backup.ts`). Se graba al analizar cada partida
  (`analysisQueue.saveReview` → `features/openings/replyStore.ts`) y una vez por dispositivo se cuentan las partidas
  ya analizadas (`jaque:rep-replies-v1`).
- Aperturas: tarjetas «Te juegan y no lo tienes» (miniatura, «N×», jugada) con «Añadir respuesta» → tablero con la
  mejor del motor en flecha (puedes jugar otra), nombre de `openings.json` si describe esa posición (si no, «Contra
  2.c3») y «Añadir a mi repertorio» con el mismo guardado que «Añadir una línea» (`addRepertoireLine`); la línea
  hereda la opción de repertorio de su línea madre. Después, «¡Hueco cubierto!» con «Aprender». Anillo de cobertura
  «8/11» en cada grupo del repertorio. Con el tope de líneas de tu nivel, candado y botones desactivados; los huecos
  más profundos que el tope de tu nivel no salen. «Añadir una línea» manual no tiene tope (no se pidió).

Pruebas: `npm test` (433), `npm run lint` y `npm run build` pasan. Vista previa con partidas sembradas: lista de
huecos, cobertura, añadir respuesta (motor → 2…Cf6 «Variante Alapin», elegir otra y volver a la del motor), Aprender
la línea nueva y tope de nivel, a 375 px y en escritorio.


## I9 · NEW-011 Glosario enlazado + NEW-012 Voz del entrenador (2026-12-20)
- NEW-011: `src/content/glossary.json` con 96 términos originales (definición de una línea, 31 con mini-tablero, id
  de la lección que lo enseña) y su traducción en `src/i18n/en/glossary.ts`. `lib/glossary.ts` (+tests): marcado
  (formas más largas primero, sin partir palabras), búsqueda sin tildes y `glossaryErrors`. `validate:content` valida
  el glosario: ids y formas únicos, lecciones existentes, traducción completa y FEN legal (chess.js).
- Marcado: `features/glossary/Glossary.tsx`. `GlossaryScope` envuelve cada paso de lección (se reinicia al cambiar de
  paso) y `GlossText` marca solo la primera aparición de cada término en la pantalla: en `CoachText` (también en las
  palabras en MAYÚSCULAS), `Feedback`, notas de demo, pistas y éxito de las prácticas. Subrayado de puntos violeta
  (`.gloss-term`); al tocarlo, hoja inferior con mini-tablero, definición, altavoz y «Lo aprendes en» (abre la lección;
  «Estás en esta lección» si es la actual). No se marca en las opciones de los quiz (son botones).
- Lecciones: botón de libro junto al buscador (lista de todo el glosario, que filtra el mismo buscador); al buscar,
  hasta 4 términos encima de las lecciones.
- NEW-012: `ui/speech.ts` (Web Speech API, voz local del idioma de la interfaz, `voiceschanged`) y `ui/SpeakButton.tsx`
  (se oculta sin voz del idioma). Altavoz bajo el entrenador en `CoachText` (lee los bocadillos visibles) y en
  `CoachSays` (lee el bocadillo), y en la hoja del glosario. `lib/speech.ts` (+tests) lee «Cxe5» como «caballo
  captura en e5» y quita emojis. Ajuste «Anunciar las jugadas en voz alta» en Cuenta → Apariencia (solo con voz):
  `Board` dice cada jugada nueva con `spokenMove`.
- Android: la WebView de Android (Chromium) no implementa `speechSynthesis`, así que en el APK el altavoz y el ajuste
  no aparecen (no se ha visto en el dispositivo). Tenerlo exigiría un plugin nativo de TTS
  (p. ej. `@capacitor-community/text-to-speech`); no se ha añadido.

Pruebas: `npm test` (442), `npm run lint`, `npm run build` y `validate:content` pasan (N2-EST-03, sin tocar, falló a profundidad 14 por 10 cp y pasa con `--depth=18`). Vista previa en escritorio
(marcado en «La clavada», hoja, altavoz con voces es-ES de Windows, ajuste y anuncio de la jugada del rival en
Puzzles) y a 375 px (lista y búsqueda del glosario, hoja inferior, «Lo aprendes en» desde Lecciones y desde otra
lección, inglés: «Passed pawn» marcado y altavoz oculto al no haber voz inglesa).

## I10 — NEW-010 Adivina la jugada del maestro (2026-12-20)
- Contenido: `src/content/masters.json` (10 partidas N3–N5, tramos de 11–15 jugadas, 62 momentos clave con ideas
  originales) + inglés en `src/i18n/en/masters.ts`. Lógica pura y comprobaciones: `src/lib/masters.ts` (+ tests).
- Validador: `validate:content` comprueba legalidad, tramo, bando, traducción y, con Stockfish, que cada momento clave
  pierda ≤ `--master-tolerance` (80 cp, profundidad ≥ 18; a 14 no era determinista). `--masters` valida solo esto.
- Pantalla: Lecciones → pestaña «Maestros» (`features/masters/MastersPage.tsx`, ruta `pestana=maestros&maestro=<id>`).
  Puntos: 10 la del maestro; si no, 8/5/2/0 según la pérdida frente al motor; estrellas, récord en `settings`
  (`masters:best`) y XP (fuente `masters`). Al fallar (o acertar) un momento clave, idea del entrenador con glosario.
- Probado en vista previa a 375 px y escritorio. Más partidas (hasta ~30): sesiones de contenido aparte.

## I11 — NEW-013 Retos semanales temáticos (2026-12-20)
- Lógica pura: `src/lib/weekly.ts` (+ tests). Semana de lunes a domingo (clave = día del lunes). Tema elegido de forma
  determinista: el primer tema del catálogo (`WEEKLY_THEMES`, 18 temas con puzzles y lecciones) en tus debilidades de
  Insights; si no, el de peor acierto de `themeMastery().learning`; si no, rotación TAC→CAL→FIN→MED→EST. Nunca repite
  el de la semana anterior. Misiones: lección del tema (la sugerida o cualquiera del tema), 15 puzzles del tema, una
  práctica jugable (tarjeta repasada) o un «Remata tu ventaja» acertado, y una partida contra el entrenador; solo
  cuenta lo hecho desde el lunes.
- Datos: el reto va en ajustes (`weekChallenge`, se sincroniza); el progreso se deriva de lecciones, intentos de
  puzzles, tarjetas, XP y partidas (ya en sync/copia). Medalla: fila `season:<lunes>:<tema>` en `achievements`
  (sincronizada), familia nueva en `achievements.ts` (`seasonAchievement`), metal oro y glifo del tema (`medalLook.ts`).
- Interfaz: `features/plan/WeeklyCard.tsx` dentro de la tarjeta del plan (glifo del tema + 4 anillos que abren cada
  actividad) y la siguiente misión como tarea sugerida (borde discontinuo) al final del plan; no cuenta para
  terminarlo ni para la racha. Al completar: aviso «¡Medalla de temporada!» con vibración (`awardSeason` en
  `gamification/store.ts`) y sección «Temporada» en Logros. Cargador: `features/plan/weekly.ts`.
- Pruebas: `npm test` (463), lint y build pasan. Vista previa a 375 px y escritorio: anillos con progreso parcial,
  las 4 completas (medalla, aviso, Logros) y navegación de la tarea sugerida a Jugar.

## I12 — NEW-014 Rival «humano» (Maia-1) (2026-12-20)
- Viabilidad primero (`COMPETITIVE_RESEARCH.md` §17): Maia-1 GPL-3 (compatible), 1,3 MB por nivel, formato lc0.
  Maia-3 en navegador pesa 45,7 MB + 11,8 MB de onnxruntime-web: descartada. Sin cambio de alcance → fase 2.
- Inferencia propia sin dependencias en `src/lib/maia/`: `weights.ts` (lector de protobuf de lc0, LINEAR16, BN
  plegada, gunzip con `DecompressionStream`), `policy.ts` (1858 jugadas y mapa de política convolucional, idéntico a
  `policy_index.py` de lczero-training), `net.ts` (112 planos con historia de 8 posiciones, torre SE, política y WDL;
  `moveProbs`, `pickMaiaMove`: la favorita o, a veces, otra ≥ 40 % de ella). Tests con la red real (`net.test.ts`).
- Modelos en `public/maia/maia-{1100,1300,1500,1700,1900}.bin` (6,4 MB, nivel 1–5 → `maiaRating`). Se descargan al
  jugar (`features/play/maiaModel.ts`), caché `jaque-maia` del service worker (sin guardar respuestas HTML) y en
  «Descargar todo» (`account/offline.ts`). En la APK van dentro del paquete (+6,4 MB).
- Jugar: selector «Estilo» Entrenador/Humano; `BotGame` recibe `maia` y elige con Maia (`chooseBotMove`); el motor
  sigue dando la evaluación (tablas, análisis). Si el modelo falta o falla, aviso y rival «entrenador». Créditos en
  «Acerca de». Textos en `i18n/en/improve12.ts`.
- Pruebas: `npm test`, lint y build pasan. Vista previa a 375 px y escritorio: selector, partida contra «Humano · 1100»
  (1.e4 e5) y «Humano · 1700» con negras (abre 1.e4), y caída al entrenador con el modelo ausente. ≈50 ms por jugada
  en el navegador de escritorio; sin medir en un móvil real.

## I13 — NEW-015 Estadísticas de apertura precalculadas (2026-12-20)
- Fuente: la API del explorador de Lichess responde **401** sin sesión (el script la prueba con una petición y no
  usa tokens) → base abierta de partidas de Lichess (CC0): primeros 1200 MB de 2026-11 en `.cache/`, 3,85 M partidas
  leídas en ~1 min con `zlib.createZstdDecompress`. Detalle, franjas y límites en `docs/explorer-data.md`.
- `scripts/build-explorer.ts` (`npm run data:explorer`) + `scripts/lib/explorer.ts` (tests): árbol por nivel con las
  posiciones de los 30 repertorios y un paso más (datos de los huecos); blitz/rápidas/clásicas por media de rating
  (N1 600–1300 … N5 1900–2600); hasta 6 jugadas por posición (≥ 1 %, siempre la del repertorio); ≥ 20 partidas.
  Salida `public/data/explorer/n1…n5.json`: 92–270 KB (22–58 KB con gzip), 670–2 130 posiciones cada uno.
  Cobertura de las jugadas de repertorio: N1 98 %, N2–N3 ≈ 78 %, N4–N5 ≈ 74 % (las líneas profundas tienen pocas
  partidas en la muestra; se puede ampliar con `--mb`).
- Cliente: `lib/explorer.ts` (`moveStat`, `topMoves`, `wdl`; tests), `features/openings/explorerData.ts` (carga por
  nivel; nivel del repertorio de la línea o el tuyo), `HumanStats.tsx` (`WdlBar`, `HumanStat`).
- Interfaz: entrenador de líneas → barra de la última jugada vista por tu color + corona «Favorita» o la más jugada;
  «Te juegan y no lo tienes» → barra de cómo te va contra esa respuesta + corona con la contestación más jugada;
  «Añadir respuesta» → las 3 contestaciones humanas con barra (se tocan para elegirlas). Crédito en Acerca de.
- Sin conexión: caché `jaque-data` (StaleWhileRevalidate) y «Descargar todo» (`account/offline.ts`). Textos en
  `i18n/en/improve13.ts`.
- Pruebas: `npm test` (485), lint y build pasan. Vista previa a 375 px y escritorio con repertorio y huecos sembrados:
  barras y coronas en la lista de huecos, elegir 2.Ac4 / 2.d4 desde las barras humanas y barra en el entrenador
  (2…Cc6 «Favorita», 3…Ac5 con 3…Cf6 como la más jugada). Sin errores nuevos en consola.
