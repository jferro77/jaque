# Decisiones técnicas de la transformación

Las decisiones de base (stack, datos, sync genérica, Stockfish lite, FSRS, Glicko-2…) están en `PLAN.md` §1 y en
`docs/STATUS.md`; no se re-debaten aquí. Solo se anotan las nuevas.

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-14 | La transformación se documenta en `docs/jaque-improvement/`; `docs/STATUS.md` sigue recibiendo un resumen corto por sesión (regla de `CLAUDE.md`) | Mantener las dos memorias sin duplicar: aquí el detalle, allí el historial |
| 2026-12-14 | Ids nuevos `JQ-nnn` en `ISSUES.md`, citando el id de la auditoría del 14-12 si existe | Trazabilidad sin redescubrir incidencias |
| 2026-12-14 | Orden de fases 1 → 2 → 6a → 3 → 4 → 5 → 6b → 7 → 8 | Fijar sistema de diseño y entrenador antes de rehacer las pantallas de lecciones y plan |
| 2026-12-14 | Las comprobaciones de catálogo (puzzles, lecciones) se harán con scripts versionados en `scripts/`, no con ficheros sueltos | La auditoría usó `.mjs` fuera del repo y no se pueden repetir |
| 2026-12-14 | `Spec.merge` puede devolver null (regla general) y solo se aplica si los dos lados cambiaron desde la base; `mergeOnImport: false` para las copias | Fusionar con la base (filas repetidas por el margen del cursor) o con una copia antigua deshacía progreso en tarjetas FSRS |
| 2026-12-14 | Tarjetas FSRS en conflicto: gana la que vence antes, entera | El estado de FSRS no se combina por campos; perder un repaso «bien» es menos grave que perder un fallo |
| 2026-12-14 | Puzzles repetidos: se deduplican al generar, no en los datos ya publicados | Quitar filas cambia el índice del puzzle del día y deja tarjetas FSRS sin puzzle; 67 de 66 985 no molestan |
| 2026-12-14 | La franja extrema de puzzles es nominal (`r0400` admite < 400 y `r2800` lo que pase de 2800) | Es como lo genera `ratingBand`; el comprobador lo informa como dato de Lichess, no como error |
| 2026-12-14 | Triple repetición con historial de FEN propio (`gameStatus`), no con `Chess.history` | Las pantallas guardan FEN sueltos; comparar piezas/turno/enroques/al paso es la regla FIDE |
| 2026-12-15 | Clase `forced` («Inevitable») sin subir `REVIEW_VERSION` | Subirla obliga a reanalizar todas las partidas (minutos por partida en el móvil) por un caso raro; las revisiones viejas guardan «Mejor» y la tabla tolera que falte la clave |
| 2026-12-15 | El motor compartido se cierra por inactividad (60 s), no por pantalla | Lo usan 8 pantallas; contar usuarios por pantalla obligaba a tocarlas todas y cerrar/abrir al navegar cuesta ~1 s cada vez |
| 2026-12-15 | Prueba de Chess.com como test de Vitest que solo corre con `npm run check:chesscom` | Un script de `scripts/` no puede importar `src/lib/external.ts` (el typecheck de scripts exige extensiones); `npm test` no debe depender de la red |
