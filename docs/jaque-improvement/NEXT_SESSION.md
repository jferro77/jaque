# Siguiente sesión

**Fase completada**: 2 (motor y puzzles, 2a–2c), 2026-12-14. Detalle en `PROGRESS.md` y `TEST_RESULTS.md`.
Base: 319 tests, lint 0, build ✅, `check:puzzles` 0 errores nuestros (e2e 32/32 en la fase 1).

**Siguiente tarea concreta: Fase 6a — Sistema de diseño y entrenador** (orden fijado en `TECHNICAL_DECISIONS.md`:
1 → 2 → 6a → 3 …; ver 6a en `MASTER_PLAN.md` y `DESIGN_SYSTEM.md`).
1. `git status`; leer en `ISSUES.md` JQ-013 y JQ-017.
2. **Antes de implantar nada**: enseñar al usuario 2–3 propuestas de entrenador (sustituto de la mascota del caballo)
   y 2–3 de paleta/tipografía, y esperar su elección.
3. Con la elección: `DESIGN_SYSTEM.md` definitivo, tokens en `src/index.css`, componente `Coach` con expresiones;
   retirar `src/ui/Mascot.tsx` y sus usos (`home/CoachGreeting.tsx`, `lessons/visual.tsx`). Revisar logo/icono.
4. Cerrar: documentos de esta carpeta, sección corta en `docs/STATUS.md`, commit.

**Pendiente de fases anteriores** (no bloquea):
- Fase 1: PWA sin conexión y aviso de versión nueva sin probar; JQ-012 en el Poco F3; JQ-014 (login real y dos
  dispositivos, pedirlo al usuario).
- Fase 2: JQ-021, las tarjetas de repaso huérfanas siguen contando en «Repaso (n)»; partida contra el motor hasta
  triple repetición no probada en la app (sí con tests). Al regenerar puzzles (`npm run data:puzzles`) se deduplican
  solos; después, `npm run check:puzzles`.

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
