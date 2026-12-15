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

## 2026-12-14 · Fase 1
| Prueba | Resultado |
|---|---|
| `npm test` (Vitest) | ✅ 41 ficheros, 280 tests (+6: 5 de sync/copias JQ-018, 1 de JQ-012) |
| Tests JQ-018 sin la fusión nueva | ❌ los 3 de dos dispositivos fallan (reproducen la pérdida) → ✅ con ella |
| `npm run lint` (oxlint) | ✅ 0 avisos |
| `npm run build` (tsc + vite + PWA) | ✅ (precache 106 entradas, 1,19 MB) |
| `npm run e2e` (Playwright) | ✅ 32/32 (ahora también comprueba el título de cada vista) |
| Vista previa, perfil limpio: 22 URL de las 17 vistas, atrás/adelante | ✅ sin errores de consola; JQ-019 encontrado y corregido |

No probado: PWA sin conexión y aviso de versión; login real, sync con Supabase real y dos dispositivos (JQ-014);
JQ-012 en Android (la API de batería solo da datos reales en el móvil).

## 2026-12-14 · Fase 2
| Prueba | Resultado |
|---|---|
| `npm test` (Vitest) | ✅ 43 ficheros, 319 tests (+39: 33 de reglas, 5 del comprobador de puzzles, 1 del selector de temas) |
| `npm run lint` (oxlint) | ✅ 0 avisos |
| `npm run build` (tsc + vite + PWA) | ✅ (precache 106 entradas, 1,19 MB) |
| `npm run check:puzzles` (66 985 puzzles) | ✅ 0 errores nuestros; 67 posiciones repetidas y 20 ratings < 400 (datos de Lichess). `puzzle-check.md` |
| Vista previa: selector de temas | ✅ «Más comunes» (10) primero, 8 grupos, sin recuentos |

No ejecutado: `npm run e2e` (sin cambios de navegación), `validate:content` (sin cambios de lecciones). No probado en la
app: partida contra el motor hasta triple repetición (cubierto con tests de `gameStatus`), repaso con tarjeta huérfana.

## 2026-12-14 · Fase 3a
| Prueba | Resultado |
|---|---|
| `npm test` (Vitest) | ✅ 44 ficheros, 323 tests (+2 de notas por jugada; umbral de líneas de `placement.test` 500 → 450) |
| `npm run lint` (oxlint) | ✅ 0 avisos |
| `npm run build` | ✅ |
| `validate:content --level=3` (Stockfish prof. 14) | ✅ 52/52 (3 con avisos previos) |
| `validate:content --repertoires` (Stockfish) | ✅ 30/30 (499 líneas, 2326 jugadas del alumno) |
| `validate:content --no-engine` (todo) | ✅ estructura, reglas A-01/A-04 y traducción |
| Lecciones sin `guess` | 54 / 242 (N1 3, N2 9, **N3 0**, N4 22, N5 20) |

No ejecutado: Stockfish sobre N1, N2, N4, N5 (sin cambios), `npm run e2e`.

## 2026-12-14 · Fase 3b
| Prueba | Resultado |
|---|---|
| `npm test` (Vitest) | ✅ 44 ficheros, 323 tests |
| `npm run lint` (oxlint) | ✅ 0 avisos |
| `npm run build` | ✅ |
| `validate:content --level=4` (Stockfish) | ✅ 57/57, sin avisos |
| `validate:content --repertoires` (Stockfish) | ✅ 30/30 (499 líneas, 2326 jugadas del alumno) |
| `validate:content --no-engine` (todo) | ✅ 242/242, traducción 1/1 |
| Lecciones sin `guess` | 32 / 242 (N1 3, N2 9, N3 0, **N4 0**, N5 20) |

No ejecutado: Stockfish sobre N1, N2, N3, N5 (sin cambios), `npm run e2e`. No visto en la app: los ejercicios nuevos ni
las notas N2 (mismo componente ya visto en 3a).

## 2026-12-14 · Fase 3c
| Prueba | Resultado |
|---|---|
| `npm test` (Vitest) | ✅ 44 ficheros, 323 tests |
| `npm run lint` (oxlint) | ✅ 0 avisos |
| `npm run build` | ✅ |
| `npm run validate:content` (todo, Stockfish) | ✅ 242/242 (4 avisos en lecciones no tocadas: N1-EST-01, N1-MED-04, N3-MED-04, N3-MED-06), traducción 1/1, repertorios 30/30 |
| Lecciones sin `guess` | **0 / 242** |
| Correcta = opción más larga (JQ-002) | N1 46 %, N2 48 %, N3 27 %, N4 30 %, N5 53 % |

No ejecutado: `npm run e2e`. No visto en la app: los ejercicios nuevos ni las notas N3 (mismos componentes ya vistos en 3a).

## 2026-12-15 · Fase 3d
| Prueba | Resultado |
|---|---|
| `npm test` (Vitest) | ✅ 44 ficheros, 323 tests |
| `npm run lint` (oxlint) | ✅ 0 avisos |
| `npm run build` | ✅ |
| `npm run validate:content` (todo, Stockfish) | ✅ 242/242 (los mismos 4 avisos de 3c en lecciones no tocadas), traducción 1/1, repertorios 30/30 |
| `validate-content --repertoires --fast` tras añadir las notas N5 | ✅ 30/30 |
| Correcta = opción más larga (JQ-002) | N1 2 %, N2 1 %, N3 27 %, N4 30 %, N5 0 % (total 64/473, 14 %) |

No ejecutado: `npm run e2e`. No visto en la app: quiz con los distractores nuevos ni notas N4–N5 (mismos componentes).

## 2026-12-15 · Fase 3e
| Prueba | Resultado |
|---|---|
| `npm test` (Vitest) | ✅ 44 ficheros, 324 tests |
| `npm run lint` (oxlint) | ✅ 0 avisos |
| `npm run build` | ✅ |
| `npm run validate:content` (todo, Stockfish) | ✅ 242/242 (los mismos 4 avisos de motor de 3c–3d en lecciones no tocadas), traducción 1/1, repertorios 30/30 |
| `validate-content --no-engine --strict-rules` con la A-01 nueva | ✅ 242/242, 0 avisos A-01 |
| Correcta = opción más larga (JQ-002) | N1 2 %, N2 1 %, N3 0 %, N4 0 %, N5 0 % (total 2/473, 0,4 %) |

No ejecutado: `npm run e2e`. No visto en la app: quiz con los distractores nuevos (mismo componente).

## 2026-12-15 · Fase 4
| Prueba | Resultado |
|---|---|
| `npm test` (Vitest) | ✅ 45 ficheros, 329 tests (+5: JQ-009, 2 de JQ-006, 2 de JQ-011); 1 fichero en vivo saltado |
| `npm run check:chesscom` (API real) | ✅ 2/2: erik 5 partidas, usuario inexistente con mensaje claro; a mano hikaru 357 partidas, 0 incompletas |
| `npm run lint` (oxlint) | ✅ 0 avisos |
| `npm run build` | ✅ |

No ejecutado: `npm run e2e`, `validate:content` (sin cambios de contenido). No visto en la app: clase «Inevitable»,
consejos del rival, aviso de Android (solo nativo) ni el cierre del motor (memoria sin medir).

## 2026-12-15 · Fase 5
| Prueba | Resultado |
|---|---|
| `npm test` (Vitest) | ✅ 45 ficheros, 336 tests (+7: 2 de JQ-007, 4 de JQ-016, 1 de JQ-030); 1 fichero en vivo saltado |
| `npm run lint` (oxlint) | ✅ 0 avisos |
| `npm run build` | ✅ |
| Vista previa, perfil limpio | ✅ onboarding completo; estado «Conectado como…» en onboarding, Inicio y Partidas (cuenta simulada) |

No ejecutado: `npm run e2e`, `validate:content`. No visto en la app: 0 XP por fallo rápido, plan rehecho a mitad del
día, prueba de nivel, conexión real de una cuenta.

## 2026-12-15 · Fase 6c
| Comprobación | Resultado |
|---|---|
| `npm test` | ✅ 336 (+2 saltados) |
| `npm run lint` | ✅ 0 avisos |
| `npm run build` | ✅ |
| Vista previa | ✅ Puzzles, Del día, Retos, Aperturas (móvil oscuro); Partidas y Puzzles (escritorio claro) |

No visto: lista de partidas con partidas reales (`GameRow`, resumen con `Coach`), fin de un reto con récord, repaso de
aperturas con fallo. No ejecutado: `npm run e2e`.

## 2026-12-15 · Fase 6d
| Prueba | Resultado |
|---|---|
| `npm test` | ✅ 336 (+2 saltados) |
| `npm run lint` | ✅ 0 avisos |
| `npm run build` | ✅ |
| Vista previa | ✅ Progreso (claro/oscuro), Logros, onboarding, selector de temas, Cuenta (móvil 375 px) |

No visto: medallas desbloqueadas (perfil sin logros) y aviso de logro; prueba de nivel por dentro y su resultado;
repertorio con `IconTabs`; escritorio. No ejecutado: `npm run e2e`.

## Fase 7 (2026-12-15)
| Comprobación | Resultado |
|---|---|
| `npm test` | ✅ 337 (+2 saltados) |
| `npm run lint` | ✅ 0 avisos |
| `npm run build` | ✅ |
| `npm audit --omit=dev` | ✅ 0 |
| `scripts/a11y-audit.js` (13 pantallas × 2 temas, 390 px) | ✅ 0 contraste bajo, 0 < 12 px (antes 54 + 5) |
| Privacidad en inglés (vista previa) | ✅ `lang="en"`, texto inglés |

No hecho: aplicar `0007` en Supabase ni redeplegar `send-reminders`; medir la memoria del motor; auditar el onboarding
con un perfil nuevo; `npm run e2e`.


## Fase 8 — Integración (2026-12-15)
| Comprobación | Resultado |
|---|---|
| `npm test` | ✅ 337 (+2 saltados) |
| `npm run lint` | ✅ 0 avisos |
| `npm run build` | ✅ (PWA, 121 entradas precacheadas) |
| `npm run e2e` (Playwright, 22 vistas + URLs inválidas + partida + sin conexión) | ✅ 32/32 (al empezar: 30/32, ver abajo) |
| `a11y-audit.js` sobre el onboarding con perfil nuevo (bienvenida, nivel, conectar, objetivo; claro/oscuro; 375 y 1280 px) | ✅ 0 (al empezar: 1, «~10 min» del objetivo elegido en oscuro, 4,32:1) |
| Recorrido en la vista previa (375 px y 1280 px): Inicio, Puzzles, Repertorio, Progreso, Logros, Cuenta, Análisis | ✅ sin desbordes ni errores de consola en el build |

Fallos del e2e al empezar (no se corría desde la fase 6): `/?v=analysis` se salía 2 px a 375 px (regresión real: la
rejilla de una columna usaba una pista `auto` que crecía con el contenido) y la prueba de `/?v=puzzles&tema=noexiste`
buscaba un botón «Entrenar» que en la 6c pasó a pestaña (prueba desfasada). En el servidor de desarrollo salieron dos
404 en una carga anterior que no se pudieron reproducir (ni en el build: el e2e falla con cualquier error de consola).
No probado aquí: modo claro pantalla a pantalla en escritorio (solo el onboarding auditado en los dos temas);
pantallas que necesitan datos reales (ver `NEXT_SESSION.md`).
