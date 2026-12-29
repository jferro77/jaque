# Catálogo de aperturas que faltan — BORRADOR, trabajo en pausa (2026-12-29)

**Estado:** 226 guías previstas en 51 tandas y 13 oleadas de 4. La lista, las partidas y el reparto están medidos; 98 de 226 guías tienen ya la cifra del motor.

## Qué falta y cómo seguir
1. Terminar el motor: `node .cache/cat/eval.ts` (2 motores, unos minutos; sigue donde se quedó).
2. `node .cache/cat/doc.mjs ver`: resumen, choques entre tandas de la misma oleada y nombres ECO sin guía. Está sin probar entero: revisarlo.
3. Escribir la versión final: cómo leer las tablas, reglas para ir en paralelo (ficheros comunes, no repetir posiciones), las tandas y el apéndice «dónde va cada nombre ECO».
4. Mirar qué deja hecho la 6h (jugar sin c4) antes de dar por buenas `contra-sistemas-cf6`, `contra-colle` y `contra-londres`.
5. Revisar, quitar este aviso, commit e informe final.

**Dónde está todo:** las fuentes van en `docs/catalogo/` (copia de `.cache/cat/`, que es donde se ejecutan): `cat.txt` es la lista de guías y `tandas.txt` el reparto. Las partidas ya extraídas (`g0.txt`…`g5.txt`, 1.810.772 partidas, media 1000–1900) solo están en la `.cache/cat/` de esta copia; si se pierden, `dump.ts` las rehace en unos minutos. `docs/catalogo/` se borra al terminar.

**Criterios:** una guía solo enseña una jugada por posición, así que las alternativas propias van en guías distintas y las del rival, dentro de la misma. Tamaño: completa 1, corta 0,4, defensa 0,2. «Fiable»: lo que cuesta frente al inicio (+0,35): hasta 0,6 peones sí, hasta 1,2 regular, más no. «De trampas»: porcentaje de partidas ganadas en 12 jugadas o menos (lo normal es 4,0 % con blancas y 2,9 % con negras).

## Tandas (provisional)

### Oleada 1

**T1. Francesa** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Francesa | `francesa` | Negras | 1.e4 e6 | 105.928 | Sí (+0,4) | No (2,5 %) | Completa |
| Contra la Francesa: Avance | `contra-francesa` | Blancas | 1.e4 e6 2.d4 d5 3.e5 | 17.895 | Sí (+0,4) | No (2,4 %) | Completa |
| Gambito Milner-Barry | `milner-barry` | Blancas | 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Cc6 5.Cf3 Db6 6.Ad3 | 714 | Sí (+0,3) | Algo (4,1 %) | Corta |
| Francesa: Cambio | `francesa-cambio` | Blancas | 1.e4 e6 2.d4 d5 3.exd5 | 10.625 | Sí (+0,1) | No (2,0 %) | Corta |


**T2. Escandinava** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Contra la Escandinava | `contra-escandinava` | Blancas | 1.e4 d5 2.exd5 | 81.014 | Sí (+0,6) | No (3,8 %) | Completa |
| Escandinava moderna (2…Cf6) | `escandinava-cf6` | Negras | 1.e4 d5 2.exd5 Cf6 | 16.181 | Sí (+0,6) | No (3,5 %) | Completa |
| Gambito Islandés y Portugués | `islandes` | Negras | 1.e4 d5 2.exd5 Cf6 3.c4 e6 *(y 1 más)* | 1.663 | Sí (+0,7) | Sí (5,2 %) | Corta |
| Gambito Blackburne de la Escandinava (2…c6) | `gambito-blackburne` | Negras | 1.e4 d5 2.exd5 c6 | 3.391 | Sí (+0,8) | No (3,0 %) | Corta |

- **Depende de**: `escandinava` (ya hecha o en marcha).
- **No contradecir a**: `escandinava`.

**T3. Pirc y Moderna** (tamaño 3,0)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Pirc | `pirc` | Negras | 1.e4 d6 2.d4 Cf6 | 11.314 | Sí (+0,4) | No (3,0 %) | Completa |
| Moderna | `moderna` | Negras | 1.e4 g6 *(y 1 más)* | 49.460 | Sí (+0,5) | No (1,9 %) | Completa |
| Contra la Pirc y la Moderna | `contra-pirc` | Blancas | 1.e4 d6 *(y 1 más)* | 73.898 | Sí (+0,5) | No (2,9 %) | Completa |

- **No contradecir a**: `pirc-checa` (T45), `hipopotamo` (T45), `leon` (T9).

**T4. Contra el Londres, Jobava y Veresov** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Contra el Londres | `contra-londres` | Negras | 1.d4 d5 2.Af4 *(y 4 más)* | 60.125 | Pendiente (sin medir) | No (1,8 %) | Completa |
| Jobava-Londres | `jobava` | Blancas | 1.d4 d5 2.Cc3 Cf6 3.Af4 *(y 5 más)* | 17.703 | Pendiente (sin medir) | Algo (5,2 %) | Completa |
| Contra el Jobava y la Veresov | `contra-jobava` | Negras | 1.d4 d5 2.Cc3 | 19.873 | Pendiente (sin medir) | No (2,8 %) | Corta |
| Veresov | `veresov` | Blancas | 1.d4 d5 2.Cc3 Cf6 3.Ag5 | 1.486 | Pendiente (sin medir) | No (2,7 %) | Corta |

- **No contradecir a**: `londres`.

### Oleada 2

**T5. Defensas raras a 1.d4** (tamaño 2,6)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Contra las defensas raras a 1.d4 | `contra-raras-d4` | Blancas | 1.d4 b6 *(y 17 más)* | 71.128 | Pendiente (sin medir) | No (2,7 %) | Completa |
| Tango y Mikenas (…Cc6 contra 1.d4) | `tango` | Negras | 1.d4 Cc6 *(y 1 más)* | 4.433 | Pendiente (sin medir) | No (2,6 %) | Corta |
| Defensa Wade (…d6 y …Ag4) | `wade` | Negras | 1.d4 d6 2.Cf3 Ag4 *(y 2 más)* | 15.900 | Pendiente (sin medir) | No (2,0 %) | Corta |
| Defensa Polaca (1…b5) | `defensa-polaca` | Negras | 1.d4 b5 *(y 1 más)* | 760 | Pendiente (sin medir) | No (3,6 %) | Corta |
| India Antigua | `india-antigua` | Negras | 1.d4 Cf6 2.c4 d6 *(y 1 más)* | 4.092 | Pendiente (sin medir) | No (2,0 %) | Corta |

- **No contradecir a**: `defensa-inglesa` (T28), `canguro` (T28).

**T6. Alfil y Vienesa** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Vienesa (con 3.Ac4) | `vienesa` | Blancas | 1.e4 e5 2.Cc3 | 35.626 | Sí (+0,1) | No (4,3 %) | Completa |
| Apertura del Alfil | `alfil` | Blancas | 1.e4 e5 2.Ac4 | 57.680 | Sí (+0,0) | Sí (6,2 %) | Completa |
| Gambito Urusov | `urusov` | Blancas | 1.e4 e5 2.Ac4 Cf6 3.d4 | 1.180 | Sí (−0,1) | Sí (12,0 %) | Corta |
| Contragambito Calabrés | `calabres` | Negras | 1.e4 e5 2.Ac4 f5 | 475 | Sí (+0,9) | Sí (4,4 %) | Corta |

- **No contradecir a**: `contra-vienesa`, `contra-alfil`.

**T7. Colle y Stonewall** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Colle | `colle` | Blancas | 1.d4 d5 2.Cf3 Cf6 3.e3 *(y 3 más)* | 32.538 | Pendiente (sin medir) | No (2,4 %) | Completa |
| Contra el Colle, el Stonewall y otros sistemas con 1…d5 | `contra-colle` | Negras | 1.d4 d5 2.e3 *(y 11 más)* | 39.048 | Pendiente (sin medir) | No (1,9 %) | Completa |
| Colle-Zukertort (con b3) | `colle-zukertort` | Blancas | 1.d4 d5 2.Cf3 Cf6 3.e3 e6 4.Ad3 c5 5.b3 | 220 | Pendiente (sin medir) | No (1,8 %) | Corta |
| Ataque Stonewall | `stonewall` | Blancas | 1.d4 d5 2.e3 Cf6 3.Ad3 *(y 1 más)* | 3.775 | Pendiente (sin medir) | Algo (1,8 %) | Corta |


**T8. Petrov** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Petrov | `petrov` | Negras | 1.e4 e5 2.Cf3 Cf6 | 30.722 | Sí (+0,4) | Sí (5,5 %) | Completa |
| Contra la Petrov | `contra-petrov` | Blancas | 1.e4 e5 2.Cf3 Cf6 3.Cxe5 | 8.863 | Sí (+0,3) | Sí (6,7 %) | Completa |
| Gambito Cochrane | `cochrane` | Blancas | 1.e4 e5 2.Cf3 Cf6 3.Cxe5 d6 4.Cxf7 | 147 | Regular (−0,6) | Sí (11,6 %) | Corta |


### Oleada 3

**T9. Philidor** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Philidor | `philidor` | Negras | 1.e4 e5 2.Cf3 d6 *(y 1 más)* | 54.768 | Sí (+0,6) | No (2,2 %) | Completa |
| Contra la Philidor | `contra-philidor` | Blancas | 1.e4 e5 2.Cf3 d6 3.d4 | 15.967 | Sí (+0,5) | No (3,6 %) | Completa |
| Contragambito Philidor | `contragambito-philidor` | Negras | 1.e4 e5 2.Cf3 d6 3.d4 f5 *(y 1 más)* | 789 | No (+1,8) | Algo (2,4 %) | Corta |
| Defensa del León | `leon` | Negras | 1.e4 d6 2.d4 Cf6 3.Cc3 Cbd7 | 621 | Sí (+0,9) | No (2,6 %) | Corta |

- **No contradecir a**: `contra-pirc` (T3).

**T10. Inglesa** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Inglesa | `inglesa` | Blancas | 1.c4 | 45.919 | Pendiente (sin medir) | No (2,8 %) | Completa |
| Contra la Inglesa | `contra-inglesa` | Negras | 1.c4 | 45.919 | Pendiente (sin medir) | No (2,1 %) | Completa |
| Inglesa simétrica | `inglesa-simetrica` | Blancas | 1.c4 c5 | 4.576 | Pendiente (sin medir) | No (2,0 %) | Corta |
| Inglesa: Ataque Mikenas | `mikenas-inglesa` | Blancas | 1.c4 Cf6 2.Cc3 e6 3.e4 | 260 | Pendiente (sin medir) | Algo (5,8 %) | Corta |


**T11. Contra la Escocesa y los Cuatro Caballos** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Contra la Escocesa | `contra-escocesa` | Negras | 1.e4 e5 2.Cf3 Cc6 3.d4 | 44.816 | Sí (+0,2) | No (3,2 %) | Completa |
| Contra los Cuatro Caballos | `contra-cuatro-caballos` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Cc3 | 31.311 | Sí (+0,1) | No (3,0 %) | Completa |
| Gambito Irlandés | `irlandes` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.Cxe5 | 150 | Pendiente (sin medir) | Algo (4,0 %) | Corta |

- **No contradecir a**: `escocesa`, `cuatro-caballos` (T13), `cuatro-caballos-escocesa` (T13), `doscaballos`.

**T12. Englund y Budapest** (tamaño 2,6)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Gambito Englund | `englund` | Negras | 1.d4 e5 | 32.727 | Pendiente (sin medir) | Sí (5,6 %) | Corta |
| Gambito Hartlaub-Charlick (Englund con …d6) | `hartlaub` | Negras | 1.d4 e5 2.dxe5 d6 | 5.888 | Pendiente (sin medir) | Algo (3,2 %) | Corta |
| Gambito Soller (Englund con …f6) | `soller` | Negras | 1.d4 e5 2.dxe5 f6 | 1.799 | Pendiente (sin medir) | Sí (4,9 %) | Corta |
| Contra el Gambito Englund | `contra-englund` | Blancas | 1.d4 e5 2.dxe5 | 20.792 | Pendiente (sin medir) | No (5,2 %) | Corta |
| Gambito Budapest | `budapest` | Negras | 1.d4 Cf6 2.c4 e5 | 1.604 | Pendiente (sin medir) | Sí (6,1 %) | Corta |
| Gambito Fajarowicz | `fajarowicz` | Negras | 1.d4 Cf6 2.c4 e5 3.dxe5 Ce4 | 135 | Pendiente (sin medir) | Sí (11,9 %) | Corta |
| Contra el Budapest | `contra-budapest` | Blancas | 1.d4 Cf6 2.c4 e5 | 1.604 | Pendiente (sin medir) | No (3,2 %) | Defensa |


### Oleada 4

**T13. Cuatro Caballos** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Cuatro Caballos: Española | `cuatro-caballos` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.Cc3 | 31.311 | Sí (+0,1) | No (3,8 %) | Completa |
| Cuatro Caballos: Escocesa | `cuatro-caballos-escocesa` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.Cc3 Cf6 4.d4 | 5.256 | Pendiente (sin medir) | No (3,9 %) | Corta |
| Gambito Belgrado | `belgrado` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.Cc3 Cf6 4.d4 exd4 5.Cd5 | 93 | Pendiente (sin medir) | Algo (pocos datos) | Corta |
| Cuatro Caballos: Glek (4.g3) | `glek` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.Cc3 Cf6 4.g3 | 312 | Pendiente (sin medir) | No (2,2 %) | Corta |
| Gambito Halloween | `halloween` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.Cc3 Cf6 4.Cxe5 | 779 | Pendiente (sin medir) | Sí (6,5 %) | Corta |
| Contra el Gambito Halloween | `contra-halloween` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Cc3 Cf6 4.Cxe5 | 779 | Pendiente (sin medir) | No (3,5 %) | Defensa |

- **No contradecir a**: `contra-cuatro-caballos` (T11).

**T14. Albin, Chigorin y respuestas raras** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Contra las respuestas raras al Gambito de Dama | `contra-raras-gd` | Blancas | 1.d4 d5 2.c4 Cf6 *(y 9 más)* | 21.093 | Pendiente (sin medir) | No (3,5 %) | Completa |
| Defensa Chigorin | `chigorin` | Negras | 1.d4 d5 2.c4 Cc6 | 2.431 | Pendiente (sin medir) | No (4,0 %) | Corta |
| Defensa Báltica (2…Af5) | `baltica` | Negras | 1.d4 d5 2.c4 Af5 | 2.916 | Pendiente (sin medir) | No (2,7 %) | Corta |
| Defensa Austriaca (2…c5) | `austriaca` | Negras | 1.d4 d5 2.c4 c5 | 1.610 | Pendiente (sin medir) | No (2,8 %) | Corta |
| Contragambito Albin | `albin` | Negras | 1.d4 d5 2.c4 e5 | 2.407 | Pendiente (sin medir) | Sí (5,4 %) | Corta |
| Contra el Albin | `contra-albin` | Blancas | 1.d4 d5 2.c4 e5 | 2.407 | Pendiente (sin medir) | No (3,8 %) | Defensa |


**T15. Rossolimo y otras antisicilianas** (tamaño 3,0)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Rossolimo y Moscú (3.Ab5) | `rossolimo` | Blancas | 1.e4 c5 2.Cf3 Cc6 3.Ab5 *(y 1 más)* | 6.008 | Sí (+0,3) | No (2,2 %) | Completa |
| Contra la Rossolimo y la Moscú | `contra-rossolimo` | Negras | 1.e4 c5 2.Cf3 Cc6 3.Ab5 *(y 1 más)* | 6.008 | Sí (+0,3) | No (2,0 %) | Corta |
| Ataque Bowdler (2.Ac4) | `bowdler` | Blancas | 1.e4 c5 2.Ac4 | 20.118 | Sí (−0,0) | No (3,0 %) | Corta |
| Siciliana Chekhover (4.Dxd4) | `chekhover` | Blancas | 1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Dxd4 | 663 | Sí (+0,1) | No (2,0 %) | Corta |
| Gambito del Ala contra la Siciliana | `ala-siciliana` | Blancas | 1.e4 c5 2.b4 | 1.333 | Regular (−0,3) | Algo (3,8 %) | Corta |
| Siciliana con 2.b3 | `siciliana-b3` | Blancas | 1.e4 c5 2.b3 | 705 | Sí (−0,1) | No (3,5 %) | Corta |

- **No contradecir a**: `antisiciliana`, `najdorf`, `dragon`.

**T16. Gambito de Dama Aceptado** (tamaño 2,0)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Gambito de Dama Aceptado | `aceptado` | Negras | 1.d4 d5 2.c4 dxc4 | 18.667 | Pendiente (sin medir) | No (2,7 %) | Completa |
| Contra el Gambito de Dama Aceptado | `contra-aceptado` | Blancas | 1.d4 d5 2.c4 dxc4 | 18.667 | Pendiente (sin medir) | No (4,8 %) | Completa |


### Oleada 5

**T17. Defensas raras a 1.e4** (tamaño 3,0)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Defensa Nimzowitsch (1…Cc6) | `nimzowitsch` | Negras | 1.e4 Cc6 | 16.568 | Sí (+0,3) | No (3,2 %) | Completa |
| Defensa Owen (1…b6) | `owen` | Negras | 1.e4 b6 | 21.879 | Sí (+0,8) | No (2,3 %) | Completa |
| Contra las defensas raras a 1.e4 | `contra-raras-e4` | Blancas | 1.e4 Cc6 *(y 12 más)* | 54.835 | Sí (+0,3) | No (3,8 %) | Completa |

- **No contradecir a**: `san-jorge` (T25), `borg` (T25), `duras` (T25).

**T18. Primeras jugadas raras** (tamaño 2,2)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Van Geet (1.Cc3) | `van-geet` | Blancas | 1.Cc3 | 7.411 | Pendiente (sin medir) | Algo (3,9 %) | Corta |
| Grob (1.g4) | `grob` | Blancas | 1.g4 | 5.376 | Pendiente (sin medir) | Sí (7,9 %) | Corta |
| Apertura Benko o Húngara (1.g3) | `fianchetto-rey` | Blancas | 1.g3 | 21.077 | Pendiente (sin medir) | No (2,6 %) | Corta |
| Contra las primeras jugadas raras | `contra-raras-1` | Negras | 1.e3 *(y 12 más)* | 85.178 | Pendiente (sin medir) | No (3,6 %) | Completa |


**T19. Bird** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Bird (1.f4) | `bird` | Blancas | 1.f4 | 18.621 | Pendiente (sin medir) | No (2,7 %) | Completa |
| Contra la Bird | `contra-bird` | Negras | 1.f4 | 18.621 | Pendiente (sin medir) | No (2,9 %) | Corta |
| Gambito From | `from` | Negras | 1.f4 e5 | 1.465 | Pendiente (sin medir) | Sí (7,6 %) | Corta |
| Contra el Gambito From | `contra-from` | Blancas | 1.f4 e5 | 1.465 | Pendiente (sin medir) | No (5,5 %) | Defensa |
| Gambito Williams | `williams` | Blancas | 1.f4 d5 2.e4 | 559 | Pendiente (sin medir) | Algo (3,9 %) | Corta |


**T20. Contra la Caro-Kann** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Contra la Caro-Kann: Avance | `contra-caro` | Blancas | 1.e4 c6 2.d4 d5 3.e5 | 17.839 | Sí (+0,3) | No (2,7 %) | Completa |
| Ataque Panov | `panov` | Blancas | 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 *(y 1 más)* | 3.803 | Sí (+0,2) | No (4,3 %) | Completa |
| Caro-Kann con 3…c5 contra el Avance | `caro-c5` | Negras | 1.e4 c6 2.d4 d5 3.e5 c5 | 5.415 | Sí (+0,3) | No (1,9 %) | Corta |
| Caro-Kann: Fantasía (3.f3) | `fantasia` | Blancas | 1.e4 c6 2.d4 d5 3.f3 | 1.280 | Sí (+0,2) | Algo (4,3 %) | Corta |

- **No contradecir a**: `caro`.

### Oleada 6

**T21. 1.b3 y 1.b4** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Nimzo-Larsen (1.b3) | `larsen` | Blancas | 1.b3 | 18.248 | Pendiente (sin medir) | No (3,5 %) | Completa |
| Contra 1.b3 | `contra-larsen` | Negras | 1.b3 | 18.248 | Pendiente (sin medir) | No (2,1 %) | Corta |
| Apertura Polaca u Orangután (1.b4) | `polaca` | Blancas | 1.b4 | 8.605 | Pendiente (sin medir) | Sí (6,0 %) | Corta |
| Contra 1.b4 | `contra-polaca` | Negras | 1.b4 | 8.605 | Pendiente (sin medir) | No (2,7 %) | Defensa |
| Gambito Lisitsyn | `lisitsyn` | Blancas | 1.Cf3 f5 2.e4 | 140 | Pendiente (sin medir) | Sí (10,7 %) | Corta |

- **No contradecir a**: `contra-reti` (T38).

**T22. Eslava y Semieslava** (tamaño 3,0)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Contra la Eslava | `contra-eslava` | Blancas | 1.d4 d5 2.c4 c6 | 15.979 | Pendiente (sin medir) | No (2,3 %) | Completa |
| Semieslava | `semieslava` | Negras | 1.d4 d5 2.c4 e6 3.Cc3 c6 *(y 4 más)* | 5.567 | Pendiente (sin medir) | No (1,1 %) | Completa |
| Contra la Semieslava | `contra-semieslava` | Blancas | 1.d4 d5 2.c4 e6 3.Cc3 c6 *(y 3 más)* | 4.960 | Pendiente (sin medir) | No (1,2 %) | Completa |

- **Depende de**: `eslava` (ya hecha o en marcha).
- **No contradecir a**: `eslava`.

**T23. Cerrada y Grand Prix** (tamaño 3,0)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Siciliana Cerrada | `cerrada` | Blancas | 1.e4 c5 2.Cc3 | 13.288 | Sí (+0,3) | No (2,3 %) | Completa |
| Ataque Grand Prix | `grand-prix` | Blancas | 1.e4 c5 2.f4 *(y 4 más)* | 10.923 | Sí (−0,1) | No (2,1 %) | Completa |
| Contra la Cerrada y el Grand Prix | `contra-cerrada` | Negras | 1.e4 c5 2.Cc3 | 13.288 | Sí (+0,3) | No (2,0 %) | Completa |


**T24. Benoni** (tamaño 3,2)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Benoni moderna | `benoni` | Negras | 1.d4 Cf6 2.c4 c5 3.d5 e6 *(y 2 más)* | 742 | Pendiente (sin medir) | No (1,9 %) | Completa |
| Contra las Benoni | `contra-benoni` | Blancas | 1.d4 c5 2.d5 *(y 1 más)* | 4.650 | Pendiente (sin medir) | No (3,1 %) | Completa |
| Benoni antigua (1…c5) | `benoni-antigua` | Negras | 1.d4 c5 | 13.275 | Pendiente (sin medir) | No (3,5 %) | Corta |
| Benoni checa | `benoni-checa` | Negras | 1.d4 Cf6 2.c4 c5 3.d5 e5 *(y 1 más)* | 369 | Pendiente (sin medir) | No (0,8 %) | Corta |
| Benoni de la Serpiente | `benoni-serpiente` | Negras | 1.d4 Cf6 2.c4 c5 3.d5 e6 4.Cc3 exd5 5.cxd5 Ad6 | 32 | Pendiente (sin medir) | No (pocos datos) | Corta |


### Oleada 7

**T25. Alekhine y defensas de sorpresa** (tamaño 3,2)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Alekhine | `alekhine` | Negras | 1.e4 Cf6 | 13.375 | Sí (+0,6) | No (3,2 %) | Completa |
| Contra la Alekhine | `contra-alekhine` | Blancas | 1.e4 Cf6 2.e5 | 5.687 | Sí (+0,5) | No (4,1 %) | Completa |
| Defensa San Jorge (1…a6) | `san-jorge` | Negras | 1.e4 a6 | 3.283 | Sí (+0,6) | No (1,9 %) | Corta |
| Defensa Borg (1…g5) | `borg` | Negras | 1.e4 g5 *(y 1 más)* | 2.188 | No (+2,0) | Sí (9,0 %) | Corta |
| Gambito Duras (1…f5) | `duras` | Negras | 1.e4 f5 | 2.029 | No (+1,6) | Algo (3,0 %) | Corta |

- **No contradecir a**: `contra-raras-e4` (T17).

**T26. Española con negras** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Española cerrada con negras | `espanola-cerrada` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ab5 a6 | 7.757 | Pendiente (sin medir) | No (2,2 %) | Completa |
| Española: Steinitz (…d6) | `steinitz` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ab5 d6 *(y 1 más)* | 10.507 | Pendiente (sin medir) | No (1,4 %) | Completa |
| Española: Cambio | `espanola-cambio` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.Ab5 a6 4.Axc6 | 3.562 | Pendiente (sin medir) | No (5,1 %) | Corta |

- **No contradecir a**: `espanola`.

**T27. Fegatello y Dos Caballos** (tamaño 2,6)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Ataque Fegatello (4.Cg5) | `fegatello` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.Ac4 Cf6 4.Cg5 | 10.438 | Pendiente (sin medir) | Sí (13,0 %) | Completa |
| Contraataque Traxler | `traxler` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ac4 Cf6 4.Cg5 Ac5 | 1.092 | Pendiente (sin medir) | Sí (12,9 %) | Corta |
| Dos Caballos: Fritz (5…Cd4) | `fritz` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ac4 Cf6 4.Cg5 d5 5.exd5 Cd4 | 857 | Pendiente (sin medir) | Sí (12,8 %) | Corta |
| Dos Caballos: Ulvestad (5…b5) | `ulvestad` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ac4 Cf6 4.Cg5 d5 5.exd5 b5 | 430 | Pendiente (sin medir) | Algo (4,2 %) | Corta |
| Ataque Max Lange | `max-lange` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.Ac4 Cf6 4.d4 exd4 5.O-O | 617 | Pendiente (sin medir) | Algo (5,8 %) | Corta |

- **No contradecir a**: `doscaballos`, `contra-escoces`.

**T28. Holandesa Stonewall y …e6** (tamaño 2,2)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Holandesa: Stonewall | `holandesa-stonewall` | Negras | 1.d4 f5 2.c4 e6 *(y 5 más)* | 2.063 | Pendiente (sin medir) | No (1,5 %) | Completa |
| Holandesa clásica (con …d6) | `holandesa-clasica` | Negras | 1.d4 f5 2.c4 Cf6 3.g3 e6 4.Ag2 Ae7 5.Cf3 O-O 6.O-O d6 *(y 2 más)* | 138 | Pendiente (sin medir) | No (0,7 %) | Corta |
| Defensa Inglesa (…b6) | `defensa-inglesa` | Negras | 1.d4 b6 *(y 2 más)* | 9.769 | Pendiente (sin medir) | No (2,1 %) | Corta |
| Defensa Canguro | `canguro` | Negras | 1.d4 e6 2.c4 Ab4 | 346 | Pendiente (sin medir) | No (2,0 %) | Corta |

- **No contradecir a**: `contra-holandesa` (T31), `contra-raras-d4` (T5).

### Oleada 8

**T29. Torre, Barry y Blackmar-Diemer** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Ataque Torre | `torre` | Blancas | 1.d4 d5 2.Cf3 Cf6 3.Ag5 *(y 2 más)* | 2.300 | Pendiente (sin medir) | No (2,4 %) | Completa |
| Ataque Barry | `barry` | Blancas | 1.d4 Cf6 2.Cf3 g6 3.Cc3 | 712 | Pendiente (sin medir) | Algo (1,5 %) | Corta |
| Gambito Omega | `omega` | Blancas | 1.d4 Cf6 2.e4 | 602 | Pendiente (sin medir) | Algo (5,0 %) | Corta |
| Gambito Blackmar-Diemer | `blackmar-diemer` | Blancas | 1.d4 d5 2.e4 *(y 2 más)* | 10.205 | Pendiente (sin medir) | Sí (6,1 %) | Corta |
| Contra el Blackmar-Diemer | `contra-blackmar` | Negras | 1.d4 d5 2.e4 *(y 1 más)* | 10.072 | Pendiente (sin medir) | Sí (4,8 %) | Defensa |

- **No contradecir a**: `contra-trompowsky` (T41), `contra-sistemas-cf6` (T41).

**T30. Centro y dama temprana** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Apertura del Centro | `centro` | Blancas | 1.e4 e5 2.d4 exd4 3.Dxd4 | 8.785 | Sí (−0,2) | No (3,9 %) | Corta |
| Contra la Apertura del Centro | `contra-centro` | Negras | 1.e4 e5 2.d4 | 33.922 | Sí (−0,1) | No (4,2 %) | Corta |
| Ataque del Pastor (2.Dh5) | `pastor` | Blancas | 1.e4 e5 2.Dh5 | 9.643 | Regular (−0,3) | Sí (9,6 %) | Corta |
| Ataque Napoleón (2.Df3) | `napoleon` | Blancas | 1.e4 e5 2.Df3 | 5.574 | Regular (−0,3) | Sí (7,5 %) | Corta |
| Contra la dama temprana (2.Dh5 y 2.Df3) | `contra-pastor` | Negras | 1.e4 e5 2.Dh5 *(y 1 más)* | 15.217 | Sí (−0,3) | Sí (6,2 %) | Corta |
| Gambito Halász-McDonnell | `halasz` | Blancas | 1.e4 e5 2.d4 exd4 3.f4 | 837 | Pendiente (sin medir) | Algo (4,4 %) | Corta |
| Contra las segundas jugadas raras de blancas | `contra-raras-e5` | Negras | 1.e4 e5 2.d3 *(y 16 más)* | 29.497 | Sí (−0,2) | No (4,1 %) | Corta |


**T31. Holandesa** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Holandesa: Leningrado | `holandesa` | Negras | 1.d4 f5 | 8.601 | Pendiente (sin medir) | No (1,9 %) | Completa |
| Contra la Holandesa | `contra-holandesa` | Blancas | 1.d4 f5 | 8.601 | Pendiente (sin medir) | No (3,3 %) | Completa |
| Gambito Staunton | `staunton` | Blancas | 1.d4 f5 2.e4 | 326 | Pendiente (sin medir) | Sí (8,6 %) | Corta |
| Ataque Hopton (2.Ag5) | `hopton` | Blancas | 1.d4 f5 2.Ag5 | 283 | Pendiente (sin medir) | Sí (11,7 %) | Corta |

- **No contradecir a**: `holandesa-stonewall` (T28).

**T32. Respuestas poco comunes a la Italiana y la Española** (tamaño 3,2)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Gambito Blackburne-Shilling | `shilling` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ac4 Cd4 | 3.813 | Pendiente (sin medir) | Sí (12,8 %) | Corta |
| Gambito Rousseau | `rousseau` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ac4 f5 | 2.972 | Pendiente (sin medir) | Sí (6,5 %) | Corta |
| Gambito Jerome | `jerome` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.Ac4 Ac5 4.Axf7+ | 245 | Pendiente (sin medir) | Sí (7,3 %) | Corta |
| Defensa Húngara (3…Ae7) | `hungara` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ac4 Ae7 | 2.775 | Pendiente (sin medir) | No (2,2 %) | Corta |
| Defensa París (3…d6) | `paris` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ac4 d6 | 8.338 | Pendiente (sin medir) | No (2,8 %) | Corta |
| Española: Bird (3…Cd4) | `bird-espanola` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ab5 Cd4 | 2.376 | Pendiente (sin medir) | Algo (4,0 %) | Corta |
| Española: Cozio (3…Cge7) | `cozio` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ab5 Cge7 | 2.472 | Pendiente (sin medir) | No (2,2 %) | Corta |
| Española: Smyslov (3…g6) | `smyslov-espanola` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ab5 g6 | 70 | Pendiente (sin medir) | No (pocos datos) | Corta |

- **No contradecir a**: `italiana`, `piano`, `espanola`.

### Oleada 9

**T33. Gambitos contra la Caro-Kann y la Escandinava** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Gambito Von Hennig | `von-hennig` | Blancas | 1.e4 c6 2.d4 d5 3.Cc3 dxe4 4.Ac4 | 250 | Regular (−0,5) | Sí (9,2 %) | Corta |
| Gambito Rasa-Studier | `rasa-studier` | Blancas | 1.e4 c6 2.d4 d5 3.Cc3 dxe4 4.f3 | 428 | Regular (−0,4) | Sí (7,2 %) | Corta |
| Ataque Hillbilly (2.Ac4) | `hillbilly` | Blancas | 1.e4 c6 2.Ac4 | 7.716 | Regular (−0,3) | Algo (2,9 %) | Corta |
| Gambito Ulises | `ulises` | Blancas | 1.e4 c6 2.d4 d5 3.Cf3 dxe4 4.Cg5 *(y 1 más)* | 273 | Pendiente (sin medir) | Algo (3,3 %) | Corta |
| Gambito Tennison | `tennison` | Blancas | 1.e4 d5 2.Cf3 *(y 1 más)* | 9.514 | No (−1,0) | Sí (9,7 %) | Corta |
| Gambito Leonhardt | `leonhardt` | Blancas | 1.e4 d5 2.exd5 Dxd5 3.Cc3 Da5 4.b4 | 657 | Pendiente (sin medir) | Sí (14,0 %) | Corta |

- **No contradecir a**: `caro`, `escandinava`.

**T34. Letón, Elefante, Ponziani y Göring** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Gambito Letón | `leton` | Negras | 1.e4 e5 2.Cf3 f5 | 2.263 | Regular (+1,5) | Algo (4,1 %) | Corta |
| Contra el Gambito Letón | `contra-leton` | Blancas | 1.e4 e5 2.Cf3 f5 | 2.263 | Sí (+1,5) | Sí (6,2 %) | Defensa |
| Gambito Elefante | `elefante` | Negras | 1.e4 e5 2.Cf3 d5 | 7.036 | Regular (+1,0) | Sí (6,8 %) | Corta |
| Contra el Gambito Elefante | `contra-elefante` | Blancas | 1.e4 e5 2.Cf3 d5 | 7.036 | Sí (+1,0) | No (5,5 %) | Defensa |
| Contra las segundas jugadas raras de negras | `contra-raras-cf3` | Blancas | 1.e4 e5 2.Cf3 f6 *(y 10 más)* | 23.502 | Sí (+2,0) | No (5,5 %) | Corta |
| Ponziani | `ponziani` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.c3 | 8.473 | Sí (−0,2) | Algo (3,9 %) | Corta |
| Contra la Ponziani | `contra-ponziani` | Negras | 1.e4 e5 2.Cf3 Cc6 3.c3 | 8.473 | Sí (−0,2) | No (2,5 %) | Defensa |
| Gambito Göring | `goring` | Blancas | 1.e4 e5 2.Cf3 Cc6 3.d4 exd4 4.c3 | 2.351 | Sí (−0,1) | Sí (6,6 %) | Corta |
| Contra el Gambito Göring | `contra-goring` | Negras | 1.e4 e5 2.Cf3 Cc6 3.d4 exd4 4.c3 | 2.351 | Sí (−0,1) | No (2,2 %) | Defensa |


**T35. Francesa con 3.Cc3** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Francesa con 3.Cc3 | `francesa-cc3` | Blancas | 1.e4 e6 2.d4 d5 3.Cc3 | 7.149 | Sí (+0,3) | No (4,1 %) | Completa |
| Francesa: Winawer | `winawer` | Negras | 1.e4 e6 2.d4 d5 3.Cc3 Ab4 | 1.312 | Sí (+0,6) | No (3,0 %) | Completa |
| Francesa: Rubinstein | `francesa-rubinstein` | Negras | 1.e4 e6 2.d4 d5 3.Cc3 dxe4 *(y 1 más)* | 2.304 | Sí (+0,5) | No (2,3 %) | Corta |

- **Depende de**: `francesa` (T1).

**T36. Dragón acelerado y Kalashnikov** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Dragón acelerado | `dragon-acelerado` | Negras | 1.e4 c5 2.Cf3 Cc6 3.d4 cxd4 4.Cxd4 g6 *(y 1 más)* | 6.509 | Sí (+0,5) | No (2,4 %) | Completa |
| Siciliana Kalashnikov | `kalashnikov` | Negras | 1.e4 c5 2.Cf3 Cc6 3.d4 cxd4 4.Cxd4 e5 | 3.215 | Sí (+0,6) | No (1,8 %) | Completa |
| Siciliana Löwenthal | `lowenthal` | Negras | 1.e4 c5 2.Cf3 Cc6 3.d4 cxd4 4.Cxd4 e5 5.Cb5 a6 | 163 | Sí (+0,7) | No (1,8 %) | Corta |

- **No contradecir a**: `abierta`.

### Oleada 10

**T37. Caro-Kann: más variantes** (tamaño 2,6)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Caro-Kann clásica con blancas (3.Cc3) | `caro-clasica` | Blancas | 1.e4 c6 2.d4 d5 3.Cc3 | 9.181 | Sí (+0,2) | No (4,4 %) | Completa |
| Caro-Kann: Dos Caballos | `caro-dos-caballos` | Blancas | 1.e4 c6 2.Cf3 d5 3.Cc3 | 3.495 | Sí (+0,4) | No (4,3 %) | Corta |
| Caro-Kann: Cambio con Ad3 | `caro-cambio` | Blancas | 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Ad3 | 1.796 | Sí (+0,2) | No (2,2 %) | Corta |
| Caro-Kann: Tartakower (5…exf6) | `caro-tartakower` | Negras | 1.e4 c6 2.d4 d5 3.Cc3 dxe4 4.Cxe4 Cf6 5.Cxf6 exf6 | 1.334 | Sí (+0,2) | No (1,6 %) | Corta |
| Caro-Kann: Bronstein-Larsen (5…gxf6) | `bronstein-larsen` | Negras | 1.e4 c6 2.d4 d5 3.Cc3 dxe4 4.Cxe4 Cf6 5.Cxf6 gxf6 | 73 | Sí (+0,8) | No (pocos datos) | Corta |

- **No contradecir a**: `caro`.

**T38. Réti e Indio de Rey** (tamaño 3,0)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Réti | `reti` | Blancas | 1.Cf3 d5 2.c4 | 2.576 | Pendiente (sin medir) | No (5,9 %) | Completa |
| Ataque Indio de Rey | `ataque-indio-rey` | Blancas | 1.Cf3 d5 2.g3 *(y 5 más)* | 8.828 | Pendiente (sin medir) | No (2,3 %) | Completa |
| Contra 1.Cf3 (Réti e Indio de Rey) | `contra-reti` | Negras | 1.Cf3 | 50.253 | Pendiente (sin medir) | No (2,4 %) | Completa |

- **No contradecir a**: `lisitsyn` (T21).

**T39. Española con negras: más variantes** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Española abierta | `espanola-abierta` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ab5 a6 4.Aa4 Cf6 5.O-O Cxe4 | 120 | Pendiente (sin medir) | No (0,8 %) | Corta |
| Gambito Marshall | `marshall` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ab5 a6 4.Aa4 Cf6 5.O-O Ae7 6.Te1 b5 7.Ab3 O-O | 198 | Pendiente (sin medir) | Algo (0,5 %) | Corta |
| Española: Arcángel (5…b5) | `arcangel` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ab5 a6 4.Aa4 Cf6 5.O-O b5 | 411 | Pendiente (sin medir) | No (0,7 %) | Corta |
| Española: Møller (5…Ac5) | `moller` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ab5 a6 4.Aa4 Cf6 5.O-O Ac5 | 241 | Pendiente (sin medir) | No (3,3 %) | Corta |
| Gambito Schliemann (Jaenisch) | `schliemann` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ab5 f5 | 692 | Pendiente (sin medir) | Algo (4,3 %) | Corta |
| Española clásica (3…Ac5) | `espanola-clasica` | Negras | 1.e4 e5 2.Cf3 Cc6 3.Ab5 Ac5 | 4.942 | Pendiente (sin medir) | No (3,9 %) | Corta |

- **Depende de**: `espanola-cerrada` (T26).
- **No contradecir a**: `espanola`.

**T40. Contra la India de Rey y la Grünfeld** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Contra la India de Rey | `contra-indiarey` | Blancas | 1.d4 Cf6 2.c4 g6 3.Cc3 Ag7 4.e4 | 2.841 | Pendiente (sin medir) | No (1,6 %) | Completa |
| Contra la Grünfeld | `contra-grunfeld` | Blancas | 1.d4 Cf6 2.c4 g6 3.Cc3 d5 | 1.101 | Pendiente (sin medir) | No (1,2 %) | Completa |
| India de Rey: Sämisch | `samisch` | Blancas | 1.d4 Cf6 2.c4 g6 3.Cc3 Ag7 4.e4 d6 5.f3 | 395 | Pendiente (sin medir) | No (1,5 %) | Corta |
| India de Rey: Cuatro Peones | `cuatro-peones` | Blancas | 1.d4 Cf6 2.c4 g6 3.Cc3 Ag7 4.e4 d6 5.f4 | 560 | Pendiente (sin medir) | Algo (1,8 %) | Corta |

- **Depende de**: `indiarey` (ya hecha o en marcha), `grunfeld` (ya hecha o en marcha).
- **No contradecir a**: `indiarey`, `grunfeld`.

### Oleada 11

**T41. Trompowsky y sistemas sin c4** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Trompowsky | `trompowsky` | Blancas | 1.d4 Cf6 2.Ag5 *(y 1 más)* | 6.140 | Pendiente (sin medir) | No (4,5 %) | Completa |
| Contra la Trompowsky y el Torre | `contra-trompowsky` | Negras | 1.d4 Cf6 2.Ag5 *(y 4 más)* | 8.169 | Pendiente (sin medir) | No (1,7 %) | Corta |
| Contra el Londres y los sistemas sin c4, con 1…Cf6 | `contra-sistemas-cf6` | Negras | 1.d4 Cf6 2.e4 *(y 15 más)* | 32.942 | Pendiente (sin medir) | No (2,2 %) | Completa |

- **Depende de**: `indiarey` (ya hecha o en marcha), `grunfeld` (ya hecha o en marcha).
- **No contradecir a**: `torre` (T29), `londres`, `barry` (T29), `colle` (T7).

**T42. Contra la Nimzoindia y la India de Dama** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Contra la Nimzoindia | `contra-nimzo` | Blancas | 1.d4 Cf6 2.c4 e6 3.Cc3 Ab4 | 2.665 | Pendiente (sin medir) | No (2,0 %) | Completa |
| Contra la India de Dama y la Bogoindia | `contra-india-dama` | Blancas | 1.d4 Cf6 2.c4 e6 3.Cf3 b6 *(y 1 más)* | 654 | Pendiente (sin medir) | No (1,7 %) | Completa |
| Bogoindia | `bogoindia` | Negras | 1.d4 Cf6 2.c4 e6 3.Cf3 Ab4 *(y 1 más)* | 418 | Pendiente (sin medir) | No (1,2 %) | Corta |

- **Depende de**: `nimzo` (ya hecha o en marcha), `indiadama` (ya hecha o en marcha).
- **No contradecir a**: `nimzo`, `indiadama`.

**T43. Gambitos de Rey y Vienesa** (tamaño 2,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Vienesa: Mieses (con 3.g3) | `vienesa-g3` | Blancas | 1.e4 e5 2.Cc3 Cf6 3.g3 *(y 1 más)* | 555 | Sí (−0,1) | No (2,3 %) | Corta |
| Frankenstein-Drácula | `frankenstein` | Negras | 1.e4 e5 2.Cc3 Cf6 3.Ac4 Cxe4 | 288 | Sí (+0,1) | Sí (8,3 %) | Corta |
| Vienesa: Gambito Hamppe-Muzio | `hamppe` | Blancas | 1.e4 e5 2.Cc3 Cc6 3.f4 | 1.470 | Sí (−0,2) | Algo (5,5 %) | Corta |
| Gambito de Rey del Alfil (3.Ac4) | `rey-alfil` | Blancas | 1.e4 e5 2.f4 exf4 3.Ac4 | 559 | Regular (−0,6) | Algo (4,3 %) | Corta |
| Gambito Muzio | `muzio` | Blancas | 1.e4 e5 2.f4 exf4 3.Cf3 g5 4.Ac4 | 899 | No (−1,1) | Sí (8,1 %) | Corta |
| Gambito Allgaier | `allgaier` | Blancas | 1.e4 e5 2.f4 exf4 3.Cf3 g5 4.h4 g4 5.Cg5 | 57 | No (−1,1) | Algo (pocos datos) | Corta |
| Contragambito Falkbeer | `falkbeer` | Negras | 1.e4 e5 2.f4 d5 | 2.521 | Sí (−0,2) | Sí (6,7 %) | Corta |

- **Depende de**: `vienesa` (T6).
- **No contradecir a**: `contra-vienesa`, `vienesa` (T6), `contra-rey`, `rey`.

**T44. Scheveningen y sicilianas raras** (tamaño 2,2)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Siciliana Scheveningen | `scheveningen` | Negras | 1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 e6 | 338 | Sí (+0,6) | No (2,1 %) | Completa |
| Siciliana O’Kelly (2…a6) | `okelly` | Negras | 1.e4 c5 2.Cf3 a6 | 2.030 | Sí (+0,5) | Algo (2,4 %) | Corta |
| Siciliana Nimzowitsch (2…Cf6) | `siciliana-nimzowitsch` | Negras | 1.e4 c5 2.Cf3 Cf6 | 597 | Sí (+0,6) | No (3,4 %) | Corta |
| Siciliana: variante de la Clavada | `siciliana-clavada` | Negras | 1.e4 c5 2.Cf3 e6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 Ab4 | 209 | Regular (+1,0) | Sí (5,3 %) | Corta |

- **No contradecir a**: `abierta`.

### Oleada 12

**T45. Pirc y Moderna: más variantes** (tamaño 1,6)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Ataque Austriaco | `austriaco` | Blancas | 1.e4 d6 2.d4 Cf6 3.Cc3 g6 4.f4 *(y 1 más)* | 875 | Sí (+0,6) | No (3,0 %) | Corta |
| Defensa Checa (Pirc con …c6) | `pirc-checa` | Negras | 1.e4 d6 2.d4 Cf6 3.Cc3 c6 | 1.502 | Sí (+0,8) | No (2,3 %) | Corta |
| Hipopótamo | `hipopotamo` | Negras | 1.e4 g6 2.d4 Ag7 3.Cf3 d6 4.Cc3 e6 *(y 4 más)* | 3.206 | Sí (+0,7) | No (1,2 %) | Corta |
| Pterodáctilo (…g6, …c5 y …Da5) | `pterodactilo` | Negras | 1.e4 g6 2.d4 Ag7 3.Cc3 c5 *(y 4 más)* | 1.104 | Sí (+0,8) | No (3,3 %) | Corta |

- **Depende de**: `contra-pirc` (T3), `pirc` (T3), `moderna` (T3).
- **No contradecir a**: `pirc` (T3), `moderna` (T3), `contra-pirc` (T3).

**T46. Gambito de Dama: más variantes** (tamaño 2,0)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Defensa Ragozin | `ragozin` | Negras | 1.d4 d5 2.c4 e6 3.Cc3 Cf6 4.Cf3 Ab4 | 1.773 | Pendiente (sin medir) | No (1,1 %) | Corta |
| Gambito de Dama: Viena | `viena-dama` | Negras | 1.d4 d5 2.c4 e6 3.Cc3 Cf6 4.Cf3 dxc4 | 617 | Pendiente (sin medir) | No (1,3 %) | Corta |
| Cambridge Springs | `cambridge-springs` | Negras | 1.d4 d5 2.c4 e6 3.Cc3 Cf6 4.Ag5 Cbd7 | 208 | Pendiente (sin medir) | Algo (1,4 %) | Corta |
| Gambito de Dama con Af4 (Harrwitz) | `harrwitz` | Blancas | 1.d4 d5 2.c4 e6 3.Cc3 Cf6 4.Af4 *(y 2 más)* | 1.295 | Pendiente (sin medir) | No (1,4 %) | Corta |
| Contra la Catalana | `contra-catalana` | Negras | 1.d4 Cf6 2.c4 e6 3.g3 *(y 2 más)* | 1.315 | Pendiente (sin medir) | No (1,5 %) | Corta |

- **Depende de**: `nimzo` (ya hecha o en marcha), `cambio` (ya hecha o en marcha), `catalana` (ya hecha o en marcha).
- **No contradecir a**: `cambio`, `qgd`, `catalana`.

**T47. Tarrasch** (tamaño 2,2)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Defensa Tarrasch | `tarrasch` | Negras | 1.d4 d5 2.c4 e6 3.Cc3 c5 *(y 1 más)* | 1.658 | Pendiente (sin medir) | No (3,3 %) | Completa |
| Contra la Tarrasch y la Semi-Tarrasch | `contra-tarrasch` | Blancas | 1.d4 d5 2.c4 e6 3.Cc3 c5 | 909 | Pendiente (sin medir) | No (3,5 %) | Corta |
| Gambito Schara | `schara` | Negras | 1.d4 d5 2.c4 e6 3.Cc3 c5 4.cxd5 cxd4 | 35 | Pendiente (sin medir) | Algo (pocos datos) | Corta |
| Semi-Tarrasch | `semi-tarrasch` | Negras | 1.d4 d5 2.c4 e6 3.Cc3 Cf6 4.Cf3 c5 | 758 | Pendiente (sin medir) | No (2,4 %) | Corta |


**T48. Francesa Tarrasch y gambitos** (tamaño 2,2)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Francesa: Tarrasch | `francesa-tarrasch` | Blancas | 1.e4 e6 2.d4 d5 3.Cd2 | 1.486 | Sí (+0,2) | No (3,4 %) | Completa |
| Gambito del Ala contra la Francesa | `ala-francesa` | Blancas | 1.e4 e6 2.Cf3 d5 3.e5 c5 4.b4 | 194 | Sí (−0,0) | No (3,1 %) | Corta |
| Gambito Alapin contra la Francesa | `alapin-francesa` | Blancas | 1.e4 e6 2.d4 d5 3.Ae3 | 158 | Regular (−0,6) | Algo (1,9 %) | Corta |
| Gambito Diemer-Duhm | `diemer-duhm` | Blancas | 1.e4 e6 2.d4 d5 3.c4 | 226 | Regular (−0,8) | No (2,2 %) | Corta |

- **No contradecir a**: `francesa` (T1).

### Oleada 13

**T49. Sveshnikov y clásica** (tamaño 2,4)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Siciliana Sveshnikov | `sveshnikov` | Negras | 1.e4 c5 2.Cf3 Cc6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 e5 | 529 | Sí (+0,4) | No (2,5 %) | Completa |
| Siciliana clásica | `siciliana-clasica` | Negras | 1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 Cc6 | 906 | Sí (+0,5) | No (2,3 %) | Completa |
| Siciliana de los Cuatro Caballos | `siciliana-cuatro-caballos` | Negras | 1.e4 c5 2.Cf3 e6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 Cc6 | 882 | Sí (+0,4) | No (3,4 %) | Corta |

- **No contradecir a**: `abierta`.

**T50. Eslava y Semieslava: más variantes** (tamaño 2,0)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Noteboom (Triángulo) | `noteboom` | Negras | 1.d4 d5 2.c4 e6 3.Cc3 c6 4.Cf3 dxc4 | 247 | Pendiente (sin medir) | No (1,6 %) | Corta |
| Eslava Chebanenko (…a6) | `chebanenko` | Negras | 1.d4 d5 2.c4 c6 3.Cf3 Cf6 4.Cc3 a6 *(y 1 más)* | 102 | Pendiente (sin medir) | No (2,0 %) | Corta |
| Gambito Geller y Gambito Eslavo | `gambito-geller` | Blancas | 1.d4 d5 2.c4 c6 3.Cf3 Cf6 4.Cc3 dxc4 5.e4 *(y 1 más)* | 714 | Pendiente (sin medir) | Algo (2,8 %) | Corta |
| Gambito Marshall contra la Semieslava | `gambito-marshall-gd` | Blancas | 1.d4 d5 2.c4 e6 3.Cc3 c6 4.e4 | 338 | Pendiente (sin medir) | Algo (1,2 %) | Corta |
| Contragambito Winawer (Eslava) | `winawer-eslava` | Negras | 1.d4 d5 2.c4 c6 3.Cc3 e5 | 40 | Pendiente (sin medir) | Algo (pocos datos) | Corta |

- **Depende de**: `semieslava` (T22), `eslava` (ya hecha o en marcha), `contra-eslava` (T22), `contra-semieslava` (T22).
- **No contradecir a**: `contra-semieslava` (T22), `contra-eslava` (T22), `eslava`, `semieslava` (T22).

**T51. Benko y Blumenfeld** (tamaño 1,8)

| Guía | `id` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |
|---|---|---|---|---|---|---|---|
| Gambito Benko | `benko` | Negras | 1.d4 Cf6 2.c4 c5 3.d5 b5 *(y 1 más)* | 522 | Pendiente (sin medir) | No (1,5 %) | Completa |
| Contra el Gambito Benko | `contra-benko` | Blancas | 1.d4 Cf6 2.c4 c5 3.d5 b5 | 518 | Pendiente (sin medir) | No (1,5 %) | Corta |
| Gambito Blumenfeld | `blumenfeld` | Negras | 1.d4 Cf6 2.c4 e6 3.Cf3 c5 4.d5 b5 | 9 | Pendiente (sin medir) | Algo (pocos datos) | Corta |

- **No contradecir a**: `contra-benoni` (T24).

