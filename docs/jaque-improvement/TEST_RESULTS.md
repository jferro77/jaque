# Resultados de pruebas

## 2026-12-14 · Fase 0 (línea base)
| Prueba | Resultado |
|---|---|
| `npm test` (Vitest) | ✅ 41 ficheros, 274 tests |
| `npm run lint` (oxlint) | ✅ 0 avisos |
| `tsc -b --noEmit` | ✅ 0 errores |
| Métrica quiz: correcta = opción estrictamente más larga | 190 / 473 (40 %) → JQ-002 |
| Lecciones sin ningún paso `guess` | 71 / 242 (N1 3, N2 9, N3 17, N4 22, N5 20) → JQ-001 |

No ejecutado en la fase 0 (coste alto, ya hecho el 14-12 en la auditoría): `npm run e2e` (31/31 entonces),
`validate:content` con Stockfish (242/242), comprobación de los 66 985 puzzles. Se repetirán en las fases 1–3.
Nunca probado (bloqueo externo, JQ-014): login real, sync entre dos dispositivos, push.
Android: hay mediciones reales en un Poco F3 en `docs/STATUS.md` (sesión del usuario, 14-12); en esta transformación
aún no se ha probado en ningún dispositivo.
