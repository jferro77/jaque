# Sistema de diseño (borrador — se cierra en la fase 6a)

## Estado actual (2026-12-14)
- Tokens en `src/index.css` (`@theme`): grises invertidos con `light-dark()`, marca azul `#2f43d0`/`#8d9bff`,
  coral, ok verde, flame naranja; `--radius-card: 20px`; sombra «botón de juego» `0 4px 0`; animaciones
  `rise`, `fade`, `pop`. Tableros: azul (por defecto), marrón, verde azulado (`--board-light/dark`).
- Tipografía: Nunito Variable (redondeada) para todo; pesos 550–900.
- Entrenador: caballo SVG (`src/ui/Mascot.tsx`) → **se elimina** (JQ-013).
- Preferencias del usuario (memoria): muy visual, tipo juego móvil, poco texto, microanimaciones sutiles (llama de
  racha), nada de pantallas enteras de felicitación. Ahora además: más color, contraste y energía, sin ser infantil.

## Dirección propuesta (a validar con el usuario al empezar la fase 6a)
- **Paleta**: base oscura/clara neutra con un primario más vivo (violeta-índigo eléctrico) y acentos con función:
  táctica = coral, finales = turquesa, estrategia = ámbar, cálculo = violeta, medio juego = verde, análisis = azul
  (un color por pilar, usado en lecciones, plan y progreso). Contraste AA mínimo en texto.
- **Tipografía**: titulares con una display geométrica con carácter (p. ej. una variable autoalojada vía
  `@fontsource-variable`, licencia OFL) y cuerpo muy legible; conservar Nunito solo si gana en pruebas.
- **Espaciado**: escala de 4 px (4/8/12/16/24/32/48). Radios 12/20/28.
- **Componentes**: botón (primario, secundario, fantasma, peligro; estados hover/pressed/disabled/focus), tarjeta,
  chip de pilar, barra de progreso con color de pilar, anillo de objetivo diario, toast, diálogo, pestañas.
- **Movimiento**: 150–300 ms, `prefers-reduced-motion` respetado; celebraciones pequeñas (confeti breve, pop).

## Entrenador nuevo (concepto inicial)
Mentor humano estilizado (no animal, no pieza): adulto/a de edad indefinida, rasgos geométricos simples, gafas o
detalle reconocible, paleta propia de la marca. Maduro, cercano, profesional; nunca infantil.
Expresiones/estados previstos: `explica` (neutral, mano abierta), `piensa` (mano en barbilla — cálculo), `acierto`
(sonrisa, gesto de aprobación), `corrige` (serio y amable — fallo), `pista` (señala), `celebra` (logro/plan
terminado), `anima` (racha en riesgo). Implementación: SVG por capas en un componente `Coach` con prop `mood`,
tamaños 32–96 px, sin dependencias. Nombre: proponer 2–3 al usuario.
