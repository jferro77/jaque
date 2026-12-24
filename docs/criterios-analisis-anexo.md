# Anexo: las 135 discrepancias graves, una a una

Acompaña a [criterios-analisis.md](criterios-analisis.md). Medido el 2026-12-24.

- **Grave**: uno dice Error, Error grave u Oportunidad perdida, y el otro, Buena o mejor.
- **Evaluación**: con la mejor jugada → tras la jugada hecha, en peones y desde quien mueve.
- **Prof. 16 (app)**: el motor de la app en el banco. **Motor completo**: Stockfish de red grande, profundidad 22 o 5 s.
- **Causas**: *motor* (nuestra evaluación se desvía), *curva* (la evaluación vale, pero mal convertida en puntos), *regla* (falta
  una condición), *etiqueta dudosa* (no hay motivo visible para la clase de Chess.com).
- «Pieza en prise» yendo perdido se anota como regla, pero hoy no basta para aplicarla: ver «Ir perdido».

## Fallos de Chess.com que Jaque da por buenos (75)

| N.º | Partida | Jugada | Rating | Chess.com | Jaque | Prof. 16 (app) | Motor completo | Causa | Detalle |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 190191335452 | 43.Ta2 | 1509 | Error | Mejor | −9,4 → −11,8 | −10,0 → mate en 10 en contra | curva | ya perdía y cae más, pero la curva está casi plana |
| 2 | 190125331682 | 10…O-O | 1547 | Error | Buena | −4,3 → −5,5 | −6,0 → −6,5 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 3 | 190125331682 | 24.Axe8 | 1515 | Error | Excelente | −12,2 → mate en 1 en contra | −12,7 → mate en 1 en contra | regla | ya perdía y permite mate en 1 |
| 4 | 190049988958 | 32.Txe6 | 1505 | Error | Mejor | −12,6 → −15,9 | −11,4 → mate en 9 en contra | regla | ya perdía y deja una pieza en prise |
| 5 | 189843023856 | 24.Th1 | 1554 | Error | Mejor | −2,8 → −2,8 | −3,6 → −3,5 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 6 | 189276983694 | 12…g5 | 1462 | Error | Excelente | −4,8 → −5,8 | −5,9 → −7,6 | regla | ya perdía y deja una pieza en prise |
| 7 | 189276983694 | 13…Dxh3 | 1462 | Error | Buena | −4,4 → −5,8 | −6,1 → −7,3 | regla | ya perdía y deja una pieza en prise |
| 8 | 189276983694 | 16…h5 | 1462 | Error | Excelente | −18,3 → mate en 3 en contra | −20,6 → mate en 4 en contra | regla | ya perdía y permite mate en 3 |
| 9 | 189446719942 | 13.Dg3 | 1455 | Error | Buena | −5,3 → −10,2 | −6,6 → −9,1 | curva | ya perdía y cae más, pero la curva está casi plana |
| 10 | 189601154800 | 4…Cb5 | 551 | Error | Excelente | −5,2 → −6,2 | −6,4 → −7,5 | regla | ya perdía y deja una pieza en prise |
| 11 | 189351711598 | 32…b5 | 1466 | Error | Excelente | −5,5 → −5,9 | −7,3 → −7,4 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 12 | 189351711598 | 33…Cd1 | 1466 | Error | Excelente | −5,4 → −6,5 | −7,5 → −7,4 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 13 | 189945701526 | 41.h4 | 1529 | Error | Buena | −1,6 → −1,9 | −1,5 → −2,4 | motor | el motor completo sí ve la pérdida |
| 14 | 189945701526 | 55.Ce5 | 1529 | Error | Excelente | −8,7 → −11,5 | −10,4 → mate en 9 en contra | regla | ya perdía y deja una pieza en prise |
| 15 | 189541051674 | 8.Ce3 | 1502 | Error | Buena | −2,2 → −2,5 | −2,0 → −4,6 | motor | el motor completo sí ve la pérdida |
| 16 | 189541051674 | 15…c6 | 1481 | Oport. perdida | Excelente | mate en 1 → +6,9 | mate en 1 → +8,0 | regla | deja escapar un mate corto y sigue ganando |
| 17 | 189750183654 | 21…Axd6 | 1486 | Error | Mejor | −9,2 → −9,2 | −9,5 → −9,5 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 18 | 189047017182 | 36…Rh6 | 1395 | Error | Excelente | −6,3 → −11,3 | −7,9 → −10,4 | curva | ya perdía y cae más, pero la curva está casi plana |
| 19 | 189062577488 | 25…Rg7 | 1512 | Error | Mejor | −4,8 → −4,8 | −6,1 → −6,3 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 20 | 189062577488 | 52…Re6 | 1512 | Error | Mejor | −13,3 → −13,3 | mate en 11 en contra → mate en 6 en contra | curva | ya perdía y cae más, pero la curva está casi plana |
| 21 | 189876970000 | 15.Ce5 | 549 | Error | Excelente | −5,9 → −6,9 | −6,7 → −8,6 | regla | ya perdía y deja una pieza en prise |
| 22 | 189876970000 | 21.Rg2 | 549 | Error | Excelente | −8,3 → −17,5 | −9,2 → −13,8 | curva | ya perdía y cae más, pero la curva está casi plana |
| 23 | 189876970000 | 24.Dg5 | 549 | Error | Excelente | −9,1 → −18,0 | −10,0 → −17,4 | curva | ya perdía y cae más, pero la curva está casi plana |
| 24 | 189876970000 | 26.Dxb5 | 549 | Error | Mejor | −8,6 → −8,6 | −9,9 → −9,7 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 25 | 189990989660 | 13…Cf6 | 1171 | Error | Buena | −1,2 → −1,6 | −1,3 → −2,3 | motor | el motor completo sí ve la pérdida |
| 26 | 189990989660 | 14.Te1 | 2293 | Oport. perdida | Excelente | +1,6 → +1,5 | +2,2 → +1,6 | motor | el motor completo sí ve la pérdida |
| 27 | 189996296636 | 17.Cd4 | 933 | Error | Excelente | −11,9 → mate en 1 en contra | −9,8 → mate en 1 en contra | regla | ya perdía y permite mate en 1 |
| 28 | 189997196608 | 22…Dc6 | 933 | Error | Excelente | −7,0 → mate en 1 en contra | −8,4 → mate en 1 en contra | regla | ya perdía y permite mate en 1 |
| 29 | 189998003194 | 24…Cg5 | 2293 | Oport. perdida | Buena | +1,8 → +1,5 | +2,1 → +1,4 | motor | el motor completo sí ve la pérdida |
| 30 | 189998715054 | 21.Dxc7 | 933 | Error | Buena | −5,8 → −14,5 | −8,0 → −11,3 | regla | ya perdía y deja una pieza en prise |
| 31 | 190199242500 | 22…Axd5 | 854 | Error | Excelente | −6,0 → −7,5 | −7,7 → −9,3 | regla | ya perdía y deja una pieza en prise |
| 32 | 190199896136 | 4.Ae3 | 2293 | Error | Excelente | +1,1 → +0,9 | +1,3 → +0,9 | etiqueta dudosa | pérdida pequeña con los dos motores |
| 33 | 190199896136 | 4…b6 | 874 | Oport. perdida | Buena | −0,9 → −1,3 | −0,8 → −1,7 | motor | el motor completo sí ve la pérdida |
| 34 | 190199896136 | 33…b4 | 874 | Error | Excelente | −6,6 → −12,8 | −8,0 → −10,3 | curva | ya perdía y cae más, pero la curva está casi plana |
| 35 | 190199896136 | 34…b3 | 874 | Error | Excelente | −9,2 → −21,1 | −9,6 → −16,6 | curva | ya perdía y cae más, pero la curva está casi plana |
| 36 | 190199896136 | 36…Db4 | 874 | Error | Excelente | −15,2 → mate en 3 en contra | −25,7 → mate en 3 en contra | regla | ya perdía y permite mate en 3 |
| 37 | 190201421718 | 20…Axc4 | 518 | Error | Excelente | −6,5 → −6,9 | −7,0 → −8,9 | curva | ya perdía y cae más, pero la curva está casi plana |
| 38 | 190201421718 | 21…Rb8 | 518 | Error | Buena | −5,5 → mate en 1 en contra | −6,0 → mate en 1 en contra | regla | ya perdía y permite mate en 1 |
| 39 | 190202147022 | 18…Rh8 | 2007 | Error | Buena | +0,3 → −0,1 | +0,4 → −0,2 | motor | el motor completo sí ve la pérdida |
| 40 | 190202412688 | 23.Dg3 | 528 | Error | Buena | −5,5 → −7,6 | −6,4 → −9,7 | curva | ya perdía y cae más, pero la curva está casi plana |
| 41 | 190202412688 | 25.Dxe3 | 528 | Error | Excelente | −7,0 → −14,4 | −7,9 → −10,2 | regla | ya perdía y deja una pieza en prise |
| 42 | 190202650524 | 10.Cxd5 | 1819 | Error | Excelente | +0,4 → +0,3 | +0,9 → +0,2 | motor | el motor completo sí ve la pérdida |
| 43 | 190203200864 | 13.cxd4 | 1027 | Error | Buena | −0,9 → −1,2 | −0,7 → −1,6 | motor | el motor completo sí ve la pérdida |
| 44 | 190203200864 | 34.De2 | 1027 | Error | Buena | −5,9 → −13,9 | −7,1 → −11,1 | regla | ya perdía y deja una pieza en prise |
| 45 | 190203200864 | 35.De3 | 1027 | Error | Excelente | −13,6 → mate en 1 en contra | −11,4 → mate en 1 en contra | regla | ya perdía y permite mate en 1 |
| 46 | 190293249550 | 36…De4 | 2293 | Oport. perdida | Excelente | mate en 1 → +12,7 | mate en 1 → +15,2 | regla | deja escapar un mate corto y sigue ganando |
| 47 | 190301758870 | 37.Rh1 | 1219 | Error | Excelente | −8,0 → −31,9 | −11,3 → mate en 7 en contra | curva | ya perdía y cae más, pero la curva está casi plana |
| 48 | 190301758870 | 43.Txc1 | 1219 | Error | Excelente | mate en 6 en contra → mate en 5 en contra | mate en 6 en contra → mate en 5 en contra | curva | ya perdía y cae más, pero la curva está casi plana |
| 49 | 190303573020 | 15.Ag5 | 1886 | Error | Excelente | −6,0 → −7,4 | −6,7 → −9,4 | curva | ya perdía y cae más, pero la curva está casi plana |
| 50 | 190303573020 | 16.Ae3 | 1886 | Error | Excelente | −6,3 → −7,9 | −7,1 → −9,4 | curva | ya perdía y cae más, pero la curva está casi plana |
| 51 | 190078070934 | 58.Axf5 | 2007 | Error | Excelente | −7,1 → −8,0 | −7,5 → −6,8 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 52 | 190174996786 | 18.De2 | 2293 | Error | Excelente | −6,1 → −9,1 | −7,0 → −9,5 | curva | ya perdía y cae más, pero la curva está casi plana |
| 53 | 190174996786 | 27.Tc5 | 2293 | Error | Excelente | −37,4 → mate en 3 en contra | mate en 6 en contra → mate en 3 en contra | regla | ya perdía y permite mate en 3 |
| 54 | 190174996786 | 27…c6 | 2515 | Oport. perdida | Excelente | mate en 3 → +8,0 | mate en 3 → +9,1 | regla | deja escapar un mate corto y sigue ganando |
| 55 | 190175609698 | 10…Cc6 | 2293 | Error | Buena | −0,2 → −0,6 | 0,0 → −1,3 | motor | el motor completo sí ve la pérdida |
| 56 | 190175609698 | 41.Dd2 | 2515 | Error | Buena | −5,6 → −8,1 | −7,7 → −9,1 | curva | ya perdía y cae más, pero la curva está casi plana |
| 57 | 190175609698 | 42.Dg2 | 2515 | Error | Excelente | −8,5 → −11,3 | −9,5 → −10,4 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 58 | 190302114294 | 41…Tcb8 | 2007 | Error | Mejor | −1,5 → −1,5 | −1,0 → −1,6 | motor | el motor completo sí ve la pérdida |
| 59 | 190302114294 | 52…Ag3 | 2007 | Error | Excelente | −8,6 → −13,4 | −9,9 → mate en 9 en contra | regla | ya perdía y deja una pieza en prise |
| 60 | 190303174676 | 29…Df4 | 2003 | Error | Buena | +1,8 → +1,4 | +2,1 → +1,1 | motor | el motor completo sí ve la pérdida |
| 61 | 190303972486 | 33…f6 | 2293 | Error | Excelente | −7,1 → −7,5 | −7,8 → −7,9 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 62 | 190303972486 | 43…Ae5 | 2293 | Error | Buena | −1,5 → −1,9 | −1,4 → −2,3 | motor | el motor completo sí ve la pérdida |
| 63 | 190303972486 | 51…Th1 | 2293 | Error | Excelente | −5,9 → −6,9 | −7,0 → −10,6 | curva | ya perdía y cae más, pero la curva está casi plana |
| 64 | 190304884708 | 22.Td3 | 853 | Error | Excelente | −21,1 → mate en 1 en contra | −19,5 → mate en 1 en contra | regla | ya perdía y permite mate en 1 |
| 65 | 188903874836 | 35…Txe7 | 1675 | Error | Excelente | −4,6 → −5,5 | −6,3 → −6,5 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 66 | 189948941502 | 28…Dxb7 | 826 | Error | Excelente | −1,4 → −1,7 | −1,5 → −3,3 | motor | el motor completo sí ve la pérdida |
| 67 | 189948941502 | 31…Rd7 | 826 | Error | Excelente | −6,7 → −12,5 | −7,6 → −11,1 | regla | ya perdía y deja una pieza en prise |
| 68 | 189948941502 | 32…Ce2 | 826 | Error | Excelente | −11,7 → mate en 1 en contra | −11,2 → mate en 1 en contra | regla | ya perdía y permite mate en 1 |
| 69 | 189991658002 | 21…Tfe8 | 2293 | Oport. perdida | Buena | +0,3 → 0,0 | +0,5 → −0,1 | motor | el motor completo sí ve la pérdida |
| 70 | 189992838700 | 22.Rh1 | 1484 | Error | Excelente | −8,4 → −12,7 | −9,9 → −12,0 | curva | ya perdía y cae más, pero la curva está casi plana |
| 71 | 190199533316 | 44…Ca6 | 747 | Error | Excelente | −7,6 → −8,5 | −7,5 → −9,4 | curva | ya perdía y cae más, pero la curva está casi plana |
| 72 | 190203735364 | 17.Ae2 | 322 | Error | Excelente | −10,8 → mate en 1 en contra | −11,9 → mate en 1 en contra | regla | ya perdía y permite mate en 1 |
| 73 | 190292977854 | 12.Cc3 | 1047 | Error | Mejor | −5,0 → −5,0 | −5,9 → −6,1 | etiqueta dudosa | ya perdía y casi no cambia nada |
| 74 | 190292977854 | 32.h3 | 1047 | Error | Excelente | −5,9 → −8,7 | −7,4 → −9,2 | curva | ya perdía y cae más, pero la curva está casi plana |
| 75 | 190301502974 | 52.Rc6 | 761 | Error | Excelente | −13,6 → mate en 3 en contra | mate en 8 en contra → mate en 3 en contra | regla | ya perdía y permite mate en 3 |

## Fallos de Jaque que Chess.com da por buenos (60)

| N.º | Partida | Jugada | Rating | Chess.com | Jaque | Prof. 16 (app) | Motor completo | Causa | Detalle |
|---|---|---|---|---|---|---|---|---|---|
| 76 | 190125331682 | 20…Tf8 | 1547 | Buena | Oport. perdida | +1,7 → +0,8 | +2,0 → +1,7 | motor | el motor completo ve menos pérdida |
| 77 | 189843023856 | 27…Cf5 | 1544 | Mejor | Error | 0,0 → −1,1 | 0,0 → −1,3 | etiqueta dudosa | los dos motores ven una pérdida clara |
| 78 | 189446719942 | 5.Ac4 | 1455 | Buena | Error | +0,6 → +0,0 | +0,6 → +0,0 | curva | en la frontera entre bandas |
| 79 | 189351711598 | 26.Dxf7 | 1505 | Buena | Oport. perdida | mate en 5 → +4,9 | mate en 5 → +6,1 | regla | cambia un mate largo por una posición ganada |
| 80 | 189945701526 | 34…Txc1 | 1546 | Buena | Error | +6,1 → +3,3 | +6,6 → +4,8 | motor | el motor completo ve menos pérdida |
| 81 | 189945701526 | 46…Rxf5 | 1546 | Mejor | Error | +3,8 → +2,5 | +5,1 → +4,8 | motor | el motor completo ve menos pérdida |
| 82 | 189945701526 | 61…De3+ | 1546 | Mejor | Oport. perdida | mate en 6 → mate en 19 | mate en 6 → mate en 6 | motor | sigue habiendo mate |
| 83 | 189047017182 | 21.Db3 | 1631 | Excelente | Error | +4,0 → +2,6 | +5,8 → +5,4 | motor | el motor completo ve menos pérdida |
| 84 | 189990989660 | 8…O-O | 1171 | Buena | Error | +0,1 → −0,5 | −0,1 → −0,5 | curva | en la frontera entre bandas |
| 85 | 189997196608 | 18…Axg5 | 933 | Brillante | Error | +8,6 → +4,2 | +8,8 → +6,0 | motor | el motor completo ve menos pérdida |
| 86 | 190003725340 | 17…Ab5 | 2293 | Buena | Oport. perdida | +0,3 → −0,2 | +0,2 → −0,1 | motor | el motor completo ve menos pérdida |
| 87 | 190199242500 | 7…d6 | 854 | Excelente | Error | −1,7 → −2,5 | −2,1 → −2,3 | motor | el motor completo ve menos pérdida |
| 88 | 190199896136 | 20.Ad2 | 2293 | Gran jugada | Oport. perdida | +1,9 → +1,3 | +2,8 → +2,1 | regla | Gran jugada tras fallo del rival |
| 89 | 190199896136 | 21.Cc5 | 2293 | Excelente | Oport. perdida | +2,7 → +1,9 | +3,7 → +2,7 | curva | sigue ganando: Chess.com es más suave |
| 90 | 190201748490 | 43…g5 | 1299 | Buena | Error | −2,2 → −4,4 | −3,8 → −6,0 | curva | ya perdía: Chess.com es más suave |
| 91 | 190202412688 | 21.Rc1 | 528 | Buena | Error | −2,8 → −5,1 | −3,8 → −5,6 | curva | ya perdía: Chess.com es más suave |
| 92 | 190202650524 | 22.Tf4 | 1819 | Buena | Oport. perdida | +4,6 → +2,6 | +5,5 → +4,0 | curva | sigue ganando: Chess.com es más suave |
| 93 | 190202650524 | 25…Df8 | 2293 | Excelente | Oport. perdida | +5,3 → +3,6 | +6,6 → +4,6 | motor | el motor completo ve menos pérdida |
| 94 | 190202650524 | 26.Txf7 | 1819 | Buena | Error | −3,5 → −5,5 | −4,8 → −7,4 | curva | ya perdía: Chess.com es más suave |
| 95 | 190203200864 | 19…Af5 | 2293 | Buena | Error | +4,9 → +3,1 | +5,5 → +3,0 | curva | sigue ganando: Chess.com es más suave |
| 96 | 190301758870 | 7.fxg7 | 1219 | Buena | Error | −2,9 → −4,3 | −3,7 → −5,7 | curva | ya perdía: Chess.com es más suave |
| 97 | 190301758870 | 8.Af4 | 1219 | Buena | Error | −3,3 → −5,6 | −3,7 → −6,1 | curva | ya perdía: Chess.com es más suave |
| 98 | 190301758870 | 8…O-O | 2293 | Buena | Error | +5,6 → +3,3 | +6,3 → +3,7 | curva | sigue ganando: Chess.com es más suave |
| 99 | 190301758870 | 15…c6 | 2293 | Buena | Error | +3,3 → +2,1 | +4,2 → +2,5 | curva | sigue ganando: Chess.com es más suave |
| 100 | 190301758870 | 22…Tad8 | 2293 | Buena | Error | +4,8 → +3,1 | +5,9 → +3,8 | curva | sigue ganando: Chess.com es más suave |
| 101 | 190301758870 | 26.Rh2 | 1219 | Buena | Error | −2,8 → −4,9 | −4,2 → −6,7 | curva | ya perdía: Chess.com es más suave |
| 102 | 190303573020 | 12…O-O-O | 2293 | Excelente | Oport. perdida | +6,5 → +3,8 | +8,0 → +6,5 | motor | el motor completo ve menos pérdida |
| 103 | 190303573020 | 13.Tad1 | 1886 | Excelente | Error | −3,8 → −6,8 | −6,5 → −8,2 | motor | el motor completo ve menos pérdida |
| 104 | 190078070934 | 32.Ac2 | 2007 | Buena | Error | +5,6 → +2,9 | +7,0 → +3,4 | curva | sigue ganando: Chess.com es más suave |
| 105 | 190078070934 | 35…Cf6 | 2293 | Buena | Error | −2,6 → −3,9 | −3,4 → −4,8 | curva | ya perdía: Chess.com es más suave |
| 106 | 190078070934 | 37…cxb3 | 2293 | Excelente | Error | −3,3 → −5,3 | −4,5 → −6,7 | curva | ya perdía: Chess.com es más suave |
| 107 | 190078070934 | 40.Ted1 | 2007 | Excelente | Oport. perdida | +10,4 → +3,9 | +10,6 → +6,6 | motor | el motor completo ve menos pérdida |
| 108 | 190078070934 | 41.Df2 | 2007 | Excelente | Oport. perdida | +10,2 → +4,4 | +11,5 → +5,9 | motor | el motor completo ve menos pérdida |
| 109 | 190078070934 | 42.Td4 | 2007 | Excelente | Error | +5,8 → +3,5 | +7,0 → +5,0 | motor | el motor completo ve menos pérdida |
| 110 | 190078070934 | 49.Rg3 | 2007 | Buena | Error | +4,0 → +2,5 | +4,7 → +3,2 | curva | sigue ganando: Chess.com es más suave |
| 111 | 190078070934 | 61…Tg1 | 2293 | Buena | Error | +5,0 → +1,5 | +6,1 → +4,4 | motor | el motor completo ve menos pérdida |
| 112 | 190078070934 | 62…Tg5 | 2293 | Buena | Oport. perdida | +5,0 → +1,9 | +5,9 → +3,6 | curva | sigue ganando: Chess.com es más suave |
| 113 | 190078070934 | 63.Rd2 | 2007 | Buena | Error | −1,9 → −5,3 | −2,9 → −5,7 | curva | ya perdía: Chess.com es más suave |
| 114 | 190174996786 | 13…Tde8 | 2515 | Buena | Oport. perdida | +4,7 → +2,1 | +5,4 → +3,3 | curva | sigue ganando: Chess.com es más suave |
| 115 | 190174996786 | 17.Axe4 | 2293 | Excelente | Error | −3,1 → −6,2 | −4,3 → −7,0 | curva | ya perdía: Chess.com es más suave |
| 116 | 190175609698 | 8.d5 | 2515 | Buena | Error | −1,8 → −3,0 | −2,4 → −3,9 | curva | ya perdía: Chess.com es más suave |
| 117 | 190175609698 | 26…Thd8 | 2293 | Brillante | Oport. perdida | +3,9 → +2,7 | +5,5 → +3,4 | curva | sigue ganando: Chess.com es más suave |
| 118 | 190175609698 | 42…Df5 | 2293 | Buena | Oport. perdida | +11,3 → +2,3 | +11,0 → +4,8 | curva | sigue ganando: Chess.com es más suave |
| 119 | 190175609698 | 43.h4 | 2515 | Buena | Error | −2,3 → −5,9 | −3,6 → −7,7 | curva | ya perdía: Chess.com es más suave |
| 120 | 190302114294 | 36.exf5+ | 2293 | Buena | Error | +5,2 → +3,2 | +6,2 → +3,8 | curva | sigue ganando: Chess.com es más suave |
| 121 | 190303972486 | 27.Ad2 | 1819 | Buena | Oport. perdida | +4,8 → +3,0 | +5,7 → +3,6 | curva | sigue ganando: Chess.com es más suave |
| 122 | 190303972486 | 27…Ac5+ | 2293 | Buena | Error | −3,0 → −4,6 | −3,5 → −5,6 | curva | ya perdía: Chess.com es más suave |
| 123 | 188903874836 | 26.Ch5+ | 2114 | Buena | Error | +5,7 → +3,3 | +7,0 → +3,6 | curva | sigue ganando: Chess.com es más suave |
| 124 | 188903874836 | 26…Rh8 | 1675 | Buena | Error | −3,3 → −7,0 | −3,6 → −7,4 | curva | ya perdía: Chess.com es más suave |
| 125 | 188903874836 | 37.Te4 | 2114 | Buena | Error | +5,2 → +2,8 | +6,2 → +3,6 | curva | sigue ganando: Chess.com es más suave |
| 126 | 188903874836 | 43.f6+ | 2114 | Buena | Error | +0,3 → −0,4 | +0,1 → −0,4 | curva | en la frontera entre bandas |
| 127 | 188903874836 | 49…Cf6 | 1675 | Buena | Error | +5,7 → +2,9 | +6,8 → +3,7 | curva | sigue ganando: Chess.com es más suave |
| 128 | 189948941502 | 10.O-O-O | 2293 | Buena | Oport. perdida | +3,9 → +2,4 | +4,7 → +3,2 | curva | sigue ganando: Chess.com es más suave |
| 129 | 189948941502 | 23.Rb1 | 2293 | Buena | Error | +4,4 → +2,6 | +5,0 → +3,5 | curva | sigue ganando: Chess.com es más suave |
| 130 | 189948941502 | 23…Cce8 | 826 | Buena | Error | −2,6 → −4,6 | −4,0 → −5,5 | curva | ya perdía: Chess.com es más suave |
| 131 | 189991658002 | 30…Dd4+ | 2293 | Buena | Oport. perdida | +1,9 → +0,3 | +2,9 → +2,0 | curva | sigue ganando: Chess.com es más suave |
| 132 | 190292977854 | 10.Dxd4 | 1047 | Buena | Error | −2,9 → −4,8 | −3,1 → −5,7 | curva | ya perdía: Chess.com es más suave |
| 133 | 190301502974 | 17…Tae8 | 2293 | Buena | Error | +3,0 → +2,0 | +3,5 → +2,7 | curva | sigue ganando: Chess.com es más suave |
| 134 | 190301502974 | 19.c4 | 761 | Buena | Error | −2,6 → −3,8 | −2,8 → −4,2 | curva | ya perdía: Chess.com es más suave |
| 135 | 190301502974 | 27.Rf3 | 761 | Buena | Error | −2,7 → −4,7 | −4,0 → −5,7 | curva | ya perdía: Chess.com es más suave |
