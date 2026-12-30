import { t } from '../../i18n'
import { isNative } from '../../lib/native'
import type { View } from '../../lib/route'
import type { CoachMood } from '../../ui/coachPrefs'
import type { RichIconName } from '../../ui/RichIcon'

export interface TourStep {
  id: string
  /** Pantalla que se enseña detrás. */
  view: View
  /** Zona iluminada: valor de `data-tour` (la primera visible de la lista). Sin zona, la tarjeta va centrada. */
  target?: string[]
  mood: CoachMood
  title: string
  text: string
  /** Capítulo al que pertenece (en el recorrido corto, ninguno). */
  chapter?: ChapterId
}

/**
 * Recorrido corto por la app real: sale solo la primera vez. Análisis no se abre (arrancaría el motor, una descarga
 * grande): se señala su pestaña, o «Más» en el móvil.
 */
export const QUICK_STEPS: TourStep[] = [
  { id: 'welcome', view: { name: 'home' }, mood: 'celebra', title: t('Te damos la bienvenida a Jaque'), text: t('¿Damos una vuelta rápida? En un par de minutos sabrás dónde está todo.') },
  { id: 'next', view: { name: 'home' }, target: ['home-next'], mood: 'explica', title: t('Empieza siempre por aquí'), text: t('Este botón te lleva a lo siguiente que te conviene. Si no sabes qué hacer, púlsalo.') },
  { id: 'stats', view: { name: 'home' }, target: ['home-stats'], mood: 'anima', title: t('Racha, nivel y objetivo'), text: t('Practica cada día para mantener la llama. Con cada ejercicio ganas XP y subes de nivel.') },
  { id: 'plan', view: { name: 'home' }, target: ['home-plan'], mood: 'explica', title: t('Tu plan de hoy'), text: t('Unas pocas tareas elegidas para ti: lecciones, puzzles y repasos de lo que estás a punto de olvidar.') },
  { id: 'lessons', view: { name: 'lessons' }, target: ['lessons'], mood: 'explica', title: t('Lecciones'), text: t('El curso, por niveles. También tienes prácticas y partidas de grandes maestros.') },
  { id: 'puzzles', view: { name: 'puzzles' }, target: ['puzzle-modes'], mood: 'piensa', title: t('Puzzles'), text: t('Entrena a tu nivel, resuelve el puzzle del día, bate tus récords en los retos o mejora tu visión del tablero.') },
  { id: 'play', view: { name: 'match' }, target: ['play-modes'], mood: 'anima', title: t('Jugar y tus partidas'), text: t('Juega contra el entrenador. En «Tus partidas» puedes analizarlas y aprender de tus errores.') },
  { id: 'openings', view: { name: 'openings' }, target: ['openings'], mood: 'explica', title: t('Aperturas'), text: t('Elige con qué empezar tus partidas y practica esas jugadas hasta que te salgan solas.') },
  { id: 'analysis', view: { name: 'openings' }, target: ['nav-analysis', 'nav-more'], mood: 'piensa', title: t('Análisis'), text: t('Un tablero libre para probar jugadas: el motor Stockfish te dice cuáles son las mejores.') },
  { id: 'friends', view: { name: 'friends' }, target: ['friends-invite', 'friends'], mood: 'celebra', title: t('Amigos'), text: t('Manda un enlace a tus amigos y veréis en el tablón lo que consigue cada uno.') },
  { id: 'tournament', view: { name: 'tournament' }, target: ['tournament-form', 'tournament'], mood: 'anima', title: t('Torneo'), text: t('¿Vas a jugar uno? Di qué día es y tendrás un plan hecho con tus fallos.') },
  { id: 'progress', view: { name: 'progress' }, target: ['progress'], mood: 'acierto', title: t('Tu progreso'), text: t('Tu nivel, tus logros y lo que vas desbloqueando.') },
  { id: 'account', view: { name: 'account' }, target: ['account-tour'], mood: 'pista', title: t('Cuenta y ajustes'), text: t('Conecta Lichess o Chess.com y cambia el estilo, el idioma o el sonido. Aquí está también el tutorial completo.') },
  { id: 'end', view: { name: 'home' }, mood: 'celebra', title: t('¡Ya lo tienes!'), text: t('¿Quieres verlo todo con detalle? El tutorial completo va por capítulos.') },
]

export type ChapterId = 'home' | 'lessons' | 'puzzles' | 'play' | 'games' | 'openings' | 'friends' | 'tournament' | 'progress' | 'account'

export interface Chapter {
  id: ChapterId
  title: string
  icon: RichIconName
  color: string
  steps: TourStep[]
}

const chapter = (id: ChapterId, title: string, icon: RichIconName, color: string, steps: Omit<TourStep, 'chapter'>[]): Chapter => ({ id, title, icon, color, steps: steps.map((s) => ({ ...s, chapter: id })) })

const home: View = { name: 'home' }
const progress: View = { name: 'progress' }
const account: View = { name: 'account' }

/** Tutorial completo: un capítulo por zona de la app, con todas sus funciones. Función nueva → paso nuevo aquí. */
export const CHAPTERS: Chapter[] = [
  chapter('home', t('Inicio'), 'home', 'var(--color-brand)', [
    { id: 'home-next', view: home, target: ['home-next'], mood: 'explica', title: t('Continuar'), text: t('Lo siguiente que te conviene, siempre en este botón: una lección a medias, un repaso o una tarea del plan.') },
    { id: 'home-stats', view: home, target: ['home-stats'], mood: 'anima', title: t('Racha, nivel y objetivo'), text: t('La llama son tus días seguidos. Cada 7 ganas un congelador, que salva la racha si un día no puedes.') },
    { id: 'home-missions', view: home, target: ['home-missions', 'home-plan'], mood: 'celebra', title: t('Misiones'), text: t('Tres misiones cortas cada día y un reto para toda la semana, con XP extra.') },
    { id: 'home-tasks', view: home, target: ['home-tasks', 'home-plan'], mood: 'explica', title: t('Tareas de hoy'), text: t('Salen de tu nivel y de los fallos de tus partidas. Se marcan solas al hacerlas.') },
    { id: 'home-adjust', view: home, target: ['home-adjust', 'home-plan'], mood: 'pista', title: t('Ajustar el plan'), text: t('Aquí cambias los minutos al día, tu nivel y qué entrenar más. También está la prueba de nivel.') },
    { id: 'home-quick', view: home, target: ['home-quick'], mood: 'anima', title: t('Juega ya'), text: t('Atajos para un rato suelto: puzzle del día, contrarreloj, sin fallos o una partida.') },
    { id: 'home-memory', view: home, target: ['home-memory', 'home-quick'], mood: 'piensa', title: t('Memoria'), text: t('Cuando estés a punto de olvidar algo, aparecerá aquí para que lo rescates con un repaso corto.') },
  ]),
  chapter('lessons', t('Lecciones'), 'map', 'var(--color-strategy)', [
    { id: 'lessons-path', view: { name: 'lessons' }, target: ['lesson-path', 'lessons'], mood: 'explica', title: t('El camino'), text: t('Avanza de lección en lección. En cada unidad hay cofres y, al final, un jefe que vencer.') },
    { id: 'lessons-search', view: { name: 'lessons' }, target: ['lesson-search'], mood: 'pista', title: t('Buscar y glosario'), text: t('Busca un tema, cambia el camino por una lista o abre el glosario si no conoces una palabra.') },
    { id: 'lessons-practices', view: { name: 'lessons', tab: 'practices' }, target: ['tab-practices'], mood: 'anima', title: t('Prácticas'), text: t('Posiciones para jugarlas tú: dar mate, ganar un final o defender.') },
    { id: 'lessons-masters', view: { name: 'lessons', tab: 'masters' }, target: ['tab-masters'], mood: 'piensa', title: t('Maestros'), text: t('Adivina las jugadas de partidas famosas y compárate con quien las jugó.') },
  ]),
  chapter('puzzles', t('Puzzles'), 'puzzle', 'var(--color-tactics)', [
    { id: 'puzzles-train', view: { name: 'puzzles' }, target: ['tab-puzzles'], mood: 'explica', title: t('Entrenar'), text: t('Puzzles a tu medida: si aciertas sube tu rating y se ponen más difíciles.') },
    { id: 'puzzles-themes', view: { name: 'puzzles' }, target: ['puzzle-themes'], mood: 'piensa', title: t('Elegir tema'), text: t('Practica solo lo que quieras: horquillas, clavadas, mates, finales…') },
    { id: 'puzzles-review', view: { name: 'puzzles' }, target: ['tab-history', 'tab-review'], mood: 'pista', title: t('Repaso y últimos'), text: t('Los que fallas vuelven en «Repaso». En «Últimos» puedes repetir los que acabas de hacer.') },
    { id: 'puzzles-daily', view: { name: 'daily' }, target: ['tab-daily'], mood: 'anima', title: t('Puzzle del día'), text: t('Uno nuevo cada día, adaptado a tu nivel. Da XP extra.') },
    { id: 'puzzles-run', view: { name: 'run' }, target: ['run-modes', 'tab-run'], mood: 'celebra', title: t('Retos'), text: t('Contrarreloj, supervivencia o sin fallos: bate tu récord. Desde el nivel 3, también a ciegas.') },
    { id: 'puzzles-vision', view: { name: 'vision' }, target: ['tab-vision'], mood: 'explica', title: t('Visión del tablero'), text: t('Minijuegos para encontrar casillas y ver las jugadas de un vistazo.') },
  ]),
  chapter('play', t('Jugar'), 'knight', 'var(--color-gold)', [
    { id: 'play-rival', view: { name: 'match' }, target: ['play-rival'], mood: 'anima', title: t('Elige rival'), text: t('Cinco niveles. Juegas una partida entera y al acabar la analizamos.') },
    { id: 'play-style', view: { name: 'match' }, target: ['play-style'], mood: 'explica', title: t('Entrenador o humano'), text: t('El humano se equivoca como una persona de verdad; el entrenador, de forma medida.') },
    { id: 'play-spec', view: { name: 'match' }, target: ['play-spec'], mood: 'pista', title: t('Tu ritmo'), text: t('Normal o 960, sin reloj o con el tiempo que quieras. Si sales, tu reloj se para.') },
    { id: 'play-aids', view: { name: 'match' }, target: ['play-aids'], mood: 'pista', title: t('Ayudas'), text: t('Avisos de peligro, pistas y deshacer. Si las usas, la partida no cuenta para tu nivel.') },
    { id: 'play-analysis', view: { name: 'match' }, target: ['nav-analysis', 'nav-more'], mood: 'piensa', title: t('Análisis'), text: t('Un tablero libre con el motor: mueve lo que quieras y una flecha te enseña la mejor jugada.') },
    { id: 'play-setup', view: { name: 'match' }, target: ['nav-analysis', 'nav-more'], mood: 'pista', title: t('Coloca las piezas'), text: t('En «Análisis», pulsa «Colocar piezas» para montar la posición que quieras y ver su mejor jugada.') },
  ]),
  chapter('games', t('Tus partidas'), 'target', 'var(--color-analysis)', [
    { id: 'games-list', view: { name: 'review' }, target: ['review-list'], mood: 'explica', title: t('Trae tus partidas'), text: t('Conecta Lichess o Chess.com y se descargan solas. Al analizarlas, cada jugada lleva su nota: brillante, buena, error…') },
    { id: 'games-why', view: { name: 'review' }, target: ['review-list'], mood: 'piensa', title: t('El porqué de cada jugada'), text: t('Al abrir una partida analizada ves por qué una jugada es buena y qué plan sigue, o cómo castiga el rival tu fallo.') },
    { id: 'games-opening', view: { name: 'review' }, target: ['review-list'], mood: 'anima', title: t('Practica tu apertura'), text: t('Dentro de una partida, toca el nombre de la apertura para repetirla. Si te saliste de la tuya, te dice dónde y practicas justo eso.') },
    { id: 'games-record', view: { name: 'review' }, target: ['review-record'], mood: 'anima', title: t('Partidas de torneo'), text: t('Al volver de un torneo, pasa aquí las jugadas de tu planilla. Se guarda con tus otras partidas y te dice en qué fallaste.') },
    { id: 'games-add', view: { name: 'review' }, target: ['review-add'], mood: 'pista', title: t('Partidas contra bots'), text: isNative() ? t('Las de 960 llegan solas. Las de bots, no: en Chess.com toca Opciones, Exportar PGN y elige Jaque.') : t('Las de 960 llegan solas. Las de bots, no: en Chess.com copia el PGN de la partida y pégalo aquí.') },
    { id: 'games-report', view: { name: 'review', tab: 'report' }, target: ['tab-report'], mood: 'pista', title: t('Tus puntos débiles'), text: t('En qué fallas más y qué hacer para arreglarlo.') },
    { id: 'games-tree', view: { name: 'review', tab: 'tree' }, target: ['tab-tree'], mood: 'piensa', title: t('Tus aperturas'), text: t('Qué juegas de verdad al empezar y cómo te va con cada jugada.') },
    { id: 'games-scout', view: { name: 'review', tab: 'scout' }, target: ['tab-scout'], mood: 'piensa', title: t('Estudia a un rival'), text: t('Escribe su usuario y mira qué suele jugar, antes de que os enfrentéis.') },
    { id: 'games-mistakes', view: { name: 'mistakes' }, target: ['tab-retry'], mood: 'anima', title: t('Entrenar mis errores'), text: t('Vuelves a la posición donde fallaste y buscas la buena.') },
    { id: 'games-safe', view: { name: 'mistakes', mode: 'safe' }, target: ['tab-safe'], mood: 'explica', title: t('¿Cuál no pierde?'), text: t('Varias jugadas y solo una es segura. Ideal para dejar de regalar piezas.') },
    { id: 'games-convert', view: { name: 'convert' }, target: ['match'], mood: 'acierto', title: t('Remata tu ventaja'), text: t('Partidas que ibas ganando y se escaparon: aprende a cerrarlas.') },
  ]),
  chapter('openings', t('Aperturas'), 'book', 'var(--color-openings)', [
    { id: 'openings-find', view: { name: 'openings' }, target: ['opening-find', 'openings'], mood: 'pista', title: t('Encuentra tu apertura'), text: t('Cuatro preguntas con dibujos y te decimos qué jugar con blancas y con negras. También puedes elegir por lo que quieres hacer.') },
    { id: 'openings-add', view: { name: 'openings' }, target: ['opening-add', 'openings'], mood: 'piensa', title: t('Busca una apertura'), text: t('Por su nombre o por lo que quieres hacer («trampas»): la guía sale la primera. También puedes meter una línea suelta en tu repertorio.') },
    { id: 'openings-guide', view: { name: 'openings' }, target: ['opening-guides', 'openings'], mood: 'celebra', title: t('Aprende una a fondo'), text: t('Con blancas, contra 1.e4 o contra 1.d4: toca y empieza. Contra 1.d4 tienes seis defensas, de la Eslava a la India de Rey. Si es larga, empieza por su repertorio corto.') },
    { id: 'openings-defences', view: { name: 'openings' }, target: ['tab-gambitos', 'openings'], mood: 'anima', title: t('Gambitos'), text: t('Das un peón y atacas. Debajo ves cómo defenderte si te lo juegan a ti.') },
    { id: 'openings-traps', view: { name: 'openings', guide: 'alien' }, target: ['tab-traps', 'openings'], mood: 'celebra', title: t('Pon trampas'), text: t('En «Trampas» ves el cebo, qué ganas si pican y qué te cuesta si no.') },
    { id: 'openings-honest', view: { name: 'openings', guide: 'alien' }, target: ['guide-honest', 'openings'], mood: 'explica', title: t('La ficha sincera'), text: t('Lo que arriesgas y lo que ganas, con datos de partidas reales y del ordenador. Mírala antes de elegir apertura.') },
    { id: 'openings-depth', view: { name: 'openings', guide: 'danes' }, target: ['guide-depth', 'openings'], mood: 'pista', title: t('¿Cómo de en serio vas?'), text: t('Empieza por la idea y sube de nivel cuando quieras. Lo que aprendes entra solo en tu repertorio y en tus repasos.') },
    { id: 'openings-practice', view: { name: 'openings', guide: 'danes' }, target: ['opening-mastery', 'guide-depth', 'openings'], mood: 'anima', title: t('Practica como en una partida'), text: t('En cada apertura ves qué dominas y qué te falta. Y hay un rival que se sale del guion: juega lo que juega la gente, y te explica cómo responder.') },
    { id: 'openings-model', view: { name: 'openings', guide: 'morra' }, target: ['tab-model', 'guide-depth', 'openings'], mood: 'celebra', title: t('Partidas de verdad'), text: t('En «Partidas» ves cómo lo jugaron los maestros, contado paso a paso. En los momentos clave, la jugada la buscas tú.') },
    { id: 'openings-mine', view: { name: 'openings' }, target: ['opening-mine', 'openings'], mood: 'explica', title: t('Mi repertorio'), text: t('Tus aperturas. Aprendes cada línea y la repasas justo antes de olvidarla. Con «Practicar esta apertura» ves cómo la llevas, dónde te saliste en tus partidas y si tiene guía a fondo.') },
    { id: 'openings-choose', view: { name: 'repertoire' }, target: ['home'], mood: 'pista', title: t('Elegir repertorio'), text: t('Todas las opciones sanas para tu nivel, con blancas y con negras, para elegirlas a mano.') },
    { id: 'openings-defend', view: { name: 'openings' }, target: ['openings'], mood: 'anima', title: t('Defiende tu repertorio'), text: t('Cuando ya sepas alguna línea, aparecerá este juego: el rival se sale de lo esperado y tú respondes.') },
  ]),
  chapter('friends', t('Amigos'), 'friends', 'var(--color-sky)', [
    { id: 'friends-invite', view: { name: 'friends' }, target: ['friends-invite', 'friends'], mood: 'celebra', title: t('Invita con un enlace'), text: t('Entra con tu cuenta y pulsa «Invitar a un amigo». Quien abra el enlace y acepte ya sale en tu lista, y tú en la suya.') },
    { id: 'friends-feed', view: { name: 'friends' }, target: ['friends-feed', 'friends'], mood: 'acierto', title: t('El tablón'), text: t('Brillantes, subidas de Elo y logros de todos. Toca un brillante para ver la partida.') },
    { id: 'friends-profile', view: { name: 'friends' }, target: ['friends-board', 'friends'], mood: 'explica', title: t('Su perfil'), text: t('Toca un nombre para compararos y ver sus partidas. Cada semana hay clasificación por XP.') },
  ]),
  chapter('tournament', t('Torneo'), 'medal', 'var(--color-gold)', [
    { id: 'tournament-form', view: { name: 'tournament' }, target: ['tournament-form', 'tournament'], mood: 'anima', title: t('Prepara un torneo'), text: t('Di cómo se llama, qué día es, a qué ritmo y cómo de en serio vas. Puedes preparar varios a la vez: tu plan diario pasa a ser el suyo.') },
    { id: 'tournament-plan', view: { name: 'tournament' }, target: ['tournament-form', 'tournament'], mood: 'pista', title: t('Un plan con tus fallos'), text: t('Cambia según el ritmo: para uno de 1 hora, cálculo y finales; para un 5+3, táctica rápida y repertorio; para un 960, principios.') },
  ]),
  chapter('progress', t('Progreso'), 'trophy', 'var(--color-gold)', [
    { id: 'progress-level', view: progress, target: ['progress-level'], mood: 'celebra', title: t('Nivel y vitrina'), text: t('Al subir de nivel desbloqueas tableros, piezas y marcos. Elige los que quieras en la vitrina.') },
    { id: 'progress-week', view: progress, target: ['progress-week'], mood: 'anima', title: t('Contra tu semana pasada'), text: t('Una carrera contigo: lo que llevas frente a lo que llevabas hace 7 días.') },
    { id: 'progress-streak', view: progress, target: ['progress-streak'], mood: 'acierto', title: t('Calendario de racha'), text: t('Los días que has practicado, los congelados y tu mejor racha.') },
    { id: 'progress-achievements', view: progress, target: ['progress-achievements'], mood: 'celebra', title: t('Logros'), text: t('Más de cien medallas, de fáciles a épicas. En cada una ves la dificultad y lo que te falta.') },
    { id: 'progress-goal', view: progress, target: ['progress-goal'], mood: 'explica', title: t('Objetivo diario'), text: t('Elige cuánta XP quieres hacer al día, de relajado a intenso.') },
    { id: 'progress-elo', view: progress, target: ['progress-elo'], mood: 'piensa', title: t('Tu Elo y tu camino'), text: t('Tu Elo estimado, cómo ha cambiado y qué te falta para el siguiente nivel.') },
    { id: 'progress-reminders', view: progress, target: ['progress-reminders'], mood: 'pista', title: t('Recordatorios'), text: t('Un aviso a la hora que quieras para no perder la racha.') },
  ]),
  chapter('account', t('Cuenta y ajustes'), 'user', 'var(--color-sky)', [
    { id: 'account-session', view: account, target: ['account-session'], mood: 'explica', title: t('Tu cuenta'), text: t('Entra con Google o con tu correo y tendrás el mismo progreso en el móvil y en el ordenador.') },
    { id: 'account-study', view: account, target: ['account-study'], mood: 'pista', title: t('Entrenamiento'), text: t('Pon un tope de repasos al día, confirma cada jugada o quita la barra de ventaja.') },
    { id: 'account-look', view: account, target: ['account-look'], mood: 'celebra', title: t('A tu gusto'), text: t('Idioma, estilo, modo claro u oscuro, entrenador, tablero, sonidos y vibración.') },
    { id: 'account-links', view: account, target: ['account-links'], mood: 'anima', title: t('Lichess y Chess.com'), text: t('Conecta tus cuentas con el nombre de usuario y tus partidas llegan solas.') },
    { id: 'account-data', view: account, target: ['account-data'], mood: 'explica', title: t('Tus datos'), text: t('Descarga todo para usar Jaque sin conexión, guarda una copia o bórralo.') },
  ]),
]

/** `quick` (la primera vez), `all` (todos los capítulos seguidos) o un capítulo. */
export type TourId = 'quick' | 'all' | ChapterId

export function stepsOf(id: TourId): TourStep[] {
  if (id === 'quick') return QUICK_STEPS
  if (id === 'all') return CHAPTERS.flatMap((c) => c.steps)
  return CHAPTERS.find((c) => c.id === id)!.steps
}
