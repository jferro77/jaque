# Tanda 6h-c: India de Rey y Grünfeld (con negras)

**Estado (2026-12-29): terminadas las dos guías**, en la rama `claude/aperturas-6h-c-6c500b`, sin publicar. Un commit por guía y otro para las pruebas comunes.

## Qué hay
- `scripts/guides/indiarey.mjs`: 260 líneas. Planes, avisos y tres partidas: So–Nakamura 2015, Parker–Radjabov 2008, Karjakin–Grischuk 2018.
- `scripts/guides/grunfeld.mjs`: 248 líneas. Planes, avisos y tres partidas: Byrne–Fischer 1956 (la «partida del siglo»), Grischuk–Giri 2021, Eljanov–Caruana 2016.
- `scripts/guides/sin-c4-g6.mjs`: lo que se juega cuando el rival no juega c4. Lo usan las dos guías. No es una guía `met`, porque `guidesMet` la ofrecería también a la Nimzoindia y a la India de Dama. No se usa el `sin-c4.mjs` de la 6h-a: allí se contesta …d5 y aquí …g6.
- Las seis partidas están comparadas jugada a jugada con su fuente (explorador de maestros de Lichess; Wikipedia para la de 1956).

## Decisiones
- **India de Rey**: …Ag7, …O-O, …d6 y …e5. Contra f4 y la Averbakh, …c5. Contra Ag5 pronto, …h6. Contra Ae3 con Cf3, …Cg4.
- **Grünfeld**: …d5 en cuanto sale Cc3; también contra g3 y f3. Contra Ag5, …Ce4. Contra Db3, …dxc4.
- **Sin c4**: Londres, …d6 y …c5; sistemas con e3 y Torre, …d6, …Cbd7 y …e5; Cc3 sin c4, siempre …d5; Trompowsky, …e6.
- Tras 2.Cc3 d5 se juega lo mismo que en `qgd`, y se enlaza (`see`).
- **Repertorios**: la línea «2.Cc3» de los dos pasa de 3.Ag5 Cbd7 a 3.Ag5 e6, con `was`: no se pierde progreso. La 6h-b hace el mismo cambio en la Nimzoindia y la India de Dama.

## Código común tocado
- `src/content/guideIndex.ts` y `openingIndex.ts`: solo las dos entradas.
- `src/content/repertoireLines.json`: regenerado con `node scripts/guides/repertoire-lines.ts`. Al juntar, **volver a generarlo**, no mezclarlo a mano.
- `src/lib/guide.test.ts`: «londres» y «london» encuentran ahora también estas dos guías; búsquedas nuevas (india de rey, mar del plata, averbakh, e97, grünfeld, d85). Las otras tandas de la 6h tocarán la misma línea de «londres».
- `src/content/repertoires.test.ts`: las tres guías contra 1.d4 juegan lo mismo en la misma posición, salvo donde la Grünfeld es Grünfeld. Al juntar, conviene añadir ahí las demás guías contra d4. La prueba «la guía nunca manda jugar otra cosa» tarda casi 4 s y tiene ahora 20 s de margen.

## Al juntar
- `guideFacts.json` y `openingFacts.json` **no están subidos**. Hasta regenerarlos fallan en Vitest las pruebas de la ficha: `node scripts/validate-content.ts --guides`, `node scripts/guide-facts.ts`, `node scripts/opening-facts.ts extract` y `node scripts/opening-facts.ts`.
- Faltan la compilación completa y Playwright.
- Frase para el tutorial: «Con negras contra 1.d4 ya tienes a fondo la India de Rey y la Grünfeld, también cuando el rival no juega c4 (Londres, Torre, Trompowsky…).»

## Límites
- Tras 1.d4 Cf6, solo 33 de cada 100 aficionados juegan 2.c4: por eso casi la mitad de cada guía es «sin c4».
- La Grünfeld tiene pocas partidas de aficionados (891 tras 3…d5): sus porcentajes orientan, no más. La ficha lo dice.
- Las frecuencias salen de la muestra 2026-11; `.cache` no se sube.

## Comprobado en esta copia
Validador con Stockfish de las dos guías y de los 30 repertorios, tipos, lint y Vitest. Con `guideFacts.json` y `openingFacts.json` regenerados pasa todo. Sin ellos (como está subido) fallan tres pruebas de `guide.test.ts` y no arranca `openingPick.test.ts`: les falta la ficha de estas dos guías.

El commit de la India de Rey lleva ya en `repertoireLines.json` la línea nueva de la Grünfeld, que llega en el siguiente: usar los dos juntos.
