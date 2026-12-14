# Siguiente sesión

**Fase completada**: 0 (reconocimiento y planificación), 2026-12-14. Sin cambios de código.

**Siguiente tarea concreta: Fase 1 — Estabilidad y funcionalidad** (ver subfases 1a–1c en `MASTER_PLAN.md`).
1. `git status`; leer `ISSUES.md` filas de fase 1: JQ-012, JQ-014, JQ-018.
2. Empezar por **JQ-018** (riesgo de pérdida de progreso): leer `src/lib/syncSpecs.ts` y `src/lib/sync.ts`; para cada
   `Spec` decidir si «gana el registro más reciente» puede perder datos con dos dispositivos (perfil/rating de
   puzzles, racha y congeladores, `dayPlan`, XP, logros, tarjetas FSRS). Añadir `merge` y un test por cada caso real,
   siguiendo el patrón de `mergeLesson` y su test en `sync.test.ts`.
3. JQ-012 (motivo de pausa por batería persistido).
4. Recorrido con la vista previa (`npm run dev`, perfil limpio): las 17 vistas de `lib/route.ts`, atrás/adelante,
   consola sin errores; y `npm run e2e`.
5. Cerrar la sesión: actualizar los documentos de esta carpeta y una sección corta en `docs/STATUS.md`; commit.

**Pendiente al empezar la fase 6a**: enseñar al usuario 2–3 propuestas de entrenador y de paleta antes de implantar.

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
