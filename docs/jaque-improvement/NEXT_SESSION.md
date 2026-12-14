# Siguiente sesión

**Fase completada**: 6a (sistema de diseño «Nocturno» + entrenador `Coach`), 2026-12-14. Detalle en `PROGRESS.md`.
Base: 321 tests, lint 0, build ✅.

**Siguiente tarea concreta: Fase 3** (orden de `TECHNICAL_DECISIONS.md`: 1 → 2 → 6a → **3** → 4 → 5 → 6b …;
ver la fase 3 en `MASTER_PLAN.md`).
1. `git status`; leer la fase 3 en `MASTER_PLAN.md` y sus incidencias en `ISSUES.md`.
2. Usar ya el sistema nuevo en lo que se toque: `<Coach mood=…>` (ver `DESIGN_SYSTEM.md`) en vez de texto o emojis,
   colores de pilar `--color-<pilar>`, `font-display` para cifras.
3. Cerrar: documentos de esta carpeta, sección corta en `docs/STATUS.md`, commit.

**Pendiente para 6b** (no bloquea la fase 3): aplicar colores de pilar y entrenador en Inicio/Plan/Lecciones;
mensajes del entrenador sin emojis; tableros a juego con la paleta; revisar el modo claro; logo/icono (aún el
caballo en `src/ui/logo.png` y `public/`): preguntar al usuario si usa `docs/iconos/final.png`.

**Pendiente de fases anteriores** (no bloquea):
- Fase 1: PWA sin conexión y aviso de versión nueva sin probar; JQ-012 en el Poco F3; JQ-014 (login real y dos
  dispositivos, pedirlo al usuario).
- Fase 2: partida contra el motor hasta triple repetición no probada en la app (sí con tests). Al regenerar puzzles
  (`npm run data:puzzles`) se deduplican solos; después, `npm run check:puzzles`.

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
