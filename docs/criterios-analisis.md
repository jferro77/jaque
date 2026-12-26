# Criterios del análisis: por qué una jugada es de una clase y no de la de al lado

Escrito el 2026-12-24 (Fase 1 de `plan-analisis-2.md`). Las 135 discrepancias graves, una a una, están en
[criterios-analisis-anexo.md](criterios-analisis-anexo.md). Aquí se decide **qué** debe salir; los cambios de código y de
umbrales son de las fases 3 a 6.

**De dónde sale cada criterio**
- **[O] Oficial**: lo dice la ayuda de Chess.com.
- **[D] Observado en datos**: sale de nuestro banco (49 partidas, 3.655 jugadas con la clase de Chess.com).
- **[N] Decisión nuestra**: no hay dato oficial ni suficiente evidencia. Se puede cambiar si aparecen más datos.

**Cómo leer los números.** La *pérdida* son los puntos esperados que cuesta la jugada (1 = victoria segura, 0,5 =
igualdad, 0 = derrota), con la curva actual de Jaque (pendiente ×1,5). Las evaluaciones están en peones y desde el bando
que mueve. Todo está medido con las mismas partidas con que se ajustaron los umbrales: son pistas fuertes, no pruebas.
La Fase 2 separa partidas de ajuste y de examen, y ahí se confirma o se descarta.

## 1. Lo más importante

1. **El problema de las posiciones decididas está casi todo en el bando que va perdiendo.** La pista del plan se confirma,
   pero hay que afinarla: de los 75 fallos que Jaque no ve, en 55 el jugador ya perdía por 4 peones o más, y solo en 3
   iba ganando (dejó escapar un mate corto). Los otros 17 son posiciones sin decidir.
2. **Hay una regla clara: si permites mate en 3 o menos, es Error aunque ya fueras perdido.** Chess.com lo marca en 15 de 17
   casos en los que ya se perdía por más de 3. Aplicarla en Jaque bajaría las graves de 135 a 124 y subiría los aciertos
   de 2.281 a 2.293 (simulado).
3. **Con ventaja clara, propia o del rival, somos demasiado duros.** Pasar de +5 a +3 suele ser Buena en Chess.com y Error
   en Jaque; de −3 a −5, también. De los 60 fallos que ponemos de más, 42 son por la curva: 21 yendo ganando, 18 yendo
   perdiendo y 3 en la frontera entre dos clases.
4. **Una sola curva no arregla las dos cosas.** Con más pendiente se corrige lo de ir ganando, pero se ven todavía menos los
   fallos del que pierde. Hace falta curva **y** regla aparte.
5. **Error grave exige perder material o permitir mate**, además de quedar peor. La investigación anterior lo descartó con 13
   partidas; con 49 sí se ve (ficha 12).
6. **Casi la mitad de los desacuerdos es ruido del motor**: diferencias tan pequeñas que otra búsqueda cambiaría la clase.

## 2. Causa de los 1.374 desacuerdos

| Causa | Jugadas | % | Qué significa | Fase |
|---|---|---|---|---|
| Motor | 624 | 45 % | La clase de Chess.com cabe en el ruido de nuestra evaluación, o el motor completo le da la razón | 3 |
| Regla | 291 | 21 % | Depende de una condición aparte (Gran jugada, Oportunidad perdida, mate, material…) | 5 y 6 |
| Curva | 243 | 18 % | La evaluación es parecida, pero la convertimos mal en puntos esperados | 4 |
| Etiqueta dudosa | 156 | 11 % | Ni el ruido ni otra curva explican la clase de Chess.com | — |
| Falta de datos | 60 | 4 % | Apertura que no está en nuestro libro (53) o Complicado, con solo 2 ejemplos (7) | 2 y 6 |

**Cómo se han repartido.** Las 135 graves se han vuelto a analizar con el Stockfish completo (profundidad 22 o 5 s por
búsqueda) y se han mirado una a una. Las otras 1.239 las reparte un script, en este orden: libro y Complicado, reglas,
ruido, curva y, si nada encaja, etiqueta dudosa. El ruido admitido es 0,010 puntos, la diferencia mediana entre dos
búsquedas de nuestro motor sobre la misma jugada (954 jugadas). **El reparto depende de ese margen**: antes de corregir
las graves, «motor» va de 474 a 714 jugadas según se admita 0,005 o 0,018.

Las 135 graves:

| Causa | Jaque no ve el fallo (75) | Jaque pone un fallo de más (60) |
|---|---|---|
| Regla | 27 | 2 |
| Curva | 20 | 42 |
| Motor | 15 | 15 |
| Etiqueta dudosa | 13 | 1 |

De las 13 dudosas de la primera columna, en 12 el jugador ya perdía y la jugada casi no cambia nada; varias son incluso
la mejor según nuestro motor. No hay que perseguirlas.

## 3. Orden en que se decide

1. **Teoría** → 2. **Forzada** → 3. **jaque mate dado** (Mejor) → 4. clase por pérdida → 5. reglas de mate y de ir perdido →
6. Error grave o Error → 7. **Oportunidad perdida** → 8. **Brillante**, y si no **Gran jugada** → 9. **Complicado**.

Es el orden que aplica la app desde la Fase 5. En el paso 5 solo entra el mate: las demás reglas de ir perdido o ganando se
probaron y se descartaron (ver el plan).

## 4. Conflictos resueltos

### Mate
| Caso | Decisión | Base |
|---|---|---|
| Das mate, o mantienes el más corto | Mejor | [D] 59 de 61 |
| Alargas el mate entre 1 y 6 jugadas | Excelente | [D] 19 de 22 |
| Tenías mate en 1 o 2 y lo pierdes | Oportunidad perdida, aunque sigas ganando | [D] 4 de 4, todos mate en 1 |
| Tenías mate en 3 o 4 y lo pierdes | Buena si te quedas en +10 o más; si no, Oportunidad perdida | [N] solo 4 casos |
| Tenías mate en 5 o más y sigues en +5 aprox. | Buena, nunca un fallo | [D] 15 de 15, Buena o mejor |
| Ya recibías mate y lo acortas en 1 o 2 | Excelente | [D] 10 de 15 |
| Ya recibías mate y lo acortas en 3 o más | Imprecisión | [N] 3 casos, cada uno distinto |
| Alargas el mate más de 6 jugadas | Buena, nunca un fallo (Fase 5) | [D] 2 de 2 en el ajuste |
| Permites mate en 3 o menos y no lo había | Error si ya perdías por más de 3; si no, Error grave | [D] 15 de 17 y 2 de 2 |
| Permites un mate más largo yendo a −10 o peor | Buena o Excelente, no es un fallo | [D] 22 de 23 |

### Ir perdido
- Nunca es Error grave ni Oportunidad perdida si ya perdías por 4 o más: de 62 fallos así, los 62 son Error. [D]
- Permitir mate en 3 o menos es Error. [D]
- **Dejar una pieza en prise** yendo perdido es una pista, no una regla: con una caída de 1 peón o más sale Error en 18
  casos y Excelente en 12. Medida otra vez en la Fase 5: en el ajuste suma aciertos, pero también graves. Descartada. [N]
- Lo demás se juzga con la curva. Quedan unos 20 casos en los que Chess.com marca Error y no hemos encontrado qué los
  distingue de los que da por Excelente.

### Recapturas
- Comer en la casilla donde te acaban de comer es **Mejor**, nunca Gran jugada, aunque sea la única que aguanta: de 115 con
  mucha diferencia sobre la segunda, 114 son Mejor y ninguna Gran jugada. [D]
- Sí puede ser Brillante si entrega una pieza (2 de los 9). [D]
- Si no es la mejor, se juzga como cualquier otra. [D]

### Varias jugadas igual de buenas
- Si la pérdida es de 0,002 o menos, es **Mejor**, aunque el motor ponga otra primera. En la segunda línea, Chess.com dice
  Mejor en 74 de 134 y Excelente en 48: no se puede acertar siempre, y es más justo no restar por un empate. [N]
- Entre 0,002 y 0,005 va a medias (35 de 72 son Mejor). La Fase 4 puede probar a subir el margen; el ruido mediano es 0,010.
- Si hay dos igual de buenas, ninguna es Gran jugada. [O] + [D]

### Rating
- Chess.com usa el rating: la misma ventaja vale distinto según el nivel, y es más generoso con los nuevos en Brillante y Gran
  jugada. No publica cifras. [O]
- En nuestros datos no hay una tendencia que se pueda copiar: en igualdad, la mejor pendiente está entre ×1,5 y ×2 en
  todos los niveles. **Se mantiene una curva única** hasta tener más partidas de 400 a 1400. [D]

## 5. Fichas

Bandas de pérdida: las **oficiales** son 0,02 / 0,05 / 0,10 / 0,20. Las de Jaque hoy son 0,03 / 0,05 / 0,09 / 0,25, ajustadas a
nuestro motor. Cambiar solo las bandas a las oficiales baja las graves de 135 a 112, pero también los aciertos, de 2.283 a
2.228: por eso primero va la curva y luego las bandas (Fase 4).

La columna «Jaque» de los ejemplos es de cuando se escribieron (Fase 1); lo que sale ahora lo comprueba `review.gold.test.ts`.

### 1. Brillante (!!)
> **Cambio del 2026-12-25** (manda sobre lo de abajo). El usuario echaba en falta brillantes. Hoy Chess.com define Brillante como un buen
> sacrificio de pieza, más generoso con los niveles bajos; «difícil de encontrar» era su método antiguo. En Jaque ahora: pérdida de
> hasta 0,05; ya no se descarta porque tomar la pieza permita mate en 1; y «ya ganado» es que la segunda dé +8 (jugador por debajo de 2000
> y la mejor jugada), +7 (entrega la pieza que mueve) o +6 (el resto).
>
> **Pieza regalada (2026-12-26).** El usuario sospechaba que, yendo ganando, dejarse una pieza también salía Brillante, y era cierto: con
> mucha ventaja la curva se aplana y perder una pieza entera costaba menos de 0,05. Ahora se mira también en peones (`isGiveaway`): si la
> entrega cuesta **medio peón o más** frente a la mejor, solo es Brillante si se ve que tomarla le sale mal al rival (permite mate en 1, o
> le deja al menos un peón peor que su mejor respuesta). Si no cuesta nada, sigue valiendo: la entrega se compensa. De los sacrificios de
> Chess.com que acertamos, solo dos cuestan medio peón o más (Qf5 y, según la profundidad, Nxc6), y en los dos tomar permite mate en 1. [D]
> El límite exacto es [N].
> Efecto: ordenador 9 → 8 Brillantes (8 aciertos, igual), móvil 9 → 8 (7, igual), gama baja 10 → 10 (7, igual). En 1.334
> entregas de prueba en posiciones ganadas, 55 → 16. Coste conocido: una trampa que pierde medio peón o más y cuya refutación no está
> entre las respuestas analizadas se queda en Excelente o Buena.
**Definición.** Encuentras un buen sacrificio de pieza. [O]

**Condiciones**
- Es la mejor jugada o casi la mejor, y no quedas en mala posición. [O]
- El rival puede comerse de verdad una pieza (no un peón) y ganar material a corto plazo, contando solo capturas legales. [D]
- Vale mover la pieza a un sitio atacado o dejar una amenazada a propósito. [D]

**Exclusiones**
- Ya ganabas del todo sin ella. [O] La segunda jugada da +6 o más (desde la Fase 6; antes, +7). En el banco, 8 de los 9
  Brillantes tienen la segunda en +5,5 o menos, y los 2 falsos de Jaque, en +6,1 y +6,7. [D], con muy pocos casos.
- Un cambio igualado, una coronación, salir de un jaque o mover una pieza que ya estaba perdida. [N]

**Fronteras**
- *Con Gran jugada*: sin pieza entregada no hay Brillante, por difícil o única que sea.
- *Con Mejor*: lo mismo; ser la primera del motor no basta.
- *Con Excelente*: sacrificar cuando ya ganabas igual de fácil de otra forma se queda en Excelente.
- *Con Complicado*: si el sacrificio pierde algo de ventaja, es Complicado.

Ante la duda, no se da. [N]

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 12.Axb5 | Brillante | Brillante | +3,31 → +3,31 | Entrega el alfil por un peón; si la dama lo toma, Cxc7+ ataca rey y dama. La segunda jugada solo daba +1 | `r1b1k1nr/p1pq1p1p/6p1/1p1Np3/2B1P3/8/PPP2PPP/R2QK2R w KQkq - 0 12` (189062577488) |
| Límite | 26…Thd8 | Brillante | Oportunidad perdida | +3,87 → +2,67 | Deja la torre de d8 a tiro del caballo, pero no es la primera del motor y cede ventaja | `2r4r/p4Np1/1k1b1n1p/1B6/Pq1p1B2/5Q1P/1PP2PP1/6K1 b - - 2 26` (190175609698) |
| Contraejemplo | 33…Dc6 | Excelente | Brillante | +6,78 → +6,54 | Deja el caballo de b2, pero ya ganaba: la segunda jugada daba +6,7 | `5r1k/3P2p1/1p3p1p/p7/3P1P2/P5Pb/1n3Q1P/2q1R1K1 b - - 3 33` (190293249550) |

Revisión de los 6 desacuerdos de Brillante:

| Jugada | Chess.com / Jaque | Qué pasa | Causa |
|---|---|---|---|
| 21.Df5 (189990989660) | Brillante / Buena | Deja el caballo de g3 a merced del alfil. Con el motor completo pasa de +6,3 a +5,1: no es «casi la mejor» | Regla: admiten más pérdida cuando vas ganando |
| 18…Axg5 (189997196608) | Brillante / Error | Entrega el alfil. Con prof. 16 cae de +8,6 a +4,2; con el completo, de +8,8 a +6,0 | Motor |
| 20.Cxc6 (190201421718) | Brillante / Excelente | Entrega el caballo; de +8,2 a +7,0 con el completo | Regla: admiten más pérdida cuando vas ganando |
| 26…Thd8 (190175609698) | Brillante / Oport. perdida | Deja la torre a tiro del caballo de f7; de +5,5 a +3,4 | Curva |
| 33…Dc6 (190293249550) | Excelente / Brillante | Deja el caballo de b2, pero ya ganaba: la segunda da +6,7 | Regla: ya ganado |
| 48…hxg5 (190175609698) | Excelente / Brillante | Deja el caballo de g4, pero ya ganaba: la segunda da +6,1 | Regla: ya ganado |

Los cuatro que faltan son del bando que va ganando y con una pérdida que nuestra curva exagera. Al suavizarla (Fase 4)
deberían acercarse solos; conviene volver a mirarlos después, no antes.

### 2. Gran jugada (!)
**Definición.** Es crítica para el resultado: salva una posición perdida, gana una igualada o es la única buena. [O]

**Condiciones**
- Es la primera del motor (102 de 109). [D]
- La segunda es claramente peor: hoy, 0,09 o más (0,08 por debajo de 1200). Con una diferencia menor de 0,03 casi nunca lo es
  (5 de 479). [D]
- No quedas peor: 0,40 puntos esperados o más (unos −0,7). Por debajo de 0,45 suele ser Mejor (23 de 29 en el ajuste). [D]

**Exclusiones**
- Recapturas. [D]
- Comer lo que el rival dejó colgado, pieza o peón: es lo obvio. En el ajuste, comiendo pieza es Mejor en 16 de 20 casos y comiendo
  peón, en 12 de 15; sin comer nada es Gran jugada en 49 de 73. [D]
- Ya ganabas de todos modos (segunda jugada en +7 o más). [N]

**Fronteras**
- *Con Mejor*: si la segunda opción también servía, o la jugada era obvia, es Mejor.
- *Con Brillante*: si además entrega una pieza, sube a Brillante.
- *Con Excelente*: si no es la primera, no puede ser Gran jugada.

**Límite conocido.** Es la clase menos reproducible: 28 de 102 tienen una diferencia menor que nuestro umbral. Que el rival
acabe de fallar ayuda (57 de 102), pero bajar el umbral en ese caso empeoró el total en las tres pruebas hechas
(2.260–2.270 aciertos frente a 2.281). Medido otra vez en la Fase 6: tampoco ayuda.

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 8…Cc6 | Gran jugada | Gran jugada | +0,25 → +0,25 | La única: con cualquier otra pasaba a perder por casi 6 | `rnb1k2r/pp1qbppp/4p2n/1Bp1P3/5P2/2N2N2/PP1P2PP/R1BQK2R b KQkq - 3 8` (189997196608) |
| Límite | 4.c3 | Gran jugada | Gran jugada | +5,52 → +5,52 | Castiga el fallo del rival; la segunda aún daba +2,9, así que el hueco es justo (0,12) | `r1bqkbnr/pppp1ppp/8/3Pp3/3nP3/8/PPP2PPP/RNBQKBNR w KQkq - 1 4` (189601154800) |
| Contraejemplo | 19…Dxd4 | Mejor | Mejor | +0,90 → +0,90 | También era la única, pero es una recaptura: es Mejor | `r1r4k/ppp2Bpp/1b1p4/2q5/3B4/6Q1/P3RPPP/5RK1 b - - 0 19` (190125331682) |

### 3. Mejor (★)
**Definición.** No pierde nada: es la elección del motor. [O]

**Condiciones.** Primera del motor, pérdida de 0,002 o menos [N], o jaque mate. [N]

**Exclusiones.** Ninguna propia; antes se miran Teoría, Forzada, Brillante y Gran jugada.

**Fronteras**
- *Con Gran jugada*: es Mejor si había otra buena, si es una recaptura o si era comer una pieza gratis.
- *Con Excelente*: es Excelente en cuanto se pierde algo medible. Es la frontera con más ruido: 437 desacuerdos, 385 de
  ellos explicables por el motor.

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 14…Dxg3+ | Mejor | Mejor | 0,00 → 0,00 | Primera del motor. No es Gran jugada porque come una dama sin defensa | `r3k2r/ppp2p2/3p1Q1p/4p1p1/2BbP3/2NP2Bq/PPP2P2/R4RK1 b kq - 0 14` (189276983694) |
| Límite | 5.Cf3 | Mejor | Mejor | −0,10 → −0,11 | Segunda del motor, a una centésima de peón de la primera: empate | `rnbqkbnr/ppp2ppp/3p4/8/2B1P3/2p5/PP3PPP/RNBQK1NR w KQkq - 0 5` (190191335452) |
| Contraejemplo | 6.e3 | Excelente | Excelente | +0,73 → +0,60 | También es la segunda, pero cede algo más de una décima: Excelente | `r2qkb1r/ppp1pppp/2n2n2/5b2/2pP1B2/2N2N2/PP2PPPP/R2QKB1R w KQkq - 6 6` (189843023856) |

### 4. Excelente
**Definición.** Casi tan buena como la mejor: pérdida de hasta 0,02. [O] En Jaque, hasta 0,03 por el ruido del motor. [D]

**Condiciones.** Desde la igualdad, ceder unas 2 décimas de peón o menos. Con la partida decidida, bastante más. También,
alargar un mate propio hasta 6 jugadas. [D]

**Exclusiones.** Permitir mate en 3 o menos, aunque ya se perdiera: es Error. [D]

**Fronteras**
- *Con Mejor*: hay una pérdida pequeña, pero medible.
- *Con Buena*: la pérdida ya se nota (más de 0,02 oficial, 0,03 en Jaque).

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 7…Ae6 | Excelente | Excelente | −0,72 → −0,88 | Cede menos de dos décimas | `r1bqkb1r/ppp2ppp/3p1n2/8/2BQP3/2N5/PPP2PPP/R1B1K2R b KQkq - 1 7` (189351711598) |
| Límite | 7.Ag5 | Excelente | Excelente | +0,23 → +0,04 | Pérdida de 0,026: dentro del margen de Jaque, fuera del oficial | `r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/P1NP1N2/1PP2PPP/R1BQK2R w KQ - 1 7` (189446719942) |
| Contraejemplo | 5…Ae6 | Buena | Buena | +0,08 → −0,20 | Cede casi tres décimas: ya es Buena | `rnbqkbnr/ppp2ppp/3p4/8/2B1P3/2p2N2/PP3PPP/RNBQK2R b KQkq - 1 5` (190191335452) |

### 5. Buena
**Definición.** Razonable, pero había algo claramente mejor: pérdida de 0,02 a 0,05. [O] En Jaque, de 0,03 a 0,05. [D]

**Condiciones.** Desde la igualdad, ceder unas 3 o 4 décimas. Con ventaja de 4 a 6 peones, bajar 1 o 2 sin dejar de ganar
también suele serlo. [D]

**Exclusiones.** Si crea una amenaza difícil, puede ser Complicado. [O]

**Fronteras**
- *Con Excelente*: la diferencia ya supera el ruido.
- *Con Imprecisión*: es Buena si la valoración de la partida no cambia; es Imprecisión si se escapa parte de la ventaja.
- *Con Error, yendo ganando*: es la mayor fuente de errores de más de Jaque. +5 → +3 debe tender a Buena; +5 → +1, a Error u
  Oportunidad perdida.

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 15.Tfe1 | Buena | Buena | +0,09 → −0,19 | Cede casi tres décimas y la partida sigue igualada | `r3r1k1/2p2ppp/p2qbn2/3pN3/3b1B2/2NP3P/PPP1QPP1/R4RK1 w - - 10 15` (190049988958) |
| Límite | 34…Txc1 | Buena | Error | +6,07 → +3,31 | Baja de +6 a +3 y sigue ganando. Jaque dice Error: aquí falla la curva | `2r5/4kn1p/5p2/4pP2/1p5N/1P1R2P1/2pK3P/1rR5 b - - 7 34` (189945701526) |
| Contraejemplo | 4.Ac4 | Imprecisión | Imprecisión | +0,41 → −0,01 | Pierde toda la ventaja de salida: Imprecisión | `rnbqkbnr/ppp2ppp/3p4/8/3pP3/2P5/PP3PPP/RNBQKBNR w KQkq - 0 4` (190191335452) |

### 6. Complicado (!?)
**Definición.** Una Buena o Imprecisión que pone al rival en apuros: un sacrificio o una amenaza táctica que la mayoría de
tu nivel no jugaría. [O]

**Condiciones**
- Pérdida de Buena o Imprecisión. [O]
- El rival solo tiene una respuesta buena: la segunda le cuesta 0,10 o más. [N]
- Crea una amenaza real: horquilla, mate, ataque a una pieza mayor o sacrificio. [O]

**Exclusiones.** Retiradas, recapturas simples y casos en los que la mejor jugada crea el mismo tipo de amenaza. [O] Tampoco si
la respuesta buena es obvia, como comer la pieza que acabas de mover o retirar hacia atrás la que atacas. [N]

**Fronteras**
- *Con Buena e Imprecisión*: pierde lo mismo; la diferencia es que el rival puede equivocarse con facilidad.
- *Con Brillante*: Brillante es buena de verdad; Complicado es objetivamente inferior.
- *Con Mejor*: nunca es la mejor jugada. [O]

**Límite conocido.** Solo hay 2 ejemplos en el banco. Jaque pone 7 y acierta 1. No se pueden fijar umbrales: hasta tener más
datos, en la duda se queda en Buena o Imprecisión. [N]

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 18…Cd4 | Complicado | Complicado | +0,23 → 0,00 | Amenaza la torre de e2 y el rival solo tiene una buena respuesta, Te7 | `r1r4k/ppp2Bpp/1bnp4/2q5/8/6Q1/PB2RPPP/5RK1 b - - 4 18` (190125331682) |
| Límite | 11…c6 | Complicado | Excelente | +0,89 → +0,84 | Pierde muy poco y no vemos la amenaza: Jaque la da por Excelente | `r1bq1rk1/bpp1npp1/p2p1n1p/4p3/PPB1P3/1NPP1N2/1B3PPP/R2Q1RK1 b - - 2 11` (190203200864) |
| Contraejemplo | 7…h6 | Buena | Complicado | +1,19 → +0,85 | Ataca el caballo, pero la respuesta es obvia: retirarlo | `r1bq1rk1/pppp1ppp/1bn2n2/4p1N1/2BPP3/2P5/PP3PPP/RNBQ1RK1 b - - 0 7` (189996296636) |

### 7. Teoría
**Definición.** Jugada de apertura conocida. [O]

**Condiciones.** La posición está en el libro y todas las anteriores también. [D] Se alarga hasta la jugada 6 de cada bando, o dos
jugadas más de cada uno tras un libro más largo, si no se pierde nada. [D]

**Exclusiones.** Al salir del libro ya no se vuelve. [N]

**Fronteras**
- *Con cualquier otra*: si es de libro no se juzga, aunque al motor no le guste.
- *Con Forzada*: gana Teoría. [D] (el único caso del banco)

**Límite conocido.** Faltan 53 por no estar en nuestro libro y sobran 29, por el libro o por la extensión. La extensión
compensa (Fase 6). El libro trae jugadas malas con nombre: por la pérdida no se distinguen de un gambito.

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 4…cxb2 | Teoría | Teoría | +0,51 → +0,51 | Gambito danés: está en el libro | `rnbqkbnr/pppp1ppp/8/8/2B1P3/2p5/PP3PPP/RNBQK1NR b KQkq - 1 4` (190125331682) |
| Límite | 4.c3 | Teoría | Excelente | +0,59 → +0,38 | Línea conocida que falta en nuestro libro; Jaque la da por Excelente | `r1bqkbnr/ppp2ppp/2np4/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4` (189990989660) |
| Contraejemplo | 2.a3 | Buena | Teoría | +0,26 → −0,17 | Jaque la da por Teoría; Chess.com ya la juzga | `rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2` (189446719942) |

### 8. Forzada
**Definición.** Solo había una jugada legal. Chess.com la muestra, pero no la explica en su ayuda. [D] 37 de 37.

**Condiciones.** Una única jugada legal, aunque pierda o reciba mate. [D]

**Exclusiones.** Si es de libro, Teoría. Con dos jugadas legales ya se juzga, aunque una sea absurda. [D]

**Fronteras**
- *Con Mejor*: aquí no hubo elección, así que no suma ni resta en la precisión. [N]
- *Con Gran jugada*: «la única buena» es Gran jugada; «la única legal» es Forzada.

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 26.Af1 | Forzada | Forzada | −2,16 → −2,16 | En jaque y con una sola jugada legal | `7k/ppp3pp/1b1p4/1B6/8/6Q1/P4PPP/4q1K1 w - - 3 26` (190125331682) |
| Límite | 4…Rxd8 | Teoría | Teoría | −0,38 → −0,38 | Una sola jugada legal, pero es de libro: Teoría | `rnbQkbnr/ppp2ppp/8/4p3/4P3/8/PPP2PPP/RNB1KBNR b KQkq - 0 4` (189945701526) |
| Contraejemplo | 28.Re4 | Excelente | Mejor | −7,94 → −7,94 | Dos jugadas legales: ya se juzga | `8/1pp1k3/p5pp/3nP3/1P3K2/8/6rP/2R5 w - - 2 28` (190191335452) |

### 9. Imprecisión (?!)
**Definición.** Fallo pequeño: pérdida de 0,05 a 0,10. [O] En Jaque hoy, de 0,05 a 0,09. [D]

**Condiciones.** Desde la igualdad, ceder alrededor de medio peón. La mediana del banco es 0,056. [D]

**Exclusiones.** Si crea una amenaza difícil, Complicado. [O] Si desperdicia un regalo del rival, puede ser Oportunidad perdida
solo si llega a Error, desde 0,09 (Fase 5). [D]

**Fronteras**
- *Con Buena*: se nota en la valoración de la partida.
- *Con Error*: es Imprecisión si la partida sigue más o menos igual; es Error si cambia quién está mejor o cuesta en torno a un
  peón. Entre 0,09 y 0,10 Jaque es más duro que la tabla oficial (hasta la Fase 4 lo era desde 0,08: 62 Imprecisiones salían como Error).

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 10.De2+ | Imprecisión | Imprecisión | +0,42 → 0,00 | Deja escapar unas cuatro décimas y queda igualado | `r1bqk2r/2p2ppp/p4n2/2bp4/2N5/3P3P/PPP2PP1/RNBQK2R w KQkq - 0 10` (190049988958) |
| Límite | 13.a4 | Imprecisión | Error | +0,29 → −0,41 | Pérdida de 0,096: Imprecisión en la tabla oficial, Error en Jaque | `r2q1k1r/pp3ppp/4b1n1/1Bbp4/3p4/1P4Q1/P1PP1PPP/RNB1R1K1 w - - 2 13` (190201748490) |
| Contraejemplo | 7.d4 | Error | Error | −0,25 → −1,30 | Cuesta un peón: Error | `r1bq1rk1/pppp1ppp/1bn2n2/4p1N1/2B1P3/2P5/PP1P1PPP/RNBQ1RK1 w - - 3 7` (189996296636) |

### 10. Error (?)
**Definición.** Fallo claro: pérdida de 0,10 a 0,20. [O] En Jaque hoy, de 0,09 a 0,25. [D]

**También es Error**
- Perder más de eso si no acabas peor que el rival. [D] En Jaque ya se aplica.
- Perder más de eso sin perder material ni permitir mate. [D] Nuevo, ver ficha 12.
- Permitir mate en 3 o menos cuando ya perdías por más de 3. [D] Nuevo.

**Exclusiones.** Si el rival acababa de fallar y no quedas claramente perdido, Oportunidad perdida. [O] + [D]

**Fronteras**
- *Con Imprecisión*: cuesta en torno a un peón o más, o cambia quién está mejor.
- *Con Error grave*: el Error se puede remontar o no cuesta material; el Error grave deja la partida perdida de golpe.
- *Con Oportunidad perdida*: aquí el rival no te había regalado nada.

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 7…d6 | Error | Error | −1,32 → −2,69 | Deja caer el peón de c6: pasa de peor a claramente peor | `r1bqk2r/2pp1ppp/p1p2n2/2b1N3/4P3/3P3P/PPP2PP1/RNBQK2R b KQkq - 0 7` (190049988958) |
| Límite | 14.Dxf6 | Error | Error | +5,77 → 0,00 | Pierde mucho (+5,8 a 0), pero queda igualado: no llega a Error grave | `r3k2r/ppp2p2/3p1n1p/4p1p1/2BbP3/2NP1QBq/PPP2P2/R4RK1 w kq - 0 14` (189276983694) |
| Contraejemplo | 30.Dc7 | Error grave | Error grave | +3,39 → −4,55 | De ganar a perder, dejando una pieza: Error grave | `3rr1k1/6pp/p3b3/4N3/2Q2B1q/2N5/PPP2P2/4R1K1 w - - 7 30` (190049988958) |

### 11. Oportunidad perdida (✕)
**Definición.** No aprovechas el fallo del rival y dejas pasar una posición ganadora; a menudo acabas igualado o peor. [O]

**Qué es un regalo.** La jugada anterior del rival fue Error, Error grave u Oportunidad perdida. De las 123 del banco, 108 vienen
justo después de una de ellas; sin ese regalo solo hay 15 en 355 fallos. [D]

**Condiciones**
- Hay regalo, o tenías un mate corto. [D]
- Pierdes lo bastante para que sea Error (más de 0,09): una Imprecisión nunca lo es. [D] Fase 5: menos graves en ajuste y examen.
- El fallo del rival te dio 0,10 o más. Si él solo cometió una Imprecisión, no hay regalo. [D]
- No quedas claramente perdido: 0,30 o más de puntos esperados después (0,40 hasta la Fase 5). Por encima de 0,30 lo son 96 de 119; por
  debajo, 12 de 50. [D]

**Exclusiones.** Sin regalo ni mate corto es Error o Error grave. Cambiar un mate de 5 o más por otra posición ganada no cuenta. [D]

**Fronteras**
- *Con Error*: hubo regalo. El fallo es de no aprovechar, no de estropear.
- *Con Error grave*: si además quedas claramente perdido, manda el Error grave.
- *Con Imprecisión*: si lo que dejas escapar es poco (hasta 0,09), se queda en Imprecisión. [D]

Bajar el mínimo de 0,40 a 0,30 suma muy poco (de 0 a 4 aciertos en el ajuste, 0 o 1 en el examen), sin empeorar nada: implantado.

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 8.O-O | Oportunidad perdida | Oportunidad perdida | +2,60 → +0,35 | El rival acababa de cometer un Error grave y Cd4 lo castigaba | `rn1qk1nr/ppp1b1pp/3pp3/8/4P3/2N2N2/PP3PPP/R1BQK2R w KQkq - 1 8` (190191335452) |
| Límite | 16.g4 | Oportunidad perdida | Error grave | +1,19 → −0,76 | Tras el fallo del rival queda algo peor, pero no perdido. Jaque dice Error grave | `r3r1k1/2p2ppp/p2q1n2/3pNb2/3b1B2/2NP3P/PPP1QPP1/R3R1K1 w - - 12 16` (190049988958) |
| Contraejemplo | 10.Ae3 | Error grave | Error grave | +0,91 → −2,30 | También había regalo, pero queda claramente perdido: Error grave | `r1b2rk1/ppppqpp1/1bn4p/4P3/2B1n3/2P2N2/PP3PPP/RNBQ1RK1 w - - 1 10` (189996296636) |

### 12. Error grave (??)
**Definición.** Pérdida de más de 0,20. [O] En Jaque hoy, más de 0,25. [D]

**Condiciones**
- Quedas peor que el rival (menos de 0,50 después). [D]
- **Pierdes 1 punto de material o más que con la mejor jugada, o permites mate.** [D] La Fase 5 lo bajó de 2 a 1: con 2 acierta menos en el ajuste. Lo decía un anuncio de Chess.com que no se
  pudo leer entero. En las jugadas que ambos llaman Error o Error grave:

| Pérdida | Con material o mate: Error grave | Sin material ni mate: Error grave |
|---|---|---|
| 0,25 – 0,35 | 13 de 17 | 9 de 28 |
| 0,35 – 0,50 | 16 de 20 | 5 de 17 |
| más de 0,50 | 5 de 5 | 1 de 5 |

**Exclusiones.** Si ya perdías por 4 o más, es Error. [D] (62 de 62)

**Fronteras**
- *Con Error*: sin material perdido ni mate, o si sigues igualado o mejor, es Error.
- *Con Oportunidad perdida*: aquí quedas claramente perdido.

La condición separa bien, pero suma poco: de 7 a 9 aciertos en el ajuste y 1 o 2 en el examen (Fase 5).
La tabla se midió con 2 puntos; el límite de 1 es el que usa la app.

| Ejemplo | Jugada | Chess.com | Jaque | Evaluación | Por qué | FEN y partida |
|---|---|---|---|---|---|---|
| Claro | 28.Txg6 | Error grave | Error grave | +1,11 → −6,64 | De ventaja a perder por más de 6 | `4rr1k/pp1q2p1/2p3p1/5n1p/3P1B2/P1P1P1R1/2Q2K2/RB6 w - - 3 28` (189843023856) |
| Límite | 14.Cxe5 | Error grave | Error grave | −0,16 → −2,51 | Pérdida de 0,28, poco más del límite, y pierde material | `r3k2r/1ppqb1pp/p2p1n2/4p1B1/3QP3/5N2/PP3PPP/3R1RK1 w kq - 0 14` (190191335452) |
| Contraejemplo | 26…Tae8 | Error | Error | +5,82 → 0,00 | De +5,8 a 0: pierde mucho, pero queda igualado: Error | `r4r1k/pp1q2p1/2p3p1/7p/3P1B1n/P1P1PR2/2Q2K2/RB6 b - - 0 26` (189843023856) |

## 6. Cómo lo resuelven otras apps

Solo ideas, nunca su código. El detalle y las fuentes, en `investigacion-analisis.md`.

| App | Posición decidida | Rating | Mate | Nos sirve |
|---|---|---|---|---|
| Lichess | Sin regla propia: la curva se aplana sola. Con mates, suaviza si ya perdías | No | Alargarlo no se marca; perderlo o permitirlo depende de cómo quedas | No castigar por alargar un mate |
| Duolingo | Dice que los centipeones engañan ahí y usa probabilidad de ganar, tablas o perder | Sí, por nivel | Todo queda cerca de 1 | Que la curva dependa del nivel, cuando haya datos |
| WintrChess | Sin Brillante ni equivalente a Gran jugada con +7 en la segunda | No | Reglas aparte para mantener, perder y permitir mate | Reglas de mate fuera de la curva |
| Chesskit | Sin clases especiales si la alternativa ya gana (97 %) | No | — | «Ya ganado» se mide con la segunda jugada |
| En Croissant | Solo curva | No | — | Nada nuevo |

No nos consta que ninguna tenga una regla aparte para quien va perdiendo, salvo la de mates de Lichess. Duolingo enseña
«oportunidades perdidas», pero no explica cuándo. La ayuda de Chess.com tampoco habla de posiciones decididas ni de mates: lo que hay aquí sobre eso sale de los datos.

Fuentes consultadas el 2026-12-24:
[ayuda de Chess.com](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc) ·
[Duolingo](https://blog.duolingo.com/engineering-game-review/) ·
[Lichess](https://github.com/lichess-org/lila/blob/HEAD/modules/tree/src/main/Advice.scala).
WintrChess, Chesskit y En Croissant no se han vuelto a leer: se usa la lectura del 2026-12-20.

## 7. Qué se lleva cada fase

| Fase | Qué hacer |
|---|---|
| 2 | Convertir los 36 ejemplos en tests. Buscar partidas con Complicado y Brillante, y de 400 a 1400 |
| 3 | Evaluar mejor antes de tocar umbrales: 30 de las 135 graves son del motor |
| 4 | Suavizar la curva con ventaja clara (42 graves) y después reajustar las bandas. Mates: alargar hasta 6 es Excelente; perder uno de 5 o más y seguir en +5 es Buena |
| 5 | Mate en 3 o menos yendo perdido = Error (lo más rentable). Error grave con material o mate. Oportunidad perdida desde 0,30. Probar pieza en prise yendo perdido |
| 6 | Brillante: «ya ganado» desde +6. Gran jugada: dejar la regla actual. Complicado: más estricto. Teoría: revisar la extensión |
