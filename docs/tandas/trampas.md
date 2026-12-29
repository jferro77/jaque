# Trampas a propósito en las guías

**Terminado (2026-12-29).** Rama `claude/aperturas-trampas-ab2b76`, sin subir. Lee esto quien junte las ramas y quien escriba guías nuevas.

## Para quien junta
1. El campo `traps` es opcional: una guía sin trampas sigue valiendo y no enseña la pestaña. No cuentan para el nivel, así que `guideFacts.json` y
   `openingFacts.json` no cambian por ellas (no se han tocado).
2. Tras juntar guías con trampas: `node scripts/guides/trap-index.ts` (escribe `src/content/trapIndex.json`; `traps.test.ts` falla si no está al día).
3. Si se vuelven a escribir las frecuencias de una guía (`guide-stats.ts write`), ya incluyen las de sus trampas.
4. Si en `main` se han cambiado líneas de una guía con trampas: `node scripts/validate-content.ts --guides --guide=<id> --procs=3`. Avisa si el camino al cebo
   ya no es lo que enseña la guía.
5. Falta el paso del tutorial (`src/features/tour/steps.ts`), sin poner aquí para no chocar. Texto:
   - es: «Pon trampas. En «Trampas» ves el cebo, qué ganas si pican y qué te cuesta si no.»
   - en: “Set traps. Under “Traps” you see the bait, what you win if they bite and what it costs if they don’t.”
   - Señalar la pestaña «Trampas» de una guía (la del Alien tiene tres) o, en el buscador, «Poner trampas».
6. `docs/STATUS.md` y `docs/plan-aperturas.md` sin tocar.

## Cómo se añade una trampa
1. Escribe `scripts/guides/trampas/<id>.mjs` (mira `alien.mjs`): una lista con los textos en `[español, inglés]`. En una guía nueva hecha con `maker.mjs` también
   vale `trap(...)`.
2. `node scripts/guides/trampas.mjs <id>` la pone en la guía y en su diccionario inglés.
3. `node scripts/guide-stats.ts traps <id>` cuenta cuántos pican (hace falta la muestra en `.cache`).
4. `node scripts/validate-content.ts --guides --guide=<id> --procs=3` la mira con el motor.
5. `node scripts/guides/trap-index.ts` y `npx vitest run src/lib/traps.test.ts`.

| Campo | Qué es |
|---|---|
| `after`, `bait` | Jugadas hasta el cebo, y el cebo |
| `best`, `cost` | La buena en ese momento (la de la guía, si pasa por ahí) y lo que pierde el cebo en centipeones. Solo en las tuyas |
| `text`, `arrow` | Por qué se pica; lo que invita a mirar, en una flecha (tiene que valer tras el cebo) |
| `fall`, `win` | Si pica: el error y el castigo, acabado en jugada de quien puso el cebo; qué se gana |
| `miss` | Solo si el error llega más tarde: su sitio en `fall` (2 = pica una jugada después). Ejemplo: `qgd` |
| `dodge`, `safe` | Si no pica: la mejor respuesta y cómo sigues (acaba en jugada tuya) |
| `theirs: true` | El cebo es del rival: `win` dice lo que pierdes tú, y no lleva `best` ni `cost`. `dodge` empieza con lo que enseña la guía |

Límites (`src/lib/guide.ts`): el cebo cuesta como mucho 150 (110 si te deja por debajo de −150); quien pica pierde al menos 100 y el castigo vale al menos 150;
la salida pierde como mucho 60 (95 en las del rival, porque es la jugada de la guía mirada a otra hondura). Un cebo no puede ser la jugada que enseña la guía.

Buscar candidatas: `node scripts/guides/traps.ts <id>` (con partidas) y `node scripts/guides/traps-hypo.ts <id>` (solo motor, lento). Pocas y buenas: se han
quitado las que casi nadie pica.

## Dónde está
- Guía: pestaña «Trampas» (`TrapParts.tsx`), dirección `parte=t:<id>`. Se practican como una línea más y se repasan (`repId` `g:<guía>/t`).
- Buscador: «Poner trampas» abre la lista (`TrapPicks.tsx`, se carga solo ahí) y cada una lleva a su guía.
- Si pones el cebo en una práctica o en tus partidas, no cuenta como fallo de la apertura (`baits.ts`, `followBook`). El análisis de la partida no cambia.

## Trampas por guía (las que pones / las que te ponen)
| Guía | Pones | Te ponen |
|---|---|---|
| Siciliana Alapin | 2 | 0 |
| Alien Gambit | 3 | 0 |
| Contra las antisicilianas | 2 | 0 |
| Española: Berlinesa | 1 | 1 |
| Caro-Kann | 1 | 2 |
| Contra la apertura del Alfil | 1 | 1 |
| Contra el Alien Gambit | 0 | 2 |
| Contra el gambito danés | 0 | 1 |
| Contra el gambito de Rey | 1 | 0 |
| Contra el Stafford | 1 | 1 |
| Contra el gambito Viena | 0 | 1 |
| Contra la Vienesa | 0 | 1 |
| Gambito danés | 1 | 0 |
| Dos Caballos | 1 | 1 |
| Siciliana Dragón | 0 | 1 |
| Escandinava | 1 | 2 |
| Gambito escocés | 2 | 0 |
| Escocesa | 3 | 0 |
| Española | 2 | 1 |
| Gambito Evans | 1 | 0 |
| Italiana | 2 | 1 |
| Sistema Londres | 2 | 0 |
| Gambito Smith-Morra | 0 | 1 |
| Giuoco Piano | 1 | 1 |
| Gambito de Dama Rehusado | 1 | 0 |
| Gambito de Rey | 2 | 1 |
| Gambito Stafford | 1 | 0 |
| Gambito Viena | 1 | 0 |
| **Total** | **33** | **19** |

Sin ninguna: Siciliana abierta, Najdorf, Kan, Taimanov, contra el gambito escocés, contra el Evans y contra el Smith-Morra. Se buscó; lo que había no lo pica casi
nadie o no castiga de verdad.

## La idea del usuario para el Alien
- 9.d5 tras 7.Cf3 Cbd7 8.Ad3 Cb6 no funciona: el caballo de b6 recupera la dama. No está puesta.
- La corta sí: 7.Ad3 Dxd4 8.Ag6+ Rxg6 9.Dxd4. Cuesta un peón y solo se ha visto en 18 partidas, sin que nadie picara: la app lo dice.
- **Avanzar el peón sí funciona cuando el caballo ya no está en f6**: 7.Cf3 Cg4 8.Ad3 c5 9.d5! y si 9…Dxd5, 10.Ag6+ Rxg6 11.Dxd5 gana la dama. Ahí 9.d5 es además la
  mejor jugada. No se ha visto en ninguna partida de la muestra.
