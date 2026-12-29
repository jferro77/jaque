# Tanda 6h-b: Nimzoindia e India de Dama (TERMINADA)

Tres guías en español e inglés, validadas con motor, con tres partidas comentadas cada una:

| Guía | Lado | Líneas | Peor caso (motor) | Partidas |
|---|---|---|---|---|
| `nimzo` | negras | 171 | −0,43 | 2.665 |
| `indiadama` | negras | 163 | −0,58 | **263** (la ficha lo dice) |
| `contra-nimzo` | blancas, `met: true` | 78 | −0,01 | las de la Nimzoindia |

## Lo que tiene que hacer quien junta
1. **Regenerar las fichas**: `node scripts/guide-facts.ts` y después `node scripts/opening-facts.ts`. No están en los commits. Sin ellas fallan el
   validador («ficha…») y dos casos de `openingPick.test.ts` (`nimzo` e `indiadama`). Aquí se regeneraron para comprobar y pasó todo Vitest.
2. `node scripts/guides/repertoire-lines.ts` si chocan las líneas de `repertoireLines.json` (nunca quita ninguna).
3. Build completo y Playwright: aquí no se han pasado.
4. STATUS, plan y tutorial: sin tocar.

## Decisiones
- Lo común a las dos de negras (2.Af4, 2.Cf3, 2.Cc3, 2.e3, 2.Ag5 y terceras raras) está en `scripts/guides/sin-c4-e6.mjs`. No choca con `sin-c4.mjs` de la 6h-a,
  que es tras 1…d5: donde se llega al Rehusado se juega lo mismo que `qgd` y se enlaza.
- Se elige, y las guías lo dicen: tras 3.Cf3, …Ab4+ (Nimzoindia) o …b6 (India de Dama); tras 2.Cf3 e6 3.g3, …d5 o …b6.
- `contra-nimzo` solo enseña 4.e3, como `n4-w-nimzo`. Incluye qué hacer si no hay …Ab4 (…d5, …b6, …c5, …Ae7). Sale en `n4-w-nimzo` y `n3-w-qgd-cambio`.
- `nimzo` e `indiadama` cubren 1.d4 Cf6 entero; `contra-nimzo` no: lo demás de 1.d4 con blancas es del Cambio y la Catalana (6h-a).

## Repertorios cambiados (el progreso se conserva con `was`)
- `n4-d4-nimzo` y `n4-d4-indiadama`: 2.Cc3 d5 3.Ag5 Cbd7 pasa a …e6, como `qgd`.
- `n4-d4-indiadama`: contra la Nimzoindia, 4.e3 b6 pasa a …O-O y 4.Cf3 b6 pasa a …c5.

## Código común tocado
- Solo `src/content/repertoires.test.ts`: las dos posiciones donde se elige (`INDIANS`), las guías nuevas en `own`, «vista desde los dos lados» vale ahora para
  varias parejas (`it.each`: añadir ahí las de la 6h-a), una prueba de `contra-nimzo` contra los repertorios, y más tiempo (20 s) para la prueba lenta de repertorios.
- `guideIndex.ts` y `openingIndex.ts`: solo las entradas de estas guías.

## Pruebas de búsqueda que conviene añadir en `guide.test.ts`
- «nimzoindia» → `nimzo`, `contra-nimzo`; «india de dama» y «e12» → `indiadama`; «bogoindia» y «e20» → `nimzo`; «rubinstein» → `contra-nimzo`;
  «india» → `indiadama`, `nimzo`, `contra-nimzo`; «contra d4» → `qgd`, `nimzo`, `indiadama`.
- «nimzo» da también `abierta`, por la Siciliana Nimzowitsch.

## Frase para el tutorial
«Contra 1.d4 ya tienes la pareja completa: la Nimzoindia si saca el caballo a c3 y la India de Dama si no. Y con blancas, qué hacer cuando te la juegan.»

## Límites
- India de Dama: 263 partidas. Pasada la cuarta jugada hay pocas por posición: ahí manda más el motor que las cifras.
- En la India de Dama, tras 4.g3 Aa6 5.Cbd2 Ab7 6.Ag2 c5 7.e4 cxd4 (línea que ya estaba en el repertorio) quedas algo peor; es lo peor de la guía.
- `contra-nimzo` no enseña 4.Dc2 ni otras cuartas jugadas.
