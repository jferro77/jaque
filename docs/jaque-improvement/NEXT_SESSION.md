# Siguiente sesión

**Fase completada**: 5 (onboarding, plan y gamificación), 2026-12-15. Detalle en `PROGRESS.md`.
Base: 336 tests (+1 fichero en vivo saltado), lint 0, build ✅. JQ-007 y JQ-016 corregidas (lógica, con tests, sin ver
en la app); JQ-030 corregida y vista en la vista previa con una cuenta simulada. Nuevas: JQ-031, JQ-032.

**Siguiente tarea concreta: Fase 6b — Identidad visual de Inicio, Plan y Lecciones** (orden: 5 ✅ → **6b** → 6c → 6d
…; ver `MASTER_PLAN.md` y `DESIGN_SYSTEM.md`).
1. `git status`. Leer `DESIGN_SYSTEM.md` (tokens y `Coach` de 6a) y la lista de UI visual de `docs/STATUS.md`.
2. Inicio (`features/home/`), Plan (`features/plan/DailyPlan.tsx`) y Lecciones (`features/lessons/LessonList.tsx`):
   colores de pilar, entrenador (`Coach`) en lugar de emojis (el saludo aún dice 🧩; la lista del curso usa ⚔️🧠👑…),
   menos texto y más visual; estado «Conectado» (JQ-030) con el estilo nuevo; JQ-032 (texto de «Tu nivel»).
3. Ver cada pantalla en la vista previa (móvil y escritorio) con perfil limpio y con progreso.
4. Cerrar: documentos de esta carpeta, sección corta en `docs/STATUS.md`, commit.

**Pendiente de la Fase 5** (no bloquea): ver en la app 0 XP por fallo rápido (< 3 s) y el plan rehecho a mitad del
día (cambiar nivel en «Ajustar plan» tras hacer una tarea); recorrer la prueba de nivel y la primera lección/puzzle
hasta el final; conectar una cuenta real y ver el estado «Conectado». JQ-031 (onboarding con mucho texto) va en 6d.

**Pendiente de la Fase 4** (no bloquea): ver en la app la clase «Inevitable» (necesita una partida analizada con
mate en contra) y los consejos del rival; medir la memoria tras cerrar el motor (Cuenta → Acerca de → Rendimiento o
DevTools); aviso de JQ-010 y, si molesta, servicio en primer plano en Android.

**Ojo con el validador**: con profundidad 14 el motor no es determinista entre ejecuciones (depende de lo analizado
antes). En 3c, N2-EST-03 (Cd5, a prof. 20 es la mejor) falló una vez por 64 cp y pasó sola; N1-CAL-01 tenía g3 como
alternativa a 61 cp y se quitó. Si una lección no tocada falla por pocos cp, comprobar con `--only=… --depth=18`.

**También para 6b–6d**: mensajes del entrenador sin emojis (queda 📖 en el entrenador de aperturas); tableros a juego
con la paleta; modo claro; logo/icono (preguntar al usuario si usa `docs/iconos/final.png`).

**Pendiente de fases anteriores** (no bloquea):
- Fase 1: PWA sin conexión y aviso de versión nueva sin probar; JQ-012 en el Poco F3; JQ-014 (login real y dos
  dispositivos, pedirlo al usuario).
- Fase 2: partida contra el motor hasta triple repetición no probada en la app. Al regenerar puzzles
  (`npm run data:puzzles`) se deduplican solos; después, `npm run check:puzzles`.
- Fase 3a–3e: quiz con distractores nuevos y notas N4–N5 sin ver en la app; modo repaso con nota por jugada y los ejercicios nuevos de 3b/3c no vistos en la app (mismo componente
  `GuessStep`, sí visto en 3a).

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
