# Investigación de mercado — aplicaciones de ajedrez (etapa «Mejora continua», 2026-12-15)

Objetivo: saber qué hacen bien otras apps, qué valoran y critican sus usuarios y qué oportunidades hay para Jaque.
Las propuestas que salen de aquí están en `FEATURE_IDEAS.md`; su estado, en `APPROVAL_BACKLOG.md`.

## Método y límites (léase antes de citar nada)
- ~30 búsquedas web del 2026-12-15 (fuentes oficiales, fichas de tiendas, foros de Lichess y Chess.com, blogs de
  usuarios, agregadores). **Reddit no se pudo consultar**: el buscador bloquea `reddit.com`. Las opiniones vienen de
  foros de Lichess/Chess.com, Trustpilot, fichas de App Store / Google Play y blogs: muestra pequeña y sesgada.
- Etiquetas usadas: **[C]** funcionalidad confirmada por fuente oficial · **[A]** anunciada/descrita por el propio
  vendedor sin verificar · **[R]** aparece en reseñas o foros · **[O]** opinión individual · **[J]** conclusión propia.
- Cifras de tiendas: son instantáneas de terceros y difieren entre sí; se dan con su fuente y fecha. No se probó
  ninguna app en un dispositivo.
- No repetir estas búsquedas: si hace falta profundizar en algo, añadir una sección nueva con fecha.

---

## 1. Chess.com
**Qué es**: la plataforma más grande; juego, puzzles, lecciones, bots, revisión de partidas. Freemium.
- Popularidad: Google Play con 100M+ descargas; 4,7★ con ~3,16 M valoraciones (tercero, ~mayo 2026) y 3,45 M
  reseñas en la ficha actualizada el 21-10-2026 (sin estrella visible en el fragmento). Fuente:
  [Google Play](https://play.google.com/store/apps/details?id=com.chess). Chess.com dice «4,6/5 de 722k reseñas» en
  su propia página ([chess.com/article/view/reviews](https://www.chess.com/article/view/reviews)) — autopromoción.
- **Game Review** [C]: precisión, clasificación de jugadas, momentos clave, explicaciones del «Coach» y «Retry» de la
  jugada clave; gratis limitado (≈1 revisión completa al día), ilimitado en Premium.
  [Ayuda oficial](https://support.chess.com/en/articles/8584089-what-is-game-review) ·
  [Key Moments](https://www.chess.com/announcements/view/new-feature-key-moments-analysis) ·
  [Coach con explicación de líneas](https://www.chess.com/announcements/view/update-game-reviews-coach-now-with-more-in-depth-line-explanation)
  (sustituyó «Retry» por «Explain» porque los usuarios pedían explicaciones más profundas [C]) ·
  [Coach Audio](https://www.chess.com/announcements/view/new-coach-audio-in-game-review) [C].
- **Play Coach** [C]: partida contra un entrenador que comenta y avisa mientras juegas.
  [Anuncio](https://www.chess.com/announcements/view/new-play-coach).
- **Puzzle Rush** [C]: «una de las funciones más populares»; en la actualización retiraron >25 000 puzzles poco
  claros. [Noticia](https://www.chess.com/news/view/new-puzzle-rush-chess). Usuarios lo prefieren a los puzzles
  normales porque «los resultados se corresponden con tu nivel» [O]
  ([foro](https://www.chess.com/forum/view/site-feedback/thoughts-on-puzzles)).
- **Insights / Advanced Stats** [C]: precisión por fase, por número de jugada, resultados por rating del rival;
  aperturas (Premium) y desglose por aperturas/táctica/estrategia/finales (Diamond).
  [Ayuda Insights](https://support.chess.com/en/articles/8708925-what-is-insights) ·
  [Advanced Stats](https://www.chess.com/news/view/announcing-advanced-stats). Gestión del tiempo: no encontré
  estadística oficial; aparece como deseo en foros [R]
  ([foro](https://www.chess.com/forum/view/site-feedback/better-insights)).
- **Críticas repetidas** [R]: límites diarios del plan gratuito (3 puzzles, 1 rush… según un usuario [O]); el selector
  de dificultad de puzzles «destrozó» el rating [O]
  ([foro](https://www.chess.com/forum/view/site-feedback/revert-puzzle-difficulty-setting)); el algoritmo de puzzles
  «como tragaperras» ([foro](https://www.chess.com/forum/view/more-puzzles/new-puzzle-algorithm-slot-machine));
  confusión sobre qué incluye cada plan en las explicaciones del Coach
  ([foro](https://www.chess.com/forum/view/game-analysis/chess-game-review-coach-explanations)). Trustpilot de
  chess.com con ~1 600 reseñas, muy dominado por quejas de cuentas/baneos (no relevante para Jaque).
- **Lección para Jaque** [J]: lo más querido es lo que da *feedback inmediato y explicado* (Coach, Key Moments) y lo
  que *mide tu nivel de forma creíble* (Rush). Lo más odiado son los muros de pago y los cambios que rompen la
  sensación de progreso justo (rating de puzzles). Jaque ya es gratis; debe cuidar que su rating sea estable y honesto.

## 2. Lichess
**Qué es**: servidor libre (AGPL), sin anuncios, financiado por donaciones; el referente «gratis de verdad».
- Popularidad: app oficial nueva `org.lichess.mobileV2` 3,87★ con 11 724 reseñas, 1M+ instalaciones (AppBrain,
  2026-07-28); otros terceros dan 3,2–3,5★ con 8–9 k reseñas (fechas anteriores).
  [AppBrain](https://www.appbrain.com/app/lichess/org.lichess.mobileV2). La nota baja es de la app *nueva*; la web es
  la referencia de la comunidad [J].
- **Learn from your mistakes** [C]: tras analizar una partida, te hace encontrar la jugada correcta en tus errores; vale
  para partidas importadas y puedes girar el tablero para practicar los errores del rival.
  [Blog oficial](https://lichess.org/blog/WFvLpiQAACMA8e9D/learn-from-your-mistakes). Petición repetida: hacerlo
  **sobre todas tus partidas a la vez**, no partida a partida [R]
  ([foro 1](https://lichess.org/forum/lichess-feedback/create-learn-from-your-mistakes-across-all-games),
  [foro 2](https://lichess.org/forum/lichess-feedback/love-learn-from-your-mistakes-can-it-be-implemented-to-use-all-my-games)).
- **Practice** [C]: posiciones temáticas (finales, mates, ideas) que juegas contra el motor con un objetivo («gana»,
  «mate en N», «haz tablas»). [Anuncio](https://en.lichess.org/blog/WKhcaCUAAIVBvnv5/announcing-practice) ·
  [lichess.org/practice](https://lichess.org/practice). Además «Practice with computer» desde cualquier posición del
  tablero de análisis [C] ([mejoras recientes](https://lichess.org/blog/WJEdvicAACYAYrIS/recent-improvements)).
  Críticas [R]: el motor de práctica defiende mal los finales perdidos y los usuarios piden mejor rival para practicar
  finales ([foro](https://lichess.org/forum/lichess-feedback/i-wish-the-practice-against-the-computer-ai-were-better),
  [foro](https://lichess.org/forum/lichess-feedback/practicing-endgames-against-stockfish),
  [foro](https://lichess.org/forum/general-chess-discussion/where-can-freely-train-endgame)).
- **Coordenadas** [C]: entrenador de casillas. Petición de usuarios [R]: que aprenda qué casillas fallas (repetición
  espaciada) — no consta que se haya hecho
  ([foro](https://lichess.org/forum/general-chess-discussion/spaced-repetition-coordinate-trainer)).
- **Puzzles** [C]: dashboard con temas fuertes/débiles, «Improvement areas», historial y **rejugar solo los
  fallados**; Storm y Racer como modos rápidos.
  [Blog «Some puzzling analysis»](https://lichess.org/blog/YAMFfhUAAGjN49-C/some-puzzling-analysis) ·
  [guía de usuario](https://lichess.org/@/TotalNoob69/blog/did-you-know-lichess-can-do-this-puzzles-secret-level/IUdwFwph).
  Limitación [R]: el dashboard enseña como mucho nueve temas
  ([foro](https://lichess.org/forum/general-chess-discussion/puzzle-dashboard-2)).
- **Insights** (estadísticas cruzadas de tus partidas) [C]. [Blog](https://lichess.org/blog/VmZbaigAABACtXQC/chess-insights).
- **API pública** [C]: explorador de aperturas (Masters/Lichess/jugador) y tablebase Syzygy de 7 piezas. Sin límites
  publicados: piden una petición a la vez y esperar 1 min tras un 429
  ([api-tips](https://lichess.org/page/api-tips)). Una incidencia de GitHub (un único informe, sin verificar) dice que
  `explorer.lichess.ovh` no respondía desde ~23-02-2026 ([issue 19610](https://github.com/lichess-org/lila/issues/19610)).
- **Maia** [C]: motor «humano» entrenado con partidas de Lichess; Maia-1 (9 modelos 1100–1900), Maia-2 (modelo
  unificado), y maiachess.com con Maia-3 (600–2600, tiempos «humanos»).
  [Blog Lichess](https://lichess.org/blog/X9PUixUAANCqFRSh/introducing-maia-a-human-like-neural-network-chess-engine) ·
  [Maia-2 (arXiv)](https://arxiv.org/abs/2409.20553) · [maiachess.com](https://maiachess.com/) ·
  [repo maia2](https://github.com/CSSLab/maia2).
- **Lección para Jaque** [J]: Lichess demuestra que se puede ser gratis y completo. Sus huecos son pedagógicos (no hay
  curso de cero a experto ni plan diario), justo lo que Jaque ya tiene; lo que Jaque *no* tiene de Lichess es la
  práctica jugable de posiciones y un rival para partidas completas.

## 3. Chessable
**Qué es**: cursos (libros interactivos) con repetición espaciada «MoveTrainer»; de Chess.com/Play Magnus. De pago.
- [C] Te pregunta las jugadas en intervalos crecientes ([App Store](https://apps.apple.com/us/app/chessable/id1523279049));
  función nueva «Repertoire» para combinar líneas de varios cursos
  ([blog oficial](https://www.chess.com/blog/Chessable/chessables-new-repertoire-feature-turns-you-from-active-learner-to-architect-of-your-chess-growth)).
- Críticas [R/O]: exige constancia diaria y los días perdidos desmontan el calendario; confunde «haberlo visto una vez»
  con «saberlo» ([blog](https://smithyq.blogspot.com/2024/01/why-i-stopped-using-online-opening.html)); los cursos
  apuntan a nivel de titulado, poco útil para la mayoría
  ([blog Lichess](https://bn.lichess.org/@/mainsequence/blog/how-to-use-chessable-when-studying-openings/o1tKSyfA));
  memorización forzada sin comprensión ([blog Lichess](https://lichess.org/@/NewName420/blog/a-different-way-of-using-spaced-repetition-learning/dMBVku64));
  el flujo de «aprender» en móvil deja que desear ([reseñas App Store vía appshunter](https://appshunter.io/ios/app/1523279049/reviews/6)).
  A favor [O]: responden rápido a las críticas ([reseña](https://www.chess.com/blog/Milliern/review-chessable)).
- **Lección para Jaque** [J]: Jaque ya tiene FSRS en aperturas, puzzles y lecciones, y repertorios por nivel (justo lo
  que se le reprocha a Chessable que no hace). El riesgo que hay que vigilar es la *acumulación de repasos* tras días
  sin entrar (Jaque ya tiene congeladores de racha, pero no un tope de repasos por día).

## 4. Chessbook y otros entrenadores de repertorio (ChessTempo, Listudy, Chessdriller)
- **Chessbook** [A/C]: constructor de repertorio con **cobertura por apertura** (qué % de las respuestas probables
  cubres) y revisión de tus partidas online frente al repertorio; exporta PGN; gratis hasta 400 jugadas, Pro 79,99 $/año.
  [App Store](https://apps.apple.com/us/app/chessbook/id6466343415) · [reseña](https://64squares.substack.com/p/chessbook-review).
  Opinión [O]: «mucho mejor que Chessable para construir repertorio»; «no está pensado para principiantes»
  ([reseñas](https://appshunter.io/ios/app/6466343415/reviews/2)).
- **ChessTempo** [C]: ~380 000 problemas tácticos, ~17 000 de finales extraídos de partidas reales, entrenador de
  repertorio con modos *repetición espaciada / en orden / menos visto* y *adivina la jugada*; gratis con topes
  (20 finales al día). [Web](https://chesstempo.com/) · [manual](https://ChessTempo.com/manual/en/manual.html) ·
  [finales](https://chesstempo.com/chess-endgames) · [planes](https://en.chesstempo.com/memberships).
  Usuarios veteranos lo usan durante años como entrenador táctico principal [O]
  ([blog](https://chess.com/blog/Chessmo/chesstempo-mixed-mode)).
- **Listudy** (AGPL, gratis) [C]: repetición espaciada sobre PGN y **tácticas a ciegas** (resuelves viendo el tablero de
  dos jugadas antes). [listudy.org](https://listudy.org/) · [GitHub](https://github.com/ArneVogel/listudy).
- **Chessdriller** (libre) [C]: repasa tu repertorio de Lichess con repetición espaciada. [GitHub](https://github.com/gtim/chessdriller).
- **Lección para Jaque** [J]: la *cobertura* y los *huecos detectados en tus partidas* son lo que diferencia a los
  entrenadores modernos de repertorio. Jaque ya detecta desviaciones (`lib/deviations.ts`); falta convertirlas en
  «añade esta respuesta que te han jugado N veces».

## 5. Aimchess (Play Magnus / Chess.com)
- [A] Analiza tus partidas de Chess.com/Lichess y genera entrenamiento personalizado: Opening Improver,
  **Blunder Preventer** (elige entre dos jugadas aparentemente buenas la que no pierde), **Advantage Capitalization**
  (rejuegas contra el motor partidas que perdiste tras tener gran ventaja), visualización, tiempo, finales y defensa.
  [aimchess.com](https://aimchess.com) · [Google Play](https://play.google.com/store/apps/details?id=com.aimchess) ·
  [App Store](https://apps.apple.com/us/app/aimchess-learn-chess-online/id1524941307).
- Gratis limitado a ~15 lecciones al día [A] ([itechguides](https://www.itechguides.com/products/aimchess/)); el
  «31 % más rápido» es cifra del vendedor ([Medium de Aimchess](https://medium.com/aimchess/the-way-to-improve-in-chess-8f56eec3c37f)).
- Reseña positiva de usuario ([blog Chess.com](https://www.chess.com/blog/SheldonOfOsaka/aimchess-a-review)); una
  reseña de Google Play dice que las secciones contra el ordenador fallan y restan utilidad a Advantage
  Capitalization [O].
- **Lección para Jaque** [J]: Jaque ya hace casi todo el «informe» de Aimchess (Insights, Tus puntos débiles, errores de
  tus partidas, plan que los usa). Lo que no tiene son los **modos de práctica jugables** derivados de las partidas
  (convertir ventaja, elegir la jugada segura).

## 6. DecodeChess
- [A] Explicaciones en lenguaje natural de por qué una jugada es buena (amenazas, planes); 8,25 $/mes; terminó su
  alianza con Chessify en 01-2024. [web](https://decodechess.com/?p=2626) ·
  [Chessify](https://chessify.me/news/chessify-partnership-with-decodechess).
- Opiniones mixtas [O]: útil para ver amenazas, pero «una idea buena entre cincuenta irrelevantes», explicaciones que
  «no se acumulan», «sobre todo protege/amenaza» ([foro Lichess](https://lichess.org/forum/game-analysis/decode-chess-an-ai-powered-app-for-chess-improvement),
  [blog Chess.com](https://www.chess.com/blog/sbernst8/state-of-chess-ai-for-move-interpretation)).
- **Lección para Jaque** [J]: explicar más no es explicar mejor. Jaque ya tiene `whyWrong.ts` y `moveIdea.ts`
  (reglas deterministas, offline); conviene **una explicación concreta y corta**, no un torrente. Descarta la vía LLM.

## 7. Chess King (Learn to Play)
- [C/A] 100+ cursos en una app (táctica, estrategia, finales), offline; cursos de pago por separado o suscripción.
  Google Play ~4,6★ con ~15 k reseñas, 1M+ descargas (terceros).
  [android-stats](https://android-stats.com/d/com.chessking.android.learn/reviews) ·
  [App Store](https://apps.apple.com/app/id1305823239).
- Elogios [R]: aprender en cualquier sitio y **sin conexión** («la mejor app de puzzles para el metro»). Críticas [R]:
  interfaz poco clara, hace falta tutorial, enseñanza confusa para algunos, repetitiva al acabar los cursos.
- **Lección para Jaque** [J]: el offline real es un valor muy apreciado; Jaque ya lo tiene (descarga para usar sin
  conexión). La crítica de «interfaz confusa» es la que Jaque evita con el plan diario.

## 8. ChessBase / Fritz
- [C] Fritz 21 (2026): «Style Engine» con tipos de jugador animados; análisis completo o centrado en errores tácticos.
  Fritz 20: modo Bullet Training, comentarios con IA y voz. ChessBase Mobile se actualiza solo.
  [Reseña Fritz 21](https://en.chessbase.com/post/review-fritz-21) ·
  [Reseña Fritz 20](https://en.chessbase.com/post/review-fritz-20-a-revolutionary-leap-forward-in-chess-software) ·
  [ChessBase Mobile](https://en.chessbase.com/post/chessbase-mobile-now-with-automatic-updates-and-many-improvements).
- Reseña App Store [O]: molestia por pasar a suscripción funciones que antes tenía; pide «replay training» (adivinar
  las jugadas de una partida) en móvil.
- **Lección para Jaque** [J]: público experto y de escritorio. Lo trasladable es el «replay training» (adivina la
  jugada del maestro) y rivales con estilo; el resto es bases de datos, fuera del objetivo de Jaque.

## 9. Duolingo Chess
- [C] Curso gratuito desde cero con lecciones cortas, puzzles y **mini-partidas guiadas con Oscar** (el personaje),
  partidas contra personas y revisión de partidas. [Blog Duolingo](https://blog.duolingo.com/chess-course) ·
  [Game Review](https://blog.duolingo.com/chess-game-review/).
- Críticas [O]: «inútil para no principiantes»; los puzzles fallados no se repasan («te equivocas y sigues»)
  ([reseña 2026](https://davidwilliamrosales.com/2025/08/18/duolingo-chess-review/),
  [blog Chess.com](https://www.chess.com/blog/raync910/duolingo-chess-review)).
- **Lección para Jaque** [J]: Duolingo es el competidor más parecido en *forma* (gratis, gamificado, desde cero). Jaque
  ya le gana en profundidad (5 niveles, FSRS, análisis). Lo que Duolingo tiene y Jaque no: **mini-partidas guiadas
  contra el personaje**, que es lo que convierte la teoría en juego para un principiante.

## 10. Magnus Trainer / Play Magnus / ChessKid
- Magnus Trainer [A/R]: lecciones y minijuegos cortos y gamificados; bots ajustables; críticas de inestabilidad y
  cierres. [App Store](https://apps.apple.com/app/id1097863089) · [Product Hunt](https://www.producthunt.com/products/magnus-trainer-ios-app/reviews).
- ChessKid: «mejor para niños» en comparativas ([Preply](https://preply.com/en/blog/best-apps-to-learn-chess/)); no
  encontré detalle verificable de su gamificación.

## 11. Noctie y rivales «humanos»
- Noctie [A]: 20 niveles de bots humanoides con feedback por jugada; reseñas independientes casi inexistentes; un
  directorio dice que su revisión es rudimentaria. [App Store](https://apps.apple.com/app/id6444289077) ·
  [AlternativeTo](https://alternativeto.net/software/noctie-ai/about).
- [J] El deseo de un rival que **falle como un humano de tu nivel** es real (Maia, Noctie, Fritz Style Engine), pero
  Stockfish con «Skill Level» comete errores poco naturales. Hay soluciones baratas a medio camino (ver NEW-001).

## 12. Visualización y juego a ciegas (apps especializadas)
- Chessvis [R]: 4,3★ (18 valoraciones) — «la mejor herramienta para aprender visualización»; puzzles, partida a ciegas
  y seguir jugadas. [App Store](https://apps.apple.com/us/app/chessvis/id1229226444).
- DarkSquares [A]: ruta de color de casillas → partida completa a ciegas, medallas bronce/plata/oro, offline.
  [App Store](https://apps.apple.com/app/id6758460463). EyeGambit, MindChess, Blindfold Chess: muestras de 0–20
  valoraciones [A]. [J] Nicho con poca evidencia de masas, pero barato y muy pedagógico en N1–N2 (coordenadas,
  colores, rutas del caballo) y en N4–N5 (cálculo).

## 13. Lucas Chess (libre, escritorio)
- [C/R] Entrenamiento gratuito muy amplio: «Learn tactics by repetition», mates y finales, «Find best move» con
  posiciones de tus partidas, tutor que avisa del error durante la partida y deja repetir.
  [SourceForge](https://sourceforge.net/projects/lucaschessr/) ·
  [blog Chess.com](https://chess.com/blog/ghefley/lucas-chess-r-a-training-suite) ·
  [blog Lichess](https://lichess.org/@/mullerrj/blog/learning-from-mistakes-when-they-happen-with-lucas-chess/he1cgG3P).

## 14. ChessDojo (programa de entrenamiento)
- [C/R] Programa por franjas de rating: cada franja tiene tareas (táctica, libros, partidas de maestros, aperturas,
  posiciones de sparring) y la idea «si cumples los requisitos, llegas al siguiente nivel». Reseña de usuario 9/10.
  [FAQ](https://www.chessdojo.club/training-program-faq) ·
  [filosofía](https://www.chess.com/blog/ChessDojo/the-real-philosophy-of-the-dojo-training-program) ·
  [reseña](https://www.chess.com/blog/GoldsmanB/my-review-of-the-chess-dojo-training-program).
- [J] Muy alineado con «de cero a experto»: requisitos visibles para subir de nivel.

## 15. Revisión gratuita de partidas (Chessigma, wintrcat…)
- [R] Herramientas gratis que replican Game Review de Chess.com (clasificaciones, precisión) sin explicaciones.
  [blog 2026](https://www.chess.com/blog/Alexander-PC/stop-paying-for-chess-analysis-the-4-best-free-tools-in-2026) ·
  [wintrcat](https://www.chess.com/blog/GM_of_Australia/free-game-review-with-wintrcat). Hay quien cree que Game Review
  «es casi inútil» para principiantes ([foro](https://www.chess.com/forum/view/for-beginners/does-anyone-else-think-the-game-review-feature-is-kind-of-useless?lc=1)) [O].
- [J] La revisión automática ya es una mercancía; el valor está en **qué haces después** (entrenar esos errores).
  Jaque ya conecta revisión → errores → plan; es una fortaleza a destacar, no a rehacer.

---

## Síntesis transversal [J]
**Lo que más valoran los usuarios (patrones repetidos, no opiniones sueltas):**
1. Feedback inmediato y comprensible sobre *sus* jugadas (Coach de Chess.com, Learn from your mistakes).
2. Entrenar con sus propias partidas (Lichess, Aimchess, Lucas, Chessbook) — y pedir que sea *sobre todas* a la vez.
3. Modos rápidos con medición creíble (Puzzle Rush/Storm).
4. Gratis y sin muros: los límites diarios son la queja nº 1 contra Chess.com, Aimchess, ChessTempo.
5. Offline y en el móvil (Chess King).
6. Practicar posiciones jugándolas, no solo mirándolas (Lichess Practice, Advantage Capitalization).

**Problemas repetidos en otras apps:** muros de pago y planes confusos; ratings de puzzles inestables; repasos que se
acumulan; explicaciones abundantes pero vacías; contenido pensado para titulados; apps móviles inestables o menos
completas que la web; rival de práctica que juega de forma antinatural.

**Qué tiene ya Jaque y está a la altura** (no proponer de nuevo): curso de 5 niveles con 242 lecciones y repaso FSRS;
puzzles por tema con Glicko-2, del día, contrarreloj/supervivencia/sin fallos y repaso de fallados; repertorios por
nivel con FSRS por jugada y notas; importación de Lichess/Chess.com, análisis con Stockfish, momentos clave, «Practicar
desde aquí», errores de tus partidas a repaso, Insights por fase/tema/apertura/reloj, rivales (scout); plan diario
adaptativo; racha con congeladores, XP, objetivo diario, medallas; prueba de nivel; offline; sync.

**Qué le falta (huecos reales):** partidas completas contra un rival dentro de la app; práctica jugable de finales y de
ventajas; visión del tablero (coordenadas/visualización); requisitos visibles para subir de nivel; convertir
desviaciones de repertorio en líneas; historial de puzzles; compartir/copiar posición. Detalle: `FEATURE_IDEAS.md`.

---

## 16. Profundización (2026-12-15, a petición del usuario)

### 16.1 Explorar variantes en una partida ya jugada («¿y si hubiera movido…?») → NEW-020
- Lichess [C]: en el tablero de análisis de cualquier partida puedes jugar otra jugada y se crea una variante (también
  anidadas); el árbol muestra todas las exploradas; botón/tecla `x` para ver qué jugaría el rival
  ([cómo analizar variantes](https://lichess.org/@/Trollmaster_26/blog/how-to-analyze-variations/W9Q4GNhr),
  [Studies](https://Lichess.org/blog/V0KrLSkAAMo3hsi4/study-chess-the-lichess-way)). Quejas [R]: solo se exporta la
  línea principal ([foro](https://lichess.org/forum/lichess-feedback/import-and-export-analysis-pgn-with-variations));
  el plegado de variantes confunde ([foro](https://lichess.org/forum/lichess-feedback/my-problem-with-the-analysisstudy-collapseexpand-mechanism-in-lichess)).
- Chess.com [R]: el tablero de análisis guarda variantes, pero es fácil pulsar «reset» y perderlas (misma fuente).
- Jaque hoy (código): el tablero de `GameReviewView.tsx:155` no deja mover piezas; `AnalysisPage.tsx` sí deja mover,
  pero sin árbol (jugar en medio borra lo posterior, `onMove` línea 82) y no se puede abrir con una partida.
- [J] Lo que no hacen bien los demás y Jaque puede hacer: **veredicto inmediato y en lenguaje sencillo** de la jugada
  probada («Buena idea: tan buena como la mejor» / «Pierde el alfil: mira por qué») y no perder nunca la variante.

### 16.2 NEW-007 Tácticas a ciegas — evidencias
- Estudio piloto (blog de Chessable) [R]: resolver tácticas a ciegas pareció mejorar el rendimiento de juego; luego
  ampliado a un artículo de 2024 («Enhancing chess skills through blindfolded tactics…») que no pude leer
  ([blog](https://www.chess.com/blog/Chessable/blindfold-chess-tactics-project)). Cita trabajos de Saariluoma sobre
  memoria en el ajedrez a ciegas (no verificados).
- Divulgación científica [O]: cuánto se puede mejorar la imagen mental y con qué métodos sigue abierto
  ([blog «Science of chess»](https://lichess.org/@/NDpatzer/blog/science-of-chess-how-does-chess-calculation-depend-on-words-vs-pictures/gBpG2olI));
  una encuesta de 165 jugadores comentada por un entrenador sostiene que la «imagen mental» no lo es todo
  ([SayChess](https://saychess.substack.com/p/what-should-happen-in-your-head-when)).
- Implementaciones: Listudy (tablero de dos jugadas antes), Aimchess (visualización), Chessvis (§4, §5, §12).
- [J] Evidencia sugerente pero pequeña; el formato es barato con los datos actuales (ver ficha ampliada).

### 16.3 NEW-008 Ciclos de puzzles (método Woodpecker) — por qué es dudosa
- Método [R]: resolver el mismo conjunto grande de tácticas varias veces (hasta siete ciclos), cada ciclo más rápido.
- Evidencia [R/O]: solo resultados de los propios autores (normas de GM de Tikkanen, coautor del libro) y casos
  anecdóticos; sin estudio controlado. Críticas: puede que se memoricen posiciones concretas en vez de patrones; los
  intervalos *decrecientes* van al revés que la repetición espaciada; conjunto genérico de tácticas; posiciones
  ambiguas. A favor: estructura que ayuda a ser constante; «probablemente no mejor ni peor que otro plan constante».
  ([CheckRaiseMate en Lichess](https://lichess.org/@/CheckRaiseMate/blog/the-woodpecker-method/m4cW82R0) ·
  [Zwischenzug](https://zwischenzug.substack.com/p/the-woodpecker-method) ·
  [revisitado](https://zwischenzug.substack.com/p/the-woodpecker-method-revisited) ·
  [foro Chess.com](https://www.chess.com/forum/view/general/the-woodpecker-method?lc=1) ·
  [Quality Chess](https://blog.qualitychess.co.uk/?p=6598)).

### 16.4 NEW-013 Retos semanales — evidencias
- Duolingo [R]: pasó su reto mensual de *objetivo de XP* a *misiones* porque la gente acumulaba XP en los últimos días
  del mes en lugar de volver a diario; las misiones mensuales se completan sumando misiones diarias y dan una medalla
  coleccionable ([Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2025/4/14/duolingo-how-the-15b-app-uses-gaming-principles-to-supercharge-dau-growth)).
  Duolingo dice que optimiza las misiones diarias con su métrica de «tiempo aprendiendo bien»
  ([blog Duolingo](https://blog.duolingo.com/time-spent-learning-well)), sin publicar cifras.
- Un ex-CPO de Duolingo cuenta que un experimento de gamificación (otra mecánica) dio **resultado neutro** en retención
  ([Lenny's Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)): no toda mecánica funciona.
- [J] Lección: retos por *actividades variadas*, no por XP; dentro del plan, no aparte.

## 17. NEW-014 Rival «humano» (Maia) — viabilidad (2026-12-20, sesión I12)
Fuentes consultadas el 2026-12-20; tamaños medidos sobre los ficheros publicados.

| Modelo | Licencia (código / pesos) | Formato | Tamaño | En navegador |
|---|---|---|---|---|
| **Maia-1** (9 redes, 1100–1900 de 100 en 100) | GPL-3.0 (repo; sin licencia aparte para los pesos, que van en el repo) | red de lc0 `.pb.gz` (protobuf, LINEAR16) | **1,24–1,33 MB cada una**; las 9 = 11,6 MB | no hay ONNX oficial; red pequeña (6 bloques × 64 filtros, SE) |
| **Maia-2** (modelo único, rapid y blitz) | MIT, código y pesos (`rapid_model.pt`, `blitz_model.pt`) | PyTorch `.pt` | sin cifra publicada en el README | habría que convertirlo a ONNX nosotros |
| **Maia-3** (5M/23M/79M parámetros) | AGPL-3.0 (código; licencia de pesos no indicada en el repo) | PyTorch `.pt` | la web la usa como ONNX de **45,7 MB** (`maia3_simplified.onnx`) | maiachess.com la ejecuta con onnxruntime-web |

- Maia-1: [repo CSSLab/maia-chess](https://github.com/CSSLab/maia-chess) (GPL, «saved as Leela Chess networks», se
  carga con lc0 `go nodes 1`) · tamaños: [API del repo, `maia_weights/`](https://api.github.com/repos/CSSLab/maia-chess/contents/maia_weights)
  · formato: [net.proto de lczero-common](https://github.com/LeelaChessZero/lczero-common/blob/master/proto/net.proto)
  (lo comprobamos leyendo la cabecera: entrada clásica de 112 planos, red SE, política convolucional, valor WDL).
- Maia-2: [repo CSSLab/maia2](https://github.com/CSSLab/maia2) (MIT para código y pesos; recomienda Maia-3 para
  proyectos nuevos) · [artículo](https://arxiv.org/abs/2409.20553).
- Maia-3: [repo CSSLab/maia3](https://github.com/CSSLab/maia3) (AGPL-3.0; motor UCI en Python) ·
  [frontend de maiachess.com](https://github.com/CSSLab/maia-platform-frontend) (GPL-3.0; `public/maia3/maia3_simplified.onnx`
  45,7 MB; `public/ort/ort-wasm-simd-threaded.wasm` 11,8 MB; la red se guarda en IndexedDB).
- onnxruntime-web: [despliegue](https://onnxruntime.ai/docs/tutorials/web/deploy.html) (desde la v1.19 funciona con
  CSP restrictiva si se sirven sus ficheros; el *proxy worker* no, porque usa Blob) ·
  [opciones](https://onnxruntime.ai/docs/tutorials/web/env-flags-and-session-options.html) (multihilo solo con
  `crossOriginIsolated`; `numThreads = 1` si no) · [WebGPU](https://onnxruntime.ai/docs/tutorials/web/ep-webgpu.html)
  (contexto seguro; Chrome/Edge recientes, también Android; Firefox y Safari con bandera o en pruebas).

**Conclusiones [J]**
- *Licencia*: Maia-1 (GPL-3) es compatible con Jaque (GPL-3) y se puede redistribuir; hay que acreditarla (hecho en
  «Acerca de»). Maia-2 (MIT) también lo sería; Maia-3 (AGPL) añadiría obligaciones de red y la licencia de sus pesos
  no está clara: descartado por ahora.
- *Tamaño*: Maia-1 ≈ 1,3 MB por nivel (gzip). Con 5 niveles (1100, 1300, 1500, 1700, 1900) son 6,4 MB, descargados
  solo al jugar contra el rival humano o con «Descargar todo». Maia-3 en navegador = 45,7 MB + 11,8 MB de runtime: no
  razonable para móvil.
- *Runtime*: la red de Maia-1 es tan pequeña (~38 M multiplicaciones por jugada) que no hace falta onnxruntime: una
  implementación propia en TypeScript (≈300 líneas, sin WASM) evita los 11,8 MB del runtime, no toca la CSP
  (`script-src 'self' 'wasm-unsafe-eval'` ya existente ni `worker-src`) y funciona en cualquier WebView de Android.
- *Latencia medida*: ≈50 ms por jugada en escritorio (Node y navegador de la vista previa); en un móvil de gama
  media se estima 3–5× más (≈150–250 ms) [J, no medido en dispositivo], por debajo del tiempo que ya piensa el motor.
- *Limitaciones*: Maia-1 solo cubre 1100–1900 (el nivel 1 juega como 1100, algo más fuerte que el rival «entrenador»);
  sin búsqueda, puede dejar pasar mates (es lo que hace un humano de ese nivel).
