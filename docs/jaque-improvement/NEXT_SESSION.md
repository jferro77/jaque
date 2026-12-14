# Siguiente sesión

**Fase completada**: 3b (N4 con ejercicios de tablero, notas por jugada en los repertorios N2), 2026-12-14.
Detalle en `PROGRESS.md`. Base: 323 tests, lint 0, build ✅.

**Siguiente tarea concreta: Fase 3c** (orden: 3a ✅ → 3b ✅ → **3c** → 3d → 4 → 5 → 6b …; ver `MASTER_PLAN.md`).
1. `git status`. Lecciones sin `guess` (32): N5 ANA-01…05, APE-01/02/03/05/07/08, EST-01/02/03/04/07, FIN-03,
   MED-02/03/04; N2 ANA-01/02/03, APE-01/02/03, CAL-06, EST-04, FIN-04; N1 APE-01/04, MED-01. Ver con un script solo
   título, objetivos y FEN de sus pasos (como en 3b).
2. ≥ 1 `guess` por lección con `node scripts/probe-position.ts "<fen>" --multipv=6 --depth=20`; jugada pedida a
   ≤ 60 cp de la mejor, `exact` o `alsoAccept` si hay otra igual de buena. Insertar como texto al final de `steps`
   (script de 3b: si la FEN del ejercicio ya está en otro paso, no usar `replace` sobre el texto completo).
   Validar con `node scripts/validate-content.ts --level=5` (y 1, 2). Ojo: la validación usa más profundidad que
   una sonda rápida; en finales con ventaja < WIN_SCORE una jugada «también ganadora» puede quedar a > 60 cp.
   Si no cabe todo, priorizar N5 y dejar N1/N2 para 3d.
3. Notas por jugada (`notes`, JQ-003) para los 6 repertorios N3 (`src/content/repertoires/n3-*.json`, CRLF: insertar
   `"notes": {…}` como texto antes del `}` final), ~8 por repertorio; `--repertoires`.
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
