# Siguiente sesión

**Fase completada**: 3d (distractores de quiz en N5, N1 y N2; notas por jugada en los 14 repertorios N4–N5), 2026-12-15.
Detalle en `PROGRESS.md`. Base: 323 tests, lint 0, build ✅. Correcta = opción más larga: 64 / 473 (14 %; era 40 %).
JQ-003 cerrada (notas en los 30 repertorios).

**Siguiente tarea concreta: Fase 3e** (orden: 3d ✅ → **3e** → 4 → 5 → 6b …; ver `MASTER_PLAN.md`).
1. `git status`. JQ-002 en N3 (29 quiz) y N4 (33): listarlos con un script (por cada quiz `type: "quiz"`, la correcta
   `options[answer]` estrictamente más larga que todas las demás); el resumen por nivel de `validate:content` lo confirma.
2. Reescribir con script como en 3d: parches `[lección, paso, opción, texto nuevo]`; el script busca el literal JSON exacto
   de la opción antigua (debe aparecer una sola vez en el fichero) y lo sustituye, sin reformatear (CRLF/LF mezclados).
   Alargar un distractor con un detalle plausible que siga siendo falso, o acortar la correcta; `answer` y `why` igual
   (revisar que el `why` siga cuadrando). Dejar los quiz de opciones de una palabra (N1-TAC-07 paso 3, N2-TAC-03 paso 4).
   Ojo: `src/content/lessons-en/N1-MED-05.json` es la única traducción; si se toca esa lección, cambiarla también.
3. Con JQ-002 en ≤ 5 % en todos los niveles, valorar bajar el umbral de `lib/lessonRules.ts` (A-01, 1,3×) o convertir
   la estadística en aviso del validador. Si sobra sesión, empezar la Fase 4 (JQ-009, JQ-010, JQ-011, JQ-006).
4. Cerrar: documentos de esta carpeta, sección corta en `docs/STATUS.md`, commit.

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
- Fase 3a–3d: quiz con distractores nuevos y notas N4–N5 sin ver en la app; modo repaso con nota por jugada y los ejercicios nuevos de 3b/3c no vistos en la app (mismo componente
  `GuessStep`, sí visto en 3a).

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
