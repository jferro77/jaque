# Siguiente sesión

**Fase completada**: 3a (N3 con ejercicios de tablero, repertorio N1 corto, notas por jugada), 2026-12-14.
Detalle en `PROGRESS.md`. Base: 323 tests, lint 0, build ✅.

**Siguiente tarea concreta: Fase 3b** (orden: 3a ✅ → **3b** → 3c → 3d → 4 → 5 → 6b …; ver `MASTER_PLAN.md`).
1. `git status`. Listar las lecciones N4 sin `guess` (22: ANA-01…05, APE-01…06, EST-01…05/09, FIN-01/06/07,
   MED-05/07) con un script de una línea; ver solo su resumen y los FEN de sus pasos, no el JSON entero.
2. Diseñar ≥ 1 `guess` por lección con `node scripts/probe-position.ts "<fen>" --multipv=8` (o `moves:e4 e5 …`):
   jugada pedida a ≤ 60 cp de la mejor; si hay otra igual de buena, `exact` (enunciado que pide esa jugada) o
   `alsoAccept`. Insertar como texto al final de `steps` (no reescribir el JSON entero: el formato es mixto).
   Validar con `node scripts/validate-content.ts --level=4`.
3. Notas por jugada (`notes`, JQ-003) para los 5 repertorios N2 (`src/content/repertoires/n2-*.json`), ~6–8 jugadas
   clave cada uno; `node scripts/validate-content.ts --repertoires`.
4. Cerrar: documentos de esta carpeta, sección corta en `docs/STATUS.md`, commit.

**Pendiente para 6b** (no bloquea): colores de pilar y entrenador en Inicio/Plan/Lecciones; mensajes del entrenador
sin emojis (queda 📖 en el entrenador de aperturas); tableros a juego con la paleta; modo claro; logo/icono
(preguntar al usuario si usa `docs/iconos/final.png`).

**Pendiente de fases anteriores** (no bloquea):
- Fase 1: PWA sin conexión y aviso de versión nueva sin probar; JQ-012 en el Poco F3; JQ-014 (login real y dos
  dispositivos, pedirlo al usuario).
- Fase 2: partida contra el motor hasta triple repetición no probada en la app. Al regenerar puzzles
  (`npm run data:puzzles`) se deduplican solos; después, `npm run check:puzzles`.
- Fase 3a: modo repaso con nota por jugada no visto en la app (mismo componente que el modo aprender, sí visto).

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
