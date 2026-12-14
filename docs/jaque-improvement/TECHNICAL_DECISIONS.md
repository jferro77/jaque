# Decisiones técnicas de la transformación

Las decisiones de base (stack, datos, sync genérica, Stockfish lite, FSRS, Glicko-2…) están en `PLAN.md` §1 y en
`docs/STATUS.md`; no se re-debaten aquí. Solo se anotan las nuevas.

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-14 | La transformación se documenta en `docs/jaque-improvement/`; `docs/STATUS.md` sigue recibiendo un resumen corto por sesión (regla de `CLAUDE.md`) | Mantener las dos memorias sin duplicar: aquí el detalle, allí el historial |
| 2026-12-14 | Ids nuevos `JQ-nnn` en `ISSUES.md`, citando el id de la auditoría del 14-12 si existe | Trazabilidad sin redescubrir incidencias |
| 2026-12-14 | Orden de fases 1 → 2 → 6a → 3 → 4 → 5 → 6b → 7 → 8 | Fijar sistema de diseño y entrenador antes de rehacer las pantallas de lecciones y plan |
| 2026-12-14 | Las comprobaciones de catálogo (puzzles, lecciones) se harán con scripts versionados en `scripts/`, no con ficheros sueltos | La auditoría usó `.mjs` fuera del repo y no se pueden repetir |
