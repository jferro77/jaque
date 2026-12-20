# Clasificación de jugadas en apps de revisión de partidas

Investigación del 20-12-2026. Pregunta: ¿cómo clasifican y presentan las jugadas las apps de revisión de partidas (Chess.com Game Review en primer lugar; después Lichess, Chessigma, WintrChess, Chesskit, Aimchess, DecodeChess, ChessBase/Fritz, Duolingo y otras), qué opinan los usuarios y qué especificación de cada clase debería adoptar Jaque (React + TS + chess.js + Stockfish WASM, en español, para jugadores de unos 400–1600)?

**Etiquetas de procedencia que se usan en todo el documento:**
- **[Oficial]**: lo dice Chess.com en su centro de ayuda (artículos 8572705, 8584089, 9363826, 8708970).
- **[Código abierto]**: leído directamente en el código de WintrChess (GPL-3.0), Chesskit (AGPL-3.0), Lichess/lila y scalachess (AGPL-3.0), En Croissant (GPL-3.0) o freechess (CC BY-NC-SA). **De ahí solo se toman ideas. Hay que reimplementarlas y no copiar código.**
- **[Inferido]**: deducción o propuesta nuestra, sin respaldo oficial. Hay que calibrarla.
- **[Comunidad]**: foros, blogs de usuarios y benchmarks hechos por los propios vendedores.

---

## 1. Resumen

1. **Chess.com (Classification V2)** clasifica por **puntos esperados (EP) perdidos**. El EP va de 0 a 1 y se calcula con la evaluación del motor **y el rating del jugador**. Las bandas oficiales son: Mejor 0; Excelente 0–0,02; Buena 0,02–0,05; Imprecisión 0,05–0,10; Error 0,10–0,20; Error grave 0,20–1. Encima de esas bandas hay clases especiales: Brillante, Genial (Great), **Complicada (Tricky, «!?», morada, lanzada hacia diciembre de 2026)**, Oportunidad perdida (Miss) y Teoría (Book). **Forzada no aparece en la lista del artículo de ayuda, pero la interfaz la sigue mostrando**: en las 13 partidas de referencia, 24 de las 25 jugadas con una sola jugada legal salen como «Forzado» (la otra es Teoría). La curva EP(cp, rating) no es pública. [Oficial]
2. **Lichess** solo marca errores: Imprecisión, Error y Error grave para caídas de 5/10/15 puntos de Win%. La fórmula es abierta (`0.00368208`) y no tiene clases positivas ni ajuste por rating. [Código abierto]
3. **Los clones abiertos** usan las mismas ideas. **WintrChess** es el más completo: brillante por análisis estático de seguridad de piezas con movimientos *legales* (así una pieza clavada no cuenta como atacante), y «Critical» (Great) cuando la segunda mejor jugada pierde ≥0,10 EP. **Chesskit** detecta el sacrificio leyendo el material a lo largo de la variante principal (PV), lo que es frágil. **En Croissant** usa una caída de material en quiescencia >100 cp. Según un benchmark del propio Chessigma, todos fallan más de la mitad de los brillantes de Chess.com. [Código abierto / Comunidad]
4. **Duolingo Chess (septiembre de 2026)** es el otro caso documentado de **ajuste por nivel**: entre principiantes, la misma posición es menos decisiva. Para Duolingo, brillante significa «inesperadamente fuerte», según la probabilidad de que un humano encuentre la jugada. Además, en lugar de anotar todas las jugadas, muestra **pocos momentos clave**. [Oficial de Duolingo]
5. **Los usuarios** se quejan de:
   - brillantes «como confeti» (sacrificios obvios, cuelgues accidentales que acaban en mate);
   - brillantes reales que no se reconocen;
   - etiquetas que cambian entre dispositivos;
   - «Genial» concedido donde había alternativas;
   - «Oportunidad perdida» confusa;
   - el límite de una revisión gratis al día.

   Valoran la motivación que dan las etiquetas positivas, pero quieren que sean **merecidas, coherentes y explicadas**. [Comunidad]
6. **Recomendación para Jaque:**
   - Usar el modelo EP con bandas de Chess.com y la curva de Lichess, aplanada por rating.
   - Aplicar reglas deterministas y en un orden fijo.
   - Detectar sacrificios con capturas legales y un intercambio estático por casilla (SEE) hecho con chess.js.
   - Añadir «Complicada» como clase nueva.
   - Mostrar en la interfaz pocos momentos clave, «Reintentar» y una explicación por plantilla de cada etiqueta.
7. **Contraste con 13 partidas propias revisadas por Chess.com (§9)**:
   - «Forzado» = una sola jugada legal (24 de 24), aunque haya mate en contra.
   - Las bandas oficiales encajan con la curva de Lichess a ~1500 (61 % de coincidencia exacta y 93 % con margen de una clase).
   - «Error grave» exige quedar peor (EP < 0,50); si no, es Error.
   - El Brillante (12.Axb5) es una captura que deja el alfil colgado ante una refutación táctica: hay que detectarlo con SEE legal estático, no con la PV.
   - El «Complicado» (18...Cd4) es una Imprecisión que amenaza una torre y deja al rival una sola respuesta buena.
   - Genial suele castigar un error del rival (15 de 19), pero es la clase menos reproducible.

---

## 2. Chess.com Game Review

### 2.1 Modelo base: puntos esperados (Classification V2) [Oficial]

- «With Classification V2, Chess.com has adopted an Expected Points Model». Una puntuación de 1,00 es victoria, 0,50 igualdad y 0,00 derrota.
- El EP depende de la evaluación del motor y del rating del jugador. La evaluación que hace falta para considerar una posición ganada, igualada o perdida «varía según el rating». **No se publican ni la fórmula ni los rangos.**
- Tabla oficial de EP perdido por jugada:

| Clase | Inferior | Superior |
|---|---|---|
| Mejor (Best) | 0,00 | 0,00 |
| Excelente | 0,00 | 0,02 |
| Buena | 0,02 | 0,05 |
| Imprecisión | 0,05 | 0,10 |
| Error | 0,10 | 0,20 |
| Error grave | 0,20 | 1,00 |

- Un anuncio previo («New Classification System in Game Review», visto solo como fragmento de búsqueda porque la página pedía iniciar sesión) dice que **un Error grave tiene que perder material o permitir un mate forzado**, no basta con que la evaluación caiga. Ese mismo anuncio introdujo «Miss». *No está verificado en la página.*
- Las clasificaciones pueden diferir entre la web y el móvil, porque cambian la fuerza y los ajustes del motor. El resumen rápido de fin de partida usa un análisis más ligero que la revisión completa.

### 2.2 Clases especiales [Oficial salvo que se indique]

- **Brillante (!!)**:
  - Definición oficial: «a Brilliant move is when you find a good piece sacrifice».
  - Siempre es la mejor jugada o casi la mejor.
  - No te puede dejar en mala posición.
  - No se concede si ya ibas completamente ganado aunque no la hubieras encontrado.
  - Es «más generosa» para jugadores nuevos, tanto en el umbral como en lo que cuenta como sacrificio de pieza.
  - Sacrificios de peón y de calidad: no se dice nada. [Inferido: «piece» sugiere que el peón no cuenta, al menos en ratings altos.]
- **Genial (Great, !)**: una jugada crítica para el resultado. Convierte una posición perdida en igualada o una igualada en ganada, o es la única jugada buena. No hay umbral numérico.
- **Complicada (Tricky, !?)**, la clase nueva:
  - Definición oficial: «A Tricky move is a Good move or an Inaccuracy that puts your opponent in a hard spot».
  - Es un sacrificio o una amenaza táctica (horquilla, amenaza de mate) que la mayoría de jugadores de tu rating no jugaría.
  - **La mejor jugada no debe ser el mismo tipo de amenaza.**
  - Retiradas y recapturas simples no cuentan.
  - **Nunca es la mejor jugada.**
  - Icono `classification-tricky`, morado según la comunidad.
  - Llegó con un despliegue gradual hacia diciembre de 2026 (chessdock; fecha no confirmada).
  - **No he encontrado confirmación de que la interfaz en español la llame «Complicado»**, aunque es la única clase nueva, así que la correspondencia es casi segura.
- **Oportunidad perdida (Miss, Ø)**: «when you fail to capitalize on your opponent's mistake». Se pierde la ocasión de quedar ganado, y a menudo la partida queda igualada o peor. Sustituyó a la antigua «Missed Win». Sin umbral publicado.
- **Teoría (Book)**: jugada de apertura convencional. El primer momento clave suele ser la última jugada de libro, y en octubre de 2026 se rehízo cómo se presentan las aperturas.
- **Forzada**: **no figura en la lista actual**, que es Brilliant, Great, Tricky, Best, Excellent, Good, Book, Inaccuracy, Mistake, Miss y Blunder. Aun así, la interfaz actual (plan gratuito, diciembre de 2026) la sigue mostrando cuando solo hay una jugada legal: 24 de 24 casos en las partidas de referencia (§9). [Datos propios]

### 2.3 Precisión y rating [Oficial]

- La precisión se calcula con **CAPS2**, una fórmula no pública. La mayoría de las puntuaciones cae entre 50 y 95.
- La **Game Rating** estima tu nivel en esa partida concreta. La **Performance Rating** tiende a tu rating real.
- Ajuste por rating: actúa a través del modelo EP y de umbrales más generosos para Brillante y Genial en jugadores nuevos. Sin cifras publicadas.

### 2.4 Presentación [Oficial]

- **Coach**: un personaje con bocadillo para cada jugada y lectura en voz alta. Al abrir una apertura, muestra el nombre, cuántas veces la has jugado, tus resultados y un curso recomendado.
- **Momentos clave**: el botón «Siguiente» salta entre ellos. **«Reintentar»** repite la posición: si aciertas, ves tu puntuación; si fallas, el coach comenta la jugada que elegiste.
- **«Mostrar»**: pistas por tipo (Horquilla, Pieza perdida, Jaque mate, Idea) y un botón «Mejor».
- **Pantalla de resumen**: gráfico de ventaja, precisión, Game Rating, recuento de cada clase por jugador y una frase del coach.
- **Ajustes**: flechas de mejor jugada y de coach, resaltar momentos clave, iconos de clasificación sobre el tablero, reproducción automática con retardo, tiempos por jugada.
- **Modelo de pago**: gratis con límite diario de revisiones (una al día según la guía de funciones); Premium da revisiones ilimitadas; Diamond añade motores más profundos y análisis en la nube.
- **Colores**: no están documentados oficialmente. La comunidad describe Brillante en turquesa, Genial en azul, Mejor en verde y Complicada en morado.

---

## 3. Otras apps

| App | Clases | Umbrales | Ajuste por nivel | Explicaciones / UX |
|---|---|---|---|---|
| **Lichess** [Código abierto] | Solo Imprecisión (?!), Error (?) y Error grave (??) | Caída de *winning chances* de 0,1/0,2/0,3 en la escala [−1,1], es decir **5/10/15 puntos de Win%**. Fórmula: `WinPct = 50 + 50·(2/(1+e^(−0.00368208·cp)) − 1)`, cp limitado a ±1000; el mate N se trata como (21−min(10,N))·100 cp. Reglas de mate: *MateCreated* es imprecisión si ya ibas por debajo de −999, error si por debajo de −700 y error grave en el resto; *MateLost* es simétrico; *MateDelayed* no se juzga. | No (curva calibrada con jugadores de unos 2300) | Variante del motor y gráfico de evaluación. «Aprende de tus errores» recorre tus errores y errores graves (no las imprecisiones) como puzles, con reintento y solución. La precisión tiene fórmula abierta (exponencial sobre la caída de Win% y media armónica más media ponderada por volatilidad). Los usuarios piden que se explique **por qué**. Fallo señalado: en posiciones perdidas casi nada se marca. |
| **WintrChess** [Código abierto, GPL-3.0] | Brilliant, Critical (≈Great), Best, Excellent, Okay, Inaccuracy, Mistake, Blunder, Theory, Forced (Risky existe pero no se asigna; **no tiene Miss**) | EP con pendiente 0,0035 y sin límite de cp. Pérdida <0,01 Best, <0,045 Excellent, <0,08 Okay, <0,12 Inaccuracy, <0,22 Mistake; el resto Blunder. Reglas específicas de mate→mate, mate→cp y cp→mate. | No (el rating estimado está fijado en el código como marcador de posición) | Critical: la segunda línea pierde ≥0,10 EP. Brillante: análisis estático de seguridad de piezas (ver §5). |
| **freechess** (antecesor de WintrChess, abandonado, licencia no comercial) | Además de las anteriores, Great y Book | Umbrales cuadráticos en cp («WTF Algorithm») | No | Great = castigar el error grave del rival con un hueco ≥150 cp. Un Error grave pasa a Buena si sigues ≥+600 o ya ibas ≤−600. |
| **Chesskit** [Código abierto, AGPL-3.0] | Splendid (!!), Perfect (!), Best, Excellent, Okay, Inaccuracy, Mistake, Blunder, Opening, Forced | Caída de Win%: 2/5/10/20 | No | Splendid: sacrificio detectado por el material a lo largo de la PV. Produce falsos positivos (un Rg6 tranquilo marcado Splendid, issue #46). |
| **En Croissant** [Código abierto, GPL-3.0] | ??, ?, ?!, !!, !, !? | Win%: 20/10/5 | No | `is_sacrifice`: caída de material en quiescencia >100 cp. «!?» es un sacrificio interesante no forzado con evaluación >−200. |
| **Chessigma** [Cerrado; marketing] | 9 etiquetas: Sigma, Awesome, Best, Nice, Ok, Theoretical, Strange, Bad, Clown | No publicados (Stockfish 17.1 en el navegador; pasada inicial a profundidad 14) | No consta | Gratis, sin límite y sin registro. Dice dar un brillante cada ~20 partidas. Tiene un benchmark propio de brillantes con 100 partidas de Chess.com: Chessigma 93/100 (precisión 95 %), Chessiro 90 (75 %), WintrChess 45 (73 %), Chessitup 41 (62 %), Chesskit 23 (51 %). Las etiquetas burlonas («Clown») son poco adecuadas para principiantes. |
| **Duolingo Chess** (septiembre de 2026, blog de ingeniería) | No publica la lista completa | Variación de E(WDL), no centipeones | **Sí**: la misma posición es menos decisiva entre principiantes | Brillante = «unexpectedly strong», es decir, poco probable para un humano. **Pocos momentos decisivos** con el mensaje «basta con jugar mejor que tu rival». Personajes Duo y Oscar. |
| **ChessKid** | Clases tipo Chess.com | No publicados | No consta | 6 coaches, animaciones divertidas y estimación del rating jugado. |
| **Aimchess** | Por áreas, no por clases | — | Se compara con tu franja de rating | 6 habilidades puntuadas; puzles generados con tus errores; **«Blunder Preventer»** (de dos jugadas, elige cuál es el error grave); «Retry Mistakes». |
| **DecodeChess** (y su alianza con Chessify) | Explicativo | — | — | Texto en lenguaje natural sobre amenazas, planes y motivos (Stockfish 12 NNUE, por créditos). Se han documentado explicaciones **falsas**, como una dama que «protege» una casilla desde donde no está. |
| **ChessBase / Fritz** | Símbolos clásicos (!, ?, ?!, …) | No publicados | — | «Explain all moves» y Position Tutor (todas las jugadas ordenadas, con colores). Fritz 20 (2025) comenta en voz alta 170 temas con voces de personaje. |
| **Apps con LLM** (ChessGPT, Chessiro, chesscoach.dev, LLM-ChessCoach; 2025–2026) | Variable | — | — | Un LLM sobre Stockfish. chesscoach.dev elige 4 momentos clave repartidos por fases. Riesgo conocido: alucinan sobre la posición. |
| **Noctie, Dr. Wolf** | Sin etiquetas, o coach conversacional | — | — | Noctie no explica nada y los usuarios lo echan de menos. Dr. Wolf repasa tus jugadas contigo y permite deshacer. |

---

## 4. Lo que opinan los usuarios [Comunidad]

| Tema | Lo que se dice | Lección para Jaque |
|---|---|---|
| Inflación de brillantes | «like confetti»; sacrificios de dama obvios para mate en la última fila; damas colgadas que acaban en mate; «brilliants are mostly just sacs — Always.» | Brillante escasa y explicada. Excluir sacrificios triviales o forzados y piezas que en realidad no se pueden capturar. |
| Brillantes no reconocidos | Hilos tipo «HOW IS THIS NOT A BRILLIANT MOVE»; un sacrificio de caballo calificado solo como «Buena» | Admitir sacrificios «indirectos» (ignorar una amenaza) y casi-mejores. Explicar por qué *no* es brillante si el usuario pregunta. |
| Dependencia del rating | «cuanto más bajo tu rating, más brillantes»; Duckfest lo critica porque una jugada brillante debería serlo la juegue quien la juegue | Ajustar, pero **decirlo**: «Brillante para tu nivel». |
| Incoherencia | Brillante en un ajuste y Miss en otro; diferencias entre web y móvil | Profundidad fija, motor fijo, `REVIEW_VERSION` y resultados cacheados. |
| Genial «barato» | Se entiende como «la única jugada» y aparece donde había alternativas | Exigir un hueco grande con la segunda línea y excluir recapturas y capturas gratis. |
| Miss confusa | ¿Por qué ignorar un mate es Miss y no Error grave?; texto «undefined»; una sola Miss deja la precisión en 73 % | Texto claro: «Tu rival te regaló X y no lo aprovechaste». Probar la plantilla. |
| Complicada (nueva) | Curiosidad positiva («It's cool!»); dudas sobre el morado y sobre por qué una jugada es Complicada | Explicar siempre qué debe encontrar el rival. |
| Límite y precio | Una revisión al día; hilos de enfado; recomendaciones de herramientas gratis | Jaque: revisión ilimitada y local. |
| Explicaciones | Lichess y Noctie no explican; DecodeChess y los LLM a veces se equivocan | Plantillas por tema calculadas con chess.js y Stockfish. Nada de texto libre sin verificar. |

Hueco: no se recuperaron hilos de Reddit ni reseñas de tiendas sobre el coach con voz, Reintentar o las animaciones.

---

## 5. Cómo resuelve el código abierto los casos difíciles [Código abierto: solo ideas]

- **Piezas clavadas y capturas ilegales**:
  - WintrChess genera los atacantes con movimientos **legales** de chess.js, cambiando el turno con un FEN modificado. Una pieza clavada a su rey no ataca, y las capturas que lanzan excepción se descartan.
  - Excepción: añade el rey enemigo como atacante aunque la captura sea ilegal; freechess lo añade solo si la captura es legal.
  - **Idea para Jaque**: justo después de la jugada del usuario le toca al rival, así que `chess.moves({ verbose: true })` ya devuelve **solo capturas legales**. No hace falta cambiar el turno.
- **Intercambios y recapturas**:
  - Solo cuentan como «inseguras» las piezas de valor **mayor** que la pieza que acaba de capturar la jugada.
  - Chesskit anula capturas de igual tipo a lo largo de la PV y excluye las recapturas simples (dos plies seguidos en la misma casilla).
- **Sacrificio de calidad**: WintrChess considera segura una torre que acaba de capturar una menor y está atacada por una sola menor estando defendida (un canje favorable). Una torre puesta a tiro de una menor *sin* haber capturado sí cuenta como sacrificio.
- **Sacrificio de peón**:
  - WintrChess y freechess: nunca cuenta.
  - Chesskit: un peón no cuenta, dos sí.
  - En Croissant: hace falta perder más de 100 cp.
- **Ya ganando**:
  - WintrChess y freechess: sin Brillante ni Critical si la segunda línea da ≥+700 cp.
  - Chesskit: sin ellos si la línea alternativa supera el 97 % de Win%.
  - Todas lo excluyen también si quedas perdiendo tras la jugada.
- **Mate**:
  - Dar jaque mate cuenta siempre como Mejor.
  - Si ya tienes mate, la jugada no puede ser Critical.
  - Un sacrificio de pieza menor cuya captura permite mate en 1 no es Brillante en WintrChess (cuenta como «protegido»). En freechess, los sacrificios de torre o superiores quedan exentos de esa regla.
- **Jaque y jugadas forzadas**:
  - Escapar de un jaque nunca da Brillante ni Critical (WintrChess).
  - Forzada: ≤1 jugada legal (WintrChess) o una única línea del motor (Chesskit).
- **Coronación**: nunca es Brillante. En WintrChess, coronar dama tampoco da Critical (hubo un fallo en freechess, issue #13).
- **Desperado / huida**: no es Brillante si la pieza movida ya estaba atrapada, o si la jugada reduce el número de piezas en peligro sin dar jaque.
- **Contraamenazas («danger levels»)**: no es sacrificio si cada captura deja al capturador con una pieza en peligro de valor ≥ al de la pieza sacrificada. Es un modelo estático y falla en táctica de varias jugadas (WintrChess issue #5). **Conviene confirmarlo con el motor.**
- **Idea académica** (Zaidi y Guerzhoy, 2024): lo brillante es «fuerte pero difícil de ver», es decir, una jugada con mala valoración a poca profundidad o según un modelo humano tipo Maia, y buena a mucha profundidad. Sirve de filtro de «no obvio».

---

## 6. Estado actual de Jaque (`src/lib/review.ts`) frente a lo anterior

Observaciones de una lectura rápida, como referencia para la sesión de implementación:

- `winProb` usa la curva de Lichess con cp limitado a ±2000 y mate igual a 1/0. **No ajusta por rating.**
- `classByLoss` aplica las bandas de Chess.com, pero Mejor exige igualar la primera línea del motor o una precisión redondeada de 100. **Error grave no comprueba pérdida de material ni mate.**
- «Forzada» (`forced`, mostrada como «Inevitable») se usa cuando **se recibe mate de todos modos**, no cuando hay una sola jugada legal. Eso es distinto de lo que hacen Chess.com y WintrChess.
- Miss solo se aplica sobre Error y Error grave cuando la jugada anterior del rival fue un error (o había mate) y no caes por debajo de tu Win% previo al regalo menos 0,05. Coincide en espíritu con la especificación propuesta.
- **Brillante**: `isSacrifice` usa `hangingValue`, que se apoya en `chess.attackers()`. **Esa función devuelve atacantes pseudo-legales, así que una pieza clavada al rey cuenta como atacante.** Además, la defensa se mide como «tiene algún defensor», no con un SEE. Es justo el caso de las «piezas clavadas que no pueden capturar».
- **Genial**: hueco ≥0,15 con la segunda línea, más de 2 jugadas legales, Win% entre 0,2 y 0,97, y no ser una recaptura.
- No existe la clase **Complicada**.

---

## 7. Especificación por clase

### 7.0 Base común

**Escala de puntos esperados (EP)** [Inferido, con base en Lichess y Chess.com]
- Fórmula: `EP(cp, R) = 1 / (1 + e^(−k(R)·cp))`, con cp desde el bando que mueve y limitado a ±1000 (como en el cliente de Lichess).
- Mate a favor = 1 y mate en contra = 0 (Chess.com: «1.00 is always winning»).
- Pendiente según el rating: `k(R) = 0,00368208 · clamp(0,5 + R/3200, 0,6, 1,0)`. Equivale a ×0,625 con 400, ×0,75 con 800, ×0,875 con 1200 y ×1,0 con 1600 o más.
- La curva más plana a nivel bajo reproduce la idea de Duolingo y Chess.com de que una ventaja vale menos entre principiantes. **Los factores son hipótesis: hay que calibrarlos con las 13 partidas de referencia.**
- R es el rating del jugador que mueve. Si se desconoce, usar 1000.
- Valores de referencia con k = 0,00368 (R ≥ 1600): +100 → 0,59; +200 → 0,68; +300 → 0,75; +500 → 0,86; **+700 → 0,93; +950 → 0,97**.

**Pérdida**
- `pérdida = max(0, EP(mejor línea) − EP(jugada))`, siempre desde quien mueve.
- Si la jugada está en MultiPV, se usa la evaluación de su línea (misma búsqueda, menos ruido). Si no, se usa 1 − EP de la posición resultante desde el rival.

**Datos necesarios del motor**
- MultiPV ≥ 2 en la posición previa (MultiPV 3 si se quiere «Complicada»).
- Evaluación de la posición posterior.
- Profundidad fija y versión de revisión guardada, para que el resultado sea determinista.

**Valores de pieza**: P 1, C 3, A 3, T 5, D 9, R ∞ (como en `VALUE`).

**SEE legal en una casilla** (herramienta común) [Inferido; reimplementación de la idea de WintrChess]
- Sobre la posición *después* de la jugada (le toca al rival), simular el intercambio en la casilla de la pieza P:
  - en cada paso, el bando al que le toca captura con su pieza **legal** de menor valor (`chess.moves({ verbose: true })` filtrado por `to === casilla`);
  - cada bando puede dejar de capturar si no le compensa (minimax clásico de SEE).
- Al usar movimientos legales, se cubren automáticamente:
  - las piezas clavadas al rey, que no capturan;
  - las capturas ilegales del rey sobre casillas defendidas;
  - la captura al paso.
- `ganancia(P)` es el material neto que gana el rival. P está **en prise** si ganancia ≥ 1.

### 7.1 Orden de evaluación

Se aplica el primer paso que corresponda. Los ajustes posteriores solo modifican la clase base cuando se indica.

1. **Teoría**: la posición resultante está en el libro y todas las jugadas anteriores también fueron Teoría. Mientras siga la racha, se admite la extensión actual de jugadas sólidas (pérdida < 0,02 y ply < 12). Fin. (Va antes que Forzada: en los datos, 8...Kxd8 con una sola jugada legal salió como Teoría; §9.)
2. **Forzada**: solo había una jugada legal. Fin.
3. **Jaque mate dado**: Mejor. Fin (no se evalúan los especiales).
4. **Clase base por pérdida** (§7.5–7.12), incluidas las reglas de mate.
5. **Comprobación de Error grave**: si tras la jugada sigue con EP ≥ 0,50, baja a Error (§7.12).
6. **Oportunidad perdida**: sustituye a Error o Error grave si se cumplen sus condiciones.
7. **Especiales positivos** (solo si la base es Mejor o Excelente): primero **Brillante** y, si no, **Genial** (este solo si la base es Mejor).
8. **Complicada**: solo si la base es Buena o Imprecisión y no se asignó Miss.
9. Variante opcional **«Sin salvación»**: si ya se recibía mate antes de mover, mantener el comportamiento actual (gris, neutra, no cuenta para la precisión). La jugada solo se juzga si acorta el mate en 3 o más (Imprecisión).

### 7.2 Brillante (!!)

**Definición**: un sacrificio real de material, que es la mejor jugada o casi la mejor, en una posición que no estaba decidida. [Oficial]

**Umbrales**
- Pérdida ≤ 0,02 (base Mejor o Excelente). Para R < 1000 se admite ≤ 0,03, porque Chess.com es «más generoso» con los principiantes. [Oficial / Inferido]
- EP después de la jugada ≥ 0,50: no quedas peor. [Oficial: «no bad position»; umbral de Chesskit y WintrChess]
- No ganado de antemano: EP de la **segunda** línea del motor < 0,93 (≈+700 cp con k=1; umbral de WintrChess). Si no hay segunda línea, EP antes < 0,93. [Oficial en el espíritu; umbral de código abierto]

**Condición de sacrificio** [Inferido; ideas de WintrChess y En Croissant]
- Tras la jugada existe al menos una pieza propia P (no rey) con `ganancia(P) ≥ 2` en el SEE legal, y `valor(P) > valor de lo capturado por la jugada`.
  - Esto incluye la pieza movida y otras que se dejan colgando a propósito (sacrificio indirecto).
  - R < 1000: también vale una pérdida neta de 2 peones (dos peones colgando, o peón + calidad). R ≥ 1000: hace falta pieza (C, A, T, D) o calidad.
- **Peón**: un solo peón nunca es Brillante. Puede ser **Complicada** si cumple sus condiciones.
- **Sacrificio de calidad**: cuenta. La ganancia de una torre atacada por una menor es 2 ≥ 2. *Excepción*: la torre acaba de capturar una menor, la ataca una sola menor y está defendida; eso es un canje, no un sacrificio.

**Exclusiones**
- **Piezas clavadas**: no hace falta tratarlas aparte, porque una pieza que no puede capturar legalmente no cuenta como atacante.
- **Intercambio o recaptura**: la ganancia del SEE es menor que 2 o la pieza vale ≤ lo capturado.
- La pieza ya estaba en prise antes de la jugada y la jugada la salva (menos material en prise que antes y sin dar jaque).
- **Desperado**: la pieza movida estaba atrapada (todas sus casillas eran inseguras).
- **Contraamenaza inmediata**: cada captura legal de P deja al rival con una pieza en prise de valor ≥ P. Es una clavada relativa, no un sacrificio.
  - **Solo estático** (pieza atacada en ese momento por una pieza propia de forma legal). No hay que descartar las capturas que pierden por una táctica posterior (horquilla, mate): eso es justo lo que hace brillante un sacrificio. El Brillante de referencia, 12.Axb5, deja el alfil «colgado» de la dama porque, si ...Dxb5, la horquilla Cxc7+ gana la dama (§9).
- **Mate inmediato tras la captura**: si P es una pieza menor (o peones) y capturarla permite mate en 1, no es Brillante, porque es una trampa obvia (WintrChess y freechess). Para torre o dama se permite, pero solo si R < 1200. Esto responde a la queja del «sacrificio de dama obvio» en ratings más altos. [Inferido]
- **Coronación**: nunca. [Código abierto]
- **En jaque antes de mover**: nunca. [Código abierto]
- **Jaque mate dado**: la jugada es Mejor; el Brillante, si lo hay, está en la jugada anterior del sacrificio.
- **Ya ganando**: si la segunda línea da EP ≥ 0,93 o es mate a favor, no hay Brillante. Si la mejor y la segunda línea son ambas mate a favor, tampoco.
- **Filtro opcional de «no obvio»** para R ≥ 1200: la jugada no está entre las 3 primeras a profundidad 6 (idea de Zaidi y Guerzhoy). [Inferido]

**Presentación**: celebración especial (sonido y confeti), siempre con la frase «Sacrificaste X: si tu rival la toma, …».

### 7.3 Genial / Gran jugada (!)

**Definición**: la única jugada buena, o la que cambia el resultado. [Oficial]

**Umbrales**
- La jugada es la primera línea del motor (base Mejor).
- `EP(mejor) − EP(segunda) ≥ 0,10` (WintrChess y Chesskit) para R < 1200, y **≥ 0,12** para R ≥ 1200, lo que la hace más difícil a nivel alto. [Código abierto + Inferido]
- La regla actual (≥ 0,15) puede quedarse si la calibración muestra demasiados Genial.
- **Señal fuerte en los datos (§9)**: 15 de las 19 «Genial» de referencia llegan justo después de un Error, Error grave o Miss del rival. Se propone darle prioridad a ese caso («castigar el error»): con hueco ≥ 0,10 y sin recaptura, la jugada anterior del rival fue un error en 9 de 10 Genial, frente a 14 de 24 Mejor.

**Condiciones**
- ≥ 2 jugadas legales.
- Segunda línea con EP < 0,93 (no ganado de todos modos).
- EP después ≥ 0,30 (no perdido de todas formas).
- La mejor línea no es mate a favor (WintrChess). Excepción: si la segunda línea pierde el mate y queda < 0,93, puede ser Genial «encontrar el mate».

**Exclusiones**
- Recaptura simple: la jugada anterior del rival capturó en la misma casilla.
- Captura de una pieza «gratis» (SEE del rival en esa casilla ≥ 1 antes de la jugada, es decir, el rival la había colgado). Esto evita el «Genial barato».
- Coronación a dama.
- En jaque: se permite solo si hay ≥ 3 jugadas legales. [Inferido; WintrChess lo excluye siempre]

**Presentación**: «Era la única jugada que mantenía la partida»; mostrar la segunda mejor jugada y lo que perdía.

### 7.4 Complicada (!?) — Tricky

**Definición**: jugada Buena o Imprecisión que plantea un problema difícil al rival. Es un sacrificio o una amenaza táctica que la mayoría no jugaría. **Nunca es la mejor jugada.** [Oficial]

**Umbrales**
- Pérdida en (0,02 , 0,10]: base Buena o Imprecisión. [Oficial]
- EP después ≥ 0,35: no es un farol perdedor. [Inferido]
- EP antes < 0,97. [Inferido]

**Condición de amenaza** (al menos una) [Inferido]
- Sacrificio: SEE legal con ganancia ≥ 1 sobre una pieza o peón propio, con valor > lo capturado.
- Horquilla: la pieza movida ataca ≥ 2 objetivos valiosos (rey o piezas no defendidas o de mayor valor), reutilizando `forkTargets`.
- Amenaza de mate: con un movimiento nulo (pasar el turno en el FEN), quien jugó tiene mate en 1 o 2.
- Ataque a una pieza de más valor que la atacante con ganancia SEE ≥ 2 si el rival no responde (p. ej. caballo que ataca una torre). Con ≥ 3 se perdería el único «Complicado» de referencia (18...Cd4 ataca la Te2: ganancia 5 − 3 = 2; §9).

**Condición de «problema difícil»** [Inferido]
- En la posición tras la jugada, con MultiPV 2 para el rival: `EP_rival(1.ª) − EP_rival(2.ª) ≥ 0,10`. Es decir, el rival tiene una sola respuesta buena.

**Exclusiones**
- Retiradas (la pieza movida estaba atacada antes y deja de estarlo) y recapturas simples. [Oficial]
- La mejor jugada del motor crea el **mismo tipo** de amenaza (misma horquilla, mismo sacrificio o mate). [Oficial]
- En jaque o con ≤ 2 jugadas legales.
- Coronación.
- R alto: opcionalmente, exigir que no sea una jugada «popular». Por ahora no hay modelo humano, así que se omite. [Inferido]

**Presentación**: morado, «!?», con la frase «Tu rival tenía que encontrar X; cualquier otra cosa perdía». No resta precisión de forma visible: se muestra como logro aunque cuente como Buena o Imprecisión en la precisión.

### 7.5 Mejor (★)

- Definición: igual a la primera línea del motor (pérdida 0). [Oficial]
- Umbral: misma jugada que la primera línea, u otra línea MultiPV con pérdida ≤ 0,002 (ruido de redondeo). [Inferido]
- Casos especiales:
  - Dar jaque mate siempre es Mejor.
  - Con mate a favor, conservar un mate igual o más corto (M ≤ N−1) es Mejor.
  - Un jaque no cambia nada: cuenta su pérdida como en cualquier otra jugada.

### 7.6 Excelente

- Pérdida en (0,002 , 0,02]. [Oficial: 0–0,02]
- Con mate a favor, alargar el mate en 1 o 2 jugadas es Excelente; alargarlo en 3 a 6 es Buena; si se pierde el mate, se aplica la regla general de EP. [Código abierto: WintrChess usa <2 Excellent y <7 Okay]

### 7.7 Buena

- Pérdida en (0,02 , 0,05]. [Oficial]
- Con mucha ventaja (EP > 0,93), el modelo EP comprime de forma natural. Por ejemplo, pasar de +1000 a +700 pierde unos 0,045 y queda como Buena. Es el mismo efecto que la regla de freechess «Error grave → Buena si sigues ≥+600».

### 7.8 Teoría (📖)

- Definición: jugada de apertura convencional. [Oficial]
- Criterio: la posición resultante (colocación + turno + enroques + al paso) está en el libro de Lichess (`chess-openings`, CC0), sin hueco desde la posición inicial.
- Se mantiene la extensión actual: hasta el ply 12, tras ≥ 2 jugadas de libro, con pérdida < 0,02 y sin mate.
- Una jugada de libro mala según el motor sigue siendo Teoría, como en WintrChess y Chesskit. No se juzga ni resta precisión (precisión 100).
- Presentación: el primer momento clave es «Aquí saliste de la teoría», con el nombre de la apertura.

### 7.9 Imprecisión (?!)

- Pérdida en (0,05 , 0,10]. [Oficial]
- Equivale a unos 5–10 puntos de Win%: entre la Imprecisión de Lichess (5) y su Error (10).
- No entra en «Reintentar» ni en los puzles personales (como Lichess). Puede pasar a Complicada (§7.4).

### 7.10 Error (?)

- Pérdida en (0,10 , 0,20], o un Error grave que no cumple la condición de material o mate (§7.12). [Oficial + anuncio]
- Puede pasar a Oportunidad perdida (§7.11).

### 7.11 Oportunidad perdida (✕ / Ø) — Miss

**Definición**: no aprovechar el error del rival. [Oficial]

**Umbrales** [Inferido; alineado con el código actual]
- La base es Error o Error grave (pérdida ≥ 0,10), **y** se da una de estas dos situaciones:
  - (a) la jugada anterior del rival fue Error, Error grave u Oportunidad perdida, y además `EP_mío(antes de mi jugada) − EP_mío(antes del regalo) ≥ 0,10`, de modo que el regalo fue real;
  - (b) tenía mate a favor (o EP ≥ 0,97) antes de mover.
- **Y** tras mi jugada `EP ≥ 0,40`: devolví la ventaja, pero no quedé claramente perdido. Si quedé peor, se queda como Error o Error grave.
- Calibración con las partidas de referencia (§9): `(regalo ≥ 0,10 o EP antes ≥ 0,97) y EP después ≥ 0,40` acierta 14 de 16 marcas (88 % de precisión) y encuentra 14 de 22 Miss (64 %). Sin la condición de EP después, la precisión baja a 53 %. La variante original («EP después ≥ EP antes del regalo − 0,05») es parecida; se elige la más simple y se recalibra en la Fase 5.

**Casos especiales**
- Ignorar un mate en N y quedar todavía ≥ +3 es Miss (la queja «¿por qué Miss y no Error grave?» se resuelve con el texto explicativo).
- Ignorar una pieza colgada que el rival puede salvar después es Miss.

**Precisión**: cuenta según su pérdida real, sin penalización extra.

**Presentación**: «Tu rival te dejó X: [jugada]». Es la mejor candidata para «Reintentar».

### 7.12 Error grave (??)

**Umbrales**
- Pérdida > 0,20. [Oficial]
- **Además**, tras la jugada el jugador **ya no está mejor**: `EP después < 0,50`. Si sigue mejor o igual (EP ≥ 0,50), baja a Error. [Datos propios, §9]
  - En las partidas de referencia, de las 44 jugadas con pérdida > 0,20 que Chess.com marcó Error, Error grave o Miss, las 7 que dejaban al jugador con EP ≥ 0,50 eran todas Error y ninguna Error grave.
- La condición del anuncio de Chess.com (perder material o permitir mate) **no** separa bien los casos con nuestra línea del motor: el material a 6 plies baja ≥ 2 tanto en Errores como en Errores graves. Se guarda solo como desempate opcional para estudiar en la Fase 2. [Anuncio de Chess.com (fragmento, no verificado) + Datos propios]

**Casos de mate (mate en contra creado)**
- El EP da 0 de forma natural. Si ya ibas perdido (EP antes < 0,07), la pérdida queda < 0,07 y es una Imprecisión, como en Lichess (MateCreated con < −999).

**Posiciones perdidas**: el modelo EP casi no marca errores. Se acepta, porque es lo mismo que hacen Chess.com y Lichess, y se compensa mostrando en el resumen «Ya ibas perdido: céntrate en el momento X».

### 7.13 Forzada (—)

- Definición: solo había una jugada legal. [Código abierto; Chess.com la sigue mostrando: 24 de 24 casos en los datos, §9]
- Se marca **aunque la jugada sea un mate en contra o pierda**: en los datos hay Forzadas con +7,5, 0,00 y mate en 1 en contra.
- No se juzga, no cuenta para la precisión ni para los recuentos, y no puede ser Brillante ni Genial.
- **Distinguirla** de la actual «Inevitable» (se recibía mate de todos modos). Se propone llamarla «Sin salvación» o mantener «Inevitable» como subcaso (§7.1, paso 9).

### 7.14 Tabla resumen

| Clase | Pérdida EP | Otras condiciones clave | Procedencia |
|---|---|---|---|
| Forzada | — | 1 jugada legal | Código abierto / Chess.com antiguo |
| Teoría | — | Posición en libro, racha desde el inicio | Oficial (concepto) |
| Brillante | ≤ 0,02 (≤ 0,03 si R < 1000) | Sacrificio con SEE legal ≥ 2; EP después ≥ 0,5; 2.ª línea < 0,93; sin jaque previo ni coronación | Oficial + Código abierto + Inferido |
| Genial | 0 (1.ª línea) | Hueco con la 2.ª ≥ 0,10 (0,12 si R ≥ 1200); 2.ª < 0,93; EP ≥ 0,30; sin recaptura ni captura gratis | Oficial + Código abierto |
| Complicada | (0,02 , 0,10] | Sacrificio, horquilla o amenaza de mate; rival con una sola respuesta (hueco ≥ 0,10); la mejor jugada no es la misma amenaza; sin retiradas ni recapturas | Oficial + Inferido |
| Mejor | ≤ 0,002 o 1.ª línea | Mate dado | Oficial |
| Excelente | (0,002 , 0,02] | | Oficial |
| Buena | (0,02 , 0,05] | | Oficial |
| Imprecisión | (0,05 , 0,10] | | Oficial |
| Error | (0,10 , 0,20] | o pérdida > 0,20 con EP después ≥ 0,50 | Oficial |
| Oportunidad perdida | ≥ 0,10 | Regalo previo ≥ 0,10 o EP antes ≥ 0,97; EP después ≥ 0,40 | Oficial (concepto) + datos propios |
| Error grave | > 0,20 | EP después < 0,50 (si no, Error) | Oficial + datos propios |

---

## 8. Mejoras de presentación priorizadas

Pensadas para principiantes y para una interfaz visual con aspecto de juego (menos texto, más celebración).

| # | Mejora | Por qué | Fuente | Impacto | Coste |
|---|---|---|---|---|---|
| 1 | **3–4 momentos clave** como pantalla principal, en lugar de anotar todas las jugadas (el resto queda en una vista detallada) | Así no se abruma al principiante. Mensaje: «ganas si fallas menos que tu rival». | Duolingo, chesscoach.dev, Chess.com «Siguiente» | Alto | Bajo (ya existen highlights) |
| 2 | **«Reintentar»** en Error grave, Error y Miss con pistas progresivas (pieza → casilla → jugada) y hasta 3 intentos | Aprendizaje activo. Es la función más útil de Lichess y Chess.com. | Chess.com Retry, Lichess «Aprende de tus errores», Aimchess | Alto | Medio |
| 3 | **Enviar los errores reintentados a FSRS** como puzles personales | Es lo que piden los usuarios de Lichess: repasar errores de todas las partidas | Lichess (foro), Aimchess | Alto | Bajo-medio (FSRS ya existe) |
| 4 | **Explicación por plantilla en cada etiqueta**, calculada con chess.js y el motor («Dejaste el caballo de f3 sin defensa: Axf3») | La queja principal es no saber *por qué*. Las plantillas evitan las alucinaciones de DecodeChess o un LLM. | Lichess (foro), Noctie, DecodeChess (errores), LLM | Alto | Medio |
| 5 | **Brillante escasa y bien celebrada**: animación, sonido e insignia en el perfil | Motiva, y si es escasa no pierde valor («confeti») | Chess.com (quejas), Chessigma (~1 de cada 20 partidas) | Alto | Bajo |
| 6 | **Iconos con forma + color + símbolo** (!!, !, !?, ★, ?!, ?, ??, ✕) en la lista de jugadas y en la casilla de destino del tablero | Legibilidad para daltónicos, reconocimiento rápido y estándar de facto | Chess.com, Lichess | Medio | Bajo |
| 7 | **«Complicada» morada** con la frase «tu rival debía encontrar X» y la respuesta del rival mostrada como mini-puzle | Clase nueva que despierta curiosidad; enseña a crear problemas al rival | Chess.com Tricky (foro) | Medio | Medio |
| 8 | **Transparencia del nivel**: «Brillante (para tu nivel ~800)» y un tooltip que explique que el baremo se adapta | Evita la sensación de incoherencia por el ajuste según rating | Duckfest y hilos de rating | Medio | Bajo |
| 9 | **Resumen tipo marcador**: precisión de cada jugador, recuento por clase con iconos y «nivel jugado» estimado como recompensa | Feedback inmediato y comparable; el «nivel jugado» motiva | Chess.com, ChessKid, Chessigma | Medio | Bajo (ya existe `estimatePerformance`) |
| 10 | **Gráfico de ventaja con marcadores** de momentos clave, que se puedan tocar | Muestra visualmente dónde cambió la partida | Chess.com, Lichess | Medio | Bajo |
| 11 | **Coach con personaje** (bocadillos cortos y, opcionalmente, voz TTS en español) | Tono cercano y menos texto denso | Chess.com coach, ChessKid, Dr. Wolf, Duolingo | Medio | Medio (la voz es opcional) |
| 12 | **Minijuego «¿Cuál es el error grave?»** con dos jugadas de tus partidas | Corto, visual y entrena la comprobación de seguridad | Aimchess Blunder Preventer | Medio | Bajo-medio |
| 13 | **Flecha de la mejor jugada y botón «Mostrar continuación»** (reproducción automática de 3–4 plies) | Ver la idea en movimiento sin leer notación | Chess.com Show / Autoplay | Medio | Bajo |
| 14 | **Resultados deterministas y cacheados** (profundidad fija, `REVIEW_VERSION`) | Las etiquetas que cambian generan desconfianza | Chess.com (web y móvil) | Medio | Bajo |
| 15 | **Áreas por fase** (apertura, táctica, final) con 1–3 estrellas | Diagnóstico sencillo y ligado a lecciones | Aimchess (6 áreas), Lichess (precisión por fase) | Medio | Bajo (ya hay `phaseOf`) |
| 16 | **Texto específico para Miss** («Tu rival te regaló X») y nunca un «undefined» | Miss es la clase más confusa | Foro de Chess.com | Bajo-medio | Bajo |
| 17 | **Tono amable**: nada de etiquetas burlonas; para Error grave, un mensaje alentador | El público es principiante y en parte infantil | Chessigma «Clown» (contraejemplo) | Bajo-medio | Bajo |
| 18 | **Modo simple** con 4 clases visibles (¡Genial! / Bien / Cuidado / Error grave) que se puede ampliar a las 12 | Reduce la carga cognitiva entre 400 y 800 | Duolingo, notas de otras apps | Medio | Bajo |

---

## 9. Contraste con las 13 partidas de referencia de Chess.com

Datos: `scripts/fixtures/chesscom-reviews.json`, con 13 partidas de rapid (jugadores de ~1450–1630 y un rival de 551) y 923 jugadas con la clase que les dio Chess.com. Cada posición se analizó con Stockfish 19 lite (el del proyecto) a profundidad 16 y MultiPV 3. EP se calculó con la curva de Lichess (k = 0,00368). Los scripts de un solo uso quedaron en `.cache/` (no versionado), no en el repo.

**Aviso**: el motor y la profundidad no son los de Chess.com, y su EP depende del rating. Los números indican tendencias, no reglas exactas. El banco de pruebas de la Fase 2 debe medir esto de forma reproducible.

### 9.1 Recuento de clases

| Clase (Chess.com) | n | | Clase | n |
|---|---|---|---|---|
| Mejor | 340 | | Error | 74 |
| Excelente | 230 | | Buena | 63 |
| Teoría | 87 | | Imprecisión | 41 |
| Forzado | 24 | | Miss | 23 |
| Error grave | 20 | | Genial | 19 |
| Brillante | 1 | | Complicado | 1 |

Un Brillante en 13 partidas y unos 1,5 Genial por partida. Esa es la escasez que hay que imitar.

### 9.2 Bandas de pérdida

Pérdida EP medida por clase (percentiles 10 / 50 / 90):

| Clase | p10 | p50 | p90 | Mejor jugada del motor |
|---|---|---|---|---|
| Mejor | 0,000 | 0,000 | 0,015 | 74 % |
| Excelente | 0,000 | 0,011 | 0,036 | 14 % |
| Buena | 0,000 | 0,024 | 0,065 | 6 % |
| Imprecisión | 0,022 | 0,058 | 0,118 | 0 % |
| Error | 0,017 | 0,116 | 0,361 | 3 % |
| Miss | 0,118 | 0,174 | 0,371 | 0 % |
| Error grave | 0,195 | 0,331 | 0,632 | 0 % |

- Las medianas caen dentro de las bandas oficiales (0,02 / 0,05 / 0,10 / 0,20). Con nuestras bandas, la clase base coincide exactamente en el 61 % de las jugadas y con margen de una clase en el 93 %.
- Variar la pendiente: k × 0,6 → 57 % exacto; × 1,0 → 61 %; × 1,25 → 63 %. Con jugadores de ~1500, Chess.com es **algo más estricto** que la curva de Lichess. Eso cuadra con `k(R)` creciente con el rating (§7.0). A 1500 conviene un factor de 1,0–1,25, y no menos de 1. Los factores por debajo de 1200 no se pueden calibrar con estos datos.
- La mayor discrepancia está entre Error y Error grave: 19 «Error» tienen pérdida > 0,20 con nuestro motor. Ver §9.5.

### 9.3 Forzado

- 24 de 24 «Forzado» tenían **una sola jugada legal**. De las 25 posiciones con una sola jugada legal, la única que no es Forzado salió como Teoría (8...Rxd8 en 189945701526).
- Hay Forzadas con la partida ganada (+7,5), igualada (0,00) y con mate en contra. Confirma la definición de §7.13 y que Teoría va antes (§7.1). **La regla actual de Jaque («Inevitable» = mate en contra) no coincide con ninguno de estos casos por su definición.**

### 9.4 Brillante: 12.Axb5 (189062577488, blancas ~1538)

- Posición: el rival acaba de jugar 11...b5?? (Error grave). Mejor jugada 12.Axb5, +3,77. La segunda (Ab3) da +1,18: hueco de 0,19 EP. EP antes 0,80 (Chess.com mostraba +4,61).
- El alfil captura un peón y queda **atacado solo por la dama** de d7 (captura legal: ...Dxb5) y sin defensa. SEE estático: el rival gana 3 − 1. **Es un sacrificio por el criterio de §7.2.**
- Si ...Dxb5, 13.Cxc7+ hace horquilla de rey y dama. El motor da −8,3 para negras tras ...Dxb5. Por eso la exclusión por «contraamenaza» tiene que ser solo estática.
- Lecciones:
  1. Un Brillante puede ser **una captura** (alfil por peón), siempre que lo que se deja colgando valga más que lo capturado.
  2. Con EP 0,80 antes y la segunda línea en 0,61 **no** se considera «ya ganado». El umbral de 0,93 en la segunda línea es compatible con estos datos.
  3. Igual que Genial, castiga un error del rival.
- **El método de Chesskit (material a lo largo de la PV) falla aquí**: el material de las blancas no baja en la línea principal (las negras no capturan), así que no detectaría el sacrificio. También genera ruido: unas 90 jugadas con pérdida < 0,02 «pierden» ≥ 2 de material en los 6 plies de su línea (enroques, retiradas, jugadas de rey en finales perdidos…). Esto confirma que el sacrificio debe detectarse con **SEE legal estático sobre la posición tras la jugada**, no con la PV.

### 9.5 Error frente a Error grave

- 44 jugadas con pérdida > 0,20 recibieron Error (19), Error grave (17) o Miss (8).
- Las 7 «Error» en las que el jugador seguía con EP ≥ 0,50 después de la jugada (por ejemplo, pasar de +4 a +0,5) no tienen ningún Error grave equivalente. Los Errores graves dejan casi siempre EP < 0,30.
- La regla del anuncio (perder material o permitir mate) no separa las dos clases con nuestro análisis. → §7.12: «Error grave exige quedar peor (EP < 0,50)». Los demás casos se resuelven con la diferencia de motor; se vuelve a medir en la Fase 2.

### 9.6 Genial (19)

- 18 de 19 son la mejor jugada del motor (la otra, 13.Cd5, empata con la mejor a 0,005).
- **Solo 11 de 19 tienen hueco ≥ 0,10 con la segunda línea.** Cinco tienen hueco < 0,06 con nuestro motor; Chess.com usa otro motor y su EP depende del rating.
- 15 de 19 llegan justo después de un Error, Error grave o Miss del rival.
- Si se aplica «mejor + hueco ≥ 0,10 + sin recaptura», salen 10 Genial y 24 Mejor. Añadir «tras un error del rival» deja 9 Genial y 14 Mejor. **Con el criterio de hueco, Genial es la clase menos reproducible**: se espera un ~50 % de cobertura y un ~40 % de precisión. Es aceptable para empezar, porque una «Genial» de más o de menos molesta poco. Se recalibra en la Fase 5.
- Recapturas: 0 Genial son recaptura simple en la misma casilla, salvo 14...Cxf6 con 4 jugadas legales y hueco 0,79. Las recapturas «obligadas» con hueco enorme (15...Cxd7 tras cambio de damas, 20...Txd8…) salieron como Mejor. → La exclusión de recaptura de §7.3 está respaldada.
- Capturas de peón que ganan (27...Dxa2, 23...Cxg5, 28...Cxe3, 14.Cxc7+) sí salen como Genial. La exclusión de «captura gratis» debe limitarse a **piezas** (≥ 3) que el rival dejó colgando, no a peones.

### 9.7 Complicado: 18...Cd4 (190125331682, negras ~1547)

- Mejor jugada: 18...Ce5 (+0,36 para negras). 18...Cd4 da −0,04: pérdida 0,064, **banda de Imprecisión**. Encaja con «Buena o Imprecisión, nunca la mejor».
- El caballo va a una casilla atacada por el Ab2, pero defendida dos veces (Ab6 y Dc5): no es sacrificio. **La amenaza es ...Cxe2**, caballo por torre (SEE +2), y también ...Ce2+.
- El rival tiene **una única respuesta buena**: 19.Te7 (+0,34 para blancas) frente a 19.Te1 (−0,77), un hueco de 0,10 EP. La mejor jugada (Ce5) no crea esa amenaza sobre la torre.
- Valida las condiciones de §7.4 (amenaza táctica + rival con una sola respuesta + la mejor no es la misma amenaza). El umbral de ganancia se ha bajado a ≥ 2 para no perder este caso.

### 9.8 Miss (23)

- Casi todas desde posiciones claramente mejores (EP antes ≥ 0,6 en 21 de 23), devolviendo la ventaja tras un regalo del rival o desaprovechando un mate. Por ejemplo, 24...De7 con mate en 1 disponible, o 28.Dc5+ con Df7#.
- La regla de §7.11 acierta el 88 % de sus marcas y encuentra el 64 % de los Miss. Los que se escapan son sobre todo errores en finales donde nuestro motor y el de Chess.com discrepan (−0,6 frente a −6,6).

### 9.9 Qué hay que llevar a la Fase 2

- Estas 923 jugadas son el banco de regresión: comparar la clase de Jaque con la de Chess.com por clase (matriz de confusión) y medir la coincidencia exacta y con margen de una clase.
- Casos «oro» a añadir a mano: un sacrificio falso con un atacante clavado (no hay ninguno en los datos), un sacrificio de calidad, una coronación, y un mate en contra con varias jugadas legales (debe ser una clase normal, no «Forzada»).

---

## 10. Lagunas y riesgos

- No es pública la curva EP(cp, rating) de Chess.com, y los factores k(R) propuestos son hipótesis. Hay que calibrarlos con las 13 partidas y, si se puede, con el JSON del benchmark de Chessigma (100 brillantes etiquetados).
- La regla «Error grave = material o mate» solo se ha visto en un fragmento de búsqueda del anuncio.
- No está confirmado que la etiqueta en español sea «Complicado», ni la fecha exacta de Tricky.
- No hay umbrales oficiales para Genial, Miss ni Complicada.
- Los colores oficiales de Chess.com no están documentados.
- No se revisaron Reddit ni las reseñas de tiendas de apps.
- Licencias: WintrChess y En Croissant son GPL-3.0, Chesskit y lila AGPL-3.0, y freechess CC BY-NC-SA. **Hay que reimplementar las ideas y no copiar código.** La curva de Lichess es una fórmula matemática con constantes publicadas, así que usarla es razonable.

---

## Fuentes

**Chess.com (oficial)**
- Cómo se clasifican las jugadas: https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc
- Qué es Game Review: https://support.chess.com/en/articles/8584089-what-is-game-review
- Rediseño de Game Review: https://support.chess.com/en/articles/9363826-game-review-redesign
- Precisión (CAPS2): https://support.chess.com/en/articles/8708970-how-is-accuracy-in-analysis
- Anuncio del nuevo sistema de clasificación (requiere iniciar sesión): https://www.chess.com/announcements/view/new-classification-system-in-game-review
- Actualización de octubre de 2026: https://www.chess.com/article/view/chesscom-update-october-2026
- Guía de funciones: https://www.chess.com/article/view/chesscom-features
- Término Game Review: https://www.chess.com/terms/game-review

**Chess.com (comunidad)**
- Tricky: https://www.chess.com/forum/view/general/chess-com-new-move-classification-tricky
- Tricky (otro hilo): https://www.chess.com/forum/view/general/chess-com-has-released-a-new-move-review-feature-it-is-called-tricky
- chessdock sobre Tricky: https://chessdock.com/learn/terms/tricky-move
- Brillantes poco brillantes: https://www.chess.com/forum/view/site-feedback/brilliant-moves-arent-all-that-brilliant?page=7
- Brillantes según el rating: https://www.chess.com/forum/view/site-feedback/brilliant-moves-depend-on-rating
- ¿Escalan los brillantes con el Elo?: https://www.chess.com/forum/view/general/are-brilliant-moves-scaled-to-elo-rating
- Brillante mal concedido: https://www.chess.com/forum/view/help-support/wrongly-given-brilliant-in-game-review
- ¿Cómo no es brillante?: https://www.chess.com/forum/view/game-analysis/how-is-this-not-a-brilliant-move-1
- Brillante no reconocido: https://www.chess.com/forum/view/community/chess-com-has-to-fix-this-major-issue
- Brillante que aparece como Miss: https://www.chess.com/forum/view/game-analysis/brilliant-move-is-a-mistake?lc=1
- ¿Por qué es Great?: https://www.chess.com/forum/view/game-analysis/why-is-this-a-great-move-3
- Great demasiado barato: https://www.chess.com/forum/view/site-feedback/analysis-gives-out-great-moves-a-little-cheaply
- Miss 101: https://www.chess.com/forum/view/game-analysis/miss-101
- ¿Nueva clase Miss?: https://www.chess.com/forum/view/game-analysis/new-miss-move
- Una Miss y 73 % de precisión: https://www.chess.com/forum/view/game-analysis/game-review-1-miss-means-73-accuracy
- Opinión sobre el análisis limitado: https://www.chess.com/forum/view/general/my-take-on-limited-analysis
- Precisión de Chess.com frente a Lichess: https://www.chess.com/forum/view/general/chess-com-vs-lichess-accuracy-score
- Duckfest DD18 (desglose de brillantes): https://www.chess.com/blog/Duckfest/dd18-breaking-down-brilliant-moves
- Alramech (nuevo algoritmo de brillantes): https://www.chess.com/blog/Alramech/the-new-brilliant-move-algorithm-in-action
- Herramientas gratis de análisis en 2026: https://www.chess.com/blog/Alexander-PC/stop-paying-for-chess-analysis-the-4-best-free-tools-in-2026
- Estado de la IA para interpretar jugadas: https://www.chess.com/blog/sbernst8/state-of-chess-ai-for-move-interpretation
- Reseña de Aimchess: https://www.chess.com/blog/SheldonOfOsaka/aimchess-a-review
- Noctie sin explicaciones: https://www.chess.com/forum/view/chess-equipment/noctie-ai-how-do-you-learn-without-move-explanations

**Código abierto** (leído en GitHub el 20-12-2026; solo ideas)
- WintrChess: https://github.com/WintrCat/wintrchess (reporter en `shared/src/lib/reporter/`: classify.ts, expectedPoints.ts, classification/pointLoss.ts, critical.ts, brilliant.ts, utils/pieceSafety.ts, attackers.ts, defenders.ts, dangerLevels.ts, pieceTrapped.ts, criticalMove.ts). Issue #5: https://github.com/WintrCat/wintrchess/issues/5
- freechess: https://github.com/WintrCat/freechess (src/lib/classification.ts, analysis.ts, board.ts). Issues #13 y #62.
- Chesskit: https://github.com/GuillaumeSD/Chesskit (src/lib/engine/helpers/moveClassification.ts, winPercentage.ts, accuracy.ts, src/lib/chess.ts). Issue #46.
- Lichess Advice: https://github.com/lichess-org/lila/blob/HEAD/modules/tree/src/main/Advice.scala
- Lichess AccuracyPercent: https://github.com/lichess-org/lila/blob/HEAD/modules/analyse/src/main/AccuracyPercent.scala
- Lichess winningChances: https://github.com/lichess-org/lila/blob/HEAD/ui/lib/src/ceval/winningChances.ts
- scalachess eval: https://github.com/lichess-org/scalachess/blob/HEAD/core/src/main/scala/eval.scala
- En Croissant: https://github.com/franciscoBSalgueiro/en-croissant (src/utils/score.ts, src-tauri/src/chess.rs)

**Otras apps**
- Página de precisión de Lichess: https://www.lichess.org/page/accuracy
- Blog «Learn from your mistakes»: https://lichess.org/blog/WFvLpiQAACMA8e9D/learn-from-your-mistakes
- Foro de Lichess, qué es una imprecisión: https://lichess.org/forum/general-chess-discussion/what-constitutes-an-inaccuracy
- Foro de Lichess, aprender de los errores: https://lichess.org/forum/general-chess-discussion/game-analysis--learn-from-your-mistakes
- Foro de Lichess, errores de todas las partidas: https://lichess.org/forum/lichess-feedback/create-learn-from-your-mistakes-across-all-games
- Chessigma, cómo funciona el análisis: https://www.chessigma.com/blog/how-chessigma-analysis-works
- Chessigma, jugadas brillantes: https://www.chessigma.com/blog/brilliant-move-chess
- Benchmark de brillantes de Chessigma: https://www.chessigma.com/benchmarks/brilliant
- Duolingo, Engineering Game Review: https://blog.duolingo.com/engineering-game-review/
- ChessKid, nuevas funciones: https://www.chesskid.com/learn/articles/explore-new-chesskid-features
- Aimchess: https://aimchess.com
- DecodeChess: https://decodechess.com
- Ayuda de Fritz 18: https://help.chessbase.com/Fritz/18/Eng/000029.htm
- Reseña de Fritz 20: https://en.chessbase.com/post/review-fritz-20-a-revolutionary-leap-forward-in-chess-software
- ChessBase, Position tutor: https://en.chessbase.com/post/position-tutor
- Lichess blog nightfox, AI Chess Coach: https://lichess.org/@/nightfox/blog/ai-chess-coach/4uMrWhR9
- LLM-ChessCoach: https://github.com/ai-chess-training/LLM-ChessCoach
- Dr. Wolf en App Store: https://apps.apple.com/us/app/id1353041020
- Zaidi y Guerzhoy, «Predicting User Perception of Move Brilliance in Chess» (2024): https://arxiv.org/abs/2406.11895

**Código de Jaque revisado**: `src/lib/review.ts` (winProb, classByLoss, hangingValue, isSacrifice, buildReview).
