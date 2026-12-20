# Transformación integral de Jaque — plan maestro

Objetivo: llevar Jaque 1.0.0 a una app de ajedrez profesional, atractiva, estable y pedagógicamente excelente,
por fases independientes (una por sesión, o subfase si es grande). Memoria entre sesiones: esta carpeta.

## Punto de partida (fase 0, 2026-12-14)
Jaque **no parte de cero**: 66 commits, 8 fases de construcción y una auditoría completa del 14-12
(`docs/auditoria-2026-12-14.md`, sin commitear, del usuario) cuyas fases 1–6 ya se aplicaron (ver `docs/STATUS.md`).
Base medida hoy: 274 tests ✅ · lint 0 · `tsc` 0. Por eso cada fase de este plan **empieza por lo que quedó abierto**
(ver `ISSUES.md`) y no repite auditorías ya hechas: solo verifica por muestreo que siguen siendo ciertas.

## Fases

| Fase | Objetivo | Estado | Prioridad | Depende de |
|---|---|---|---|---|
| 0 | Reconocimiento, inventario y plan | ✅ 2026-12-14 | — | — |
| 1 | Estabilidad y funcionalidad (navegación, datos, sync, PWA, Android) | ✅ 2026-12-14 (PWA sin conexión sin probar) | Alta | 0 |
| 2 | Motor ajedrecístico y puzzles (reglas, catálogo de 67k) | ✅ 2026-12-14 | Alta | 0 |
| 3 | Lecciones, aperturas y pedagogía (contenido) | ✅ 3a–3e 2026-12-14/15 | Alta | 2 |
| 4 | Análisis de partidas y Stockfish | ✅ 2026-12-15 | Media | 2 |
| 5 | Onboarding, plan diario y gamificación | ✅ 2026-12-15 | Media | 1 |
| 6 | Nueva identidad visual + entrenador nuevo (sustituye al caballo) | ✅ 2026-12-15 | **Alta (petición explícita)** | 1, 5 |
| 7 | Seguridad, rendimiento y accesibilidad | ✅ 2026-12-15 | Media | 6 |
| 8 | Integración y auditoría final | ✅ 2026-12-15 | Alta | todas |

Orden recomendado: 1 → 2 → 6a (sistema de diseño + entrenador) → 3 → 4 → 5 → 6b (resto de pantallas) → 7 → 8.
Motivo: el rediseño es lo que más pide el usuario y el entrenador nuevo aparece en lecciones y correcciones; conviene
fijarlo **antes** de tocar mucho la UI de lecciones (fase 3) y del plan (fase 5) para no rehacer pantallas dos veces.

## Subfases previstas (alcance por sesión)

**Fase 1 — Estabilidad** (1 sesión)
- 1a. Recorrido real con la vista previa (perfil limpio): navegación de las 17 vistas de `lib/route.ts`, atrás/adelante,
  errores de consola. Smoke de `npm run e2e`.
- 1b. Persistencia: copia/restauración (`lib/backup.ts`), fusión de sync (`lib/sync.ts`, `syncSpecs.ts`), borrado.
  Buscar más registros con el riesgo de M-15 (sobrescritura de registro entero) además de `lessons`.
- 1c. PWA sin conexión y aviso de versión; pausa por batería que pierde el motivo al recargar (JQ-012).
- Bloqueos externos: login real Supabase/Google y dos dispositivos (JQ-014) → documentar, no inventar.

**Fase 2 — Motor y puzzles** ✅ 2026-12-14 (2a–2c en una sesión)
- 2a. Tests de reglas sobre `lib/chess.ts`/`Board.tsx`: enroque, al paso, coronación (incl. a pieza menor), jaque,
  mate, ahogado, triple repetición, 50 jugadas, material insuficiente, FEN/PGN/SAN español↔inglés.
- 2b. Script reproducible `scripts/check-puzzles.ts` (el de la auditoría era `.mjs` fuera del repo): legalidad, mates,
  duplicados por FEN (JQ-005), rating fuera de franja, temas. Separar «error nuestro» de «dato de Lichess».
- 2c. Puzzle del día, retos, repaso FSRS, temas (JQ-008).

**Fase 3 — Contenido** (varias sesiones; por nivel N1…N5 + aperturas)
- Práctica en N3–N5 (JQ-001: 71 lecciones sin ejercicio de tablero), distractores de quiz (JQ-002),
  notas por jugada en repertorios (JQ-003), repertorio de Iniciación corto (JQ-004). Siempre con `validate:content`.
- 3a ✅ N3 con `guess` en todas, JQ-004, campo `notes` + notas N1. 3b ✅ N4 con `guess` en todas + notas N2.
  3c ✅ N5, N2 y N1 con `guess` en todas + notas N3. 3d ✅ JQ-002 en N5, N1 y N2 + notas N4–N5 (JQ-003 cerrada). 3e: JQ-002 en N3 y N4.
  Herramienta: `node scripts/probe-position.ts "<fen>" | "moves:e4 e5…" [--multipv=8]` antes de escribir cada guess.

**Fase 4 — Análisis** ✅ (2026-12-15): JQ-009, JQ-010, JQ-011; importación Chess.com (no probada en la auditoría);
mínimo de partidas en rivales (JQ-006).

**Fase 5 — Onboarding/plan/gamificación** ✅ (2026-12-15): recorrido con perfil limpio; JQ-007, JQ-016, JQ-030
(estado «conectado», petición del usuario).

**Fase 6 — Identidad visual** (3–4 sesiones)
- 6a. `DESIGN_SYSTEM.md` definitivo + tokens en `src/index.css` + componente `Coach` con expresiones; retirar
  `src/ui/Mascot.tsx` (JQ-013). Revisar también logo/icono (`docs/iconos/`, `scripts/make-icons.ts`).
- 6b. Inicio, Plan, Lecciones. 6c. Puzzles, Aperturas, Partidas. 6d. Progreso, Logros, Cuenta/Ajustes, Onboarding.

**Fase 7 — Seguridad/rendimiento/a11y** (1 sesión, ✅ 2026-12-15): CSP, RLS y funciones de Supabase, `npm audit`, privacidad/RGPD
(textos solo en español, JQ-015), memoria del motor, `scripts/a11y-audit.js`, contraste de la paleta nueva.

**Fase 8 — Integración** (1 sesión, ✅ 2026-12-15): tests + e2e + build, recorrido visual móvil/escritorio, consola,
regresiones. e2e 32/32 (corregido un desborde de Análisis a 375 px), onboarding auditado con perfil nuevo.

## Cierre (2026-12-15)
Las 9 fases están hechas. Queda, y depende del usuario: aplicar la migración `0007` en Supabase y redeplegar
`send-reminders`; decidir el logo (`docs/iconos/final.png`); probar login real, dos dispositivos y push (JQ-014) y
Android (JQ-010, JQ-011, JQ-012); desplegar. Limitaciones conocidas y lo no visto en la app: `NEXT_SESSION.md`.

## Etapa «Mejora continua» (desde 2026-12-15)
Nueva etapa tras la transformación: investigar el mercado, proponer, implementar **solo lo aprobado** y auditar solo
lo modificado. Documentos: `COMPETITIVE_RESEARCH.md` (investigación y fuentes), `FEATURE_IDEAS.md` (propuestas
NEW-001…019 y mejoras MEJ-001…012), `APPROVAL_BACKLOG.md` (estado de cada ID), `IMPLEMENTATION_LOG.md`,
`MODIFIED_SCOPE_AUDIT.md`.

| Etapa | Objetivo | Estado |
|---|---|---|
| 1 | Investigar y proponer (sin tocar código) | ✅ 2026-12-15 |
| 2 | Implementar las propuestas aprobadas (una o un grupo relacionado por sesión) | ⏳ I1 ✅ … I8 ✅, A1 ✅; siguiente: I9 (NEW-011 + NEW-012) |
| 3 | Auditar y corregir solo el código modificado | ⏳ A1 ✅ (2026-12-20); A2 tras I13 |

Reglas: ninguna propuesta se implementa sin «Aprobada» explícita del usuario en el chat; si una idea necesita cambios
sustanciales al implementarla, se consulta antes; dependencias entre propuestas en `FEATURE_IDEAS.md` § 8.

### Plan de implementación de lo aprobado (etapa 2)
Aprobadas el 2026-12-15: NEW-001…007, NEW-009…015, NEW-020 (con modificaciones) y MEJ-001…012. Rechazada: NEW-008.
Grupo D sin decisión explícita: no se implementa. Una sesión por fila; cada una termina con tests, lint, build, prueba
visual (375 px y escritorio), `IMPLEMENTATION_LOG.md`, backlog → «Implementada», `STATUS.md` y commit.

| Sesión | Contenido | Depende de |
|---|---|---|
| I1 | NEW-001 Jugar contra el entrenador (modo partida, rival por MultiPV, ayudas, guardado como partida, entrada «Jugar») + MEJ-003 | — |
| I2 | NEW-020 ¿Y si…? (árbol de variantes, ambos bandos, flecha de la mejor si la jugada es «buena» o peor) | — |
| I3 | NEW-002 paso `play` (esquema, validador, componente, repaso FSRS) + prácticas de finales N1–N2 | I1 |
| I4 | NEW-002 prácticas N3 + NEW-003 Remata tu ventaja + NEW-005 Ruta del nivel | I3 |
| I5 | NEW-004 Visión del tablero + NEW-007 Tácticas a ciegas | — |
| I6 | MEJ-001, MEJ-002, MEJ-005, MEJ-010 (puzzles y lecciones) + NEW-006 ¿Cuál no pierde? | — |
| I7 | MEJ-004, MEJ-006, MEJ-007, MEJ-008, MEJ-009, MEJ-011, MEJ-012 | — |
| A1 | Auditoría selectiva de I1–I7 (`MODIFIED_SCOPE_AUDIT.md`) | I1–I7 |
| I8 | NEW-009 Huecos del repertorio | — |
| I9 | NEW-011 Glosario enlazado + NEW-012 Voz del entrenador | — |
| I10 | NEW-010 Adivina la jugada del maestro (motor + ~10 partidas; más contenido en sesiones aparte) | — |
| I11 | NEW-013 Retos semanales (dentro del plan diario) | I1, I3, I4 |
| I12 | NEW-014 Rival humano: primero comprobar tamaño, rendimiento y licencia de Maia-2/3; consultar al usuario antes de integrar si cambia el alcance | I1 |
| I13 | NEW-015 Estadísticas de apertura precalculadas (script de datos) | I8 recomendable |
| A2 | Auditoría selectiva de I8–I13 | I8–I13 |

## Reglas de trabajo
- Al empezar: `NEXT_SESSION.md` → este plan → `ISSUES.md` → `git status` → solo los ficheros necesarios.
- Al acabar: actualizar `ISSUES.md`, `PROGRESS.md`, `TEST_RESULTS.md`, `NEXT_SESSION.md`, este plan y `docs/STATUS.md`
  (regla de `CLAUDE.md`), y commit.
- No tocar `docs/auditoria-2026-12-14.md` ni `docs/iconos/final.png` (son del usuario, sin seguimiento).
- Las reglas de `CLAUDE.md` mandan: textos en `t('…')` en español + `src/i18n/en/`; contenido original; validador.
