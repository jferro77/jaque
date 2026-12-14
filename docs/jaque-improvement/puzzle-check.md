# Comprobación de puzzles

Generado con `node scripts/check-puzzles.ts` sobre 66985 puzzles (13 franjas, datos del 2026-12-10).

| Tipo | Origen | Nº | Ejemplos |
|---|---|---|---|
| Misma posición de partida que otro puzzle (otro id) | dato de Lichess | 67 | 9Zmeh (= E6MiZ), gReXV (= yWoRh), qNkoZ (= bPSId), zFGVg (= 7nCuN), JTbYE (= JjcVR) |
| Rating fuera del rango nominal de la franja extrema (acotada por diseño) | dato de Lichess | 20 | 497PU (399 en r0400.json), AaweX (399 en r0400.json), EGZeY (399 en r0400.json), FvzMe (399 en r0400.json), gkijr (399 en r0400.json) |
