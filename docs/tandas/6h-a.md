# Tanda 6h-a: Eslava, Cambio y Catalana (EN PAUSA, a medias)

## Hecho
- `scripts/guides/sin-c4.mjs`: lo que se juega tras 1.d4 d5 sin c4 (Londres, 2.Cc3, 2.e4, 2.Ag5), sacado de `qgd.mjs`. La guía `qgd` sale idéntica. Es el único código común tocado.
- Borrador de la Eslava, repasado una vez con partidas y motor. Todo en `docs/tandas/6h-a-borrador/` (**borrar esa carpeta al terminar**):
  `slav.d` (líneas con abreviaturas), `x.mjs` (las expande), `slav.out` (lo que falla), y `slav.txt`, `qge6.txt` y `cat.txt` (qué responde la gente en las tres).

## Falta
- Las tres guías enteras: textos en los dos idiomas, partidas comentadas, frecuencias, validador, índices, repertorios y comprobaciones. No hay ninguna guía escrita.

## Decisiones tomadas
- Ids: `eslava`, `cambio`, `catalana`. En `OPENINGS` se añade `guide` y se conservan los `reps`.
- **Eslava**: `start` `d4 d5 c4 c6`, `starts` `d4 d5 Nf3 Nf6 c4 c6`. Sin c4: contra el Londres, lo mismo que `qgd` (`sin-c4.mjs`); contra lo demás, …Af5 y …e6.
  El repertorio juega …c5 antes que …e6 contra el Londres: cambiar esas dos líneas con `was` (y la nota `d4 d5 Bf4 Nf6 e3 c5`).
- **Eslava, lo que cambia el borrador** (según el motor, prof. 14): 3.Af4 dxc4; 3.Cc3 Cf6 y 4.Ag5, 4.Af4, 4.a3 o 4.f3, dxc4; 4.c5 e5; 4.Cf3 y 4.a3 dxc4; con 4.e3 Af5 5.Ch4 Ae6; 4.e3 Af5 5.cxd5 cxd5 6.Cc3 e6 7.Db3 Dc7;
  4.Cc3 dxc4 5.e3 b5 6.Ae2 Ab7; 5.e4 b5 6.Ag5 h6; 5.a4 Af5 6.Ag5 Ce4 y 6.g3 Ca6; 3.e3 Cf6 4.Ad3 e5; 3.cxd5 cxd5 4.Cc3 Cf6 5.f3 Cc6. Falta contestar 4.e3 Af5 5.Cc3 e6 6.c5, y elegir donde salen «DOS JUGADAS».
- **Cambio**: `start` `d4 d5 c4`, porque el alumno necesita respuesta a todo lo que venga tras 2.c4. Muestra: todo 1.d4.
- **Catalana**: `start` `d4 Nf6 c4 e6 g3`, `starts` `d4 d5 c4 e6 Nf3 Nf6 g3`. Hay pocas partidas (unas 900 en la muestra): decirlo en la ficha.
- Cambio y Catalana comparten las respuestas que no son su tema (Aceptado, 2…Cf6, Albin, Chigorin, 2…Af5, 1…e6, 1…e5, 1…g6, indias, Holandesa): un fichero común, completo en el Cambio y corto en la Catalana, enlazadas con `see`.

## Cómo seguir
1. `.cache/` se conserva: `d4.txt` y `qgd.txt` son **el mismo fichero**, todo 1.d4 (441.710 partidas), no solo 1.d4 d5. Muestras por rama: `slavall`, `qge6`, `qga`, `qgnf6`, `qgotras`, `ind`, `e6`, `cat`.
2. Corregir `slav.d`, `node x.mjs slav.d > slav.lines` y `node scripts/guides/draft.ts slavall black slav.lines --min=25 --pct=4 --err=12 --procs=3` (unos 3 min).
3. Escribir `scripts/guides/eslava.mjs` y seguir los pasos 5–9 de «Cómo se hace una guía (6h en adelante)». Después, Cambio y Catalana.

## Pruebas que habrá que tocar (quien junta)
- `guide.test.ts`: «gambito» y «gambito de dama» darán también `cambio`; «catalana», también `catalana`.
- `repertoires.test.ts`: ampliar «vista desde los dos lados» a `cambio` y `catalana` contra `qgd` y `eslava`.
