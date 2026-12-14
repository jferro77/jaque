# Siguiente sesión

**Fase completada**: 4 (análisis de partidas y Stockfish), 2026-12-15. Detalle en `PROGRESS.md`.
Base: 329 tests (+1 fichero en vivo saltado), lint 0, build ✅. JQ-009 corregida; JQ-006 y JQ-011 corregidas sin
ver en la app; JQ-010 mitigada con aviso; importación de Chess.com probada contra la API real (`npm run check:chesscom`).

**Siguiente tarea concreta: Fase 5 — Onboarding, plan y gamificación** (orden: 4 ✅ → **5** → 6b …; ver `MASTER_PLAN.md`).
1. `git status`. Recorrido de usuario casual con perfil limpio en la vista previa (onboarding → prueba de nivel →
   plan del día → primera lección/puzzle); anotar fricciones en `ISSUES.md`.
2. JQ-007 (`lib/xp.ts`): fallo con jugada al azar da 2 XP y mantiene la racha → 0 XP si se responde en < 3 s; test.
3. JQ-016 (`features/plan/todayPlan.ts`): si el nivel cambia a mitad del día, el plan se rehace y su celebración no
   sale → conservar el progreso del día al rehacer; test.
4. Cerrar: documentos de esta carpeta, sección corta en `docs/STATUS.md`, commit.

**Pendiente de la Fase 4** (no bloquea): ver en la app la clase «Inevitable» (necesita una partida analizada con
mate en contra) y los consejos del rival; medir la memoria tras cerrar el motor (Cuenta → Acerca de → Rendimiento o
DevTools); aviso de JQ-010 y, si molesta, servicio en primer plano en Android.

**Ojo con el validador**: con profundidad 14 el motor no es determinista entre ejecuciones (depende de lo analizado
antes). En 3c, N2-EST-03 (Cd5, a prof. 20 es la mejor) falló una vez por 64 cp y pasó sola; N1-CAL-01 tenía g3 como
alternativa a 61 cp y se quitó. Si una lección no tocada falla por pocos cp, comprobar con `--only=… --depth=18`.

**Pendiente para 6b** (no bloquea): colores de pilar y entrenador en Inicio/Plan/Lecciones; mensajes del entrenador
sin emojis (queda 📖 en el entrenador de aperturas); tableros a juego con la paleta; modo claro; logo/icono
(preguntar al usuario si usa `docs/iconos/final.png`).

**Pendiente de fases anteriores** (no bloquea):
- Fase 1: PWA sin conexión y aviso de versión nueva sin probar; JQ-012 en el Poco F3; JQ-014 (login real y dos
  dispositivos, pedirlo al usuario).
- Fase 2: partida contra el motor hasta triple repetición no probada en la app. Al regenerar puzzles
  (`npm run data:puzzles`) se deduplican solos; después, `npm run check:puzzles`.
- Fase 3a–3e: quiz con distractores nuevos y notas N4–N5 sin ver en la app; modo repaso con nota por jugada y los ejercicios nuevos de 3b/3c no vistos en la app (mismo componente
  `GuessStep`, sí visto en 3a).

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
