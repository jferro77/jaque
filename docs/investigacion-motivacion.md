# Investigación de incentivos y motivación (Fase 1 del plan de diversión, 2026-12-20)

Jaque ya tiene casi todas las piezas de una app que engancha: XP, racha con congeladores, 48 logros, reto semanal,
minijuegos con medallas, entrenador y FSRS. Lo que falla es el **momento**. Los aciertos no suenan a nada, los
hitos del día pasan en un aviso pequeño, las lecciones son una lista y el repaso no se ve. La evidencia de Duolingo,
de las apps de ajedrez y de la literatura apunta en la misma dirección. Funcionan las recompensas que **informan
de una competencia real** y llegan justo después del acierto: el feedback ligado al éxito, el camino visible, las
estrellas por precisión, la racha indulgente con reparación y las marcas personales. Fallan, o «queman», las que
**controlan o castigan**: vidas y energía, ligas con XP como único criterio, apuestas de racha, cajas al azar,
reinicios a cero y avisos que culpabilizan. Para Jaque, lo más rentable es barato: una pantalla de fin común con
XP animado y estrellas, un contador y un final para cada bloque de puzzles, celebrar a pantalla completa el
objetivo diario y el primer día de racha, y hacer visible el repaso. Este documento cataloga 40 mecánicas con su
fuente y su recomendación, y relaciona cada punto muerto observado en Jaque con la mecánica que lo resuelve.

---

## 1. Método y límites

**Fuentes.** Cinco notas de investigación del 2026-12-20: Duolingo y Duolingo Chess; apps de ajedrez (Chess.com,
Lichess, Chessigma, ChessKid, Chessly, Chess King); apps de repaso (Chessable, Brilliant, Anki, Memrise, WaniKani,
Execute Program, Clozemaster); literatura científica; y un recorrido de Jaque como usuario nuevo (navegador
integrado, 375×812, origen limpio). Las funciones, la competencia y los huecos de Jaque frente a otras apps ya
están en `docs/jaque-improvement/COMPETITIVE_RESEARCH.md` (síntesis transversal) y aquí no se repiten. Este
documento solo trata la **motivación**.

**Etiquetas.**
- **[C]** Fuente oficial: blog, centro de ayuda, documento de la empresa o informe a inversores.
- **[R]** Usuarios: foros, reseñas, peticiones, blogs personales.
- **[O]** Opinión o prensa: análisis, newsletters, reseñas editoriales.
- **[L]** Literatura científica.
- **[J]** Conclusión propia.

**Límites.**
- Casi todas las cifras de Duolingo vienen de la propia empresa: su blog, el podcast de Lenny o el ex-CPO. Son afirmaciones de parte y en su mayoría no tienen detalle metodológico.
- Ninguna app de ajedrez publica datos de retención sobre sus mecánicas de juego. Para ajedrez solo hay testimonios.
- Lichess devolvió error 403. Sus datos vienen de fragmentos de búsqueda de páginas oficiales.
- No se pudieron verificar los congeladores de Chessigma (2026), las reglas de Puzzle Rush y Puzzle Streak, las cifras A/B del artículo sobre el algoritmo de notificaciones de Duolingo, ni el +1,7 % de retención atribuido a las animaciones de Duolingo (solo aparece en un fragmento).
- Las referencias de literatura marcadas **«por verificar»** se citan de memoria en las notas, sin volver a abrirlas. La cita es fiable, pero las cifras exactas hay que comprobarlas antes de usarlas fuera de este documento.
- Sonido y vibración de Jaque no se pudieron comprobar en el navegador integrado.

---

## 2. Resumen

- **Funciona el feedback ligado al éxito, no el exagerado.** Un experimento preregistrado con 1.699 personas encontró que el feedback que depende del acierto sube la competencia y la curiosidad, y que amplificarlo sin más (más partículas, más ruido) las *bajó* ([Kao et al., CHI '24](https://doi.org/10.1145/3613904.3642656)) [L]. Jaque debe celebrar cada acierto un poco y los logros difíciles mucho, sin tapar nunca el tablero.
- **XP como información, no como pago.** Las recompensas esperadas y condicionadas a hacer la tarea reducen la motivación intrínseca (d entre −0,28 y −0,40), y el feedback verbal informativo la aumenta ([Deci, Koestner y Ryan 1999](https://pubmed.ncbi.nlm.nih.gov/10589297/)) [L]. El ajedrez ya interesa por sí mismo, así que la capa extrínseca debe ser ligera e informativa: «+15 XP · Clavada 60 %».
- **La racha funciona si perdona.** Destacar una racha rota hace que la gente abandone, y poder repararla atenúa el efecto ([Silverman y Barasch 2023](https://doi.org/10.1093/jcr/ucac029)) [L]. Chess.com ya pausa la racha dos días de forma automática ([soporte](https://support.chess.com/en/articles/9714718-what-are-streaks)) [C]. Jaque tiene congeladores. Le faltan la reparación, el modo calma y celebrar el primer día.
- **El camino visible importa más que el formato de la lección.** Duolingo pasó a un camino único para que los nuevos sepan qué hacer ([NBC](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655)) [O], y los principiantes de Chess.com protestan cuando su camino desaparece ([foro](https://www.chess.com/forum/view/site-feedback/what-happened-to-the-lesson-librarys-guided-path?lc=1)) [R]. La mayor palanca a largo plazo de Jaque es la Fase 4.
- **El repaso engancha cuando se ve progresar, no como una deuda.** Los usuarios abandonan por los montones de pendientes ([Chessable, 9.000 repasos](https://lichess.org/@/datajunkie/blog/4-lifetime-repertoires-10-things-to-avoid-when-learning-openings-on-chessable/SedowvEI)) [R] y por los reinicios a cero ([WaniKani](https://community.wanikani.com/t/from-guru-to-apprentice/18461)) [R]. Encaja con FSRS: grietas graduales, estado «dominado», tope diario, orden por riesgo y bonus de rescate. Este último no se ha encontrado en ninguna app [J].
- **La competición tiene el mayor efecto y el mayor desgaste.** Las ligas de Duolingo dieron +17 % de tiempo ([Lenny's](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)) [O], pero son la mecánica más criticada por inflar XP sin aprender ([Mogavi et al.](https://arxiv.org/abs/2203.16175)) [L]. Para Jaque, sin conexión: «tú contra tu semana pasada». La cooperación entre amigos tiene mejor evidencia publicada que la competición (+22 %, [Friend Streak](https://blog.duolingo.com/product-lessons-friend-streak/)) [C].
- **En Jaque hay 13 puntos muertos.** Diez se resuelven en las Fases 3–5 con mecánicas de coste bajo o medio. Los más graves: un fin de lección plano, el bloque «4 puzzles» sin final y el objetivo diario anunciado en un aviso pequeño.

---

## 3. Lo que dice la literatura

**Autodeterminación (SDT).** El disfrute y la preferencia por un juego dependen de que el jugador se sienta
competente y autónomo ([Ryan, Rigby y Przybylski 2006](https://doi.org/10.1007/s11031-006-9051-8), por
verificar) [L]. En un experimento (N≈419), insignias, tablas y gráficas de rendimiento subieron la *competencia*
percibida y el sentido de la tarea. La autonomía no cambió de forma significativa
([Sailer et al. 2017](https://doi.org/10.1016/j.chb.2016.12.033)) [L]. Puntos, niveles y tablas aumentan la
*cantidad* de trabajo, pero no su calidad ni la motivación intrínseca
([Mekler et al. 2017](https://doi.org/10.1016/j.chb.2015.08.048), por verificar) [L]. → *Diseño:* las insignias
certifican habilidad («Mate en 2: dominado»), no tiempo dedicado. La autonomía se consigue dejando elegir qué
entrenar y saltar con una prueba, no con más elementos de juego.

**Sobrejustificación.** Según el metaanálisis de 128 experimentos, las recompensas condicionadas a participar
(d = −0,40), a completar (−0,36) o al rendimiento (−0,28) reducen la motivación intrínseca de libre elección. El
elogio verbal la aumenta (≈ +0,33). Las recompensas tangibles *inesperadas* no tienen efecto (≈ 0,01; decimales
por verificar) ([Deci, Koestner y Ryan 1999](https://doi.org/10.1037/0033-2909.125.6.627)) [L]. El efecto también
aparece en contextos educativos ([Deci et al. 2001](https://doi.org/10.3102/00346543071001001), por verificar) [L].
Cameron y Pierce (1994) llegaron a la conclusión contraria, pero su revisión recibió críticas metodológicas
([Springer](https://link.springer.com/doi/10.1007/BF03392017)) [L]. En un curso de 16 semanas, la sección con
insignias y tabla de clasificación acabó con *menos* motivación y peor nota final
([Hanus y Fox 2015](https://doi.org/10.1016/j.compedu.2014.08.019)) [L]. → *Diseño:* nada de contratos del tipo
«resuelve 10 → cofre». Los desbloqueables se ganan con hitos de dominio. Los textos deben informar («Has visto la
clavada»), nunca controlar.

**Recompensa variable.** Hay indicios de que la recompensa *incierta* dentro de un juego educativo aumenta el
compromiso y podría ayudar a recordar. La evidencia es preliminar y viene de un solo grupo
([Howard-Jones et al. 2011](https://research-information.bris.ac.uk/en/publications/toward-a-science-of-learning-games/);
[2016, fMRI](https://pmc.ncbi.nlm.nih.gov/articles/PMC4705349)) [L]. El éxito incierto alimenta la curiosidad,
que es lo único que predijo el tiempo de juego libre ([Kao et al. 2024](https://doi.org/10.1145/3613904.3642656)) [L].
Al otro lado, el gasto en cajas de botín se asocia al juego problemático (r ≈ 0,26,
[Spicer et al. 2022](https://doi.org/10.1177/14614448211027175), por verificar) [L]. → *Diseño:* la variabilidad
honesta es la **incertidumbre de acertar** (dificultad cerca del nivel del jugador, una jugada brillante
reconocida por sorpresa), no un premio al azar. Si hay cofres, su contenido se conoce de antemano.

**Rachas.** Siete estudios: destacar una racha intacta aumenta el compromiso. Destacar una rota lo reduce, sobre
todo si la persona se culpa a sí misma. El efecto se atenúa si la racha se puede reparar
([Silverman y Barasch 2023](https://doi.org/10.1093/jcr/ucac029)) [L]. Tras romper una racha, algunos
participantes llegaron a cambiar de idioma antes que empezar de cero
([CU Boulder](https://www.colorado.edu/business/news/2023/04/20/research-streaks-marketing-tech-barasch)) [L].
Las metas con «reservas de emergencia» (un margen pactado de antemano y con un pequeño coste) mantienen la
constancia después de un fallo
([Sharif y Shu 2021](https://anderson-review.ucla.edu/wp-content/uploads/2021/03/Sharif-Shu_EmergencyReserveFailure_OBHDP2019.pdf);
[2017](https://marketing.wharton.upenn.edu/wp-content/uploads/2016/10/Designing-More-Effective-Goals-by-Using-Emergency-Reserves-A-Field-Experiment.pdf)) [L].
Faltar un día no altera la formación de un hábito (mediana de 66 días,
[Lally et al. 2010](https://doi.org/10.1002/ejsp.674), por verificar) [L]. → *Diseño:* los congeladores se ganan
con un pequeño esfuerzo. Una racha rota se repara y nunca se muestra como fracaso. Los totales acumulados nunca
vuelven a cero.

**Gamificación que funciona.** Metaanálisis: efecto cognitivo g = 0,49, motivacional g = 0,36 y conductual
g = 0,25. Solo el cognitivo se mantiene en los estudios más rigurosos. La ficción y la interacción social moderan
el efecto conductual ([Sailer y Homner 2020](https://link.springer.com/article/10.1007/s10648-019-09498-w)) [L].
Otro metaanálisis obtiene g = 0,50 y atribuye el beneficio al seguimiento del progreso, el reconocimiento y la
claridad de metas ([Bai et al. 2020](https://doi.org/10.1016/j.edurev.2020.100322)) [L]. Las estimaciones de
0,78–0,82 ([Zeng et al. 2024](https://doi.org/10.1111/bjet.13471);
[Li et al. 2023](https://www.frontiersin.org/articles/10.3389/fpsyg.2023.1253549/full)) incluyen muchos
estudios cortos y probablemente están infladas por la novedad [L]. → *Diseño:* hay que contar con que puntos e
insignias pierdan fuerza en semanas
([Koivisto y Hamari 2014](https://doi.org/10.1016/j.chb.2014.03.007), por verificar). Lo que sostiene a largo
plazo es el progreso visible de habilidad, el contenido nuevo y el reto bien calibrado.

**Gamificación que quema.** Zagal, Björk y Lewis clasifican los patrones oscuros en temporales (grindeo, jugar con
cita previa), monetarios (pagar para saltar) y sociales ([FDG 2013](https://gup.ub.gu.se/file/101018)) [L]. Un
análisis de nueve años de foros de Duolingo describe el «mal uso de la gamificación»: competitividad, exceso de
juego y efecto rebaño, que hacen perder tiempo y aprender peor ([Mogavi et al. 2022](https://arxiv.org/abs/2203.16175)) [L].
Deterding propone construir sobre «átomos de habilidad» y no sobre capas de puntos
([2012](https://doi.org/10.1145/2212877.2212883), por verificar) [L].

**Feedback «jugoso».** Un nivel moderado de efectos da mejor experiencia que ninguno o que demasiados
([Kao 2020](https://doi.org/10.1016/j.entcom.2020.100359)) [L]. Los adornos visuales mejoran la competencia
percibida, pero no el rendimiento ([Hicks et al. 2019](https://doi.org/10.1145/3311350.3347171), por verificar) [L].
No se ha encontrado ningún estudio que relacione estos efectos con el aprendizaje. → *Diseño:* la intensidad va
en proporción al logro, las animaciones se pueden saltar y nunca bloquean la siguiente jugada, y se respetan el
movimiento reducido y el silencio.

**Dificultades deseables, gradiente de meta y nuevo comienzo.** Recuperar de memoria rinde más que releer
(g ≈ 0,51, [Adesope et al. 2017](https://doi.org/10.3102/0034654316689306), por verificar), aunque se perciba
como más pesado ([Bjork y Bjork 2011](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf)) [L].
La gente acelera al acercarse a una meta y frena después de conseguirla
([Kivetz et al. 2006](https://doi.org/10.1509/jmkr.43.1.39), por verificar) [L]. Una tarjeta con 2 de 10 sellos
ya puestos se completó un 34 % de las veces, frente al 19 % de una de 8 vacía
([Nunes y Drèze 2006](https://doi.org/10.1086/500480), por verificar) [L]. Los hitos del calendario (empieza la
semana o el mes) disparan propósitos nuevos ([Dai et al. 2014](https://doi.org/10.1287/mnsc.2014.1901), por
verificar) [L]. → *Diseño:* mostrar siempre la siguiente meta justo después de cada premio. El progreso inicial
debe ser real (por ejemplo, el crédito de la prueba de nivel), nunca inventado. Para volver: «Nueva semana, nuevo
objetivo», no «Has perdido la racha».

---

## 4. Catálogo de mecánicas

Formato: **qué es y quién lo usa · por qué motiva · críticas · fuentes**, y después la recomendación, el impacto,
el coste y la fase. «Ya existe» indica que Jaque lo tiene y solo hay que ajustarlo.

### 4.1 Bucle corto (segundos: cada jugada)

**M1. Feedback inmediato ligado al acierto (color, sonido, vibración y «+XP» que vuela a la cabecera)**
- *Qué:* cada acierto produce un efecto proporcional y la XP se mueve a la vista. Duolingo invierte mucho en animación ([blog](https://blog.duolingo.com/streak-milestone-design-animation)) [C]. Chess.com da puntos por cada puzzle ([soporte](https://support.chess.com/en/articles/9681952-what-are-puzzle-points)) [C].
- *Por qué:* el feedback que depende del éxito aumenta la competencia, la sensación de efecto y la curiosidad ([Kao et al. 2024](https://doi.org/10.1145/3613904.3642656)) [L].
- *Críticas:* amplificar sin relación con el éxito resta motivación (mismo estudio), y el exceso empeora la experiencia ([Kao 2020](https://doi.org/10.1016/j.entcom.2020.100359)) [L].
- **Recomendación: Sí.** Es el bucle corto de los principios. Debe escalar con el logro y no tapar nunca el tablero. Impacto **alto** · coste **bajo** · Fase **3** (motor `juice.ts`) y **5**.

**M2. Combo por aciertos seguidos**
- *Qué:* en Puzzle Storm de Lichess, cada jugada correcta llena una barra que da segundos extra (+3 s a las 5 jugadas, hasta +10 s). Un fallo vacía la barra y quita 10 s, pero no acaba la partida ([lichess.org/page/storm](https://lichess.org/page/storm)) [C]. Chess.com da bonus por aciertos consecutivos a partir del segundo ([soporte](https://support.chess.com/en/articles/9681952-what-are-puzzle-points)) [C].
- *Por qué:* premia la precisión mantenida y deja un fallo como coste pequeño, sin castigo.
- *Críticas:* si el combo depende de la velocidad, castiga a quien piensa (ver M6).
- **Recomendación: Adaptado.** Combo por precisión (×2, ×3…) con un tono que sube, sin reloj, salvo en los modos que ya son contrarreloj. Impacto **alto** · coste **bajo** · Fase **5**.

**M3. Reconocer una jugada brillante «!!» del propio jugador**
- *Qué:* Chess.com marca algunas jugadas como brillantes, y los usuarios lo viven como «un momento emocionante» ([club](https://www.chess.com/clubs/forum/view/unleashing-your-inner-brilliancy-a-deep-dive-into-the-world-of-the-brilliant-move)) [R]. Incluso piden poder celebrarlas ([foro](https://www.chess.com/forum/view/suggestions/let-the-user-celebrate-awesome-moves?lc=1)) [R].
- *Por qué:* es una recompensa rara, variable y ganada: la sensación de haber visto algo que otros no ven ([Lichess blog](https://lichess.org/@/HollowLeaf/blog/in-search-of-brilliancies-in-chess/YXvlaw8x)) [R]. Encaja con la «variabilidad honesta» [L].
- *Críticas:* si se concede con demasiada facilidad pierde valor ([club](https://www.chess.com/clubs/forum/view/brilliants-on-chess-com-a-deeper-dive-into-the-double-exclamation-point)) [R].
- **Recomendación: Adaptado.** Solo para hallazgos reales, como un sacrificio correcto o un puzzle muy por encima del rating, validados por Stockfish. Celebración especial y, por tanto, rara. Impacto **medio** · coste **medio** · Fase **5**.

**M4. Aprender haciendo: cada paso pide una acción**
- *Qué:* las lecciones de Chess.com cambiaron los vídeos por «retos interactivos» con el entrenador ([soporte](https://support.chess.com/en/articles/8609703-how-do-lessons-work)) [C]. Duolingo Chess pasa de órdenes guiadas («mueve el alfil aquí») a retos abiertos ([blog](https://blog.duolingo.com/chess-course)) [C]. Chess King hace que juegues tú mismo las jugadas de la teoría ([App Store](https://apps.apple.com/us/app/id1305823239)) [C].
- *Por qué:* cada paso es una oportunidad de acertar. Leer no da competencia.
- *Críticas:* en Duolingo Chess, las lecciones de 4–6 puzzles se quedan cortas para jugadores de nivel medio ([reseña](https://davidwilliamrosales.com/2025/08/18/duolingo-chess-review/)) [R].
- **Recomendación: Sí.** Convertir los pasos «explain» y el resumen en una pregunta o una jugada (por ejemplo, «toca la pieza que vale más»). Impacto **alto** · coste **medio** (contenido y validador) · Fase **4** (formato) y **8**.

**M5. Pistas graduadas que no regalan la jugada**
- *Qué:* en Chess King, las pistas van de sutiles a jugar la jugada por ti, y explican la idea y refutan los errores habituales ([App Store](https://apps.apple.com/us/app/id1305823239)) [C/R].
- *Por qué:* mantienen la incertidumbre del éxito (curiosidad) y evitan la frustración.
- *Críticas:* en Duolingo Chess, la pista de Oscar revela la solución ([reseña](https://davidwilliamrosales.com/2025/08/18/duolingo-chess-review/)) [R]. En Chess King, los fallos no se explican ([android-stats](https://android-stats.com/d/com.chessking.android.learn/reviews)) [R].
- **Recomendación: Sí.** Tres niveles (zona → pieza → jugada) y menos XP según el nivel de pista, sin castigo. Impacto **medio** · coste **bajo** · Fase **5**.

**M6. Recompensar la velocidad (XP o racha por ir rápido)**
- *Qué:* en Duolingo Chess, la XP y la racha premian resolver deprisa, «cinco puzzles a toda prisa en vez de pensar uno» ([reseña](https://davidwilliamrosales.com/2025/08/18/duolingo-chess-review/)) [R]. Chess.com incluye bonus de velocidad ([soporte](https://support.chess.com/en/articles/9681952-what-are-puzzle-points)) [C].
- *Por qué motiva:* da sensación de ritmo.
- *Críticas:* en ajedrez premia justo lo contrario de calcular. Duolingo tuvo que reequilibrar la XP porque se podía «grindear» ([TSLW](https://blog.duolingo.com/time-spent-learning-well)) [C].
- **Recomendación: No** fuera de los modos explícitamente contrarreloj (Contrarreloj y Visión). Impacto **medio** (evita daño) · coste **bajo** · Fase **5** y **9** (auditoría).

**M7. Vidas, corazones o energía que bloquean**
- *Qué:* Duolingo cambió los corazones por la energía en 2025. Cada lección gasta energía, incluso las perfectas, y se recarga con gemas, anuncios o suscripción ([blog](https://blog.duolingo.com/duolingo-energy/)) [C].
- *Por qué motiva:* escasez. Sirve para vender la suscripción.
- *Críticas:* la propia Duolingo admite que con corazones los principiantes se quedaban sin vidas el doble de veces y que «equivocarse es parte de aprender» (mismo blog). Un usuario con 700 días de racha lo dejó por la energía ([Android Authority](https://www.androidauthority.com/quitting-duolingo-energy-system-3599842/)) [O]. La empresa reconoce «fricción de monetización» ([carta a inversores](https://investors.duolingo.com/static-files/0b55110c-2eb9-466d-8549-5459e0851290)) [C].
- **Recomendación: No.** Choca con el principio «nada de vidas que bloquean». Los modos Supervivencia y Sin fallos son elegidos por el jugador y está bien que existan. Impacto — · coste — · Fase —.

### 4.2 Bucle medio (minutos: fin de cada sesión)

**M8. Pantalla de fin común con XP que sube animado y comparación con el intento anterior**
- *Qué:* Duolingo cierra cada lección con XP y precisión, y los cofres forman parte de su economía ([Energy](https://blog.duolingo.com/duolingo-energy/)) [C]. En Chess King, los usuarios valoran ver las estadísticas «de una pasada a otra» ([App Store](https://apps.apple.com/us/app/id1305823239)) [R].
- *Por qué:* es el momento de competencia de la sesión. La mejora frente al intento anterior informa, y no paga [L: Deci et al.].
- *Críticas:* Duolingo no publica datos de su pantalla de fin, y ninguna fuente desglosa la secuencia.
- **Recomendación: Sí.** Una sola pantalla para lección, bloque de puzzles, repaso y práctica: XP que sube, precisión, estrellas, «antes 62 %, ahora 85 %», progreso del objetivo y logros ganados *dentro* de la pantalla. El botón principal es «Continuar», y «Repasar lo fallado» pasa a ser secundario. Impacto **alto** · coste **medio** · Fase **5**.

**M9. Estrellas por lección (1–3 según los aciertos a la primera)**
- *Qué:* Brilliant da +5 XP si más de la mitad de las respuestas son correctas al primer intento ([ayuda](https://brilliant.org/help/features/what-is-xp)) [C]. Las lecciones de Chess.com tienen puntuación ([soporte](https://support.chess.com/article/511-how-do-the-score-and-ratings-work-in-lessons)) [C].
- *Por qué:* invitan a repetir para mejorar. Es una meta visible que se puede alcanzar (gradiente de meta) [L].
- *Críticas:* si solo cuentan la velocidad, empujan a ir deprisa (M6).
- **Recomendación: Sí.** Solo por precisión a la primera. Se muestran en el nodo del camino. Impacto **alto** · coste **bajo** · Fase **4** (nodos) y **5** (pantalla).

**M10. Cofre honesto**
- *Qué:* los cofres de Duolingo dan energía y otros premios ([Energy](https://blog.duolingo.com/duolingo-energy/)) [C].
- *Por qué:* la anticipación. El éxito incierto genera curiosidad [L: Kao 2024].
- *Críticas:* un premio al azar se parece a una caja de botín ([Spicer et al.](https://doi.org/10.1177/14614448211027175), por verificar) [L]. Prometer cofres a cambio de tareas puede socavar la motivación ([Deci et al.](https://pubmed.ncbi.nlm.nih.gov/10589297/)) [L].
- **Recomendación: Adaptado.** El cofre va a mitad de unidad y al cumplir el objetivo diario. Su contenido es visible o determinista («el siguiente tablero de tu colección», un congelador, XP fija) y se abre con un toque, sin animación de tragaperras. No caduca si no se abre. Impacto **medio** · coste **bajo** · Fase **4** y **5**.

**M11. Ruleta, giro diario o caja de botín**
- *Qué:* ChessKid tiene «Spin the Wheel» cada 12 horas ([guía para padres](https://www.chesskid.com/learn/articles/parents-guide-chesskid-stars-and-gems)) [C].
- *Por qué motiva:* refuerzo de razón variable más un temporizador que te hace volver.
- *Críticas:* es lo más parecido a una tragaperras de todo el catálogo, y es un patrón temporal oscuro («jugar con cita previa») ([Zagal et al.](https://gup.ub.gu.se/file/101018)) [L].
- **Recomendación: No.** Choca con «sin patrones oscuros». Impacto — · coste — · Fase —.

**M12. Misiones diarias ordenadas: la primera fácil, las siguientes de progreso**
- *Qué:* las misiones diarias de Duolingo están «optimizadas con cuidado». La primera «te pone en marcha» y las siguientes empujan a avanzar. Los retos mensuales pasaron de XP a misiones porque el formato de XP provocaba «farmeo» a fin de mes ([TSLW](https://blog.duolingo.com/time-spent-learning-well)) [C].
- *Por qué:* entrar es fácil, la meta está clara y el criterio es la práctica regular, no el volumen.
- *Críticas:* para algunos usuarios, la insignia mensual llegó a pedir 100 misiones ([Duoplanet](https://newsletter.duoplanet.com/posts/how-many-quests-duolingo)) [O].
- **Recomendación: Adaptado.** Tres misiones diarias en el mismo sistema que el reto semanal, que ya existe. Las misiones no caducan con castigo. El reto semanal va *debajo* del plan del día. Impacto **alto** · coste **medio** · Fase **5**.

**M13. Celebración a pantalla completa de los hitos (objetivo diario, días de racha, nivel)**
- *Qué:* Duolingo rediseñó los hitos de racha (Duo se convierte en fénix) y añadió una tarjeta para compartir, con el resultado de que «más gente mantiene la racha», sin cifras ([blog](https://blog.duolingo.com/streak-milestone-design-animation)) [C].
- *Por qué:* la celebración marca el hito de aprendizaje, no un premio.
- *Críticas:* el aviso del +1,7 % de retención por las animaciones no se ha podido verificar.
- **Recomendación: Sí.** Celebrar el objetivo diario, el primer día de racha y los días 3, 7, 30… en lugar del aviso pequeño de ahora. Siempre se puede saltar. Impacto **alto** · coste **bajo** · Fase **5**.

**M14. Bloques finitos con contador y final**
- *Qué:* WaniKani agrupa los repasos en «tandas manejables» ([KB](https://knowledge.wanikani.com/wanikani/srs-stages/)) [C]. Las sesiones de palabras difíciles de Memrise tienen un máximo de 20 ([ayuda](https://memrise.zendesk.com/hc/en-us/articles/360015887577)) [C]. En Chessable se aconseja no pasar de unos 10 minutos de repaso ([Zwischenzug](https://zwischenzug.substack.com/p/how-to-use-chessable)) [O].
- *Por qué:* el final da cierre y recompensa. Un contador «2/4» aprovecha el gradiente de meta [L].
- *Críticas:* un flujo infinito no tiene momento de recompensa (observado en Jaque).
- **Recomendación: Sí.** «4 puzzles a tu nivel» como bloque 1/4…4/4 que termina en M8. Después se puede seguir libremente. Impacto **alto** · coste **bajo** · Fase **5**.

**M15. Potenciadores de XP y «hora feliz»**
- *Qué:* Duolingo ofrece potenciadores de XP temporales que sirven sobre todo para la liga. Android Authority los llama «trampa de UX» ([enlace](https://androidauthority.com/duolingo-xp-boost-ux-trap-3674572), no se pudo leer) [O]. Hay rivales que suben 1.300 XP justo antes del cierre ([Aftermath](https://aftermath.site/duolingo-gamification)) [O].
- *Por qué motiva:* urgencia artificial.
- *Críticas:* es un patrón temporal oscuro [L] e invita a hacer XP sin aprender.
- **Recomendación: No.** Choca con «sin urgencia falsa» y con XP = aprendizaje. Impacto — · coste — · Fase —.

### 4.3 Bucle largo (días y semanas: progresión)

**M16. Camino visible con el repaso dentro**
- *Qué:* en 2022, Duolingo cambió el árbol por un camino lineal con repasos «colocados en el momento justo» ([NBC](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655); [blog](https://blog.duolingo.com/new-duolingo-home-screen-design)) [C/O]. El Learn Path de Chess.com usa 4 niveles con un color cada uno ([soporte](https://support.chess.com/en/articles/8609703-how-do-lessons-work)) [C].
- *Por qué:* elimina la pregunta «¿qué hago ahora?» y da metas a la vista.
- *Críticas:* hay peticiones que lo llaman «extremadamente rígido» y piden el árbol ([change.org](https://www.change.org/p/reverse-duolingo-s-path-update)) [R]. En Chess.com, los principiantes piden un mapa real ([foro](https://www.chess.com/forum/view/for-beginners/a-call-for-a-real-beginner-roadmap-on-chess-com)) [R].
- **Recomendación: Adaptado.** Camino por unidades con el nodo actual destacado y el entrenador al lado, más autonomía: saltar con una prueba y dejar la lista como vista secundaria [L: SDT]. Así se unifican los contadores (0/33 frente a 1/41). Impacto **alto** · coste **alto** · Fase **4**.

**M17. Unidad dominada y jefe de unidad (requisitos para avanzar)**
- *Qué:* Duolingo aplica el estado «Legendary» a la unidad entera ([blog](https://blog.duolingo.com/new-duolingo-home-screen-design)) [C]. En Execute Program, una lección no se desbloquea hasta repasar bien sus prerrequisitos ([Matuschak](https://notes.andymatuschak.org/Execute_Program%E2%80%99s_lessons_don%E2%80%99t_unlock_until_you%E2%80%99ve_successfully_reviewed_their_prerequisites)) [O].
- *Por qué:* convierte el dominio opcional en una meta y da un cierre.
- *Críticas:* si el jefe bloquea sin alternativa, frustra. Además, Legendary pasó a ser un trofeo de retos ([duolingoguides](https://duolingoguides.com/?p=4875), sin verificar) [R].
- **Recomendación: Adaptado.** Un jefe al final de cada unidad (puzzles más práctica contra el entrenador), repetible y sin castigo. La corona o el color de unidad dominada refleja FSRS. Impacto **alto** · coste **medio** · Fase **4**.

**M18. Niveles de jugador y progreso que nunca se pierde**
- *Qué:* las estrellas de ChessKid «nunca se pierden ni se descuentan; solo suben» y hacen subir de nivel ([guía](https://www.chesskid.com/learn/articles/parents-guide-chesskid-stars-and-gems)) [C].
- *Por qué:* quita la aversión a la pérdida y da una progresión a largo plazo independiente del rating, que sube y baja.
- *Críticas:* los puntos pierden novedad en semanas ([Koivisto y Hamari](https://doi.org/10.1016/j.chb.2014.03.007), por verificar) [L].
- **Recomendación: Sí.** Niveles por XP total con nombre, emblema y celebración. Tras subir, se muestra la siguiente meta para compensar el bajón posterior al premio [L: Kivetz]. Impacto **medio** · coste **bajo** · Fase **7**.

**M19. Desbloqueables cosméticos ganados (tableros, piezas, entrenador, marcos)**
- *Qué:* en ChessKid, avatares, tableros y piezas temáticos se desbloquean con estrellas o con gemas que solo se ganan ([avatar](https://support.chesskid.com/en/articles/12315569-how-can-i-customize-my-avatar-on-chesskid); [tableros](https://www.chesskid.com/learn/articles/explore-the-new-chesskid-chessboards-and-pieces)) [C].
- *Por qué:* un premio que se ve y se queda. Si va ligado al dominio, también informa.
- *Críticas:* son recompensas casi tangibles y pueden socavar si se pactan por volumen [L: Deci et al.].
- **Recomendación: Adaptado.** Se desbloquean por hitos de dominio (unidad dominada, nivel) y no por tiempo. Se guardan en una vitrina de colección. Sin moneda intermedia (ver M20). Impacto **medio** · coste **medio** · Fase **7**.

**M20. Tienda con gemas o segunda moneda**
- *Qué:* las gemas de Duolingo recargan energía y pagan apuestas ([Energy](https://blog.duolingo.com/duolingo-energy/)) [C]. En Chess King, los usuarios llaman «adictivo» y caro a comprar cursos ([App Store](https://apps.apple.com/us/app/id1305823239)) [R].
- *Por qué motiva:* acumular y gastar.
- *Críticas:* abre la puerta a pagar para saltar ([Zagal et al.](https://gup.ub.gu.se/file/101018)) [L]. Las gemas de ChessKid son inofensivas porque no se compran, pero añaden una capa más.
- **Recomendación: No.** Sin pagos, una segunda moneda solo añade grindeo. Los desbloqueos van directos por hito. Impacto — · coste — · Fase —.

**M21. Logros que certifican habilidad, con «Casi lo tienes» visible (ya existe)**
- *Qué:* en un experimento, las insignias subieron la competencia percibida ([Sailer et al. 2017](https://doi.org/10.1016/j.chb.2016.12.033)) [L]. Los trofeos de ChessKid solo se dan por puestos reales en torneos ([soporte](https://support.chesskid.com/en/articles/8867585-who-gets-a-trophy-in-a-tournament)) [C]. Chessable reserva sus insignias de 500 millones y 1.000 millones de XP a los más constantes ([blog](https://www.chess.com/blog/Chessable/new-badges-and-year-in-review-now-available)) [C].
- *Por qué:* certifican competencia, y «casi lo tienes» aprovecha el gradiente de meta.
- *Críticas:* insignias más tabla de clasificación se asociaron con menos motivación en un curso ([Hanus y Fox](https://doi.org/10.1016/j.compedu.2014.08.019)) [L].
- **Recomendación: Adaptado.** Mantener los 48, sacar «Casi lo tienes» a Inicio y Progreso, anunciar los logros dentro de la pantalla de fin (no en un aviso que tapa la cabecera) y revisar los que premian volumen. Impacto **medio** · coste **bajo** · Fase **5** (aviso) y **7**.

**M22. XP ponderada al aprendizaje (anti-grindeo)**
- *Qué:* Duolingo mide el «Time Spent Learning Well» y dio más XP a las lecciones del camino «para que la recompensa corresponda al esfuerzo». Resultado: +1,1–1,8 millones de minutos al día ([TSLW](https://blog.duolingo.com/time-spent-learning-well)) [C].
- *Por qué:* la XP deja de premiar los atajos.
- *Críticas:* la práctica personalizada de Duolingo se convirtió en una fuente fácil de XP ([PCWorld](https://www.pcworld.com/article/2924235/why-i-fell-out-of-love-with-duolingo.html)) [O].
- **Recomendación: Sí.** Contenido nuevo y rescates pagan más que repetir lo fácil. Fallar rápido o ver la solución no da XP. Impacto **medio** · coste **bajo** · Fase **5** y **9**.

**M23. Resumen del mes o del año (tipo «Wrapped») y tarjeta para compartir**
- *Qué:* Chessigma tiene «Chess Wrapped» ([llms.txt](https://www.chessigma.com/llms.txt)) [C]. Chessable tiene su «year in review» ([blog](https://www.chess.com/blog/Chessable/new-badges-and-year-in-review-now-available)) [C]. Duolingo añadió una tarjeta para compartir los hitos de racha ([blog](https://blog.duolingo.com/streak-milestone-design-animation)) [C].
- *Por qué:* convierte tus propios datos en una recompensa y en un nuevo comienzo [L: Dai].
- *Críticas:* no se han encontrado.
- **Recomendación: Sí.** Resumen semanal y mensual sin conexión (los datos son locales) con una imagen compartible opcional. Impacto **medio** · coste **medio** · Fase **8**.

**M24. Marcas personales y «fantasma» de uno mismo**
- *Qué:* Puzzle Racer de Lichess enfrenta a jugadores reales anónimos, sin rating, y Lichess rechaza las tablas que tendría que moderar ([racer](https://lichess.org/page/racer)) [C]. En Visión de Jaque ya funciona el «¡Nuevo récord! (antes 0)».
- *Por qué:* compararse con uno mismo evita el daño de la comparación social. Las tablas relativas funcionan mejor que las absolutas ([HKU](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf)) [L].
- *Críticas:* ninguna específica.
- **Recomendación: Sí.** Tablero de marcas personales (mejor racha de puzzles, curva de rating, esta semana frente a la pasada) y el fantasma «tu semana pasada», claramente etiquetado como tú. Es la opción (a) de la Fase 7. Impacto **medio** · coste **bajo** · Fase **7**.

**M25. Ligas globales o rivales simulados**
- *Qué:* Duolingo tiene 10 ligas semanales ([blog](https://blog.duolingo.com/duolingo-leagues-leaderboards/)) [C] con +17 % de tiempo de aprendizaje ([Lenny's](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)) [O]. Brilliant hace ligas de 30 ([ayuda](https://brilliant.org/help/features/what-are-leagues-and-leaderboards)) [C].
- *Por qué motiva:* competición y pérdida al bajar de liga. Sobre todo empuja a los más activos.
- *Críticas:* trampas y scripts ([Kotaku](https://kotaku.com/duolingo-app-cheats-hacks-leagues-xp-why-duohacker-1850506482)) [O], «escribía la misma frase sin aprender» ([Yahoo](https://malaysia.news.yahoo.com/duolingo-app-language-learning-why-165500197.html)) [R], mal uso de la gamificación ([Mogavi](https://arxiv.org/abs/2203.16175)) [L], peor rendimiento de las mujeres ante tablas dominadas por hombres ([Christy y Fox](https://doi.org/10.1016/j.compedu.2014.05.005), por verificar) [L]. En Chessly, la tabla «nunca ha funcionado» ([Trustpilot](https://ca.trustpilot.com/review/chessly.com)) [R].
- **Recomendación: No** (ya descartado en NEW-017). Nunca rivales simulados presentados como reales. Impacto — · coste — · Fase —.

**M26. Entrenador con personalidad que enseña, nunca culpa (ya existe)**
- *Qué:* Coach Froggy de Chessigma enseña aperturas ([chessigma.com](https://www.chessigma.com)) [C]. El gancho de Chessly es la voz de Levy ([Chess.com blog](https://www.chess.com/blog/Sentopro2/gothamchess-introducing-chessly-2-0-a-new-era-for-chess-improvement)) [R]. Chess.com anunció un Coach con la voz de streamers ([State of Chess](https://www.chess.com/news/view/2025-state-of-chess-september)) [C].
- *Por qué:* da relación (SDT) en una app sin conexión. Los personajes y la historia mejoran la relación con la app ([Sailer et al.](https://doi.org/10.1016/j.chb.2016.12.033)) [L].
- *Críticas:* los comentarios de Oscar son repetitivos y explica poco las derrotas ([reseña](https://davidwilliamrosales.com/2025/08/18/duolingo-chess-review/)) [R].
- **Recomendación: Adaptado.** Se elige en el onboarding, celebra los hitos, explica los fallos y sus frases varían. Nunca dice «me has puesto triste». Impacto **medio** · coste **medio** · Fase **8**.

### 4.4 Repaso (FSRS que se ve y se disfruta)

**M27. Estado «dominado» (quemado): una línea de meta para lo aprendido**
- *Qué:* WaniKani tiene 9 etapas con nombre. «Burned» saca el elemento de los repasos para siempre ([KB](https://knowledge.wanikani.com/wanikani/srs-stages/)) [C], y los usuarios celebran llegar ahí ([foro](https://community.wanikani.com/t/finally-achieved-this-just-in-time-for-the-end-of-srs-stages/45422)) [R].
- *Por qué:* da un lado positivo al medidor de memoria y un cierre.
- *Críticas:* un «quemado» en falso obliga a desquemar, lo que manda el elemento al principio (mismo KB).
- **Recomendación: Adaptado.** Una lección o línea de apertura con estabilidad FSRS alta pasa a «dominada» y solo recibe revisiones ocasionales sin presión. Impacto **medio** · coste **bajo** · Fase **6**.

**M28. Grietas graduales y contador de lo conservado (medidor de memoria)**
- *Qué:* el antiguo jardín de Memrise: semillas que florecen y plantas que «necesitan riego» ([LATG](https://www.latg.org/blog/2016/03/24/plants-need-watering-review-of-memrise/)) [O]. El complemento Review Heatmap de Anki muestra la actividad pasada y futura ([GitHub](https://github.com/glutanimate/review-heatmap)) [C]. Un usuario de Anki se queja de «una ola incesante de lo que no sé» y pide ver lo que domina ([foro](https://forums.ankiweb.net/t/motivational-gamifying-features/59128)) [R].
- *Por qué:* una metáfora suave del olvido. FSRS degrada poco a poco, así que puede mostrarse un daño parcial [J].
- *Críticas:* el deterioro sin un contador de lo conservado solo enseña pérdida (mismo foro). Que el desgaste genere culpa visual fue justo lo que Duolingo quitó con las habilidades «agrietadas» ([blog](https://blog.duolingo.com/new-duolingo-home-screen-design)) [C].
- **Recomendación: Sí.** Nodos que se agrietan en el camino, un medidor de memoria en Inicio con «X posiciones consolidadas» y una promesa visible desde el primer día («lo repasarás el jueves»). Un fallo profundiza la grieta, no la rompe. Impacto **alto** · coste **medio** · Fase **6**.

**M29. Tope diario, freno de material nuevo y orden por riesgo**
- *Qué:* el manual de Anki permite fijar límites diarios, días suaves, «parar lo nuevo hasta ponerse al día» y ordenar por «Relative overdueness». La retención deseada de FSRS regula la carga: 90 % por defecto, por debajo del 97 % ([manual](https://docs.ankiweb.net/deck-options.html)) [C].
- *Por qué:* evita la deuda de repaso, que es la causa principal de abandono en las apps de repaso.
- *Críticas:* hay quienes acumulan más de 9.000 repasos en Chessable ([lichess blog](https://lichess.org/@/datajunkie/blog/4-lifetime-repertoires-10-things-to-avoid-when-learning-openings-on-chessable/SedowvEI)) [R], y hay hilos de agotamiento en WaniKani ([hilo](https://community.wanikani.com/t/srs-is-making-me-hate-learning-japanese-it-makes-me-want-to-quit-the-language/74989)) [R].
- **Recomendación: Sí.** Tope diario con el exceso ordenado por recuperabilidad. El plan frena las lecciones nuevas si hay demasiado pendiente. Se muestra «estos 10 están en riesgo», nunca el total de la deuda. Preajustes opcionales: relajado 85 %, normal 90 %, estricto 95 %. Impacto **alto** · coste **bajo** · Fase **6**.

**M30. Bonus de rescate**
- *Qué:* XP extra por recordar algo que estaba a punto de olvidarse. No se ha encontrado en ninguna app. Chessable paga más XP cuanto más alto es el nivel del movimiento (+40 en el nivel 1, +100 en el nivel 7) ([soporte](https://support.chessable.com/en/articles/9043598-how-does-the-spaced-repetition-scheduling-work)) [C], lo que premia lo maduro, no lo que está en riesgo.
- *Por qué:* recuperar con poca retención es lo que más estabilidad da en los modelos tipo FSRS (inferencia, no tiene fuente) [J]. Da una razón positiva para volver.
- *Críticas:* sin precedentes que estudiar.
- **Recomendación: Adaptado.** Un bonus modesto según la recuperabilidad de FSRS, explicado como «¡rescatado!». No debe invitar a dejar caducar a propósito: solo cuenta un rescate por elemento cada cierto tiempo. Impacto **medio** · coste **bajo** · Fase **6**.

**M31. Repaso en tandas cortas, por partes y con reloj opcional**
- *Qué:* en el móvil de Chessable, el repaso es «todo o nada» ([reseñas](https://appshunter.io/ios/app/1523279049/reviews/8)) [R]. Memrise tiene Speed Review cronometrado ([blog](https://www.memrise.com/blog/changes-to-the-memrise-app)) [C]. El complemento Life Drain de Anki añade una barra de vida que se vacía ([foro](https://forums.ankiweb.net/t/awesome-add-ons/54116)) [R].
- *Por qué:* un final cercano (M14) y algo de juego. El reloj es opcional para no castigar a quien piensa.
- *Críticas:* no hay evidencia de que los modos cronometrados mejoren la retención (nota de repaso).
- **Recomendación: Adaptado.** Tandas de 5–10, elegibles por curso o capítulo, con combo (M2) y reloj solo si el jugador lo activa. Termina en M8. Impacto **alto** · coste **medio** · Fase **6**.

**M32. Lista de errores difíciles y «repetir hasta dominar»**
- *Qué:* las «Difficult Moves» de Chessable: 3 o más fallos y nivel inferior a 4, ordenadas por precisión y con las jugadas erróneas que hiciste ([soporte](https://support.chessable.com/en/articles/9044168-what-are-difficult-moves-and-how-can-they-help-me)) [C]. Chessly 2.0 sirve posiciones parecidas hasta que corriges el patrón ([blog](https://www.chess.com/blog/Sentopro2/gothamchess-introducing-chessly-2-0-a-new-era-for-chess-improvement)) [R]. En Execute Program, un intento fallido no cuenta como fallo si al final aciertas ([Matuschak](https://notes.andymatuschak.org/zX7RdiHGbHYnkFznUr9VZx7)) [O].
- *Por qué:* el repaso termina cuando dominas el patrón, no cuando se vacía la cola. Reintentar sin castigo evita falsos negativos.
- *Críticas:* Duolingo Chess no repasa los puzzles fallados ([reseña](https://davidwilliamrosales.com/2025/08/18/duolingo-chess-review/)) [R]. Jaque sí lo hace.
- **Recomendación: Sí.** Mostrar «tus errores difíciles» y servir variantes del mismo tema hasta acertar 2 o 3 seguidas. Impacto **medio** · coste **medio** · Fase **6**.

**M33. Reinicio a cero por un fallo (elementos o progreso)**
- *Qué:* en Chessable, un fallo devuelve el movimiento al nivel 1 ([soporte](https://support.chessable.com/en/articles/9043598-how-does-the-spaced-repetition-scheduling-work)) [C]. En Clozemaster vuelve al 0 % ([FluentU](https://fluentu.com/blog/reviews/clozemaster)) [O]. En WaniKani la penalización es doble desde Guru ([KB](https://knowledge.wanikani.com/wanikani/srs-stages/)) [C].
- *Por qué motiva:* rigor.
- *Críticas:* «cruel» ([WaniKani](https://community.wanikani.com/t/from-guru-to-apprentice/18461)), «despiadado» ([hilo](https://community.wanikani.com/t/wanikani-is-ruthless/35530?page=5)) [R].
- **Recomendación: No.** FSRS ya reduce la estabilidad de forma gradual. En la interfaz, un fallo agrieta pero no borra. Lo mismo vale para el −rating al ver la solución: que no se vea más que el premio. Impacto **medio** (evita daño) · coste **bajo** · Fase **5** y **6**.

**M34. Modo vacaciones que congela el repaso**
- *Qué:* WaniKani lo ofrece. Hay quien lo usa cuando se agobia ([hilo](https://community.wanikani.com/t/using-vacation-mode-when-overwhelmed/55924)) [R] y quien dice que estropea el SRS o vuelve a encontrarse 900 repasos ([pros y contras](https://community.wanikani.com/t/pros-cons-of-vacation-mode/53341)) [R].
- *Por qué motiva:* alivia la presión.
- *Críticas:* opiniones divididas, y oculta el olvido real.
- **Recomendación: No.** El tope diario y el orden por riesgo (M29) resuelven la vuelta sin congelar la memoria. La racha tiene su propio perdón (M35). Impacto bajo · coste bajo · Fase —.

### 4.5 Social y retorno (rachas, avisos, amigos, primera experiencia)

**M35. Racha de umbral bajo con pausa y protectores ganados (ya existe con congeladores)**
- *Qué:* en Duolingo basta una lección para la racha, separada del objetivo diario: +3,3 % de retención a 14 días y +19 % de nuevos en racha ([blog](https://blog.duolingo.com/improving-the-streak)) [C]. Chess.com pausa la racha con dos días de gracia y sin nada que comprar ([soporte](https://support.chess.com/en/articles/9714718-what-are-streaks)) [C]. Brilliant da «Streak Charges» (pilas) ganadas al terminar lecciones ([ayuda](https://brilliant.org/help/features/what-is-a-streak-charge/)) [C]. En Duolingo, el amuleto de fin de semana dio +4 % de vuelta a la semana ([blog 2017](https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals)) [C].
- *Por qué:* las reservas de emergencia con un coste pequeño sostienen la constancia ([Sharif y Shu](https://econpapers.repec.org/RePEc:eee:jobhdp:v:163:y:2021:i:c:p:17-29)) [L].
- *Críticas:* «ansiedad de racha». Hay quien rompe adrede una racha de 650 días ([AOL](https://www.aol.com/m-duolingo-addict-language-app-063000890.html)) [R]. Saber que se puede reparar baja el empeño ([Decision Lab](https://thedecisionlab.com/fr-CA/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification)) [O].
- **Recomendación: Adaptado.** Mantener los congeladores ganados jugando, mostrarlos como objetos (pilas o hielo), ser flexible con la medianoche del reloj del dispositivo y valorar una pausa automática de 1 día. Guardar siempre la «mejor racha». Impacto **alto** · coste **bajo** · Fase **5** (visual) y **8**.

**M36. Reparación de racha y nuevo comienzo**
- *Qué:* poder reparar atenúa el abandono tras una ruptura ([Silverman y Barasch](https://doi.org/10.1093/jcr/ucac029)) [L]. Brilliant restauró por soporte la racha de un usuario enfermo ([Trustpilot](https://www.trustpilot.com/review/brilliant.org?page=9)) [R]. Los hitos del calendario favorecen volver a empezar ([Dai et al.](https://doi.org/10.1287/mnsc.2014.1901), por verificar) [L].
- *Por qué:* elimina el «total, ya da igual» después de un fallo.
- *Críticas:* Silverman también encuentra que la reparación puede restar valor a mantener la racha [O].
- **Recomendación: Sí.** «Resuelve 3 puzzles hoy y recupera tu racha» en las 48 h siguientes. Si no se repara, «Nueva semana, nuevo objetivo», nunca un contador roto en grande. Impacto **alto** · coste **bajo** · Fase **8**.

**M37. Apuesta de racha**
- *Qué:* en Duolingo, apostar gemas a mantener la racha 7 días dio +14 % de retención a 7 días ([blog 2017](https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals)) [C].
- *Por qué motiva:* compromiso y aversión a la pérdida.
- *Críticas:* necesita una moneda (M20) y explota la pérdida. Es una recompensa pactada y controladora [L].
- **Recomendación: No.** Choca con «racha indulgente» y con «sin moneda». Impacto — · coste — · Fase —.

**M38. Modo calma: ocultar racha, XP y celebraciones**
- *Qué:* Chess.com permite ocultar la racha, que sigue contando por debajo ([soporte](https://support.chess.com/en/articles/9714718-what-are-streaks)) [C]. Hay guías sobre la ansiedad de racha en niños ([Screenwise](https://screenwiseapp.com/guides/duolingo-streaks-and-anxiety-in-kids)) [R].
- *Por qué:* autonomía. Quien lo vive como control lo apaga [L: SDT]. La comunidad de Lichess valora el minimalismo ([foro](https://lichess.org/forum/community-blog-discussions/ublog-JPMnLrTC?page=3)) [R].
- *Críticas:* ninguna.
- **Recomendación: Sí.** Un único ajuste junto a «movimiento reducido» y «silencio». Impacto **medio** · coste **bajo** · Fase **7** u **8**.

**M39. Avisos neutrales y que varían, nunca de culpa (y widget opcional)**
- *Qué:* el algoritmo de recordatorios de Duolingo da menos peso a los mensajes vistos hace poco porque la novedad se desgasta ([KDD 2020](https://research.duolingo.com/papers/yancey.kdd20.pdf); [blog](https://blog.duolingo.com/hi-its-duo-the-ai-behind-the-meme/)) [C/L]. El widget de Duolingo solo muestra si hoy está hecho y la racha ([blog](https://blog.duolingo.com/widget-feature)) [C]. Chess.com tiene un widget con la racha en pausa ([soporte](https://support.chess.com/en/articles/9714718-what-are-streaks)) [C].
- *Por qué:* recordar en el momento justo y con variedad funciona. Mazal habla de «docenas de victorias pequeñas» y advierte contra el exceso de envíos ([Lenny's](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)) [O].
- *Críticas:* «has puesto triste a Duo» es usar la culpa como arma ([Decision Lab](https://thedecisionlab.com/fr-CA/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification); [Web Designer Depot](https://webdesignerdepot.com/the-art-of-duolingo-notifications-the-subtle-manipulation-of-language-learners/)) [O].
- **Recomendación: Adaptado.** Avisos locales opcionales, como mucho uno al día, que rotan entre plantillas con la voz del entrenador e informan («tu cofre te espera», «3 aperturas en riesgo»). Nada de culpa. Widget Android como extra posterior. Impacto **medio** · coste **medio** (widget **alto**) · Fase **8**.

**M40. Cooperación con amigos (racha o misión compartida)**
- *Qué:* Friend Streak de Duolingo: quien tiene al menos una racha compartida completa su lección diaria un 22 % más. Lo difícil es conseguir que se envíe la primera invitación ([blog](https://blog.duolingo.com/product-lessons-friend-streak/)) [C]. Friends Quests empareja amigos cada semana ([blog](https://blog.duolingo.com/friends-quests/)) [C].
- *Por qué:* da relación (SDT). La interacción social modera el efecto conductual ([Sailer y Homner](https://link.springer.com/article/10.1007/s10648-019-09498-w)) [L].
- *Críticas:* es una obligación social si presiona (patrón social, [Zagal](https://gup.ub.gu.se/file/101018)) [L]. Además necesita conexión.
- **Recomendación: Adaptado.** Solo si el usuario elige la opción (b) en la Fase 7: misión semanal compartida entre amigos reales con Supabase, opcional y sin castigo si el otro falla. Impacto **medio** · coste **alto** · Fase **7**.

**M41. Primera victoria en menos de un minuto y compromiso explícito**
- *Qué:* para Duolingo, los primeros 7 días son los más frágiles, y cambiar «continuar» por «me comprometo con mi objetivo» mejoró la retención ([Lenny's Podcast](https://www.lennysnewsletter.com/p/behind-the-product-duolingo-streaks)) [O]. Una racha de 7 días hace 2,4 veces más probable volver al día siguiente ([blog](https://blog.duolingo.com/improving-the-streak)) [C].
- *Por qué:* da competencia inmediata y propiedad de la meta elegida (autonomía).
- *Críticas:* «las rachas no compensan un producto flojo» (mismo podcast).
- **Recomendación: Sí.** Un puzzle fácil (mate del pasillo) dentro del onboarding, con celebración, XP, primer día de racha y elección de entrenador. El objetivo diario se elige con un «Me comprometo». Impacto **alto** · coste **bajo** · Fase **8**.

---

## 5. Tabla priorizada

Orden: impacto alto con coste bajo primero, después alto/medio, medio/bajo, y así sucesivamente. Los «No» van al
final.

| # | Mecánica | Recomendación | Impacto | Coste | Fase |
|---|---|---|---|---|---|
| M1 | Feedback ligado al acierto y «+XP» que vuela | Sí | Alto | Bajo | 3, 5 |
| M2 | Combo por precisión | Adaptado | Alto | Bajo | 5 |
| M9 | Estrellas por lección (a la primera) | Sí | Alto | Bajo | 4, 5 |
| M13 | Celebración a pantalla completa de los hitos | Sí | Alto | Bajo | 5 |
| M14 | Bloques finitos con contador y final | Sí | Alto | Bajo | 5 |
| M29 | Tope diario, freno de lo nuevo, orden por riesgo | Sí | Alto | Bajo | 6 |
| M35 | Racha indulgente con protectores ganados | Adaptado | Alto | Bajo | 5, 8 |
| M36 | Reparación de racha y nuevo comienzo | Sí | Alto | Bajo | 8 |
| M41 | Primera victoria en menos de 1 minuto | Sí | Alto | Bajo | 8 |
| M8 | Pantalla de fin común con XP animado y comparación | Sí | Alto | Medio | 5 |
| M12 | Misiones diarias ordenadas, integradas con el reto semanal | Adaptado | Alto | Medio | 5 |
| M17 | Jefe de unidad y unidad dominada | Adaptado | Alto | Medio | 4 |
| M28 | Grietas graduales y medidor de memoria | Sí | Alto | Medio | 6 |
| M31 | Repaso en tandas cortas, por partes, reloj opcional | Adaptado | Alto | Medio | 6 |
| M4 | Aprender haciendo (sin pasos solo de texto) | Sí | Alto | Medio | 4, 8 |
| M16 | Camino visible con el repaso dentro | Adaptado | Alto | Alto | 4 |
| M5 | Pistas graduadas | Sí | Medio | Bajo | 5 |
| M10 | Cofre honesto (contenido visible) | Adaptado | Medio | Bajo | 4, 5 |
| M18 | Niveles de jugador y progreso que nunca se pierde | Sí | Medio | Bajo | 7 |
| M21 | Logros de habilidad y «Casi lo tienes» visible | Adaptado | Medio | Bajo | 5, 7 |
| M22 | XP ponderada al aprendizaje | Sí | Medio | Bajo | 5, 9 |
| M24 | Marcas personales y fantasma de uno mismo | Sí | Medio | Bajo | 7 |
| M27 | Estado «dominado» | Adaptado | Medio | Bajo | 6 |
| M30 | Bonus de rescate | Adaptado | Medio | Bajo | 6 |
| M38 | Modo calma | Sí | Medio | Bajo | 7/8 |
| M3 | Jugada brillante «!!» rara y real | Adaptado | Medio | Medio | 5 |
| M19 | Desbloqueables cosméticos por dominio | Adaptado | Medio | Medio | 7 |
| M23 | Resumen semanal o mensual compartible | Sí | Medio | Medio | 8 |
| M26 | Entrenador con personalidad | Adaptado | Medio | Medio | 8 |
| M32 | Errores difíciles y «hasta dominar» | Sí | Medio | Medio | 6 |
| M39 | Avisos neutrales (widget más adelante) | Adaptado | Medio | Medio | 8 |
| M40 | Cooperación con amigos | Adaptado | Medio | Alto | 7 |
| M6 | Recompensar la velocidad | No | — | — | 5/9 (evitar) |
| M33 | Reinicio a cero por un fallo | No | — | — | 5/6 (evitar) |
| M34 | Modo vacaciones | No | — | — | — |
| M7 | Vidas, corazones o energía | No | — | — | — |
| M11 | Ruleta o caja de botín | No | — | — | — |
| M15 | Potenciadores de XP y hora feliz | No | — | — | — |
| M20 | Tienda o segunda moneda | No | — | — | — |
| M25 | Ligas globales o rivales simulados | No | — | — | — |
| M37 | Apuesta de racha | No | — | — | — |
| — | Avisos de culpa («Duo está triste») | No (dentro de M39) | — | — | — |

---

## 6. Puntos muertos de Jaque (recorrido de usuario nuevo, 2026-12-20)

1. **El onboarding termina sin jugar.** Nivel, cuenta y objetivo llevan a Inicio sin ninguna jugada ni victoria, y sin elegir entrenador. *Por qué duele:* los primeros días son los más frágiles y no hay ninguna competencia inicial. → **M41** y **M26** · Fase 8.
2. **Inicio es incoherente.** El entrenador propone el puzzle del día, que no está en el plan, y el reto semanal aparece antes que el plan de hoy, con todas las tarjetas igual de grandes. *Por qué duele:* no está claro qué hacer primero, y una meta semanal abruma a quien aún no ha hecho nada. → **M12** (primero lo fácil, el reto semanal debajo) y un único botón «Continuar» · Fases 5 y 8.
3. **Los pasos «explain» y el resumen son tres burbujas de texto** sobre un tablero estático. *Por qué duele:* leer sin hacer nada no da competencia, y además va contra «visual antes que texto». → **M4** · Fases 4 y 8.
4. **Los aciertos dentro de la lección no dan nada:** solo cambia el color. Sin XP visible, sin combo, y la barra de la cabecera no se mueve. *Por qué duele:* no hay bucle corto. → **M1** y **M2** · Fases 3 y 5.
5. **La pantalla se queda vacía unos 1 s** antes del fin de lección. *Por qué duele:* corta el clímax de la sesión. → **M8** (transición directa) · Fase 5.
6. **El fin de lección es plano.** «+26 XP» aparece fijo (se anunciaban +28), no hay estrellas, el botón principal es «Repasar lo fallado» y hay 4 salidas. *Por qué duele:* se celebra el fallo en vez del avance, y la cifra incoherente resta credibilidad. → **M8** y **M9** · Fase 5.
7. **El primer día de racha pasa desapercibido:** la llama se enciende sin más. → **M13** · Fase 5.
8. **Los logros salen en un aviso pequeño que tapa la cabecera** y la colección vive en Más. → **M21** (logros dentro de la pantalla de fin, «Casi lo tienes» en Inicio) · Fases 5 y 7.
9. **El bloque «4 puzzles» no tiene contador, final ni resumen**, y la tarea del plan no muestra progreso. *Por qué duele:* sin final no hay recompensa ni sensación de tarea terminada. → **M14** y **M8** · Fase 5.
10. **El premio del puzzle no se ve.** El +XP sube sin aviso, el +rating queda debajo del pliegue y el −rating de «Ver solución» aparece en grande. *Por qué duele:* el castigo se ve más que el premio. → **M1** y **M33** (la pérdida no debe destacar más que la ganancia) · Fases 3 y 5.
11. **El objetivo diario cumplido solo saca un aviso pequeño.** Es el hito más importante del día. → **M13** y **M10** (cofre al cumplirlo) · Fase 5.
12. **Las lecciones son una lista, no un camino**, con contadores incoherentes (0/33 en la Ruta, 1/41 en Lecciones) y una «siguiente» distinta en Inicio y en Lecciones. → **M16**, **M17** y **M9** · Fase 4.
13. **El repaso es invisible para un usuario nuevo.** No hay medidor ni promesa de cuándo se repasará lo aprendido. → **M28** · Fase 6.

**Lo que ya funciona (mantener y usar como modelo):**
- La animación de bienvenida con el mate del pasillo.
- Las explicaciones al fallar y al acertar, con la opción de reintentar el quiz.
- Los minijuegos de Visión: récord personal («antes 0»), medallas bronce, plata y oro, y la siguiente meta visible. Es el gradiente de meta y el fantasma de uno mismo funcionando ya: son el modelo para M8, M14 y M24.
- La sección «Casi lo tienes» de Logros. Solo hay que sacarla a la vista.

---

## 7. Recomendaciones por fase y preguntas abiertas

**Fase 2 (dirección visual).** Las maquetas deben incluir los momentos que hoy faltan: la pantalla de fin con XP
y estrellas (M8, M9), la celebración del objetivo diario y de la racha (M13), el nodo agrietado y el dominado
(M27, M28), y el contador «2/4» de un bloque (M14). Iconos rellenos y personaje del entrenador visible.

**Fase 3 (sistema y jugosidad).** El motor `juice.ts` gradúa la intensidad según el evento: acierto < combo <
hito < nivel (M1). El kit incluye contador animado, «+XP» que vuela, combo ×N, estrellas, un cofre que se abre de
un toque sin ruleta, y una celebración a pantalla completa que se puede saltar. Ninguna animación bloquea el
tablero.

**Fase 4 (camino).** Camino por unidades con lista secundaria y salto con prueba (M16), estrellas por precisión
(M9), cofre a mitad de unidad con contenido visible (M10), jefe repetible (M17) y pasos que piden acción (M4).
Unificar los contadores de Ruta, Lecciones e Inicio.

**Fase 5 (bucle de sesión).** Es la fase con más impacto por esfuerzo:
- Pantalla de fin común con comparación con el intento anterior y «Continuar» como botón principal (M8).
- Combo por precisión (M2) y bloques finitos (M14).
- Celebraciones de hito (M13).
- Tres misiones diarias, primero la fácil, con el reto semanal debajo (M12).
- Pistas graduadas (M5), XP ponderada sin velocidad (M22, M6) y logros dentro de la pantalla de fin (M21).
- Corregir la cifra «+28 anunciados / +26 ganados» y el −rating que domina la pantalla.

**Fase 6 (repaso).**
- Medidor de memoria y promesa visible desde el primer día (M28).
- Tope diario con orden por riesgo y freno de lo nuevo (M29).
- Tandas de 5–10 por partes (M31) con bonus de rescate (M30).
- Estado «dominado» (M27) y lista de errores difíciles (M32).
- Nunca reinicios a cero en la interfaz (M33).

**Fase 7 (progresión y colección).**
- Niveles de jugador (M18) y desbloqueables por dominio sin moneda (M19, M20).
- «Casi lo tienes» en Inicio y Progreso (M21).
- Marcas personales y fantasma (M24).
- Modo calma (M38).
- Competición: recomendación (a) fantasma de uno mismo. La (b), amigos, solo como cooperación (M40).

**Fase 8 (resto, retorno y primera experiencia).**
- Primera victoria en el onboarding con elección de entrenador (M41, M26).
- Inicio con un único «Continuar».
- Reparación de racha y nuevo comienzo (M36), y racha indulgente revisada (M35).
- Avisos locales opcionales sin culpa (M39).
- Resumen semanal compartible (M23).

**Preguntas abiertas para el usuario**
1. **Competición (Fase 7):** ¿(a) solo fantasma de uno mismo, (b) cooperación entre amigos con Supabase, o (c) nada? Este documento recomienda (a), y (b) más adelante, solo cooperativa.
2. **Cofres:** ¿se aceptan con contenido visible y determinista (M10), o se prefiere no tener ninguna sorpresa?
3. **Racha:** ¿se añade una pausa automática de 1–2 días al estilo de Chess.com además de los congeladores, o se cambia a una meta semanal («5 de 7 días»)?
4. **Camino:** ¿se puede saltar unidades con una prueba (autonomía) o se avanza en orden estricto?
5. **Modo calma:** ¿oculta también XP y niveles, o solo racha y celebraciones?
6. **Rating de puzzles:** ¿«Ver solución» sigue restando rating, o pasa a no puntuar ese puzzle?
7. **Público:** ¿adultos, o también niños? Con niños, la ansiedad de racha y los avisos piden más prudencia.
8. **Bonus de rescate:** se propone sin precedentes publicados. ¿Se prueba de forma modesta y se revisa en la Fase 9?
