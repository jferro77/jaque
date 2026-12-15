# Siguiente sesión

**Fase completada**: 6b (identidad visual de Inicio, Plan y Lecciones), 2026-12-15. Detalle en `PROGRESS.md`.
Base: 336 tests (+1 fichero en vivo saltado), lint 0, build ✅. JQ-030 (aspecto final) y JQ-032 corregidas.

**Siguiente tarea concreta: Fase 6c — Puzzles, Aperturas y Partidas con el sistema «Nocturno»** (orden: 6b ✅ → **6c**
→ 6d → 7 → 8; ver `MASTER_PLAN.md` y `DESIGN_SYSTEM.md`, sección de pilares y tarjeta héroe).
1. `git status`. Leer `DESIGN_SYSTEM.md`. Reutilizar `PILLAR_LOOK`/`pillarSoft` (`lessons/look.ts`), `PillarTile` y
   el patrón héroe de `LessonList.tsx` (`NextUp`).
2. Puzzles (modos, puzzle del día, contrarreloj, sin fallos: color `tactics`), Aperturas (`openings`, quitar 📖 del
   entrenador de aperturas), Partidas (`analysis`; `review/GameRow.tsx`, pestañas): `Coach` en lugar de emojis,
   menos texto; tableros a juego con la paleta (piezas/casillas, `data-board`).
3. Ver cada pantalla en la vista previa (móvil y escritorio, oscuro y claro) con perfil limpio y con progreso.
4. Cerrar: documentos de esta carpeta, sección corta en `docs/STATUS.md`, commit.

**Decisión del usuario pendiente**: logo/icono de la app — ¿usar `docs/iconos/final.png`? (hoy `ui/logo.png` y los
iconos de `scripts/make-icons.ts`). Preguntarlo; si dice que sí, regenerar iconos (PWA y Android) en 6d.

**Pendiente de 6b** (no bloquea): ver «Tu plan de hoy» con tareas hechas y el plan terminado (necesita XP real del
día) y la tarjeta «Nivel completado» de Lecciones; el glifo `swords` es sencillo, revisar a 20–24 px en un móvil real.
Sin tocar en 6b: `plan/PlacementTest.tsx` y `plan/RepertoireChooser.tsx` (revisarlos en 6c o 6d).

**Pendiente de la Fase 5** (no bloquea): ver en la app 0 XP por fallo rápido (< 3 s) y el plan rehecho a mitad del
día; recorrer la prueba de nivel y la primera lección/puzzle hasta el final; conectar una cuenta real.

**Pendiente de la Fase 4** (no bloquea): ver en la app la clase «Inevitable» y los consejos del rival; medir la
memoria tras cerrar el motor; aviso de JQ-010 y, si molesta, servicio en primer plano en Android.

**Ojo con el validador**: con profundidad 14 el motor no es determinista entre ejecuciones. Si una lección no tocada
falla por pocos cp, comprobar con `--only=… --depth=18`.

**También para 6c–6d**: modo claro revisado pantalla a pantalla; JQ-031 (onboarding visual) en 6d.

**Pendiente de fases anteriores** (no bloquea): Fase 1: PWA sin conexión y aviso de versión nueva; JQ-012 en el Poco
F3; JQ-014 (login real y dos dispositivos). Fase 2: triple repetición contra el motor. Fase 3: quiz con distractores
y notas N4–N5 sin ver en la app.

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
