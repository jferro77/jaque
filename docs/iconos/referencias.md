# Iconos y entrenadores · referencias y sets usados (diciembre 2026)

Primero se probó a redibujar todo a mano con más volumen; al usuario no le convenció («siguen sin estar muy bien»), así
que se pasó a **sets de licencia libre** de calidad de juego, con el acabado de cada tema por encima. Hoja de muestra:
`docs/iconos/propuesta.html`. Todo se genera con `node scripts/build-art.ts` (lee los paquetes de `devDependencies`).

## Sets usados (créditos en Ajustes › Acerca de)

| Set | Licencia | Qué se usa | Dónde |
|---|---|---|---|
| [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (Microsoft), estilo «Color» | MIT | Objetos: estrella, llama, rayo, corona, casa, mapa, puzzle, trofeo, candado, libro, bombilla, diana, regalo, salvavidas, hielo, calendario, corazón, ojo, gema, cronómetro, gráfica, medalla, lupa, espadas, cerebro, castillo… | `public/art/*.svg` (ficheros sueltos, se cargan bajo demanda) |
| cburnett (Colin M.L. Burnett), las piezas del tablero (vienen con chessground) | GPLv2+ | Las seis piezas, en su versión blanca, rellenas con un degradado del color de cada sitio | `src/ui/art/chessPieces.ts` |
| [game-icons.net](https://game-icons.net) (Delapouite, Lorc y otros) | CC BY 3.0 | Cofres (cerrado y abierto) | `src/ui/art/gameIcons.ts`; `RichIcon` les pone color, luz y contorno |
| [Avataaars](https://avataaars.com/) (Pablo Stanley) | Libre para uso personal y comercial | Retratos de Vera, Marco y Alex, con ojos, cejas y boca de cada gesto | `src/ui/coach/avatars.ts` |
| [DiceBear](https://github.com/dicebear/dicebear) | MIT (código) | Monta los retratos de Avataaars | solo en `scripts/build-art.ts` |

Descartados (se miraron en una comparativa): Fluent «Flat» (más ligero pero menos «juego»), toon-head, adventurer,
big-smile, personas y micah de DiceBear (menos expresivos o sin peinados para los tres personajes), sets de piezas con
licencia NC (Staunty, Maestro, California…), incompatibles con una app publicada.

## Referencias de estilo (solo inspiración)

| Referencia | Rasgos que tomamos |
|---|---|
| [Duolingo · Characters](https://design.duolingo.com/illustration/characters) y [Shape language](https://blog.duolingo.com/shape-language-duolingos-art-style/) | Personaje que se lee a 40 px: cabeza grande, ojos y boca que llevan la emoción; pocas tintas. |
| [Pixune · How to design game icons](https://pixune.com/blog/how-to-design-game-icons/) | Silueta fuerte, un punto focal, contraste de luz y sombra. |
| [Material · product icons](https://m1.material.io/style/icons.html), [Apple HIG · app icons](https://developer.apple.com/design/human-interface-guidelines/app-icons) | Luz arriba a la izquierda y sombra interna (lo que añadimos a las piezas). |
| Supercell (Clash Royale, Brawl Stars) | Contorno grueso + tres tonos: en Cuaderno, contorno de tinta y sombra de pegatina; en Arcade, halo neón. |
| [Lichess · piezas](https://lichess.org/@/lichess/blog/a-new-logo-for-lichess/XeRN0BAA) | El caballo se reconoce por crin, oreja, ojo y hocico. Las siluetas de game-icons salían «chepudas»; se usan las mismas piezas del tablero (cburnett), que el jugador ya reconoce. |
| Chess.com · entrenadores | El entrenador reacciona con cara + mano a cada momento: mantenemos las manos de los 7 gestos sobre el retrato. |

## Acabado por tema

- **Arcade**: halo de neón del color del icono (`drop-shadow`); en los retratos, luz de contorno cian/magenta.
- **Cuaderno**: contorno de tinta de ~1 px y sombra desplazada (`--c-line`/`--c-shade` con reserva `#3b2a1f`).
- Apagado (`muted`, o un color gris de la rampa): escala de grises y medio transparente.
- CSS en `src/ui/art/art.css` (no en `index.css`), para no chocar con el trabajo de modo claro/oscuro.
