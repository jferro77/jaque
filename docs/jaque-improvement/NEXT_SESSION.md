# Siguiente sesión

**Fase completada**: 3c (N5, N2 y N1 con ejercicios de tablero; notas por jugada en los repertorios N3), 2026-12-14.
Detalle en `PROGRESS.md`. Base: 323 tests, lint 0, build ✅. Lecciones sin `guess`: **0 / 242** (JQ-001 resuelta).

**Siguiente tarea concreta: Fase 3d** (orden: 3a ✅ → 3b ✅ → 3c ✅ → **3d** → 4 → 5 → 6b …; ver `MASTER_PLAN.md`).
1. `git status`. JQ-002: la correcta es la opción estrictamente más larga en ~40 % de los quiz. Listar con un script
   los quiz afectados de N5 y N1–N2 (el resumen por nivel de `validate:content` da el porcentaje; `lib/lessonRules.ts`).
2. Reescribir distractores por lotes (≈ 40–60 quiz por sesión): alargar las opciones falsas para que sean plausibles,
   o acortar la correcta; sin cambiar `answer`. Mantener `why` coherente (≤ 120 caracteres). Insertar con script
   (los ficheros mezclan LF/CRLF y sangría de 1 o 2 espacios: no reformatear el fichero entero).
3. Notas por jugada (`notes`, JQ-003) para los repertorios N4 (7) y N5 (7) si cabe: ~8 por repertorio, insertadas como
   texto antes del `}` final (script de 3c: `"@copy"` reutiliza las notas de otro repertorio con las mismas líneas).
   Validar con `node scripts/validate-content.ts --repertoires`.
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
- Fase 3a–3c: modo repaso con nota por jugada y los ejercicios nuevos de 3b/3c no vistos en la app (mismo componente
  `GuessStep`, sí visto en 3a).

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
