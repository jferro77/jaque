# Tanda 6h-b: Nimzoindia e India de Dama (EN PAUSA, a medias)

**Estado:** solo hay investigación y borrador de líneas. Falta escribir todas las guías. No se ha tocado ningún repertorio, índice ni código común.

## Decisiones tomadas
- Tres guías: `nimzo` (negras), `indiadama` (negras) y `contra-nimzo` (blancas, `met: true`, inicio `d4 Nf6 c4 e6 Nc3 Bb4`, con 4.e3 como `n4-w-nimzo`).
- Lo común a las dos de negras (segundas jugadas sin c4 y terceras raras) va en un módulo, `scripts/guides/sin-c4-e6.mjs`, como `sin-abierta-e6.mjs`.
  No una guía `met`: `guidesMet` la ofrecería también a quien juega …g6.
- Donde se llega al Rehusado (3.e3, 3.a3, 3.g3, 2.Cc3 d5) se juega lo mismo que `qgd` y se enlaza.
- Tras 3.Cf3 se elige: …Ab4+ en la Nimzoindia (como su repertorio) y …b6 en la India de Dama. También 2.Cf3 e6 3.g3: …d5 o …b6.
- 4.Cf3 contra la Nimzoindia: …c5, como el repertorio. 4.Ad2 (17 %, no está en el repertorio): …O-O.

## Repertorios que hay que cambiar, con `was`
- `n4-d4-indiadama`: 4.e3 b6 pasa a …O-O y 4.Cf3 b6 pasa a …c5, para jugar la Nimzoindia igual en los dos.
- `n4-d4-indiadama` y `n4-d4-nimzo`: 2.Cc3 d5 3.Ag5 Cbd7 pasa a …e6, como `qgd`.
- Después, `node scripts/guides/repertoire-lines.ts`.

## Datos medidos (media 1000–1900)
- 1.d4 Cf6: 65.086 partidas. Las blancas siguen con c4 33 %, Af4 20, Cf3 17, Cc3 11, e3 8, Ag5 4. Por eso pesa tanto la parte sin c4.
- Nimzoindia: 2.665 partidas. 4.Ag5 18 %, Cf3 18, Ad2 17, Dc2 14, a3 12, e3 9, Db3 3, f3 3, Af4 3, e4 2.
- India de Dama: solo **263**. Decirlo en la ficha.

## Borrador (`6h-b-borrador/`, borrar al terminar)
- `*.src`: líneas. Primera letra: `D` = 1.d4 Cf6, `E` = `D c4 e6`, `N` = `E Nc3 Bb4`, `Q` = `E Nf3 b6`, `W` = `N e3`, `F` = `E` (blancas).
  `nz` + `pre` + `bogo` = Nimzoindia; `qi` = India de Dama (más `pre`); `w` = blancas.
- `p1.out` y `p2.out`: las tres mejores jugadas del motor en unas 180 posiciones.
- `sub.mjs`: separa la muestra por ramas (tras `guide-stats.ts extract d4nf6="d4 Nf6" d4e6="d4 e6" c4="c4"`).
- En esta copia siguen en `.cache/guides/`: `nimzo`, `indiadama` y `contra-nimzo` (muestra completa) y las ramas `nz`, `qi`, `qinc`, `e6nc`, `e6nf`, `sinc4`.

## Cómo seguir
1. Pasar los borradores por `draft.ts`. Se paró a medias, sin resultado: tardaba más de 2 minutos con 3 motores. Partirlo por ramas y con su muestra pequeña.
2. Elegir partidas con `games.ts`. Candidatas, aún sin mirar: Nimzo `cOKsoa1P`, `kbl44UlT`, `tFSF4kUK`, `qLPsN9s9`; India de Dama `40qUCzab`, `UE8Dpf7X`,
   `9knh66m7`; blancas `bddAqsI0`.
3. Escribir el módulo común y las tres guías en los dos idiomas, y seguir los pasos de «Cómo se hace una guía».
4. Repertorios, índices, pruebas (saltar las posiciones donde se elige; blancas contra negras) y completar esta nota para quien junta.
