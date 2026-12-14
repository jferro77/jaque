# Siguiente sesión

**Fase completada**: 3e (distractores de quiz en N3 y N4; regla A-01 endurecida), 2026-12-15.
Detalle en `PROGRESS.md`. Base: 324 tests, lint 0, build ✅. Correcta = opción más larga: 2 / 473 (0,4 %).
JQ-002 y JQ-003 cerradas: la Fase 3 (contenido) está terminada.

**Siguiente tarea concreta: Fase 4 — Análisis** (orden: 3e ✅ → **4** → 5 → 6b …; ver `MASTER_PLAN.md`).
1. `git status`. JQ-009 (`lib/review.ts`): con mate en contra inevitable, cualquier jugada sale «Mejor». Reproducir con
   un test (posición con mate en contra en todas las jugadas) y dar una clase «Inevitable» o ninguna; `classByLoss` y
   `winProb` (mate → 0/1) son el punto de partida.
2. JQ-006 (`features/review/ScoutView.tsx`): «Estudia a un rival» no debe afirmar tendencias («casi siempre abre
   1.e4») con menos de 8–10 partidas con ese color; test de la función que decide el texto.
3. JQ-011 (`features/engine/engine.ts`): cerrar el motor de `getEngine()` al salir del tablero de análisis.
4. JQ-010 (Android, `review/analysisQueue.ts`): la WebView se congela en segundo plano; como mínimo, aviso
   «Analizar todas avanza solo con la app abierta».
5. Importación de Chess.com: probarla (no se probó en la auditoría); si falla sin red, dejarlo anotado.
6. Cerrar: documentos de esta carpeta, sección corta en `docs/STATUS.md`, commit.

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
