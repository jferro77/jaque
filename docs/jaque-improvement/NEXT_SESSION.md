# Siguiente sesión

## Etapa «Mejora continua» — estado (2026-12-20)
**I1–I13 y A1 hechas** (I13: NEW-015 «Implementada», datos `public/data/explorer/n1…n5.json` con `npm run data:explorer`, fuente en `docs/explorer-data.md`; UI en `features/openings/HumanStats.tsx`) (I12: NEW-014 «Implementada», Maia-1 en `lib/maia/` + «Estilo: Humano» en Jugar; modelos en `public/maia/`) (I11: NEW-013 «Implementada», `lib/weekly.ts` + `features/plan/WeeklyCard.tsx`) (I10: NEW-010 «Implementada», partidas en `content/masters.json`) (I8–I9: NEW-009, NEW-011 y NEW-012 «Implementada»; I1–I7 «Verificada» por A1).
**Siguiente: sesión A2**, auditoría selectiva de I8–I13 (NEW-009…015) en `MODIFIED_SCOPE_AUDIT.md`, como A1. Glosario: `content/glossary.json` + `i18n/en/glossary.ts` (validados por
`validate:content`), `GlossText`/`GlossaryScope` en `features/glossary/`. Voz: `ui/speech.ts` y `ui/SpeakButton.tsx`
(ya en `CoachSays` y `CoachText`). Huecos del repertorio: `lib/deviations.ts` y tabla `repReplies` (I13 puede
usarlos). Pistas: `ui/hotkeys.ts` (`useHotkeys`) y `ui/ShortcutsHelp.tsx` para atajos nuevos; `Board` admite
`confirm`; `dueCards` ya aplica el tope de repasos (MEJ-006); `lib/share.ts` (`toPgn`). Al añadir una vista nueva,
añadirla a `e2e/views.spec.ts`; al añadir datos en `public/data/` que deban ir sin conexión, a `account/offline.ts`;
al añadir una tabla Dexie solo local, a `lib/backup.ts`. Para dos servidores de desarrollo a la vez: `npx vite --port
5188 --strictPort --bypass-lock`.

**Etapa 1 terminada. Aprobadas** NEW-001…007, NEW-009…015, NEW-020 (con modificaciones, `FEATURE_IDEAS.md` §10
al final) y MEJ-001…012; **rechazada** NEW-008; grupo D sin decisión (no implementar). Plan por sesiones en
`MASTER_PLAN.md`. No implementar nada que no esté «Aprobada».

Al empezar la próxima sesión:
1. Leer este fichero → `APPROVAL_BACKLOG.md` (qué está aprobado) → la ficha de cada ID aprobado en `FEATURE_IDEAS.md`.
2. **No** repetir la investigación (`COMPETITIVE_RESEARCH.md` la recoge con fuentes). Solo ampliar si el usuario pide
   «investiga más NEW-xxx», añadiendo una sección fechada.
3. Si hay aprobaciones: anotarlas en el historial del backlog con las palabras del usuario, pasar a «En
   implementación», planificar (dependencias en `FEATURE_IDEAS.md` § 8: NEW-001 antes que NEW-002 y NEW-003), y
   registrar cada entrega en `IMPLEMENTATION_LOG.md`. Al terminar, auditoría selectiva en `MODIFIED_SCOPE_AUDIT.md`.
4. Si no hay aprobaciones: no implementar nada.

Pistas técnicas ya comprobadas para implementar (ahorran exploración):
- Motor: `features/engine/engine.ts` (`play(fen, skill)` usa `Skill Level`; `analyse` admite `multipv`).
- Jugar posiciones: `features/review/PlayVsEngine.tsx` (vista `play` en `lib/route.ts`, solo con FEN; se abre desde
  `GameReviewView.tsx:239`). Navegación: `App.tsx:50-58`.
- Tipos de paso de lección: `content/schema.ts` (`explain`, `demo`, `guess`, `quiz`); validador `scripts/validate-content.ts`.
- Errores de partidas: `analysisQueue.ts:333-345` (`db.mistakes`, tarjetas FSRS, `findDeviation` solo para desvíos propios).
- Maestría por tema: `lib/learning.ts` (`themeMastery`). Habilidad «Aprovechar ventaja»: `lib/insights.ts`.

## Pendiente del usuario (fuera del código, de la transformación anterior)
- Pruebas reales (JQ-014): login real (enlace mágico y Google), sync entre dos dispositivos, avisos push.
- Android (Poco F3): APK instalado pero no visto en pantalla; JQ-012 (pausa por batería tras recargar), JQ-010
  («Analizar todas» con la pantalla apagada), memoria del motor (JQ-011).
- (Hechos según `docs/STATUS.md`: logo nuevo, migración 0007 aplicada, `send-reminders` redesplegada, web publicada.)

## Limitaciones conocidas
- Inglés incompleto (JQ-015): lecciones (1/242), repertorios, avisos de `send-reminders`.
- `npm audit` de desarrollo: 9 avisos sin arreglo compatible (JQ-035). Producción: 0.
- Revisiones de partidas guardadas antes de la fase 4 siguen diciendo «Mejor» con mate en contra.
- Puzzles: 67 posiciones repetidas (no se regeneran para no romper el puzzle del día ni el repaso).
- Validador con profundidad 14 no determinista: si una lección no tocada falla por pocos cp, `--only=… --depth=18`.
- El campo `icon` (emoji) de `lib/achievements.ts` sigue en los datos sin pintarse.

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
