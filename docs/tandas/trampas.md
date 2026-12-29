# Trampas a propósito en las guías

**Estado: EN PAUSA, a medias (2026-12-29, a petición del usuario).** Rama `claude/aperturas-trampas-ab2b76`. Aún no hay ninguna trampa escrita en las guías.

## Hecho (compila; sin probar en pantalla, sin tests nuevos, sin lint)
- **Formato** (`src/lib/guide.ts`): campo opcional `traps?: GuideTrap[]`. `checkGuide` revisa la estructura y `assessTrap` lo que dice el motor
  (límites: `TRAP_MAX_COST` 150, `TRAP_FLOOR` −150, `TRAP_BEHIND` 80, `TRAP_WIN` 150). `trapLines` las convierte en líneas jugables.
  Como las partidas comentadas, no cuentan para el nivel: `guideFacts.json` no cambia.
- **Validador** (`validate-content.ts`): las mira con el motor; `--procs=3` limita los motores. Sin ejecutar todavía.
- **Frecuencias**: `node scripts/guide-stats.ts traps <id>` añade solo las posiciones de los cebos; `write` también las incluye. Sin ejecutar.
- **`maker.mjs`**: `trap(id, es, en, {...})`, y `save()` conserva las trampas ya escritas en el JSON. Sin ejecutar.
- **Pantalla**: `TrapParts.tsx` (lista y recorrido), pestaña «Trampas» en `OpeningGuide.tsx`, dirección `parte=t:<id>`, icono nuevo `trap`.
- **Repaso**: se guardan en el repertorio con `repId` `g:<guía>/t` (`TRAP_REP`, `isTrapRep`).
- **El cebo no es un fallo**: `findBait` (`src/content/baits.ts`) y `baitOf`, usados en la guía, el entrenador, «Defiende tu repertorio», el rival fuera del
  guion, «En tus partidas», la barra de la partida y el repaso tras analizar. La clasificación de jugadas no se toca.
- **Buscar candidatas**: `node scripts/guides/traps.ts <id> --min=40 --top=700` (con partidas) y `node scripts/guides/traps-hypo.ts <id> 110 9` (solo motor; lento,
  no se ha visto terminar).

## Cómo se añade una trampa
| Campo | Qué es |
|---|---|
| `after`, `bait` | Jugadas hasta el cebo, y el cebo |
| `best`, `cost` | La buena en ese momento y lo que pierde el cebo (centipeones). Solo en las tuyas |
| `text`, `arrow` | Por qué se pica; flecha opcional |
| `fall`, `win` | Si pica: el error y el castigo; qué se gana |
| `dodge`, `safe` | Si no pica: la mejor respuesta y cómo sigues (acaba en jugada tuya) |
| `theirs: true` | El cebo es del rival: `win` dice lo que pierdes tú, y no lleva `best` ni `cost` |

Orden: guía → `guide-stats.ts traps <id>` → `validate-content.ts --guides --guide=<id> --procs=3`.

## Datos ya medidos
**El ejemplo del usuario no funciona en su versión larga**: tras 7.Cf3 Cbd7 8.Ad3 Cb6 9.d5 Dxd5 10.Ag6+ Rxg6 11.Dxd5 el caballo de b6 (o el peón de c6) retoma la dama
y las blancas quedan a −7,5; además 9.d5 cuesta unos 2,7 peones. **La corta sí**: 7.Ad3 cuesta unos 0,5 (−2,5 frente a −2,0); si 7…Dxd4, 8.Ag6+ Rxg6 9.Dxd4 da +4,9.
Hay solo 18 partidas con 7.Ad3 y en ninguna picaron: decir que hay pocas. Si no pican, lo mejor es 7…c5 8.dxc5 Cc6. Otro momento por comprobar: tras 7…c5 8.dxc5 la columna
d queda abierta y, si no cuidan la dama de d8, 9.Ag6+ la gana.

Candidatas del buscador (`cuesta` en centipeones, «si no» = valor si no pican):

```
== alien: PONES
== alien: TE PONEN
  cuesta 7 · pican 89 de 571 · si no 3 (N5f3 Nbd7 Bc4 Qc7)
     e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 [h6]
       89 % Nxf7 → +180: Kxf7 Nf3 c5 Bc4+ e6
  cuesta 47 · pican 19 de 26 · si no -37 (Bc4 e6 c3 h6)
     e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 [g6]
       19 % Nxf7 → +194: Kxf7 Bc4+ Kg7 Nf3 c5
```
```
== alapin: PONES
  cuesta 13 · pican 32 de 68 · si no 24 (Bxf3 gxf3 Qxd4 Qxd4)
     e4 c5 c3 Nc6 d4 cxd4 cxd4 d5 exd5 Qxd5 Nf3 Bg4 [Nc3]
       32 % Qd8 → +341: d5 Bxf3 Qxf3 Nd4 Qd1
== alapin: TE PONEN
```
```
== antisiciliana: PONES
  cuesta 61 · pican 61 de 44 · si no 7 (Qg3 Nf6 Nc3 d5)
     e4 c5 d4 cxd4 Qxd4 Nc6 Qc3 [e5]
       30 % Bb5 → +583: Bb4 Be3 Bxc3+ Nxc3 d6
       32 % Nf3 → +529: Bb4 Bg5 Bxc3+ Nxc3 f6
  cuesta 48 · pican 36 de 91 · si no -47 (Nf3 exf4 Nc3 Nc6)
     e4 c5 f4 [e5]
       15 % f5 → +466: Qh4+ g3 Qxe4+ Qe2 Qxh1
       21 % fxe5 → +238: Qh4+ Ke2 Qxe4+ Kf2 Qd4+
  cuesta 36 · pican 21 de 42 · si no 32 (Qg3 d5 exd5 exd5)
     e4 c5 d4 cxd4 Qxd4 Nc6 Qc3 [e6]
       21 % Nf3 → +553: Bb4 Be3 Bxc3+ Nxc3 a6
  cuesta 21 · pican 15 de 62 · si no 14 (Be2 d5 d3 b5)
     e4 c5 Bc4 e6 f4 [a6]
       15 % f5 → +342: Qh4+ Kf1 d5 Nf3 Qxe4
== antisiciliana: TE PONEN
```
```
== berlinesa: PONES
  cuesta 91 · pican 20 de 45 · si no -42 (Qe2 Qe7 f4 Nxe4)
     e4 e5 Nf3 Nc6 Bb5 Nf6 Bxc6 dxc6 Nxe5 [Bc5]
       20 % d3 → +464: Qd4 Qe2 Qxe5 f4 Qe7
  cuesta 27 · pican 17 de 127 · si no -16 (Nbd2 Be6 O-O Qd6)
     e4 e5 Nf3 Nc6 Bb5 Nf6 Bxc6 dxc6 d3 [Bc5]
       17 % Nxe5 → +464: Qd4 Qe2 Qxe5 f4 Qe7
== berlinesa: TE PONEN
  cuesta -3 · pican 16 de 442 · si no 26 (Nd6 Nxe5 Be7 Bf1)
     e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 [Re1]
       16 % d5 → +384: d3 Bb4 c3 Nxf2 Bxc6+
```
```
== caro: PONES
  cuesta 13 · pican 14 de 42 · si no 66 (Nc3 Nf6 d3 exd3)
     e4 c6 Nf3 d5 Ne5 [dxe4]
       14 % Nxf7 → +427: Kxf7 Bc4+ Ke8 O-O Nf6
  cuesta 70 · pican 13 de 67 · si no -26 (c3 e5 d4 e4)
     e4 c6 Bc4 d5 exd5 cxd5 Bb3 [a5]
       13 % d4 → +518: a4 Bxd5 Qxd5 Nf3 Qe6+
  cuesta 8 · pican 13 de 61 · si no -1 (Bd3 Bxd3 Qxd3 h6)
     e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng5 [Nf6]
       13 % Nxf7 → +214: Kxf7 Nf3 Ke8 Bc4 Na6
  cuesta -3 · pican 13 de 46 · si no 54 (g4 Bg6 Nc3 Nf6)
     e4 c6 Nf3 d5 d4 dxe4 Ng5 [Bf5]
       13 % Nxf7 → +341: Kxf7 g4 Bg6 h4 h5
  cuesta 4 · pican 13 de 40 · si no 95 (Qe2 Bg4 Nf3 Rc8)
     e4 c6 Bc4 d5 exd5 cxd5 Bb5 Nc6 Qf3 [Nf6]
       13 % Nh3 → +253: e5 d3 Be7 O-O O-O
== caro: TE PONEN
  cuesta 4 · pican 56 de 147 · si no -48 (Nd7 Bc4 e6 O-O)
     e4 c6 Nf3 d5 d3 dxe4 Ng5 exd3 [Bxd3]
       37 % Nf6 → +227: Nxf7 Qa5+ Bd2 Qd5 Nxh8
       19 % h6 → +718: Nxf7 Qxd3 Qxd3 Kxf7 O-O
  cuesta 31 · pican 20 de 45 · si no -37 (Bxf3 Qxf3 Nxd4 Qg3)
     e4 c6 Nf3 d5 exd5 cxd5 d4 Nc6 Bd3 Bg4 [O-O]
       20 % Nxd4 → +574: Nxd4 Bxd1 Bb5+ Qd7 Bxd7+
  cuesta 7 · pican 20 de 722 · si no 34 (h5 Bd3 Bxd3 Qxd3)
     e4 c6 d4 d5 e5 Bf5 [h4]
       20 % e6 → +380: g4 Be4 f3 Bxc2 Qxc2
  cuesta 20 · pican 15 de 150 · si no 7 (e6 d4 Bd6 Bb5+)
     e4 c6 Nf3 d5 exd5 cxd5 [Ne5]
       15 % Bf5 → +185: Bb5+ Bd7 Qh5 g6 Nxd7
```
```
== contra-alfil: PONES
  cuesta 142 · pican 41 de 49 · si no -90 (Nf3 c6 d3 Nc5)
     e4 e5 Bc4 Nf6 Nf3 Nxe4 Nxe5 [Qf6]
       29 % Bxf7 → +249: Kd8 O-O Qxe5 d4 Qf5
       12 % Qf3 → +389: Qxe5 d4 Qxd4 Qxf7+ Kd8
  cuesta 3 · pican 27 de 192 · si no 49 (Be2 Bd6 Nf3 c5)
     e4 e5 Bc4 Nf6 Nf3 Nxe4 Nxe5 [d5]
       15 % Bd3 → +380: Qe7 Qe2 Qxe5 f3 f5
       13 % Nxf7 → +468: Qe7 Bb5+ c6 Nxh8 Nc3+
  cuesta 79 · pican 20 de 74 · si no -27 (Bxf7+ Kd8 d4 d6)
     e4 e5 Bc4 Nf6 Nf3 Nxe4 Nxe5 [Qe7]
       20 % Nxf7 → +572: Ng3+ Be2 Nxe2 Nd6+ Qxd6
  cuesta 66 · pican 16 de 43 · si no 403 (d4 Qe7 dxe5 Nxe5)
     e4 e5 Bc4 Nf6 Bxf7 Kxf7 Nf3 [Nc6]
       16 % Ng5 → +575: Kg8 Nc3 d6 Nf3 h5
  cuesta 22 · pican 14 de 96 · si no 37 (d3 O-O Bg5 Be7)
     e4 e5 Bc4 Nf6 Qf3 Nc6 c3 [Bc5]
       14 % g4 → +244: d5 Bxd5 Ne7 Bb3 Bxg4
== contra-alfil: TE PONEN
  cuesta 64 · pican 16 de 81 · si no -76 (d5 Nxe5 Bc5 Nc3)
     e4 e5 Bc4 Nf6 Nf3 Nxe4 [Qe2]
       16 % Nf6 → +243: Nxe5 Qe7 Bxf7+ Kd8 Bb3
  cuesta 34 · pican 14 de 4222 · si no -24 (Nxe4 d3 Nf6 Nxe5)
     e4 e5 Bc4 Nf6 [Nf3]
       14 % Bc5 → +170: Nxe5 O-O d4 Be7 Qe2
```
```
== contra-alien: PONES
== contra-alien: TE PONEN
  cuesta -3 · pican 14 de 428 · si no -188 (c5 Bc4+ e6 Ne5+)
     e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7 Kxf7 [Nf3]
       14 % Bg4 → +481: Ne5+ Ke8 Nxg4 Qd5 Ne3
```
```
== contra-escoces: PONES
  cuesta 63 · pican 28 de 54 · si no -63 (Qxd4 Qf6 e5 Qb6)
     e4 e5 Nf3 Nc6 d4 exd4 Bc4 [Na5]
       28 % Bxf7 → +156: Kxf7 Qxd4 Ne7 Nc3 Ke8
  cuesta 43 · pican 19 de 202 · si no -38 (O-O Be7 Bf4 d5)
     e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 e5 [Ng4]
       19 % Bxf7 → +158: Kxf7 Ng5+ Ke8 Qxg4 d6
== contra-escoces: TE PONEN
```

`contra-danes`, `contra-evans` y `contra-morra`: buscadas, sin candidatas con datos. Faltan de `contra-rey` en adelante (`.cache/traps/ids.txt`).

## Qué falta, en orden
1. Traducir al inglés los textos nuevos de la interfaz (`src/i18n/en/openingGuide.ts`) y añadir `trap` donde haga falta en `/?v=kit`.
2. Escribir las trampas del Alien (y su lado contrario en `contra-alien`), sus frecuencias, pasar el validador y mirar la pantalla.
3. «Poner trampas» del buscador (`FindOpening.tsx`): lista de trampas que abra `parte=t:<id>`, con un índice ligero generado (`trapIndex.json`) y su prueba.
4. Tests: `checkGuide`, `assessTrap`, `trapLines`, `followBook`, `slipOfGame`, `findBait`, y una prueba de Playwright.
5. Terminar la búsqueda y escribir las demás guías por grupos, en español e inglés, con las trampas clásicas además de las candidatas. `abierta`, `dragon` y
   `najdorf`, al final, trayendo antes `main`.
6. Comprobar: tipos, lint, Vitest, validador, Playwright en otro puerto y 375 px en los dos temas y modos.
7. Completar este documento para quien junta, con el paso del tutorial (borrador: «Pon trampas. En «Trampas» ves el cebo, qué ganas si pican y qué te cuesta si no.»).

La `.cache` de esta copia ya tiene la muestra enlazada y las partidas de las guías copiadas.
