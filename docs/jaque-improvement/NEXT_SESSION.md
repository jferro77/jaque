# Siguiente sesión

**Fase completada**: 1 (estabilidad y funcionalidad), 2026-12-14. Detalle en `PROGRESS.md` y `TEST_RESULTS.md`.
Base: 280 tests, lint 0, build ✅, e2e 32/32.

**Siguiente tarea concreta: Fase 2 — Motor y puzzles** (ver subfases 2a–2c en `MASTER_PLAN.md`).
1. `git status`; leer en `ISSUES.md` las filas de fase 2: JQ-005, JQ-008.
2. 2a: tests de reglas sobre `lib/chess.ts` / `Board.tsx` (enroque, al paso, coronación incl. a pieza menor, jaque,
   mate, ahogado, triple repetición, 50 jugadas, material insuficiente, FEN/PGN/SAN español↔inglés).
3. 2b: script versionado `scripts/check-puzzles.ts` (legalidad, mates, duplicados por FEN, rating fuera de franja,
   temas); separar «error nuestro» de «dato de Lichess». No pegar los datos en el chat.
4. 2c: puzzle del día, retos, repaso FSRS, temas (JQ-008).
5. Cerrar: documentos de esta carpeta, sección corta en `docs/STATUS.md`, commit.

**Quedó sin hacer de la fase 1** (hacerlo cuando toque, no bloquea la 2):
- PWA sin conexión y aviso de versión nueva (subfase 1c): no probados.
- JQ-012 en el Poco F3 (desenchufar con «solo con el cargador», recargar y ver el motivo).
- JQ-014: login real y sync con dos dispositivos reales; pedirlo al usuario.

**Pendiente al empezar la fase 6a**: enseñar al usuario 2–3 propuestas de entrenador y de paleta antes de implantar.

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
