# Estado del proyecto

## Fase 0 — Andamiaje ✅ (2026-12-10)
Hecho:
- Node.js LTS (v26) instalado con winget.
- Vite 8 + React 19 + TypeScript + Tailwind 4 + vite-plugin-pwa (manifest en español, `autoUpdate`).
- Lint con oxlint (lo trae la plantilla de Vite; sustituye a ESLint).
- Vitest configurado dentro de `vite.config.ts`; test de ejemplo en `src/lib/levels.test.ts`.
- `src/lib/levels.ts`: los 5 niveles por rating de `PLAN.md`.
- `npm test`, `npm run lint` y `npm run build` pasan.

Decisiones:
- Nombre provisional del paquete/app: `jaque` / "Jaque".
- Icono PWA provisional: `public/favicon.svg` (sustituir en Fase 7 por iconos PNG 192/512).

## Fase 1 — Investigación y datos ✅ (2026-12-10)
Hecho:
- `docs/curriculum.md`: temario 5 niveles × 6 pilares (~190 lecciones con id estable `N<nivel>-<PILAR>-<nn>`,
  objetivos, conceptos, ejemplos y etiquetas de puzzles de Lichess), repertorios por nivel (2–3 opciones para
  blancas / vs 1.e4 / vs 1.d4) y lista de lagunas a verificar. Hecho con deep-research (notas fuera del repo).
- Comprobado: los 5 FEN del temario son válidos; todas las etiquetas de puzzles existen en el dataset; las
  líneas principales de los repertorios son SAN legal y sus nombres existen en `openings.json`.
- `scripts/fetch-puzzles.ts` (`npm run data:puzzles`): descarga la base de Lichess a `.cache/` (gitignored),
  filtra calidad (RD ≤ 90, popularidad ≥ 80, ≥ 300 partidas) y muestrea estratificado y determinista
  (130 por tema×franja + 1500 mezcla por franja) → `public/data/puzzles/` (66 985 puzzles, 13 franjas de
  200 puntos 400–2800, ~9,6 MB, `index.json` con recuentos por tema).
- `scripts/fetch-openings.ts` (`npm run data:openings`): `lichess-org/chess-openings` → `public/data/openings.json`
  (3 865 aperturas: eco, nombre, pgn, UCI, EPD).
- Lógica pura en `scripts/lib/` con tests (`scripts/lib/data.test.ts`); scripts incluidos en `tsconfig.node.json`.
- Paquetes añadidos: `stockfish` 19.0.1 (WASM) y `chess.js` 1.4.0.

Decisiones:
- Formato puzzle: tupla `[id, fen, movesUci, rating, themes]`; el FEN es ANTES de la jugada del rival
  (moves[0]); la solución empieza en moves[1]. Un fichero por franja de rating; filtrar por tema en cliente.
- Los JSON de `public/data/` no entran en el precache del PWA (cachear en runtime en Fase 2).
- Stockfish: para el navegador usar `stockfish-19-lite-single.js/.wasm` (no requiere COOP/COEP);
  la versión multihilo exige cabeceras de aislamiento.
- Aperturas: identificar por el prefijo PGN/UCI más largo, no por nombre (hay nombres repetidos).
- Las trampas (Légal, elefante, pastor) no están en el dataset: lecciones propias enlazadas a la apertura madre.

Pendiente (para Fase 5): revisar la sección "Lagunas" de `docs/curriculum.md`; todas las partidas y
ejemplos marcados "(validar)" deben pasar el validador.

## Fase 2 — Núcleo de ajedrez ✅ (2026-12-10)
Hecho:
- Paquetes: `chessground` 9.2 (tablero, GPL como el proyecto), `dexie` 4, `ts-fsrs` 6; dev: `fake-indexeddb`.
- Lógica pura con tests en `src/lib/`: `chess.ts` (destinos legales, UCI↔SAN), `glicko.ts` (Glicko-2 usuario vs puzzle),
  `puzzles.ts` (parseo, franja, selección por tema/rating, verificación de jugada; acepta mates alternativos),
  `srs.ts` (FSRS), `openings.ts` (búsqueda, identificar por prefijo, pasos de línea, SAN en español),
  `uci.ts` (salida de Stockfish), `lesson.ts` (validador de lecciones), `db.ts` (Dexie: perfil, intentos,
  tarjetas FSRS, repertorio, progreso de lecciones). 39 tests.
- UI (`src/features/`): `board/Board.tsx` (chessground + chess.js, elección de coronación), `engine/` (Stockfish
  en Web Worker, `EvalPanel`, página Análisis), `puzzles/PuzzleTrainer.tsx` (Entrenar por tema + Repaso FSRS de
  fallados, pista, ver solución, análisis), `openings/OpeningTrainer.tsx` (añadir líneas de `openings.json`,
  modos Aprender/Repasar tipo MoveTrainer), `lessons/LessonViewer.tsx`. Navegación por pestañas en `App.tsx`.
- Esquema de lecciones: `src/content/schema.ts` (pasos `explain`, `demo`, `guess`, `quiz`); cargador
  `src/content/lessons.ts`; lección de ejemplo original `src/content/lessons/N1-TAC-02.json`.
- `npm run validate:content` (`scripts/validate-content.ts`): estructura + legalidad + Stockfish (profundidad 14;
  cada jugada del alumno en `guess` debe perder ≤ 60 cp frente a la mejor).
- PWA: motor en el precache (offline); `public/data/**/*.json` con runtime cache StaleWhileRevalidate (`jaque-data`).
- Probado en `npm run dev`: puzzle (jugada correcta, respuesta del rival, ver solución, rating, repaso), análisis,
  aprender y repasar la Giuoco Piano, y la lección de ejemplo completa.

Decisiones:
- Stockfish se copia de `node_modules` a `public/engine/` con `scripts/copy-engine.ts` (hooks `predev`/`prebuild`;
  la carpeta está en `.gitignore`). Si se lanza `vite` directamente, ejecutar antes `node scripts/copy-engine.ts`.
- Rating de puzzles: Glicko-2, inicio 1000/RD 350; el puzzle cuenta como rival con RD 80. Un puzzle fallado
  (o resuelto tras un error / viendo la solución) crea una tarjeta FSRS; en modo Repaso no cambia el rating.
- FSRS: retención 0,9 y sin fuzz. Nota: fallo → Again, pista → Hard, < 8 s → Easy, resto → Good.
  Aperturas: una tarjeta por jugada del usuario (`opening:<lineId>#<ply>`); el repaso recorre la línea entera.
- Lecciones: jugadas en SAN inglesa en el JSON; la interfaz las muestra en español (C, A, T, D, R).
- Progreso solo en local (IndexedDB `jaque`); la sincronización es la Fase 3.

Pendiente / mejoras posibles:
- Repaso de aperturas solo de las jugadas pendientes (ahora repasa la línea completa) y árbol de variantes
  (ahora una línea por apertura de `openings.json`).
- Nombres de apertura en inglés (vienen del dataset); traducir los más comunes más adelante.
- Avisos de oxlint (set-state-in-effect, exhaustive-deps) sin errores; revisar si molestan.
- `.claude/launch.json` para la vista previa no se pudo crear desde la sesión (se arranca con `npm run dev`).

## Fase 3 — Cuentas, sincronización e integraciones ✅ (2026-12-10, falta poner claves de Supabase)
Hecho:
- Paquete `@supabase/supabase-js`. Cliente en `src/lib/supabase.ts`; si faltan `VITE_SUPABASE_URL` y
  `VITE_SUPABASE_PUBLISHABLE_KEY` (o `_ANON_KEY`) la app funciona en **modo local** (probado).
- Migración `supabase/migrations/0001_init.sql`: `profiles` (trigger al registrarse), `sync_records`
  (RLS por usuario, `updated_at` puesto por el servidor), función `delete_account()`. `.env.example`.
- Instrucciones paso a paso en `docs/supabase.md` (crear proyecto, SQL, claves, URLs de redirección, Google, prueba).
- Dexie v2 (`src/lib/db.ts`): tablas `links` (Lichess/Chess.com), `games` (partidas importadas), `settings`
  (clave-valor: ajustes y racha para fases 4 y 6; `getSetting`/`setSetting`), `syncMeta`.
- `src/lib/sync.ts`: sync offline-first con interfaz `Remote` (Supabase en `supabase.ts`, memoria para tests).
  Test "dos dispositivos con la misma cuenta acaban con el mismo progreso" en `sync.test.ts`.
- `src/lib/backup.ts`: exportar/importar JSON y borrar datos locales. Borrar cuenta vía RPC.
- `src/lib/external.ts`: Lichess OAuth PKCE (sin registrar app), cuenta + ratings + partidas (ndjson);
  Chess.com por usuario (stats + archivos mensuales, PGN → SAN con chess.js); nivel sugerido.
- UI: pestaña **Cuenta** (`src/features/account/`): enlace mágico por correo y Google, estado de sync,
  conflicto de cuenta, conectar/desconectar Lichess y Chess.com, exportar/importar/borrar. Estado de sync en la
  cabecera; Inicio usa el nivel sugerido por las cuentas enlazadas (si no, el rating de puzzles).
- Probado en `npm run dev` (modo local): conectar Chess.com importa ratings y partidas y sugiere nivel.
  47 tests; lint sin errores; build OK.

Decisiones:
- Una sola tabla remota genérica `sync_records(user_id, tbl, key, data jsonb, client_ts, deleted, updated_at)`
  en vez de una tabla por tipo: perfil, progreso, tarjetas FSRS, repertorio, intentos, cuentas enlazadas y
  ajustes/racha son valores de `tbl`. Añadir datos nuevos = añadir un `Spec` en `SYNC_SPECS`, sin migración.
- Cambios detectados por hash del último estado sincronizado (en `syncMeta`), no por hooks de Dexie.
  Conflictos: gana la marca de tiempo más reciente; un borrado local gana a una edición remota.
  Limitación conocida: el rating de puzzles es un registro único (sin fusión si se juega offline en dos sitios).
- Un dispositivo pertenece a una cuenta (`syncMeta.owner`); los datos anónimos se fusionan con la primera cuenta
  que entra; si entra otra cuenta, se pide borrar los datos locales.
- Sincroniza al abrir, al iniciar sesión, cada 60 s con la app visible, al volver a la pestaña o a la red, y a mano.
- Auth con `flowType: 'implicit'` (vuelve en el hash) para no chocar con el `?code=` de Lichess
  (redirect `…/?lichess=callback`). Revisar al empaquetar con Capacitor (Fase 8: deep links).
- Lichess: el token solo se usa para leer el usuario y se revoca; partidas y ratings son públicos.
- Partidas importadas solo en local (se reimportan por dispositivo); las cuentas enlazadas sí se sincronizan.
- Escala de nivel: Chess.com ≈ escala de la app; Lichess − 300. Ritmo preferido rápidas > clásicas > blitz…
  con ≥ 10 partidas. Aproximado: calibrar con datos reales.

Pendiente (usuario):
- Crear el proyecto de Supabase y poner las claves en `.env.local` siguiendo `docs/supabase.md`; después
  comprobar con dos navegadores que el progreso coincide (el criterio solo está probado con el remoto en memoria).
- Opcional: Google OAuth y SMTP propio.
- No se probó el flujo OAuth real de Lichess (requiere iniciar sesión en lichess.org); el PKCE tiene test.
- `.claude/launch.json` sigue sin poder crearse desde la sesión (permiso denegado).

## Fase 4 — Personalización ✅ (2026-12-10)
Hecho:
- **Revisión de partidas** (`src/lib/review.ts`, puro y probado): algoritmo propio sobre la probabilidad de victoria
  (logística sobre centipeones; mate = 0/1). Pérdida = prob. con la mejor jugada − prob. tras la jugada.
  Clases: Brillante, Gran jugada, Mejor, Excelente (<2 %), Buena (<5 %), Teoría, Imprecisión (<10 %), Error (<20 %),
  Oportunidad perdida, Error grave. Teoría = posición en `openings.json` (incluidas las intermedias de cada línea).
  Brillante = mejor/excelente que deja ≥2 puntos de material colgando y sigue ≥50 %. Gran jugada = única buena (≥15 %
  sobre la segunda de MultiPV 2), no una recaptura. Oportunidad perdida = error tras un fallo del rival (o con mate a
  favor) sin empeorar respecto a antes del regalo. Precisión por jugada (curva exponencial) y de partida (media
  ponderada por volatilidad + armónica), rendimiento estimado, momentos clave, fase, reloj y apuros de tiempo.
  Motivos tácticos (mate y mate del pasillo, ataque doble, pieza colgada, coronación, material) → explicación en
  español de lo que permites y de lo que se te escapa. Iconos y textos propios (`MoveBadge`), sin marca de terceros.
- `src/lib/analyzeGame.ts`: una búsqueda MultiPV 2 por posición con una interfaz `Analyser` (navegador o Node).
- **Análisis por lotes** (`features/review/analysisQueue.ts`): instancia propia de Stockfish en Web Worker, progreso,
  cancelar, límite (últimas 10–200) y profundidad configurables (ajuste `analysis`), revisiones guardadas en Dexie v3
  (`reviews`, no se reanaliza salvo cambio de `REVIEW_VERSION`). ~5 s por partida a prof. 12 en el navegador.
- **Puzzles de tus errores**: cada error grave u oportunidad perdida → tabla `mistakes` (se sincroniza) + tarjeta FSRS
  `mistake:<gameId>#<ply>`. "Reintentar errores" por partida o repaso diario; vale la mejor jugada o una alternativa
  que el motor dé por casi igual (≤3 % de pérdida).
- **Desviaciones del repertorio** (`lib/deviations.ts`): si te sales de tu línea en una partida real, esa jugada vuelve
  a repaso (tarjeta de apertura en Again).
- **Informe "en qué fallas"** (`lib/insights.ts` + `InsightsView`): radar de 6 habilidades (apertura, táctica, finales,
  aprovechar ventaja, recursos defensivos, gestión del tiempo), debilidades con gravedad, temas de puzzles y lección,
  errores por fase/tema/apertura/ritmo/hora, apuros de reloj y derrotas por tiempo, evolución (precisión y rating,
  temas mejorados), récords, mejor partida y galería de brillantes. Árbol de tu repertorio real con resultados (★ =
  jugada de tu repertorio y aviso si sueles jugar otra cosa).
- Pestaña **Mis partidas**: lista con precisión, revisión de partida (tablero, gráfico de evaluación clicable,
  resumen por clase, explicación, "Ver la mejor", momentos clave, flechas ←/→) y **Practicar desde aquí** contra
  Stockfish con habilidad limitada a tu nivel (idea Maia/Noctie).
- **Plan diario y curso adaptado** (`lib/plan.ts`, Inicio): según nivel, minutos (5/10/20), peso de pilares (0,5–2×),
  debilidades y repasos pendientes: errores propios → repertorio → lección (o puzzles de su tema si aún no existe) →
  repaso → puzzles del foco. El curso ordena las próximas lecciones del nivel (prerrequisitos por pilar) subiendo los
  pilares/temas débiles y añade refuerzo del nivel anterior para debilidades graves.
- `src/content/curriculum.json` (212 lecciones) generado de `docs/curriculum.md` con `npm run data:curriculum`.
- **Test de colocación** (`lib/placement.ts`, `PlacementTest`): 12 puzzles adaptativos con Glicko-2; nivel =
  rating − 200 (ajuste `placement`). **Nivel** (`features/plan/level.ts`): elegido > test > cuentas > puzzles.
- **Repertorio** (`content/repertoires.ts`, `RepertoireChooser`): opciones por nivel y casilla (blancas / vs 1.e4 /
  vs 1.d4) de `docs/curriculum.md`; al guardar se añaden al entrenador de aperturas (ajuste `repertoireChoice`).
- Importación: Lichess y Chess.com ahora guardan relojes, tiempo inicial/incremento y forma de terminar.
- **Criterio cumplido**: `npm run analyze:user -- thibault 8 10` descarga partidas públicas reales de Lichess,
  las analiza con Stockfish y da un plan coherente (salida en las notas de la sesión). Probado también en
  `npm run dev`: 15 partidas reales analizadas por lotes, revisión, informe, reintentar errores, repertorio y test.
  71 tests; lint sin errores; build OK.

Decisiones:
- Los módulos puros nuevos importan con extensión `.ts` (y `lib/types.ts` sin Dexie) para usarlos desde scripts Node.
- El módulo `stockfish` de Node sustituye `fetch` global al cargarse: guardar el original antes (ver analyze-user).
- Lichess devuelve a veces un reloj más que jugadas: se toman los N primeros.
- Revisiones y partidas solo en local; puzzles de errores y sus tarjetas sí se sincronizan.
- Umbrales y fórmulas son propios y ajustables (`classByLoss`, `estimatePerformance`, `PUZZLE_OFFSET`); calibrar con
  más partidas reales.

Pendiente / mejoras posibles:
- Calibrar umbrales (salen bastantes "oportunidad perdida" e imprecisiones en blitz) y el desfase del test de colocación.
- Detección de más motivos (clavada, enfilada, descubierta) en las explicaciones; ahora caen en "material".
- Las lecciones del curso adaptado aún no existen (Fase 5): el plan ofrece puzzles de su tema mientras tanto.
- `.claude/launch.json` sigue sin poder crearse desde una sesión secundaria (se usa `npm run dev`, puerto 5173).
- El navegador interno de la app quedó con 15 partidas de `thibault` importadas para pruebas (borrables en Cuenta).

## Fase 5a — Lecciones del nivel 1 (Iniciación) ✅ (2026-12-10)
Hecho:
- **36 lecciones** del nivel 1 en `src/content/lessons/` (todas las de `docs/curriculum.md`: TAC 01–09, CAL 01–06,
  FIN 01–06, EST 01–06, MED 01–06, ANA 01–03), en español y con texto propio. Cada una tiene explicación y ejercicios
  (`guess` y/o `quiz`); 72 pasos `guess` comprobados con Stockfish.
- **Validador ampliado** (`npm run validate:content`, `scripts/validate-content.ts`): MultiPV 2 a profundidad 14;
  error si la jugada del alumno pierde > 60 cp frente a la mejor (con ventaja decisiva ≥ 500 cp o mate, ganar más
  despacio no es error); aviso si otra jugada es casi igual de buena (≤ 30 cp, o un mate igual de rápido), porque el
  visor solo acepta la solución; comprueba etiquetas de puzzles contra `public/data/puzzles/index.json` y que cada
  lección tenga ejercicios. Opciones `--only=N1-TAC`, `--strict` (avisos = errores), `--depth`, `--tolerance`.
  Lógica pura en `src/lib/lesson.ts` (`engineScore`, `assessGuessMove`, `unknownThemes`) con tests (77 tests en total).
- **Esquema** (`src/content/schema.ts`), campos nuevos opcionales en `guess`:
  `alsoAccept` (otras jugadas válidas, solo en soluciones de una jugada; el validador también las evalúa) y
  `exact` (el enunciado pide una idea concreta —"enroca", "cambia damas"—: no avisar de alternativas).
- **Visor** (`LessonViewer`): acepta las jugadas de `alsoAccept` y cualquier mate si la solución acaba en mate.
- Validadas las referencias "(validar)" del nivel 1: mate del pastor, mate de Légal y la partida de la Ópera
  (Morphy, París 1858) son legales y sus jugadas clave son las mejores según Stockfish.
- Validador: 36/36 sin errores ni avisos; `npm test`, `npm run lint` (solo avisos previos) y `npm run build` pasan.

Decisiones:
- Notación: SAN inglesa en el JSON; en los textos se escribe en español (C, A, T, D, R).
- Los pasos con varias respuestas razonables usan `alsoAccept`; los que piden una jugada concreta, `exact`.
  No se aceptan avisos sin revisar: cada aviso se resolvió cambiando la posición o marcando una de las dos opciones.
- Posiciones construidas a mano y comprobadas con el motor; partidas históricas solo anteriores a 1950.
- Un `quiz` sin `fen` sirve para los ejercicios de visualización (N1-CAL-05).
- Ayudantes de autoría (FEN tras jugadas, MultiPV 5, partida motor contra motor) quedaron fuera del repo, en la
  carpeta temporal de la sesión; si hacen falta en 5b, conviene pasarlos a `scripts/`.

Pendiente / para 5b–5e:
- Revisar las lecciones en `npm run dev` (no se recorrieron todas en el navegador; solo se validó el contenido).
- La lección N1-TAC-02 (de la Fase 2) se dejó como estaba.
- Las mismas reglas valen para los niveles 2–5; las lagunas de la sección "Lagunas" que afectan a niveles altos
  (FEN de Réti, Saavedra, Lucena, Philidor, Vančura; trampas de aperturas) siguen pendientes de validar.

## Fase 5b — Lecciones del nivel 2 (Club bajo) ✅ (2026-12-11)
Hecho:
- **41 lecciones** del nivel 2 en `src/content/lessons/` (todas las de `docs/curriculum.md`: TAC 01–09, CAL 01–06,
  FIN 01–09 —la 09, optativa, incluida—, EST 01–07, MED 01–06, ANA 01–04), en español y con texto propio. Cada una
  tiene explicación y ejercicios (`guess` y/o `quiz`).
- Validadas las referencias del nivel 2: estudio de Réti (FEN del temario; 1.Rg7 es la única que hace tablas) y la
  partida de la Ópera (10.Cxb5, 13.Txd7 y 16.Db8+ son las mejores según Stockfish; 15.Axd7+ se muestra en `demo`
  porque a profundidad 14 el motor prefiere Axf6).
- Validador: 77/77 sin errores ni avisos (dos ejecuciones seguidas); `npm test`, `npm run lint` (solo avisos previos)
  y `npm run build` pasan.

Decisiones:
- Algunas posiciones de táctica y cálculo son puzzles CC0 de Lichess (`public/data/puzzles`, franjas 800–1200) con
  explicación propia; el resto, construidas a mano y comprobadas con el motor.
- Stockfish no es determinista entre ejecuciones (estado de la tabla hash): posiciones con varias jugadas a < ~60 cp
  pueden dar error o aviso unas veces sí y otras no. Se evitaron: en pasos estratégicos se usa `exact` con una jugada
  claramente mejor, o se convirtió el paso en `quiz` (N2-EST-04) o `demo` (N2-MED-01).
- Ayudantes de autoría (análisis MultiPV en SAN, FEN tras jugadas, búsqueda de puzzles por tema) siguen fuera del repo,
  en la carpeta temporal de la sesión.

Pendiente / para 5c–5e:
- Revisar las lecciones del nivel 2 en `npm run dev` (no se recorrieron en el navegador).
- Pasar los ayudantes de autoría a `scripts/` si las siguientes subfases los necesitan (conviene).
- Lagunas de niveles altos sin validar: FEN de Saavedra, Lucena, Philidor, Vančura; trampas de aperturas (Lucena y Philidor, validados en 5c).

## Fase 5c — Lecciones del nivel 3 (Club) ✅ (2026-12-11)
Hecho:
- **47 lecciones** del nivel 3 en `src/content/lessons/` (todas las de `docs/curriculum.md`: TAC 01–09, CAL 01–07,
  FIN 01–10, EST 01–09, MED 01–07, ANA 01–05), en español y con texto propio. Cada una tiene explicación y ejercicios.
- **Ayudante de autoría en el repo**: `scripts/author.ts` (`node scripts/author.ts analyse|fen|puzzles|batch …`):
  análisis MultiPV en SAN, FEN tras jugadas, búsqueda de puzzles por tema y franja, y órdenes por lotes desde un fichero.
- Validadas con el motor las referencias del nivel 3: Réti – Tartakower 1910 (Dd8+ y Ag5++ mate en 3), Ed. Lasker –
  Thomas 1912 (Dxh7+ mate en 7), Lasker – Bauer 1889 (Axh7+ y Axg7 las mejores), Sämisch – Nimzowitsch 1923 (legal;
  posición final −6 para el blanco), Lucena (Td1+ y el puente Td4/Tb4) y Philidor (Tb6 y Tb1 hacen tablas).
- Validador: 124/124 sin errores ni avisos; `npm test` (77), `npm run lint` (solo avisos previos) y `npm run build` pasan.

Decisiones:
- Colle – O'Hanlon 1930 no se usa: en la posición de 12.Axh7+ Stockfish prefiere otras jugadas (no confirma el
  sacrificio). El sacrificio griego (N3-MED-01) usa dos puzzles CC0 de Lichess donde Axh7+ sí es la mejor.
- Pitschak – Flohr 1934 (N3-MED-07) no se usa por no tener las jugadas verificadas; la lección repasa el método de
  pensamiento sobre Lasker – Thomas. Capablanca – Tartakower 1924 solo se cita en un quiz, sin jugadas.
- Triangulación (N3-FIN-02): no se encontró una posición limpia en la que la triangulación sea la única jugada
  ganadora; la lección usa una jugada de espera (zugzwang) verificada y explica el triángulo en texto.
- Pasos estratégicos con `guess` solo donde la jugada temática es la primera o casi del motor (…c5 Francesa,
  …f5 India de Rey, b4 ataque de minorías, Cf1 Pianissimo, …c5 Caro-Kann), con `exact`; el resto, `quiz`.

Pendiente / para 5d–5e:
- Revisar las lecciones del nivel 3 en `npm run dev` (no se recorrieron en el navegador).
- Lagunas de niveles altos sin validar: FEN de Saavedra y Vančura; trampas de aperturas.

## Fase 5d — Lecciones del nivel 4 (Avanzado) ✅ (2026-12-11)
Hecho:
- **51 lecciones** del nivel 4 en `src/content/lessons/` (todas las de `docs/curriculum.md`: TAC 01–10, CAL 01–08,
  FIN 01–10, EST 01–10, MED 01–08, ANA 01–05), en español y con texto propio. Cada una tiene explicación y ejercicios
  (`guess` y/o `quiz`); táctica y cálculo tienen siempre `guess`; en finales, FIN-01/04/06/07 son sobre todo de quiz.
- Validadas con el motor las referencias del nivel 4: Saavedra (FEN del temario; c7 es la única que gana y c8=T tras
  ...Td4), Vančura (FEN del temario: tablas; ...Tf6/...Tf4+ hacen tablas y ...Ta1 pierde), Torre – Lasker 1925 (molino;
  Txg7+ la mejor), Botvinnik – Capablanca 1938 (Aa3 la mejor; el ejercicio acaba en Dxf6+ porque luego Df7+ vale tanto como e7) y Botvinnik – Vidmar 1936 (Cxf7 y Axf6 igual de buenas).
- Opciones de los `quiz` del nivel 4 rotadas de forma determinista: la correcta ya no está siempre la primera.
- Validador: 175/175 sin errores ni avisos; `npm test` (77), `npm run lint` (solo avisos previos) y `npm run build` pasan.

Decisiones:
- Muchas posiciones de táctica, cálculo y finales son puzzles CC0 de Lichess (franjas 1600–2000) con explicación propia;
  el resto, construidas a mano o de partidas anteriores a 1950, comprobadas con el motor.
- Pasos estratégicos con `guess` + `exact` solo donde la jugada temática es la primera o casi del motor: …d5 en el
  Dragón yugoslavo, b4 en la India de Rey, a4 profiláctica en la Scheveningen, d5 y Cbd2 en la Española Chigorin, b5 del
  ataque de minorías y …f6 en la Francesa Tarrasch. El resto de EST/MED y todo ANA usan `quiz`.
- Sin ejemplos posteriores a 1950: ataque de minorías y peones colgantes van con posiciones de apertura construidas.
  Dama contra torre usa un zugzwang verificado (rey y torre negros en b8/b7, rey blanco en a6) sin afirmar que sea el
  diagrama exacto de Philidor.
- La etiqueta `equality` existe en el dataset pero casi no tiene puzzles en el muestreo; TAC-09 y MED-07 la llevan junto
  a `defensiveMove`.
- Los ficheros se generaron con scripts de la carpeta temporal de la sesión (ayudantes `ex/gs/qz/demo`); el contenido
  vive solo en los JSON.

Pendiente / para 5e:
- Revisar las lecciones del nivel 4 en `npm run dev` (no se recorrieron en el navegador).
- En los niveles 1–3 la respuesta correcta del quiz es siempre la primera opción: rotarlas como en el nivel 4 o
  barajarlas en el visor.
- Lagunas sin validar: trampas de aperturas (para 5f).

## Fase 5e — Lecciones del nivel 5 (Experto) ✅ (2026-12-11)
Hecho:
- **38 lecciones** del nivel 5 en `src/content/lessons/` (todas las de `docs/curriculum.md`: TAC 01–07, CAL 01–06,
  FIN 01–07, EST 01–07, MED 01–06, ANA 01–05), en español y con texto propio. Cada una tiene explicación y ejercicios;
  TAC, CAL y FIN tienen siempre `guess` (salvo FIN-03, de quiz y posiciones explicadas).
- Táctica, cálculo y finales usan sobre todo puzzles CC0 de Lichess de las franjas 2000–2400 (master, mates raros,
  mateIn5, defensiveMove, underPromotion, zugzwang, finales de peones/torres/damas) con explicación propia.
- Validadas con el motor las posiciones construidas: fortaleza de alfil equivocado (...Rg8 es la única que no pierde),
  torre contra caballo (junto al rey: tablas; atrapado en a1: pierde), torre contra alfil en la esquina buena (tablas),
  Benko 3...b5 y ...Txc3 en el Dragón Yugoslavo (tan buenas como la mejor, con `exact`), g5 en el Ataque Inglés y g4 en
  el Yugoslavo, Capablanca – Marshall 1918 hasta 13...Cg4 (legal; 14.Df3, la jugada de la partida, es la primera del motor).
- Opciones de los quiz rotadas de forma determinista (como en el nivel 4).
- Validador: 213/213 sin errores ni avisos; `npm test` (77), `npm run lint` (solo avisos previos) y `npm run build` pasan.

Decisiones:
- Sin partidas posteriores a 1950 (Kasparov – Topalov se dejó fuera); el Marshall se muestra solo hasta la jugada 13.
- Casillas correspondientes (FIN-01): no se buscó un estudio clásico; se enseña con la oposición y tiempos de reserva
  y tres puzzles de zugzwang verificados. Selección de Dvoretsky (FIN-07): trébuchet, dama contra peón de alfil en
  séptima, Vančura (acepta ...Tf6 y ...Tf4+) y Lucena; la lista "esencial" exacta sigue sin confirmar (laguna).
- Los sacrificios posicionales (TAC-06, EST-06) usan posiciones de apertura donde el motor confirma la entrega; los
  puzzles de Lichess son tácticos y casi nunca sirven para eso.
- Pasos estratégicos y todo ANA, con `quiz`; los ficheros se generaron con un script de la carpeta temporal de la sesión.

Pendiente:
- Revisar las lecciones del nivel 5 en `npm run dev` (no se recorrieron en el navegador).
- En los niveles 1–3 la respuesta correcta del quiz sigue siendo la primera opción (rotar o barajar en el visor).
- Lagunas sin validar: trampas de aperturas (para 5f; hechas en 5f).

## Fase 5f — Repertorios de aperturas ✅ (2026-12-11)
Hecho:
- **30 repertorios** (los 2–3 por casilla y nivel de `docs/curriculum.md`), un fichero por opción en
  `src/content/repertoires/<id>.json`: **541 líneas** con nombre y nota (idea) en español. Cada una trae la línea
  principal y las respuestas a las desviaciones habituales, con profundidad creciente: nivel 1 ~6–8 jugadas,
  nivel 2 ~8–10, nivel 3 ~10–12, niveles 4–5 hasta 15–17 (Marshall, Najdorf, Dragón, Grünfeld…).
  Con blancas se cubren también las otras defensas (Siciliana, Francesa, Caro-Kann, Escandinava, Pirc, Alekhine…;
  con 1.d4, India de Rey, Grünfeld, Benoni, Benko, Holandesa, Eslava, Tarrasch…); con negras, las alternativas del
  blanco (Vienesa, Gambito de Rey, Escocesa, antisicilianas, Londres, Torre, Trompowsky, Catalana…).
- **29 lecciones de aperturas** (pilar nuevo `APE`, ids `N<nivel>-APE-nn`): ideas y planes de cada apertura y las
  trampas del temario, validadas con Stockfish: mate del pastor, Blackburne-Kostić, Fried Liver (4…d5 5.exd5 Ca5),
  Légal, elefante (6…Cxd5 7.Axd8 Ab4+), Cd6# en la Caro-Kann, Evans, Marshall, Smith-Morra, peón aislado de la Panov.
  Cada opción de repertorio enlaza sus lecciones (`lessons`).
- **Validador ampliado** (`npm run validate:content`): tras las lecciones valida los repertorios. Comprobaciones puras
  en `src/lib/repertoire.ts` (con tests): SAN legal y bien escrito, la casilla manda la primera jugada, cada línea
  acaba en jugada del alumno, sin líneas repetidas ni prefijos, y **coherencia por posición** (aunque se llegue por
  transposición, el alumno juega siempre lo mismo). Con Stockfish (prof. 12, MultiPV 2) cada jugada del alumno debe
  perder ≤ 80 cp frente a la mejor y no dejarle peor de −150 cp; resultados en caché (`.cache/repertoire-eval.json`).
  Opciones `--repertoires` (solo repertorios), `--no-repertoires`, `--fast` (sin motor), `--rep-depth`, `--rep-tolerance`.
- **Selector** (`RepertoireChooser`): muestra nº de líneas y lecciones de cada opción; al guardar añade todas las líneas
  de la opción al entrenador (`repId` en `RepertoireLine`) y quita las de la opción anterior (y la línea suelta antigua).
- **Entrenador de aperturas**: agrupa las líneas por repertorio (orden del curso) y muestra la idea de la línea en modo
  aprender y al terminar. Probado en `npm run dev`: guardar Pianissimo + Escandinava + GDR del nivel 2 carga 36 líneas,
  y aprender una línea funciona con la flecha y la nota.
- Validador: 242/242 lecciones y 30/30 repertorios sin errores (2 avisos de alternativas casi iguales en N1-CAL-06 y N1-MED-04, de la 5a, que salen o no según la ejecución del motor); `npm test` (85, incluye que cada línea se carga en el
  entrenador), `npm run lint` (solo avisos previos) y `npm run build` pasan.

Decisiones:
- Formato: `RepOption { id, level, slot, name, eco, idea, lines: {name, san, note?}[], lessons? }`; `san` de la opción
  (la que usaba la Fase 4) es ahora la primera línea. El id de la opción no cambió, así que las elecciones guardadas siguen
  valiendo; el Pianissimo del nivel 2 pasó de 5.Cc3 a 5.c3 (el plan c3/Cbd2–f1–g3 del temario).
- Las líneas se generaron con scripts de la carpeta temporal de la sesión (bloques compartidos de desviaciones);
  el contenido vive solo en los JSON. Un fichero por repertorio y por lección.
- Tolerancias del motor más amplias que en las lecciones (80 cp / −150 cp) porque en la apertura hay varias jugadas
  teóricas casi iguales y el motor a poca profundidad fluctúa; las jugadas del rival no se juzgan (pueden ser errores
  habituales, como en las trampas). Se quitó una "desviación" absurda del rival (6.Ad3?? en la Taimanov cuelga d4).
- Las tarjetas FSRS siguen siendo por línea y jugada (`opening:<lineId>#<ply>`): los prefijos comunes se repasan en cada
  línea. Las lecciones `APE` no están en `curriculum.json`, así que el plan diario no las propone (se ven en Lecciones).

Pendiente / mejoras posibles:
- Repasar el árbol de un repertorio sin repetir los prefijos comunes (tarjetas por posición en vez de por línea).
- Que el plan diario proponga las lecciones `APE` del repertorio elegido.
- Revisar en `npm run dev` las 29 lecciones de aperturas una a una (solo se validó el contenido y el entrenador).
- Nombres de apertura del buscador libre siguen en inglés (vienen del dataset).
- El navegador interno de la app quedó con un repertorio de nivel 2 guardado (borrable en Cuenta).

## Fase 6 — Gamificación y notificaciones ✅ (2026-12-11)
Hecho:
- **Lógica pura con tests** (`gamification.test.ts`, + test de sync): `lib/xp.ts` (eventos de XP, días locales,
  objetivo diario 30/50/100/150, resumen hoy/7 días/total, XP de la actividad previa), `lib/streak.ts` (racha con
  congeladores), `lib/achievements.ts` (38 logros por niveles), `lib/rush.ts` (Contrarreloj 3/5 min, Supervivencia,
  Sin fallos), `lib/dailyPuzzle.ts` (puzzle del día determinista), `lib/reminders.ts` (qué avisos programar y cuándo).
- **XP** al resolver puzzles (8/2), repasos (5), lecciones (20, solo la 1.ª vez), líneas de aperturas (3 + aciertos),
  errores propios (6/2), test de colocación (30), puzzle del día (20/5) y modos de puzzles (2–3 por puzzle).
- **Inicio**: tarjeta con racha, congeladores, barra del objetivo y accesos a puzzle del día / Contrarreloj / Sin
  fallos. **Cabecera**: 🔥 racha y XP de hoy. Avisos flotantes de XP, racha, objetivo cumplido y logros.
- **Puzzles**: subpestañas Entrenar · Del día · Contrarreloj y más (4 modos con récords, vidas, reloj, salto).
- **Progreso** (pestaña nueva): racha + calendario de 5 semanas (actividad / objetivo / congelador), XP, selector de
  objetivo, récords, logros con progreso y ajustes de recordatorios.
- **Notificaciones** (`features/gamification/notify.ts`): racha (si no has practicado), puzzle del día y repasos, cada
  uno con su hora. Capacitor Local Notifications preparado (vía `window.Capacitor.Plugins`, programa 7 días);
  PWA: temporizadores con la app abierta + `periodicsync` en el SW (`public/notify-sw.js`, importado por Workbox,
  lee el plan de IndexedDB) + Web Push (suscripción en `push_subscriptions` si hay cuenta y `VITE_VAPID_PUBLIC_KEY`).
  Tocar un aviso abre la pantalla (`?go=daily|review|home`).
- **Supabase**: `supabase/migrations/0002_push.sql` y función `supabase/functions/send-reminders` (Deno, web-push,
  cron horario); pasos en `docs/supabase.md` § 6. Dexie v4: tablas `xp`, `runs`, `achievements` (sincronizadas y en
  la copia de seguridad).
- Probado en `npm run dev`: puzzle del día (fallo → +5 XP, racha 1, solución), Contrarreloj (acierto, terminar,
  récord, +2 XP, logro), Progreso y plan de recordatorios. 103 tests; lint sin avisos nuevos; build OK.

Decisiones:
- La XP es un registro de solo añadir; racha, congeladores, objetivo y la mayoría de logros se **derivan** de él →
  sin conflictos de sincronización y la misma racha en todos los dispositivos. Los días se guardan en hora local.
- Racha: cuenta cualquier XP del día (el objetivo diario va aparte). Congelador: 1 cada 7 días seguidos, máx. 2, se
  gasta solo. No se compran con XP (no hay moneda).
- Puzzle del día igual para todos sin servidor (hash de la fecha, franjas 1000–1999); solo cuenta el 1.er intento.
- Modos de puzzles sin rating (la dificultad sube 35–50 puntos por puzzle).
- La actividad anterior al 11-12-2026 (`XP_SINCE`) se convierte en XP una vez por dispositivo con ids fijos.
- Nombres en español: "Contrarreloj" (Rush) y "Sin fallos" (Streak), con iconos propios.

Pendiente:
- Fase 8: `npm i @capacitor/local-notifications`, `npx cap sync`, permisos Android 13+ y probar en móvil.
- Desplegar Web Push (migración 0002, claves VAPID, función y cron) y probarlo con la PWA instalada: no se pudo probar
  aquí (el navegador interno deniega el permiso de notificaciones; la UI lo indica).
- Ligas semanales (PLAN §4, "más adelante").
- El navegador interno de la app sigue con un puzzle de prueba hecho hoy (datos de XP borrados).

## Fase 7 — Interfaz y pulido ✅ (2026-12-11)
Hecho:
- **Sistema de diseño** (`src/index.css`): tokens en `@theme` de Tailwind con `light-dark()`. La rampa `gray-*` se
  invierte en modo claro (la UI se escribió sobre `gray-900`/`gray-100`) y las rampas de color (verde, rojo, ámbar…)
  se reflejan (300/400 ↔ 700/600, 800+ → pálidos) en `src/styles/ramps.css` (generado desde el tema de Tailwind).
  Marca: cobalto (`brand`, `brand-soft`, `brand-field`), coral para racha/errores (`coral`), `ok` para aciertos.
  Componentes: `.btn`, `.btn-primary`, `.btn-ghost`, `.input`, `.card`, `.chip` (con `aria-pressed`), `.page-title`,
  `.figure` (cifras). Tipografía Archivo variable (ancho 112–125 para títulos y cifras) empaquetada con
  `@fontsource-variable/archivo` (funciona sin conexión). Tablero propio marfil/pizarra azul (sin `chessground.brown`).
- **Modo claro/oscuro**: sigue al sistema por defecto; selector en Cuenta › Apariencia (`src/ui/theme.ts`,
  `data-theme` en `<html>` y `theme-color`).
- **Armazón** (`App.tsx`): barra lateral en PC (≥1024 px) con racha/XP y estado de sincronización; en móvil cabecera
  compacta + barra inferior (Inicio, Lecciones, Puzzles, Aperturas, Más → hoja con Mis partidas, Análisis, Progreso,
  Cuenta). Iconos SVG propios (`src/ui/Icon.tsx`), logotipo (`src/ui/Logo.tsx`), zonas seguras (`env(safe-area-*)`).
- **Pantallas pulidas**: Inicio (tarjeta de hoy en cobalto con racha, anillo de objetivo y accesos), plan diario,
  Lecciones (filtro por nivel y pilar, progreso del nivel, orden del curso), visor de lecciones, Puzzles (estado y
  acciones junto al tablero), Puzzle del día, Modos, Aperturas (grupos plegables), Mis partidas, Progreso (calendario
  y logros en rejilla), Cuenta, Repertorio y Test de colocación. Sin emojis en la interfaz salvo los iconos de logros.
- **Onboarding** (`features/onboarding/`): bienvenida con tablero (mate del pasillo) → nivel (5 niveles o «hacer el
  test») → conectar Lichess/Chess.com (reutiliza `LinksBox`, sobrevive a la vuelta del OAuth) → repertorio →
  objetivo diario. Guarda el paso en localStorage; «Saltar la introducción» y «Repetir la introducción» en Cuenta.
- **Accesibilidad**: enlace «Saltar al contenido», foco visible (anillo cobalto), el foco pasa al contenido al cambiar
  de vista, `aria-current`, `aria-pressed`, `role=radio/progressbar/status`, etiquetas en iconos y campos, título de la
  pestaña por sección, inputs a 16 px (sin zoom en iOS), animaciones cortas desactivadas con `prefers-reduced-motion`.
- **Iconos PWA**: `scripts/make-icons.ts` (`@resvg/resvg-js`) genera `pwa-192.png`, `pwa-512.png`,
  `pwa-maskable-512.png`, `apple-touch-icon.png` y `favicon.svg` desde la geometría del logo. Manifiesto actualizado
  (iconos, `lang`, colores); avisos con `pwa-192.png`.
- Revisado en el navegador a 375×812 y 1280×800, claro y oscuro. 103 tests; lint sin avisos nuevos; build OK.

Decisiones:
- Identidad propia: cobalto + coral sobre grafito/blanco, rey con «punto de jaque»; nada de verde/marrón (Chess.com,
  Lichess) ni mascota (Duolingo).
- Tema por inversión de rampas en lugar de reescribir cada clase: las pantallas antiguas heredan el modo claro.
- El dev server ya corría en :5173 (otra sesión); `.claude/launch.json` no se pudo crear desde esta sesión.

Pendiente:
- Revisión de partida (`GameReviewView`), `MistakeTrainer` y `PlayVsEngine` solo heredan los tokens: no se pudieron ver
  con datos (no hay partidas importadas en el navegador de pruebas).
- Barra de evaluación vertical en Análisis y pantalla de resumen de partida con más gráfico (mejora opcional).
- El navegador interno quedó con el onboarding hecho y el test de colocación sin completar.

## Fase 8 — Empaquetado, QA y despliegue ✅ (2026-12-11)
Hecho:
- **QA en el navegador** (1024×768 y 375×812): Inicio, Lecciones (visor), Puzzles, Aperturas, Análisis, Progreso,
  Cuenta y, con datos reales (26 partidas públicas de Chess.com, usuario `erik`, 10 analizadas): lista, análisis en
  cola, revisión de partida, Informe, Árbol de aperturas, Reintentar errores (pista, solución, jugada correcta) y
  Practicar contra el motor. Sin errores de consola.
- **Fallos corregidos**: las partidas diarias de Chess.com tenían reloj y salían «apuros de tiempo en 10 de 10»
  (ahora sin reloj si el ritmo no es en tiempo real); nombres de apertura de Chess.com con la cola de jugadas
  (`chesscomOpeningName`, con test); migración Dexie v5 que limpia ambos en datos ya guardados; «Practicar desde
  aquí» siempre con tu color y «Volver» regresa a la misma jugada; reloj con horas; «1 día» en singular; textos de
  debilidades sin plurales rotos. `/code-review` (low): 1 hallazgo (base de 0 s tratada como sin reloj), corregido.
- **Capacitor Android** (`android/`, `capacitor.config.ts`, appId `app.jaque`): plugins local-notifications,
  splash-screen y app; notify.ts usa el paquete real; iconos adaptativos y splash con `@capacitor/assets` desde
  `scripts/make-icons.ts` (+ `ic_stat_jaque` para avisos); permisos POST_NOTIFICATIONS, alarmas exactas y arranque;
  deep link `app.jaque://auth/` para Lichess y Supabase (`src/lib/native.ts`). Ver `docs/android.md`.
- **Despliegue web**: `.node-version`, `public/_headers` y `wrangler.toml` (Cloudflare Pages), `vercel.json`;
  pasos en `docs/deploy.md`.
- 104 tests; lint sin avisos nuevos; build OK; `npx cap sync android` OK.

Pendiente / lo que tiene que hacer el usuario:
- **Android**: instalar JDK 21 (`gradlew assembleDebug` falla sin él: Android Studio solo trae Java 25), luego
  `npm run build`, `npx cap sync android`, `npx cap open android` y probar en un móvil (avisos, deep links de
  Lichess/correo). Pasos y Google Play en `docs/android.md`.
- **Web**: subir el repo a GitHub y conectar Cloudflare Pages o Vercel con las variables `VITE_…` (`docs/deploy.md`).
- **Supabase**: terminar `docs/supabase.md` y añadir en Redirect URLs la URL de producción y `app.jaque://auth/**`.
- No probado: inicio de sesión real (sin proyecto Supabase), OAuth de Lichess en la app nativa (comprobar que
  Lichess acepta la `redirect_uri` con esquema propio), test de colocación completo.
- Mejoras opcionales: barra de evaluación vertical en Análisis; avisos `set-state-in-effect` de oxlint (antiguos).

## Después de la Fase 8 — mejoras (2026-12-11)
Hecho:
- Quiz de los niveles 1–3 (incluidas sus lecciones `APE`) con las opciones rotadas de forma determinista, como en los
  niveles 4–5: la correcta ya no es casi siempre la primera (242 quiz; misma respuesta correcta en cada uno, comprobado).
- El plan diario (`lib/plan.ts`, `openingLessons`) propone la siguiente lección `APE` pendiente de las opciones de
  repertorio elegidas («Apertura: …», 3 min) cuando quedan ≥ 3 minutos tras la lección del curso. Con test.
- 105 tests; lint sin avisos nuevos; build OK; validador (`--fast`) 242/242 y 30/30.
- Push: la configuración global de Git apunta a un `gh.exe` que ya no existe (credential helper roto); el push funciona con
  `git -c credential.helper= -c credential.helper=manager push`.

- **Web publicada** en https://jaque-9e3.pages.dev (Cloudflare Pages, proyecto `jaque`, conectado a GitHub: cada push a
  `main` despliega). Se añadieron `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` a las variables del proyecto
  (antes el build desde Git salía sin Supabase). Comprobado: la web carga y Cuenta ofrece enlace mágico y Google.
- **Supabase**: Site URL = la web; Redirect URLs = `http://localhost:5173/**`, `https://jaque-9e3.pages.dev/**`,
  `app.jaque://auth/**`.

- **Web Push desplegado**: tabla `push_subscriptions`, función `send-reminders` (sin JWT, protegida con `CRON_SECRET` en la
  cabecera `x-cron-secret`), secretos VAPID y cron horario `jaque-reminders` (pg_cron + pg_net, secreto en Vault).
  Claves en `.env.local` (`VITE_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET`); la pública también en Cloudflare.
- Cloudflare Pages lee `wrangler.toml` e **ignora las variables del panel**: las `VITE_…` públicas van en `[vars]` de
  `wrangler.toml` (nunca secretos ahí). Comprobado: la web publicada lleva Supabase y la clave VAPID.
  Probado: 401 sin secreto, 200 desde el cron. Falta suscribirse desde la web y recibir un aviso real.

Pendiente (usuario): prueba de sync en dos dispositivos, enlace mágico y
OAuth de Lichess en la app Android, test de colocación completo, Web Push y Google Play (opcionales).

## Revisión crítica — arreglos (2026-12-11)
Hecho:
- **Historial y botón atrás**: cada pantalla va en la query (`/?v=lessons&id=N1-TAC-03`, `lib/route.ts` con tests) y en
  `history.state`; atrás/adelante del navegador, recarga y enlaces directos llevan a la misma pantalla. En Android el botón
  atrás cierra el menú «Más», vuelve a la pantalla anterior, luego a Inicio y solo entonces sale (`onBackButton`/`exitApp`
  en `lib/native.ts`). Las pestañas de Mis partidas y el final del test de colocación sustituyen la entrada (no la apilan).
- **Nivel inicial**: con el rating de puzzles aún provisional (RD > 110, `isProvisional` en `lib/glicko.ts`) el nivel es
  Iniciación, no Club bajo (`levelForPuzzleRating`, con test).
- **Cerrar sesión**: borra la suscripción Web Push de la cuenta (servidor y navegador) y pregunta si mantener o borrar la
  copia del progreso en el dispositivo.
- **send-reminders**: sin `CRON_SECRET` configurado rechaza todas las llamadas (antes quedaba abierta). Hay que
  redesplegarla: `npx supabase functions deploy send-reminders --no-verify-jwt`.
- 112 tests; lint sin avisos nuevos; build OK. Probado en el navegador: atrás/adelante, recarga, enlace directo y `?go=`.

Pendiente:
- No probado con sesión iniciada: el diálogo de cerrar sesión y el borrado de la suscripción push. Botón atrás de Android
  sin probar en un móvil.

## Revisión crítica — resto de arreglos (2026-12-11)
Hecho:
- **Licencias**: sección «Acerca de y licencias» en Cuenta (Stockfish y Chessground GPL-3.0, resto de dependencias y datos
  CC0). `SOURCE_URL` en `AccountPage.tsx` está en null porque el repositorio es privado.
- **JS dividido**: índice ligero de lecciones (`virtual:lesson-index`, plugin en `vite.config.ts`) y cada lección se
  carga al abrirla (`loadLesson`); Análisis, Mis partidas, Errores, Jugar contra el motor, Aperturas, Progreso y Test de
  colocación con `React.lazy`. JS inicial 1 510 → 977 KB (449 → 287 KB gzip).
- **Cabeceras de seguridad** en `public/_headers` y `vercel.json`: CSP (scripts propios + `wasm-unsafe-eval`; connect-src
  Supabase, lichess.org, api.chess.com), `X-Frame-Options: DENY`, `Permissions-Policy`, HSTS. Probado sirviendo `dist/`
  con esas cabeceras: lección, Stockfish, puzzles, Lichess y Cuenta sin violaciones; un host no permitido queda bloqueado.
  Si cambia el proyecto de Supabase o se añade otra API, actualizar `connect-src` en los dos ficheros.
- **Límites en Supabase**: `supabase/migrations/0003_limits.sql` (≤ 64 KB por fila de `sync_records`, tamaños en
  `push_subscriptions`, ≤ 50 000 registros por usuario). **Falta aplicarla** en el proyecto (`npx supabase db push` o
  SQL Editor).
- Fuente vietnamita fuera del precache. `supabase/.temp` fuera de Git (en `.gitignore`).
- Lint: 10 avisos (antes 12); quedan `set-state-in-effect` de cargas al montar y reinicios por cambio de props, sin fallos.
- `mistakes` no necesita `updatedAt`: los errores se crean una vez y no se editan (el repaso va en `cards`).
- 112 tests; build OK.

Pendiente:
- Decidir la licencia del código propio (GPL-3.0 por Chessground/Stockfish) y publicar el repositorio antes de Google
  Play; luego rellenar `SOURCE_URL`.
- El JS principal sigue en ~977 KB (Supabase, Chessground, chess.js, repertorios); se puede seguir dividiendo.

## Inicio con tus partidas, nivel por partidas y destacadas (2026-12-11)
Hecho:
- **Inicio** rehecho: racha/XP, «Tus últimas partidas» (5 últimas de Lichess/Chess.com con resultado, rival, ritmo,
  cuándo y precisión), «Tu nivel estimado» y el plan del día (Test/Repertorio dentro de «Ajustar plan»). Sin cuentas,
  Inicio y Partidas muestran «Trae tus partidas» para conectar en un paso (`features/home/ConnectAccounts.tsx`).
- **Partidas nuevas solas** (`features/account/links.ts`): al abrir la app y al volver a ella (como mucho cada 30 min) se
  traen partidas y ratings nuevos (`lichessPublicAccount` sin token) y se analizan solas las 5 más recientes. Botón
  «Buscar nuevas» en Inicio y Partidas.
- **Ventana de éxito** (`ui/SuccessDialog.tsx`, `celebrate()`): al conectar Lichess/Chess.com (usuario, rating, partidas
  importadas, nivel estimado) y al iniciar sesión con correo o Google (marca `jaque-login-pending` o vuelta con token en la
  URL). La de inicio de sesión no se ha podido probar con una cuenta real; las ventanas sí, simulando el evento.
- **Nivel por partidas** (`lib/strength.ts`, con tests): media ponderada de las cuentas (Lichess −300), el rendimiento de
  las últimas 20 partidas analizadas (media recortada) y los puzzles si ya no son provisionales; confianza y tendencia.
  `currentLevel`: elegido → partidas → test → puzzles.
- **Partidas**: «Tus mejores partidas» con periodo Semana/Mes/Año/Siempre (`lib/highlights.ts`, con tests): partidas,
  % de victorias, precisión media, mejor racha, mejor precisión, más brillantes, mejor partida (rendimiento) y mejor
  victoria. Análisis en una barra con ajustes plegados; lista nueva (`GameRow`) con «Ver más».
- **Navegación**: abajo Inicio · Partidas · Puzzles · Lecciones · Más (Aperturas, Análisis, Progreso, Cuenta con una
  línea de ayuda). «Mis partidas» pasa a «Partidas»; pestañas «Tus puntos débiles» y «Tus aperturas».
- 124 tests; lint sin avisos nuevos; build OK. Probado en el navegador (escritorio y móvil 375 px) con 27 partidas.

Pendiente:
- Probar la ventana de inicio de sesión con una cuenta real y conectar Lichess desde Inicio en la web publicada.
- Calibrar la escala de Lichess (−300) y del rendimiento por precisión con datos reales.

## Resumen de partida, avisos, evolución del nivel y estudio del rival (2026-12-11)
Ideas tomadas de Aimchess, Chess.com y Lichess (implementación propia):
- **Resumen al revisar una partida** (`lib/gameSummary.ts`, con tests; `CoachCard` en `GameReviewView`): titular
  («¡Partidaza!», «Victoria con apuros»…), frases por fases y hasta 3 momentos clave (tu mejor jugada, tu momento
  difícil y el giro de la partida), cada uno lleva a esa jugada.
- **Aviso al terminar un análisis** (`features/review/AnalyzedToast.tsx`, evento `jaque:analyzed`): tarjeta con «Ver»
  (agrupa las que acaban seguidas) y notificación del sistema si la app está en segundo plano y hay permiso.
  `?go=games` y `?go=game:<id>` abren Partidas o esa partida.
- **Evolución del nivel** (`strengthHistory`, `features/home/LevelChart.tsx`): media móvil de 10 partidas, una partida
  por punto, guía al pasar el dedo y tabla «Ver los datos». **Objetivo de rating** en la tarjeta de nivel (`ratingGoal`).
- **Logros por tus partidas**: partidas analizadas, precisión 85/92/97 %, brillantes y ganar a alguien +100/+300.
  Se comprueban al terminar análisis (`announceAchievements`).
- **Estudia a un rival** (pestaña de Partidas, `lib/scout.ts` con tests, `ScoutView.tsx`): sus aperturas por color con
  puntuación, primera jugada, respuesta a 1.e4/1.d4, consejos y vuestro historial. Botón «Estudiar a X» en cada
  partida. Agrupa los nombres largos de Chess.com por familia (`familyOf`).
- 135 tests; lint sin avisos nuevos; build OK. Probado en el navegador: gráfica, objetivo, resumen y rival (Chess.com).

Pendiente:
- Ver la notificación del sistema en segundo plano en Android/web real (solo se probó la tarjeta en código).
- Rival en Lichess: solo con la API pública (100 partidas); no probado con un usuario real de Lichess.

## Logo nuevo (2026-12-11)
- Caballo simpático con el bocadillo «!!» de jugada brillante, degradado cobalto con casillas y destellos
  (`src/ui/logoArt.ts`, único origen). `Logo.tsx`, favicon, iconos PWA, iconos adaptativos y splash de Android y el
  icono de notificación se regeneran con `node scripts/make-icons.ts && npx capacitor-assets generate --android`.

## Icono definitivo (2026-12-11)
- Ilustración elegida por el usuario (lupa, alfil/caballo/torre, peón, flecha turquesa, «!!», rey y reina) sobre naranja.
  Las imágenes maestras están en `assets/logo/` (icono, versión con margen para maskable/adaptativo y splash).
  `node scripts/make-icons.ts && npx capacitor-assets generate --android` genera favicon, PWA, logo de la app
  (`src/ui/logo.png`), iconos y splash de Android y el icono de notificación (lupa con flecha, en blanco).

## Rediseño más visual, tipo juego (2026-12-13)
Petición del usuario: menos texto, más visual y con pinta de juego (aprender divirtiéndose).
- **Racha**: llama propia con degradado (`ui/Flame.tsx`), parpadeo suave cuando está encendida. En la primera
  actividad del día la llama de la cabecera (arriba a la derecha) y la de Inicio se encienden con chispas y el
  número sube (`useIgnite`), y el móvil vibra (`lib/haptics.ts`: `@capacitor/haptics` en la app,
  `navigator.vibrate` en la web). Ya no hay aviso de texto de racha.
- **Últimas partidas**: franja y ficha de color con ✓/✕/½ y la palabra Victoria/Derrota/Tablas, fondo tintado,
  tira de forma (V/T/D) de las 5 últimas y precisión como anillo de color (`review/GameRow.tsx`, `result.ts`).
- **Progreso**: llama grande, semana como fila de llamas y calendario mensual con navegación donde los días seguidos
  se unen con una banda (`StreakCalendar.tsx`). Logros pasa a un acceso con resumen.
- **Logros**: pantalla propia (`?v=achievements`, en «Más»/barra lateral): medallas bronce→diamante por familia,
  anillo de progreso en las bloqueadas, «Casi lo tienes» y ficha de detalle (`AchievementsPage.tsx`).
- **Lecciones**: lista con baldosa de color y emoji por pilar y tarjeta grande «Tu siguiente lección»; al abrir,
  portada (resumen, pasos, XP, Empezar y objetivos). El texto sale en bocadillos del entrenador que se avanzan con
  «Sigue» (`lessons/visual.tsx`, `look.ts`: trocea por frases, ~150 caracteres; las MAYÚSCULAS se resaltan).
  Barra de pasos segmentada, opciones de test grandes con A/B/C, acierto/fallo con color, animación y vibración,
  y pantalla final con trofeo y objetivos marcados. El contenido JSON no cambia.
- **Aperturas**: cabecera con tablero en miniatura, líneas, jugadas por repasar y «Repasar ahora»; cada línea con
  su miniatura y el número de pendientes (`board/MiniBoard.tsx`, tablero estático sin chessground).
- **Icono**: el dibujo del icono adaptativo de Android y del maskable de la PWA se amplía ×1,12 (`PADDED_ZOOM` en
  `scripts/make-icons.ts`); regenerado con capacitor-assets.
- 135 tests; lint sin avisos nuevos; build OK; `npx cap sync android` OK. Probado en el navegador (móvil 375 px):
  llama encendiéndose, progreso, logros, lección por bocadillos, aperturas y partidas.

Pendiente:
- Recompilar el APK para tener la vibración y el icono nuevo en el móvil (plugin nativo nuevo: Haptics).
- Ver la animación y la vibración en un móvil real.

## Estilo menos serio: letra redondeada, botones de juego y mascota (2026-12-13)
- Tipografía Nunito (redondeada) en lugar de Archivo; títulos 900.
- Botones «gorditos» con canto inferior que se hunde al pulsar (`.btn`, `--btn-shade`), tarjetas con borde y
  canto (radio 20), chips con canto; el activo en azul suave.
- Mascota: caballito de ajedrez que parpadea (`ui/Mascot.tsx`, ánimos `happy`/`wow`/`calm`). Saluda en Inicio con
  un mensaje según la racha, el XP y la hora (`home/CoachGreeting.tsx`) y habla en los bocadillos de las lecciones.
- Icono: `scripts/recolor-icon.ts` cambia el degradado del fondo sin tocar el dibujo. Propuestas en
  `docs/iconos/variantes-fondo.png` (actual, melocotón, crema, azul noche, menta). Elegido **melocotón** (#f3c79a → #dd9a63): recoloreadas
  `assets/logo/*.png` (las naranjas quedan en `assets/logo/original-naranja/`) y regenerados favicon, PWA, logo,
  iconos y splash de Android. Hay que recompilar el APK para verlo en el móvil.

## Análisis tipo chess.com y coordenadas del tablero (2026-12-13)
- Iconos de clasificación nuevos en SVG (`review/MoveBadge.tsx`): signos (!!, !, ?!, ?, ??) en letra 900 centrados;
  mejor = estrella, excelente = pulgar arriba, buena = tic (mismo color), teoría = libro, oportunidad perdida = X.
- Insignia de la clasificación sobre la esquina superior derecha de la casilla de destino de la jugada
  (`Board` acepta `badge`; se ajusta para no salirse del tablero).
- La ficha de la jugada actual (clase en su color, evaluación, explicación y botones) va justo bajo el tablero y los
  botones ⏮◀▶⏭: en el móvil ya no hay que bajar para leer por qué es un error.
- Coordenadas: chessground las colocaba desplazadas una casilla (la «b» en la columna a, la h sin letra) y pegadas
  al borde. Ahora van dentro de las casillas del borde (letras abajo a la derecha, números arriba a la izquierda),
  más grandes y con el color contrario a la casilla, en blancas y negras (`index.css`).
- **Play en la revisión**: botón «▶ Play» que avanza la partida sola (0,7 s por jugada) y se para en las jugadas
  brillantes, grandes, errores, oportunidades perdidas, errores graves y momentos clave, con vibración corta y el
  aviso «Momento importante» en la ficha; Play otra vez sigue. Cualquier navegación manual lo pausa.

## Revisión crítica 2 — fallos graves (2026-12-13)
- Puzzles: 40 temas traducidos y etiquetas internas de Lichess ocultas (`META_THEMES`, test que cubre todo `index.json`);
  «Solución:» escribe las jugadas (`solutionText`); ver la solución sin intentarlo no da XP ni racha (también en errores).
- Rating de puzzles inicial sembrado con Lichess/Chess.com, partidas, test o nivel elegido (`seedPuzzleRating`, RD 150);
  solo para quien aún no ha hecho puzzles.
- Aperturas en español (`lib/openingNames.ts`, con tests): búsqueda en español e inglés con la familia primero, aviso sin
  resultados, color automático, botón «Elegir repertorio»; nombres en partidas, revisión, rival e informe.
- Lecciones «guess»: al fallar se puede reintentar (pista al 2.º fallo, solución con flecha al 3.º). N4-TAC-01 corregida.
- Teoría: tras el libro, las jugadas sólidas de las 6 primeras jugadas siguen siendo teoría (las partidas ya analizadas
  hay que reanalizarlas para verlo).
- Android: splash melocotón, fondo de la WebView oscuro; manifest con el color oscuro.
APK recompilado el 13-12 con el JDK 21 de Eclipse Adoptium (`JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot`).

## Arreglos «importantes» de interfaz (rama claude/fallos-importantes-36be8e)

Hecho: introducción (nivel real, repertorio preseleccionado con tableros, Lichess por usuario, prueba opcional, botón fijo), prueba de nivel (reanudar, muestra la jugada correcta), Inicio, revisión de partida (cabe sin desplazar, explicaciones con motivo), tableros (coordenadas, borde, temas de color, sonido), coma decimal, Lecciones, Análisis (barra, lista de jugadas, PGN/FEN), Progreso, Logros y Cuenta.

No hecho o pendiente:
- Juegos de piezas: faltan los recursos gráficos.
- `SOURCE_TEXT` de `plan/level.ts` aún dice «test de colocación» (archivo de otra sesión; se sustituye en `DailyPlan`).
- Logros: se siguen contando las partidas anteriores a Jaque y se explica en pantalla.
- `plan/PlacementSolver.tsx` duplica `PuzzleSolver` (`puzzles/` no se podía tocar): unificar al fusionar.
- Sin comprobar en navegador: respuestas dentro de la prueba de nivel (fallo, reanudar), aviso al salir de una lección a medias, Inicio a 800 px tras los últimos cambios, inicio de sesión OAuth de Lichess y botón de Google.
- Posibles conflictos al fusionar en `LessonViewer.tsx` y `lib/review.ts`.

## Revisión crítica — fallos pequeños y de dibujo (2026-12-13)
Hecho:
- **Mascota** redibujada: caballo de ajedrez azul marino con peana sobre melocotón, sonrisa en `happy` (`ui/Mascot.tsx`).
- **Icono pequeño** (`assets/logo/icon-small.svg`, solo el caballo): logo de la interfaz y favicon; `make-icons.ts` lo genera.
  Los iconos de la PWA y de Android no cambian.
- Icono de **Aperturas** = árbol de jugadas. **Menú «Más»** con fichas de color, tirador, botón de cerrar y «Más» marcado.
- Móvil: pestañas de Partidas en rejilla 2×2; en Puzzles «Contrarreloj y más» pasa a «Retos» y caben. Botones de una línea
  («Puzzle del día», «Buscar nuevas», Play de la revisión; este último desde `index.css`, por `aria-label`).
- Puzzles: ficha con rey en «Juegan las…» (`ui/KingChip.tsx`), etiqueta «provisional» en el rating y texto de la pista.
- **Avisos** de XP/logros en cola, de uno en uno, arriba y por encima de las ventanas (4,5 s por logro; tocar pasa al siguiente).
- Radios de nivel y objetivo con nombre accesible (sin `aria-pressed`; el estilo usa `aria-checked`).
- **JS inicial** (con las claves de Supabase) 1 023 → 983 KB: Introducción, Lecciones, Cuenta y Retos con `React.lazy`.
- **Lint**: quedan 4 avisos, todos en los tres ficheros de puzzles/errores que cambiaba otra sesión.
- 135 tests; build OK. Probado en el navegador (móvil 375 px y 1280 px, claro y oscuro).

«An unknown error occurred when fetching the script» (sin cambios de código):
- Con `vite preview` el service worker se registra y activa sin errores. En la web publicada, dentro del navegador interno
  de Claude, falla el registro de cualquier script (también de uno inexistente), así que parece cosa de ese navegador.
  Falta confirmarlo en Chrome normal.

Pendiente:
- Supabase es lo que más pesa del JS inicial (~220 KB); cargarlo perezoso toca el arranque de la sesión y la vuelta del
  enlace mágico, que no se pueden probar aquí.
- La tarjeta «Trae tus partidas» se sale unos píxeles por la derecha a 375 px (`ConnectAccounts.tsx`).

## Auditoría — Fase 1 (2026-12-13)
Hecho:
- **A-01 · Importar ya no borra la nube**: `importData` (`lib/backup.ts`) fusiona en vez de sustituir: sin `clear()`; si un
  registro existe en los dos lados gana el de marca más reciente de `SYNC_SPECS` (empate: el local). En `puzzleAttempts`
  se empareja por clave de sincronización y se conserva el `id` local. Tablas no sincronizadas (`games`, `reviews`):
  `bulkPut`. Confirm y mensaje de Cuenta explican la fusión. Tests en `sync.test.ts` (copia vacía → siguen 2 filas vivas
  y B las baja; registro más nuevo se actualiza en remoto, el más viejo no). Los dos fallan con el código anterior.
- **A-02 · Error boundary**: `ui/ErrorBoundary.tsx` («Algo ha fallado en esta pantalla», Volver a Inicio / Recargar)
  envuelve el contenido de `<main>` con `key` = query de la vista (se reinicia al navegar; el menú sigue visible) y la
  introducción. `viewFromSearch` devuelve Inicio si `new Chess(fen)` lanza (test). `main.tsx`: `error` y
  `unhandledrejection` → `console.error('[jaque] …')`.
- **A-03 · Licencia**: `LICENSE` es GPL-3.0. El enlace al código sale de `VITE_SOURCE_URL` (en `.env.example`); sin ella,
  Cuenta dice que el código se puede pedir por el correo de contacto de la ficha de la tienda (TODO en `AccountPage.tsx`).
- **A-04 · Privacidad**: pantalla `?v=privacy` (`account/PrivacyPage.tsx`, texto en `content/privacy.ts`; test de ruta),
  enlazada desde Cuenta (junto a «Acerca de y licencias» y bajo el inicio de sesión) y desde la introducción (bienvenida y
  pie de los pasos; se abre aunque no se haya terminado la introducción). `public/privacidad.html` estático con el mismo
  texto para Google Play; `content/privacy.test.ts` comprueba que coinciden (si cambias el texto, cambia los dos).
- **M-05 · Cuota**: `supabase/migrations/0004_quota.sql` (check de `tbl` con los nombres de `SYNC_SPECS`, tabla
  `sync_usage` mantenida por trigger, tope 50 000 filas / 20 MB por usuario, sustituye el trigger de 0003 y rellena el
  uso). Un test comprueba que la lista de `tbl` coincide con `SYNC_SPECS`. Pasos y comprobaciones en `docs/supabase.md` § 7.
  El cliente traduce el error de cuota a un aviso en español (`syncErrorMessage`).
- **0004 aplicada en producción** (con `npx supabase db query --remote=<ref> --file …`; 0003 ya estaba). Comprobado:
  `sync_usage` coincide con el recuento real (18 filas), `tbl='x'` falla, el tope de filas y el de 20 MB dan el error
  de cuota, y un upsert de una fila existente sigue funcionando (pruebas en transacciones deshechas, sin restos).
  Región de Supabase: eu-central-1 (Fráncfort), ya puesta en la política de privacidad.
- 165 tests; lint sin avisos nuevos (los 4 de siempre); build OK. Probado en el navegador: `/?v=play&fen=garbage` → Inicio;
  vista rota forzada por `history.state` → pantalla de error; Privacidad a 375 y 1280 px sin desbordes; importar
  (confirm nuevo, fusión correcta); `privacidad.html`.

Pendiente (tuyo):
- Poner `VITE_SOURCE_URL` al publicar el repositorio (Cloudflare y `.env.local`).
- Privacidad: el contacto es «el correo de la ficha de la tienda»; si quieres un correo propio, ponlo en `content/privacy.ts`
  y `public/privacidad.html`.
- El contador de bytes usa `pg_column_size` (tamaño almacenado, puede estar comprimido): es un tope contra abusos, no exacto.

## Auditoría — Fase 2 (2026-12-13)
Hecho:
- **M-01 · «Cargando…» eterno**: `ui/Notice.tsx` (aviso con salida). Revisión de una partida que no existe
  (`?v=review&partida=noexiste`) → «Esta partida ya no está en este dispositivo» + Ir a Partidas; igual en
  «Reintentar errores» de una partida borrada. Logros, Progreso y Puzzle del día usan `useGamiState()` (datos + error +
  reintentar) y ya no se quedan cargando si falla IndexedDB.
- **M-02 · Carga de datos**: `lib/fetchJson.ts` comprueba `r.ok` y que sea JSON (error en español). `loadPuzzleIndex`,
  `loadBand`, aperturas (`OpeningTrainer`) y libro de aperturas (`analysisQueue`) olvidan la promesa si falla. Entrenar,
  Retos, Puzzle del día y Prueba de nivel muestran «No se pudieron cargar los puzzles» + Reintentar; aperturas igual.
  Lecciones: «Lección no encontrada» (+ Volver a Lecciones) distinto de error de red (+ Reintentar). Tema desconocido
  (`?v=puzzles&tema=noexiste`) → Mezcla. `public/404.html` (Cloudflare Pages deja de servir la app con 200 a rutas
  inexistentes; la app vive en `/` con query, así que no le afecta) y fuera del precache. Caché de datos del SW: solo
  200 y `content-type` JSON.
- **M-03 · award()**: cola de promesas para `award` y `announceAchievements`; el «antes», el objetivo y la racha se
  calculan dentro con datos frescos; una sola lectura por premio (el estado nuevo va en el evento `XP_EVENT` como
  `detail.data` y los suscriptores — `useGami`, recordatorios — no vuelven a leer). Estadísticas de partidas para logros
  en `lib/gameStatsCache.ts`: resumen guardado, recalculado al analizar, importar (cuentas, copia) o desvincular.
  **Va en `syncMeta`, no en `settings`**: `settings` se sincroniza y las partidas no, así que cada dispositivo pisaría
  el resumen del otro. Tests en `gamification/store.test.ts` (dos premios a la vez: un objetivo y una racha; loadGami no
  lee partidas ni análisis; una lectura por premio).
- **M-04 · Sync incremental**: `lib/syncSpecs.ts` (SYNC_SPECS sale de sync.ts) con un middleware de Dexie
  (`changeTracker`, instalado en el constructor de `JaqueDB`) que apunta `d|tabla|clave` en `syncMeta` en la misma
  transacción de cada put/add/delete/clear/modify de una tabla sincronizada. Middleware y no `hook()`: los hooks no
  pueden escribir en `syncMeta` si la transacción no la incluye; el middleware la añade. `sync()` solo mira las marcas y
  las filas que llegan (lecturas y escrituras en bloque: `bulkGet`, `anyOf`, `bulkPut`); pasada completa si no hay
  cursor o aún no se hizo ninguna con el registro (`syncMeta.tracked`: la primera tras actualizar recoge lo que había sin
  marca). Las marcas se borran solo si no cambiaron mientras se subía. `clearLocalData` vacía `syncMeta` al final.
  Tests: 5 000 intentos → un cambio sube 2 filas (intento + perfil) sin `toArray` de ninguna tabla; borrados, `clear()` y
  `modify()`; un cambio durante la subida no se pierde.
- **M-07 · Relojes y rating**: si los dos lados jugaron puzzles desde la última sync, el rating se rehace con
  `replayRating` (`lib/glicko.ts`, pura, test) sobre todos los intentos por `at`, desde `profile.seed` (se guarda al
  sembrar) o deduciendo el inicial del primer intento. `remoteStamp`: un `client_ts` > 24 h en el futuro se cambia por el
  `updated_at` del servidor; la marca local se limita a «ahora». Tests con dos dispositivos (reloj +3 días; puzzles
  sin conexión en los dos).
- **M-06 · Atrás en la introducción**: cada paso es una entrada del historial (`{…, onboardingStep}`); popstate vuelve
  al paso; al abrir/recargar a mitad (o volver de Lichess) se rehace la pila. Android: atrás retrocede un paso y solo
  sale en la bienvenida. Al terminar o saltar, Inicio sustituye la entrada.
- **M-13 · Avisos duplicados**: etiqueta por tipo `jaque-streak|daily|reviews` en app, `notify-sw.js` y
  `send-reminders` (campo `tag` en el payload; el SW traduce `go` si llega de la función vieja). Con Web Push activo no
  hay temporizadores ni `periodicsync` (se anula).
- **M-10 · Sin alarmas exactas**: `SCHEDULE_EXACT_ALARM` fuera (`tools:node="remove"`, porque el plugin lo declara);
  `notify.ts` programa con `allowWhileIdle` e `isExactNotification: false`. `docs/android.md` actualizado. `cap sync` hecho.
- 174 tests; lint con los 4 avisos de siempre; build OK (JS inicial +8 KB). Probado en el navegador:
  `?v=review&partida=noexiste`, `?v=puzzles&tema=noexiste` (→ Mezcla), `?v=lessons&id=N9-XXX-99`; sin red en Retos,
  Puzzle del día y Aperturas → aviso y Reintentar al volver la red; un JSON inexistente (HTML del servidor) da error
  claro; atrás en la introducción (paso a paso, tras recargar a mitad, y Saltar); dos premios simultáneos en la página.

Pendiente:
- **Tuyo: redesplegar la función** `npx supabase functions deploy send-reminders` (lleva el `tag`; mientras tanto el SW
  lo deduce de `go`).
- El Reto de 3 minutos no se pudo jugar resolviendo de verdad desde aquí (tablero con arrastre): se probó la cola de
  `award` con dos premios simultáneos en la página y con el test unitario.
- 404 de Cloudflare: comprobarlo tras desplegar (`/data/puzzles/r9999.json` debe dar 404, y `/?v=…` seguir abriendo la app).

## Auditoría — Fase 3 (2026-12-13)
Hecho:
- **M-11 · Conectar cuentas**: `features/account/UsernameForm.tsx` (lo usan Inicio — `ConnectAccounts` —, Cuenta y la
  introducción — `LinksBox` —). Valida antes de llamar a la API (`usernameProblem` en `lib/external.ts`,
  `^[A-Za-z0-9_-]{2,30}$`; `lichessPublicAccount`/`chesscomAccount` también lo comprueban), explica el error debajo del
  campo (espacios, correo, corto/largo, caracteres) y el botón está desactivado con el campo vacío. Errores de red →
  «No hay conexión o Chess.com/Lichess no responde. Inténtalo de nuevo.». `friendlyError()` en `lib/format.ts` (con
  test): pasa los mensajes propios en español, traduce red, límite de peticiones, correo no válido y JSON, y cambia el
  resto de mensajes técnicos en inglés por uno genérico. Aplicado en Cuenta (enlace por correo, importar, borrar cuenta),
  sync, cola de análisis y Estudio del rival (que también valida el usuario).
- **M-12 · Cifras de nivel**: el gráfico de Inicio se titula «Rendimiento en tus partidas», con leyenda visible (media de
  las últimas N analizadas) y, si el nivel estimado es distinto, una línea discontinua «Tu nivel ≈X (con cuentas y
  puzzles)». `strengthHistory` usa la misma ventana que `estimateStrength` (`GAMES_WINDOW` = 20): sin cuentas ni
  puzzles fiables, el último punto coincide con el titular (test). En Puzzles, bajo el rating: «Escala de puzzles,
  distinta de tu nivel en partidas» (+ «Se ajusta en los primeros intentos» si es provisional).
- **B-08 · `ui/ConfirmDialog.tsx`**: sustituye los tres `confirm()` (importar, borrar datos, borrar cuenta; no había más
  en `src`). `role="dialog"`, `aria-modal`, foco inicial en Cancelar, Tab atrapado, Escape/tocar fuera cierran y el foco
  vuelve al botón de origen; va por portal a `<body>` (dentro de las tarjetas, `fixed` no cubría la pantalla). Botón
  destructivo `btn-danger` (coral); borrar la cuenta pide escribir «BORRAR». Iconos nuevos: `trash`, `download`, `upload`.
- **B-09 · Borrar datos de este dispositivo**: ahora también con sesión. Con sesión: «se quita de aquí, tu cuenta lo
  conserva y vuelve a bajar en la próxima sincronización». Sin sesión: «no se puede deshacer» + botón «Exportar antes».
- **B-10 · Filas de partida**: el nombre del rival va en hasta 2 líneas (`line-clamp-2`, corta en cualquier punto) y el
  rating pasa a la línea de abajo; a 375 px ya no se corta «CarloAmaya» y ninguna fila ni la tarjeta «Trae tus partidas»
  se sale (scrollWidth == clientWidth).
- **E-06 · Quiz**: campo opcional `why` en `QuizStep` (mismo índice que `options`, la correcta vacía, ≤ 120 caracteres);
  `validateLesson` lo comprueba (test). Al fallar se muestra el `why` de esa opción en vez de «No es correcto…». Los 61
  quiz del nivel 1 lo tienen (texto propio, sin dar la respuesta), añadido con `scripts/add-quiz-why.ts` (inserta la
  línea sin reformatear el JSON). XP: cada quiz suma `XP.quiz` (4) acertado a la primera o la mitad si hubo fallos
  (`quizXp`/`lessonXp` en `lib/xp.ts`, test); la lección da la base + los quiz (en la portada se ve el máximo). Los quiz
  anteriores a una lección retomada a medias cuentan como acertados.
- 185 tests; lint con los 4 avisos de siempre; build OK; `validate:content -- --fast`: 242/242 lecciones, 30/30
  repertorios. Probado en el navegador (375×812 oscuro y 1280×800 claro): usuario vacío (botón desactivado), con
  espacios y de 1 letra (error en línea), fallo de red simulado (mensaje en español), Inicio (filas y gráfico), diálogos
  de importar y borrar datos (foco, Escape, vuelta del foco) y una lección del nivel 1 fallando un quiz.

Pendiente:
- El diálogo de borrar cuenta y el texto «con sesión» de borrar datos no se pudieron ver con sesión real (no hay login
  desde aquí): el diálogo con «BORRAR» se probó montándolo aparte en la página.
- No se completó ninguna lección en el navegador para no tocar tu progreso: la XP de los quiz está cubierta por tests.
- Los `why` solo están en el nivel 1; los niveles 2–5 siguen con el aviso genérico.

## Auditoría — Fase 4 (2026-12-13)
Hecho:
- **A-05 · Tablero accesible** (`features/board/Board.tsx`): bajo el tablero, cuando puedes mover, el campo «Escribe tu
  jugada» acepta SAN en español (Cf3, cf3, CF3, Axb5, e8=D) o en inglés (Nf3, e8=Q), enroques con O o 0 y UCI (e2e4,
  e7e8q). La conversión es `parseMoveInput` en `lib/chess.ts` (si una letra vale en los dos idiomas, R = rey); la jugada
  entra por el mismo `onMove` que una arrastrada y una ilegal da un error en línea (`role="alert"`). En pantallas táctiles
  va plegado tras el botón «⌨️ Teclado» (se recuerda en la sesión); en escritorio se ve siempre. El tablero es
  `role="img"` con `aria-label` = `describeBoard()` (turno, jaque/mate, piezas por color, última jugada en palabras con
  `spokenMove()`), y una región `aria-live="polite"` anuncia la jugada del rival, el jaque mate y el `announce` que pase
  la vista (PuzzleSolver: «¡Correcto!», «Incorrecto. La jugada era…»). Tests en `lib/chess.test.ts`; un puzzle completo
  solo con teclado, en E2E.
- **B-01…B-04 · Accesibilidad visual**: tokens de modo claro (oscuro sin tocar): `coral` #c0321c, `ok` #11713f,
  `gray-500` #676d82 y nuevo `flame` (#b54208 / #ff7a2e) para la racha de la cabecera (2,35 → 5,1:1). «Refuerzo» 3,93 →
  4,85:1; fichas V/T/D ≥ 5:1. `text-gray-500` en texto → `gray-400` (en oscuro daba 3,2:1). Texto mínimo 12 px: barra
  inferior, GameRow, Logros, barra de evaluación (ahora `w-7`) y ejes de LevelChart (13 en el viewBox ≈ 12 px a 375).
  Campo de correo con `aria-label` y `autocomplete="email"`. Menú «Más»: `aria-modal`, foco al primer elemento, Tab
  atrapado y vuelta al botón «Más» al cerrar (`ui/focus.ts`, compartido con ConfirmDialog). `scripts/a11y-audit.js`
  (pegar en la consola) lista textos con contraste < 4,5:1 (< 3:1 grandes) y < 12 px: **0 y 0** en Inicio, Lecciones,
  Puzzles, Partidas, Progreso, Logros y Cuenta, en claro y en oscuro, a 375 px (con un perfil nuevo, sin partidas).
- **M-08 · Precache**: solo el armazón (`vite.config.ts`). Lecciones (`N*-*.js`), repertorios, Supabase y fuentes no
  latinas → runtimeCaching CacheFirst `jaque-assets`; motor → CacheFirst `jaque-engine`; iconos grandes del manifiesto
  fuera (`includeManifestIcons: false`). Cuenta › Tus datos: «Descargar todo para usar sin conexión» (lecciones,
  repertorios y motor, con barra de progreso; `account/offline.ts`). **Antes 288 entradas / 4.281 KiB → ahora
  69 / 1.044 KiB.** Comprobado en E2E con vite preview y el service worker real: sin conexión se abre una lección ya vista
  y el análisis tras usarlo una vez; con «Descargar todo», una lección nunca abierta.
- **M-09 · JS inicial**: Supabase con `import()` (`getSupabase()` en `lib/supabase.ts`; `supabaseConfigured` y
  `openedFromAuthRedirect` se leen sin cargarla; el router conserva el hash, así que `detectSessionInUrl` sigue viendo la
  vuelta del enlace mágico y de Google), PuzzleTrainer, DailyPuzzle y RepertoireChooser diferidos (chessground ya solo
  va en el trozo `Board`), repertorios bajo demanda (`content/repertoireData.ts`), mapa de cargadores de lecciones
  aparte (`lessonLoaders.ts`), índice de lecciones sin el resumen y React/Dexie en trozos propios. **Antes 1.022 KB
  (302 KB gzip) en un trozo, con el aviso de Vite → ahora 588 KB (190 KB gzip) repartidos en 20 ficheros, el mayor
  213 KB (React), sin aviso.** chess.js sigue en el arranque (lo usan Inicio y los informes); route.ts ya no lo importa:
  una FEN mal escrita llega a «Jugar» y ahí se avisa. `node scripts/bundle-size.ts` da las cifras tras `npm run build`.
  Probado: Inicio, Cuenta y modo local (E2E sin variables de Supabase).
- **E-01 · Refactor**: `PlacementSolver` unido a `PuzzleSolver` (`revealOnFail` + `onReady`); Cuenta en
  `account/sections/` (Session, Appearance, Links, Data, About); LessonViewer partido en `LessonList.tsx`,
  `steps/` (StepView, Layout, Explain, Demo, Guess, Quiz) y `PILLAR_NAMES` en `look.ts`.
- **E-02 · E2E** (`npm run e2e`, Playwright, `e2e/`): compila en `dist-e2e` con las variables de Supabase vacías y usa
  vite preview. 31 tests: todas las vistas de `route.ts` sin errores de consola; URLs inválidas (FEN basura, partida,
  lección y tema inexistentes) con mensaje y botón de vuelta (FEN y tema avisaban en silencio: ahora hay mensaje);
  lección N1-ANA-01 completa; puzzle con teclado; atrás en la introducción; 375 px sin desbordamiento (Aperturas se salía
  a 457 px: arreglado); y los dos de sin conexión.
- **E-03 · Registro de errores**: `supabase/migrations/0005_client_errors.sql` (solo insert para anon/authenticated,
  límites de tamaño, sin select, freno de 300/min y borrado a 30 días con pg_cron; `docs/supabase.md` § 8). La app
  (`lib/errorReport.ts`, con tests) envía desde el ErrorBoundary y los listeners globales como mucho 5 informes por
  sesión, sin repetir, solo en producción, sin correos, query de URL ni claves, y con la vista reducida a `v`.
  Mencionado en Privacidad (pantalla y `public/privacidad.html`).
- **E-05 · Recordatorios**: `0006_reminders_due.sql` crea la RPC `reminders_due()` (security definer, solo
  service_role) que devuelve las suscripciones con aviso a esta hora local, los repasos vencidos y si hubo XP o puzzle del
  día; `send-reminders` hace una consulta en vez de hasta 3 por suscripción.
- `npm test` 200 tests; lint con los 4 avisos de siempre; build OK; `npm run e2e` 31/31.

Pendiente (tú):
- **Aplicar `0005_client_errors.sql`** (activa antes pg_cron) y **`0006_reminders_due.sql`** en Supabase, y **desplegar
  `send-reminders`** (`npx supabase functions deploy send-reminders --no-verify-jwt`): la función nueva da 500 sin la
  RPC. No se ha probado contra Supabase real.
- El contraste se midió con un perfil vacío: con partidas, racha o logros pueden salir textos que no se vieron; pasa
  `scripts/a11y-audit.js` con tus datos. Los textos sobre degradados (tarjetas de lección y logros) no se pueden medir
  así y se revisaron a ojo.
- El inicio de sesión real (enlace mágico y Google) con Supabase diferido no se pudo probar desde aquí.

## Auditoría — Fase 5 (2026-12-13) · versión 1.0.0
Hecho:
- **B-07 · Flechas ← →**: `lib/keys.ts` (`navArrow`, `isEditableTarget`, con test). Análisis y Revisión de partida
  ignoran las flechas con el foco en input, select, textarea o contenteditable (también «Escribe tu jugada») y con Ctrl,
  Alt o Meta. Comprobado en el navegador: ← en el campo y Ctrl+← no mueven; ← fuera sí.
- **B-11 · `readJson(storage, key)`** (`lib/storage.ts`, con test): null si no hay, si el JSON está corrupto o si el
  almacenamiento lanza. Usado en los tres `JSON.parse` sobre storage que había: vuelta del OAuth de Lichess
  (`LinksSection`), `syncStore` (login pendiente; además valida que `at` sea número) y progreso de la prueba de nivel.
- **B-12 · Seguridad**: `npm audit fix` no puede arreglar nada sin cambios mayores. Quedan 9 avisos (8 moderados,
  1 alto), todos de herramientas de build que no van en la app: `tar` (alto) por `@capacitor/cli` (pide tar 8, el CLI
  fija 7), `glob`/`minimatch` por `rimraf` (CLI de Capacitor) y `workbox-build` (solo con `--force`: vite-plugin-pwa
  1.x, retroceso), `css-what` por `@capacitor/assets` (sin arreglo). Revisar cuando Capacitor/workbox actualicen.
  Android: `allowBackup="false"`, `fullBackupContent="false"` y `res/xml/data_extraction_rules.xml` (Android 12+: nada
  a la nube ni a transferencia entre dispositivos). **Consecuencia**: al reinstalar o cambiar de móvil la app empieza
  vacía; el progreso vuelve iniciando sesión (sincronización) o importando una copia exportada en Cuenta. El token de
  sesión de Supabase ya no va a las copias de Google.
- **E-04 · Lint a cero avisos** sin silenciar la regla: `PuzzleSolver` se reinicia con `key={puzzle.id}` (envoltorio
  interno; el efecto solo programa la jugada del rival); `PuzzleTrainer` elige el puzzle con `pickPuzzle()` (fuera del
  componente) en un efecto que depende de modo, tema y `round`, y el reinicio del tablero se hace desde los botones
  (`next`, `changeMode`, `changeTheme`; elegir el modo o tema que ya está no hace nada); `MistakeTrainer` carga con
  `loadMistakes()` en un efecto con `attempt` para «Reintentar».
- «Test de colocación» → «prueba de nivel» en la interfaz (`plan/level.ts`) y comentarios.
- **Versión 1.0.0** (package.json, lock y `versionName` de Android). Cuenta › Acerca de muestra «Jaque 1.0.0 ·
  compilada el AAAA-MM-DD» con el mismo `__APP_VERSION__` que envía el registro de errores.
- `CHANGELOG.md` con las fases 1–5.
- **Foco de los campos**: `.input` tenía `outline-none` y solo cambiaba el borde de 1 px; ahora lleva anillo
  (`focus:ring-2 ring-brand/45`). 620 focos con Tab en 8 vistas, claro y oscuro: todos visibles.
- **Revisión final** (Playwright contra el dev server, perfil con introducción hecha, racha de 9 días, 6 logros y 3
  partidas analizadas con Stockfish): 23 vistas/variantes (incluidas las pestañas de Partidas, una partida, Jugar
  desde FEN, errores de una partida, repaso de puzzles, una lección) × 375×812, 768×1024 y 1280×800 × claro y oscuro =
  138 cargas: **0 errores o avisos de consola, 0 desbordamientos horizontales, 0 textos con contraste bajo y 0 de
  menos de 12 px** (`scripts/a11y-audit.js`). Los textos sobre degradados (44 en Lecciones, 10 en Logros) no se miden
  así. El navegador interno no tenía datos (0 partidas): se sembraron unos de prueba y luego se borraron; con tu
  cuenta de verdad conectada, mira Inicio y Partidas una vez más.
- Nota: una cuenta de Lichess que no existe hace que el navegador anote 404 en consola al refrescar partidas (es del
  navegador, no de la app; la app muestra su aviso).
- 208 tests; lint 0 avisos; build OK (precache 70 entradas / 1.046 KiB); `npm run e2e` 31/31; `npx cap sync android` OK.

Pendiente (tuyo), lista consolidada:
- **Supabase**: aplicar `0005_client_errors.sql` (activa antes pg_cron) y `0006_reminders_due.sql`, y **redesplegar
  `send-reminders`** (`npx supabase functions deploy send-reminders --no-verify-jwt`; sin 0006 da 500).
- **Cloudflare**: tras publicar, comprobar el 404 (`/data/puzzles/r9999.json` → 404; `/?v=…` sigue abriendo la app) y
  poner `VITE_SOURCE_URL` cuando el repositorio sea público.
- **Probar en real**: inicio de sesión (enlace mágico y Google), sincronización entre dos dispositivos, push real,
  el APK en el móvil (incluido que tras reinstalar se recupera todo iniciando sesión) y Firefox y Safari.
- `npm audit`: los 9 avisos de herramientas de build de arriba, al actualizar Capacitor o vite-plugin-pwa.
- ~~Los `why` de los quiz solo están en el nivel 1.~~ Hechos en los niveles 2–5 (ver «Quiz: why en los niveles 2–5»).
- `docs/iconos/final.png` sigue sin seguimiento (no se ha añadido ni borrado).

## Despliegue tras la auditoría (2026-12-13)
- Web: push de las fases 1–5 a `main`; Cloudflare publicó la versión nueva. Comprobado: `/data/puzzles/r9999.json` da 404
  y `/?v=…` sigue abriendo la app.
- Supabase: **0005 y 0006 aplicadas en producción** (`npx supabase db query --remote=<ref> --yes --file …`; pg_cron ya
  estaba). Comprobado: existe `client_errors` (anon solo inserta columnas, no lee), cron `jaque-client-errors-30d`
  (03:17 UTC) junto a `jaque-reminders`, y `reminders_due(timestamptz)` solo para `service_role`.
- `send-reminders` redesplegada: sin secreto → 401; con `CRON_SECRET` → 200 `{"sent":0}`.
- Android: APK debug 1.0.0 compilado (JDK 21) e instalado con `adb install -r` en el móvil (Xiaomi M2012K11AG), datos
  conservados.

## Quiz: `why` en los niveles 2–5 (2026-12-13)
- Todas las opciones incorrectas de los quiz de N2–N5 (lecciones `APE` incluidas) tienen `why`: texto propio, ≤ 120
  caracteres (máx. 93), sin dar la respuesta. Añadido con `scripts/add-quiz-why.ts` (sin cambios en el script; un JSON
  por nivel, fuera del repo). Las afirmaciones sobre posiciones se comprobaron con `scripts/author.ts analyse`.
- Recuento (quiz / opciones incorrectas con `why`): N1 61/132, N2 84/176, N3 97/204, N4 100/212, N5 101/219 — todas.
- 208 tests; lint sin avisos; build OK; `validate:content -- --fast`: 242/242 (los 2 avisos de siempre, en N1).
  En el navegador, fallando a propósito el primer quiz de N2/N3/N4/N5-ANA-01 se ve el `why` de la opción elegida.

Pendiente (contenido, no se tocó por la regla de no cambiar opciones):
- ~~`N3-APE-05#3` y `N4-APE-02#2`~~ **corregidas** (13-12): «…Ae4 perdiendo una pieza» → «…g6» (+0,85 frente a +0,33 de …Ag6;
  …Ae4 era tan buena como la solución); en el Marshall, «Cf3» (ilegal) → «Cd2» (…Dxh2+ y mate en 4) y «Txe8» → «Te8» (pierde
  la torre). Comprobado con Stockfish (prof. 18); `validate:content` 242/242.

## Auditoría 14-12 · Fase 1: errores funcionales (2026-12-14)
Las 7 incidencias seguían existiendo; ninguna estaba ya arreglada.
- **A-02** · `estimateStrength` acepta `placement` (resultado de la prueba) como fuente «Prueba de nivel» (peso 1,
  confianza baja) mientras el rating de puzzles sea provisional; cuando es fiable lo sustituye (la prueba lo sembró).
  No cuenta como `fromGames`. `loadStrength` la lee de ajustes. Inicio ya no dice «Aún no sabemos cómo juegas» tras la
  prueba: en el navegador sale «≈1010 · Nivel 2: Club bajo» junto a «según tu prueba de nivel».
- **M-03** · En «Con rating», resolver tras pedir la pista cuenta como fallo (baja el rating, 2 XP y va al repaso).
  Al pulsar Pista se avisa «Este puzzle ya no suma rating»; al resolver, «Resuelto con pista: cuenta como fallo…»
  (sin verde). Comprobado en el navegador: 1214 → 1165 (−49), +2 XP. El modo Repaso no cambia.
- **M-15** · `Spec.merge` (fusión por campo) para registros cambiados en los dos lados; `lessons` usa `mergeLesson`
  (`completedAt` = la primera compleción, `step` = el máximo, `updatedAt` = el máximo). También al importar una copia.
  Test nuevo: A completa, B desfasado avanza un paso y sincroniza → los dos y la nube conservan la compleción.
- **M-16** · PWA con `registerType: 'prompt'` (+ `clientsClaim` para la primera instalación). `src/lib/pwaUpdate.ts`
  registra el SW y `UpdateToast` avisa «Hay una versión nueva» con «Actualizar» (activa el SW nuevo y recarga) o
  cerrar (se aplica al volver a abrir la app). El `sw.js` generado solo hace `skipWaiting` al recibir el mensaje.
- **B-01** · ECO por línea al guardar un repertorio (`identifyOpening` sobre `openings.json`, en
  `features/openings/openingsData.ts`; sin conexión, el de la opción). Las líneas ya guardadas muestran en Aperturas el
  ECO calculado (sin tocar la base). Comprobado: Española C90, Gambito de Rey C36, Vienesa C29, Escocesa C45…
- **B-02** · Nombres en español para las etiquetas internas de Lichess (`advantage` «Ganar ventaja», `crushing`
  «Ventaja decisiva», `equality` «Salvar la posición», `short`, `oneMove`…); test: toda `META_THEMES` tiene nombre.
- **M-11** (parte de la Fase 1) · El plan se recarga también con `GAMES_EVENT` (al conectar una cuenta o importar), y
  la tarea «Analiza tus partidas» con partidas ya importadas dice «Ya tienes N partidas: analízalas…» en vez de pedir
  conectar Lichess.
- 210 tests; lint 0 avisos; build OK (precache 71 entradas / 1.049 KiB); `npm run e2e` 31/31 (incluido sin conexión).

Pendiente:
- **M-11** resto (fijar el plan del día por fecha, ✓ en lo hecho y «plan de hoy terminado»): es de las fases 3–4.
- No comprobado: el aviso de versión nueva con un despliegue real (requiere publicar dos builds; el código del SW sí se
  revisó), la fusión de lecciones con dos dispositivos reales, el texto de «Analiza» y el refresco del plan al conectar
  una cuenta en el navegador (cubierto por test unitario), y B-02 en pantalla (hace falta un informe con ventaja no
  aprovechada; cubierto por test). Los datos de prueba del navegador interno se borraron.

## Auditoría 14-12 · Fase 2 (código): reglas del validador y objetivos (2026-12-14)
Las cuatro incidencias de código seguían existiendo.
- **A-01** · `src/lib/lessonRules.ts` (`quizLengthWarnings`): aviso si la opción correcta de un quiz tiene más de
  1,3× los caracteres de la opción incorrecta más larga. El resumen por nivel cuenta además en cuántos quiz la correcta
  es estrictamente la más larga (objetivo: acercarse al ~33 % del azar).
- **A-04** · `practiceWarnings`: en N3–N5, cada lección necesita ≥2 pasos `guess` **o** ≥1 quiz con `fen` y `why` en
  cada opción incorrecta («elige el plan / la jugada» sobre una posición).
- Validador: `--level=N` (= `--only=NN-`), `--strict-rules` (solo las reglas A-01/A-04 pasan a error; `--strict` lo
  sigue convirtiendo todo), `--no-engine` (sin Stockfish: estructura + reglas en segundos) y resumen por nivel.
- **M-04** · Los pasos `guess`/`quiz` admiten `objective` (índice desde 0 en `objectives`; el validador comprueba el
  rango). `lessonOutcome` (`src/lib/lessonObjectives.ts`) marca cada objetivo: ✓ si sus ejercicios salieron a la primera (sin fallo ni pista),
  ↻ «Por repasar» si alguno falló, neutro si no hay datos. Sin `objective` en la lección: todo ✓ solo si todo salió a
  la primera; si no, todos neutros. Pantalla final: «🎯 X/Y a la primera» y «Repasar lo fallado (n)», que repite solo
  esos pasos y actualiza los objetivos (el XP no cambia: se da una vez, como antes). Comprobado en el navegador con
  N1-ANA-01 (3/3 → todo ✓; un quiz fallado → 2/3, neutros y botón de repaso) y en e2e.
- 218 tests; lint 0; build OK; `npm run e2e` 31/31 (la de lección ahora falla un quiz y lo repasa).

Avisos actuales (`--no-engine`): N1 A-01 32 · N2 67 · N3 93 · N4 95 · N5 89 (376 en total; correcta = la más larga en
66/89/97/97/91 %). A-04: N3 18 lecciones · N4 23 · N5 15.

### Nota para las sesiones de contenido (N1–N5)
- Comprobar rápido tu nivel: `node scripts/validate-content.ts --level=3 --no-engine` (solo estructura y reglas).
- Antes de dar el nivel por bueno: `node scripts/validate-content.ts --level=3 --strict-rules` (con Stockfish; falla
  si queda algún aviso A-01/A-04). La línea final `N3: A-01 … · A-04 …` debe decir 0 y 0.
- **A-01**: la correcta ≤ 1,3× la incorrecta más larga. Distractores con la misma forma y largo, que sean errores
  típicos reales; vale también acortar la correcta. Que la correcta no sea casi siempre la más larga.
- **A-04** (solo N3–N5): ≥2 pasos `guess` o ≥1 quiz con `fen` y `why` en todas las opciones incorrectas.
- **M-04** (recomendado): pon `"objective": <índice>` en cada `guess`/`quiz` para que la pantalla final marque cada
  objetivo; sin él, una lección con algún fallo no marca ninguno. Cada objetivo debería tener al menos un ejercicio.
- **M-10/B-07**: quitar las referencias a niveles anteriores («en el nivel 1 viste…») y corregir N2-TAC-01.

Pendiente: A-01/A-04 (contenido), M-10 y B-07 (contenido, sesiones por nivel) y rellenar `objective` en las lecciones.
No comprobado en el navegador: el estado ámbar «Por repasar» (ninguna lección usa aún `objective`; cubierto por test).

## Auditoría 14-12 · Fase 2 · N1 (contenido) (2026-12-14)
- **A-01** · Reescritos los distractores de 32 quiz en 27 lecciones (N1-ANA-01/02/03, APE-01/02/05, CAL-02/04/06,
  EST-03/04/05/06, FIN-01/02/04/05/06, MED-01/02/04/05/06, TAC-02/04/05/09): errores típicos con la misma forma y
  largo, y `why` ajustado a cada opción; se acortaron las correctas más largas. N1-APE-02: fuera «6.Cc3» como
  distractor (es una jugada buena; defiende e4).
- **M-04** · `objective` en los 137 pasos `guess`/`quiz` de N1. Objetivos sin ejercicio (quedan neutros): N1-ANA-01
  «importar partidas», N1-FIN-03 obj. 0–1, N1-FIN-06 obj. 1, N1-MED-02 obj. 1, N1-TAC-08 obj. 0.
- **M-10** · N1 no tiene referencias a niveles anteriores; N1-ANA-03 ya no da por vistas «las lecciones anteriores».
- Validador `--level=1 --strict-rules` con Stockfish: 41/41, A-01 0 · A-04 0; correcta = la más larga en 28/61 (46 %,
  antes 66 %). Quedan 2 avisos de motor previos en pasos `guess` (N1-CAL-06 paso 2 …f5 ≈ …Cf6; N1-MED-04 paso 2
  Cd5 ≈ Tfd1). Tests 218/218, lint 0. No recorrido en el navegador.

## Auditoría 14-12 · Fase 2 · N2 (contenido) (2026-12-14)
- **A-01**: reescritos los distractores de 71 quiz de N2 (los 67 avisos, el quiz corregido de N2-FIN-01 y tres que delataban la respuesta con
  «#» o «??»: N2-CAL-06 pasos 1–2, N2-FIN-09). Distractores con errores típicos y el mismo largo; varias correctas
  acortadas; `why` reescrito a juego. Resultado: A-01 0 avisos; la correcta es la más larga en 40/84 (antes 75/84).
- **M-10**: N2-TAC-01 ya no dice «En el nivel 1 viste…»; N2-FIN-06 ya no da por vista la regla del cuadrado.
- **B-07**: N2-TAC-01, éxito de Td5: …Cd6 o …Ad7 defienden, pero la torre las captura allí.
- **Fuera de la lista**: el quiz final de N2-FIN-01 (Re6, Pe5 contra Re8, mueven blancas) decía «tablas» y ganan las
  blancas (Stockfish: mate en 14; el rey en sexta delante del peón gana siempre). Cambiado a Re5, Pe4 contra Re7.
- **M-04**: `objective` en todos los `guess`/`quiz` de N2 salvo 3 que no encajan en ningún objetivo
  (N2-ANA-03 p.4, N2-EST-05 p.5, N2-TAC-08 p.7). Objetivos sin ejercicio (quedan «pendiente»): p. ej. N2-ANA-01 O3,
  N2-APE-01 «h3 y Ab3», N2-FIN-08 «estudio de Réti».
- Validación: `--level=2 --strict-rules` con Stockfish: 46/46, A-01 0 · A-04 0. `npm test` y `npm run lint` en verde.
- Ojo: los quiz con `fen` no se comprueban con el motor (solo los `guess`); el fallo de N2-FIN-01 pasó por eso.

## Auditoría 14-12 · Fase 2 · N5 (contenido) (2026-12-14)
- **M-10**: N5 no tenía referencias a niveles anteriores («a nivel experto» no lo es); nada que cambiar.
- **A-01**: reescritos los 89 quiz avisados (distractores con forma y largo parecidos, errores típicos reales; a veces
  se acortó la correcta). N5 pasa de 91 % a 53 % de quiz con la correcta como opción más larga (60/113).
- **A-04**: 15 lecciones sin práctica suficiente. 12 quiz nuevos «elige la jugada / el plan» sobre una posición, con
  `why` en cada opción (ANA-01…05, CAL-03, EST-03, EST-04, EST-06, EST-07, FIN-05, TAC-06), y `fen` añadido a 3 quiz
  que ya hablaban de una posición (FIN-02 p.2, FIN-03 p.5, FIN-07 p.2). Las afirmaciones de los quiz de jugadas se
  comprobaron a mano con Stockfish (el validador no evalúa quiz). Se reutilizaron posiciones ya validadas de N5.
- **M-04**: `objective` en todos los `guess`/`quiz` de N5. Objetivos sin ejercicio: p. ej. N5-CAL-01 «interposiciones»,
  N5-FIN-03 «pieza menor alejada», N5-FIN-07 «dama contra peón en séptima» (solo explicación).
- Validación: `--level=5 --strict-rules` con Stockfish: 46/46, A-01 0 · A-04 0, sin avisos. `npm test` y lint en verde.
- No revisado en el navegador.

## Auditoría 14-12 · Fase 2 · N4 (contenido) (2026-12-14)
- **A-01**: reescritos los distractores de los 109 quiz de N4 (los 95 avisados y el resto, para repartir largos):
  errores típicos con la misma forma y largo, varias correctas acortadas y `why` a juego. La correcta es la más larga
  en 33/109 (30 %, antes 97 %). Corregidos de paso: N4-EST-01 p.4 (e5/c5 no son casillas que «ningún peón negro pueda
  atacar»: …f6 y …b6 sí) y N4-APE-04 p.4 (preguntaba qué impide …a6 con …a6 ya en el tablero; ahora: qué casilla quita).
- **A-04**: las 23 lecciones avisadas ya tienen un quiz con `fen` y `why` en cada opción: 9 quiz nuevos (ANA-01…05,
  CAL-05, FIN-02, FIN-03, FIN-04) y `fen` en 14 quiz que ya hablaban de una
  posición (CAL-04, CAL-06, EST-06, EST-08, EST-09, EST-10, FIN-05, FIN-07, FIN-09, MED-01, MED-03, MED-04, MED-07,
  MED-08). Las afirmaciones de jugadas (CAL-05 tras Dg8+, FIN-04 …c1=D?, FIN-06 …Rg8, APE-02 tras …Dh4) se comprobaron
  con Stockfish a mano (el validador no evalúa quiz).
- **M-10**: N4-CAL-08 ya no dice «en el nivel avanzado». El título «Ciclo Woodpecker II» se mantiene (está en
  `docs/curriculum.md` y `curriculum.json`, compartidos).
- **M-04**: `objective` en todos los `guess`/`quiz` de N4. Objetivos sin ejercicio (quedan «pendiente»), 29 en 25
  lecciones, sobre todo en APE (p. ej. N4-APE-01 «papel del alfil» y «Chigorin, Breyer y Zaitsev»), FIN-10 y MED-08.
- Validación: `--level=4 --strict-rules` con Stockfish: 57/57, A-01 0 · A-04 0, sin avisos de motor. Tests 218/218,
  lint 0. Las respuestas siguen sin barajarse en la interfaz: en N4 la correcta es la opción 0 en 47/109. No revisado
  en el navegador.

## Auditoría 14-12 · Fase 2 · N3 (contenido) (2026-12-14)
- **A-01**: reescritos los distractores de 94 quiz de N3 (los 93 avisados y uno más): errores típicos con la misma
  forma y largo, varias correctas acortadas y `why` a juego. La correcta es la más larga en 29/106 (27 %, antes 97 %).
- **A-04**: las 18 lecciones avisadas tienen ya práctica suficiente. 7 ejercicios `guess` nuevos validados por el motor
  (ANA-02 …d5 en la Dos Caballos; CAL-03, CAL-05, FIN-02 y FIN-04 con puzzles CC0 de Lichess; MED-04 Cg3; MED-06 a4),
  9 quiz «elige la jugada / el plan» con `fen` y `why` (ANA-01, ANA-03, ANA-04, ANA-05, EST-04, EST-06, EST-07, EST-08,
  FIN-10) y `fen` en 2 quiz que ya hablaban de una posición (FIN-06 p.3, MED-05 p.3). Las jugadas de las opciones de
  los quiz nuevos se comprobaron con Stockfish a mano (el validador no evalúa quiz).
- **M-10**: N3 no tenía referencias a niveles anteriores; nada que cambiar.
- **M-04**: `objective` en todos los `guess`/`quiz` de N3. Objetivos sin ejercicio (quedan neutros), 15: p. ej.
  N3-APE-01 «valorar desarrollo frente a material», N3-FIN-02 «triangulación», N3-MED-05 «alfil a f5 antes de …e6».
- Validación: `--level=3 --strict-rules` con Stockfish: 52/52, A-01 0 · A-04 0. Quedan 2 avisos de motor en guess
  nuevos de plan (MED-04 p.3: Ae3 ≈ Cg3; MED-06 p.3: h3 ≈ a4); el enunciado dice qué pieza o peón mover. Tests
  218/218, lint 0. No revisado en el navegador.

## Auditoría 14-12 · Fase 3: aprendizaje y progresión (2026-12-14)
Todas las incidencias seguían existiendo, salvo la parte de contenido de M-10 (las referencias a niveles anteriores ya
las quitaron las sesiones N1, N2 y N4 de la Fase 2; N3 no tenía).
- **A-03** · `src/lib/whyWrong.ts` (puro, con tests) explica el fallo: la respuesta del rival que lo refuta (mate,
  pieza sin defensa, ataque doble, material perdido o «el rival queda mejor») y la idea de la buena (mate en N, ataque
  doble, pieza gratis, coronación, gana material). Sin motor ve mate en una y piezas colgadas; con motor
  (`features/engine/WhyWrong.tsx`, Stockfish prof. 10, máx. 4 s) da la línea concreta. Sale en puzzles (la idea solo al
  terminar), prueba de nivel, puzzle del día, ejercicios de lección (solo la refutación: no destapa la solución) y
  aperturas (si la jugada fuera de repertorio pierde algo). En el navegador: «Tras Dxc4, el rival juega 35. Txd8+ y
  ataca dos piezas a la vez · La buena era Txd1+…»; en aperturas «Tras e5 pierdes un peón: 2. dxe5 De7 3. Cf3».
- **M-05** · Tarjetas FSRS `lesson:<id>#<paso>` para cada ejercicio `guess` con su primer intento (fallo → Again,
  a la primera → Good). Pantalla nueva `?v=lessonReview` (`features/lessons/LessonReview.tsx`, hasta 8 por sesión) y
  tarea del plan «Repasa N ejercicios de tus lecciones»; cuentan también para los recordatorios.
- **M-02** · `MIN` en `lib/insights.ts`: ≥3 casos por tema táctico, ≥2 mates, ≥40 jugadas por fase, ≥3 ventajas,
  ≥5 posiciones perdidas y ≥5 partidas con reloj; por debajo, ni debilidad ni habilidad. Aviso «Orientativo (N
  partidas)» en el informe y en el foco del plan con menos de 20 analizadas (`RELIABLE_GAMES`).
- **E-02** · Se analizan solas las 20 más recientes al importar (antes 5).
- **M-09** · Resultado de la prueba con margen (± RD, 80–300), «entre Club bajo y Club» si cae en una frontera,
  «Fuerte en / A mejorar» por temas, primera lección recomendada (de tu nivel y de lo que fallaste) y aviso del repaso
  exprés. Sin la pantalla previa cuando se viene de la introducción. Texto coherente con la siembra del rating.
- **M-10** · Repaso exprés: `EXPRESS_REVIEW` en `lib/plan.ts` (6 lecciones clave del nivel anterior para los niveles
  2–5); a quien no eligió el nivel a mano el plan le propone una al día, «Repaso exprés (k/6)», hasta terminarlas.
- **M-06** · Aperturas: «N por aprender» (líneas sin tarjetas) en vez de «todo al día», etiqueta «Nueva», botón
  «Aprender la siguiente» y tarea del plan «Aprende 1 línea nueva» cuando no hay repasos.
- **M-07** · `lib/moveIdea.ts`: idea de cada jugada en el momento de jugarla (desarrolla y controla…, ocupa el centro,
  prepara el fianchetto, enroca, ataca…; heurística propia sin motor), también al fallar («En tu repertorio se juega
  d5: ocupa el centro…»), y enlace a la lección del repertorio dentro del entrenador.
- **M-12** · Puzzle del día en tres franjas por nivel (600–1199 / 1200–1799 / 1800–2399) y retos que empiezan en tu
  rating − 400 (el de puzzles si es fiable o se sembró; si no, el de partidas + 200; nunca bajo el mínimo del modo).
- **(a) «Analizar todas»** · En Partidas: diálogo con el tiempo estimado (≈5 s/partida a prof. 12, «en el móvil puede
  tardar el doble») y el aviso de batería, opción «Solo con el cargador». Analiza de la más reciente a la más antigua
  sin tope, muestra «312 de 1 450» y el tiempo que queda (medido), se pausa y se reanuda; si se cierra la app en marcha,
  sigue al volver a abrirla (`jaque:analyzeAll` en localStorage, no se sincroniza). Con batería ≤15 % sin cargar se
  pausa siempre; con la opción, al desenchufar, y se reanuda solo al enchufar (Battery API).
- **(b) «Tu mejor partida» y M-17** · `gameMerit` en `lib/highlights.ts`: longitud, volatilidad de la evaluación,
  rival frente a tu rating, errores con la partida aún abierta y resultado (extra por remontar), y el porqué («34
  jugadas, remontaste una posición peor contra un 1560»). Mínimo de 20 jugadas propias fuera de teoría
  (`MIN_OWN_MOVES`) para «Tu mejor partida», «Mejor precisión», «mejor rendimiento», los récords de precisión y
  partida más limpia del informe y el logro de precisión.
- e2e: la lección N1-ANA-01 tiene un objetivo sin ejercicio desde la Fase 2 (queda neutro); el test ya lo espera.
  `?v=lessonReview` en el recorrido de vistas.
- 243 tests; lint 0; build OK (precache 77 entradas / 1.077 KiB); `npm run e2e` 32/32.

Comprobado en el navegador: prueba de nivel (fallo explicado con motor y resultado nuevo), plan con repaso exprés,
repaso de lecciones y «Aprende 1 línea», aperturas (por aprender, idea por jugada, fallo explicado, enlace a la
lección), retos («Empieza en puzzles de 820»), puzzle del día («franja asequible») y «Analizar todas» con 30 partidas
de prueba (progreso, pausa, reanudar tras recargar, fin) y «Tu mejor partida». Datos de prueba borrados después.

Pendiente:
- **M-07** contenido: notas escritas a mano por jugada clave (4–6 por línea) en los repertorios; hoy las ideas son
  automáticas. Requiere un campo nuevo en `src/content/repertoires/` y su validación.
- **M-11** resto (plan fijo del día con ✓ y celebración): Fase 4.
- No comprobado: la pausa por batería en un móvil real (la Battery API no existe en Safari ni Firefox: ahí no se
  pausa sola), la velocidad real del análisis en Android y qué hace el WebView con la app en segundo plano (el análisis
  sigue mientras la app está abierta en cualquier pantalla; en segundo plano el sistema puede frenarlo y se retoma al
  volver), y la etiqueta «Orientativo» en pantalla (cubierta por la condición; en la prueba había 30 partidas).

## Auditoría 14-12 · Fase 4: experiencia de usuario (2026-12-14)
Todas las incidencias seguían existiendo (M-11 a medias: la Fase 1 ya refrescaba el plan con `GAMES_EVENT` y cambiaba
el texto de «Analiza tus partidas»).
- **M-11** · Plan fijo del día: `features/plan/todayPlan.ts` guarda el plan en ajustes (`dayPlan`, se sincroniza) y
  solo lo rehace si cambia el día, el nivel o la duración (o al tocar «Ajustar plan»). `planProgress` (en
  `lib/plan.ts`, con tests) marca cada tarea con los XP del día (puzzles, repasos, errores, aperturas; los repasos de
  lecciones aparte) y las lecciones terminadas; dos tareas del mismo tipo se reparten los eventos. Inicio enseña
  ✓, tachado, barra «2/5» por tarea, contador «1/3» y un banner «¡Plan de hoy terminado!»; la celebración (ventana
  de éxito) sale una vez al día al terminar la última tarea, en cualquier pantalla, o al volver a Inicio si la última
  no da XP (elegir repertorio). «Analiza tus partidas» es opcional: no cuenta para terminar.
- **M-13** · Inicio: el plan va primero; luego racha y retos, tus partidas, y el nivel (a la derecha en escritorio, al
  final en móvil). Lecciones: en móvil el tablero queda fijo bajo la cabecera (máx. 38 dvh) mientras salen los
  bocadillos, y cada paso nuevo vuelve arriba (antes empezaba en `scrollY` ≈ 200 con la fila 8 tapada).
- **M-01** · Tarjeta de nivel: la cifra protagonista es el nivel del curso (el mismo del plan) con su nombre y una
  barra de 5; el ≈rating y su fiabilidad pasan a «¿De dónde sale?». Sin estimación también enseña el nivel. Aviso
  al cambiar de nivel solo (`lastLevel`): «¡Subes a Club! Según tu prueba de nivel, juegas mejor…», con antes/ahora;
  no avisa si lo eliges tú.
- **M-08** · La introducción ya no tiene paso de repertorio (3 pasos: nivel, cuentas, objetivo; quien se quedó en el
  paso antiguo sigue en el objetivo). El plan lo propone: en Iniciación tras 6 lecciones (`REPERTOIRE_AFTER`), en el
  resto desde el principio. Jerga: «Fried Liver» fuera de la ficha y de la línea del repertorio de Iniciación
  («aprende a defender f7», «4.Cg5: defiende f7 con …d5»); la lección N1-APE-03 sí lo explica.
- **B-12** · «Repetición espaciada (FSRS)» → «Para que no se te olvide.»
- **M-14** · Progreso: `lib/learning.ts` (con tests) y `gamification/LearningProgress.tsx`: curva del rating de
  puzzles con el cambio en 30 días, «Temas que ya dominas» (≥6 intentos y ≥75 %) y «En camino», y mapa de lecciones
  por nivel y pilar (hechas/total, ✓ al completar). Los intentos de puzzles guardan ahora sus temas (`themes`, campo
  opcional: los anteriores no cuentan para los temas).
- **B-03** · «Puzzle 1202» → «Dificultad 1202».
- **B-04** · Campo de usuario de Lichess/Chess.com a todo el ancho con el botón debajo en pantallas estrechas.
- **B-05** · El campo «Escribe tu jugada» recupera el foco en el puzzle siguiente si se jugó escribiendo hace menos de
  un minuto y el foco no está en otro sitio.
- **B-06** · «✓ ¡Bien, sigue!» visible sobre el tablero (1,6 s) en los puzzles de varias jugadas (`PuzzleSolver`).
- **B-10** · Fin de lección: botón «Siguiente: …» con la primera tarea pendiente del plan de hoy.
- **B-11** · Avisos de XP/objetivo/logros: en móvil sobre la propia cabecera (más compactos), en escritorio arriba a la
  derecha; ya no tapan el título ni los botones de abajo.
- Temas de puzzles agrupados en el selector (Mates, Tácticas, Finales, Ataque y defensa, Fase de la partida, Otros).
- 253 tests; lint 0; build OK (precache 78 entradas / 1.094 KiB); `npm run validate:content` OK; `npm run e2e` 32/32.

Comprobado en el navegador (375×812 y escritorio): introducción de 3 pasos y campo de Lichess entero; Inicio con el
plan arriba; lección con el tablero fijo, vuelta arriba al cambiar de paso y «Siguiente: Elige tu repertorio…» al
terminar; ✓ en la lección sin que el plan cambie; 3/3 con banner y celebración (una vez; no se repite al recargar);
aviso de subida de nivel (Club bajo → Club por la prueba); tarjeta de nivel; Progreso con curva, temas y mapa (sin
desbordar en móvil); «Dificultad 1448»; temas agrupados; en la prueba de nivel, «¡Bien, sigue!» y el foco del campo en
el puzzle siguiente. Datos de prueba borrados después.

Pendiente:
- **M-08** contenido: el repertorio de Iniciación sigue con 13–15 líneas largas (Dos Caballos con …Ca5). La propuesta
  de «3–4 líneas cortas con su porqué» es trabajo de contenido (los repertorios se validan con el motor).
- Si el nivel cambia a mitad del día, el plan se rehace y su celebración ya no sale ese día (solo una al día).
- No comprobado: el plan fijo en dos dispositivos a la vez (se sincroniza como ajuste: gana el último), el aviso de
  nivel al conectar una cuenta real de Lichess (probado con la prueba de nivel), y la posición de los avisos con la
  muesca de un móvil real (usa `safe-area-inset-top`).

## Auditoría 14-12 · Fase 5: rendimiento (2026-12-14)
Nada estaba hecho: la profundidad era 12 fija, una sola pasada, y no había ninguna medición en la app.

Medido aquí (ordenador de 16 núcleos, Chromium sin interfaz, `vite preview`, Stockfish 19 lite, MultiPV 2, partida
de 33 posiciones con mucha táctica):

| Profundidad | ms/posición (media) | peor posición |
|---|---|---|
| 10 | 15 | 39 ms |
| 12 | 32 | 83 ms |
| 14 | 146 | 0,9 s |
| 16 | 646 | 11,8 s |
| 16 con tope de 1,5 s | 338 | 1,5 s (llega a prof. ≥ 13) |

- Motor listo (crear el worker → `readyok`): ~140 ms. Arranque de la app hasta el primer pintado: 66 ms (local, en
  caliente: no representa un móvil).
- **Memoria: cada worker de Stockfish ocupa ~160 MB** (memoria privada del navegador antes/después; el `Hash` 1/16/32
  no cambia nada: es la memoria del WASM). Al cerrarlo se liberan.

Hecho:
- **Profundidad según el dispositivo** (`lib/device.ts`, con tests): gama baja (≤ 4 núcleos o ≤ 2 GB de
  `deviceMemory`) → 10; el resto → 12. Un ordenador potente no sube a 14: cuesta ×4,5 y la profundidad adaptativa ya
  afina lo que importa. Solo es el valor por defecto (`defaultAnalysis()` en `analysisQueue.ts`): quien eligió una
  profundidad la conserva. En el selector, la de este dispositivo sale como «· recomendada».
- **Profundidad adaptativa** (`lib/analyzeGame.ts`, con tests): tras la pasada normal se repasa a prof. 16 (tope de
  1,5 s por posición, `DEEP_MOVETIME_MS`) la posición previa a las jugadas que salieron «Brillante»/«Gran jugada» y a
  las «mejores» con diferencia ≥ 10 % entre las dos líneas (cerca del umbral del 15 %); como mucho 4 por partida, y se
  reclasifica. Solo la de antes: sus dos líneas deciden la clase; repasar también la de después doblaba el coste.
  `Engine.lines` acepta `movetime` (Stockfish para en el primer límite). La revisión guarda `deepDepth` (la menor
  profundidad alcanzada) y `deepPlies`; el informe dice «Stockfish prof. 12 (16 en las jugadas clave)». Sin cambiar
  `REVIEW_VERSION`: las partidas ya analizadas no se repiten. Coste estimado: 0–4 posiciones × ≤ 1,5 s por partida.
- **El motor del análisis por lotes se cierra al acabar** la cola (o al pausarla), en lugar de quedarse vivo: ~160 MB
  menos mientras no se analiza. Volver a crearlo cuesta ~140 ms.
- **Mediciones en la app** (`lib/perf.ts`, con tests; solo en este dispositivo, `localStorage` `jaque:perf`, no se
  envían): arranque (hasta el primer pintado) y DOMContentLoaded, motor listo, por partida analizada segundos,
  posiciones, posiciones repasadas y su tiempo (las 20 últimas), y pico de memoria JS del hilo principal
  (`performance.memory`, solo Chrome; no incluye el worker). Se ven en **Cuenta → Acerca de → «Rendimiento de este
  dispositivo»** (desplegable). «Analizar todas» usa ya los s/partida medidos en este dispositivo (≥ 3 partidas a esa
  profundidad) para la estimación del aviso.
- 263 tests; lint 0; build OK (precache 78 entradas / 1.098 KiB, +4 KiB); `npm run e2e` 32/32.

Pendiente / no comprobado:
- No hay Android a mano: nada de lo anterior está medido en un móvil. Los umbrales de gama, el tope de 1,5 s y el
  máximo de 4 jugadas salen de un ordenador; hay que confirmarlos con las mediciones de abajo.
- No probado contra Stockfish a prof. 20 si el repaso reduce de verdad los falsos «Gran jugada» en partidas reales
  (el test usa un motor falso).
- El motor del tablero de análisis (`getEngine()`, también lo usan «¿Por qué es un error?» y los puzzles de tus
  errores) sigue vivo toda la sesión una vez abierto (~160 MB). Cerrarlo al salir de esas pantallas sería el siguiente
  ahorro; no se hizo para no tocar lo que funciona.
- `secondsPerGame` (tabla de la estimación) no se ha recalibrado: en cuanto hay 3 partidas medidas manda lo medido.

### Mediciones que tiene que hacer el usuario en el móvil (Android de gama media)
Con la app instalada (la de la tienda o `npx cap run android`) y, mejor, recién abierta:
1. **Arranque**: cierra la app del todo, ábrela, ve a Cuenta → Acerca de → «Rendimiento de este dispositivo» y anota
   «Arranque» (repite 3 veces, en frío). Además, con el móvil por USB: `adb shell am start -W -n app.jaque/.MainActivity`
   da `TotalTime` (arranque nativo + WebView).
2. **Motor**: abre Análisis (tablero) una vez y vuelve al panel: «Motor listo».
3. **Análisis por lotes**: con ~20 partidas importadas, «Analizar» (o «Analizar todas» unos 10 min). En el panel:
   s/partida, ms/posición y % de repaso. Anota también la gama que detecta (núcleos, GB) y la profundidad recomendada.
4. **Batería y temperatura**: antes y después de 10–15 min de «Analizar todas» sin cargador, Ajustes → Batería
   (uso de Jaque, %) y la temperatura con `adb shell dumpsys battery` (campo `temperature`, en décimas de °C).
5. **Memoria del worker**: durante el análisis, `adb shell dumpsys meminfo app.jaque` (o el proceso de WebView que
   salga) y anota `TOTAL PSS`; repite con la app quieta en Inicio tras acabar (el worker se cierra: debería bajar
   ~150 MB). Alternativa: `chrome://inspect` en el ordenador → la WebView → Memory.
Con eso se decide: si a prof. 12 pasa de ~15 s/partida o calienta mucho, bajar la gama media a 10 o el tope del
repaso; si el repaso se lleva > 30 % del tiempo, bajar `MAX_DEEP_PLIES`.

## Auditoría 14-12 · Fase 6: idiomas (2026-12-14)
Nada estaba hecho: todo el texto estaba escrito a mano en español y la notación española, fija.

Hecho (6a–6c, y la infraestructura de 6d):
- **i18n propia sin dependencias** (`src/i18n/`): el texto español es la clave, `t('Hola, {name}', { name })`;
  `tk()` marca textos que se traducen después con `t(variable)`. El diccionario inglés (`src/i18n/en/*.ts`, ~1.210
  textos) es un trozo aparte (≈95 KB) que solo se descarga en inglés; si falta una clave, sale el español.
  `main.tsx` espera `loadLang()` antes de importar `App`, así que los `t()` de nivel de módulo ya salen traducidos.
- **Idioma**: detección por `navigator.languages` (es/pt/it/ca/gl/eu → español; cualquier otro → inglés), selector en
  **Cuenta → Apariencia → Idioma** y en la bienvenida; se guarda en `localStorage` (`jaque:lang`) y en `settings`
  (`lang`, se sincroniza: otro dispositivo lo adopta al arrancar). Cambiarlo recarga la página. `<html lang>`, el
  título, la descripción y el manifiesto (`public/manifest-en.webmanifest`, en el precache) siguen al idioma.
  Fechas y números con `Intl` según el idioma (`locale()`, `decimal()`); plurales como claves separadas.
- **Notación por idioma** (`lib/notation.ts`): letras EN/ES/FR/DE/IT/PT; `localSan()` sustituye al antiguo
  `sanToSpanish` en toda la app. «Escribe tu jugada» acepta la notación del idioma, la española y la inglesa (la «R»
  ambigua la decide el idioma). Los textos generados (por qué es un error, idea de la jugada, resúmenes, informe,
  plan, voz del tablero) se reescribieron como frases completas traducibles, sin trocear «el/la».
- **Inglés completo de la interfaz**: pantallas, avisos, logros, nombres de aperturas (los de Lichess en inglés),
  temas de puzzles (`THEME_NAMES_EN`, los nombres de Lichess), errores de red. Incluye el panel de rendimiento de
  Cuenta → Acerca de, «· recomendada» y «16 en las jugadas clave». Un test (`src/i18n/i18n.test.ts`) falla si un
  `t('…')` no tiene traducción, si una traducción pierde `{parámetros}` o si queda texto suelto entre etiquetas JSX.
- **Lecciones traducidas (6d, infraestructura)**: `src/content/lessons-<idioma>/<id>.json` con el mismo esquema; si
  no existe, se enseña la española. El índice lleva los títulos traducidos. Las jugadas dentro del texto pueden ir
  como `{Nf3}` y se muestran con las letras del idioma (`lib/lessonI18n.ts`, con tests). `npm run validate:content`
  comprueba cada traducción contra su original: FEN, jugadas, respuesta, número de opciones y todo lo que no es texto
  idéntico, y marcas `{…}` válidas. Una de muestra: `lessons-en/N1-MED-05.json`.
- 273 tests; lint 0; build OK (precache 106 entradas / 1.190 KiB); `npm run e2e` 32/32; `validate:content` 242/242
  lecciones, 1/1 traducción y 30/30 repertorios.
- Comprobado con Chromium sin interfaz sobre el build (el panel del navegador de la app no estaba disponible):
  navegador en inglés → bienvenida, Inicio, Puzzles, Lecciones, la lección traducida, Aperturas, Análisis, Progreso,
  Logros, Partidas y Cuenta salen en inglés, sin errores de consola; el selector vuelve al español y lo guarda.

Pendiente:
- **`CLAUDE.md`**: cambiar la regla «Textos de la interfaz y del contenido en español» por «español como idioma
  fuente + traducciones (`t('…')` en `src/i18n/`, lecciones en `src/content/lessons-<idioma>/`)». No se hizo: la
  edición de ese fichero quedó bloqueada por permisos en esta sesión.
- **6d, contenido**: solo hay 1 de 242 lecciones en inglés, y la traducción tiene que revisarla alguien que sepa
  ajedrez y hable inglés. Los textos de los repertorios (nombres de línea, ideas) siguen en español.
- **6e**: más idiomas (las letras de FR/DE/IT/PT ya están; falta su diccionario), ficha de la tienda, política de
  privacidad en inglés (`content/privacy.ts` y `public/privacidad.html` siguen en español) y textos de
  `send-reminders` (la función de Supabase manda los avisos push en español).
- Mensajes para desarrolladores sin traducir a propósito: los del validador y del esquema (`lib/lesson.ts`,
  `lessonRules.ts`, `repertoire.ts`), errores internos y el informe de errores.

No comprobado:
- La app Android (Capacitor) en inglés, el cambio de idioma sincronizado entre dos dispositivos reales y la
  notificación push en inglés.
- El inglés no lo ha revisado un nativo; los términos de ajedrez siguen el uso de Lichess (fork, pin, skewer…).

## Fase 5 · mediciones en Android real (2026-12-14)
Xiaomi Poco F3 (M2012K11AG): Snapdragon 870, 6 GB (la WebView ve 8 núcleos y `deviceMemory` 4 → gama media →
prof. 12, bien detectado), Android 13, WebView 159. APK debug de `main` (fases 1–6) instalado con `adb install -r`
(conserva los datos: 52 partidas, todas analizadas).

| Medida | Resultado |
|---|---|
| Arranque nativo (`am start -W`, `TotalTime`) | 1,9 s en frío; 1,0–1,2 s después |
| Arranque de la app (en la app, hasta el primer pintado) | 200–350 ms |
| Motor listo | 3,7 s la primera vez (descarga y compilación del WASM); 0,3 s después |
| Prof. 10 / 12 / 14 (233 posiciones de 3 partidas suyas) | 23 / 102 / 683 ms por posición de media (máx. 0,2 / 2,5 / 5,6 s) |
| Prof. 16 con tope de 1,5 s | 1,13 s por posición; llega a prof. ≥ 14 |
| Partida media (67 posiciones) a prof. 12 | ~6,8 s; el repaso (antes) +3,6 s (+53 %) |
| Memoria (RSS) durante el análisis | proceso de la app ~117–127 MB; proceso de la WebView (renderer + worker) ~205–240 MB |
| Temperatura de la batería | 30,0 °C sin cambios (no hubo análisis sostenido; ver abajo) |

- **Ajuste hecho** (`deepLimits` en `lib/device.ts`, con tests): en sus 49 partidas había 3,2 candidatas al repaso por
  partida y 26 llegaban al tope de 4; la mayoría eran «mejores» cerca del umbral, no «Gran jugada»/«Brillante»
  (2,3 por partida). En el móvil solo se repasan las «Brillante»/«Gran jugada», como mucho 3 (≈ +30 % en vez de
  +53 %). En el ordenador sigue igual. La profundidad por defecto **no cambia**: 6,8 s por partida a prof. 12 es
  razonable (1 000 partidas ≈ 2 h) y la prof. 10 pierde precisión; el tope de gama baja (10) sigue igual.
- **En segundo plano, «Analizar todas» no avanza.** Con la app en segundo plano (y luego con la pantalla bloqueada) se
  analizaron 2 partidas en 10 min: Android congela la WebView y su worker (una búsqueda «de 1,5 s» midió 546 s). No
  es un fallo de la cola: al volver a primer plano sigue donde iba. Para analizar en segundo plano haría falta un
  servicio en primer plano nativo (Capacitor plugin + notificación persistente); queda como propuesta. Mientras, el
  aviso de «Analizar todas» podría decir «con la app abierta».

### Segunda tanda (APK con el repaso ligero, app en primer plano)
- **Análisis seguido** (20 partidas reales, ~5 min, «Analizar todas» con la app abierta): 15,3 s por partida de media
  (mediana 13 s; 76 posiciones), **178 ms por posición dentro de la app** (frente a 102 ms del motor a solas: el
  resto es la propia app — chess.js por posición, guardar en IndexedDB y repintar el progreso) y el repaso
  1,6 posiciones por partida a 1,1 s = **12 % del tiempo** (antes del ajuste, ~35 %). 1 000 partidas ≈ 4 h.
- **Temperatura**: batería de 28,0 a 34,0 °C; CPU (núcleos grandes) 47–57 °C sostenidos durante el análisis, con un
  pico de 63–68 °C al empezar, y ~39 °C al acabar. **Memoria (RSS)**: proceso de la WebView (renderer + worker)
  245–307 MB durante el análisis y 165–210 MB al terminar (el worker se cierra: −80/−100 MB); proceso de la app
  118–146 MB. **Batería**: el móvil estaba cargando de verdad (al 9–15 %), así que no hay % gastado; `batterystats`
  (con desenchufado simulado) da 7 min 35 s de CPU en 7 min: un núcleo al 100 % todo el rato. El consumo en mAh no
  se puede medir con el cargador puesto.
- **Pausa por batería**: con desenchufado simulado al 10 %, termina la partida en curso y se pausa (estado
  `battery`); al «enchufar» (`dumpsys battery set usb 1`) se reanuda solo en < 1 s. Bien. Detalle: si se recarga la
  app estando pausada por batería, la pantalla dice «en pausa · faltan N» con «Reanudar», pero ya no el motivo
  (el aviso vive en memoria).
- **Profundidad por defecto: no se cambia.** 15 s por partida en un Snapdragon 870 es el límite que se marcó; en un
  móvil más flojo será más. Si llegan quejas de lentitud, la primera palanca es el sobrecoste de la app (178 frente a
  102 ms por posición), no la profundidad.

Pendiente tras las pruebas:
- Segundo plano: Android congela la WebView y «Analizar todas» no avanza (ver arriba). Propuesta: servicio en primer
  plano nativo, o decir en el aviso «con la app abierta».
- Recortar el sobrecoste de la app por posición (~75 ms): menos `set({ partial })`, sin `new Chess()` por posición.
- Guardar el motivo de la pausa (batería) para enseñarlo también tras recargar.
- El consumo de batería en mAh: medirlo sin cable (p. ej. 15 min de análisis y mirar Ajustes → Batería).

Estado del móvil tras las pruebas: el usuario lo reinició (eso deshizo la batería simulada); al acabar,
`dumpsys battery reset`, «Pantalla activa» desactivada (`stay_on_while_plugged_in 0`) y sin redirecciones de adb.
Datos de Jaque devueltos desde la copia: las 52 revisiones; fuera las 13 tarjetas y los 13 puzzles de errores que
creó el reanálisis, y las 7 tarjetas de apertura que marcó para repaso, como estaban. «Analizar todas» desactivado.
Las mediciones de rendimiento de la app (`jaque:perf`) se quedan con las de la prueba.

## Transformación integral · Fase 0: reconocimiento y plan (2026-12-14)
- Nueva carpeta `docs/jaque-improvement/` (plan maestro, inventario, incidencias `JQ-nnn`, sistema de diseño,
  decisiones, pruebas, progreso y `NEXT_SESSION.md`). Es la memoria de la transformación; aquí solo el resumen.
- Línea base: 274 tests, lint 0, `tsc` 0. Siguen abiertas: 71 lecciones sin ejercicio de tablero, 40 % de quiz con la
  correcta como opción más larga, notas por jugada en repertorios, sustituir la mascota del caballo.
- Siguiente: Fase 1 (estabilidad), empezando por revisar la fusión de cada registro sincronizado (JQ-018).

## Transformación integral · Fase 1: estabilidad (2026-12-14)
- JQ-018: la sync perdía progreso con dos dispositivos en tarjetas FSRS (un fallo lo borraba un «bien» posterior),
  en el plan de hoy (lo sustituía el que generaba el otro al abrirse) y en la fecha de los logros. Fusiones nuevas en
  `lib/syncSpecs.ts` (`mergeCard`, `mergeSetting` para `dayPlan`, `mergeAchievement`), solo cuando los dos lados
  cambiaron; las copias no fusionan tarjetas. Revisión de cada registro en `jaque-improvement/PROGRESS.md`.
- JQ-012: el motivo de la pausa por batería se guarda y se ve tras recargar; si al abrir ya carga, se reanuda.
- Recorrido de las 17 vistas con perfil limpio y atrás/adelante, sin errores; corregido el título de pestaña de la
  prueba de nivel y del repertorio (JQ-019). 280 tests, lint 0, build y e2e 32/32 ✅.
- Sin probar: PWA sin conexión, login real y dos dispositivos reales (JQ-014). Siguiente: fase 2 (motor y puzzles).

## Transformación integral · Fase 2: motor y puzzles (2026-12-14)
- 33 tests de reglas (`lib/chessRules.test.ts`); `gameStatus` con motivo de tablas. «Practica contra un rival» ya
  detecta la triple repetición y dice por qué son tablas (JQ-020).
- `npm run check:puzzles`: 0 errores nuestros en 66 985 puzzles; 67 posiciones repetidas (se deduplican al generar)
  y 20 ratings < 400 en la franja extrema, por diseño (JQ-005).
- Selector de temas con «Más comunes» y sin recuentos (JQ-008); el repaso de puzzles no se queda vacío por una
  tarjeta sin puzzle (JQ-021). 319 tests, lint 0, build ✅. Siguiente: fase 6a (propuestas de entrenador y paleta).

## Transformación integral · Fase 6a: sistema de diseño y entrenador (2026-12-14)
- Paleta «Nocturno» elegida por el usuario: noche violácea, lima eléctrica, magenta y un color por pilar;
  Space Grotesk + Inter. Detalle en `docs/jaque-improvement/DESIGN_SYSTEM.md`.
- Adiós al caballo: `Coach` con tres entrenadores elegibles en Apariencia (Vera, Marco, Alex) y 7 expresiones.
  321 tests, lint 0, build ✅. Siguiente: fase 3.

## Transformación integral · Fase 3a: contenido (2026-12-14)
- Las 17 lecciones N3 sin ejercicio de tablero tienen ya uno (18 `guess` nuevos, validados con Stockfish).
- Repertorio de Iniciación: de 64 a 22 líneas cortas (JQ-004). Repertorios con notas por jugada clave (`notes`,
  JQ-003): validadas y mostradas por el entrenador en aperturas; escritas las de N1.
- `scripts/probe-position.ts` para diseñar ejercicios. 323 tests, lint 0, build ✅. Siguiente: 3b (N4 + notas N2).

## Transformación integral · Fase 3b: contenido (2026-12-14)
- Las 22 lecciones N4 sin ejercicio de tablero tienen ya uno (`guess` validados con Stockfish).
- Notas por jugada clave en los 5 repertorios N2. 323 tests, lint 0, build ✅. Siguiente: 3c (N5 + N1/N2 + notas N3).

## Transformación integral · Fase 3c: contenido (2026-12-14)
- Las 32 lecciones restantes sin ejercicio de tablero (N5, N2, N1) tienen ya uno: 0 de 242 sin `guess` (JQ-001).
- Notas por jugada clave en los 6 repertorios N3. 323 tests, lint 0, build ✅. Siguiente: 3d (distractores de quiz
  y notas N4–N5).

## Transformación integral · Fase 3d: contenido (2026-12-15)
- JQ-002: distractores reescritos en 126 quiz de N5, N1 y N2; la correcta ya no es la opción más larga en N5 (0 %),
  N1 (2 %) ni N2 (1 %). Total 190 → 64 de 473 (quedan N3 y N4).
- JQ-003 cerrada: notas por jugada en los 14 repertorios N4–N5 (194). 323 tests, lint 0, build ✅. Siguiente: 3e.

## Transformación integral · Fase 3e: contenido (2026-12-15)
- JQ-002 cerrada: distractores reescritos en 62 quiz de N3 y N4; la correcta es la opción más larga en 2 de 473 quiz
  (0,4 %; ambos de una palabra). La regla A-01 del validador pasa a «nunca estrictamente la más larga».
- Fase 3 (contenido) terminada. 324 tests, lint 0, build ✅. Siguiente: Fase 4 (análisis).


## Transformación integral · Fase 4: análisis (2026-12-15)
- Con mate en contra inevitable, la jugada sale «Inevitable» y no «Mejor» (no cuenta para la precisión).
- «Estudia a un rival» solo da consejos con ≥ 8 partidas con ese color; el motor compartido se cierra tras 60 s sin uso;
  aviso en Android de que «Analizar todas» solo avanza con la app abierta. Chess.com probado con la API real
  (`npm run check:chesscom`). 329 tests, lint 0, build ✅. Siguiente: Fase 5 (onboarding, plan, gamificación).

## Transformación integral · Fase 5: onboarding, plan y gamificación (2026-12-15)
- Un fallo en menos de 3 s ya no da XP ni mantiene la racha; si el plan de hoy se rehace (nivel o ajustes), se
  conserva lo hecho y la celebración sigue a tu alcance.
- Con Lichess/Chess.com conectado ya no se invita a conectar: se ve «Conectado como X». 336 tests, lint 0, build ✅.
  Siguiente: Fase 6b (Inicio, Plan, Lecciones).

## Transformación integral · Fase 6b: Inicio, Plan y Lecciones (2026-12-15)
- Pilares con glifo SVG y color propio (adiós ⚔️🧠👑…); el entrenador sustituye a emojis en saludo, foco del plan y
  plan terminado; tareas del plan con icono y color por tipo y barra segmentada; Lecciones con anillo de avance,
  héroe con brillo del pilar y número en su color. Conectado = píldora «✓ usuario · sitio»; «Tu nivel» sin partidas
  ya no dice «mientras analizamos». 336 tests, lint 0, build ✅. Siguiente: Fase 6c (Puzzles, Aperturas, Partidas).

## Transformación integral · Fase 6c: Puzzles, Aperturas y Partidas (2026-12-15)
- Kit `ui/kit.tsx` (pestañas con glifo, entrenador con bocadillo, tarjeta héroe). Tablero «Nocturno» por defecto
  (lavanda/violeta, marcas lima y magenta). Puzzles, Del día y Retos en magenta táctico con el entrenador y sin emojis;
  Aperturas en verde con barra de avance; Partidas en azul con pestañas e iconos. 336 tests, lint 0, build ✅.
  Siguiente: Fase 6d (Progreso, Logros, Cuenta/Ajustes, Onboarding).

## Transformación integral · Fase 6d: Progreso, Logros, Cuenta y Onboarding (2026-12-15)
- Medallas con glifo por familia (adiós emojis de logros); Progreso con héroe de racha y entrenador; Logros con
  tarjeta héroe; onboarding visual (losetas por nivel, objetivo con llamas, una línea por paso); prueba de nivel y
  repertorio con el kit; selector de temas de Puzzles en losetas; Ajustes con glifo por sección. 336 tests, lint 0,
  build ✅. Siguiente: Fase 7 (seguridad, rendimiento, accesibilidad).

## Transformación integral · Fase 7: seguridad, rendimiento y accesibilidad (2026-12-15)
- CSP y RLS revisadas (bien); migración `0007_harden_functions.sql` y secreto del cron en tiempo constante (sin
  aplicar en Supabase); `npm audit` de producción 0; privacidad en inglés; contraste «Nocturno» corregido (54 fallos →
  0 en 13 pantallas × 2 temas). 337 tests, lint 0, build ✅. Siguiente: Fase 8 (integración).


## Transformación integral · Fase 8: integración y auditoría final (2026-12-15)
- e2e 32/32 (corregido un desborde de Análisis a 375 px y una prueba desfasada), onboarding auditado con perfil nuevo
  (1 contraste corregido), recorrido móvil/escritorio sin errores. 337 tests, lint 0, build ✅. **Transformación
  terminada**; lo pendiente del usuario (migración 0007, logo, dos dispositivos, Android) y las limitaciones están en
  `docs/jaque-improvement/NEXT_SESSION.md`. Nada desplegado.

## Tras la transformación: logo, Supabase, web y Android (2026-12-15)
- Logo e iconos nuevos «Nocturno» (rey lima con el «+» magenta del jaque): `scripts/build-logo.ts` genera las maestras
  en `assets/logo/`; `make-icons.ts` + `capacitor-assets` el resto (web, PWA, Android, notificación). Sustituye al caballo.
- Supabase: migración 0007 aplicada en producción (comprobado `proacl`: solo postgres y service_role);
  `send-reminders` redesplegada (sin secreto → 401).
- Web: push a `main`; Cloudflare publicó la versión (comprobado el favicon nuevo en `jaque-9e3.pages.dev`).
- Android: APK debug compilado e instalado con `adb install -r` (Success). No visto en pantalla: el móvil estaba bloqueado.

## Mejora continua · Etapa 1: investigación de mercado y propuestas (2026-12-15)
- Investigadas Chess.com, Lichess, Chessable, Chessbook, ChessTempo, Listudy, Aimchess, DecodeChess, Chess King,
  ChessBase/Fritz, Duolingo Chess, Magnus Trainer, Noctie/Maia, apps de visualización, Lucas Chess y ChessDojo
  (`docs/jaque-improvement/COMPETITIVE_RESEARCH.md`, con fuentes). 19 propuestas (A 5 · B 6 · C 4 · D 4) y 12 mejoras
  pequeñas en `FEATURE_IDEAS.md`; estado en `APPROVAL_BACKLOG.md`. Sin cambios de código. Siguiente: esperar la
  aprobación del usuario.

## Mejora continua · I1: Jugar contra el entrenador + Juega esta posición (2026-12-15)
- Nueva sección «Jugar» (barra inferior y lateral): 5 rivales por nivel que eligen jugada por MultiPV con pérdida
  tolerada (`lib/bot.ts`), color, ayudas (aviso de peligro, pista, deshacer), tablas y rendición; la partida se guarda
  como propia (`source: 'jaque'`) y se analiza sola. MEJ-003: botón «Juega esta posición» en Análisis y lecciones.
  Detalle en `docs/jaque-improvement/IMPLEMENTATION_LOG.md`. Siguiente: I2.

## Mejora continua · I2: ¿Y si…? Explorar variantes (2026-12-15)
- En la revisión de una partida se mueven las piezas de ambos bandos: cada jugada probada recibe su insignia (mismos
  umbrales que el análisis), un veredicto corto, flecha de la mejor si es «buena» o peor y de tu mejor respuesta tras
  la del rival; «Respuesta del rival» opcional. Ramas guardadas en Dexie; Análisis ya no borra lo posterior al jugar en
  medio. Detalle en `docs/jaque-improvement/IMPLEMENTATION_LOG.md`. Siguiente: I3.

## Mejora continua · I3: Prácticas jugables N1–N2 (2026-12-15)
- Nuevo paso de lección `play`: juegas la posición contra el motor a fuerza completa con un objetivo (mate, ganar,
  coronar, tablas); si fallas, el entrenador señala la jugada crítica y reintentas desde ahí. Superadas → repaso FSRS.
  Pestaña «Prácticas» en Lecciones; 15 prácticas en las lecciones FIN de N1–N2 (validadas con Stockfish).
  Detalle en `docs/jaque-improvement/IMPLEMENTATION_LOG.md`. Siguiente: I4.

## Mejora continua · I4: Prácticas N3, Remata tu ventaja y Ruta del nivel (2026-12-15)
- 10 prácticas `play` nuevas en las lecciones FIN de N3 (NEW-002 completa). «Remata tu ventaja»: posiciones de tus
  partidas no ganadas en las que ibas ≥ +3, para jugarlas hasta ganar (FSRS, Informe y plan diario). «Ruta del nivel»:
  anillos de requisitos en Inicio y Progreso. Detalle en `docs/jaque-improvement/IMPLEMENTATION_LOG.md`. Siguiente: I5.

## Mejora continua · I5: Visión del tablero y Tácticas a ciegas (2026-12-20)
- «Visión» en Puzzles: cuatro minijuegos de 60 s con récords y medallas, mapa de las casillas que más fallas y repaso;
  calentamiento en el plan de N1. «A ciegas» como 4.º modo de Retos (desde N3): «Ver lejos» (k = 1…3) y «Memoria»,
  con rating propio y tablero fantasma. Detalle en `docs/jaque-improvement/IMPLEMENTATION_LOG.md`. Siguiente: I6.

## Mejora continua · I6: Puzzles, buscador de lecciones y ¿Cuál no pierde? (2026-12-20)
- Puzzles: «Últimos» (50 intentos con «Repetir»), «Entrena tu tema más flojo» y temas con enlace a su lección.
  Buscador en Lecciones. «¿Cuál no pierde?» en Tus errores (tus errores + 315 posiciones de puzzles precalculadas,
  rachas). Detalle en `docs/jaque-improvement/IMPLEMENTATION_LOG.md`. Siguiente: I7.

## Mejora continua · I7: mejoras pequeñas MEJ-004…012 (2026-12-20)
- Compartir FEN/PGN (Análisis y partidas), tope de repasos al día (Cuenta → Entrenamiento), resumen al terminar el
  plan, atajos de teclado con ayuda `?`, confirmar jugada (opción), frases del entrenador variadas y «Continuar: paso
  X de Y» en Inicio. Detalle en `docs/jaque-improvement/IMPLEMENTATION_LOG.md`. Siguiente: A1 (auditoría de I1–I7).

## Mejora continua · A1: auditoría de I1–I7 (2026-12-20)
- Auditoría selectiva del código de I1–I7: e2e actualizados (+7 vistas nuevas), copia de seguridad con `visionStats`,
  «Borrar datos» quita la partida a medias, «Descargar todo» guarda `safe-moves.json`, errores de Dexie capturados en
  variantes y contraste/tamaño corregidos en 5 sitios. Todo «Verificada». Detalle en
  `docs/jaque-improvement/MODIFIED_SCOPE_AUDIT.md`. Siguiente: I8.

## Mejora continua · I8: Huecos del repertorio (2026-12-20)
- Aperturas enseña lo que te juegan y no tienes (contado al analizar partidas, tabla `repReplies` en la copia de
  seguridad) con «Añadir respuesta» (mejor jugada del motor + nombre del libro), anillo de cobertura por repertorio y
  tope de crecimiento por nivel. Detalle en `docs/jaque-improvement/IMPLEMENTATION_LOG.md`. Siguiente: I9.

## Mejora continua · I9: Glosario enlazado y Voz del entrenador (2026-12-20)
- 96 términos (`content/glossary.json`, validados) marcados en las lecciones con hoja inferior y buscador en
  Lecciones; altavoz del entrenador y anuncio opcional de jugadas con la voz del sistema (no hay en la WebView de
  Android). Detalle en `docs/jaque-improvement/IMPLEMENTATION_LOG.md`. Siguiente: I10.

## 2026-12-20 — Mejora continua I10
NEW-010 «Adivina la jugada del maestro»: 10 partidas clásicas (N3–N5) en Lecciones → Maestros, validadas con Stockfish. Siguiente: I11.

## 2026-12-20 — Mejora continua I11
NEW-013 «Retos semanales temáticos»: tema de la semana (punto débil o rotación por pilares) con 4 misiones como
anillos dentro de la tarjeta del plan y medalla de temporada en Logros; sin castigo ni efecto en la racha. Siguiente: I12.

## 2026-12-20 — Mejora continua I12
NEW-014 «Rival humano»: Maia-1 (GPL-3, 1,3 MB por nivel) con inferencia propia en TypeScript; opción «Estilo:
Humano» en Jugar, descarga bajo demanda y en «Descargar todo», y vuelta al rival actual si falla. Siguiente: I13.

## 2026-12-20 — Mejora continua I13
NEW-015 «Estadísticas de apertura»: barras victorias/tablas/derrotas y jugada favorita de personas de tu franja en
el entrenador de aperturas y en los huecos del repertorio. Datos precalculados (`npm run data:explorer`) de 3,8 M
partidas de la base abierta de Lichess (CC0; la API del explorador pide sesión), 5 JSON por nivel (22–58 KB
comprimidos), sin conexión. Fuente en `docs/explorer-data.md`. Siguiente: auditoría A2 (I8–I13).

## 2026-12-20 — Mejora continua A2
Auditoría de I8–I13: 6 fallos corregidos (contraste de las barras humanas y del marcador de Maestros, Maestros sin
motor, recuento de huecos tras borrar/restaurar, una sola red de Maia en memoria, licencias en «Acerca de») y e2e
nuevo `e2e/improve.spec.ts`. NEW-009…015 «Verificada»: **plan I1–I13 completo**. Pendiente del usuario: Maia y voz
en Android real. Detalle en `docs/jaque-improvement/MODIFIED_SCOPE_AUDIT.md`.

## Análisis de partidas — Fase 0: planificación ✅ (2026-12-20)
- Plan y diagnóstico en `docs/plan-analisis.md` (fases 1–5: investigación, banco de pruebas, nuevo motor de
  clasificación, presentación, calibración).
- Causas localizadas en `src/lib/review.ts`: `hangingValue` cuenta atacantes clavados (brillantes falsos);
  «Inevitable» = mate en contra en vez de «una sola jugada legal»; detección de sacrificio demasiado estrecha.
- Siguiente: Fase 1 (investigación a fondo de Chess.com y demás apps).

## Diversión y motivación — Fase 0: planificación ✅ (2026-12-20)
- Plan en `docs/plan-diversion.md` (fases 1–9: investigación de incentivos, dirección visual a elegir, sistema de
  diseño y «jugosidad», mapa de lecciones con cofres y jefes, pantalla de recompensa y combos, repaso que engancha,
  niveles y desbloqueables, resto de pantallas, auditoría en móvil).
- Diagnóstico: las mecánicas ya existen (XP, racha, logros, retos); fallan la paleta apagada, las listas de texto,
  la falta de un camino visible, de un momento de recompensa al terminar y de sonido, y un repaso sin gancho.
- El icono queda fuera: lo aportará el usuario.
- Siguiente: Fase 1 (investigación de incentivos con deep-research).

## Diversión y motivación — Fase 1: investigación de incentivos ✅ (2026-12-20)
Hecho:
- `docs/investigacion-motivacion.md`: literatura (autodeterminación, sobrejustificación, recompensa variable, rachas,
  metaanálisis, «juice», patrones oscuros), catálogo de 41 mecánicas por bucle (corto, medio, largo, repaso, social y
  retorno), cada una con fuentes y recomendación Sí / No / Adaptado, impacto, coste y fase; tabla priorizada;
  13 puntos muertos de Jaque y preguntas abiertas. Hecho con deep-research (notas fuera del repo); no repite
  `docs/jaque-improvement/COMPETITIVE_RESEARCH.md`.
- Recorrido de usuario nuevo a 375 px (origen limpio): puntos muertos principales: onboarding sin primera jugada,
  aciertos sin XP ni combo, fin de lección plano con «Repasar lo fallado» como botón principal, bloque «4 puzzles»
  sin contador ni final, objetivo diario y primer día de racha sin celebración (solo un aviso pequeño), +XP de
  puzzles invisible y −rating de «Ver solución» más visible que el premio, Lecciones como lista.

Decisiones (propuestas para las fases siguientes):
- Prioridad alta y coste bajo: feedback ligado al acierto, combo por precisión (no por velocidad), estrellas a la
  primera, celebración a pantalla completa de hitos, bloques finitos con contador, tope diario de repaso y racha
  indulgente con protectores ganados.
- «No»: vidas/energía, tienda de gemas, ruleta/cofres aleatorios opacos, potenciadores de XP, ligas con rivales
  simulados, apuesta de racha, reinicios a cero, avisos de culpa y premiar la velocidad.
- XP como información de progreso, no como pago; cofres con contenido visible o fijo.

Pendiente (decide el usuario, ver «Preguntas abiertas» del informe): competición en la Fase 7 (se recomienda el
fantasma de uno mismo), cofres con contenido visible, pausa automática de racha, saltar unidades con prueba, qué
oculta un «modo tranquilo» y si «Ver solución» debe seguir restando rating.
- Siguiente: Fase 2 (dirección visual; la sesión se detiene a esperar la elección del usuario).
- Referencia de Chess.com: `scripts/fixtures/chesscom-reviews.json` — 13 partidas propias revisadas (923 jugadas) con la
  clase y la evaluación de Chess.com por jugada, leídas de la interfaz (plan gratuito: 12 revisiones no se abren).
  Hallazgos: la clase nueva es «Complicado»; «Forzado» = única jugada legal (24/24); 19 «Genial», 1 «Brillante».
  `chesscom-games-2026-12.json` es el archivo de la API pública (PGN). Base del banco de pruebas de la Fase 2.

## Diversión y motivación — Fase 2: dirección visual ✅ (2026-12-20)
Hecho:
- `docs/propuestas-visuales/index.html` (HTML autónomo; abrir en el navegador): 3 direcciones, cada una con
  sistema (paleta por pilar, tipografía, iconos rellenos, botones, estilo de animación con «Reproducir animaciones»)
  y 4 maquetas a 360 px: Inicio, mapa de lecciones, fin de lección y puzzle. Tabla comparativa al final.
  - **A · Recreo**: claro y saturado; Baloo 2 + Nunito; botones gruesos con sombra 3D que se hunde; rebote elástico.
  - **B · Arcade neón**: negro con rejilla y neón por pilar; Chakra Petch + Inter; esquinas cortadas, nodos
    hexagonales; destellos y barrido de luz. Conserva el fondo oscuro y la lima actuales.
  - **C · Cuaderno**: papel cálido con contorno de tinta; Fraunces + Nunito; botones tipo pegatina; mapa como
    paisaje (colinas, río, castillo-jefe); sello que se estampa y confeti de papel.
- Las maquetas incluyen los momentos que pedía la Fase 1: XP y estrellas al terminar, dominio que sube, objetivo
  diario cumplido, racha semanal, 3 misiones con cofre, nodo agrietado y dominado, cofre con contenido visible,
  jefe de unidad, contador 2/4 y combo ×N en puzzles, entrenadora visible y barra inferior de 4 pestañas.
- Tablero con las piezas cburnett de chessground (las de la app). Revisado en el navegador.

Decisiones:
- Las fuentes de la maqueta se cargan de Google Fonts (sin conexión cae a fuentes del sistema); en la app irían
  con @fontsource, como hoy.
- Iconos y entrenadora en SVG hechos a mano; en C haría falta más ilustración (SVG o imágenes del usuario).

Ronda 2 (2026-12-20, tras la primera opinión del usuario):
- Finalistas **B y C**; A descartada (sigue en la página, al final). Pidió iconos y botones menos simples y planos.
- Iconos detallados (`richIcon` en la maqueta): base + sombra interna + brillo + detalles propios (gemas en la
  corona, herrajes y cerradura en el cofre, núcleo en la llama, páginas en el libro…). B: degradado, filo claro y
  halo; C: contorno de tinta y sombra desplazada tipo pegatina.
- Botones: B con base 3D del mismo corte, filo de luz, rayado y destello que barre, y chapa con icono; C tipo
  pegatina con costura, barniz, sombra interior y sombra de tinta. Nodos del mapa con relieve (B: hexágono con aro
  de neón y cara oscura; C: brillo y aro interior).

Pendiente:
- **El usuario elige B, C o una mezcla de las dos.** Hasta entonces no empieza la Fase 3.

## Diversión y motivación — Fase 3: sistema de diseño y «jugosidad» ✅ (2026-12-20)
Hecho:
- **Dos temas** que sustituyen a «Nocturno»: **Arcade neón** (`arcade`, oscuro) y **Cuaderno** (`cuaderno`, papel
  claro). `src/ui/theme.ts` (`useTheme`, `setTheme`, `migrateTheme`); tokens `light-dark(Cuaderno, Arcade)` en
  `src/index.css` (grises, marca, error, pilares, oro, formas, sombras, tablero, fondo con rejilla o motas) y estilo
  por tema de `.card`, `.btn`, `.btn-primary`, `.chip` y el tablero. Fuentes @fontsource: Chakra Petch + Inter (B),
  Fraunces + Nunito (C); Space Grotesk retirada. Barra del navegador y manifiesto en `#07060f`.
- **Migración**: cualquier valor guardado de Nocturno (claro, oscuro, sistema) pasa a Arcade al arrancar, sin preguntar
  (test en `theme.test.ts`; probado en el navegador con `jaque:theme=light`).
- **Selector con vista previa** (`src/ui/ThemePicker.tsx`, miniatura de cada tema con entrenador, estrellas, tablero y
  botón): en la bienvenida («Elige tu estilo») y en Ajustes › Apariencia (sustituye a Claro/Oscuro/Sistema). El color de
  tablero «Nocturno» pasa a «Del tema».
- **Iconos detallados** `RichIcon` (20 iconos de la maqueta, variante por tema) y **marco del entrenador** en
  `Coach.tsx` (B aro de neón con arcos y piloto; C disco de papel con tinta; el aro cambia con el gesto).
- **Kit de juego** (`src/ui/game.tsx`, CSS `.g-*`): `GameButton` (B y C como la maqueta), `GlowBar`, `XpCounter`,
  `StarBadge`, `Chest` (contenido visible), `ComboBadge`; confeti y «+XP» volador en el motor.
- **Motor de feedback** `src/ui/juice.ts`: `juice(evento)` para tap, acierto, fallo, combo, XP, estrella, nivel y
  cofre → sonido sintetizado (`sfx.ts`, timbre por tema, combo que sube de tono), vibración y animación;
  `confetti()` (canvas-confetti) y `flyXp()`. Respeta movimiento reducido y los ajustes «Sonidos (jugadas y premios)» y
  «Vibración» (nuevo, `jaque:haptics`; también lo respeta `buzz`). Tests en `juice.test.ts`.
- **Muestra interna** `/?v=kit` (`src/features/kit/KitPage.tsx`, sin enlace): temas, botones, iconos, entrenador con sus
  7 gestos, barras, XP volador, estrellas, cofre, combo y todos los eventos del motor. Revisada a 375 px en los dos temas
  (cofre, combo ×4, +15 XP que llega al contador, bienvenida y Ajustes); sin errores en la consola.
- `docs/jaque-improvement/DESIGN_SYSTEM.md` reescrito (Nocturno queda como historia). Créditos de fuentes y confeti en
  Acerca de. Textos nuevos traducidos (`src/i18n/en/diversion3.ts`).
- 516 tests, lint sin avisos y build OK.

Decisiones:
- Sin modo claro/oscuro aparte: el tema decide el esquema. `dark:` de Tailwind = Arcade.
- En Cuaderno la marca es `#c4481e` (el `#e5643a` de la maqueta no llega a 4,5:1 como texto); los pilares se oscurecieron
  hasta ≥ 3:1 sobre papel. El botón de juego de C sí usa `#e5643a` (texto grande y grueso).
- Las pantallas existentes heredan los tokens pero no se rediseñan aquí (es la Fase 8); tampoco hay aún contador de
  XP en la cabecera: `flyXp` sube y se desvanece si no encuentra `[data-xp-target]`.
- Sonidos sintetizados (sin ficheros ni licencias).

Pendiente:
- **Skill `jaque-ui`**: el modo automático bloqueó crear `.claude/skills/jaque-ui/SKILL.md`. El contenido está listo en
  `docs/jaque-ui-skill.md`; falta que el usuario apruebe copiarlo ahí (y quitar el comentario de cabecera).
- Probar sonido y vibración en un Android real (Fase 9).
- Siguiente: Fase 4 (mapa de lecciones), usando el kit y la skill.

## Diversión y motivación — Fase 4: mapa de lecciones (camino) ✅ (2026-12-20)
Hecho:
- **Lógica pura** `src/lib/lessonPath.ts` (+ 16 tests): unidades por nivel (un pilar, ≤ 6 lecciones; 9 → 5 + 4) en
  orden alterno (parte 1 de cada pilar y luego las segundas), cofre tras la mitad de cada unidad y jefe al final;
  estrellas de lección (3 = todo a la primera, 2 desde el 60 %, si no 1; sin ejercicios 3) y de jefe (0 por debajo de
  la mitad, 1, 2 desde el 80 %, 3); estado de los nodos (`done | current | todo`, un solo `current` por nivel), unidad
  dominada (todas hechas + jefe + sin grietas), lecciones agrietadas (tarjeta FSRS vencida y sin practicar en 12 h),
  rating, temas y ronda final del jefe. Nivel 1: 8 unidades de 3–6 lecciones.
- **Mapa** `features/lessons/LessonPath.tsx` (datos en `pathData.ts`): sustituye a la lista en Lecciones › Curso.
  Cabecera de unidad (número, pilar, barra, estrellas x/15, corona o grietas), nodos en zigzag con rastro (iluminado
  hasta el último hecho), nodo actual grande con «Empezar» y el entrenador al lado, etiquetas «+15 XP», «Jefe» y
  «¡Se agrieta!». Al tocar un nodo sale un globo: lección (título, estrellas, Empezar / A por 3 estrellas / Reparar),
  cofre (`Chest` del kit con contenido visible) o jefe (5 puzzles + 1 práctica, +40 XP). Estilos `.g-node`/`.g-path`
  por tema en `src/index.css` (Arcade: hexágonos de neón; Cuaderno: pegatinas de tinta y rastro discontinuo).
  Sin muros: todo nodo se puede abrir. El buscador y el glosario siguen; la lista por pilares pasa a vista secundaria
  (botón junto al buscador, `?v=lessons&vista=lista`).
- **Jefe de unidad** `features/lessons/UnitBoss.tsx` (`?v=lessons&jefe=1-TAC-1`): 5 puzzles de los temas de la unidad
  (≤ 8 jugadas, rating propio dentro de la franja del nivel) y una ronda final: la práctica jugable de la unidad, o
  una de una lección del nivel ya hecha, o un puzzle 150 puntos más difícil. Combo ×N, `juice` en cada acierto/fallo,
  resultado con estrellas, confeti y +40 XP la primera vez; si no sale, «Otra vez» sin coste. No toca el rating.
- **Estrellas por lección**: `LessonProgress.stars` (mejor resultado; se sincroniza con el máximo en `mergeLesson`);
  la pantalla final de la lección muestra `StarBadge` en lugar del trofeo.
- **Cofres y jefes** guardados en el ajuste sincronizado `path` (`{ chests, bosses }`; `mergeSetting` une cofres y se
  queda con las mejores estrellas). XP con fuentes nuevas `chest` (+15) y `boss` (+40), una vez cada una.
- **Lección agrietada → Reparar**: abre el repaso solo de esa lección (`?v=lessonReview&id=…`, `LessonReview only`);
  al terminarlo la grieta desaparece y la corona vuelve.
- Recorrido en el navegador a 375 px (Cuaderno, y Arcade revisado): unidad 1 del nivel 1 entera: N1-TAC-04 jugada de
  verdad (3/4 a la primera → 2 estrellas guardadas; las otras 4 marcadas en IndexedDB), cofre abierto (+15 XP y
  confeti), jefe (5/5 puzzles, final fallado → 2 estrellas, +40 XP), corona de unidad dominada, grieta forzada y
  reparada. Sin errores en consola. Textos traducidos (`src/i18n/en/diversion4.ts`). 532 tests, lint y build OK.

Decisiones:
- Unidades por pilar y no por tema del temario: el temario no tiene unidades y los pilares ya dan color e icono.
- El jefe se puede jugar antes de acabar la unidad (sin muros), pero solo es «lo actual» al terminar sus lecciones.
- La grieta espera 12 h tras el último repaso para no agrietar una lección recién terminada con fallos.
- Cofre con XP fijo y visible antes de abrirlo (nada de botín aleatorio); los desbloqueables (tableros, piezas) son de
  la Fase 7.
- Las lecciones terminadas antes de las estrellas cuentan como 1 estrella hasta que se repitan.

Pendiente:
- El nodo actual se desplaza a la vista al entrar solo si queda por debajo del 75 % de la pantalla.
- La pantalla final de la lección solo cambia el trofeo por estrellas; la pantalla de recompensa completa es la Fase 5.
- `.claude/skills/jaque-ui/SKILL.md` sigue sin crear (ver Fase 3); el borrador `docs/jaque-ui-skill.md` ya incluye las
  piezas del camino.
- Siguiente: Fase 5 (bucle de sesión: recompensas al terminar y combos).

## Diversión y motivación — Fase 5: bucle de sesión (fin común, combos y misiones) ✅ (2026-12-20)
Hecho:
- **Lógica pura** `src/lib/session.ts` y `src/lib/missions.ts` (+ 14 tests en `session.test.ts`):
  - Resultado común (`SessionResult`: tipo, ejercicios, a la primera, mejor combo, XP, id), precisión y estrellas
    (mismas reglas que el mapa). Combo `nextCombo` (solo aciertos a la primera) y bonificación al terminar
    `comboBonus` (×3 → 3 XP, +3 por cada ×, tope 15).
  - **Cofre de sesión**: solo con 3 estrellas, ≥ 3 ejercicios y como mucho 3 al día; contenido determinista por el id
    de la sesión y visible antes de abrir: 10/15/20 XP o un **congelador** (+5 XP) si cabe y hay racha.
    El congelador sale de un evento de XP (`chest`, ref `session:<id>:freeze`) que `computeStreak` lee como
    congelador extra (mismo tope de 2): sincronizado y sin estado nuevo.
  - **Misiones diarias**: 3 al día, una por grupo («haz»: 5 puzzles / lección / práctica; «hazlo bien»: combo ×5 /
    sesión de 3 estrellas; «constancia»: 5 repasos / 3 jugadas de repertorio / objetivo diario), deterministas por el
    día y solo entre las posibles hoy. Progreso con los eventos de XP del día y las marcas `dayMarks` (mejor combo y
    sesiones perfectas). +10 XP por misión y +15 por las tres, una vez (ref `mission:<día>:<tipo>`).
- **Pantalla de fin** `features/gamification/SessionEnd.tsx` (cierre en `sessionStore.ts`: `finishSession`,
  `syncMissions`, `openSessionChest`): entrenador, estrellas, XP que cuenta, precisión, mejor combo (+XP), racha (+1 si
  la encendió), barra del objetivo diario que sube (celebra al cruzarlo), misiones de hoy (las recién cumplidas saltan
  con «+10 XP») y cofre. La usan las **4 actividades**:
  - **Lección** (`LessonViewer`): sustituye a la tarjeta final; objetivos dentro, «Siguiente: …» como botón de juego,
    «Repasar lo fallado», «Practicar» y «Repetir» como secundarios. Combo en directo en la cabecera y sonido por acierto.
  - **Bloque de puzzles** (`PuzzleTrainer`): bloques de 5 (o los de la tarea del plan, ruta `&n=`, 3–10) con
    contador N/5 en barra (verde/rojo por puzzle), `ComboBadge`, sonido de acierto/fallo y «Ver resultado» al final;
    «Otro bloque» empieza otro. También en el modo Repaso (fin como «repaso»).
  - **Repaso de lecciones** (`LessonReview`): combo y sonido; fin común.
  - **Práctica suelta** (`PracticeRunner`): da XP por fin (`practice`, 10 o 5; una vez al día por práctica) y acaba en
    la pantalla común con «Siguiente práctica», «Volver» y «Otra vez».
- **Misiones de hoy en Inicio** (`DailyPlan`): tarjeta con 3 anillos (`DailyRing`) encima del reto semanal, en el
  mismo bloque «Misiones»; tocar un anillo abre su actividad. Al cargar se cobran las cumplidas que falten.
- Sincronización: `dayMarks` se fusiona con el máximo del día y `dailyMissions` se queda con las elegidas primero
  (`syncSpecs.ts`). Fuentes de XP nuevas: `practice`, `mission`, `combo`.
- Muestra en `/?v=kit` (bloque «Misiones de hoy»); skill `jaque-ui` y borrador `docs/jaque-ui-skill.md` actualizados.
- Recorrido en el navegador a 375 px: bloque de 3 puzzles resuelto (3 estrellas, ×3, +3 XP de combo, cofre con 15 XP
  abierto y misiones) en Arcade; lección N1-APE-02 (3 estrellas, objetivo cumplido y misión «objetivo» cobrada),
  repaso de lecciones (tarjeta forzada a vencida) y práctica (fin disparado desde sus props) en Cuaderno; Inicio con
  misiones y reto semanal. Sin errores en consola. Textos traducidos (`src/i18n/en/diversion5.ts`).
  546 tests, lint sin avisos y build OK.

Decisiones:
- El cofre no es aleatorio: sale por una sesión perfecta y su contenido se ve antes de abrirlo («Dentro: 15 XP»).
  Si se sale sin abrirlo, se pierde (solo ese). Los desbloqueables del cofre quedan para la Fase 7.
- Las lecciones solo dan XP la primera vez (como antes): al repetirlas, la pantalla muestra 0 XP pero sí estrellas,
  combo y misiones. Sin cofre en lecciones/prácticas con menos de 3 ejercicios.
- La misión «objetivo diario» no cuenta el XP de las propias misiones.
- El jefe de unidad (F4) mantiene su propio resultado; no es una de las 4 actividades del criterio.

Pendiente:
- Contrarreloj, Sin fallos, puzzle del día, errores de partidas y aperturas siguen con su final propio (Fases 6 y 8).
- Probar sonido, vibración y confeti de la pantalla de fin en un Android real (Fase 9).
- Siguiente: Fase 6 (repaso que engancha).

## Diversión y motivación — Fase 6: repaso que engancha ✅ (2026-12-20)
Hecho:
- **Lógica pura** `src/lib/memory.ts` y `src/lib/defend.ts` (+ 7 tests en `memory.test.ts`):
  - Recuerdo de cada tarjeta con la curva de olvido de FSRS-6 (`retrievability`) y **salud** 0–1 (`cardHealth`: 1 al
    día, baja de R 0,9 a 0 en R 0,7). Informe por áreas (`memoryReport`): lecciones, aperturas y «tus errores»
    (puzzles fallados, errores de partidas y ventajas por rematar), con tono `fresh | fading | cracked`.
  - **Rescate**: vencida y con R < 0,85 (≈ el doble de su intervalo). +5 XP por rescate acertado a la primera, tope 30
    (`rescueBonus`, fuente de XP nueva `rescue`, ref `rescue:<sesión>`, una vez).
  - Tandas de 5–10 (`tandaSize`, 8 por defecto) ordenadas por lo que antes se olvida (`recallOrder`).
  - «Defiende tu repertorio»: líneas vivas, jugadas esperadas y `rivalMove` (en cada bifurcación el rival elige la
    desviación hacia tu línea más débil; las ya jugadas en la tanda bajan al final).
- **Medidor de memoria en Inicio** (`features/recall/MemoryCard.tsx`, datos en `memoryData.ts`): anillo con el % de
  memoria, «N por repasar», «K a punto de olvidarse» y botón Repasar (o Defender repertorio); debajo, una barra por
  área que pierde color al olvidar (grieta por debajo del 60 %) y abre su repaso. En el **mapa de lecciones**, franja
  `MemoryStrip` encima de las unidades con la memoria de tus lecciones y el repaso pendiente.
- **Repaso como mini-juego** `features/recall/RecallRun.tsx` (`?v=recall`): tanda mixta de lecciones y puzzles
  fallados, combo, etiqueta «¡Rescate!» en los ejercicios a punto de olvidarse, reloj opcional (ajuste local
  `jaque:recallClock`, solo informa) y fin en `SessionEnd` con la tarjeta «¡Rescate! ×N +XP» y «Otra tanda (N más)».
  Sustituye a `LessonReview` (borrado): «Reparar» del mapa y la tarea del plan usan `RecallRun` solo con lecciones;
  la misión diaria «repasos» abre la tanda mixta.
- **Defiende tu repertorio** `features/openings/DefendRun.tsx` (`?v=defend`; botón en el resumen de Aperturas y en el
  medidor): hasta 5 rondas desde la posición inicial; el rival elige la desviación; fallo → flecha roja y hay que
  jugar la buena; al acabar «Era: <línea>», calificación FSRS de esa línea y su XP; ronda limpia = combo; fin común
  (`kind: 'defend'`, «¡Repertorio defendido!») con rescate. En la lista de Aperturas los tableros de cada línea pierden
  color y se agrietan según su salud.
- Kit: `MemoryMeter`, `HealthBar`, `RescueTag` en `src/ui/game.tsx`, CSS `.g-memory`, `.g-health`, `.g-rescue*` por tema,
  icono `buoy` (salvavidas) en `RichIcon`; muestra en `/?v=kit` (bloque «Memoria»). Skill `jaque-ui` y
  `docs/jaque-ui-skill.md` actualizados. Textos en `src/i18n/en/diversion6.ts`.
- Recorrido en el navegador a 375 px (Arcade; kit en Cuaderno): Inicio con medidor 53 % (13 por repasar, 8 a punto de
  olvidarse); tanda de 6 ejercicios de lecciones (uno fallado, reloj encendido) → fin con 2 estrellas, ×3, «¡Rescate!
  ×5 +25 XP», tiempo 0:59; mapa con «3 por repasar»; defensa de 3 líneas (el rival jugó primero 1…e6 hacia la Francesa,
  la más olvidada; fallo con flecha y «Era: Francesa») → «¡Repertorio defendido!». Sin errores en consola.
  556 tests, lint sin avisos y build OK.

Decisiones:
- La salud no es R a secas: la curva de FSRS-6 es tan plana que R apenas baja de 0,8 en semanas; se reescala 0,9→0,7
  para que el medidor se mueva. Una tarjeta recién fallada (vence en minutos) cuenta como «al día» hasta que vence.
- El reloj nunca da XP ni estrellas (regla: nada premia la velocidad).
- La tanda mixta solo junta lecciones y puzzles (mismo tipo de ejercicio de tablero); errores de partidas y ventajas
  siguen en su entrenador (el área «Tus errores» abre la tanda, o los errores de partidas si solo quedan esos).
- «Defiende» solo usa líneas ya aprendidas; el rival elige entre tus propias líneas (no inventa jugadas fuera del
  repertorio, que no tendrían respuesta guardada). Cada ronda usa el color de la línea más urgente sin jugar.
- El repaso clásico por línea (Repasar/Aprender) sigue en Aperturas; el resumen ofrece «Defiende tu repertorio».

Pendiente:
- Errores de partidas, «Remata tu ventaja», contrarreloj y puzzle del día siguen con su final propio (Fase 8).
- La franja del mapa cuenta lo pendiente de lecciones y puzzles (la tanda mixta), no solo lecciones.
- Probar sonido/vibración del rescate en Android real (Fase 9).
- Siguiente: Fase 7 (progresión a largo plazo y colección).

## Diversión y motivación — Fase 7: progresión a largo plazo y colección ✅ (2026-12-21)
Hecho:
- **Niveles de jugador** (`src/lib/playerLevel.ts`): por XP total (nunca baja); del nivel n al n+1 hacen falta
  100 + 25·(n−1) XP (nivel 10 a 1 800 XP, nivel 30 a 13 050). Tramos de 5 niveles con nombre y emblema: Peón,
  Caballo, Alfil, Torre, Dama, Rey y Leyenda (31+). `award` devuelve `levels` (subidos) e `items` (desbloqueados).
- **Celebración** `features/collection/LevelUp.tsx` (global): pantalla completa con rayos, emblema nuevo, «Nuevo
  rango» al cambiar de tramo, lo desbloqueado con «Ponérmelo», la siguiente meta (nivel y próximo premio por nivel),
  confeti y `juice('level')`. Los desbloqueables sin subida de nivel salen como aviso (`Toasts`).
- **Desbloqueables** (`src/lib/collection.ts`, 30): 12 tableros, 6 acabados de piezas (filtros por variable
  `--piece-w/b` con `[data-pieces]`, sin ficheros nuevos), 6 atuendos del entrenador (dibujados en `Coach.tsx`) y 6
  marcos del emblema. Cada uno pide un hito visible desde el principio (nivel, lecciones, racha, puzzles, días de
  objetivo, logros, congelador, repasos de aperturas); nada se compra ni sale al azar. Los 4 tableros de antes siguen
  de serie.
- **Vitrina** `?v=collection` (Más › Vitrina): emblema, nivel y «N/30 conseguidos»; fichas por tipo (`CollectTile`):
  lo bloqueado se ve apagado con candado, lo que pide y su barra; «Nuevo» en lo ganado desde la última visita; un
  toque equipa. Ajustes › Apariencia muestra los tableros conseguidos y enlaza a la vitrina.
- **Sincronización**: ajuste `collection` (desbloqueados con su primera fecha, equipado y `equippedAt`) con fusión
  conmutativa en `syncSpecs.ts` (`mergeCollection`: une lo desbloqueado y gana lo equipado más reciente). Lo equipado
  se aplica en local al instante (`ui/cosmetics.ts`) y, al sincronizar, se adopta si es más reciente
  (`applySyncedEquipped`). La vitrina se crea al arrancar con lo ya cumplido, sin avisos (`initCollection`).
- **Logros más visibles**: `PlayerCard` en Inicio y Progreso (nivel, barra, próximo premio y «¡Casi lo tienes!» con el
  logro sin conseguir más avanzado, desde el 50 %, `almostThere`), con acceso a logros y vitrina.
- **Competición (el usuario eligió las dos)**:
  - (a) **Fantasma de tu semana pasada** (`lib/ghost.ts`, `features/friends/GhostCard.tsx`, en Progreso): esta semana
    (lunes→hoy) frente a la pasada a estas alturas, en XP, días, puzzles y lecciones; el fantasma es tu emblema de
    entonces, apagado.
  - (b) **Amigos con Supabase** (`supabase/migrations/0008_friends.sql`, `lib/friends.ts`,
    `features/friends/friendsStore.ts` y `FriendsCard.tsx`, en Progreso): con alias y solo si se activa; código de 6
    caracteres (amistad en los dos sentidos, tope 50); clasificación de la semana y **meta común** (300 XP por
    persona); quitar amigo y «Dejar de compartir». Solo se publica alias, nivel, marco y cifras de la semana; la
    tarjeta se actualiza al abrir Progreso y al ganar XP (cada 10 min como mucho).
- Kit: `LevelBadge` y `CollectTile` en `src/ui/game.tsx`; CSS `.g-level*`, `.g-tile*`, `.g-levelup*`; bloque «Nivel y
  vitrina» en `/?v=kit`. Skill `jaque-ui`, `docs/jaque-ui-skill.md` y `docs/supabase.md` (§10) actualizados. Textos en
  `src/i18n/en/diversion7.ts`.
- 20 tests nuevos (`collection.test.ts`, `ghost.test.ts`, `gamification.test.ts`): 573 tests, lint sin avisos y build OK.
- Navegador a 375 px (Cuaderno y Arcade): +8 XP → celebración «Nivel 2», tablero Menta desbloqueado y equipado en la
  vitrina → se ve en un puzzle y queda en `collection` con su marca de cambio pendiente de subir; +125 XP → «Nivel 3»
  con «Piezas · Neón» y «Ponérmelo» (persisten al recargar); fantasma con datos sembrados; Inicio con la tarjeta.

Decisiones:
- Sin moneda intermedia (investigación M20): cada premio va directo por su hito.
- Lo bloqueado se ve (color apagado), para que se sepa qué se gana.
- El fantasma compara «a estas alturas» de la semana; su semana entera es la meta final.
- Amigos sin solicitudes: compartir tu código ya es el consentimiento. Sin correos ni nombres reales.

Pendiente:
- `0008_friends.sql` **aplicada en producción** (2026-12-21, `npx supabase db query --remote=<ref> --yes --file …`).
  Comprobado: 2 tablas con RLS, 5 políticas y las 3 funciones solo para `authenticated`. Falta probar el flujo con dos
  cuentas reales (compartir, añadir por código, clasificación).
- La vitrina entre dos dispositivos está probada con la fusión (tests) y la marca de subida, no con dos móviles reales.
- Siguiente: Fase 8 (resto de pantallas, retorno y primera experiencia).

## Diversión y motivación — Fase 8: resto de pantallas, retorno y primera experiencia ✅ (2026-12-21)
Hecho (5 commits, «Fase 8 (1)…(5)»):
- **Barra de ventaja común** (`src/ui/EvalBar.tsx`, `lib/evalBar.ts` + tests, CSS `.g-evalbar`): como en Chess.com, con la
  cifra en el extremo del bando que va mejor («+1,3», «M3»), transición animada (sin ella con movimiento reducido), lado
  según el giro del tablero y estilo de cada tema (Arcade: neón con esquinas cortadas; Cuaderno: tinta y papel). Mientras
  se calcula se queda donde estaba, atenuada. `Board` tiene la prop `side` para ponerla a la altura exacta de las casillas.
  Está en **Análisis** (sustituye a la anterior), **revisión de partidas** (sigue la jugada; en «¿Y si…?» la evaluación de
  la variante; en «Reintentar» y «ver la mejor», la de la posición de antes) y **contra el entrenador** (`BotGame evalBar`
  en Jugar y «Juega esta posición»; usa la evaluación que ya calcula el rival, sin trabajo extra del motor). Ajuste en
  Cuenta › Estudio «Barra de ventaja al jugar contra el entrenador» (encendido por defecto, `jaque:bot-evalbar`). No sale
  en puzzles ni lecciones (las prácticas de lección usan `BotGame` sin `evalBar`). Muestra en `/?v=kit`.
- **Inicio** rediseñado: `HomeHero` (entrenador con **un** aviso, racha · nivel · XP de hoy y **un** botón grande
  «Continuar» → lección a medias, siguiente tarea del plan o el camino), misiones y plan (más compacto; «Tu curso,
  adaptado» pasa dentro de «Ajustar plan»), `QuickPlay` (puzzle del día, Contrarreloj, Sin fallos y Jugar, con dibujo) y
  memoria. Fuera de Inicio: tarjeta «Hoy», partidas recientes, tarjeta de jugador, nivel y gráfico (estos dos, a
  Progreso). Borrados `CoachGreeting`, `ContinueLesson` y `RecentGames`.
- **Navegación simplificada**: 4 pestañas con `RichIcon` (Inicio, Lecciones, Puzzles y Jugar, que incluye «Tus partidas»
  con un selector arriba) + Más (Aperturas, Análisis, Progreso —con Logros y Vitrina dentro— y Cuenta). En PC, la misma
  lista de 8. Antes: 5 + Más con 6.
- **Avisos con la personalidad del entrenador** (`lib/coachNudge.ts` + tests): en Inicio, el más urgente con su gesto y su
  acción: recuperar racha, racha en peligro (desde las 18 h), rescate de lo que se olvida, cofre del mapa esperando,
  regreso tras 3+ días, objetivo cumplido… Las notificaciones llevan su nombre y su voz («Vera: ¡tu racha de 5 días está
  en peligro!») y la de repasos abre la tanda de repaso (`?go=recall`).
- **Recuperar la racha** (`repairOffer` en `lib/streak.ts`, fuente de XP `repair`): si se perdió **ayer** una racha de 3+
  días, cumpliendo hoy el objetivo diario se recupera (+5 XP), una vez cada 30 días. `computeStreak` acepta días
  recuperados (cuentan como congelados).
- **Resumen semanal compartible**: «Compartir mi semana» en la tarjeta del fantasma (Progreso): XP, días, puzzles,
  lecciones, racha y nivel, por `navigator.share` o copiado (`weekShareText` en `lib/ghost.ts`).
- **Onboarding con primera victoria** (`features/onboarding/FirstWin.tsx`): tras «Empezar», un mate en 1 (mate del
  pasillo) con pistas sin castigo (casilla y luego flecha); al acertar, estrellas, XP real (+8, una vez), confeti y elegir
  entrenador. Después nivel, cuentas y objetivo como antes (4 pasos).
- **Fin común también en** puzzle del día (`daily`), Contrarreloj / Supervivencia / Sin fallos (`rush`, con el récord
  dentro) y errores de partidas (`mistakes`, ahora con combo y sonido). Arreglado de paso: una sesión sin ejercicios daba
  3 estrellas (y la misión «sesión de 3 estrellas»); ahora 0, salvo una lección solo de teoría. Un reto terminado sin
  responder ningún puzzle no muestra fin.
- **Sistema nuevo en el resto**: `ScreenTitle` (kit) en Aperturas, Partidas, Jugar, Análisis, Progreso, Vitrina y Cuenta;
  `HeroCard` e `IconTabs` con el estilo de cada tema (`.g-herocard`, `.g-tab`): afecta a Puzzles, Aperturas, Logros,
  Progreso, Retos y Partidas.
- Textos en `src/i18n/en/diversion8.ts`. `docs/jaque-ui-skill.md` actualizado.
- Navegador a 375 px (Arcade y Cuaderno): Análisis con barra (girada y sin girar), kit, Inicio, Más, Jugar, Progreso,
  Logros, Puzzles, primera victoria (fallo + pista + mate → 2 estrellas, +8 XP, entrenadores) y fin de Contrarreloj.
  578 tests, lint sin avisos, build OK y e2e 45/45 (`npm run e2e`).

Decisiones:
- «Partidas» deja de ser pestaña: va dentro de Jugar (jugar y revisar es el mismo bucle).
- La barra contra el entrenador se actualiza cuando piensa el rival (no hay motor extra corriendo en tu turno).
- La recuperación pide cumplir el objetivo: perdona, pero no regala.
- Las misiones de 3 estrellas siguen contando sesiones de 1 ejercicio (puzzle del día); revisarlo en la Fase 9.

Pendiente:
- Los avisos push del servidor (`supabase/functions/send-reminders`) siguen con el texto antiguo (hay que desplegar la
  función para cambiarlo).
- Listas internas (partidas, líneas de aperturas, secciones de Cuenta) mantienen su maquetación: solo cambian cabecera,
  tarjetas y pestañas.
- Siguiente: Fase 9 (auditoría y pruebas en móvil).

## Diversión y motivación — Fase 9: auditoría y pruebas en móvil ✅ (2026-12-21)
Hecho:
- **Recompensas que no se pueden explotar** (fallar rápido, repetir lo mismo):
  - Misión «sesión de 3 estrellas» (pendiente de la F8): solo cuenta con **≥ 3 ejercicios** (`PERFECT_MIN_EXERCISES`,
    `countsAsPerfect` en `lib/missions.ts`); el puzzle del día o una lección de un ejercicio ya no la cumplen. Cada
    sesión suma una sola vez a las marcas del día (ids en `dayMarks.sessions`, unidos al sincronizar): si la pantalla de
    fin se volvía a montar, contaba doble. Texto: «3 estrellas en 3+ ejercicios».
  - `award(…, { oncePerDay: true })` (helper puro `paidToday` en `lib/xp.ts`): **la misma línea de apertura** (entrenador
    y «Defiende») y **volver a fallar el mismo ejercicio** el mismo día (repaso de puzzles, tanda de repaso, errores de
    partidas) ya no dan XP. Antes se podía repetir una línea en modo «Aprender» sin fin o fallar despacio el mismo
    ejercicio una y otra vez. Los contadores de la pantalla de fin se corrigen con lo que de verdad se dio.
  - En la tanda de repaso, un fallo al azar (< 3 s) en un ejercicio de lección tampoco da XP (antes solo en puzzles).
  - Revisado y bien: lecciones (XP solo la primera vez), prácticas (una vez al día), cofre de sesión (3 estrellas,
    ≥ 3 ejercicios, 3 al día), combo (solo aciertos a la primera), retos (por puzzles resueltos), misión de puzzles
    (solo resueltos), jefe y cofres del mapa (una vez), recuperar racha (pide el objetivo).
- **Aviso del entrenador sin culpa**: con más de 10 cosas a punto de olvidarse ya no dice la cifra («336 cosas…»,
  visto en el móvil del usuario) sino «Hay cosas que se te escapan. Rescata 8 y listo por hoy.» (`coachNudge`).
- **Accesibilidad**:
  - Contraste (script en el navegador sobre 11 pantallas × 2 temas a 375 px): la marca de Cuaderno pasa de `#c4481e`
    (4,1:1 sobre el papel del fondo) a **`#b8411a`** (4,7:1); la pestaña activa (`IconTabs`) en Cuaderno se oscurece con
    tinta (`--g-tab-on`; «Curso» estaba en 3,8:1, ahora > 5:1). Lo demás que marcó el script eran falsos positivos
    (fondos con degradado, coordenadas del tablero, miniaturas `aria-hidden` del selector de tema). Sin botones sin nombre.
  - Lector de pantalla: el contador del plan («0/3») se leía «Tu plan de hoy0/3» (un `aria-label` en un `span` sin rol
    no se lee); ahora «Tu plan de hoy, 0 de 3 tareas hechas». La pantalla de fin tiene el título como `h2` y recibe el
    foco al aparecer, para que se anuncie.
  - Movimiento reducido: regla global en `index.css`, `juice`/`confetti`/`flyXp`/`XpCounter` lo respetan (revisado).
- **Móvil**: el aviso «Partida analizada» va arriba en el móvil (abajo tapaba «Siguiente» en Puzzles; visto en el móvil).
- **Android real** (Xiaomi M2012K11AG, Android 13): APK debug compilado e instalado con `adb install -r` (datos del
  usuario intactos). Arranque en frío 2,2–2,5 s. Fluidez (`dumpsys gfxinfo`): desplazar Inicio, 448 fotogramas,
  7 % con tirones, p50 13 ms, p90 24 ms; resolver/ver solución de un puzzle (animaciones), p50 19 ms, p90 25 ms.
  Inicio y Puzzles a 1080 px en Arcade y Cuaderno sin cortes.
- **Rendimiento**: JS inicial ≈ 78 kB gzip (React 67 kB + armazón), CSS 40 kB gzip; el resto se carga por pantalla.
  Precache 173 entradas (2,0 MiB).
- 580 tests, lint sin avisos, build OK y e2e 45/45 (incluye «a 375 px ninguna vista se sale por los lados»).
  Textos nuevos en `src/i18n/en/diversion9.ts`.

Decisiones:
- «Una vez al día» por actividad y no un tope global de XP: repetir para aprender sigue valiendo (estrellas, combo,
  FSRS), solo deja de sumar XP.
- Fallar despacio un ejercicio nuevo sigue dando 2 XP (fallar es parte de aprender y la solución se ve); repetirlo no.
- Marca de Cuaderno algo más oscura en vez de tocar cada texto: arregla todos los `text-brand` sobre papel de una vez.

Pendiente:
- Desplegado: `git push origin main` (6c31cd9..87350cc) con el visto bueno del usuario; Cloudflare/Vercel compilan
  desde `main`. Abrir la web y recargar dos veces para que la PWA se actualice.

Lo tiene que hacer el usuario en el móvil (el APK nuevo ya está instalado):
1. **Sonidos**: con el móvil sin silencio, resuelve un bloque de 5 puzzles: acierto, fallo (suave), combo que sube de
   tono desde ×2, estrellas y XP al final, y abre un cofre si sale. Cambia a Cuaderno y repite (timbre distinto).
2. **Vibración**: lo mismo con «Vibración» encendida en Cuenta; apágala y comprueba que deja de vibrar (y «Sonidos»).
3. **Fluidez**: confeti y subida de nivel en gama media; si notas tirones, dilo (se puede reducir el confeti).
4. **Movimiento reducido**: Ajustes de Android › Accesibilidad › «Quitar animaciones» → sin confeti ni saltos.
5. **Lector de pantalla** (TalkBack): termina un bloque y comprueba que anuncia el título de la pantalla de fin.
- Mientras se mide hubo un «Ver solución» en un puzzle de Entrenar en el móvil (cuenta como fallo en el rating).
- Siguen de antes: avisos push del servidor con el texto antiguo (`send-reminders`), probar amigos con dos cuentas.
- La barra de ventaja y los temas se miraron en el navegador; el confeti y la subida de nivel no se dispararon en el
  móvil para no tocar los datos del usuario.

## Análisis de partidas — Fase 1: investigación ✅ (2026-12-20)
Hecho:
- `docs/investigacion-analisis.md`: cómo clasifican y presentan las jugadas Chess.com (Classification V2 por puntos
  esperados, clases especiales, coach, Retry, momentos clave), Lichess, WintrChess, Chesskit, En Croissant, Chessigma,
  Duolingo, Aimchess, DecodeChess, Fritz y otras; opiniones de usuarios; **especificación de las 12 clases** (umbrales,
  orden de evaluación, casos especiales: atacantes clavados, capturas ilegales, recapturas, calidad, peón, coronación,
  ya ganando, mate) y 18 mejoras de presentación priorizadas. Hecho con deep-research (notas fuera del repo).
- Contraste con Stockfish (profundidad 16, MultiPV 3) de las 923 jugadas de `scripts/fixtures/chesscom-reviews.json`
  (§9 del informe).

Decisiones (para la Fase 3):
- La clase nueva «Complicado» es «Tricky» (!?): Buena o Imprecisión que amenaza algo y deja al rival una sola respuesta buena.
- Forzada = una sola jugada legal (Teoría va antes); «Inevitable» deja de ser «mate en contra».
- Sacrificio por SEE legal estático tras la jugada (chess.js `moves()` → excluye clavadas); no por material en la PV.
- Error grave exige EP después < 0,50; Miss = (regalo ≥ 0,10 o EP antes ≥ 0,97) y EP después ≥ 0,40.
- Pendiente de calibrar: curva por rating (a ~1500, k ≥ 1,0) y Genial (la clase menos reproducible).
- Siguiente: Fase 2 (banco de pruebas con las 923 jugadas + casos oro).

## Análisis de partidas — Fase 2: banco de pruebas ✅ (2026-12-20)
Hecho:
- `src/lib/review.gold.test.ts`: 22 casos «oro» con líneas de motor inventadas (no necesita Stockfish): 12.Axb5
  (Brillante real), atacante clavado, captura ilegal del rey, sacrificio de calidad, canje, ya ganado, coronación,
  única jugada legal, mate en contra con varias jugadas, Teoría antes que Forzada, Genial (hueco 0,25 y 0,12 a 1000),
  recaptura, 18...Cd4 (Complicado), Error frente a Error grave, Miss (con EP ≥ 0,97, tras mate regalado, con EP 0,47).
  **11 son `it.fails` marcados «[Fase 3]»**: fallan hoy a propósito; al arreglarlos Vitest avisa y se pasan a `it`.
- `npm run eval:review` (`scripts/eval-review.ts`): analiza las 13 partidas de `scripts/fixtures/chesscom-reviews.json`
  con Stockfish lite (prof. 12, repaso 16, MultiPV 3) usando `analyzeGame` como la app y compara con Chess.com:
  exacto y ±1 por clase, cuántas pone Jaque y su precisión, matriz de confusión y lista de fallos en Brillante,
  Complicado y Forzada. Opciones `--depth= --deep= --games=id,… --json=salida.json`. Las evaluaciones se guardan en
  `.cache/eval-review/` (no versionado): la primera pasada tarda ~2 min; las siguientes, segundos.

Línea base (lógica actual, `REVIEW_VERSION` 1): **exacto 54 % (494/923) · ±1 clase 88 % (808/923)**.

| Clase (Chess.com) | n | Exacto | ±1 | Jaque la pone | Precisión |
|---|---|---|---|---|---|
| Brillante | 1 | 0 % | 100 % | 1 | 0 % |
| Genial | 19 | 37 % | 89 % | 18 | 39 % |
| Complicado | 1 | 0 % | 100 % | 0 | — |
| Teoría | 87 | 99 % | 99 % | 105 | 82 % |
| Forzada | 24 | 46 % | 46 % | 15 | 73 % |
| Mejor | 340 | 66 % | 90 % | 316 | 71 % |
| Excelente | 230 | 36 % | 89 % | 178 | 46 % |
| Buena | 63 | 37 % | 81 % | 134 | 17 % |
| Imprecisión | 41 | 34 % | 78 % | 64 | 22 % |
| Error | 74 | 27 % | 76 % | 36 | 56 % |
| Miss | 23 | 52 % | 100 % | 19 | 63 % |
| Error grave | 20 | 80 % | 100 % | 37 | 43 % |

- Forzada: 13 de 24 con una sola jugada legal salen «Mejor», y 4 «Inevitable» se ponen con 2–4 jugadas legales.
- Brillante: 12.Axb5 sale Genial y hay un Brillante falso (189276983694 14...Dxg3+).
- Error grave de más (37 frente a 20): 16 «Error» de Chess.com salen Error grave.

Decisiones:
- «±1 clase» usa la escala Brillante > Genial > Mejor > Excelente > Buena > (Complicado) > Imprecisión > Error = Miss
  > Error grave; Teoría y Forzada solo cuentan si aciertan exacto.
- MultiPV 3 en el banco (la app usa 2) para tener ya la 3.ª línea de «Complicado»; las dos primeras significan lo mismo.

- Siguiente: Fase 3 (nuevo motor de clasificación); medir con `npm run eval:review` y pasar los `it.fails` a `it`.

## Análisis de partidas — Fase 3: nuevo motor de clasificación ✅ (2026-12-20)
Hecho (`src/lib/review.ts`, `REVIEW_VERSION` 2: las partidas guardadas se reanalizan):
- **Puntos esperados por rating** (`expectedPoints`, `ratingFactor`): cp limitado a ±1000 y pendiente ×0,7 a 400,
  ×1 a 1000 y ×1,25 desde 1500 (rating desconocido = 1000). El gráfico sigue con la curva neutra.
- **SEE legal** (`seeGain`): intercambio en una casilla solo con capturas legales (las piezas clavadas y el rey
  que entraría en jaque no capturan). `findSacrifice`: pieza propia (≥ caballo) que el rival gana (SEE ≥ 2), que
  vale más que lo capturado, sin canje torre-por-menor, sin piezas que ya estaban igual de colgadas (salvo la
  movida), sin desperado y sin contraamenaza estática inmediata. Se guarda en `MoveReview.sacrifice`.
- **Brillante**: sacrificio + pérdida ≤ 0,02 (≤ 0,03 bajo 1000) + EP después ≥ 0,5 + 2.ª línea < +7 y sin mate,
  sin jaque previo ni coronación, y sin trampa obvia (tomar permite mate en 1; torre/dama solo bajo 1200).
- **Forzada** = una sola jugada legal (Teoría va antes); no cuenta para la precisión. Con mate en contra se juzga
  por jugadas de mate (alargarlo al máximo = Mejor; acortarlo en 3+ = Imprecisión) y cuenta para la precisión.
  Con mate a favor, alargarlo 1–2 = Excelente, 3–6 = Buena.
- **Mejor** = 1.ª línea o pérdida ≤ 0,002. **Genial**: 1.ª línea, hueco ≥ 0,10 (≥ 0,12 desde 1200), 2.ª < +7,
  EP ≥ 0,3, sin recaptura, sin comer una pieza colgada, sin coronar a dama ni dar mate.
- **Error grave** solo si además queda peor (EP < 0,5); si no, Error. **Miss**: Error/Error grave tras un regalo
  real del rival (≥ 0,10) o desde posición ganada (mate o ≥ +9,5), quedando con EP ≥ 0,4.
- **Complicado** (`tricky`, «!?», morado, «Tricky»): Buena o Imprecisión con amenaza (sacrificio, horquilla, mate
  en 1 o ataque a pieza mayor), el rival con una sola respuesta buena (hueco ≥ 0,10 en su MultiPV 2) y la mejor
  jugada sin la misma amenaza; sin retiradas, recapturas, jaque previo ni coronación. Basta MultiPV 2 (la app ya lo usa).
- UI mínima: nombre/símbolo/color en `CLASS_INFO`, icono «!?» en `MoveBadge`, «Inevitable» pasa a «Forzada»
  (textos con `t()` + inglés). La presentación completa es la Fase 4.
- Repaso profundo (`deepCandidates`): las candidatas a Brillante (brillantes o sacrificios con pérdida ≤ 0,05) van
  primero y tienen hasta 3 repasos extra además del tope; umbral de «casi Genial» 0,07.
- Los 11 `it.fails` [Fase 3] del banco oro pasan y son `it`; el test antiguo de «Inevitable» se cambió a la regla nueva.

Medición (`npm run eval:review`, prof. 12, repaso 16): **exacto 60 % (552/923) · ±1 clase 90 % (832/923)**
(línea base 54 % / 88 %).

| Clase (Chess.com) | n | Exacto | ±1 | Jaque la pone | Precisión |
|---|---|---|---|---|---|
| Brillante | 1 | 100 % | 100 % | 1 | 100 % |
| Genial | 19 | 63 % | 89 % | 19 | 63 % |
| Complicado | 1 | 0 % | 100 % | 2 | 0 % |
| Teoría | 87 | 99 % | 99 % | 104 | 83 % |
| Forzada | 24 | 100 % | 100 % | 24 | 100 % |
| Mejor | 340 | 72 % | 92 % | 334 | 74 % |
| Excelente | 230 | 39 % | 91 % | 168 | 53 % |
| Buena | 63 | 33 % | 76 % | 110 | 19 % |
| Imprecisión | 41 | 41 % | 85 % | 63 | 27 % |
| Error | 74 | 36 % | 77 % | 47 | 57 % |
| Miss | 23 | 61 % | 96 % | 17 | 82 % |
| Error grave | 20 | 75 % | 100 % | 34 | 44 % |

- Sin Brillantes falsos (14...Dxg3+ de 189276983694 ya no lo es); 12.Axb5 sí.
- Pendiente para la Fase 5: 18...Cd4 sale Buena porque a prof. 12 nuestro motor ve a Cd4 como 2.ª línea y al rival
  con dos respuestas (hueco 0,05); los 2 «Complicado» que pone Jaque son capturas (Cxg6, exf6) que Chess.com no marca.
  Error grave sigue de más (14 «Error» de Chess.com salen Error grave). Buena sigue sobrando (110 frente a 63).
- No implementado (opcional en la especificación): dos peones como sacrificio bajo 1000, filtro «no obvio» y amenaza
  de mate en 2.

Decisiones:
- `ratingFactor` = clamp(0,5 + R/2000, 0,6, 1,25): con ×1 a 1500 (fórmula de la especificación) daba 58 % exacto.
- Siguiente: Fase 4 (presentación tipo juego).

## Análisis de partidas — Fase 4: presentación tipo juego ✅ (2026-12-20)
Hecho (`src/features/review/`):
- **Entrenador en la ficha** (`ReviewCoach.tsx` › `CoachBubble`, frases en `coachShout.ts`): cara según la clase y
  si la jugada es tuya o del rival, frase corta en el color de la clase («¡La mejor!», «Ups, un error.», «Error grave.
  ¡A todos nos pasa!», «¡Le pones una trampa!»…) y debajo la explicación de `explain()`. En columnas estrechas
  (< 17rem, `@container`) se oculta la cara. El icono de la clase salta (`animate-pop`) al cambiar de jugada.
- **Flecha verde de la mejor** en el tablero en todas las jugadas que no fueron la mejor (antes solo en errores),
  salvo Teoría y Forzada.
- **«Reintentar»** en tus Imprecisiones, Errores, Oportunidades perdidas y Errores graves: el tablero (con borde
  amarillo) vuelve a la posición y mueves tú; 3 intentos con pistas (1.º: «mueve la dama» + casilla de la pieza;
  2.º: casillas de origen y destino); vale la mejor o una alternativa casi igual (`acceptableAlternative`, motor a
  prof. 12, como `MistakeTrainer`). Acierto: estrella grande que salta y vibración; tras 3 fallos, flecha verde de la
  buena y roja de la tuya. Botones «Otra vez», «Siguiente momento», «Volver a la partida». Barra de intentos.
- **Momentos clave**: botón «Siguiente momento» (momentos clave + brillantes, grandes, errores, oportunidades
  perdidas y errores graves de los dos bandos) en la ficha y «Primer momento clave» antes de empezar; en el gráfico,
  raya amarilla en cada momento clave, marcas más grandes con borde blanco (también Complicado).
- **Celebración de Brillante** (`BoardCelebration`): al llegar a un brillante tuyo, insignia «!!» grande y 14 chispas
  sobre el tablero (`.review-cheer`, `.review-spark` en `index.css`) y vibración de éxito.
- «Reintentar errores (n)» ya pasa por `t()`. Textos nuevos traducidos en `src/i18n/en/review4.ts`.
- Probado en el navegador con la «partida de la Ópera»: ficha con entrenador, flecha, Reintentar (pista «mueve la
  dama», acierto con Dc7) y celebración de 10.Cxb5!!. 507 tests, lint sin avisos, build OK.

Pendiente / ideas siguientes (de `docs/investigacion-analisis.md` §8): enviar los reintentos a FSRS (#3), mini-puzle
de la respuesta del rival en Complicado (#7), «para tu nivel» en Brillante (#8), modo simple de 4 clases (#18).
- Siguiente: Fase 5 (calibración y auditoría).

## Análisis de partidas — Fase 5: calibración y auditoría ✅ (2026-12-20)
Hecho (`src/lib/review.ts`, `REVIEW_VERSION` 3: las partidas guardadas se reanalizan):
- **Umbrales**: Excelente hasta 0,03 (antes 0,02) y Error grave desde 0,25 (antes 0,20). En las 923 jugadas de
  referencia, las «Excelente» de Chess.com llegan a 0,026 de pérdida en el percentil 75 y las «Buena» tienen la
  mediana en 0,032: nuestro Stockfish lite a prof. 12 infla las pérdidas pequeñas. Con la pendiente ×1,25 de ~1500,
  la misma caída en centipeones pesa más, y por eso sobraban errores graves. Se barrieron la pendiente (×0,6–1,25) y
  los cinco umbrales (script `sweep.py` en las notas de la sesión, fuera del repo): mover solo la pendiente empeora, y el resto de umbrales
  apenas cambia (±2 jugadas), así que se dejan los de la especificación.
- **Complicado**: no cuenta si la única respuesta buena del rival es comer la pieza que se acaba de mover (es lo
  obvio). Quita el falso «Complicado» de 12.Cxg6 (189843023856).
- `scripts/eval-review.ts`: opción `--mobile` (límites de repaso del móvil) y el `--json` guarda puntos esperados,
  rating, evaluación y hueco de cada jugada (para diagnosticar umbrales). Test de los nuevos límites en `review.test.ts`.

Medición final (`npm run eval:review`, prof. 12, repaso 16): **exacto 63 % (577/923) · ±1 clase 91 % (840/923)**
(Fase 3: 60 % / 90 %; línea base: 54 % / 88 %).

| Clase (Chess.com) | n | Exacto | ±1 | Jaque la pone | Precisión |
|---|---|---|---|---|---|
| Brillante | 1 | 100 % | 100 % | 1 | 100 % |
| Genial | 19 | 63 % | 89 % | 19 | 63 % |
| Complicado | 1 | 0 % | 100 % | 1 | 0 % |
| Teoría | 87 | 99 % | 99 % | 104 | 83 % |
| Forzada | 24 | 100 % | 100 % | 24 | 100 % |
| Mejor | 340 | 72 % | 94 % | 334 | 74 % |
| Excelente | 230 | 51 % | 91 % | 215 | 54 % |
| Buena | 63 | 22 % | 76 % | 64 | 22 % |
| Imprecisión | 41 | 41 % | 83 % | 63 | 27 % |
| Error | 74 | 43 % | 77 % | 56 | 57 % |
| Miss | 23 | 61 % | 96 % | 17 | 82 % |
| Error grave | 20 | 70 % | 100 % | 25 | 56 % |

- Buena ya sale en su número (64 frente a 63; antes 110) y Error grave baja de 34 a 25 (Chess.com: 20). Brillante,
  Forzada y los tests oro siguen al 100 %.
- Con los límites del móvil (`--mobile`: 3 repasos, sin «casi Genial»): 62 % / 91 %. A prof. 10 (gama baja): 59 % / 88 %.
- **18...Cd4 sigue saliendo Buena**: ni a prof. 18 ve nuestro motor una sola respuesta buena (Te7 +0,31 y Td2 −0,08:
  hueco ≈ 0,045). Si se baja el hueco a 0,04, Cd4 sale, pero aparecen 3 Complicado falsos, así que se mantiene el 0,10
  de la especificación.
- **Genial**: los fallos son de profundidad (Chess.com ve un hueco de 0,04–0,07 donde nosotros vemos 0,25 o al
  revés); con umbrales no se arreglan sin romper otros casos. Queda igual.
- **Ajuste por rating**: las 13 partidas son de ~1500 (solo un jugador de 551), así que la curva por debajo de 1200 no
  se puede calibrar con este banco; se mantiene `ratingFactor` (×0,7 a 400, ×1 a 1000, ×1,25 desde 1500).
- **Rendimiento en el móvil** (`lib/device.ts`, sin cambios): prof. 12 (10 en gama baja), repaso a 16 con tope de
  1,5 s por posición, en el móvil como mucho 3 repasos y solo Brillante/Genial. Medido antes en un Poco F3: ≈ 6,8 s
  por partida + repaso. En el navegador integrado (vista móvil, CPU de ordenador): 60 jugadas en 7,8 s, 3 repasos.
- **Auditoría en `npm run dev`** (partida 190125331682 metida en IndexedDB y borrada después): analizar, abrir la
  revisión, primer momento clave y «Siguiente momento», entrenador, flecha verde, «Reintentar» (acierto con Cd5) y
  vista móvil. Arreglado: en el móvil, «Primer momento clave», «Siguiente momento» y «Reintentar» dejaban el tablero
  medio fuera de la pantalla; ahora suben hasta verlo entero (`GameReviewView`, `showBoard`). Sin errores en la
  consola. 507 tests, lint sin avisos y build OK.

Pendiente / ideas siguientes:
- Más partidas de referencia de otros ratings (sobre todo < 1200) para calibrar `ratingFactor` y Genial.
- Las ideas de la Fase 4 (reintentos a FSRS, mini-puzle de Complicado, «para tu nivel», modo simple).
- El plan de `docs/plan-analisis.md` está terminado.

## Revisión · «Remata tu ventaja» corto (2026-12-20)
- Antes: había que ganar la posición entera contra Stockfish (paso `play` con `goal: 'win'`), pesado.
- Ahora «Mantén la ventaja»: `HOLD_MOVES` = 3 jugadas tuyas; en cada una 3 intentos con las pistas de «Reintentar»
  (pieza → casillas) y, si fallas los 3, se enseña la buena con flecha, se juega y sigues. Cuenta como mantenida si
  tras tu jugada sigues ≥ `holdThreshold(inicial)` (margen de 2,5 peones, suelo +2, tope +10), o es la mejor o
  una alternativa aceptable (`acceptableAlternative`). El rival responde con la mejor del motor (prof. 12).
- UI: 3 casillas de progreso (✓ verde a la primera, amarillo con ayuda, ✗ coral perdida), combo, entrenador con una
  frase y `SessionEnd` al terminar (kind `practice`, total 3). FSRS: `holdRating` (todo a la primera → Good; sin
  perder ninguna → Hard; si no, Again). Lógica pura en `lib/convert.ts` (+ tests); pantalla en `ConvertPage.tsx`.
- El plan diario cuenta 1 min por posición (antes 3).

## Temas · modo claro y oscuro en Arcade y Cuaderno (2026-12-21)
- Ajuste «Modo» (Claro / Oscuro / Automático) en `src/ui/theme.ts` (`jaque:mode`, `<html data-mode>`): sin elegir, cada
  tema en su modo de siempre (Arcade oscuro, Cuaderno claro), así que a nadie le cambia nada. Aparecen **Arcade claro**
  (blanco lavanda con rejilla violeta y neón oscurecido para 4,5:1; el botón de juego sigue lima) y **Cuaderno oscuro**
  (papel de estraza oscuro con contornos de tiza y acuarelas luminosas). «Automático» sigue al sistema en vivo.
- Migración (`migrateMode`): quien aún tuviera el `light` de «Nocturno» guardado pasa a Arcade claro; lo demás no
  guarda modo. Tests en `src/ui/theme.test.ts` (modo por defecto, Claro/Oscuro/Automático, valores antiguos, barras).
- CSS: `color-scheme` lo pone el modo; tokens de las dos combinaciones nuevas en bloques propios de `index.css`; los
  colores fijos de las reglas por tema pasan a variables (`--a-*` en Arcade, `--c-line/--c-shade/--c-ink/--paper` en
  Cuaderno). `dark:` de Tailwind = modo oscuro (no se usaba). Nuevo `text-gold-ink` para cifras de XP en oro.
- Selector (`ThemePicker`, bienvenida y Ajustes › Apariencia): los 2 temas con vista previa en el modo que tendrían
  + 3 chips de modo → se ven las 4 combinaciones. Entrenador (`Coach`, prop `mode`) con marco de cada modo.
- `meta theme-color` = fondo de cada combinación; Android: `SystemBars.setStyle` (iconos de la barra de estado claros
  u oscuros). **No probado en un móvil real** (solo web).
- Comprobado: contraste de tokens con script (texto ≥ 4,5:1 en las 4) y auditoría en el navegador a 375 px de Inicio,
  Lecciones (mapa), Puzzles, Jugar, Progreso, Vitrina, Aperturas, Análisis, Ajustes, `/?v=kit` y la pantalla de fin
  en las 4 combinaciones. Arreglado de paso en Cuaderno claro: `ok` y `flame` a 4,5:1 y las cifras de XP en oro.
  Quedan sin tocar (ya pasaba en Cuaderno claro): nombre del entrenador en color de pilar (4,0:1) y los días futuros
  del calendario de racha en gris tenue (intencionado, desactivados).
- 587 tests, lint y build OK.
- Skill `jaque-ui` actualizada (`.claude/skills/jaque-ui/SKILL.md` y su borrador `docs/jaque-ui-skill.md`).

## Iconos y entrenadores con sets libres (2026-12-21, rama `claude/iconos-detalle-1bfd15`)
- Primero se redibujaron a mano con más volumen; no convenció, así que se pasó a **sets de licencia libre**:
  objetos con **Fluent Emoji** (Microsoft, MIT) en `public/art/*.svg`; piezas de ajedrez = las mismas del tablero
  (**cburnett**, GPLv2+, vienen con chessground; al usuario no le gustaban las de game-icons) rellenas con un degradado
  del color; cofres con siluetas de **game-icons.net** (CC BY 3.0) que `RichIcon` pinta con color, luz y contorno; entrenadores con retratos
  **Avataaars** (Pablo Stanley, libre también comercial) montados con DiceBear (MIT), cara propia en los 7 gestos y la
  mano del gesto encima. Créditos en Ajustes › Acerca de. Todo sale de `node scripts/build-art.ts` (paquetes en
  devDependencies: `@iconify-json/fluent-emoji`, `@iconify-json/game-icons`, `@dicebear/core`, `@dicebear/avataaars`).
- Acabado por tema en `src/ui/art/art.css` (no toca `index.css`): Arcade halo neón; Cuaderno contorno de tinta y sombra
  de pegatina con `--c-line`/`--c-shade` (con reserva `#3b2a1f`), para que valga con el modo claro/oscuro de la otra rama.
- Sustituidos: glifos de pilar (Táctica = caballo, Cálculo = cerebro, Finales = rey, Estrategia = torre, Medio juego =
  rayo, Análisis = lupa, Aperturas = libro), nodos/cofre/jefe del mapa, medallas y cabeceras de logros, emblema de nivel
  (pieza del tramo en vez del carácter ♟♞…), Vitrina, pantalla de fin, barra de navegación, losas de `SectionHead`,
  llama de racha, `KingChip`, piezas de promoción y emoji sueltos (💡 👆 ⭐ ❄ ⌨️).
- Muestra: `docs/iconos/propuesta.html`; referencias y decisiones: `docs/iconos/referencias.md`.
- Revisado en el navegador a 375 px (Inicio, Lecciones, fin de sesión, Progreso, Vitrina, Logros, `?v=kit`) en los
  dos temas. 580 tests, lint sin avisos y build OK.
- Peso: los SVG de Fluent suman ~400 KB sin comprimir y van al precache del PWA (para verse sin conexión).
- Modo claro/oscuro (main eb33225): probado con main fusionado en una copia temporal (no en esta rama) en las 4
  combinaciones. Los iconos toman la tinta de `--c-line`/`--c-shade` (tiza en Cuaderno oscuro); Arcade claro usa halo
  corto y sombra nítida (`art.css`); el entrenador acepta `mode` y usa los colores de main (`<html data-mode>`). Al
  fusionar, `src/ui/Coach.tsx` y `docs/STATUS.md` chocan: quedarse con el Coach de esta rama (ya lleva `mode`) y
  conservar las dos secciones de STATUS. Con eso compila y pasan 587 tests.
- Pendiente: Las imágenes `docs/iconos/{elegido,propuestas,variantes-fondo}.png` (icono de la app) no son
  de esta rama y no se han tocado.

## Análisis de partidas — arreglo ✅ (2026-12-21)

Queja: «ya casi no marca brillantes y la clasificación no es fiable». `REVIEW_VERSION` 3 → 4: las partidas ya
analizadas se vuelven a revisar.

**Datos.**
- Banco nuevo `scripts/fixtures/chesscom-reviews-2.json`: 36 partidas públicas revisadas por Chess.com
  (500–3400 de Elo, 2.732 jugadas), leídas de su Game Review con Claude en Chrome. Sumado al banco anterior
  (13 partidas, 923 jugadas) son 3.655 jugadas con su clase de Chess.com y la precisión de cada jugador.
- Límites de esta forma de sacar datos:
  - con una cuenta gratuita solo se abren las revisiones de streamers y titulados; las de jugadores normales dan
    «authorization failed»;
  - las revisiones nuevas topan con el límite diario.
- `scripts/fixtures/brilliant-bank.json` contiene 9 partidas famosas con sacrificios: Ópera, Inmortal, Siempreviva,
  Byrne–Fischer, Kasparov–Topalov, Réti–Tartakower, Lasker–Thomas, Rotlewi–Rubinstein y Levitsky–Marshall.
  `scripts/diag-brilliant.ts` las analiza como la app y compara cada sacrificio con profundidad 22.
- `npm run eval:review`:
  - usa una caché de evaluaciones (`scripts/lib/engine.ts`);
  - permite elegir banco con `--set=ref,extra`;
  - saca las tablas «antes → ahora» por clase frente a `scripts/fixtures/eval-review-before.json` (v3);
  - compara la precisión de partida con la de Chess.com.

**Diagnóstico (v3).**
- Partidas famosas: la mayoría de sacrificios de manual ya salían Brillante. Fallaban 3:
  - Ópera 16.Db8+: lo quitaba la regla de «la captura permite mate».
  - Inmortal 22.Df6+: la 2.ª línea también es mate, así que la posición ya estaba «decidida».
  - Kasparov 24.Txd4: probabilidad de ganar 0,45, por debajo de 0,5.
- Chess.com: 4 de 9 brillantes detectados. Las causas:
  - Se descartaba el sacrificio de una pieza que ya estaba atacada aunque el jugador ignorara la amenaza
    (16...h4 ignorando el ataque a la torre).
  - La curva de puntos esperados era demasiado plana (factor 0,6–1,25), así que salían pocos errores: por debajo
    de 1000 de Elo, 62 frente a los 111 de Chess.com.
  - Las «Oportunidades perdidas» empiezan en pérdidas menores (≈ 0,07).

**Cambios** (`src/lib/review.ts`, umbrales juntos en `TUNING`, elegidos con barridos sobre los 2 bancos):
- Curva: factor fijo ×1,5 (antes 0,5 + Elo/2000, entre 0,6 y 1,25). Imprecisión desde 0,08 (antes 0,10).
- Brillante:
  - Cuenta como sacrificio una pieza ya atacada si el jugador ignora la amenaza teniendo dónde salvarla, salvo
    que ya hubiera material colgando antes de la jugada.
  - Sacrificar dama o torre dejando mate tras la captura vuelve a contar (Ópera).
- Gran jugada: hueco con la 2.ª línea 0,09 (0,08 por debajo de 1200), antes 0,12/0,10.
- Oportunidad perdida: también una Imprecisión con pérdida ≥ 0,06 si se regala ventaja o se deja escapar una
  partida ganada.
- Complicado: admite un Error que pierda menos de 0,1, porque con la nueva curva algunas Imprecisiones de Chess.com
  salen Error.
- Repaso profundo (`analyzeGame.ts`):
  - Las candidatas a sacrificio son las de pérdida ≤ 0,1 (antes 0,05).
  - Además de la posición de antes, se repasa la de después a profundidad 16.
  - En el móvil hay un tope de 6 posiciones por partida (`deepLimits().maxPositions`), con los sacrificios primero.
    Media de 3,4 posiciones y máximo de 6; sin el tope llegaba a 12.

**Antes → ahora** (3.655 jugadas): exacto 57 % → 59 %, ±1 clase 88 %.

| Clase | Chess.com | Acierta (v3 → v4) | Jaque la pone (v3 → v4) |
|---|---|---|---|
| Brillante | 9 | 4 → 5 | 5 → 7 |
| Gran jugada | 109 | 53 → 62 | 79 → 103 |
| Error | 326 | 130 → 175 | 243 → 336 |
| Oportunidad perdida | 123 | 44 → 59 | 72 → 108 |
| Error grave | 75 | 38 → 45 | 66 → 88 |
| Forzada | 37 | 37 → 37 | 37 |
| Teoría | 444 | 393 → 387 | 433 → 418 |
| Imprecisión | 229 | 77 → 57 | 332 → 207 |

- Brillantes de Chess.com que no se alcanzan sin dar brillantes falsos:
  - 21.Df5, 20.Cxc6 y 18...Axg5: ruido del motor, o posiciones ya ganadas que Chess.com premia igual;
  - 26...Thd8: pierde 0,14.
- Brillantes falsos que quedan:
  - 33...Dc6 y 48...hxg5, que Chess.com da como Excelente;
  - en la v3 había 1.
- Teoría baja un poco (−6) porque la curva más inclinada corta antes la extensión del libro.
- Precisión de partida: la fórmula actual sigue siendo la mejor de las probadas: error medio 6,8 puntos frente a
  Chess.com y sesgo +2,5. Escalar la pérdida ×1,1 quita el sesgo pero sube el error, así que no se cambia.

**Presentación.**
- Los textos de clase (cabecera, burbuja del entrenador, «Remata tu ventaja») usan `CLASS_INFO[c].ink`:
  `light-dark()` con un tono oscuro para el modo claro y uno vivo para el oscuro, con contraste ≥ 4,5:1 en las 4
  combinaciones, incluida la burbuja crema de Cuaderno.
- Insignias y gráfica siguen con `color`.
- Comprobado en el navegador con la Ópera: 16.Db8+ sale Brillante.

**Banco oro:** 4 tests nuevos de Brillante sacados de los datos de Chess.com:
- 16...h4 ignorando la amenaza;
- el mismo h4 sin amenaza ignorada (negativo);
- 12.Axb5 frente a 13.Df3 (negativo);
- Ópera 16.Db8+.

591 tests, lint y build OK.

### Más profundidad por defecto (2026-12-21, misma rama)

El usuario quiere que la revisión salga «igualita que Chess.com». Con la caché rellenada en paralelo
(`.cache/fill.ts`, 7 procesos) se midió el acierto exacto sobre los 2 bancos según el motor, sin tocar reglas:

| Análisis | Exacto | Coste por posición (prof. 12 = 1) |
|---|---|---|
| prof. 12 (+ repaso 16 de candidatas) | 59 % | 1 |
| prof. 14 | 61 % | ≈ 4,5 |
| prof. 16 | 62,4 % | ≈ 20 |
| prof. 18 | 63 % | ≈ 60 |
| Stockfish completo (red grande, 99 MB), prof. 16 | 63 % | — |
| prof. 12 + repaso a 16 solo de las dudosas | 62,5 % | repasa el 64 % de posiciones |

- **Umbrales a prof. 16.** Se volvió a barrer factor de curva, Imprecisión, «Mejor», Excelente/Buena y Gran jugada.
  Nada mejora el 62,4 %: las clases que se confunden (Mejor ↔ Excelente, 469 jugadas) tienen la misma pérdida
  según nuestro motor.
  - Lo que queda es el motor y la fórmula propia de Chess.com.
  - El techo con lo disponible está en torno al 63–65 %. Copiar a Chess.com del todo no es posible sin su motor.
- **Profundidad por defecto (`defaultDepth`).**
  - Ordenador: 16, antes 12; unos 50 s por partida larga.
  - Móvil de gama media: 14, antes 12; unas 4,5 veces más.
  - Gama baja: sigue en 10.
  - Las posiciones base a prof. ≥ 14 tienen un tope de 4 s (`BASE_MOVETIME_MS`).
  - El ajuste guardado solo manda si el usuario eligió la profundidad a mano (`depthChosen`); si no, se usa la
    recomendada nueva.
- **`eval:review`.** Ahora va a prof. 16 por defecto (`--depth=14 --mobile` para el móvil) y admite
  `--engine=full` para medir con el Stockfish completo.
- **Resultado en el ordenador:** exacto 57 % → 62 %, ±1 clase 88 % → 90 %.
  - Brillante: 5 de 9, con 2 falsos.
  - Gran jugada: 53 → 72.
  - Mejor: 885 → 955.
  - Error: 130 → 182.
  - Oportunidad perdida: 44 → 62.
  - Error grave: 38 → 46.
  - Móvil (prof. 14): 61 %.
- **Precisión de partida a prof. 16:** error medio 7,6 puntos, sesgo +1,0.
- **No probado** el tiempo real en un móvil a prof. 14.

591 tests, lint y build OK.

## Optimización web y móvil + revisión de fallos ✅ (2026-12-21)

**Análisis de partidas más rápido, misma calidad.**
- Varios Stockfish a la vez (`src/features/engine/enginePool.ts`), cada uno con posiciones enteras: 2–6 en el
  ordenador, 2–3 en el móvil y 1 en equipos justos (`analysisWorkers` en `src/lib/device.ts`).
- Cada motor recorre su tramo de atrás hacia delante (`runInLanes`): aprovecha mejor la tabla hash.
- Tiempo medio por partida en el navegador (3 partidas, ordenador de 16 hilos; `BENCH=1 CORES=16|2 DEPTH=16`):

| Profundidad | 1 motor | 6 motores |
|---|---|---|
| 16 | 37 s | 8,5 s |
| 14 | 17 s | 6 s |

- Acierto exacto frente a Chess.com (3 655 jugadas, prof. 16, 2 líneas, sin tope de tiempo):
  - antes (1 motor, hacia delante): 62,6 %; ahora (6 tramos): 62,9 %; 1 motor hacia atrás: 63,2 %.
  - ±1 clase 90,3 % → 90,1 %; Brillante 5 de 7 → 5 de 8; Gran jugada 73 de 123 → 69 de 122. Diferencias mínimas.
  - prof. 14 con 1 motor: 61,3 % hacia delante, 62,8 % hacia atrás.
- La estimación de «Analizar todas» cuenta los motores que trabajan a la vez.

**Otras mejoras de velocidad.**
- `src/lib/gameDigest.ts`: resumen en memoria de partidas y revisiones; antes se releía todo en cada navegación y
  en cada puzzle.
- Precache de la PWA: de 2 600 a 2 350 KiB (fuera las fuentes no latinas). La app se precarga desde `index.html`.

**Fallos arreglados.**
- Si el motor no se podía descargar o se caía, la pantalla se quedaba esperando: ahora avisa y deja reintentar
  (análisis, partida contra el entrenador, errores, variantes).
- Cancelar un análisis es inmediato; ya no se puede arrancar dos veces la cola.
- Explorar una variante ya no se reinicia cuando termina de analizarse otra partida.
- Visual: texto aplastado en Aperturas sin repertorio (móvil), tarjetas de Logros y Puzzle del día ilegibles en
  Arcade claro, pestaña dorada de Jugar con poco contraste.

**Pruebas.** `e2e/analysis.spec.ts` nuevo; `e2e/views.spec.ts` cubre además jefe, memoria, defiende, vitrina y kit.
602 tests, 53 e2e, lint y build OK.

**En el móvil:** ver las medidas en la sección siguiente. Sin desplegar.

### Icono nuevo: rey de neón (2026-12-21)
- Imagen del usuario en `assets/logo/original-rey-neon.jpg`; `scripts/build-logo.ts` rellena las esquinas y saca las
  maestras, `scripts/make-icons.ts` los iconos web, PWA, favicon, logo de la app y pantalla de carga, y
  `npx capacitor-assets generate --android` los de Android. El rey ocupa el 64 % del alto y cabe entero en el círculo
  seguro. Los logos anteriores están en `assets/logo/original-lima/` y `original-naranja/`.
- **Probar en el móvil sin tocar los datos del usuario:** `gradlew assembleDebug -Ppruebas` genera `app.jaque.pruebas`,
  que convive con `app.jaque` y tiene sus datos aparte. Compilar antes la web con `VITE_SUPABASE_*` vacías.
- **Medido en el Poco F3** (copia de pruebas, 1 partida de 60 posiciones a prof. 14, una vez por caso):

| Motores | Tiempo | Memoria del proceso de la WebView |
|---|---|---|
| 1 | 51 s | 306 MB |
| 2 (lo que usa por defecto) | 28 s | 419 MB |
| 3 | 21,5 s | 432 MB |

  Batería de 30,7 a 31,5 °C (pruebas cortas: el análisis seguido con 2 motores no está medido).
- 18 pantallas recorridas en la copia: sin errores ni desbordes. Icono visto en los ajustes de Android; la pantalla de
  carga no se llegó a capturar. Copia desinstalada.
- `app.jaque` actualizada con `adb install -r` (conserva los datos); no se ha abierto. Web sin desplegar.

### Acceso para otras personas (2026-12-21)
- **Google:** la pantalla de consentimiento (proyecto `jaque-517318`) pasó de «Prueba» a «En producción»; antes solo
  podía entrar la cuenta del dueño. Página principal y privacidad rellenas; sin logotipo, porque subirlo obliga a
  pasar la verificación de Google.
- **Enlace por correo:** SMTP propio activado en Supabase con Gmail (`smtp.gmail.com`, 465, contraseña de aplicación
  guardada solo en Supabase); 30 correos por hora. Envío de prueba aceptado (HTTP 200); llegó, pero a spam: la app ya avisa
  de que se mire ahí. Brevo y Resend piden dominio propio: opción si algún día se compra uno.
- Las plantillas de los correos se quedaron entonces en inglés; desde el 2026-12-23 van en español (ver más abajo).

### Tutorial guiado (2026-12-23)
- `src/features/tour/`: recorrido de 12 pasos por las pantallas reales, con la zona iluminada y el entrenador
  explicándola. Pasos y textos en `steps.ts`; colocación pura en `layout.ts` (con tests); zonas marcadas con `data-tour`.
- Sale solo tras la introducción (también si se salta), al llegar a Inicio; con prueba de nivel, después de ella. Se puede
  saltar en cualquier paso. A quien ya usaba la app no le sale solo (`jaque:tour`: `pending` | `done`).
- Volver a verlo: tarjeta en Cuenta, menú «Más» (móvil) y menú lateral (escritorio).
- Análisis solo se señala, no se abre: abrirlo arrancaría el motor.
- Pruebas: `e2e/tour.spec.ts` (3 tamaños, saltar y repetir). Desplegado en la web el 2026-12-23 con lo de amigos; instalado también en el móvil.

### Amigos: Elo, brillantes, partidas y tablón (2026-12-23)
- En Progreso › «Con tus amigos»: Elo y brillantes de cada uno, **tablón** con los últimos brillantes y perfil
  (`?v=friend&id=…`) con sus cifras frente a las tuyas, sus brillantes y sus partidas; cada partida se recorre jugada a
  jugada con sus notas (`FriendGameView`), y un brillante abre la suya. Aviso en la app cuando un amigo hace uno.
- **Permiso aparte** (`share_games`, apagado): quien ya compartía su semana no enseña nada nuevo hasta activarlo. Se suben
  las últimas 300 partidas (jugadores, resultado, jugadas y notas) y los brillantes. Al ocultarlo se borra del servidor. Política de privacidad actualizada.
- Los análisis son de cada dispositivo: cada uno sube los suyos (solo lo que falte) y el servidor descarta repetidos; una
  partida analizada sustituye a la misma sin analizar, nunca al revés. Las
  partidas de práctica (con ayudas) no cuentan.
- Avisos: se mira cada minuto con la app a la vista; solo partidas de los últimos 7 días y agrupados en uno. Con la app
  cerrada no llega nada (haría falta push del servidor).
- Código: `lib/friendFeed.ts`, `lib/friendGames.ts` (letras de las notas: no cambiarlas), `features/friends/{feedStore,Feed,FriendPage,FriendGameView,FriendToast}`. SQL: `0009_friend_brilliants.sql`,
  probado en un Postgres local (PGlite: permisos, borrados y recuento). **Aplicada en producción** (2026-12-23;
  comprobados RLS, políticas y permisos).
- Pruebas: `e2e/friends.spec.ts` (Supabase simulado). Falta probarlo con dos cuentas reales.

### Correos de acceso en español (2026-12-23)
- Las 6 plantillas de Supabase, en español, o en inglés si la cuenta usa la app en inglés (`user_metadata.lang`).
  Ficheros en `supabase/config.toml` y `supabase/templates/`; **aplicadas en producción** con `supabase config push`.
  Hasta publicar la app nueva nadie tiene idioma guardado: todos en español. No se ha enviado un correo de prueba.

### Tablón con logros y análisis que no se repiten (2026-12-23)
- **Reanálisis**: subir `REVIEW_VERSION` daba por caducado todo lo analizado y se rehacía solo (129 partidas en el móvil
  el 22). Ahora un análisis de otra versión vale (`pendingGames`, `pendingIds`); se rehace a mano en Partidas › Ajustes
  del análisis. Además Partidas pinta partidas y análisis a la vez (antes, al abrir, parecía «0 analizadas»).
- **Tablón** (`Feed.tsx`) al estilo del «activity feed» de Chess.com: una tarjeta por novedad (`groupFeed`), con quién y
  cuándo arriba y una banda de color con titular, cifra o jugada en grande y dibujo. Cada brillante lleva rival y tablero
  con la jugada marcada, y abre su partida. Sin «me gusta» ni comentarios.
- Novedades (`lib/friendFeats.ts`, `friend_feats`, últimos 30 días): niveles, logros y marcas de Elo cada 50 puntos en
  Jaque (`jaque:1250`) y en Lichess y Chess.com por ritmo (`lichess:blitz:1400`), estas con su fecha real sacada de las
  partidas importadas; las 10 primeras de cada ritmo no cuentan (rating provisional). También avisan.
- Permiso aparte (`friend_cards.share_feats`): quien ya compartía partidas tiene que aceptarlo.
- Servidor: `0010_friend_feats.sql`, **aplicada en producción** (2026-12-23; comprobados
  RLS, políticas y permisos). Instalado en el móvil y publicado en la web.

### Amigos sencillo, torneo y tutorial completo (2026-12-23)
- **Amigos** tiene pantalla propia (`?v=friends`, `FriendsPage.tsx`; Progreso solo la enlaza). Entrar es un nombre y un
  botón, que activa de una vez semana, partidas, brillantes y logros (el texto lo dice encima). «Invitar a un amigo»
  comparte `/?amigo=CÓDIGO` (`invite.ts`; hoja nativa con `@capacitor/share`); quien lo abre acepta con un toque —nunca se
  añade a nadie solo— y os veis los dos. La invitación sobrevive a la introducción y al inicio de sesión
  (`jaque:invite`). El campo admite código, enlace o el mensaje entero. Ocultar o salir: Amigos › Privacidad. Quien ya
  usaba Amigos conserva lo que tuviera activado. Política de privacidad actualizada. Sin cambios en la base de datos.
- **Torneo** (`?v=tournament`, `lib/tournament.ts`, `features/tournament/`): nombre y día. Hasta esa fecha el plan diario
  de Inicio **es** el de preparación: rota los 3 puntos débiles de tus partidas, tus errores, aperturas y partidas
  serias; dos días antes aperturas, la víspera suave y el día, calentar. Se rehace cada día con los fallos nuevos.
  Se guarda en el ajuste sincronizado `tournament`.
- **Tutorial**: el corto de la primera vez (14 pasos) y el completo (`?v=guide`, `GuidePage.tsx`): 10 capítulos sobre las
  pantallas reales, sueltos o seguidos, con marca de visto (`jaque:tour-chapters`, por dispositivo). **Función nueva →
  paso nuevo en `CHAPTERS`** (`steps.ts`) y su `data-tour`. Las pestañas de `IconTabs` ya llevan `data-tour="tab-<id>"`.
- Pruebas: `e2e/{friends,tournament,tour}.spec.ts`. Publicado en la web e instalado en el móvil (2026-12-23).
  Falta probar la invitación con dos cuentas reales.

### Torneos: intensidad y varios a la vez ✅ (2026-12-24)
- Al crear o cambiar un torneo se elige la intensidad (Sin agobios 10 min, En serio 20, A tope 40 y más partidas) y qué
  practicar (puntos débiles, errores, aperturas, partidas serias; al menos uno). Manda sobre la «Sesión diaria» del plan.
- Varios torneos, **un solo plan** (`combine` en `lib/tournament.ts`): el más cercano marca los días y cuándo se afloja,
  la intensidad es la del más serio y se junta lo elegido en todos. «Camino al torneo» es uno, con cada torneo en su día.
- Cada torneo va en su ajuste sincronizado `tournament:<id>` (`features/tournament/store.ts`); los creados antes siguen en
  `tournament`, sin intensidad, con los minutos del plan diario hasta que se elija una.
- Pruebas: `lib/tournament.test.ts` y `e2e/tournament.spec.ts`. **Sin publicar** en la web ni instalar en el móvil.

## Análisis de partidas — plan 2 (2026-12-24)
- Plan nuevo de 10 fases en `docs/plan-analisis-2.md` (de la 0 a la 9, hechas, abajo). **Queda de la 10**: revisar 10
  partidas del usuario, medir la batería sin cable y publicar en la web.
- Medido hoy a prof. 16: 62,4 % exacto, 90 % con la clase vecina y 135 discrepancias graves; 58 de los 75 fallos que
  Jaque no ve están en posiciones ya decididas.

### Fase 0 — Explicación de los fallos ✅ (2026-12-24)
- Queja del usuario: un cambio de alfil por caballo salía como «tu alfil queda sin defensa y lo capturan». Causa: se miraba
  la captura del rival sin descontar lo que acababas de comer.
- `src/lib/moveWhy.ts` (con tests): saldo de material de la línea entera (`lineBalance`), cómo se pierde (`materialCost`),
  cambio igualado (`evenTrade`) y para qué sirve una jugada (`moveIdea`). Lo usan `explain` (revisión) y `whyWrong`
  (puzzles y lecciones). Textos en inglés en `src/i18n/en/moveWhy.ts`.
- En los 748 fallos del banco (`npm run check:why`): los que decían perder material sin perderlo pasan de 20 a 0, y los que
  no daban ni causa ni idea de la mejor, de 513 a 273 (69 % → 36 %; casi todos, jugadas de estrategia → Fase 7).
- `explain` se calcula al mostrar la jugada, no al analizar (`MoveReview` ya no guarda `explanation`): vale para partidas ya
  analizadas y no frena el análisis. Recibe la jugada anterior para decir de qué evaluación vienes.
- Las clases no cambian, así que `REVIEW_VERSION` sigue en 4. Los temas guardados (botón «Puzzles: pieza colgada» y «Tus
  puntos débiles») de partidas viejas no se corrigen hasta volver a analizarlas.
- Comprobado en el navegador a 375 px con una partida real. **Sin publicar** en la web ni instalar en el móvil.

### Fase 1 — Criterios definitivos ✅ (2026-12-24)
- `docs/criterios-analisis.md`: ficha de las 12 clases (condiciones, exclusiones, frontera con las vecinas y 3 ejemplos con
  FEN) y conflictos resueltos. `docs/criterios-analisis-anexo.md`: causa de las 135 graves. Sin cambios de código.
- Causa de los 1.374 desacuerdos: motor 45 %, regla 21 %, curva 18 %, etiqueta dudosa 11 %, falta de datos 4 %. Las 135
  graves se repasaron con Stockfish completo; el resto lo reparte un script, y depende del ruido que se admita.
- La pista de las posiciones decididas se confirma: 55 de esos 58 fallos son de quien ya iba perdiendo.
- Más rentable (Fase 5): permitir mate en 3 o menos yendo perdido es Error. Simulado: 135 → 124 graves y 2.281 → 2.293
  aciertos. Es con las mismas partidas del ajuste: hay que confirmarlo con el grupo de examen de la Fase 2.

### Fase 2 — Un banco de pruebas fiable ✅ (2026-12-24)
- **`npm run eval:review -- --app`** analiza como la app en ordenador, móvil y gama baja, da la nota y acaba con error si el
  examen empeora frente a `scripts/fixtures/eval-baseline.json`. Sin `--app`, a prof. 16 con 3 líneas, como antes.
- Nota del examen (15 partidas, 1.144 jugadas): ordenador 66,4 % exacto y 29 graves; móvil 66,7 % y 30; gama baja 61,8 % y 37.
  En el móvil no se pierde calidad frente al ordenador. En las condiciones de antes: 67,2 % y 28 (ajuste: 60,2 % y 107).
- Reparto fijo en `eval-split.json`: el examen son las partidas propias y dos de titulados; el ajuste, las de Nemsko, porque casi
  todas las partidas comparten a uno de esos dos jugadores y no había otra forma de separarlos.
- La app y el banco leen la misma configuración (`analysisPlan` en `lib/device.ts`). Comprobado en el navegador: con el motor
  recién arrancado, dos partidas en gama baja dan las mismas 136 clases que el banco. Los topes van en nodos (570 por ms y
  motor medidos en este ordenador; se usan 550). El Poco F3 se imita con sus medidas (×3,2 más lento); la gama baja (×6,4)
  es una suposición, sin aparato con que medir.
- `nullMove` aceptaba posiciones en jaque. Arreglado: en el banco y en el ordenador no cambia ninguna clase; en móvil y gama
  baja cambian 9 de 7.310, porque las salidas de jaque ya no gastan repaso (examen del móvil: 764 → 763 aciertos).
  `REVIEW_VERSION` 4 → 5; las partidas ya analizadas no se rehacen solas.
- La revisión (sin contar el motor) va mucho más rápida: `capturesOn` ya no genera todas las jugadas. Mismas clases en las
  3.655 jugadas.
- 36 ejemplos reales en `review.gold.test.ts` (los genera `scripts/build-gold.ts`): 9 pendientes, con su fase. Varios son de
  partidas del examen, así que hacerlos pasar no cuenta como mejora: manda la nota.
- Las mejoras de la Fase 1, medidas por separado, están en el plan. Permitir mate en 3 o menos no se contradice en el examen,
  pero solo hay 3–5 casos y allí suma 1 acierto; la mejora grande es en el ajuste.
- **No se han podido ampliar los datos**: Chess.com exige cuenta y captcha. Lo que falta está anotado en el plan.
- `scripts/fixtures/eval-review-before.json` (clases de la v3) ya no se usa. **Sin publicar** en la web ni instalar en el móvil.

### Fase 3 — Evaluaciones comparables y guardadas ✅ (2026-12-24)
- Analizar la misma partida da siempre lo mismo: cada tramo de 8 posiciones empieza con la memoria del motor vacía (`chunksOf` y
  `runInLanes` en `lib/analyzeGame.ts`) y los topes van en nodos (`MAX_NODES` en `lib/device.ts`). Las posiciones de teoría se
  miran a prof. 10. `lineCollector` (`lib/uci.ts`) descarta la vuelta a medias cuando un tope corta la búsqueda.
- La jugada hecha se busca desde la misma posición que la mejor (`PositionEval.played`).
- Tabla nueva `gameEvals` (Dexie v9, solo en el dispositivo, ~9 KB por partida). `reclassifyOutdated` aplica las reglas nuevas al
  abrir la app, sin motor. Las partidas analizadas antes no tienen evaluaciones: hay que rehacerlas a mano una vez.
- `REVIEW_VERSION` 5 → 6. Nota del examen: ordenador 65,7 % y 30 graves; móvil 67,3 % y 26; gama baja 61,5 % y 31. En
  conjunto es neutro (cambios dentro del ruido del motor) y la línea base se ha vuelto a fijar. Detalle y pruebas descartadas
  (3 líneas, repasar dudosas), en el plan.
- Banco: las búsquedas se guardan por contenido en `.cache/eval-review/app/`, comunes a todos los perfiles, y
  `--plan='{"lines":3}'` prueba variantes. `review.gold.test.ts`: 8 ejemplos pendientes (antes 9; dos arreglados y uno nuevo).
- **Sin publicar** en la web ni instalar en el móvil.

### Fase 4 — Curva y clases base ✅ (2026-12-24)
- Entran: reglas de mate (`mateRule`) e Imprecisión hasta 0,09. `REVIEW_VERSION` 6 → 7 (las partidas analizadas desde la Fase 3
  se ponen al día solas). Examen: ordenador 66,3 % y 27 graves; móvil 68,7 % y 23; gama baja 61,7 % y 24.
- Descartada una curva nueva que mejoraba mucho en el ajuste y empeoraba en el examen. Detalle en el plan.
- Banco: opción `--tuning='{…}'` para probar umbrales de `TUNING`. **Sin publicar** en la web ni instalar en el móvil.

### Fase 5 — Imprecisión, Error, Error grave y Oportunidad perdida ✅ (2026-12-24)
- Entran: permitir mate en 3 o menos es Error si ya perdías por más de 3 (si no, Error grave); Error grave exige perder material (1
  punto o más) o permitir mate; Oportunidad perdida necesita que la jugada sea Error, y vale desde 0,30 después; alargar un mate
  nunca es un fallo. `isGift` y `costsMaterial` en `lib/review.ts`. `REVIEW_VERSION` 7 → 8.
- Examen: ordenador 66,8 % y 23 graves; móvil 69,1 % y 22; gama baja 61,9 % y 23. Mejora en los tres.
- Descartadas dos reglas para posiciones ya ganadas o perdidas: mejoran el ajuste y empeoran el examen. +6 a +3 sigue saliendo
  como fallo. **La meta de menos de 70 graves en el banco no se alcanza: quedan 103** (eran 121). Cifras en el plan.
- `review.gold.test.ts`: 8 ejemplos pendientes, 3 de ellos «datos» (hacen falta más partidas). **Sin publicar** en la web ni instalar
  en el móvil.

### Fase 6 — Brillante, Gran jugada, Complicado, Teoría y Forzada ✅ (2026-12-24)
- Entran: Brillante no se da si la segunda jugada ya daba +6; Gran jugada no vale por comer algo colgado (tampoco un peón) y exige quedar
  en 0,40 o más; Complicado no vale si basta con retirar la pieza atacada (`obviousRetreat`); la teoría se alarga 4 medias jugadas
  tras el libro (`THEORY_AFTER_BOOK`). `REVIEW_VERSION` 8 → 9 (las partidas con evaluaciones guardadas se ponen al día solas).
- Examen: ordenador 67,1 % y 23 graves; móvil 69,7 % y 22; gama baja 62,4 % y 23. Más aciertos en los tres y las mismas graves.
- **Gran jugada sale menos**: en el examen acierta 12 de 26 (antes 17), a cambio de menos falsas (10 en vez de 19).
- Banco de sacrificios reales y falsos: `brilliant-bank.json` → `node scripts/build-brilliant-bank.ts` → `review.brilliant.test.ts`
  (32 casos, 1 pendiente). `review.gold.test.ts`: 6 ejemplos pendientes, todos «datos».
- Descartado: hueco menor tras un fallo del rival y juzgar las jugadas de libro malas. Cifras en el plan. **Sin publicar** en la web ni
  instalar en el móvil.

### Fase 7 — Por qué esta clase y no otra ✅ (2026-12-24)
- `src/lib/posCause.ts` (con tests): causas de un fallo que no pierde material (enroque, clavada, tiempo, peones, rey, torre en segunda…),
  solo si se ven en la línea jugada y no en la de la mejor. Más ideas en `moveIdea` y `preventIdea` (`lib/moveWhy.ts`).
- `MoveReview.reason` guarda la regla que decidió la clase, la frontera más cercana y el dato decisivo; `explain` lo usa y la Fase 8 puede
  enseñarlo. `REVIEW_VERSION` 9 → 10: las partidas con evaluaciones guardadas se ponen al día solas; en las demás, `explain` se apaña sin él.
- Fallos sin causa ni idea: 266 → **149 de 747** (36 % → 20 %); entonces dice «No veo una causa clara» y enseña las líneas. Que digan perder
  material sin perderlo: 0. Revisadas a mano 138 explicaciones: 0 falsas y 5 confusas, corregidas.
- «El rival acababa de fallar» solo sale si de verdad falló, y dice con qué jugada.
- Las clases no cambian en ningún perfil del banco. **Sin publicar** en la web ni instalar en el móvil.

### Fase 8 — Pantalla de revisión ✅ (2026-12-24)
- «¿Por qué?» en la ficha (`review/WhyBar.tsx`, datos en `lib/classWhy.ts`): dónde cae la pérdida entre las fronteras de `TUNING`; si la
  clase la decidió otra regla (mate, regalo, sacrificio…), enseña lo que pesó y nunca una barra que la contradiga.
- Tres flechas con leyenda (`review/arrows.ts`): tu jugada, la mejor y la amenaza (`escapedThreat`), distintas en trazo y dibujo.
- Momentos clave nuevos (`lib/keyMoments.ts`): los que decidieron la partida. Se calculan al mostrarla, así que valen para revisiones ya
  guardadas; `REVIEW_VERSION` sigue en 10.
- Guía «Las 12 clases» (`review/ClassGuide.tsx`): si cambian las reglas o `review.gold.json`, ejecutar `node scripts/build-class-guide.ts`.
- Un tablero dentro de un diálogo no puede abrirse con `animate-pop`: se mide a mitad de la animación y sale pequeño.
- Las clases no cambian en ningún perfil del banco. **Sin publicar** en la web ni instalar en el móvil.

### Fase 9 — Precisión y nivel de la partida ✅ (2026-12-24)
- Precisión nueva (`gameAccuracy` en `lib/review.ts`): 100 − 2,16 × lo perdido de media por jugada, medido con `winProb`. Sin pesos por
  volatilidad ni media armónica. Desvío frente a Chess.com en el examen: ordenador 7,7 → **2,7**, móvil 7,5 → **2,7**, gama baja
  6,7 → **3,8** (meta: menos de 6). Las clases no cambian.
- La precisión por fase (resumen e informe) usa la misma fórmula: sale más baja que antes, y sus umbrales se han adaptado.
- Nivel de la partida: una recta en vez de una tabla, de 50 en 50 y marcado como aproximado (se desvía unos 500 puntos en una sola
  partida). Con menos de 10 jugadas juzgadas no hay nivel: `PlayerSummary.performance` ahora puede faltar.
- `REVIEW_VERSION` 10 → 11: las partidas con evaluaciones guardadas se ponen al día solas. **Sin publicar** en la web ni instalar en el móvil.
- Para la Fase 10: revisar los logros de precisión (85, 92 y 97 %), que ahora cuestan unos 3 puntos más.
- **Siguiente: Fase 10 (necesita al usuario)**: medir en el móvil real, revisar 10 partidas a mano y publicar.

### Fase 10 — Lo que depende de las clases ✅ (2026-12-24)
Pendiente: revisar a mano 10 partidas del usuario. Instalado en el móvil (ver abajo). **Sin publicar** en la web.

| | Antes | Ahora |
|---|---|---|
| Ejercicios de tus errores | Al reclasificar o repetir un análisis se quedaban los que ya no eran fallo, y los demás, con la solución vieja | Se ponen al día sin perder el repaso; los que ya no son fallo se quitan con su tarjeta (`storeReview`) |
| Poner al día al abrir | Una partida con datos estropeados frenaba a las demás en cada arranque; podía pisar un análisis recién repetido; tras importar una copia no se repetía | Se salta la estropeada, no pisa el nuevo e importar una copia lo vuelve a pedir |
| Rehacer un análisis | Volvía a suspender las jugadas de tu repertorio en las que te desviaste | Solo cuentan la primera vez |
| Puntos débiles | En partidas antiguas, la precisión por fases mezclaba dos escalas (apertura 64 % en vez de 70 %) | Una sola escala (`moveAccuracies`) |
| Ficha de la partida | 39 de 686 «Excelente» del banco salían como «Mejor», pero no en la lista ni en el tablón | La misma clase en todas partes |
| Tablón | Un brillante que dejaba de serlo se quedaba publicado, y las clases nuevas de la partida no se subían | Se retira y se sube la partida otra vez |
| Partidas sin evaluaciones | El botón para rehacerlas solo estaba en los ajustes del análisis | También en la ficha de la partida |

- Bien como estaban: los logros ganados no se quitan ni se avisan dos veces, y abrir la app no analiza nada por sorpresa.
- Tablón: cada dispositivo retira solo los brillantes que subió él (`jaque:friendsBrilliants`). Si no, dos dispositivos que analizan
  distinto se los quitarían y pondrían sin parar, con un aviso a los amigos cada vez. Probado con un servidor simulado.
- La precisión total y el nivel de las partidas antiguas siguen con la fórmula de su día hasta que se rehagan.
- El logro «Brillante» y su anuncio en el tablón se quedan aunque la jugada deje de serlo: ya estaba ganado.
- El e2e de amigos fallaba desde la Fase 9 (una partida de 4 jugadas ya no da nivel); corregidos sus datos.
- Logros de precisión: se quedan en 85, 92 y 97 (decisión del usuario). Medida, en el plan.

### Fase 10 — En el móvil real (2026-12-24)
- `app.jaque` actualizada en el Poco F3 con `adb install -r` (commit f91ffe4): incluye el análisis nuevo y los torneos. La base de datos
  pasó a la versión 9 y las tablas de datos quedaron idénticas, comparadas registro a registro; las partidas antiguas se abren.
- Prof. 14 con 2 motores: **26,5 s por partida** (se estimaban 35), 336 MB como máximo en la WebView, procesador a 62 °C y batería de
  30,5 a 31,7 °C. Mismas clases que el banco en 679 de 679 jugadas. Tabla y límites en el plan.
- **Falta la batería gastada**: solo se puede medir sin cable.
- Rehechas en su app 10 partidas del usuario (las otras 136 siguen con la versión 4). **Falta que las mire él.** La lista está fuera del
  repositorio.
- En sus 79 fallos había una explicación falsa («Pierdes el caballo» cuando se recupera), ya corregida en `lineBalance` (`lib/moveWhy.ts`), y
  dos dudosas sin tocar (posiciones en el plan). Las clases no cambian. Instalada en el móvil (commit 5d628ea) y vista en esa partida.
- Para otra vez: `dumpsys battery unplug` congela la temperatura y la carga que da Android; no usarlo para medirlas. Instalar por primera
  vez la copia de pruebas exige aceptar un aviso en la pantalla del Xiaomi; actualizar `app.jaque` no lo pidió.
- Antes de actualizar se puede copiar todo con `adb exec-out "run-as app.jaque tar -cf - app_webview shared_prefs files databases"`.

### Revisión: una sola flecha a la vez (2026-12-24)
- El usuario veía lioso el tablero con tres flechas. Ahora (`features/review/arrows.ts`): tras la jugada, solo la amenaza (roja, a rayas)
  y solo si la hay; en «Ver la mejor», solo la buena (verde). La jugada hecha ya no lleva flecha: la marcan las casillas y la insignia.
  La guía «Las 12 clases» hace lo mismo. Instalado en el móvil (`adb install -r`, datos intactos); sin publicar.

### Brillantes más generosos y publicación (2026-12-25)
- Publicado en la web todo el análisis nuevo (fases 1–10) y los torneos.
- Brillante (`TUNING.brilliant*`, `REVIEW_VERSION` 12): aciertos sobre los 9 de Chess.com, ordenador 5 → 8, móvil 5 → 7, gama baja 5 → 7;
  de más, 0 → 1, 1 → 2 y 1 → 3. Detalle en la ficha 1 de `criterios-analisis.md`. Con 9 casos no hay examen independiente: se ajustó con todos; en el examen general cambia una jugada por perfil, a peor (gama baja: 714 → 713 aciertos).
- Caso del usuario: 31.Txb7 (deja el alfil atacado por un peón) ya sale Brillante; está en `brilliant-bank.json`.
- Error grave: probadas 14 variantes (límite 0,20–0,30, quedar por encima de la igualdad, material, regalo del rival) y ninguna mejora en
  los tres perfiles: no se toca. En el móvil, de los 75 de Chess.com, 44 salen Error grave y 26 Error u Oportunidad perdida; 3 son de
  teoría y 2 Imprecisión. Ninguno de nuestros graves es una jugada buena para Chess.com.

### El fondo de cada jugada (2026-12-25)
- `explainParts` (`lib/review.ts`) da la explicación por partes: `main` (qué consigue, o qué pasa por jugarla), `plan`, `better` y `next` (con
  qué sigue el rival). `explain` junta las tres primeras. En la ficha se ven dos frases; el resto va plegado en «Más detalles».
- `lib/moveFacts.ts` (con tests): rasgos de las jugadas tranquilas comparando el tablero de antes y el de después (enroque libre, casilla fuerte,
  peón pasado, columnas, piezas activadas, dobles ataques evitados…) y `planAfter`, el plan sacado de la línea del motor. Un paso sale como «Plan»
  solo si también valdría si el rival pasara; si depende de su respuesta, dice «Si 12… Ae7, sigue…».
- Fallos: nuevas causas (atraso en el desarrollo, clavada o amenaza de mate antes de perder la pieza, doble ataque tras una jugada intermedia). Sin
  causa, cuenta qué hace el rival, sin decir que sea la causa, y nunca si también lo haría contra la mejor jugada.

| Banco (3.618 jugadas sin las forzadas) | Antes | Ahora |
|---|---|---|
| Buenas y de teoría que dicen algo de la propia jugada | 1.106 de 2.871 (39 %) | **2.702 (94 %)** |
| Buenas y de teoría con el plan que sigue | 0 | 1.335 (46 %) |
| Fallos sin nada concreto de lo que pasa por jugarlos | 436 de 747 (58 %) | **316 (42 %)** |
| Fallos sin eso ni para qué servía la mejor | 156 (21 %) | **80 (11 %)** |
| Dicen que pierdes material sin perderlo | 0 | 0 |

- Medido con `npm run check:why` (antes y después con el mismo medidor, que ahora cuenta también las buenas; `--group=good|bad`, `--grep=`).
- Descartado como causa de un fallo, porque en el banco sale igual en jugadas buenas que en malas: piezas del rival con más casillas o las tuyas
  con menos, caballo rival en casilla fuerte, torre rival en columna abierta, piezas contra el rey y peón pasado que avanza.
- `hasMateIn1` mira la notación («#») en vez de probar cada jugada: explicar una jugada cuesta unos 13 ms en el ordenador; sin medir en el móvil.
- Las clases y los datos guardados no cambian: `REVIEW_VERSION` sigue en 12 y vale para partidas ya analizadas. Publicado en la web el 2026-12-25; falta instalarlo en el móvil.

### La apertura de cada partida, y practicarla (2026-12-25)
- «Tus partidas»: cada fila enseña la apertura (nombre corto) y hay un filtro por apertura encima de la lista, que se conserva al abrir una
  partida y volver. En la partida, el nombre completo con «Practicar».
- `lib/gameOpening.ts` (con tests): la apertura sale de las jugadas y de `openings.json`, por posición (valen las transposiciones), sin
  análisis y sin guardar nada: la base de datos no cambia. Si las jugadas no son legales desde la posición inicial, no se dice ninguna.
  `features/openings/gameOpenings.ts` las calcula a ratos cortos: 150 partidas, con el procesador frenado 6 veces, sin pausas de más de 0,1 s.
- «Practicar» (`OpeningSheet`): «Jugarla» contra el entrenador desde la última posición con nombre, con tu color; y, si hay línea, «Repasar tu
  línea» (repertorio propio) o «Aprender las jugadas» (repertorios del curso, `/?v=openings&linea=…`). La del curso no deja repasos
  pendientes salvo que al acabar se pulse «Añadir a mi repertorio». Al terminar una línea, «Seguir jugando» desde ahí.
- Las partidas de rivales y amigos enseñan la apertura que dio Lichess o Chess.com, sin practicar. «Tus puntos débiles» sigue agrupando
  por el nombre del sitio. Publicado en la web el 2026-12-25; falta instalarlo en el móvil.

### Logros nuevos (2026-12-25)
- De 48 a **102** (54 nuevos: 16 medios, 24 difíciles y 14 épicos). Los de antes no cambian de condición ni se pierden; ahora todos llevan
  dificultad y área. El metal de la medalla dice la dificultad (bronce, plata, oro, morado), con barras de 1 a 4.
- Lógica con tests: `lib/gameFeats.ts` (hazañas de partidas) y `lib/studyFeats.ts` (estudio). Salen de lo que ya se guarda; en la duda no cuentan:
  fuera las partidas con ayudas y las del entrenador por debajo del nivel 3; remontar o ganar un final no vale por tiempo ni con abandono en mala posición.
- Calibrado con 2.500 partidas evaluadas de Lichess (1400–1650), por victoria: sin errores 5 %, remontada 11 %, final igualado 5,6 %, perfecta de 30
  jugadas 0,6 %. `lib/testHistory.ts` inventa un historial con esas frecuencias (150 partidas, 160 puzzles) y un test vigila que salgan pocos.
- Al actualizar (`ACHIEVEMENT_SET` en `store.ts`), los que ya se cumplen se dan con un solo aviso, sin XP y sin anunciarlos a los amigos
  (`bulk` en la tabla `achievements`). Igual si llegan 4 o más a la vez (importar, sincronizar). Al añadir logros, súbelo.
- El resumen de partidas (`gameStatsCache2`) se rehace una vez al abrir. Supabase no cambia.
- Descartados por no poder comprobarse: puntuación real en el torneo, ganar sin mirar el tablero, conversión de ventajas (se guarda igual aunque
  falles), seguir tu repertorio en una partida (cambia si lo editas; se usa la teoría), y partidas al ritmo lento «pensando bien».
- Publicado en la web el 2026-12-25; falta instalarlo en el móvil.

### Análisis: flecha de la mejor jugada, piezas a tu gusto y caballo en L (2026-12-26)
- Con el motor encendido, el tablero libre enseña la mejor jugada con una flecha (`EvalPanel onBest`, desde prof. 8), y el panel la dice en grande.
- `PositionEditor` («Colocar piezas»): tocar una pieza y luego las casillas, o arrastrarla; mover, borrar, turno, enroque, vaciar. Lógica en
  `lib/positionSetup.ts` (con tests). No deja analizar posiciones imposibles (reyes, peones en 1.ª u 8.ª, más de 16 piezas, el que no mueve en
  jaque), tampoco pegando un FEN: pueden tumbar el motor.
- Las flechas de caballo que pone la app salen en L en todos los tableros (`lib/knightArrow.ts`, desde `Board`). Las que dibuja el usuario con el
  botón derecho siguen rectas (las pinta chessground).

### Revisar también 960, con ventaja, desde otra posición y contra bots (2026-12-26)
- **Llegan solas** de Chess.com y Lichess: 960 y las que empiezan con ventaja de piezas o en otra posición (`startFen` y `variant` en
  `ImportedGame`; las de antes no cambian). El resto de variantes (cuatro jugadores, casa de piezas, crazyhouse, tres jaques, rey de la colina,
  atómico…) tienen otras reglas y no se importan (`readVariant` en `lib/gameKind.ts`).
- **Contra bots de Chess.com**: su API no las trae. En «Tus partidas», «Añadir partida contra un bot» → se pega el PGN (`PasteGame`, `lib/pgnImport.ts`).
  Detecta al bot y tu color, o los pregunta; la misma partida no se repite, y si luego llega sola de la cuenta, se queda esa. Solo las pegadas se
  pueden quitar (papelera en la partida). En Android, Jaque sale en «Compartir» para texto y `.pgn` (`SharedTextPlugin.java`).
- `lib/chessjs.ts`: chess.js con 960; **toda la app importa `Chess` de ahí**. El modo va en el FEN: enroques con la columna de la torre («HAha») =
  960, «KQkq» = lo de siempre. El enroque de 960 se escribe del rey a su torre, como el motor con `UCI_Chess960`, que solo se activa en esas
  posiciones. Usa partes internas de chess.js: versión fijada en 1.4.0 y vigilada por `chessjs.test.ts`; al subirla, pasar ese test.
- **Qué cuenta en cada sitio** (`lib/gameKind.ts`, con tests):

| | Bots | 960 | Ventaja u otra posición |
|---|---|---|---|
| Revisión, «¿Y si…?», reintentar, compartir, jugar desde ahí | sí | sí | sí |
| Ejercicios de tus errores | sí | sí | sí |
| «Remata tu ventaja» | sí | sí | no |
| Tus puntos débiles | sí | no | no |
| Teoría, apertura, árbol y repertorio | sí | no | no |
| Logros, récords, brillantes, «Tus mejores partidas», nivel estimado y amigos | no | no | no |

  Las pegadas a mano, aunque sean contra una persona, tampoco cuentan en la última fila.
- Comprobado: 371 partidas de Chess.com (357 de 960 y 14 con ventaja) acaban en la misma posición que da su API, y 224 de 960 de Lichess se
  reproducen enteras; 33 revisadas con el motor sin fallos; 69 partidas normales (4.437 jugadas) dan la misma revisión que con el código anterior.
- Sin probar en un móvil: «Compartir» desde Chess.com (compila; falta ver qué manda su app). Falta publicar en la web e instalarlo en el móvil.

### Torneos: ritmo, 960 y duración, y un plan a su medida (2026-12-26)
- Al crear o cambiar un torneo: ritmo (los más jugados, otro a mano o «No lo sé»), normal o 960, y días que dura. Campos opcionales en `Tournament`
  (`clock`, `variant`, `days`): un torneo sin ellos da el mismo plan y la misma `prepKey` que antes. Criterio completo en `docs/criterios-torneos.md`.
- «Jugar» admite **reloj** (`GameClock`, solo el tuyo; se para al salir y se guarda con la partida) y **960** (`lib/start960.ts`; no con el rival
  «Humano»). `/?v=match&ritmo=5%2B3&960=1` abre la partida que pide un torneo, sin ayudas ni barra de ventaja y sin tocar tus preferencias.
  La partida se guarda con su ritmo y tus tiempos; las de 960 no cuentan para logros ni nivel, como las importadas (`gameKind.ts`).
- **Salidas de 960** (`/?v=start960`, `Start960.tsx`): 10 jugadas y tres comprobaciones; 5 o 10 XP como práctica.
- Las tareas nuevas usan los tipos de tarea que ya había (`play` y `count` en `game`): un móvil con una versión anterior no falla al sincronizar el plan.
- La partida del plan solo se marca si es de esa modalidad y un ritmo parecido, jugada aquí o fuera (`fitsSpec`). Sin ritmo ni 960, vale cualquiera.
- Supabase no cambia. Falta publicar en la web e instalarlo en el móvil.

### Pieza regalada yendo ganando (2026-12-26)
- Era cierto: con mucha ventaja, dejarse una pieza podía salir Brillante. Ahora (`isGiveaway`, `TUNING.giveawayLoss` y `giveawayTrap`,
  `REVIEW_VERSION` 13), si la entrega cuesta medio peón o más, tiene que verse que tomarla le sale mal al rival. Las partidas con
  evaluaciones guardadas se ponen al día solas.
- Brillantes en el banco: ordenador 9 → 8, móvil 9 → 8, gama baja 10 → 10, con los mismos aciertos (8, 7 y 7). Partidas del usuario: 29 → 23.
- 11 casos «pieza regalada» en `brilliant-bank.json`. Límite conocido: una trampa que cuesta medio peón o más, si el motor no analizó la
  captura, se queda en Excelente o Buena. Detalle en la ficha 1 de `criterios-analisis.md`.

### Tutorial al día (2026-12-26)
- Pasos nuevos: colocar piezas, el porqué de cada jugada, practicar la apertura y partidas contra bots. Retocados: Análisis (flecha), plan
  del torneo según el ritmo y logros. Toda función nueva que lo necesite lleva su paso en `features/tour/steps.ts`.

### Instalado en el móvil (2026-12-26)
- `app.jaque` en el Poco F3 con `adb install -r` (commit 9a24650), con copia previa; datos intactos y las 151 revisiones en la versión 13.
- En el móvil: «Compartir» un PGN abre «Añadir una partida»; pasar de jugada en la revisión, 78 ms de mediana (peor, 202); leer los repasos y
  puzzles que miran los logros, menos de 30 ms.

### Probado en el móvil con toques reales (2026-12-26)
- Colocar piezas no respondía al dedo: chessground anula el «click» al soltar. Ahora un toque elige la pieza y solo se arrastra al mover el
  dedo 8 px (`DRAG_PX`, `PositionEditor.tsx`). Prueba táctil en `e2e/position-editor.spec.ts`.
- La app de Chess.com, con «Compartir», manda solo un enlace; la partida sale de **Opciones → Exportar PGN → Revisar en Jaque** (probado con
  una de 960). Las instrucciones de «Añadir una partida» y del tutorial dicen eso en Android. Sin probar con una partida real contra un bot.
- 16 pantallas recorridas: sin errores de consola ni nada fuera de la pantalla.

### Apuntar partidas de torneo (2026-12-27)
- **Pantalla nueva** `/?v=record` (`RecordGame.tsx`): se pasan las jugadas de la planilla moviendo o escribiéndolas. Se entra desde «Partidas»
  y desde «Torneo» (el que se juega hoy y los que ya acabaron). Si se cierra la app, sigue donde iba (`jaque:record`).
- Corregir una jugada mal apuntada conserva las de detrás mientras encajen (`setMove`, `lib/handGame.ts`), con «Deshacer».
- **960**: la primera fila se monta tocando dos piezas (`fenOfRow`, `lib/start960.ts`).
- **Guardar** (`SaveGame.tsx`): color, resultado (con mate sale solo), rival, día, torneo y ritmo. También desde «Análisis» («Guardar en mis
  partidas»). Se analiza como las demás; sus datos se corrigen con el lápiz de la revisión.
- Cuentan para tus puntos débiles, tus errores y la partida que pide el plan; no para logros ni nivel, como las pegadas (`isRegular`).
- Las apuntadas y las pegadas se sincronizan: cada una va en su ajuste `game:<id>` (`pasteStore.ts`). Supabase no cambia. El análisis se
  hace en cada dispositivo.
- Publicado en la web e instalado en el Poco F3 con `adb install -r` (commit 61222c1), con copia previa; datos intactos (2026-12-27). En el
  móvil se ha abierto la pantalla de apuntar, sin guardar ninguna partida.

### Aperturas a fondo, fase 1: el gambito danés (2026-12-28)
- **Guía de apertura** (`/?v=openings&guia=danes`, `OpeningGuide.tsx` y `GuideRun.tsx`): eliges «La idea», «Saber defenderme» o «Dominarla»
  (8, 42 y 83 partes) y juegas tú; el entrenador cuenta qué busca cada jugada. Subir de nivel conserva lo hecho.
- Cuatro pestañas: «¿Y si me juega esto?» (respuestas por frecuencia), «Castiga el error» (tandas de 6), «¿Y ahora qué?» y «Evita esto».
- **El danés entero**: 72 líneas (aceptado con dos peones y con uno, rechazado y sin llegar a él), 5 planes y 6 fallos propios. Frecuencias de
  33.225 partidas de Lichess (media 1000–1900). Las 199 jugadas y los 29 errores, comprobados con Stockfish a profundidad 16. Las dos entregas
  de peón dicen lo que cuestan (0,4 cada una).
- Lo aprendido entra en «Mi repertorio» y en el repaso (`repId` `g:danes`). Las jugadas comunes solo se repasan en la línea principal, no en
  las 72. No cuenta para el tope de líneas. Lo que ya se tenía no cambia.
- Progreso en el ajuste `guide:danes`: se sincroniza y se suma entre dispositivos. Supabase no cambia.
- Buscar «danés», «danish» o «C21» en Aperturas enseña primero la guía. Dos pasos nuevos en el tutorial.
- La guía pesa 14 KB comprimida (27 en inglés) y se descarga al abrirla; la primera carga de la app sube 1 KB. Va en «Descargar todo».
- No instalado en el móvil (toca en la fase 9). Formato y cómo hacer otra guía: `docs/plan-aperturas.md`.
- El validador vacía la memoria del motor antes de cada lección: N2-EST-03 fallaba o no según lo validado antes. Para ir más rápido se puede
  repartir en procesos a la vez: `--level=1` … `--level=5`, `--masters`, `--repertoires` y `--guides`.

### Aperturas a fondo, fase 2: Alien, Smith-Morra y ficha sincera (2026-12-28)
- **Alien Gambit** (`guia=alien`): 82 líneas, con qué hacer si no juegan 5…h6, si no toman en f7 o si devuelven material, y las respuestas
  tras 7.Cf3. Dice claro que es una apuesta: si el rival acierta, acabas entre dos y tres peones por debajo. Frecuencias de una muestra
  ampliada (2.038 partidas, media 1000–2300 y también rápidas); siguen siendo pocas y la ficha lo avisa.
- **Smith-Morra** (`guia=morra`): 102 líneas; aceptado, rechazado con …d3, …Cf6, …d5, …Cc6 y …e5, y los errores comunes (4.434 partidas).
- Las 604 jugadas y los 86 errores de las tres guías, comprobados con Stockfish a profundidad 16.
- **La ficha sincera** (`HonestCard.tsx`) al final de cada guía (y justo bajo los niveles si aún no has elegido): riesgo, lo que das, trampas,
  motor, resultados y estudio. Ninguna cifra está puesta a mano: `node scripts/guide-facts.ts` las calcula y el validador avisa si envejecen.
- Se encuentran buscando «alien», «caro-kann», «morra», «siciliana», «sicilian», «B15» o «B21».
- **Pantalla rota tras publicar**: pasaba de verdad. Con la app abierta (o con la versión antigua guardada), Aperturas pedía un fichero que ya
  no estaba en el servidor, y recargar no lo arreglaba. Ahora la app se pone al día sola y vuelve a la misma pantalla (`lib/staleApp.ts`), solo
  cuando la pantalla, la lección o la guía no se puede abrir, y nunca en bucle. Probado con dos versiones y su service worker.
  Quien tenga abierta una versión anterior a esta puede verla rota una última vez: «Actualizar» lo arregla.
- Tutorial: paso nuevo de la ficha y texto de las guías al día. No instalado en el móvil (toca en la fase 9).
- Cada guía pesa 13–15 KB comprimida (26–28 en inglés) y se descarga al abrirla; «Descargar todo» las incluye.
- Pendiente de vigilar: la prueba de «Descargar todo» sin conexión falló una vez con el equipo muy cargado (Playwright y Vitest a la vez). No
  se ha repetido en los 24 intentos siguientes, 5 de ellos dentro de la batería completa; no se conoce la causa.

### Aperturas a fondo, fase 3: encontrar tu apertura (2026-12-28)
- **«¿Cómo te gusta jugar?»** (`/?v=openings&buscar=preguntas`, `FindOpening.tsx`): cuatro preguntas con dibujos y sale una apertura con blancas,
  una contra 1.e4 y otra contra 1.d4, con el porqué en una frase y «Otra» para ver dos más. Se guardan las respuestas (ajuste `openingTaste`).
- **Por lo que quieres hacer** (`buscar=trampas|ataque|tranquilo|poco`): desde Aperturas o escribiéndolo en el buscador, en los dos idiomas.
- «Aprenderla» suma el repertorio a lo que ya tienes, sin quitar nada, y abre su línea principal; las guías se abren tal cual.
- Las cifras son medidas, no puestas a mano: 24 aperturas, hasta 6.000 partidas de cada una y hasta 450 revisadas con el motor en sus 12
  primeras jugadas. «Atacar al rey» se mide por los mates en 25 jugadas o menos. Detalle y límites en `docs/plan-aperturas.md`.
- Límites: de la Catalana (181) y la India de Dama (278) hay pocas partidas y la lista lo avisa; entre las defensas contra 1.d4 las diferencias
  son pequeñas.
- La primera carga casi no cambia; la pantalla nueva pesa 17 KB sin comprimir y se descarga al abrirla.
- Tutorial: paso nuevo «Encuentra tu apertura»; retocados «Añadir una línea» y «Elegir repertorio». No instalado en el móvil (toca en la fase 9).

### Aperturas a fondo, fase 4: practicar y mantener (2026-12-28)
- **«Lo que ya dominas»** en cada apertura: dominadas, flojas y sin ver, con un botón para la que toca. Sin árbol ni mapa.
- **«El rival se sale del guion»**: tandas de 3. Juegas tu apertura y el rival contesta lo que contesta la gente: algo que ya sabes, un error
  común o una jugada rara. Si no está en tus líneas, sigues 4 jugadas y el ordenador dice si la tuya vale y por qué. Hace falta haber
  aprendido una línea.
- **«En tus partidas»**: dónde te saliste, junto si se repite, con «Practicar» desde esa jugada y «Ver la partida». También sale un aviso dentro de
  la partida.
- **Ficha para los 30 repertorios** (`/?v=openings&rep=<id>`, `RepSheet.tsx`): se abre con «Practicar esta apertura» en «Mi repertorio».
- **Cambio en los repasos**: al analizar una partida, elegir otra apertura ya no cuenta como haber olvidado la tuya. Salirse dentro de ella, sí.
- Una línea de guía solo se marca como hecha cuando ya está guardada en el repertorio (antes, cerrar en ese instante la dejaba hecha sin repasos).
- Progreso y sincronización como estaban: mismas tarjetas y mismo ajuste `guide:<id>`. Supabase no cambia.
- Primera carga: 995 → 1.003 KB (318 → 321 KB comprimida). Recorrer 3.000 partidas cuesta unos 0,2 s de cálculo en PC, a trozos.
- Tutorial: paso nuevo «Practica como en una partida»; retocados «Practica tu apertura» y «Mi repertorio».
- Límites: en inglés, la ficha de un repertorio enseña solo el nombre y las jugadas (sus textos siguen en español). Fuera del guion hace falta
  que el motor funcione. No probado en un móvil de verdad ni instalado en él (toca en la fase 9).

### Aperturas a fondo, fase 5a: Stafford, defensas y partidas comentadas (2026-12-28)
- La fase 5 se ha partido. **Queda la 5b**: Evans, escocés, de Rey y Viena, cada uno con su guía, su defensa y sus partidas.
- **Gambito Stafford** (`guia=stafford`): primera guía con negras. 68 líneas y 3.126 partidas. La ficha dice claro que es arriesgado: si el rival
  acierta siempre, unos tres peones por debajo.
- **«¿Te juegan un gambito?»**: cuatro defensas, vistas desde tu lado (`contra-danes`, `contra-morra`, `contra-alien`, `contra-stafford`), 74 líneas.
  Cada gambito enlaza con su defensa y al revés.
- **Partidas comentadas** (pestaña «Partidas» de cada guía): 12 partidas reales de maestros, con enlace a su fuente. Pasan solas hasta cada parada, y
  en los momentos clave la jugada la buscas tú.
- Las 899 jugadas y los 144 errores de las 8 guías, comprobados con Stockfish, incluidas las preguntas de las partidas.
- El Stafford entra también en «Encuentra tu apertura». Es la que más partidas gana con mate rápido de las 25 medidas.
- La ficha sincera ya no cuenta cambiar alfil por caballo como «algo que das».
- Tutorial: pasos nuevos «¿Te juegan un gambito?» y «Partidas de verdad»; retocado «Aprende una a fondo».
- Primera carga: 1.003 → 1.005 KB (321 KB comprimida, igual). Las guías nuevas pesan 4–10 KB comprimidas y se descargan al abrirlas.
- Pruebas: 1.181 de Vitest, validador completo y las de Playwright, en verde.
- Límites: el Alien es raro (2 de cada 100) y su defensa tiene pocas partidas. No probado en un móvil de verdad ni instalado (toca en la fase 9).

### Aperturas a fondo, fase 5b: Evans, escocés, de Rey y Viena (2026-12-28)
- **Cuatro gambitos nuevos con blancas** (`evans`, `escoces`, `rey`, `viena`) y **cómo defenderse de cada uno** (`contra-…`): 346 líneas, en español
  y en inglés, con sus tres niveles y su ficha sincera. Cada gambito enlaza con su defensa y al revés. Con esto se cierra la fase 5.
- **12 partidas comentadas más**, reales y con enlace a su fuente (24 en total). Entre ellas, la Inmortal y la Siempreviva.
- Las 751 jugadas y los 98 errores de las ocho guías nuevas, comprobados con Stockfish, incluidas las preguntas de las partidas.
- Salen en el buscador, en las preguntas y en la búsqueda por lo que quieres hacer. **Cambio**: a quien quiere trampas y se la juega se le
  recomienda ahora el Viena (el rival falla primero en 51 de cada 100 partidas; en el danés, 42).
- **Corregido «Lo que das» en la ficha**: ahora cuenta el peón entregado aunque luego se recupere.
- Lista de gambitos en dos columnas: con ocho, la pantalla se hacía muy larga.
- Tutorial: retocado «Aprende una a fondo» (ocho gambitos).
- Primera carga: 1.005 → 1.007 KB. Las guías nuevas se descargan al abrirlas (7–10 KB comprimidas; más con el inglés).
- Pruebas: 1.201 de Vitest, validador completo y 122 de Playwright, en verde. Mirado a 375 px en los dos temas y modos.
- Límites: las partidas no se han contrastado con una segunda fuente. No probado en un móvil de verdad ni instalado (toca en la fase 9).
- **Siguiente: fase 6**, los 30 repertorios, partida en tandas en `docs/plan-aperturas.md`.

### Aperturas a fondo, fase 6a: contra la Siciliana con blancas (2026-12-28)
- **Guía nueva `alapin`** (1.e4 c5 2.c3), en español y en inglés: 128 líneas en tres niveles, 20 errores del rival con su castigo, planes, lo que no
  hay que hacer, ficha sincera y 3 partidas reales comentadas (Deep Blue – Kaspárov 1996, Tal, Karpov – Polgár). Contesta todo lo que sale al menos en
  4 de cada 100 partidas de esa posición (y en 50 o más de la muestra: 9.922 partidas).
- Las 264 jugadas y los 32 errores, comprobados con Stockfish.
- **Los repertorios no cambian.** Los cinco que juegan la Alapin (`n1-w-italiana`, `n1-w-escocesa`, `n2-w-pianissimo`, `n3-w-pianissimo`,
  `n4-w-espanola`) la ofrecen en su ficha («Una parte, a fondo») y al practicar esa línea. La guía nunca manda otra jugada que el repertorio.
- **Progreso**: nada que migrar. Hay prueba de que las líneas, sus repasos y el repertorio elegido siguen igual al aprender la guía entera, y de que
  llegan a otro dispositivo. Otra prueba impide que en las próximas tandas desaparezca alguna de las 499 líneas publicadas.
- Sale en el buscador («siciliana», «alapin», «b22»), en las preguntas y al buscar «Jugar tranquilo». Funciona con «el rival se sale del guion», «lo que ya
  dominas» y «en tus partidas» sin hacer nada más.
- En Aperturas, los gambitos tienen ahora su propio título, aparte de «Aprende una a fondo».
- **Para las siguientes tandas**: herramientas y plantilla en `scripts/guides/`, y los pasos en `docs/plan-aperturas.md` («Cómo se hace una guía»).
- Tutorial: retocados «Aprende una a fondo» y «Mi repertorio».
- Primera carga: +0,6 KB. La guía se descarga al abrirla (14 KB comprimida; otros 14 el inglés).
- Pruebas: 1.242 de Vitest, validador completo y 124 de Playwright, en verde. Mirado a 375 px en los dos temas y modos.
- Límites: la Siciliana abierta de `n5-w-espanola` queda para la 6g. Los textos de los repertorios siguen solo en español. Las partidas no se han
  contrastado con una segunda fuente. No probado en un móvil de verdad ni instalado (toca en la fase 9).
- **Siguiente: 6b**, con negras tras 1.e4 e5, frente a 2.Ac4 y 2.Cc3.

### Aperturas a fondo, fase 6b: con negras, 1.e4 e5 frente a 2.Ac4 y 2.Cc3 (2026-12-28)
- **Dos guías nuevas**, en español y en inglés, vistas desde las negras: `contra-alfil` (98 líneas, 32 errores del rival con su castigo) y
  `contra-vienesa` (71 líneas, 10 castigos). Tres niveles, planes, lo que no hay que hacer, ficha sincera y seis partidas reales comentadas
  (Aronian – Anand, Ahmed – Ivanchuk, Conquest – Howell, Ionica – Muzychuk, So – Mamedyarov, Motylev – Karjakin).
- Contestan todo lo que sale al menos en 4 de cada 100 partidas de esa posición (y en 1 de cada 200 de la apertura). Las 364 jugadas y los 60 errores,
  comprobados con Stockfish.
- El Gambito Viena (3.f4) no se repite: se enlaza `contra-viena`. Al final de cada guía, «También te puede tocar» lleva a las otras.
- **Dónde salen**: buscador («alfil», «vienesa», «cuatro caballos», «c24»…), «Aprende una a fondo», la ficha de todos los repertorios de 1…e5 (también
  los de nivel 1) y «Encuentra tu apertura» (en las preguntas y en lo que quieres hacer, junto a las aperturas de 1…e5).
- No se recomiendan como apertura: te las encuentras. Campo nuevo `met` (detalle en `docs/plan-aperturas.md`).
- **Los repertorios y el progreso no cambian.** La prueba de la 6a sigue en verde, y otra nueva impide que dos guías de negras contesten distinto a la
  misma posición.
- Tutorial: retocado «Aprende una a fondo».
- Primera carga: +0,9 KB. Las guías se descargan al abrirlas.
- Pruebas en verde: 1.251 de Vitest, validador con Stockfish de todas las guías y repertorios, y 125 de Playwright. Las lecciones, que no han
  cambiado, se validaron sin motor. Mirado a 375 px en los dos temas y modos, en español y en inglés.
- Límites: contra 4.d3 en los Dos Caballos, `n5-e4-berlinesa` juega 4…Ac5 y la guía 4…Ae7 (las dos son buenas); se decide en la 6c. Las partidas no se
  han contrastado con una segunda fuente. No probado en un móvil de verdad ni instalado (toca en la fase 9).
- **Siguiente: 6c**, Italiana y Dos Caballos, con blancas y con negras.

### Aperturas a fondo, fase 6c: Italiana y Dos Caballos, con blancas y con negras (2026-12-28)
- **Tres guías nuevas**, en español y en inglés: `italiana` (blancas, 104 líneas), `doscaballos` (negras con 3…Cf6, 83) y `piano` (negras con 3…Ac5, 97).
  Tres niveles, planes, lo que no hay que hacer, ficha sincera y nueve partidas reales comentadas (Anand – Ding, Carlsen – Dubov, Aronian – Artemiev,
  Carlsen – Bu, Zeng – Harikrishna, Xie Jun – Ivanchuk, Harikrishna – Tomashevsky, So – Carlsen, Mamedyarov – Karjakin).
- Contestan todo lo que sale al menos en 4 de cada 100 partidas de esa posición (y en 1 de cada 200 de la apertura), también si el rival no llega a la Italiana.
  Jugadas y errores, comprobados con Stockfish.
- **Resuelta la diferencia contra 4.d3**: la Berlinesa juega ahora 4…Ae7, como los demás. Quien ya tenía la línea de 4…Ac5 la conserva con sus repasos
  (campo `was`), y las guías la dan por buena. Hay pruebas de los dos casos.
- **Dónde salen**: buscador («italiana», «giuoco piano», «dos caballos», «fried liver», «c54»…), la ficha y la práctica de sus repertorios, y «Encuentra tu
  apertura». Donde hay repertorio corto y guía, «Aprenderla» abre el corto y «Ver la guía» queda al lado.
- Otra prueba impide que dos guías de negras contesten distinto a la misma posición de la Italiana.
- Tutorial: retocado «Aprende una a fondo».
- Primera carga: 1.009 KB (+0,9 KB como mucho). Las guías se descargan al abrirlas.
- Pruebas en verde: 1.263 de Vitest, validador completo con Stockfish (lecciones, partidas, repertorios y las 22 guías) y 127 de Playwright. Mirado a 375 px en
  los dos temas y modos, en español y en inglés.
- Límites: las partidas no se han contrastado con una segunda fuente. No probado en un móvil de verdad ni instalado (toca en la fase 9).
- Siguiente: 6d (hecha, abajo).

### Aperturas a fondo, fase 6d: Londres y Gambito de Dama Rehusado (2026-12-29)
- **Dos guías nuevas**, las primeras de 1.d4, en español y en inglés: `londres` (blancas, 218 líneas) y `qgd` (negras, 167). Tres niveles, planes, lo que
  no hay que hacer, ficha sincera y seis partidas reales comentadas (tres de Carlsen con el Londres; Salgado – Granda, Caruana – Nakamura y Harikrishna –
  Caruana con el Rehusado).
- **El orden de jugadas da igual**: una apertura puede tener varios inicios (`starts`), y el rival fuera del guion, «lo que dominas» y «en tus partidas» la
  reconocen aunque llegues por otro camino. Hay pruebas.
- Contestan todo lo que sale al menos en 4 de cada 100 partidas de esa posición (y en 1 de cada 200 de la apertura). Jugadas y errores, con Stockfish.
- Los repertorios no cambian, ni el progreso guardado. Una prueba nueva impide que un repertorio corto y su guía digan cosas distintas.
- **Dónde salen**: buscador («londres», «rehusado», «gambito de dama», «colle», «catalana»…), la ficha de sus repertorios y «Encuentra tu apertura».
- Tutorial: retocado «Aprende una a fondo».
- Primera carga: 1.010 KB (+1 KB). Las guías se descargan al abrirlas.
- Pruebas en verde: 1.274 de Vitest, validador completo con Stockfish (lecciones, partidas, repertorios y las 24 guías) y 133 de Playwright (una,
  `improve.spec.ts` NEW-009, falló una vez por un aviso esporádico de una flecha y pasó en las 6 repeticiones). Mirado a 375 px en
  los dos temas y modos, en español y en inglés.
- Límites: las partidas no se han contrastado con una segunda fuente. No probado en un móvil de verdad ni instalado (toca en la fase 9).
- Siguiente: 6e (hecha, abajo).

### Aperturas a fondo, fase 6e: Caro-Kann, Escandinava y Escocesa (2026-12-29)
- **Tres guías nuevas**, en español y en inglés: `caro` (negras, 181 líneas), `escandinava` (negras, 160) y `escocesa` (blancas, 115). Tres niveles, planes, lo que
  no hay que hacer, ficha sincera y nueve partidas reales comentadas (Shirov – Anand, Gashimov – Karpov, Rapport – Gukesh; Poetsch – Rapport, Anand – Mamedyarov,
  Popov – Grischuk; Carlsen – Leko, Nepomniachtchi – Aronian, Karjakin – Malinin).
- Contestan todo lo que sale al menos en 4 de cada 100 partidas de esa posición (y en 1 de cada 200 de la apertura). Jugadas y errores, con Stockfish.
- Los repertorios no cambian, ni el progreso guardado (la prueba de la 6a sigue en verde).
- **Dónde salen**: buscador, la ficha de sus repertorios y «Encuentra tu apertura». Al buscar, la que se llama justo así va primero.
- **Arreglado** el aviso esporádico de la flecha «NaN»: se dibujaba con el tablero ya quitado de la pantalla (`Board.tsx`). Fallaba hasta 1 de cada 3 veces en
  `improve.spec.ts` NEW-009; tras el arreglo, 100 de 100.
- Tutorial: retocado «Aprende una a fondo».
- Primera carga: 1.011 KB (+1 KB). Las guías se descargan al abrirlas.
- Pruebas en verde: 1.283 de Vitest, validador completo con Stockfish (lecciones, partidas, repertorios y las 27 guías) y 137 de Playwright. Mirado a 375 px en
  los dos temas y modos; cada idioma, en dos de las cuatro combinaciones.
- Límites: las partidas no se han contrastado con una segunda fuente. No probado en un móvil de verdad ni instalado (toca en la fase 9).
- Siguiente: 6f (hecha, abajo).

### Aperturas a fondo, fase 6f: Española y Berlinesa (2026-12-29)
- **Dos guías nuevas**, en español y en inglés: `espanola` (blancas, 164 líneas) y `berlinesa` (negras, 115). Tres niveles, planes, lo que no hay que hacer, ficha
  sincera y seis partidas reales comentadas (Kasparov – Karpov, Shirov – Sulskis, Carlsen – Grischuk; Anand – Carlsen, Adams – Anand, Nakamura – Carlsen).
- La Española empieza por lo que juega un aficionado (…d6, …Cf6, …a6, …Ac5). Lo de maestros (Breyer, Zaitsev, Marshall…) queda en «Dominarla».
- Contestan todo lo que sale al menos en 4 de cada 100 partidas de esa posición (y en 1 de cada 200 de la apertura). Jugadas y errores, con Stockfish.
- Los repertorios no cambian, ni el progreso guardado (la prueba de la 6a sigue en verde). Con negras, contra 3.Ab5 se puede elegir …a6 o la Berlinesa: las guías
  Dos Caballos y Giuoco Piano dan las dos por buenas y enlazan la Berlinesa.
- **Dónde salen**: buscador («española», «ruy lopez», «berlinesa», «marshall», «c67»…), la ficha de sus repertorios y «Encuentra tu apertura».
- En la ficha de un repertorio, la guía de su propia apertura sale ahora la primera.
- El script que cuenta partidas (`guide-stats.ts`) va unas 5 veces más rápido y sin gastar 10 GB de memoria, con el mismo resultado.
- Tutorial: retocado «Aprende una a fondo».
- Primera carga: 1.012 KB (+1 KB). Las guías se descargan al abrirlas.
- Pruebas en verde: 1.289 de Vitest, validador completo con Stockfish (lecciones, partidas, repertorios y las 29 guías) y 139 de Playwright. Mirado a 375 px en
  los dos temas y modos; cada idioma, en dos de las cuatro combinaciones.
- Límites: las partidas no se han contrastado con una segunda fuente. No probado en un móvil de verdad ni instalado (toca en la fase 9).
- Siguiente: 6g (hecha en parte, abajo).

### Aperturas a fondo, fase 6g: contra las antisicilianas, Kan y Taimanov (2026-12-29)
- **Quedan para la 6g-2**: Najdorf, Dragón y la Siciliana abierta con blancas (`n5-w-espanola`). Se partió para no bajar la calidad.
- **Tres guías nuevas** con negras, en español y en inglés: `antisiciliana` (125 líneas), `kan` (136) y `taimanov` (145). Tres niveles, planes, lo que no hay que hacer,
  ficha sincera y nueve partidas reales comentadas (Jones – Anand, Popadic – Sedlak, Gohlke – Wahls; Karjakin – Smirin, Saric – Fedorchuk, Felgaer – Rublevsky;
  Akopian – Giri, Liang – Carlsen, Karjakin – Ivanchuk).
- `antisiciliana` enseña una vez, para las cuatro Sicilianas, qué hacer si el rival no entra en la abierta. Es lo que más le pasa a un aficionado.
- **Repertorios**: contra la Alapin y el Smith-Morra, la Kan y la Taimanov juegan ahora …Cf6, como las otras dos. Quien ya tenía las líneas de antes las conserva con su
  progreso (`was`). Añadida 2.Ac4 en las cuatro, que no estaba.
- Contestan todo lo que sale al menos en 4 de cada 100 partidas de esa posición (y en 1 de cada 200 de la apertura). Jugadas y errores, con Stockfish.
- **Dónde salen**: buscador («siciliana», «kan», «taimanov», «alapin», «grand prix», «cerrada», «erizo»…), la ficha de sus repertorios y «Encuentra tu apertura».
- Tutorial: retocado «Aprende una a fondo».
- Primera carga: 1.013 KB (+1 KB). Las guías se descargan al abrirlas.
- Pruebas en verde: 1.298 de Vitest, validador completo con Stockfish (lecciones, partidas, repertorios y las 32 guías) y 141 de Playwright. Mirado a 375 px en
  los dos temas y modos; cada idioma, en dos de las cuatro combinaciones.
- Límites: las partidas no se han contrastado con una segunda fuente. No probado en un móvil de verdad ni instalado (toca en la fase 9).
- Siguiente: 6g-2 (hecha, abajo). Después de la 6h, antes de la fase 7, va el bloque «Que abrir la app dé ganas».

### Aperturas a fondo, fase 6g-2: Dragón, Najdorf y la Siciliana abierta con blancas (2026-12-29)
- **La 6g entera está hecha.** Tres guías nuevas, en español y en inglés: `dragon` (206 líneas) y `najdorf` (200) con negras, y `abierta` (262) con blancas. Tres niveles,
  planes, lo que no hay que hacer, ficha sincera y nueve partidas reales comentadas (Caruana – Moranda, Svidler – Carlsen, Durarbeyli – Mchedlishvili; Šarić – Nepomniachtchi,
  Baron – Nepomniachtchi, Caruana – Vachier-Lagrave; Kasparov – Ricardi, Topalov – Carlsen, Shirov – Kramnik).
- **La abierta contesta a las cuatro Sicilianas** y a lo que juega un aficionado (…d6 con …Cc6, …Cc6 y …e5, …g6, …a6, …Cf6, …d5, …b6, …e5). La Alapin sigue siendo la
  alternativa sencilla: las fichas lo dicen y cada una enlaza la otra.
- **Las dos caras no se contradicen**: prueba nueva en `repertoires.test.ts` (abierta frente a Kan, Taimanov, Dragón y Najdorf).
- **Repertorios**: cambiadas dos líneas con `was` (Dragón contra 6.f4, …Cc6; Najdorf, 13…O-O). Quien las tenía conserva las jugadas y el progreso.
- **«Jugar tranquilo» ya no ofrece carreras de ataques**: si en la línea principal los reyes enrocan en lados opuestos (`race` en `openingFacts.json`, calculado), no sale.
  Son el Dragón, la Najdorf y la abierta. Al corregir el repertorio, la Najdorf había bajado de riesgo y se colaba ahí.
- **Dónde salen**: buscador («siciliana abierta», «dragón», «najdorf», «sveshnikov», «scheveningen», «contra la siciliana»…), las fichas de sus repertorios y «Encuentra tu apertura».
- Tutorial: retocado «Aprende una a fondo» (la Siciliana, por los dos lados) y más corto: en móviles pequeños la tarjeta tapaba lo que señalaba.
- Optimizado: `guidePositions` recorre las guías en la mitad de tiempo (mismo resultado, comprobado en las 35).
- Arreglada una prueba que a veces no acababa (`openingPractice.spec.ts`): en cinco posiciones del danés hay jaque y no sabía apartar el rey. La app estaba bien.
- Primera carga: 1.014 KB (+1 KB). Las guías se descargan al abrirlas.
- Pruebas en verde: 1.309 de Vitest, validador completo con Stockfish (lecciones, partidas, repertorios y las 35 guías) y 145 de Playwright.
  Mirado a 375 px en los dos temas y modos; cada idioma, en dos de las cuatro combinaciones.
- Límites: las partidas no se han contrastado con una segunda fuente. No probado en un móvil de verdad ni instalado (toca en la fase 9).
- **Siguiente: 6h**: ver «Para la 6h» en `docs/plan-aperturas.md`. Después, antes de la fase 7, va el bloque «Que abrir la app dé ganas».

### Aperturas a fondo: 6h, trampas y catálogo, todo junto (2026-12-30)
- **Ocho guías nuevas** (43 en total), en español y en inglés: con negras, **Eslava**, **Nimzoindia**, **India de Dama**, **India de Rey** y **Grünfeld**; con blancas, el **Cambio**, la **Catalana** y
  **contra la Nimzoindia**. 1.705 líneas, con planes, lo que no hay que hacer, ficha sincera y partidas reales comentadas. **La fase 6 está terminada.**
- **Trampas a propósito**: pestaña «Trampas» en las guías y lista en «Poner trampas». 33 para poner y 19 que te ponen. Cada una dice el cebo, qué ganas si pican, qué te cuesta si no y
  cuántos pican de verdad. Si las pones en una partida, no cuentan como salirte de tu apertura.
- **Trampas de las guías nuevas**: ninguna; buscadas en las ocho y no hay ninguna que merezca la pena (motivos en `docs/plan-aperturas.md`).
- **Las guías no se contradicen**: comparadas línea a línea entre sí y con sus repertorios. Había tres contradicciones, arregladas (detalle en el plan). Hay pruebas nuevas que lo vigilan.
- **Aperturas, más corta**: el buscador sube arriba y las guías van en cuatro pestañas (con blancas, contra 1.e4, contra 1.d4, gambitos), seis de un vistazo. Antes salían las 43 seguidas.
- **Repertorios**: cambian unas pocas líneas en seis de ellos, todas con `was`: quien las tenía conserva las jugadas y el progreso. Supabase no cambia.
- **Catálogo de lo que falta** (`docs/catalogo-aperturas.md`): 187 guías en 47 tandas y 12 oleadas.
- Tutorial: paso nuevo «Pon trampas»; cambiados «Aprende una a fondo», «Gambitos» y «Busca una apertura».
- **Peso**: la primera carga queda en 1.018 KB (+4). Al juntarlo todo había subido a 1.063: el análisis de partidas traía el índice de guías entero; ahora lo pide solo cuando hace falta.
- **Comprobado**: tipos, lint, 1.354 tests, validador completo con Stockfish (43 guías, 30 repertorios, 10 partidas de maestros y los 5 niveles), 149 pruebas de Playwright y pantallas a 375 px
  en los dos temas y modos, en español e inglés. **Sin comprobar**: en un móvil de verdad, y los datos de las partidas comentadas con una segunda fuente.
- El móvil no se ha actualizado (fase 9). Lo siguiente: la oleada 1 del catálogo (`docs/plan-aperturas.md`).
