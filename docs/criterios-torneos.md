# Preparar un torneo: qué cambia con el ritmo y la modalidad

Lógica en `src/lib/tournament.ts` (`CYCLES`, `prepFocus`, `prepPlan`) y `src/lib/pace.ts`. Es criterio de entrenador, no un dato medido.

## Qué se elige
Nombre, día y duración (1–14 días), modalidad (normal o 960), ritmo (3+2, 5+3, 10 min, 15+10, 1 hora, 90+30, otro, o «No lo sé»),
intensidad y qué practicar. Por defecto: 1 día, normal, «No lo sé», «En serio» y todo. Sin ritmo ni 960, el plan es el equilibrado de siempre.

El número de rondas no se pide: no cambiaría las tareas. Los días sí: mientras se juega, solo tres puzzles para calentar, y esos
días no cuentan como preparación.

## Tipos de ritmo
Se mide lo que puedes gastar en 40 jugadas (minutos + 40 × incremento).

| | Por jugador | Qué decide | Qué pesa en el plan |
|---|---|---|---|
| Blitz | menos de 10 min (3+2, 5+3) | ver la táctica a la primera y no gastar reloj en la apertura | puzzles cortos, repertorio más a menudo, más días de partida y en series de 2 o 3; lección «Apuros de tiempo» |
| Rápida | 10–45 min (10 min, 15+10) | un poco de todo | puzzles cortos, puntos débiles, finales básicos, partidas |
| Larga | 45 min o más (1 hora, 90+30) | calcular bien y saber jugar el final | puzzles de cálculo, finales, partidas largas; menos repertorio |

El curso también se inclina: táctica en blitz, táctica y finales en rápida, cálculo y finales en larga. Los días de tus puntos débiles y de tus
errores se mantienen en todos, y el último día de trabajo es siempre para tu peor fallo. Dos días antes, apertura; la víspera, suave.

Para el blitz no se usa el Contrarreloj: la app no premia la velocidad por sí misma. Se entrena que lo sencillo se vea sin calcular.

## 960
- Nada de repertorio: ni repasar, ni aprender líneas, ni elegirlo, ni lecciones de aperturas concretas, ni «Apertura» como punto débil.
- En su lugar, **salidas de 960**: tus 10 primeras jugadas desde una posición al azar contra el entrenador, con tres preguntas: ¿rey a salvo?,
  ¿piezas fuera?, ¿nada regalado? Y las lecciones de centro, desarrollo y enroque que falten.
- Las partidas, de 960 y cada una desde una posición distinta. Solo contra el rival «Entrenador»: el «Humano» aprendió de partidas normales.

## La partida del plan
- Se juega en Jaque con el reloj y la modalidad del torneo, sin ayudas ni barra de ventaja. También cuentan las jugadas fuera que
  lleguen a la app, si son de esa modalidad y de un ritmo parecido (`fitsSpec`).
- El rival contesta al momento, así que solo corre tu reloj. Se para si sales de la app; la partida se retoma donde estaba.
- Una partida larga ocupa más que los minutos del día: ese día no se pide nada más. Si no cabe, se juega una versión corta y se dice:

| Minutos al día | Partida más larga | 90+30 se practica a |
|---|---|---|
| 5 | 10 min | 10 min |
| 10 (sin agobios) | 25 min | 15+10 |
| 20 (en serio) | 60 min | 45+15 |
| 40 (a tope) | sin tope | 90+30 |

## Varios torneos
Un solo plan. El más cercano marca los días que faltan y el tipo de días. Las partidas se turnan entre los distintos ritmos y modalidades, con la del más
cercano más cerca de él. Si hay uno normal y otro de 960, se turnan repertorio y salidas, y los repasos del repertorio siguen por el normal.
La víspera de cada uno es a su medida.
