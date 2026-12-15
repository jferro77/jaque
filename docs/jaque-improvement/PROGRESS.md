# Progreso

## 2026-12-14 · Fase 0 — reconocimiento y planificación ✅
- Revisados Git (main limpio salvo `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png`, del usuario, sin tocar),
  estructura, tecnologías, `docs/STATUS.md` y la auditoría del 14-12.
- Comprobado que la descripción del producto coincide con el código: 242 lecciones (5 niveles × 6 pilares + 29 de
  aperturas), 30 repertorios, 13 ficheros de puzzles, importación Lichess/Chess.com, plan, gamificación, sync.
- Línea base de calidad medida (ver `TEST_RESULTS.md`).
- Creados los 8 documentos de seguimiento; 18 incidencias abiertas o por verificar (`ISSUES.md`).
- Sin cambios de código.

## 2026-12-14 · Fase 1 — estabilidad y funcionalidad ✅
- **JQ-018 (sync)**: revisado cada `Spec` de `lib/syncSpecs.ts` con dos dispositivos que cambian lo mismo sin conexión:
  - `profile` (rating de puzzles): ya cubierto; si los dos lados juegan, `sync.ts` rehace el rating con todos los
    intentos. Queda un caso raro sin cubrir: sembrar el rating (prueba de nivel) en uno mientras el otro juega.
  - `cards` (FSRS): **pérdida real** → `mergeCard`: se queda la tarjeta entera que vence antes (el estado de FSRS no se
    combina por campos y sin historial no se rehace). Un fallo ya no lo borra un «bien» posterior del otro.
  - `settings`: casi todo son preferencias (gana la última, correcto). **`dayPlan` perdía el plan en curso** (cada
    dispositivo genera el suyo al abrirse antes de sincronizar) → `mergeSetting`: mismo día, nivel y minutos → el
    primero; días distintos → el más reciente; si cambian nivel/minutos (ajustes) → regla general.
  - `achievements`: la fecha pasaba a la más tardía → `mergeAchievement` (la primera).
  - `lessons`: ya tenía `mergeLesson` (M-15). `puzzleAttempts`, `xp`, `runs`: solo añadir con id único (la racha,
    los congeladores y el XP se derivan de `xp`), sin conflictos. `repertoire`, `links`, `mistakes`: gana el último,
    sin pérdida de progreso.
  - Arreglo de fondo: `merge` solo se aplica si el remoto **también** cambió desde la base (una fila repetida por el
    margen del cursor es la base y no debe fusionarse). Las copias (`backup.ts`) no fusionan tarjetas
    (`mergeOnImport: false`): sin base, una copia antigua «vencería antes» y desharía repasos.
- **JQ-012**: el motivo de la pausa por batería se guarda (`jaque:analyzeAllBattery`) y se muestra al abrir; si al
  abrir ya está cargando, se reanuda (antes solo lo hacía el evento `chargingchange`, que no llega con la app cerrada).
- **Recorrido** con la vista previa y perfil limpio: las 17 vistas (22 URL con parámetros), atrás/adelante tras
  navegar con el menú (Inicio → Puzzles → Lecciones → lección y vuelta), sin errores de consola. Hallazgo: JQ-019
  (título de pestaña), corregido.
- No hecho: PWA sin conexión y aviso de versión (subfase 1c) sin probar; login real y dos dispositivos reales (JQ-014).

## 2026-12-14 · Fase 2 — motor y puzzles ✅ (2a–2c)
- **2a**: `src/lib/chessRules.test.ts` (33 tests): enroque (derechos, en jaque, a través de jaque), al paso (solo
  justo después), coronación a las 4 piezas e input español/inglés, jaque, mate, ahogado, triple repetición,
  50 jugadas, material insuficiente, FEN/PGN (con FEN inicial, comentarios, variantes), SAN↔UCI y SAN español↔inglés.
  Nuevo `gameStatus(fen, historial)` + `drawText` en `lib/chess.ts`; lo usan `describeBoard` y `PlayVsEngine` (JQ-020).
- **2b**: `npm run check:puzzles` (`scripts/check-puzzles.ts` + `scripts/lib/checkPuzzles.ts`, 5 tests): forma,
  FEN, legalidad, mate/mateInN, franja/fichero, ids y posiciones repetidas, temas sin traducir, índice. 0 errores
  nuestros en 66 985; datos de Lichess: 67 posiciones repetidas, 20 ratings < 400 (JQ-005). `dedupeByPosition` en
  `fetch-puzzles.ts` para la próxima regeneración.
- **2c**: selector de temas con «Más comunes» (JQ-008); repaso FSRS que no se queda vacío por una tarjeta huérfana
  (JQ-021). Puzzle del día y retos ya tenían tests (`gamification.test.ts`); sin cambios de lógica. `t(t('Cargando…'))`
  corregido en 6 pantallas.
- No hecho: regenerar los datos de puzzles (decisión, ver JQ-005); probar el repaso con una tarjeta huérfana en la app.

## Fase 6a — Sistema de diseño y entrenador ✅ (2026-12-14)
- Propuestas renderizadas: 3 entrenadores × 3 expresiones y 3 paletas. Elección: paleta **Nocturno**; entrenador:
  «haz varios para que se pueda elegir» y luego «más profesionales» → retratos rehechos con más detalle.
- Tokens Nocturno en `src/index.css` (grises violáceos, lima, magenta, colores de pilar, radios), Space Grotesk +
  Inter (Nunito desinstalada; créditos actualizados), `theme-color` oscuro `#14121f`.
- `Coach` (3 personajes, 7 expresiones) + selector en Apariencia + `coachPrefs.test.ts`; `Mascot` retirada de Inicio y
  lecciones. 321 tests, lint 0, build ✅. Visto en el navegador (móvil, oscuro): Inicio y Ajustes.
- No hecho: logo/icono (sigue el caballo de `src/ui/logo.png`; el usuario tiene `docs/iconos/final.png` sin
  seguimiento — preguntarle); revisar el modo claro con la lima oscura; tableros con la paleta nueva.

## Fase 3a — Contenido: N3 con práctica de tablero, repertorio N1 corto y notas por jugada ✅ (2026-12-14)
- **JQ-003**: campo `notes` en los repertorios (clave = jugadas SAN desde el inicio hasta la del alumno; ≤ 160
  caracteres) validado en `checkRepertoire` (prefijo de alguna línea, jugada del alumno, no vacía, espacios) +
  `moveNote` + 2 tests. El entrenador de aperturas usa la nota del autor en lugar de la idea automática (aprender:
  «Juega X: …» con `<Coach mood="pista">`; repaso: tras acertar, `acierto`); la nota de la línea pasa a `<Coach>`
  (sin 💡). Notas escritas para los 5 repertorios N1 (55 jugadas clave).
- **JQ-004**: repertorio de Iniciación de 64 a 22 líneas (4–5 por opción, ≤ 12 medias jugadas); fuera …Ca5 largo,
  Evans, Ponziani, Vienesa, etc.; dentro el mate del pastor (2.Dh5). Quien ya eligió el repertorio N1 conserva sus
  líneas antiguas (están en su IndexedDB); las nuevas llegan al volver a elegirlo.
- **JQ-001 (N3)**: 18 ejercicios `guess` nuevos en las 17 lecciones N3 que no tenían ninguno (ANA ×4, APE ×4,
  EST ×8, MED-03); cada posición se diseñó con `scripts/probe-position.ts` (nuevo: MultiPV de Stockfish para una FEN
  o `moves:…`) y pasa `validate:content --level=3` (52/52; 3 avisos antiguos en FIN-04, MED-04, MED-06). Los
  estratégicos van con `exact` (el enunciado pide una jugada concreta). N3-APE-01: el demo ya no dice «tu
  repertorio» (la línea Evans salió del N1).
- Visto en la vista previa: elegir repertorio N1 → 13 líneas; modo aprender con la nota del entrenador; sin errores de
  consola. No visto: el modo repaso con nota (mismo componente).

## Fase 3b — Contenido: N4 con práctica de tablero y notas N2 ✅ (2026-12-14)
- **JQ-001 (N4)**: un `guess` nuevo al final de cada una de las 22 lecciones N4 sin práctica de tablero (ANA-01…05,
  APE-01…06, EST-01…05/09, FIN-01/06/07, MED-05/07), diseñados con `probe-position` (MultiPV, prof. 18–22) y
  validados con Stockfish. Ajustes tras validar: ANA-01 pasa a la posición anterior (4.Cxd4 contra 3…Cd4, porque tras
  …Dg5 enrocar perdía 106 cp); ANA-02 pide Td1+ (Tc4 perdía 68 cp); ANA-03 acepta d3, Cc3 y d4.
  Ejercicios con varias jugadas buenas: `exact` con enunciado que pide la idea, o `alsoAccept` (ANA-04 Vancura: …Rh7,
  …Tb6, …Te6, …Tf4+; FIN-06: …Tf1+ y …Th6+).
- **JQ-003 (N2)**: 8 notas por jugada clave en cada uno de los 5 repertorios N2 (insertadas como texto; ficheros CRLF).

## Fase 3c — Contenido: N5, N2 y N1 con práctica de tablero y notas N3 ✅ (2026-12-14)
- **JQ-001 resuelta**: un `guess` nuevo al final de las 32 lecciones que no tenían (N5 20, N2 9, N1 3), diseñados con
  `probe-position` (MultiPV 5–6, prof. 16–18) y validados con Stockfish. Ya no queda ninguna lección sin ejercicio de
  tablero (0 / 242). Varias posiciones salen de la propia lección (continuación de una demo o del quiz) con una
  pregunta distinta de la del quiz. Con varias jugadas buenas: `alsoAccept` (Dilworth …Cxf2/…Axf2+, Benoni …Cb4/…Cc7,
  a4/f3, India de Rey …Cg6/…Ah6/…Rh8, torre contra alfil …Ad5/…Ac4/…Ab3).
- Ajustes tras validar: N5-FIN-03 deja fuera …Aa2 (pierde 465 cp); N1-CAL-01 (no era de esta fase) quita g3 de
  `alsoAccept` (a 61 cp de De2 con prof. 18-20).
- **JQ-003 (N3)**: notas por jugada en los 6 repertorios N3 (9–11 cada uno); QGD y Dos Caballos N3 reutilizan las 8
  notas de N2 (mismas líneas) y añaden 2–3 propias.

## Fase 3d — Contenido: distractores de quiz (N5, N1, N2) y notas N4–N5 ✅ (2026-12-15)
- **JQ-002**: 134 opciones reescritas con script (texto exacto en el JSON, sin reformatear) en 126 quiz de N5 (60), N1 (27)
  y N2 (39). Casi siempre se alarga un distractor con un detalle plausible (sin volverlo correcto); en 9 se acorta
  además la correcta. `answer` y `why` sin cambios (los `why` siguen valiendo). Correcta = la más larga:
  N5 53 % → 0 %, N1 46 % → 2 %, N2 48 % → 1 %; total 190 → 64 (40 % → 14 %). Quedan N3 (29) y N4 (33).
- **JQ-003 cerrada**: notas en los 14 repertorios N4–N5 (10–25 cada uno, 194 en total). 140 nuevas; el resto se
  copian automáticamente de otros repertorios con la misma secuencia y el mismo color (Caro-Kann N3 → N4, Española N4 →
  N5, Dos Caballos N1–N3 → Berlinesa, Benoni/Benko N4 → Catalana…).
- Script de inserción (en el scratchpad, no versionado): notas = objeto JS por repertorio; inserta `"notes"` antes del
  `}` final respetando CRLF/LF y comprueba prefijo de línea, color y ≤ 160 caracteres.

## Fase 3e — Contenido: distractores de quiz N3–N4 y regla A-01 ✅ (2026-12-15)
- **JQ-002 cerrada**: 62 opciones reescritas con script (mismo método que 3d: literal JSON exacto, sin reformatear) en
  62 quiz de N3 (29) y N4 (33). En todos se alarga un distractor con un detalle plausible que sigue siendo falso;
  `answer` y `why` sin cambios (revisados: siguen cuadrando; en N4-EST-09 se alargó la opción 2 y no la 1 para no
  romper su `why`). Correcta = la más larga: N3 27 % → 0 %, N4 30 % → 0 %; total 64 → 2 de 473 (0,4 %).
- **A-01 endurecida** (`lib/lessonRules.ts`): `QUIZ_LENGTH_RATIO` 1,3 → 1 (la correcta no puede ser estrictamente la
  más larga) y exención `QUIZ_SHORT_OPTION = 12` (todas las opciones de una palabra). Con la regla nueva: 0 avisos A-01
  en las 242 lecciones. Tests de la regla actualizados (+1).
- Fase 4 no empezada (es de una sesión entera).

## Fase 4 — Análisis de partidas y Stockfish ✅ (2026-12-15)
- **JQ-009**: clase `forced` «Inevitable» (gris, signo —) cuando el motor da mate en contra antes de la jugada; antes
  todas salían «Mejor» (pérdida 0 con probabilidad 0). No cuenta para la precisión; fila de la tabla oculta si no hay
  ninguna. Revisiones guardadas sin rehacer (no se sube `REVIEW_VERSION`). Test con mate en contra.
- **JQ-006**: los consejos de «Estudia a un rival» pasan a `scoutTips` (`lib/scout.ts`) y solo se dan con ≥ 8 partidas
  con ese color (`MIN_TREND_GAMES`). Tests con 7 y 8 partidas.
- **JQ-011**: el motor compartido (`getEngine`) se cierra solo tras 60 s sin uso ni búsqueda y se rearranca al pedirlo.
  Tests con un Worker falso y relojes simulados.
- **JQ-010**: aviso nativo «Solo avanza con la app abierta y la pantalla encendida» en el diálogo de «Analizar todas» y
  mientras corre. Sin servicio en primer plano.
- **Chess.com**: importación probada contra la API real (`npm run check:chesscom`, test en vivo que `npm test` salta):
  erik 5 partidas diarias, hikaru 357 (blitz/bullet/rápidas) en 2,6 s, 0 incompletas; CORS `*` con cabecera Origin.
  Usuario inexistente: el 404 de `chesscomGames` daba «No se pudieron leer… (404)» → ahora «Ese usuario no existe en
  Chess.com.». Sin red: `friendlyError` ya lo traduce a error de red (no probado aparte).

## 2026-12-15 · Fase 5 — onboarding, plan y gamificación ✅
- **Recorrido** con perfil limpio en la vista previa: introducción → nivel (Iniciación) → conectar → objetivo →
  Inicio con plan (lección + 5 puzzles + analizar). Sin errores; fricciones nuevas JQ-031 (mucho texto en el
  onboarding) y JQ-032. No recorridos: prueba de nivel, primera lección/puzzle hasta el final.
- **JQ-007**: `failXp(base, ms)` en `lib/xp.ts`: un fallo en < 3 s da 0 XP (y sin XP no mantiene la racha). Puzzles
  (puntuados y repaso) y errores propios.
- **JQ-016**: `carryOverPlan` en `lib/plan.ts`: al rehacer el plan de hoy (nivel, minutos o ajustes), si estaba
  terminado se queda; si no, conserva lo empezado y completa con tareas nuevas hasta los minutos.
- **JQ-030** (petición del usuario): con cuenta de Lichess/Chess.com enlazada ya no sale la invitación; estado ✓
  «Conectado como X» en Inicio y Partidas, el otro sitio plegado en Cuenta/onboarding, y el plan y «Tu nivel» sin
  «conecta». Visto en la vista previa con una cuenta simulada en IndexedDB (sin conexión real). Título de la
  celebración de conectar ahora traducible.

## 2026-12-15 · Fase 6b — identidad visual de Inicio, Plan y Lecciones ✅
- **Pilares sin emojis**: glifos SVG propios en `ui/Icon.tsx` (`swords`, `branches`, `crown`, `rook`, `bolt`; ANA y
  APE usan `analysis` y `lessons`) y color `--color-<pilar>` de Nocturno (nuevo `--color-openings`, verde). `PILLAR_LOOK`
  (`lessons/look.ts`) pasa a `{ icon, color, bg }` + `pillarSoft()` (fondo `color-mix`, vale en claro y oscuro);
  `PillarTile` lo usa (lo heredan la portada de lección, el curso del plan y Progreso).
- **Inicio**: saludo del entrenador sin emojis, bocadillo con borde lima; tarjeta «Hoy» con anillo y botón «Puzzle del
  día» en lima. **Plan**: cada tarea con glifo y color por tipo (lección = su pilar), barra segmentada de tareas,
  minutos en píldora, «Ajustar plan» como icono en móvil, foco con `Coach` (pista) y plan terminado con `Coach`
  (celebra) + trofeo en lugar de 🏆; menos texto (sin «nivel X (origen)» ni la explicación del curso).
- **Lecciones**: anillo de avance del nivel, niveles como 5 botones numerados en móvil, filtros con glifo de pilar,
  héroe «Tu siguiente lección» sobre `brand-field` con brillo y glifo del pilar + `Coach`, mini barra por pilar,
  número en el color del pilar y siguiente resaltada; aviso con `Coach` al completar un nivel.
- **JQ-030**: estado conectado como píldora verde «✓ usuario · sitio» + «Sincroniza solo». **JQ-032**: «Tu nivel» con
  cuenta y 0 partidas dice «Tus próximas partidas también cuentan».
- Visto en la vista previa (móvil 375 px oscuro y escritorio claro), perfil limpio con cuenta simulada y con 2
  lecciones hechas (simuladas en IndexedDB y borradas después). 336 tests, lint 0, build ✅.

## 2026-12-15 · Fase 6c — Puzzles, Aperturas y Partidas con «Nocturno» ✅
- **Kit común** `src/ui/kit.tsx`: `IconTabs` (pestañas con glifo, la activa rellena del color del pilar), `CoachSays`
  (entrenador + bocadillo con tono ok/error/lima), `HeroCard` (noche índigo con brillo y glifo del pilar, cifras en
  lima) y `GlyphTile`. Iconos nuevos: `bulb`, `eye`, `heart`. Textos nuevos en `i18n/en/look.ts`.
- **Tablero «Nocturno»** por defecto (lavanda `#ebe7f6` / violeta `#9284cb`; en oscuro `#dcd6ee`/`#7666b6`): última
  jugada y selección en lima, jaque en magenta, puntos de destino en índigo. «Pizarra» queda como opción en Ajustes
  (quien la tenía guardada la conserva).
- **Puzzles** (color `tactics`): modos como pestañas (Entrenar · Del día · Retos); el estado lo cuenta el entrenador
  (piensa/pista/acierto/corrige) con los temas como píldoras; rating en tarjeta héroe con el ± animado; Pista/Ver
  solución/Siguiente/Analizar con icono; vacío y carga con `Coach`. **Del día**: héroe con fecha, franja y +XP;
  resultado con `Coach` (celebra/anima). **Retos**: tarjetas con glifo por modo y récord con trofeo; en juego, héroe
  con marcador, reloj y vidas como corazones; historial en bolitas ✓/✕; fin con `Coach`. Fuera ✓ ❤ 🏆 ↷ ✗.
- **Aperturas** (color `openings`): cabecera con glifo, héroe con cifras en lima y botón lima, «Nueva» en verde, Quitar
  como icono; en la sesión, barra de avance de la línea, todas las indicaciones con el entrenador, error y «¡Línea
  completada!» con `CoachSays`; 📖 sustituido por una fila con glifo de lección.
- **Partidas** (color `analysis`): cabecera con glifo y sin subtítulo, pestañas con `IconTabs`, ⚙ → `sliders`,
  ★ → icono estrella; `GameRow` con iconos ✓/✕; resumen de partida con `Coach`; `WhyWrong` sin 💡; Análisis con glifo.
- Visto en la vista previa: Puzzles (fallo con «¿Por qué no?»), Del día, Retos (menú y partida), Aperturas (vacía, con
  una línea, aprender y completar) en móvil 375 px oscuro; Partidas y Puzzles en escritorio claro. Sin errores de consola.
  336 tests, lint 0, build ✅.

## 2026-12-15 · Fase 6d — Progreso, Logros, Cuenta/Ajustes, Onboarding ✅
- **Medallas** (`gamification/medals.tsx`, `medalLook.ts`): glifo y color por familia en vez del emoji de los datos
  (racha llama, XP estrella, puzzles, lecciones…; congelador copo). Se usan en Logros, Progreso y los avisos de logro.
- **Progreso**: héroe de racha arriba del todo (cifra en lima) + `CoachSays` (celebra/anima/explica); 🏅🏆 → `GlyphTile`
  trofeo; últimas medallas reales; títulos de Experiencia, Récords y Recordatorios con glifo. `LearningProgress`
  (ahora debajo): 🧩🎯🗺️ → glifos; mapa de lecciones relleno con el color de cada pilar y ✓ como icono.
- **Logros**: cabecera en `HeroCard` (cifra en lima, barra lima), cada familia con su glifo.
- **Onboarding (JQ-031)**: bienvenida con píldoras de glifo (Lecciones, Puzzles, Plan diario) en vez del párrafo;
  cada paso con el entrenador y una línea; niveles en losetas 2×3 con glifo y color (`plan/levelLook.ts`) y etiqueta
  corta; objetivo diario en losetas con 1–4 llamas, XP y minutos.
- **Prueba de nivel**: intro con `CoachSays`; resultado en `HeroCard` (glifo y color del nivel), comentario del
  entrenador, fuerte/a mejorar con iconos (fuera 💪🎯); acierto/fallo con `CoachSays`.
- **Repertorio**: el `<select>` de nivel → `IconTabs` con el glifo de cada nivel; color de cada hueco con `KingChip`;
  guardado con `CoachSays`.
- **Puzzles (JQ-008)**: `puzzles/ThemePicker.tsx`: losetas con glifo por grupo (Mezcla + grupos de `themeMenu`); el
  grupo se despliega en píldoras de tema. Fuera el `<select>`.
- **Cuenta/Ajustes**: cabecera con glifo y `SectionHead` (nuevo en el kit) en cada sección.
- Visto en la vista previa (móvil 375 px): Progreso (claro y oscuro), Logros, onboarding completo, selector de temas
  (elegir y volver a Mezcla), Cuenta (oscuro). Sin errores de consola. 336 tests, lint 0, build ✅.

## Fase 7 — Seguridad, rendimiento y accesibilidad (2026-12-15)
- **CSP/cabeceras**: `public/_headers` y `vercel.json` iguales y completos (script-src propio + wasm, connect-src solo
  Supabase/Lichess/Chess.com, frame-ancestors none, HSTS…). Los únicos orígenes del código coinciden. Sin cambios.
- **Supabase (JQ-034)**: RLS revisada en `profiles`, `sync_records`, `push_subscriptions`, `sync_usage`,
  `client_errors` (todas con `(select auth.uid())`, escritura limitada, `delete_account` y `reminders_due` con grants
  justos). Nueva `0007_harden_functions.sql`: quita EXECUTE a las funciones de trigger. `send-reminders`: secreto
  comparado en tiempo constante. **No aplicado en el proyecto real** (`docs/supabase.md` § 9).
- **npm audit (JQ-035)**: producción 0; desarrollo 9 sin arreglo compatible (documentado).
- **Privacidad (JQ-015)**: versión inglesa en `content/privacy-en.ts`; `PrivacyPage` elige por idioma; test de misma
  estructura. Revisado qué se envía: solo Supabase (cuenta/sync/push/errores), Lichess y Chess.com (descarga).
- **Contraste (JQ-033)**: `scripts/a11y-audit.js` en 13 pantallas × claro/oscuro (móvil 390 px): 54 fallos → 0.
  `pillarInk()`, `heroGlow()`; texto oscuro fijo en el héroe de Aperturas; `gray-300` en 2 sitios; 12 px en Progreso.
  Medallas bloqueadas (glifo `gray-400` sobre `gray-900`) ≈ 6:1 en los dos temas: bien. Onboarding por cálculo.
- **Memoria del motor (JQ-011)**: no medible desde aquí (`performance.memory` no cuenta los Workers y
  `measureUserAgentSpecificMemory` exige aislamiento entre orígenes). Procedimiento en `NEXT_SESSION.md`.


## Fase 8 — Integración y auditoría final (2026-12-15)
- e2e otra vez (no se corría desde la 6): 2 fallos. **Regresión**: Análisis se salía 2 px a 375 px →
  `grid-cols-[minmax(0,1fr)]` en móvil (`engine/AnalysisPage.tsx`). **Prueba desfasada**: «Entrenar» es una pestaña
  desde la 6c → el e2e acepta botón o pestaña (`e2e/views.spec.ts`). Ahora 32/32.
- Onboarding auditado con perfil nuevo (Playwright, contexto limpio; no toca el perfil del usuario): 1 fallo de
  contraste («~10 min» del objetivo elegido, oscuro) → `gray-300` si está elegido. Ahora 0 en los 4 pasos × 2 temas ×
  2 anchos.
- Recorrido en la vista previa: repertorio con 5 pestañas de nivel a 375 px (caben en 2 filas), Inicio, Progreso,
  Logros, Puzzles, Cuenta y Análisis en escritorio. Sin más incidencias.

## 2026-12-15 · Cierre tras la fase 8
- Logo/icono nuevo (sustituye al caballo), migración 0007 aplicada y `send-reminders` redesplegada, web publicada
  en Cloudflare y APK instalado en el móvil del usuario. Pendiente del usuario: pruebas reales (login, dos dispositivos,
  la app en el móvil).
