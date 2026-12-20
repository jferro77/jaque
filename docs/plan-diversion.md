# Plan: que Jaque sea divertida y enganche

Objetivo: que abrir Jaque apetezca. Que tenga una interfaz viva y con color, y que cada lección, puzzle y repaso
dé una recompensa clara que haga querer seguir. Hay que hacerlo **sin trampas**: nada de vidas que castigan,
nada de muros, nada de rivales falsos presentados como reales.
Una fase por sesión; al terminar cada una, actualizar `docs/STATUS.md` y hacer commit.
El icono de la app **no** entra en este plan: lo aportará el usuario.

## Diagnóstico (Fase 0, 2026-12-20)

Revisado en el navegador a 375 px (Inicio, Lecciones, Puzzles) y en `docs/STATUS.md`.

La app ya **tiene** casi todas las piezas de gamificación: XP, racha con congeladores, objetivo diario,
38 logros con medallas, reto semanal, puzzle del día, Contrarreloj y Sin fallos, entrenador con estados de ánimo,
llama que se enciende y vibración. El problema no es que falten mecánicas. El problema es **cómo se viven**:

1. **Paleta apagada.** El tema «Nocturno» (fondo violeta muy oscuro, tarjetas casi del mismo tono e iconos en
   línea fina) hace que todo pese lo mismo. Ninguna pantalla tiene un protagonista claro ni da sensación de juego.
2. **Todo son listas de tarjetas con texto.** Inicio es una columna de tarjetas: plan, reto, ruta, curso,
   racha… Lecciones también es una lista. Nada muestra visualmente **dónde estás ni a dónde vas**: no hay mapa,
   ni camino, ni mundo.
3. **El progreso no se ve ni se siente.** El XP es un número pequeño en la cabecera. Al acabar una lección o un
   puzzle no hay un «momento» de recompensa: ni XP que suba con animación, ni estrellas, ni cofre, ni sonido.
   Lo que hay es sutil a propósito, y se queda corto.
4. **Repasar no tiene gancho.** El repaso FSRS es una obligación invisible. Nada muestra que el conocimiento
   «se gasta» y que repasar lo arregla, y el repaso no da una recompensa especial.
5. **No hay metas a medio plazo ni nada que coleccionar o desbloquear.** No hay niveles de jugador, ni
   tableros/piezas/entrenadores que ganar, ni jefes de unidad. Los logros existen, pero están escondidos en «Más».
6. **Sin sonido.** Hay un `ui/sound.ts` de jugadas, pero no hay sonidos de recompensa (acierto, combo,
   subida de nivel, cofre).
7. **Demasiadas pestañas y demasiado texto por pantalla.** Esto ya lo señala la memoria de feedback
   «UI visual tipo juego», y sigue pasando.

Lo que hacen las apps de referencia (búsqueda rápida; se amplía en la Fase 1):
- **Duolingo Chess**: camino de lecciones paso a paso, puzzles y «mini partidas» guiadas por un personaje,
  revisión de partidas con hasta 9 momentos clave y clasificaciones/ligas en la app.
- **Chess.com**: «Learn Path» por niveles con color propio y celebración del progreso, lecciones nuevas
  guiadas por un entrenador en vez de vídeo, rachas y Puzzle Rush.
- **Chessigma**: racha alimentada por el puzzle del día, congeladores de racha (julio de 2026), un entrenador
  mascota («Coach Froggy») que avisa de rating nuevo o de racha en peligro, y una pestaña «Brain».

## Principios de diseño de la motivación
- **Bucle corto** (segundos): cada acierto da feedback inmediato con color, sonido, vibración y combo.
- **Bucle medio** (una sesión): cada lección, puzzle o repaso acaba en una **pantalla de recompensa** con XP que
  sube, estrellas y, a veces, un cofre.
- **Bucle largo** (días o semanas): camino visible, niveles de jugador, desbloqueables, racha, metas semanales.
- **Competencia y autonomía** (teoría de la autodeterminación): el progreso tiene que ser real (rating,
  precisión) y el usuario elige qué hacer. Las recompensas acompañan al aprendizaje y no lo sustituyen.
- **Sin patrones oscuros**: sin vidas que bloqueen, sin pagos, sin rivales falsos. La racha perdona (congeladores,
  recuperación). Todo funciona sin conexión.
- **Visual antes que texto**: una cifra o un dibujo grande por pantalla y como mucho una frase del entrenador.
- `prefers-reduced-motion` y un ajuste para silenciar sonidos y vibración.

## Fases

### Fase 0 — Planificación ✅
Diagnóstico, principios, fases y lista de lo que hace falta (este documento).

### Fase 1 — Investigación de incentivos (deep-research) ✅
- Apps: Duolingo (camino, cofres, misiones, ligas, gemas, lecciones «agrietadas» que piden repaso, rachas y su
  recuperación), Duolingo Chess, Chess.com (Learn Path, Puzzle Rush/Battle, rachas, Coach, celebraciones),
  Chessigma (Coach Froggy, Brain, congeladores), Chessable (XP, tablas, MoveTrainer, repaso diario), ChessKid
  (gamificación infantil), Lichess (Storm, Streak, Racer), Chessly, Chess King, y además Brilliant y Anki/Memrise
  por cómo hacen atractivo el repaso.
- Para cada mecánica: qué es, por qué motiva, qué critican los usuarios (foros, reseñas) y si encaja con los
  principios de arriba. Literatura breve: teoría de la autodeterminación, recompensa variable, efecto de las
  rachas, gamificación que funciona y la que «quema».
- Recorrido de Jaque como usuario nuevo (navegador, 375 px), anotando los **puntos muertos**: momentos sin
  feedback ni recompensa.
- **Entregable**: `docs/investigacion-motivacion.md` con un catálogo de mecánicas priorizado (impacto/coste) y
  la lista de los puntos muertos de Jaque. No repetir búsquedas de `docs/jaque-improvement/COMPETITIVE_RESEARCH.md`.
- **Hecho cuando**: el catálogo tiene fuentes por mecánica y una recomendación «sí / no / adaptado» para cada una.

### Fase 2 — Dirección visual (propuestas, elige el usuario) ✅
- 3 direcciones visuales distintas y **mucho más vivas** que «Nocturno», por ejemplo: claro y saturado tipo
  juego móvil, oscuro con neón y colores de pilar fuertes, ilustrado y cálido. Cada una con maquetas de Inicio,
  mapa de lecciones, fin de lección y puzzle, en un artifact o HTML en `docs/propuestas-visuales/`.
- Incluye tipografía, iconos rellenos (no de línea), ilustraciones, forma de los botones y estilo de las
  animaciones.
- **Hecho cuando**: el usuario elige una (o una mezcla). **La sesión se detiene a esperar esa elección.**
- **Elección (2026-12-20): dos temas, B · Arcade neón y C · Cuaderno**, elegibles en la bienvenida y cambiables en
  Ajustes. Referencia: `docs/propuestas-visuales/index.html` (iconos detallados, botones, nodos y marco del
  entrenador de cada tema). A descartada.

### Fase 3 — Sistema de diseño nuevo y «jugosidad»
- **Dos temas, B (Arcade neón, oscuro) y C (Cuaderno, papel claro)**, que sustituyen a «Nocturno»: tokens por tema
  en `src/index.css` (`data-theme`), tipografías con @fontsource (Chakra Petch + Inter; Fraunces + Nunito) y
  actualización de `docs/jaque-improvement/DESIGN_SYSTEM.md`.
- Selector de tema en la bienvenida (primer arranque, con vista previa de cada uno) y en Ajustes; migrar a quien ya
  tenga «Nocturno» al tema B sin preguntar.
- Iconos detallados (base, sombra, brillo y detalles; variante por tema), botones de cada tema y marco del entrenador
  (`src/ui/Coach.tsx` dentro del marco B o C), como en la maqueta.
- Kit de piezas de juego en `src/ui/`: botón grande, barra de progreso con brillo, contador animado de XP,
  insignia de estrellas, cofre, confeti, «+XP» que vuela a la cabecera, combo ×N.
- **Motor de feedback** (`ui/juice.ts`): un único punto para sonido, vibración y animación por evento (acierto,
  fallo, combo, nivel, cofre), que respete el modo de movimiento reducido y los ajustes de silencio.
- Sonidos de recompensa (Web Audio sintetizado o pack CC0, ver «Qué hace falta»).
- Crear la skill de proyecto `jaque-ui` (con skill-creator), que resuma el sistema y las reglas para que las
  fases 4–8 lo apliquen igual sin releer todo.
- **Hecho cuando**: el kit está en una página de muestra interna, los tests y el build pasan, y la skill existe.

### Fase 4 — Mapa de lecciones (camino)
- Lecciones como **camino** por unidades (un nivel = varias unidades por pilar o tema), con nodos redondos,
  el nodo actual destacado y el entrenador al lado.
- Cada unidad tiene un **cofre** a mitad y un **jefe** al final (prueba de la unidad: puzzles más una práctica
  o partida contra el entrenador).
- **Estrellas por lección** (1–3 según los aciertos a la primera) y una corona o color cuando la unidad está
  dominada. Lecciones ya hechas que «se agrietan» cuando FSRS dice que toca repasar.
- Sustituye la lista actual de Lecciones; el buscador y la lista se quedan como vista secundaria.
- **Hecho cuando**: se recorre una unidad entera del nivel 1 en el navegador con cofre y jefe, y hay tests de
  la lógica (unidades, estrellas, estado de los nodos).

### Fase 5 — Bucle de sesión: recompensas al terminar y combos
- **Pantalla de fin** común para lección, bloque de puzzles, repaso y práctica: el XP sube con animación,
  precisión, estrellas, racha, progreso del objetivo diario y, a veces, un cofre (recompensa variable y
  honesta: XP extra, congelador o un desbloqueable).
- **Combo** en puzzles y repasos (aciertos seguidos → multiplicador visible y sonido que sube de tono).
- **Misiones diarias** (3, variadas y alcanzables) con recompensa, y el reto semanal integrado en el mismo
  sistema.
- **Hecho cuando**: las 4 actividades acaban en la misma pantalla de recompensa, con tests de la lógica de XP,
  combos, misiones y cofres.

### Fase 6 — Repaso que engancha
- Hacer visible la «salud» de lo aprendido: lecciones, aperturas y errores propios que se agrietan o pierden
  color, y un **medidor de memoria** en Inicio.
- Repaso como mini-juego: tandas cortas (5–10), combo, reloj opcional y el bonus «rescate» (más XP por repasar
  lo que estaba a punto de olvidarse).
- Aperturas: «defiende tu repertorio» (el repaso como partidas rápidas contra el rival que juega las
  desviaciones).
- **Hecho cuando**: hay repaso pendiente visible en Inicio y en el mapa, y una tanda de repaso termina en la
  pantalla de recompensa con su bonus.

### Fase 7 — Progresión a largo plazo y colección
- **Niveles de jugador** por XP (nombre y emblema por tramo), con su celebración al subir.
- **Desbloqueables** ganados jugando (no se compran): temas de tablero, sets de piezas, atuendos o fondos del
  entrenador, marcos de perfil. Vitrina de colección.
- Logros más visibles: acceso desde Progreso e Inicio, y aviso de «casi lo tienes».
- **Competición (decide el usuario en esta fase)**: la idea de ligas se descartó en la etapa anterior
  (NEW-017). Opciones: (a) competir contra uno mismo («tu semana pasada» como fantasma), (b) ligas entre
  amigos con Supabase, (c) nada. Nunca rivales simulados presentados como reales.
- **Hecho cuando**: se sube de nivel y se desbloquea y equipa un tablero en el navegador, y los
  desbloqueables se sincronizan.

### Fase 8 — Resto de pantallas, retorno y primera experiencia
- Rediseño con el sistema nuevo de Inicio (un único botón grande «Continuar» y menos tarjetas), Puzzles,
  Aperturas, Partidas, Progreso y Cuenta. Simplificar la navegación.
- **Barra de ventaja junto al tablero, como en Chess.com** (pedida por el usuario el 2026-12-20): hoy solo existe
  en Análisis (`EvalBar` en `features/engine/AnalysisPage.tsx`, y solo con el motor encendido). Hay que sacarla
  a un componente común con el estilo de cada tema, con la cifra (+1,3 / M3), una transición animada al
  cambiar y el lado que corresponda al girar el tablero. Debe aparecer en la revisión de partidas (siguiendo la
  jugada seleccionada), en Análisis, en «¿Y si…?» y al jugar contra el entrenador. Contra el entrenador será un
  ajuste (encendido por defecto; se puede ocultar para jugar «a ciegas»). En puzzles y lecciones no, porque
  revelaría la solución.
- Onboarding con **primera victoria en menos de 1 minuto** (puzzle fácil, recompensa y elección de entrenador).
- Avisos con la personalidad del entrenador (racha en peligro, cofre esperando, repaso que caduca) y
  recuperación de racha. Resumen semanal compartible.
- Textos con `t()` y traducción al inglés.
- **Hecho cuando**: todas las pantallas usan el sistema nuevo y el e2e pasa.

### Fase 9 — Auditoría y pruebas en móvil
- Recorrido completo a 375 px y en Android real (sonidos, vibración, fluidez de las animaciones en gama media),
  accesibilidad (contraste, movimiento reducido, lector de pantalla) y rendimiento (tamaño del bundle).
- Revisar las recompensas: que no se pueda conseguir XP sin aprender (por ejemplo, fallar rápido).
- **Hecho cuando**: lista de fallos corregida, `docs/STATUS.md` al día y versión desplegada.

## Qué hace falta (instalar, skills, decisiones)

**Nada bloquea la Fase 1.** Lo demás:

| Qué | Para qué fase | Quién | Nota |
|---|---|---|---|
| Elegir la dirección visual | 2 | Usuario | La sesión se para hasta que elijas. |
| Ilustraciones (opcional) | 2–8 | Usuario | Si quieres algo más rico que SVG hecho a mano (entrenador, fondos del mapa, cofres), pásame imágenes generadas con una IA de imágenes o compradas, con licencia que permita usarlas. Si no, las dibujo yo en SVG. |
| Sonidos | 3 | Claude / usuario | Por defecto, sintetizados con Web Audio (sin ficheros ni licencias). Si prefieres sonidos «de verdad», descarga un pack CC0 (por ejemplo los de UI de Kenney.nl) y déjalo en `assets/sounds/`. |
| Paquetes npm (`canvas-confetti`, quizá `@lottiefiles/dotlottie-web`) | 3 | Claude | Los instalo yo en la fase; son ligeros. |
| Skill de proyecto `jaque-ui` | 3 | Claude | Se crea con skill-creator; no tienes que añadir nada. |
| deep-research | 1 | — | Ya disponible. |
| Competición: fantasma, amigos o nada | 7 | Usuario | Las ligas de amigos usarían Supabase, que ya está en producción. |
| Probar en un Android real | 9 | Usuario | Sonidos, vibración y fluidez; hay que recompilar el APK. |
| Icono nuevo | — | Usuario | Fuera del plan; cuando lo tengas, se integra con `scripts/make-icons.ts`. |

## Prompt para lanzar cada fase

```
Trabaja en la Fase N de docs/plan-diversion.md del proyecto en C:\Programacion\Aprender ajedrez.
Lee CLAUDE.md, la sección "Fase N" de docs/plan-diversion.md y docs/STATUS.md; nada más salvo lo que necesites.
Cumple el criterio "Hecho cuando". Al acabar, actualiza docs/STATUS.md (hecho, pendiente,
decisiones) y haz commit. No empieces la fase siguiente.
```
Modelo: Opus para todas (son fases de diseño); la Fase 1 con la skill deep-research.
