# Ideas y propuestas de nuevas funcionalidades (etapa «Mejora continua», 2026-12-15)

Informe de la **etapa 1** (investigar y proponer). **Nada de esto está aprobado ni implementado.** Estado de cada
propuesta: `APPROVAL_BACKLOG.md`. Evidencias y enlaces: `COMPETITIVE_RESEARCH.md` (§ = sección de ese documento;
etiquetas [C] confirmada · [A] del vendedor · [R] reseñas/foros · [O] opinión · [J] conclusión propia).

Índice: 1. Resumen · 2. Qué le falta a Jaque · 3. Grupo A · 4. Grupo B · 5. Grupo C · 6. Grupo D ·
7. Mejoras pequeñas · 8. Dependencias y orden sugerido · 9. Coste/dificultad de un vistazo

---

## 1. Resumen para decidir
Jaque ya cubre muy bien lo que el sector considera central (curso, puzzles con rating, repetición espaciada,
análisis de tus partidas con entrenamiento de errores, plan diario, gamificación, offline). Por eso hay **pocas
ideas grandes que merezcan la pena** y casi todas tienen el mismo hilo: **pasar de «mirar y adivinar una jugada» a
«jugar la posición»**, que es lo que convierte la teoría en habilidad y lo que más se valora en Lichess Practice,
Duolingo, Chess.com Play Coach y Aimchess.

- **Grupo A (5)**: NEW-001 Jugar contra el entrenador · NEW-002 Prácticas jugables (finales y posiciones clave) ·
  NEW-003 Remata tu ventaja · NEW-004 Visión del tablero · NEW-005 Ruta del nivel con requisitos.
- **Grupo B (6)**: NEW-006 ¿Cuál no pierde? · NEW-007 Tácticas a ciegas · NEW-008 Ciclos de puzzles ·
  NEW-009 Huecos del repertorio · NEW-010 Adivina la jugada del maestro · NEW-011 Glosario enlazado.
- **Grupo C (4)**: NEW-012 Voz del entrenador · NEW-013 Retos semanales temáticos · NEW-014 Rival «humano» (red
  neuronal) · NEW-015 Estadísticas de apertura precalculadas.
- **Grupo D (4, desaconsejadas)**: NEW-016 Explicaciones con LLM · NEW-017 Ligas y juego online · NEW-018 Tablebases
  online · NEW-019 Cursos/vídeos de terceros.
- **Mejoras pequeñas (12)**: MEJ-001 … MEJ-012 (§7).

Recomendación global [J]: aprobar primero NEW-001 + NEW-002 (comparten casi todo el trabajo: un «modo partida» contra
Stockfish con ayudas), luego NEW-003 y NEW-004, y un paquete de mejoras pequeñas. NEW-005 es barata y da sentido al
progreso de «cero a experto».

## 2. Qué le falta actualmente a Jaque (comprobado en el código, 2026-12-15)
| Hueco | Comprobación |
|---|---|
| No se puede jugar una **partida completa** dentro de la app | La vista `play` (`lib/route.ts`) exige un FEN y solo se abre con «Practicar desde aquí» en una partida analizada (`GameReviewView.tsx:239`). No hay entrada «Jugar» en la navegación (`App.tsx:50-58`). Un principiante sin cuenta de Lichess/Chess.com no tiene con quién jugar. |
| Las lecciones no tienen **pasos jugables** | Tipos de paso: `explain`, `demo`, `guess`, `quiz` (`content/schema.ts`). Las 42 lecciones de finales enseñan la técnica pero el alumno nunca la ejecuta contra una defensa. |
| El rival de práctica es **Stockfish con Skill Level** | `engine.play()` usa `Skill Level` 0–20 (`engine.ts:64`); a nivel bajo comete errores poco naturales (§11). |
| No hay **coordenadas ni visualización** | Sin coincidencias de `coordinat|ciego|blind` en `src/`. |
| No hay **requisitos visibles para subir de nivel** | El nivel se estima (`plan/level.ts`, `strength.ts`) y se ve el % de lecciones, pero no «qué te falta para N3». |
| Las desviaciones de repertorio **solo cuentan las tuyas** | `analysisQueue.ts:340-345`: si *tú* te sales, la jugada vuelve a repaso; si el *rival* juega algo que no tienes, no se aprovecha. |
| Sin **historial de puzzles** ni **copiar/compartir posición** | Sin coincidencias de historial de puzzles, `clipboard` ni `navigator.share`. |

---

## 3. GRUPO A — Muy recomendables

### NEW-001 · Jugar contra el entrenador
- **Categoría**: Entrenamiento / Aprendizaje.
- **Referencia**: Chess.com Play Coach; mini-partidas de Duolingo con Oscar; bots de Magnus Trainer y Noctie; tutor de
  Lucas Chess.
- **Fuentes**: §1 (Play Coach), §9 (Duolingo), §10, §11, §13 de `COMPETITIVE_RESEARCH.md`.
- **Qué es**: una sección «Jugar» para partidas completas contra un rival del nivel del usuario, con el entrenador de
  Jaque al lado y ayudas opcionales; al terminar, la partida entra en el análisis existente.
- **Cómo funciona**: Jugar → eliges color (o al azar) y rival (5 rivales, uno por nivel N1–N5, con nombre y carácter
  del sistema «Nocturno»; por defecto el de tu nivel). Ayudas activables: *aviso de peligro* («tu caballo de f3 está
  sin defensa» antes de confirmar una jugada que lo cuelga), *pista* (marca la pieza a mover), *deshacer*. Las
  partidas con ayudas se marcan como «de práctica». Al acabar: resumen con el entrenador (reutiliza `gameSummary`),
  «Ver análisis» y los errores pasan a «Tus errores» como ya ocurre con las partidas importadas.
- **Qué problema resuelve**: hoy el usuario aprende en Jaque y juega fuera; sin cuenta externa no hay partidas, así que
  el análisis, los errores y el plan quedan vacíos para el principiante de N1.
- **Por qué merece la pena**: cierra el ciclo aprender → jugar → revisar → entrenar *dentro* de Jaque, offline.
- **Situación actual**: existe `PlayVsEngine` (juega una posición hasta el final, `Skill` por nivel) y todo el análisis
  posterior. Falta: partida desde el inicio, selección de rival, ayudas, guardado como partida propia, entrada en la
  navegación.
- **Implementación propuesta**: (1) generalizar `PlayVsEngine` a «Partida» (FEN inicial opcional, reloj opcional,
  rendición/tablas); (2) rival más natural sin red neuronal: pedir MultiPV 4–6 y elegir entre las jugadas según una
  pérdida tolerada por nivel (p. ej. N1 acepta jugadas que pierden ≤ 300 cp con cierta probabilidad, N5 ≤ 30 cp), en
  lugar de `Skill Level`; lógica pura en `lib/` con tests; (3) aviso de peligro con `explainWrong`/detector de piezas
  colgadas ya existente; (4) guardar en Dexie como `ImportedGame` con `site: 'jaque'` para que análisis, Insights y
  errores funcionen sin cambios; (5) entrada «Jugar» en la navegación y tarea opcional en el plan diario.
- **Complejidad**: Media. **Impacto esperado**: Muy alto.
- **Dependencias**: Stockfish actual, `analysisQueue`, Dexie (`games`), `sync` si se sincronizan las partidas.
- **Costes y mantenimiento**: 0 € recurrentes; mantenimiento bajo (ajuste de los 5 perfiles de rival).
- **Compatibilidad**: Web, PWA y Android; 100 % offline.
- **Riesgos**: rival demasiado fácil/difícil (mitigar con perfiles calibrados y resultado → recomendación de rival);
  partidas propias que distorsionen la estimación de nivel (excluir las de práctica o ponderarlas); batería en Android
  (MultiPV corto, `movetime` bajo; ya hay pausa por batería).
- **Criterio de éxito**: ≥ 30 % de usuarios activos juegan ≥ 1 partida/semana; usuarios sin cuenta externa con
  errores en repaso > 0; tasa de partidas abandonadas < 25 %.
- **Recomendación**: **Aprobar**. Es el mayor hueco frente a Duolingo y Chess.com y reutiliza el 70 % del código.

### NEW-002 · Prácticas jugables (finales y posiciones clave)
- **Categoría**: Aprendizaje / Entrenamiento.
- **Referencia**: Lichess Practice; endgame trainer de ChessTempo; «Training positions» de Lucas Chess.
- **Fuentes**: §2 (Practice y quejas sobre practicar finales), §4 (ChessTempo), §13.
- **Qué es**: un nuevo tipo de paso de lección, `play`, y una colección «Prácticas»: posiciones que el alumno debe
  **jugar** contra el motor a fuerza completa con un objetivo («gana», «da mate en ≤ N», «haz tablas», «corona»).
- **Cómo funciona**: en una lección de finales, tras explicar D+R contra R, el paso dice «Ahora tú: da mate en 10
  jugadas o menos». El motor defiende al máximo. Si el objetivo falla, el entrenador explica el momento (p. ej. ahogado)
  y deja reintentar desde la posición crítica. Las prácticas superadas entran en repaso FSRS (vuelven semanas después).
- **Qué problema resuelve**: saber la técnica no es ejecutarla; hoy las 42 lecciones de finales solo piden adivinar
  jugadas sueltas.
- **Por qué merece la pena**: es la práctica que los usuarios de Lichess piden «mejor y gratis» (§2) y encaja con el
  repaso FSRS que ya tiene Jaque.
- **Situación actual**: pasos `guess` con validación por Stockfish; `PlayVsEngine` juega posiciones. Falta el paso
  jugable con objetivo, su validación y el repaso.
- **Implementación propuesta**: ampliar `content/schema.ts` con `{ type: 'play', fen, goal: 'win'|'draw'|'mate'|'promote',
  maxMoves?, side }`; ampliar `validate:content` para comprobar que el objetivo es alcanzable (evaluación ≥ umbral o
  tablas teóricas) en la posición inicial; componente de paso basado en NEW-001 (motor a Skill 20); 1–2 pasos `play`
  por lección FIN de N1–N3 (≈ 25 lecciones), contenido original; pestaña «Prácticas» en Lecciones que las agrupe.
- **Complejidad**: Media. **Impacto esperado**: Alto.
- **Dependencias**: NEW-001 (motor de partida); validador; FSRS (`srs.ts`).
- **Costes y mantenimiento**: 0 € recurrentes; contenido nuevo (escribir y validar ~40 posiciones).
- **Compatibilidad**: todas las plataformas, offline.
- **Riesgos**: sin tablebase, «haz tablas» depende de la evaluación de Stockfish lite (umbral |cp| < 50 tras N
  jugadas); posiciones con muchas formas de ganar → objetivo por resultado, no por jugada exacta.
- **Criterio de éxito**: ≥ 60 % de los pasos `play` superados en ≤ 3 intentos; retención en repaso ≥ 80 %.
- **Recomendación**: **Aprobar**, junto con NEW-001 o justo después.

### NEW-003 · Remata tu ventaja (posiciones de tus partidas)
- **Categoría**: Análisis / Entrenamiento.
- **Referencia**: Aimchess «Advantage Capitalization»; Lichess «Learn from your mistakes» (y la petición de hacerlo
  sobre todas tus partidas).
- **Fuentes**: §5, §2.
- **Qué es**: una lista automática de posiciones de *tus* partidas donde ibas claramente ganando (≥ +3 o mate) y no
  ganaste; las juegas otra vez contra el motor hasta convertirlas.
- **Cómo funciona**: Partidas → Informe → «Aprovechar ventaja» (ya existe como habilidad en `insights.ts`) → botón
  «Remata tus ventajas (4)». Cada una se juega con objetivo «gana». Superada → fuera de la lista; fallada → vuelve
  (FSRS). Aparece en el plan diario si hay pendientes.
- **Qué problema resuelve**: perder partidas ganadas es de lo que más frustra; hoy Jaque lo diagnostica pero solo
  ofrece «Practicar desde aquí» manual partida a partida.
- **Por qué merece la pena**: entrenamiento 100 % personal con datos que Jaque ya calcula.
- **Situación actual**: análisis por jugada, habilidad «Aprovechar ventaja», «Practicar desde aquí». Falta la
  selección automática, la lista y el repaso.
- **Implementación propuesta**: función pura que recorre las revisiones guardadas y extrae la primera posición con
  ventaja ≥ umbral en partidas no ganadas; tarjeta FSRS `convert:<gameId>#<ply>`; pantalla reutilizando el paso
  `play` de NEW-002; tarea en `plan.ts`.
- **Complejidad**: Baja-Media (si NEW-002 existe). **Impacto esperado**: Alto.
- **Dependencias**: NEW-001/NEW-002; revisiones en Dexie.
- **Costes y mantenimiento**: 0 €; bajo.
- **Compatibilidad**: todas, offline (las partidas ya están en el dispositivo).
- **Riesgos**: pocas posiciones si el usuario analiza pocas partidas (ocultar si hay < 1).
- **Criterio de éxito**: % de posiciones convertidas al 2.º intento; evolución de la habilidad «Aprovechar ventaja».
- **Recomendación**: **Aprobar** tras NEW-002.

### NEW-004 · Visión del tablero (coordenadas, colores y rutas)
- **Categoría**: Entrenamiento / Aprendizaje.
- **Referencia**: coordenadas de Lichess (y la petición de que aprenda tus fallos); DarkSquares; Chessvis.
- **Fuentes**: §2, §12.
- **Qué es**: minijuegos de 60 s: *encuentra la casilla* (se dice «e4», tocas), *¿de qué color es?* (sin tablero),
  *ruta del caballo* (de b1 a e5 en el mínimo de saltos), *¿qué ataca?* (toca las casillas que ataca la pieza).
  Récords, medallas bronce/plata/oro y **repaso de las casillas que más fallas**.
- **Cómo funciona**: Puzzles → «Visión»; en N1 aparece en el plan diario como calentamiento; en N4–N5 se desbloquean
  variantes sin coordenadas y con tablero girado.
- **Qué problema resuelve**: los principiantes no leen la notación ni ven rápidamente el tablero, lo que frena las
  lecciones y los puzzles; la visualización es base del cálculo.
- **Por qué merece la pena**: barata, divertida, muy de «juego» (preferencia del usuario en memoria: UI visual tipo
  juego), y mejora una petición que Lichess no ha resuelto (casillas falladas).
- **Situación actual**: nada equivalente.
- **Implementación propuesta**: lógica pura `lib/vision.ts` (generadores y puntuación, tests); pantalla con el
  tablero existente (chessground sin piezas o con una); estadística por casilla en Dexie; récords → medallas
  (`achievements.ts`).
- **Complejidad**: Baja. **Impacto esperado**: Medio-Alto (muy alto en N1–N2).
- **Dependencias**: ninguna nueva.
- **Costes y mantenimiento**: 0 €; muy bajo.
- **Compatibilidad**: todas, offline; táctil y teclado.
- **Riesgos**: aburrir a jugadores avanzados (no ponerlo en su plan).
- **Criterio de éxito**: uso repetido (≥ 3 sesiones/semana en N1); bajada del tiempo medio por casilla.
- **Recomendación**: **Aprobar**.

### NEW-005 · Ruta del nivel con requisitos («Para subir a N3 te falta…»)
- **Categoría**: Gamificación / Aprendizaje.
- **Referencia**: programa de ChessDojo por franjas («si cumples los requisitos, llegas al siguiente nivel»).
- **Fuentes**: §14.
- **Qué es**: para cada nivel, una lista corta y visible de requisitos medibles: lecciones del nivel (p. ej. 80 %),
  rating de puzzles ≥ franja, prácticas de finales esenciales superadas, repertorio aprendido, X partidas analizadas.
  Al cumplirlos: celebración «Nivel completado» (ya existe la tarjeta) y examen opcional.
- **Cómo funciona**: en Inicio → tarjeta «Tu nivel» muestra 4–5 anillos/checks; tocar uno lleva a lo que falta.
- **Qué problema resuelve**: el usuario sabe su nivel estimado pero no *qué hacer para subir*; da dirección a largo
  plazo, no solo diaria.
- **Por qué merece la pena**: objetivo claro de «cero a experto», motivación sin presión social; datos ya calculados.
- **Situación actual**: nivel estimado, % de lecciones, tarjeta «Nivel completado» (sin ver con datos reales),
  prueba de nivel. Falta el conjunto de requisitos y su presentación.
- **Implementación propuesta**: `lib/levelPath.ts` (requisitos por nivel como datos + función de progreso, tests);
  tarjeta en Inicio/Progreso; los umbrales se ajustan sin tocar código.
- **Complejidad**: Baja. **Impacto esperado**: Alto.
- **Dependencias**: datos existentes; mejor con NEW-002 (requisito de finales).
- **Costes y mantenimiento**: 0 €; bajo (revisar umbrales).
- **Compatibilidad**: todas, offline.
- **Riesgos**: requisitos mal calibrados que bloqueen o regalen niveles; no debe impedir estudiar otro nivel.
- **Criterio de éxito**: más usuarios terminan un nivel completo; menos abandono tras la 1.ª semana.
- **Recomendación**: **Aprobar** (pequeña y muy alineada con la identidad de Jaque).

---

## 4. GRUPO B — Interesantes

### NEW-006 · ¿Cuál no pierde? (prevención de errores graves)
- **Categoría**: Entrenamiento · **Referencia**: Aimchess «Blunder Preventer» · **Fuentes**: §5 ([A], sin reseñas que
  lo validen).
- **Qué es / cómo funciona**: dos jugadas sobre el tablero (flechas); eliges la que no pierde material o la partida.
  Fuente de posiciones: tus errores (la jugada que hiciste vs. la mejor) y puzzles (la captura «obvia» que cae en la
  táctica, calculada con Stockfish).
- **Problema**: el principiante pierde por piezas colgadas; entrena el «chequeo de seguridad» antes de mover.
- **Situación actual**: los errores ya se guardan con jugada propia y mejor (`db.mistakes`). Falta el modo.
- **Implementación**: modo nuevo en «Tus errores» + generador por script para puzzles (precalculado, sin coste en
  cliente). **Complejidad**: Baja-Media. **Impacto**: Medio.
- **Dependencias**: `db.mistakes`, script con Stockfish. **Costes**: 0 €. **Compatibilidad**: todas, offline.
- **Riesgos**: 50 % de acierto por azar → contar solo rachas y pedir confirmación razonada (marcar la pieza en
  peligro). **Criterio**: menos «piezas colgadas» en Insights a 1 mes.
- **Recomendación**: aprobar si se quiere reforzar N1–N2; poco valor para N4–N5.

### NEW-007 · Tácticas a ciegas (visualización progresiva)
- **Categoría**: Entrenamiento · **Referencia**: Listudy blind tactics; Aimchess visualización; Chessvis · **Fuentes**: §4, §5, §12.
- **Qué es / cómo funciona**: un puzzle se muestra *k* jugadas antes de la posición del problema; las jugadas
  intermedias aparecen como texto («1…Cxe4 2.Dg4»); el usuario resuelve en la posición que imagina. *k* sube con los
  aciertos (1 → 4).
- **Problema**: el cálculo exige ver la posición futura; Jaque tiene lecciones de cálculo (CAL, 33) pero no
  entrenamiento de visualización.
- **Situación actual**: puzzles con FEN + jugadas; no se guardan las jugadas previas al puzzle → hay que generar *k*
  jugadas atrás a partir de la partida de origen (el dataset de Lichess trae el id de partida, no las jugadas) **o**
  usar el propio puzzle: mostrar la posición inicial y pedir resolver tras la jugada del rival *y* 1–2 jugadas
  forzadas de la solución sin moverlas en el tablero (viable sin datos nuevos).
- **Complejidad**: Baja-Media. **Impacto**: Medio (alto en N4–N5).
- **Dependencias**: puzzles actuales. **Costes**: 0 €. **Compatibilidad**: todas, offline.
- **Riesgos**: frustración en niveles bajos → solo desde N3. **Criterio**: rating propio de «a ciegas» que sube.
- **Recomendación**: aprobar como modo de Retos (4.º modo) si se quiere algo para avanzados.

### NEW-008 · Ciclos de puzzles («Mi colección»)
- **Categoría**: Entrenamiento · **Referencia**: «Learn tactics by repetition» de Lucas Chess; método Woodpecker
  (libro) · **Fuentes**: §13. Evidencia de popularidad no verificada (Reddit no accesible).
- **Qué es**: un conjunto fijo (p. ej. 100 puzzles de tu franja) que resuelves en ciclos con objetivo de tiempo cada
  vez menor (1.º ciclo sin límite, 2.º en la mitad…), para automatizar patrones.
- **Situación actual**: Jaque ya repasa los *fallados* con FSRS; los ciclos sobre aciertos son otra filosofía y
  pueden solaparse con el repaso → riesgo de confundir al usuario.
- **Complejidad**: Baja. **Impacto**: Bajo-Medio. **Costes**: 0 €. **Compatibilidad**: todas, offline.
- **Recomendación**: **dudosa**; solo si se pide expresamente para N4–N5. FSRS ya cubre gran parte del valor.

### NEW-009 · Huecos del repertorio (lo que te juegan y no tienes)
- **Categoría**: Aperturas · **Referencia**: cobertura de Chessbook; entrenador de repertorio de ChessTempo · **Fuentes**: §4.
- **Qué es / cómo funciona**: al analizar tus partidas, Jaque detecta cuándo **el rival** jugó una jugada que tu
  repertorio no contempla. En Aperturas aparece «Te han jugado 1…c5 2.c3 cinco veces y no lo tienes» → «Añadir
  respuesta» (propone la mejor según el motor y, si existe, el nombre de `openings.json`). Indicador de cobertura por
  repertorio («cubres 8 de las 10 respuestas que te juegan»).
- **Situación actual**: `findDeviation` solo devuelve a repaso la jugada si *tú* te desvías (`analysisQueue.ts:340`).
- **Implementación**: ampliar `deviations.ts` para registrar desviaciones del rival (contador por posición), lista en
  OpeningTrainer, añadir línea con el flujo actual de «Añadir una línea».
- **Complejidad**: Media. **Impacto**: Medio (alto para quien juega online). **Costes**: 0 €.
- **Compatibilidad**: todas; offline salvo importar partidas. **Riesgos**: repertorios que crecen demasiado → limitar
  por nivel. **Recomendación**: aprobar si el usuario objetivo importa partidas a menudo.

### NEW-010 · Adivina la jugada del maestro
- **Categoría**: Aprendizaje / Estrategia · **Referencia**: replay training de ChessBase; «Find best move» de Lucas
  Chess · **Fuentes**: §8, §13.
- **Qué es / cómo funciona**: partidas clásicas (Morphy, Capablanca, Rubinstein…; las jugadas son hechos sin derechos)
  donde adivinas la jugada del bando ganador; puntos según la pérdida frente al motor; al fallar, el entrenador da
  la idea con un comentario **original** breve en momentos clave.
- **Problema**: la estrategia se aprende viendo planes coherentes en partidas completas; Jaque solo usa fragmentos.
- **Complejidad**: Media (motor de juego sencillo; el coste está en el contenido). **Impacto**: Medio.
- **Costes y mantenimiento**: contenido: seleccionar ~30 partidas, validarlas y comentar 5–8 momentos cada una;
  comentarios originales (regla de `CLAUDE.md`). **Compatibilidad**: todas, offline.
- **Riesgos**: copiar anotaciones de libros (prohibido); partidas demasiado largas → tramos de 10–15 jugadas.
- **Recomendación**: buena para N3–N5; aprobar cuando lo jugable (A) esté hecho.

### NEW-011 · Glosario enlazado («¿Qué es una clavada?»)
- **Categoría**: Aprendizaje / UX · **Referencia**: idea propia [J] (ninguna app investigada lo ofrece de forma
  integrada).
- **Qué es / cómo funciona**: ~80 términos (clavada, columna abierta, oposición, zugzwang…) con definición de una
  línea, mini-tablero y enlace a la lección que lo enseña. En los textos del entrenador y de las lecciones el término
  aparece subrayado y se abre en una hoja inferior; buscador en Lecciones.
- **Problema**: el usuario que empieza de cero se pierde con la jerga; hoy tendría que recordar en qué lección salía.
- **Implementación**: `src/content/glossary.json` (validado como las lecciones), marcado automático de términos en
  `CoachText`, i18n en `en/`. **Complejidad**: Baja-Media (sobre todo contenido). **Impacto**: Medio.
- **Costes**: 0 €; mantenimiento al añadir lecciones. **Compatibilidad**: todas, offline.
- **Riesgos**: sobresubrayado (marcar solo la 1.ª aparición por pantalla). **Recomendación**: aprobar; encaja con
  «fácil de usar» y «desde cero».

---

## 5. GRUPO C — Experimentales

### NEW-012 · Voz del entrenador y lectura de jugadas
- **Referencia**: Coach Audio de Chess.com; modos de voz de apps a ciegas · **Fuentes**: §1, §12.
- **Qué es**: botón para que el entrenador lea sus mensajes y, opcionalmente, anuncie las jugadas («caballo toma
  e5»). Con la Web Speech API del sistema (voces españolas locales en Android; en web depende del navegador).
- **Valor**: accesibilidad (baja visión), juego a ciegas (NEW-007), niños. **Complejidad**: Baja-Media.
  **Impacto**: Bajo-Medio. **Costes**: 0 € (sin TTS en la nube). **Offline**: sí en Android con voz instalada; variable
  en web. **Riesgos**: calidad de voz desigual entre dispositivos. **Recomendación**: experimento barato; no prioritario.

### NEW-013 · Retos semanales temáticos (sin ranking social)
- **Referencia**: gamificación de Duolingo/Magnus Trainer [J]; evidencia directa débil.
- **Qué es**: cada semana un tema («Semana de las clavadas»): 5 tareas repartidas (lección, 20 puzzles del tema, 1
  práctica, 1 partida) con medalla de temporada. Se genera de forma determinista (como el puzzle del día).
- **Valor**: variedad y motivo para volver. **Complejidad**: Baja-Media. **Impacto**: incierto. **Costes**: 0 €.
- **Riesgos**: competir con el plan diario y sobrecargar Inicio → solo si se integra *dentro* del plan.
- **Recomendación**: experimental; reevaluar cuando haya datos de uso del plan diario.

### NEW-014 · Rival «humano» con red neuronal (tipo Maia)
- **Referencia**: Maia-1/2/3, Noctie, Fritz Style Engine · **Fuentes**: §2, §11, §8.
- **Qué es**: sustituir/complementar el rival de NEW-001 por un modelo que predice jugadas humanas por rating.
- **Dificultades**: requiere un runtime de redes en el navegador (p. ej. ONNX en WASM/WebGPU) y pesos del modelo de
  varios MB por nivel o un modelo unificado más grande (tamaños sin verificar); rendimiento en móviles modestos;
  licencias de los pesos por comprobar.
- **Impacto**: alto *si* funciona, pero NEW-001 con selección por MultiPV ya da un rival «suficientemente humano».
- **Recomendación**: **no ahora**; prototipo solo si tras NEW-001 los usuarios dicen que el rival no se siente
  natural. Investigar antes tamaño y licencia de Maia-2.
- **Resultado (I12, 2026-12-20)**: viable sin cambiar el alcance con **Maia-1** (GPL-3, 1,3 MB por nivel, inferencia
  propia en TypeScript, sin runtime ni cambios de CSP). Implementada como «Estilo: Humano» en Jugar. Datos y fuentes en
  `COMPETITIVE_RESEARCH.md` §17; Maia-2/3 descartadas por ahora (conversión propia o 45,7 MB + runtime).

### NEW-015 · Estadísticas de apertura precalculadas (explorador offline)
- **Referencia**: explorador de Lichess (Masters/Lichess); ChessTempo sincroniza con estadísticas de explorador · **Fuentes**: §2, §4.
- **Qué es**: para cada posición de los 30 repertorios de Jaque, % de victorias/tablas/derrotas y jugada más
  popular en partidas humanas de franjas cercanas, **precalculado por script** y servido como JSON estático (no
  llamadas en tiempo real).
- **Dificultades**: obtener los datos: la API del explorador no publica límites y tuvo un informe de caída en 2026; la
  alternativa es procesar una muestra de la base abierta de partidas de Lichess (ficheros muy grandes) con un script
  propio. **Complejidad**: Alta. **Impacto**: Medio para N3–N5, bajo para N1–N2.
- **Recomendación**: experimental; solo si NEW-009 se aprueba y se quiere dar «por qué esta línea».

---

## 6. GRUPO D — Poco recomendables (investigadas y descartadas)

### NEW-016 · Explicaciones generadas con LLM
- **Por qué no**: coste recurrente por petición o servidor propio; no funciona offline; alucinaciones en ajedrez
  (ni DecodeChess, con algoritmo propio, convence: explicaciones superficiales, §6); privacidad (enviar partidas).
  Jaque ya tiene explicaciones deterministas (`whyWrong.ts`, `moveIdea.ts`) que se pueden mejorar sin IA externa.

### NEW-017 · Ligas, clasificaciones y juego online entre personas
- **Por qué no**: exige servidor en tiempo real, emparejamiento, antitrampas, moderación y masa crítica de usuarios;
  Lichess y Chess.com ya lo hacen mejor y Jaque importa esas partidas. Choca con «aprendizaje real» y añade presión
  social. Coste de Supabase al alza.

### NEW-018 · Tablebases Syzygy online en Análisis
- **Por qué no**: solo online, con límites de la API de Lichess sin publicar; valor bajo para el público de Jaque
  (Stockfish lite resuelve bien los finales que se enseñan). Si se aprueba NEW-002, las posiciones se validan con el
  motor en el script, no en tiempo real.

### NEW-019 · Cursos o vídeos de terceros (modelo Chessable)
- **Por qué no**: contenido con derechos (prohibido copiar libros, regla de `CLAUDE.md`), coste y dependencia de
  creadores; empuja hacia monetización. El curso propio de 242 lecciones es la identidad de Jaque.

---

## 7. Mejoras pequeñas (MEJ)
Baja complejidad, sin dependencias nuevas, todas offline. Cada una es aprobable por separado.

| ID | Mejora | Qué cambia exactamente | Inspiración | Impacto |
|---|---|---|---|---|
| MEJ-001 | Historial de puzzles | En Puzzles, «Últimos puzzles»: los 50 últimos (✓/✗, rating, tema) con «Repetir» | Lichess puzzle history (§2) | Medio |
| MEJ-002 | Entrenar mi tema más flojo | Botón único en Puzzles que abre el tema con peor `themeMastery` (ya calculado en `lib/learning.ts`) | Lichess «Improvement areas» | Medio |
| MEJ-003 | «Juega esta posición» en lecciones y Análisis | Botón que abre `PlayVsEngine` con la posición del paso/tablero | Lichess «Practice with computer» | Medio |
| MEJ-004 | Copiar FEN/PGN y compartir | Menú en Análisis y en una partida: copiar FEN, copiar PGN, compartir (`navigator.share` / Capacitor Share) | Estándar en Lichess/Chess.com | Medio |
| MEJ-005 | Tema del puzzle tras resolverlo | Mostrar «Era: clavada · ataque doble» con enlace a la lección del tema (hoy los temas se ven, falta el enlace) | Lichess (temas tras resolver) | Medio |
| MEJ-006 | Tope de repasos por día | Ajuste «Repasos máximos al día» (p. ej. 30) y repartir el atasco tras días sin entrar | Crítica a Chessable (§3) | Medio |
| MEJ-007 | Resumen al terminar el plan | Una línea concreta: «Hoy: +14 de rating, 3 errores corregidos, 1 línea nueva» | Duolingo (fin de sesión) [J] | Bajo-Medio |
| MEJ-008 | Atajos de teclado documentados | En escritorio: tecla `?` muestra atajos; añadir en puzzles `P` pista, `S` solución, `Enter` siguiente (hoy hay flechas en Análisis/Partidas) | Lichess | Bajo |
| MEJ-009 | Confirmar jugada (opción) | Ajuste para móvil: confirmar antes de enviar en puzzles con rating y en partidas (evita toques accidentales) | Chess.com (confirmar jugada) | Bajo-Medio |
| MEJ-010 | Buscar lección | Campo de búsqueda en Lecciones (título, tema, id) | [J] 242 lecciones | Medio |
| MEJ-011 | Mensajes del entrenador menos repetitivos | Varias variantes por situación (acierto, fallo, racha) elegidas sin repetir seguidas; i18n | [J] | Bajo |
| MEJ-012 | Retomar donde lo dejaste | En Inicio, si hay una lección a medias, «Continuar: paso 4 de 9» en lugar de «Tu siguiente lección» | Duolingo/Chessable | Medio |

---

## 8. Dependencias y orden sugerido
- NEW-001 → base de NEW-002 → base de NEW-003 y de MEJ-003 (todas usan el mismo «modo partida»).
- NEW-005 mejora con NEW-002 (requisito «finales esenciales») pero puede hacerse antes sin ese requisito.
- NEW-007 y NEW-012 se refuerzan (visualización con voz). NEW-015 solo tiene sentido con NEW-009.
- Orden propuesto por sesiones de implementación: (1) NEW-001; (2) NEW-002 + contenido N1–N2; (3) NEW-003 +
  NEW-005; (4) NEW-004; (5) paquete MEJ aprobado; (6) grupo B que se apruebe.

## 9. Coste y dificultad de un vistazo
| ID | Grupo | Complejidad | Impacto | Coste recurrente | Offline |
|---|---|---|---|---|---|
| NEW-001 | A | Media | Muy alto | 0 € | Sí |
| NEW-002 | A | Media | Alto | 0 € (contenido) | Sí |
| NEW-003 | A | Baja-Media | Alto | 0 € | Sí |
| NEW-004 | A | Baja | Medio-Alto | 0 € | Sí |
| NEW-005 | A | Baja | Alto | 0 € | Sí |
| NEW-006 | B | Baja-Media | Medio | 0 € | Sí |
| NEW-007 | B | Baja-Media | Medio | 0 € | Sí |
| NEW-008 | B | Baja | Bajo-Medio | 0 € | Sí |
| NEW-009 | B | Media | Medio | 0 € | Sí (salvo importar) |
| NEW-010 | B | Media | Medio | 0 € (contenido) | Sí |
| NEW-011 | B | Baja-Media | Medio | 0 € (contenido) | Sí |
| NEW-012 | C | Baja-Media | Bajo-Medio | 0 € | Parcial |
| NEW-013 | C | Baja-Media | Incierto | 0 € | Sí |
| NEW-014 | C | Alta | Alto si funciona | 0 € (peso de descarga) | Sí |
| NEW-015 | C | Alta | Medio | 0 € | Sí (precalculado) |
| NEW-016–019 | D | — | — | Sí (016, 017) | No (016–018) |

Las estimaciones de impacto son juicio propio [J], basado en las evidencias citadas; no hay datos de uso de Jaque
para contrastarlas. Los «criterios de éxito» suponen alguna medición local (contadores en Dexie), no analítica externa.

---

## 10. Ampliación tras la revisión del usuario (2026-12-15)

### NEW-020 · ¿Y si…? Explorar variantes en tus partidas
- **Categoría**: Análisis.
- **Referencia**: tablero de análisis con variantes de Lichess; análisis de Chess.com.
- **Fuentes**: `COMPETITIVE_RESEARCH.md` §16.1.
- **Qué es**: en la revisión de una partida tuya puedes mover cualquier pieza desde cualquier jugada para probar «¿y
  si hubiera jugado esto?». Jaque evalúa al momento la jugada probada, muestra la respuesta del rival y deja seguir
  la variante tantas jugadas como quieras, sin perder la partida original.
- **Cómo funciona**: estás en la jugada 18 (marcada como error). Arrastras el alfil a otra casilla → aparece la
  insignia de clasificación (la misma de `MoveBadge`: mejor, buena, imprecisión, error…) y una línea del entrenador:
  «Buena idea: casi tan buena como la mejor (+1,2)» o «Cuidado: tras 19.Cxe5 pierdes el alfil». Botón «Respuesta
  del rival» (el motor juega su mejor jugada) y sigues. Arriba, una miga «Partida › Tu variante (3 jugadas)» y
  «Volver a la partida». Las variantes probadas quedan guardadas en la partida y se ven como ramas bajo la jugada.
- **Qué problema resuelve**: hoy la revisión dice cuál era la mejor jugada pero no deja comprobar *tu* idea; para eso
  habría que copiar la posición a Análisis a mano (y Análisis no se puede abrir desde una partida).
- **Por qué merece la pena**: es lo que hace cualquier jugador al revisar: probar sus candidatas. Convierte la
  revisión pasiva en activa y responde a la duda real («¿mi idea era mala o la ejecuté mal?»).
- **Situación actual**: `GameReviewView.tsx:155` (tablero sin `movable`); `AnalysisPage.tsx` mueve piezas pero borra lo
  posterior al jugar en medio (sin árbol); hay evaluación por jugada (`analyzeGame.ts`), clasificación y
  `explainWrong`.
- **Implementación propuesta**: (1) `lib/variationTree.ts`: árbol de jugadas puro (nodos con padre, añadir rama,
  ir a nodo, línea principal), con tests; (2) en `GameReviewView`, tablero `movable` en el turno que toque; al mover se
  crea una rama y se pide al motor evaluar la posición antes/después (MultiPV 1, profundidad acotada) para clasificar
  con las mismas reglas que el análisis; (3) veredicto con `explainWrong`/`moveIdea`; (4) persistir ramas en Dexie
  junto a la revisión (campo opcional; incluir en `syncSpecs` solo si se decide sincronizarlas); (5) reutilizar el árbol
  en `AnalysisPage` para que tampoco pierda líneas (cambio pequeño en el mismo componente compartido).
- **Complejidad**: Media. **Impacto esperado**: Alto.
- **Dependencias**: Stockfish, `analyzeGame` (clasificación), Dexie; se solapa con MEJ-003 (jugar la posición contra
  el motor) y lo complementa.
- **Costes y mantenimiento**: 0 €; bajo.
- **Compatibilidad**: web, PWA y Android; offline (partidas y motor en el dispositivo).
- **Riesgos**: confundir partida real y variante (miga visible y color distinto en la lista de jugadas); conflicto con
  la reproducción automática y los momentos clave (pausar al mover); coste del motor en móviles (evaluación corta
  y cancelable); arrastres accidentales en móvil (MEJ-009 ayuda).
- **Criterio de éxito**: % de revisiones en las que se prueba al menos una variante; uso repetido por usuario.
- **Recomendación**: **aprobar** — petición directa del usuario, con evidencia de uso en Lichess y sin coste.

### NEW-007 · Tácticas a ciegas — ficha ampliada
- **Evidencia nueva** (§16.2): un estudio piloto sugiere que resolver tácticas a ciegas mejora el juego, pero es
  pequeño; la ciencia sobre entrenar la visualización no es concluyente. Valoración: **evidencia sugerente, no probada**.
- **Diseño concreto sin datos nuevos** (los puzzles de Jaque traen FEN + solución, no la partida previa):
  1. *Ver lejos*: se muestra la posición inicial del puzzle y la jugada del rival y las primeras jugadas forzadas de la
     solución se escriben como texto («…Txd8 2.Dxd8+ Rh7»); el tablero **no** cambia y tienes que jugar la siguiente
     jugada de la solución sobre la posición que imaginas. Profundidad *k* = 1 → 3 jugadas según aciertos (solo
     puzzles con solución larga, filtrables con los datos actuales).
  2. *Memoria de posición*: se ve una posición 5 s, se oculta y preguntas cortas («¿dónde está el caballo blanco?»,
     «¿qué pieza defiende f7?»). Comparte código con NEW-004.
- **Dónde**: 4.º modo de Retos, visible desde N3; rating propio de «a ciegas» (Glicko-2 ya existente).
- **Complejidad**: Baja-Media (sin script nuevo). **Riesgo principal**: frustración → empezar con *k*=1 y tablero
  «fantasma» opcional (piezas semitransparentes).
- **Recomendación**: encaja bien con NEW-004; buena candidata si quieres algo para N3–N5. Sigue pendiente de tu decisión.

### NEW-008 · Ciclos de puzzles — por qué es dudosa
1. **Evidencia floja**: solo los resultados de sus autores y anécdotas; ningún estudio controlado (§16.3).
2. **Choca con lo que ya tiene Jaque**: el método repite con intervalos cada vez *más cortos*; Jaque usa FSRS, que
   repite lo fallado a intervalos *crecientes*. Dos sistemas de repetición a la vez duplican repasos y confunden
   («¿por qué me vuelve este puzzle?»).
3. **Riesgo de memorizar posiciones** en lugar de patrones (crítica repetida).
4. **Lo aprovechable ya existe**: la constancia (plan diario y racha) y la repetición de fallos (repaso FSRS).
- **Alternativa barata si te interesa la idea**: «Mi colección», guardar con una estrella los puzzles que te gusten y
  repasarlos cuando quieras, sin calendario. Valor bajo; no lo recomiendo salvo que lo quieras expresamente.
- **Recomendación**: mantener en dudosa / rechazar.

### NEW-013 · Retos semanales — ficha ampliada
- **Evidencia nueva** (§16.4): Duolingo cambió sus retos de XP a misiones porque la gente «hacía trampa» acumulando
  XP al final; las misiones buscan que vuelvas a diario y dan medallas coleccionables. No hay cifras públicas de su
  efecto y un ex-directivo reconoce experimentos de gamificación con resultado neutro.
- **Diseño concreto para Jaque**:
  - Cada lunes un **tema de la semana** elegido de forma determinista *según tu punto débil* (Insights/`themeMastery`) o,
    sin datos, rotando por pilares: «Semana de las clavadas».
  - 4 misiones de **actividades distintas**, no de XP: 1 lección del tema, 15 puzzles del tema, 1 práctica jugable
    (NEW-002) o 1 «remata tu ventaja» (NEW-003), 1 partida contra el entrenador (NEW-001).
  - Las misiones entran **dentro del plan diario** como tareas sugeridas (sin pantalla nueva compitiendo con Inicio);
    progreso con 4 anillos en la tarjeta del plan.
  - Al completar: medalla de temporada con el glifo del tema (familia nueva en `achievements.ts`) y una celebración
    pequeña (llama/vibración, según la memoria de diseño). Sin castigo por no terminar; no rompe la racha.
- **Complejidad**: Baja-Media. **Impacto**: incierto pero barato; mejor *después* de NEW-001/002/003, que dan
  variedad a las misiones.
- **Recomendación**: pasar a **B** si se implementa dentro del plan diario tal como se describe. Pendiente de tu decisión.

### NEW-020 · Modificaciones aprobadas por el usuario (2026-12-15) — prevalecen sobre la ficha anterior
1. **Ambos bandos se mueven a mano.** En la variante, el usuario puede mover sus piezas *y las del rival* («si yo
   hubiese movido esto y mi rival me hubiese movido con esto…»). El turno lo marca la posición: tras tu jugada, el
   tablero deja mover las piezas del rival; «Respuesta del rival» (que juegue el motor) queda como opción, no como
   única vía.
2. **Mejor jugada en cada posición de la variante.** Tras una jugada del rival, Jaque muestra cuál sería tu mejor
   jugada en esa posición (flecha + evaluación), para responder «¿cuál sería el mejor movimiento?».
3. **Flecha automática cuando tu jugada no es la mejor.** Si la jugada que pruebas se clasifica como **«buena» o
   peor** (buena, imprecisión, error, error grave; es decir, todo lo que no sea «mejor»/«excelente» según la escala de
   `MoveBadge`), aparece **siempre** una flecha con la mejor jugada que tenías en esa posición, junto a la insignia y
   el veredicto del entrenador. Si es la mejor, solo insignia y celebración breve.
- Clasificación: se usan los mismos umbrales que el análisis de partidas (`analyzeGame.ts`), evaluando la posición
  antes y después de la jugada probada (MultiPV 1, profundidad acotada y cancelable al mover de nuevo).
- Se aplica a jugadas de ambos bandos en la variante (la flecha muestra la mejor del bando que movió).
