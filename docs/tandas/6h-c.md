# Tanda 6h-c: India de Rey y Grünfeld (con negras)

**Estado (2026-12-29): en pausa, a medias.** Solo está hecha la medición. No hay ninguna guía escrita, ni líneas, ni cambios en repertorios, índices o código común.

## Qué hay
- `.cache/guides/indiarey.txt`: 65.087 partidas de 1.d4 Cf6. De ahí salen `kc4.txt` (con c4 y …g6) y `ksin.txt` (sin c4 en la segunda jugada).
- `.cache/t/`: `k-*.txt` (India de Rey) y `s-*.txt` (sin c4), con lo que responden y lo que dice el motor; `fk.json` y `fs.json`, las jugadas forzadas.
- `.cache/ht.mjs`: el mismo árbol solo con partidas, sin motor (20 s). Lee las jugadas del negro de `.cache/t/lines.txt` (hoy, el repertorio de la Grünfeld).
- `.cache/masters.mjs`: partidas de maestros que ganan las negras desde una posición.
- `.cache` no se sube: solo está en esta copia.

## Lo medido
- Tras 1.d4 Cf6, solo 33 de cada 100 juegan 2.c4. El resto: Af4 20, Cf3 17, Cc3 11, e3 8, Ag5 4.
- India de Rey (…Ag7): e4 53, Cf3 22, Ag5 9, Af4 7, e3 5. El esquema …g6, …Ag7, …O-O, …d6 y …e5 se queda casi siempre a medio peón o menos.
- Grünfeld (3…d5, 891 partidas): cxd5 36, Cf3 22, Ag5 15, e3 10, Af4 7. Hay pocos datos: decirlo.

## Decisiones previstas (sin pasar por `draft.ts`)
- Lo que se juega sin c4, en un fichero compartido por las dos guías (`scripts/guides/sin-c4-g6.mjs`), no en una guía `met`: `guidesMet` la ofrecería también a la Nimzoindia y a la India de Dama.
- Sin c4 y con Cc3, siempre …d5. Contra 2.Cc3 d5, lo mismo que `qgd` (3.Af4 a6, 3.e4 dxe4) y enlazarla.
- India de Rey: …e5 como norma; …c5 contra f4 y la Averbakh. Contra Ag5 pronto, …h6 (motor: de las primeras). Contra 6.Ad3, …e5.
- **Choque por resolver**: tras 2.Cc3 d5 3.Ag5, los repertorios de India de Rey, Grünfeld, Nimzoindia e India de Dama juegan …Cbd7 y `qgd`, …e6. Lo previsto: dejar …Cbd7 y dar …e6 por buena (`also`). Hablarlo con quien haga la Nimzoindia.
- `starts`: pensar cómo reconocer 3.Cf3 Ag7 sin contar partidas dos veces ni confundir la India de Rey con la Grünfeld.

## Qué falta, en orden
1. Borrador de líneas de las dos guías y de lo compartido → `draft.ts` (con `--procs=3`).
2. Escribir los tres `.mjs` en español e inglés, con planes, avisos y tres partidas comentadas por guía (aún no hay ninguna elegida).
3. `check.ts`, frecuencias (copiar la muestra como `grunfeld.txt`), índices, validador y ficha. Releer cada nota.
4. Tipos, lint, Vitest y validador. Un commit por guía.
5. Completar esta nota: búsquedas, pruebas, frase del tutorial y límites.
