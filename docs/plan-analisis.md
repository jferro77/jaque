# Plan: rehacer la clasificación del análisis de partidas

Objetivo: que la revisión de partidas marque las jugadas como lo hacen las mejores apps (sobre todo
Chess.com Game Review), sin falsos «Brillante», con «Forzada» bien puesta y sin brillantes perdidos.
Una fase por sesión; al terminar cada una, actualizar `docs/STATUS.md` y hacer commit.

## Diagnóstico inicial (Fase 0, 2026-12-20)

Código: `src/lib/review.ts` (`buildReview`, `isSacrifice`, `hangingValue`) y `src/lib/analyzeGame.ts`.

1. **Brillantes falsos con piezas clavadas.** `hangingValue` cuenta como atacantes todas las piezas que
   devuelve `chess.attackers()`, que ignora las clavadas. Si dejas una pieza «atacada» por una pieza enemiga
   clavada (que no puede comerla), se considera sacrificio → «Brillante». Tampoco se comprueba que comer la
   pieza sea malo para el rival (no hay intercambio estático ni se mira la línea del motor).
2. **«Inevitable/Forzada» mal puesta.** Ahora es «cualquier jugada cuando el motor ve mate en contra».
   En Chess.com «Forced» es «solo había una jugada legal». Esas jugadas además se sacan de la precisión.
3. **Brillantes que faltan.** Solo se detecta el sacrificio si la pieza movida (u otra) queda colgada justo
   después según ese conteo simple: no se ven sacrificios de calidad, piezas que se dejan en prise al mover
   otra cuando el rival tiene una captura «intermedia», ni sacrificios que el motor solo confirma a más
   profundidad. Además, el repaso profundo solo mira 4 jugadas por partida.
4. Umbrales fijos: Chess.com ajusta «Brillante/Gran jugada» según el nivel del jugador y usa un modelo de
   «puntos esperados» (Classification V2). Aquí no hay ajuste por rating.
5. Hay una clasificación nueva en Chess.com que no tenemos (por confirmar cuál en la Fase 1; la búsqueda
   rápida de la Fase 0 no la encontró con fecha).

## Fases

### Fase 1 — Investigación a fondo
- Chess.com: artículos de soporte (cómo se clasifican, Classification V2 / expected points, Miss, cambios de
  Blunder), anuncios recientes (identificar la clasificación nueva), reglas observadas de Brilliant / Great /
  Forced / Book, ajuste por rating, presentación (iconos, coach, «Retry», momentos clave, gráfica, barra).
- Otras apps: Lichess (análisis, «Learn from your mistakes»), Chessigma, WintrChess y Chesskit (código
  abierto: ver cómo implementan brillantes y sacrificios), Aimchess, DecodeChess, ChessBase/Fritz, Chessify,
  apps móviles. Opiniones de usuarios (Reddit, foros): qué gusta, qué se critica (p. ej. brillantes regalados).
- Entregable: `docs/investigacion-analisis.md` con la **especificación** de cada clase (definición, umbrales,
  casos especiales) y la lista de mejoras de presentación priorizadas. Con deep-research.

### Fase 2 — Banco de pruebas (antes de tocar la lógica)
- Conjunto «oro» de posiciones/jugadas con la clase esperada: casos de clavada, sacrificios reales y falsos,
  única jugada legal, gran jugada, miss, etc. En `src/lib/` como tests y en un fichero de datos pequeño.
- Script `npm run eval:review` que analiza las partidas de referencia con Stockfish y saca una tabla de
  aciertos por clase frente a lo esperado (para medir antes/después).

### Fase 3 — Nuevo motor de clasificación
- Detección de sacrificio con intercambio estático legal (descarta atacantes clavados y capturas ilegales),
  piezas que quedan en prise tras cualquier jugada, sacrificios de calidad; confirmación con la línea del motor
  (si el rival come, pierde).
- «Forzada» = una sola jugada legal; recuperar las jugadas con mate en contra en la precisión.
- Brillante / Gran jugada / Miss / Error grave según la especificación de la Fase 1, con umbrales por rating.
- Añadir la clasificación nueva. Más presupuesto de repaso profundo para candidatas a brillante.
- Subir `REVIEW_VERSION` para que se reanalicen las partidas guardadas. Medir con el banco de la Fase 2.

### Fase 4 — Presentación tipo juego
- Iconos y colores por clase, flecha de la mejor jugada, explicación tipo «coach» corta, momentos clave,
  «Reintentar errores», celebración en brillantes (ver memoria de UI visual). Textos con `t()` + inglés.

### Fase 5 — Calibración y auditoría ✅ (2026-12-20)
- Pasar el banco y partidas reales; ajustar umbrales; revisar rendimiento en móvil (tiempo de análisis);
  auditoría final y `docs/STATUS.md`.
