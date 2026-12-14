# Inventario de Jaque (fase 0, 2026-12-14)

## Tecnologías
React 19 · TypeScript 7 · Vite 8 · Tailwind 4 (tokens en `src/index.css`, tema claro/oscuro con `light-dark()`) ·
chessground 9 (tablero) · chess.js 1.4 (reglas) · Stockfish 19 lite single-thread WASM en Web Worker
(`public/engine/`, copiado por `scripts/copy-engine.ts`) · Dexie 4 (IndexedDB) · ts-fsrs 6 · Supabase (auth + sync) ·
vite-plugin-pwa (`registerType: 'prompt'`) · Capacitor 9 (Android: notificaciones locales, haptics, splash) ·
Vitest 5 · Playwright · oxlint. Fuente: Nunito Variable. Despliegue: Vercel/Cloudflare (`vercel.json`, `wrangler.toml`).

## Navegación
Propia por query (`/?v=…`), `src/lib/route.ts`; vistas: home, puzzles, openings, lessons, lessonReview, analysis,
account, review (tabs games/report/tree/scout), mistakes, play, placement, repertoire, progress, achievements, daily, run.
Raíz: `src/App.tsx` (513 líneas).

## Funcionalidades → código
| Área | Pantallas (`src/features/`) | Lógica (`src/lib/`) | Datos |
|---|---|---|---|
| Lecciones | `lessons/LessonList, LessonViewer, LessonReview, steps/*, visual.tsx` (CoachText) | `lesson.ts, lessonRules.ts, lessonObjectives.ts, lessonI18n.ts, learning.ts` | `src/content/lessons/*.json` (242: TAC 44, FIN 42, EST 39, CAL 33, MED 33, ANA 22, APE 29; N1 41, N2 46, N3 52, N4 57, N5 46), `lessons-en/` (1), esquema `content/schema.ts` |
| Puzzles | `puzzles/PuzzleTrainer, PuzzleSolver`; `gamification/DailyPuzzle, PuzzleRun` | `puzzles.ts, glicko.ts, srs.ts, dailyPuzzle.ts, rush.ts` | `public/data/puzzles/` (13 franjas + index, 66 985) |
| Aperturas | `openings/OpeningTrainer`, `plan/RepertoireChooser` | `openings.ts, openingNames.ts, repertoire.ts, tree.ts, deviations.ts` | `src/content/repertoires/` (30, 541 líneas), `public/data/openings.json` |
| Tus partidas | `review/*` (ReviewPage, GameReviewView, InsightsView, ScoutView, MistakeTrainer, PlayVsEngine…) | `external.ts, analyzeGame.ts, analyzeAll.ts, review.ts, insights.ts, highlights.ts, scout.ts, gameSummary.ts, whyWrong.ts, moveIdea.ts` | Dexie `games`, revisiones |
| Motor | `engine/engine.ts, EvalPanel, AnalysisPage, WhyWrong` | `uci.ts, device.ts, perf.ts` | — |
| Plan / nivel | `plan/DailyPlan, PlacementTest, todayPlan.ts, level.ts`; `home/*` | `plan.ts, placement.ts, strength.ts, levels.ts` | ajustes `dayPlan`, `placement` |
| Gamificación | `gamification/*` (Progress, Achievements, StreakCalendar, Toasts, TodayCard, Flame) | `xp.ts, streak.ts, achievements.ts, reminders.ts` | — |
| Cuenta / sync | `account/*` (AccountPage, sections, PrivacyPage) | `supabase.ts, sync.ts, syncSpecs.ts, backup.ts, storage.ts, errorReport.ts` | `supabase/migrations/0001–0006`, función `send-reminders` |
| Onboarding | `onboarding/Onboarding, state.ts` | — | — |
| UI común | `src/ui/` (Mascot = caballo actual, Logo, Icon, Flame, KingChip, dialogs, ErrorBoundary, UpdateToast) | — | — |
| Idiomas | `src/i18n/` (`t('…')`, `en/` completo) | `notation.ts` | — |

## Entrenador actual (a sustituir en fase 6)
`src/ui/Mascot.tsx` (caballo SVG, `mood` happy/wow/calm) usado en `home/CoachGreeting.tsx`; y `CoachText` en
`lessons/visual.tsx` (bocadillos de lecciones: Explain/Demo/Guess). Buscar también el caballo en logo/iconos.

## Calidad y scripts
- Tests: 41 ficheros, 274 tests (`*.test.ts` junto a la lógica). E2E: `e2e/` (views, play, offline).
- `npm run validate:content` (estructura + legalidad + Stockfish prof. 14), `scripts/probe-position.ts` (MultiPV para
  diseñar ejercicios), `scripts/a11y-audit.js`, `bundle-size.ts`,
  `fetch-puzzles.ts`, `fetch-openings.ts`, `build-curriculum.ts`, `make-icons.ts`.
- Sistemas críticos (riesgo de pérdida de progreso): `lib/db.ts`, `lib/sync.ts` + `syncSpecs.ts`, `lib/backup.ts`,
  `lib/storage.ts`, service worker / `pwaUpdate.ts`.

## Documentación previa útil
`PLAN.md` (decisiones técnicas cerradas), `docs/STATUS.md` (historial por fase, 1 400 líneas: leer solo la sección
que toque), `docs/auditoria-2026-12-14.md` (incidencias A/M/B/E), `docs/curriculum.md`, `docs/android.md`,
`docs/supabase.md`, `docs/deploy.md`.
