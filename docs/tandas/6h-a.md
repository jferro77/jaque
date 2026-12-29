# Tanda 6h-a: Eslava, Cambio y Catalana (TERMINADA)

Rama `claude/aperturas-6h-a-f550ff`. Tres guías nuevas, en español e inglés, con frecuencias, planes, «lo que no debes hacer» y tres partidas comentadas cada una (en la Eslava, las suyas):

| Guía | Color | Líneas | Repertorio que comprueba |
|---|---|---|---|
| `eslava` | negras | 186 | `n3-d4-eslava` (dos líneas cambiadas, con `was`) |
| `cambio` | blancas | 283 | `n3-w-qgd-cambio` (sin cambios) |
| `catalana` | blancas | 316 | `n5-w-catalana` (la «Cerrada» acaba en 11.e5 y no en 11.b3, con `was`) |

## Decisiones
- **Eslava**: contra el Londres y lo que se juega sin c4, lo mismo que `qgd`; por eso su repertorio juega …e6 antes que …c5.
- **Cambio**: cubre todo lo que puede venir tras 1.d4 y 2.c4, también la Eslava, las indias y la Holandesa. Su `start` es `d4 d5 c4 e6 Nc3` (y `starts` `d4 d5 c4 c6 cxd5`), **no** `d4 d5 c4`: con ese comienzo tan amplio salía dentro del repertorio de la Catalana, que juega 3.Cf3.
- **Cambio y `n4-w-nimzo`** (que ahora no se ofrece): juegan lo mismo, incluidos el 5.a3 de la Nimzoindia y el enroque a mano del Benko.
- **Catalana**: solo sale contra …e6. Contra la Eslava juega 3.Cf3 y 4.Cc3; contra …g6, también g3. En 11.b3 el motor perdía 71 frente a 11.e5, que es lo que jugó Howell.
- Cambio y Catalana difieren a propósito en 3.Cc3/3.Cf3, en la Eslava, en …g6, en la Benoni y en la Holandesa (cada una sigue a su repertorio).
- Las guías `qgd`, `eslava`, `cambio` y `catalana` se han mirado desde los dos lados: ninguna enseña lo que otra llama error, y las blancas contestan todo lo que enseñan las negras.

## Código común
- `scripts/guides/sin-c4.mjs` (commit aparte): lo que se juega con negras contra 1.d4 d5 **sin c4**. Sirve para 6h-B y 6h-C si sus guías contestan …d5.
  - Uso: `import { london, londonRare, knightC3, early } from './sin-c4.mjs'` y, después de `const k = maker([...])`, llamar `london(k)`, `londonRare(k)`, `knightC3(k)` y `early(k)`.
  - La guía debe definir estas abreviaturas: `L` = `d4 d5 Bf4 Nf6`, `LC` = `L e3 e6 Nf3 c5`, `LD` = `LC c3 Nc6 Nbd2 Bd6`, `NC` = `d4 d5 Nc3 Nf6`. Y en `save`, los grupos `londres` y `sinc4`.
  - Las líneas llevan sus ids y nombres: no repetirlos en la guía. El mismo texto en español debe llevar siempre el mismo inglés.
- `scripts/guides/d4-blancas.mjs`: lo que comparten las guías de 1.d4 y 2.c4 con blancas (`aceptado`, `contragolpes`, `indias`, `primeras`). Con `(k, true)` salen todas las líneas; con `(k, false)`, las que de verdad se ven. Las abreviaturas que pide están en su cabecera.

## Para quien junta
1. Regenerar `guideFacts.json` (`node scripts/guide-facts.ts`) y `openingFacts.json` (`node scripts/opening-facts.ts`). No van en los commits. Hasta entonces fallan, y es normal, las fichas y el índice en `guide.test.ts`; con las fichas nuevas, fallan las cifras de `eslava`, `cambio` y `catalana` en `openingPick.test.ts` hasta regenerar las segundas.
2. `src/lib/guide.test.ts`, buscador (probado así, pasa entero):
   - «gambito»: `['qgd', 'cambio'].includes(g.id)` en vez de `g.id === 'qgd'`.
   - «londres» y «london»: `['londres', 'qgd', 'eslava']`.
   - «rehusado», «qgd» y «d37»: `['qgd']`. «gambito de dama» y «queens gambit»: `['qgd', 'cambio']`. «catalana» y «catalan»: `['catalana', 'qgd']`.
   - Añadir «cambio» y «carlsbad»: `['cambio']`; «eslava»: `['eslava']`.
3. `src/content/repertoires.test.ts`: conviene repetir la prueba «vista desde los dos lados» con `cambio` y `catalana` contra `qgd` y `eslava` (hecho a mano: pasa; comparten entre 8 y 10 respuestas).
4. El build, Playwright y mirar las guías en pantalla no se han hecho en esta tanda.
5. El validador y `opening-facts.ts` lanzan un motor por cada dos núcleos. Para usar solo 3: un fichero con `import os from 'node:os'; import { syncBuiltinESMExports } from 'node:module'; os.availableParallelism = () => 6; syncBuiltinESMExports()` y `node --import=./ese-fichero.mjs …`.

## Tutorial (frase propuesta)
«Nuevas guías del Gambito de Dama: la Eslava con negras, y el Cambio y la Catalana con blancas.»

## Límites
- Catalana: solo unas 1.000 partidas de aficionados en la muestra. Las frecuencias de sus líneas profundas dicen poco, y la ficha lo avisa.
- 1.d4 Cc6 2.Cf3 e5: se enseña 3.dxe5 (igual que en el Englund), aunque el motor prefiere 3.d5. El validador lo avisa, no es un error.
- Contra la Nimzoindia, la India de Rey y la Grünfeld, el Cambio enseña lo básico: no son guías a fondo de esas defensas.
