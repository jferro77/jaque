# Notas de trabajo de la tanda 6d (Londres y Gambito de Dama Rehusado)

Provisional: vive en la rama `wip/aperturas-6d`. Bórralo cuando la tanda esté terminada. Entre paréntesis, centipeones a favor de quien juega la guía.

## Hecho en esta rama
- **Varios órdenes de jugadas** (`starts` en la guía y en `GUIDES`): `startsOf` e `inOpening` (`guideProgress.ts`), `startsOfRep` (`openingIndex.ts`),
  `Book.roots` (`openingBook.ts`), ficha (`guideFactsBuild.ts`), frecuencias (`guide-stats.ts`), validador y `maker.mjs` (que también expande `starts`).
- **Guía del Londres** (`scripts/guides/londres.mjs`): 218 líneas, planes, errores y tres partidas de Carlsen, en español y en inglés.
  El validador con Stockfish pasó con 217 líneas; después se añadió la línea `cc-nc6-e6`, sin volver a pasarlo con motor (sí pasa `check.ts`).
- Tipos en verde. Fallan 3 pruebas (abajo). No se ha pasado: lint, Vitest entero, build, Playwright, ni se han mirado pantallas.

## Pruebas que fallan
- `guide.test.ts`, buscador: «gambito» encuentra también el Londres por el alias «gambito de dama». Quitar ese alias.
- `openingBook.test.ts`, «el despiste se ve llegues por donde llegues»: el campo de la jugada buena no se llama `expected`; es la prueba la que está mal.
- La tercera no se llegó a mirar: `npx vitest run src/lib/openingBook.test.ts src/lib/guide.test.ts`.

## Falta
1. Arreglar lo anterior. Volver a ejecutar, en este orden: `londres.mjs` → `guide-stats.ts write londres` → `check.ts londres` →
   `guide-facts.ts` → `opening-facts.ts` → `validate-content.ts --guides --guide=londres`.
2. Escribir `scripts/guides/qgd.mjs` con las decisiones de abajo, sus tres partidas y su entrada en `GUIDES`, y `guide: 'qgd'` en `OPENINGS`.
3. Pruebas: guía = repertorio por todos los principios, misma posición misma jugada entre guías de negras, progreso (6a), recomendaciones y e2e.
4. Fases finales (revisar, optimizar, tutorial), documentos, `git push` y comprobar la web.

## Gambito de Dama Rehusado (negras): jugadas decididas
Sistema: …d5, …e6, …Cf6, …Ae7, …O-O; …Cbd7 contra Ag5, …c5 contra Af4 o e3; en d5 se retoma con el peón e. Siempre …Ae7.
Principio `d4 d5 c4 e6`; posible segundo principio `d4 d5 Nf3 Nf6 c4 e6`. Jugadas en notación inglesa.
- **Principal** `Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3 dxc4 Bxc4 Nd5 Bxe7 Qxe7 O-O Nxc3 Rxc3 e5` (la del repertorio).
  7.Bd3 dxc4 8.Bxc4 c5 (−14); 7.Qc2 c5 (−18); 7.cxd5 exd5; Bxf6 Bxf6 y O-O/c5; 11.e4 Nxc3 12.Rxc3 e5; 9…Nd5 10.Bf4 Nxf4;
  7.a3 (−16) y 7.Be2 (−17) dxc4; 7.c5 c6/Ne4; Rc1 c6 cxd5 exd5; Rc1 c6 Qc2 a6/h6; 6.Bd3/cxd5/Qc2/Rc1: c5 o Nbd7/exd5.
- **Errores del blanco**: `Bg5 Be7 e4` Nxe4 (136) o dxe4; `Bg5 Be7 Nf3 O-O e4` dxe4 (130) o Nxe4; `Bg5 Be7 cxd5 exd5 Bxf6 Bxf6 Nxd5` Qxd5 (542);
  `Nf3 Be7 Bf4 O-O Nb5` dxc4 (145); 3.c5 b6 (38), 4.b4 a5 (142), 5.b5 bxc5 (168), 5.a3 axb4 (200), 5.cxb6 Bxb4+ (165), 4.cxb6 axb6;
  4.c5 b6 5.b4 a5 (145); 4.f3 c5 (69); 4.e4 dxe4 (65) 5.f3 Bb4 (144)/c5; 3.e4 dxe4 (77); 3.cxd5 exd5 4.e4 dxe4 (80); Bf4 Be7 Nb5 c6 (67)/Bb4+ (61).
- **Bf4**: Be7 e3 O-O c5; dxc5 Bxc5; cxd5 Nxd5 (1); Bd3 dxc4/cxd4; Nb5 cxd4 (59). **Cambio** (`cxd5 exd5`): Nbd7, Re8, c6; contra Nf3/Bf4/e3/g3/a3, Be7.
- **Catalana** (g3 Be7 Bg2 O-O O-O dxc4): Qc2 a6 (a4 Bd7; Qxc4 b5), Qa4 a6, Ne5 Nc6, Nc3 Nc6/Nd5.
- 3.e3/a3/g3/Bf4: Nf6 y Be7. `Nf3 Nf6`: e3 Be7 Bd3 O-O; Bg5 Be7; cxd5 exd5; c5 b6.
- **Sin c4**: Londres …Nf6 …e6 …c5 …Nc6 …Bd6 (−15 a −25; Bg3 O-O; Bxd6 Qxd6; dxc5 Bxc5; Ne5 O-O; Bd3 b6/Qe7); con Bd3/c3/Nd2/h3/Nc3, c5
  (Nc3 c5 Nb5 Na6 −46). Colle igual (e4 dxe4/cxd4; b3 Nc6). 2.e3 Nf6 3.f4 Bf5 (47), Bd3 c5/e6. 2.Nc3 Nf6: Bf4 e6 (Nb5 Na6) o a6, Nf3 e6,
  Bg5 e6 (e4 dxe4/Be7), 3.e4 dxe4 (f3 exf3, Nxf3 e6/g6/Bf5, Qxf3? Qxd4 132), f3 e6/c5, e3 e6. 2.e4 dxe4 (f3 Nf6/exf3).
  2.Bg5 Nf6 (Bxf6 exf6; e3 e6/c5). 2.c3/g3/f4: Nf6/Bf5.
- **Lo que no debes hacer**: 3.cxd5 Qxd5 (−77, frente a −12 de exd5).
- **Partidas** (`explorer.lichess.ovh/masters/pgn/<id>`): `UiRT85Ai` Salgado–Granda 2013 (Cambio), `V3JMijQn` Caruana–Nakamura 2018 (Af4),
  `sY0ykm9A` Harikrishna–Caruana 2019 (contra el Londres).
- Datos ya sacados, solo en este ordenador (sin git): `.cache/6d/` (motor en `rQ.txt`, `rO.txt`, `rO2.txt`; momentos de las partidas en `g*.txt`;
  abreviaturas en `abQ.json`, `abO.json`) y `.cache/guides/qgd.txt`. Mira ahí antes de volver a preguntar al motor.
