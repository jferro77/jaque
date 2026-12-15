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
