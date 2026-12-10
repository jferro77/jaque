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

## Siguiente: Fase 3 — Cuentas, sincronización e integraciones
Ver `PLAN.md` § Fase 3.
