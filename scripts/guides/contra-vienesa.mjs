// Contra la Vienesa (1.e4 e5 2.Cc3), con negras. node scripts/guides/contra-vienesa.mjs
// El gambito 3.f4 tiene su propia guía (contra-viena.mjs): aquí solo se dice qué jugar y se enlaza.
import { maker } from './maker.mjs'
import { forkLines } from './fork.mjs'
const api = maker([
  ['K', 'C Bc4 Nxe4'],
  ['G', 'C d4 exd4 Nxd4 Bb4'],
  ['B', 'C Bb5 Bb4'],
  ['F', 'V Bc4 Nxe4'],
  ['C', 'V Nf3 Nc6'],
  ['V', 'e4 e5 Nc3 Nf6'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── 3.Nf3: Cuatro Caballos ──
S('principal', 1, 'nf3', 'La respuesta, de principio a fin', 'The answer, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['e5', 'Tú también.', 'So do you.', 'e5d4'],
  ['Nc3', 'La Vienesa: defiende {e4} antes de nada, y guarda {f4} para después.', 'The Vienna: it defends {e4} first and keeps {f4} for later.', 'c3e4'],
  ['Nf6', 'Sacas pieza y miras a {e4}. Preparas {d5}.', 'You develop and eye {e4}. {d5} is coming.', 'f6e4'],
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['Nc6', 'Lo defiendes. Son los Cuatro Caballos.', 'You defend it. This is the Four Knights.', 'c6e5'],
  ['Bc4', 'Lo más jugado: apunta a {f7}.', 'The most common move: it aims at {f7}.', 'c4f7'],
  ['Nxe4', '¡Cómelo! Si retoma, tu peón atacará dos piezas.', 'Take it! If they take back, your pawn will hit two pieces.', 'e4c3'],
  ['Nxe4', 'Te come el caballo.', 'They take your knight.'],
  ['d5', 'La horquilla: alfil y caballo a la vez.', 'The fork: bishop and knight at once.', 'd5e4'],
  ['Bd3', 'Lo mejor: aparta el alfil y defiende el caballo.', 'Their best: the bishop moves and defends the knight.', 'd3e4'],
  ['dxe4', 'Recuperas la pieza.', 'You win the piece back.'],
  ['Bxe4', 'Material igual.', 'Material is level.'],
  ['Bd6', 'Defiendes {e5} y preparas el enroque.', 'You defend {e5} and prepare to castle.', 'd6e5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['O-O', 'El tuyo también. Después, {f5} echará al alfil.', 'Yours too. Later, {f5} will kick the bishop.', 'f7f5'],
])
S('c-bxd5', 1, 'nf3', '{Bc4}, la horquilla y cambia en {d5}', '{Bc4}, the fork and a trade on {d5}', 'K Nxe4 d5', [
  ['Bxd5', 'Da el alfil por el peón.', 'They give the bishop for the pawn.'],
  ['Qxd5', 'Retomas y atacas el caballo.', 'You take back and hit the knight.', 'd5e4'],
  ['Nc3', 'Ataca tu dama.', 'It hits your queen.', 'c3d5'],
  ['Qa5', 'Un buen sitio: lejos y con vista a {e5}. Tienes los dos alfiles.', 'A good square: out of reach, eyeing {e5}. You have both bishops.', 'a5e5'],
])
S('c-bxd5-d3', 2, 'nf3', '{Bc4}, la horquilla, cambia y {d3}', '{Bc4}, the fork, a trade and {d3}', 'K Nxe4 d5 Bxd5 Qxd5', [
  ['d3', 'Defiende el caballo.', 'It defends the knight.', 'd3e4'],
  ['Bg4', 'Sacas pieza y clavas al otro.', 'You develop and pin the other one.', 'g4f3'],
])
S('c-bb5', 3, 'nf3', '{Bc4}, la horquilla y alfil a {b5}: error', '{Bc4}, the fork and bishop to {b5}: a mistake', 'K Nxe4 d5', [
  ['Bb5', 'Clava tu caballo y deja el suyo.', 'They pin your knight and leave theirs.', 'b5c6'],
  ['dxe4', 'Te lo llevas.', 'You take it.'],
  ['Nxe5', 'Ataca {c6} otra vez.', 'They hit {c6} again.', 'e5c6'],
  ['Qg5', 'La dama ataca el caballo, y también {g2}.', 'The queen hits the knight, and {g2} too.', 'g5e5'],
], bad)
S('c-bxf7', 1, 'nf3', '{Bc4} y come en {f7}', '{Bc4} and takes on {f7}', 'K', [
  ['Bxf7+', 'Da el alfil para que tu rey no pueda enrocar.', 'They give the bishop so your king cannot castle.', 'f7e8'],
  ['Kxf7', 'Cómelo. Tu rey estará bien ahí.', 'Take it. Your king will be fine there.'],
  ['Nxe4', 'Recupera la pieza: material igual.', 'They win the piece back: material is level.'],
  ['d5', 'Echas al caballo y te quedas el centro. Tienes los dos alfiles.', 'You kick the knight and take the centre. You have both bishops.', 'd5e4'],
  ['Ng3', 'Se aparta.', 'It steps away.'],
  ['e4', 'Y ahora echas al otro.', 'And now you kick the other one.', 'e4f3'],
])
S('c-bxf7-ng5', 2, 'nf3', '{Bc4}, come en {f7} y jaque del caballo', '{Bc4}, takes on {f7} and a knight check', 'K Bxf7+ Kxf7 Nxe4 d5', [
  ['Neg5+', 'Jaque.', 'Check.', 'g5f7'],
  ['Kg8', 'A casa. Pronto {h6} echará al caballo.', 'Home. Soon {h6} will kick the knight.'],
  'd4',
  ['h6', 'Lo echas.', 'You kick it.', 'h6g5'],
])
S('c-bxf7-nfg5', 3, 'nf3', '{Bc4}, come en {f7} y jaque del otro caballo: error', '{Bc4}, takes on {f7} and checks with the other knight: a mistake', 'K Bxf7+ Kxf7 Nxe4 d5', [
  ['Nfg5+', 'Jaque, pero los dos caballos quedan mal.', 'Check, but both knights end up badly placed.', 'g5f7'],
  ['Ke8', 'Aquí no vayas a {g8}: la dama entraría en {f3}. {e4} sigue atacado.', 'Do not go to {g8} here: the queen would come to {f3}. {e4} is still hit.', 'd5e4'],
], bad)
S('c-oo', 2, 'nf3', '{Bc4} y enroca sin recuperar', '{Bc4} and castles without taking back', 'K', [
  ['O-O', 'Da el peón por sacar piezas rápido.', 'They give the pawn for quick development.'],
  ['Nxc3', 'Cambias: vas con un peón más.', 'You trade: you are a pawn up.'],
  'dxc3',
  ['Qe7', 'Defiendes {e5} y {f7}. Después, {d6}.', 'You defend {e5} and {f7}. Next, {d6}.', 'e7e5'],
])
S('c-d4', 1, 'nf3', 'Cuatro Caballos con {d4}', 'Four Knights with {d4}', 'C', [
  ['d4', 'Abre el centro.', 'They open the centre.', 'd4e5'],
  ['exd4', 'Lo tomas.', 'You take it.'],
  'Nxd4',
  ['Bb4', 'Clavas el caballo que defiende {e4}.', 'You pin the knight that defends {e4}.', 'b4c3'],
  ['Nxc6', 'Cambia para no perder el peón.', 'They trade so as not to lose the pawn.'],
  ['bxc6', 'Hacia el centro: este peón apoyará {d5}.', 'Towards the centre: this pawn will support {d5}.', 'c6d5'],
  ['Bd3', 'Defiende {e4}.', 'It defends {e4}.', 'd3e4'],
  ['d5', 'Golpeas el centro.', 'You strike in the centre.', 'd5e4'],
  'exd5',
  ['cxd5', 'Peón firme en el centro.', 'A solid pawn in the centre.'],
  'O-O',
  ['O-O', 'Rey a salvo y todo igualado.', 'King safe, and it is all equal.'],
  'Bg5',
  ['c6', 'Sostienes {d5}. Tus torres irán a {b8} y {e8}.', 'You hold {d5}. Your rooks will go to {b8} and {e8}.', 'c6d5'],
])
S('d4-bd3', 2, 'nf3', '{d4} y defiende con {Bd3}: error', '{d4} and {Bd3} defends: a mistake', 'G', [
  ['Bd3', 'Defiende {e4}, pero tapa a su dama.', 'It defends {e4} but blocks the queen.', 'd3e4'],
  ['Nxd4', 'Ya nadie defiende {d4}: pieza.', 'Nobody defends {d4} any more: a piece.'],
], bad)
S('d4-bd2', 3, 'nf3', '{d4} y defiende con {Bd2}: error', '{d4} and {Bd2} defends: a mistake', 'G', [
  ['Bd2', 'Quita la clavada, pero tapa a su dama.', 'It breaks the pin but blocks the queen.', 'd2c3'],
  ['Nxd4', 'Lo mismo: {d4} estaba solo.', 'The same: {d4} was alone.'],
], bad)
S('d4-bg5', 2, 'nf3', '{d4} y clava también: {Bg5}', '{d4} and pins too: {Bg5}', 'G', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['h6', '¿Cambias o te vas?', 'Trade or leave?', 'h6g5'],
])
S('d4-f3', 3, 'nf3', '{d4} y defiende con {f3}', '{d4} and {f3} defends', 'G', [
  ['f3', 'Defiende {e4} con un peón.', 'A pawn defends {e4}.', 'f3e4'],
  ['d5', 'Golpeas igual: su rey tardará en enrocar.', 'You strike anyway: their king will be slow to castle.', 'd5e4'],
])
S('d4-bb5', 3, 'nf3', '{d4} y clava con {Bb5}', '{d4} and the {Bb5} pin', 'G', [
  ['Bb5', 'Mira a {c6} y olvida {e4}.', 'It eyes {c6} and forgets {e4}.', 'b5c6'],
  ['Nxe4', 'Peón. Su caballo de {c3} sigue clavado.', 'A pawn. Their knight on {c3} is still pinned.', 'e4c3'],
])
S('d4-nxc6-e5', 3, 'nf3', '{d4}, cambia y avanza {e5}', '{d4}, a trade and the {e5} push', 'G Nxc6 bxc6', [
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['Qe7', 'Clavas el peón a su rey: no puede comer.', 'You pin the pawn to the king: it cannot take.', 'e7e5'],
])
S('d4-nxc6-qd4', 3, 'nf3', '{d4}, cambia y dama a {d4}', '{d4}, a trade and queen to {d4}', 'G Nxc6 bxc6', [
  ['Qd4', 'Ataca tu alfil y defiende {e4}.', 'It hits your bishop and defends {e4}.', 'd4b4'],
  ['Qe7', 'Defiendes el alfil y presionas {e4}.', 'You defend the bishop and press {e4}.', 'e7e4'],
])
S('d4-nd5', 2, 'nf3', '{d4} y salta a {d5}', '{d4} and a jump to {d5}', 'C d4 exd4', [
  ['Nd5', 'Un gambito raro: quiere que comas en {e4}.', 'An odd gambit: they want you to take on {e4}.', 'd5f6'],
  ['Be7', 'Con calma: preparas el enroque.', 'Calmly: you prepare to castle.'],
])
S('d4-nb5', 3, 'nf3', '{d4} y salta a {b5}: error', '{d4} and a jump to {b5}: a mistake', 'C d4 exd4', [
  ['Nb5', 'Va a por {d4}, y deja {e4}.', 'It goes for {d4} and leaves {e4}.', 'b5d4'],
  ['Nxe4', 'Otro peón.', 'Another pawn.'],
], bad)
S('c-bb5-bb4', 1, 'nf3', 'Cuatro Caballos con {Bb5}', 'Four Knights with {Bb5}', 'C', [
  ['Bb5', 'Presiona el caballo que defiende {e5}.', 'They press the knight that defends {e5}.', 'b5c6'],
  ['Bb4', 'Tú, lo mismo: miras al que defiende {e4}.', 'You do the same: you eye the one that defends {e4}.', 'b4c3'],
  'O-O',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'd3',
  ['d6', 'Defiendes {e5} y abres paso al alfil.', 'You defend {e5} and open the way for the bishop.', 'd6e5'],
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Bxc3', 'Quitas el caballo que iba a saltar a {d5}.', 'You remove the knight that wanted {d5}.'],
  'bxc3',
  ['Qe7', 'Defiendes {e5}. Tu caballo podrá ir a {e6}, contra la clavada.', 'You defend {e5}. Your knight can head for {e6}, against the pin.', 'e7e5'],
])
S('bb5-bxc6', 2, 'nf3', '{Bb5}, cambia y come en {e5}', '{Bb5}, a trade and takes on {e5}', 'B', [
  ['Bxc6', 'Quita al defensor de {e5}.', 'They remove the defender of {e5}.'],
  ['dxc6', 'Retomas así: abres paso al alfil y a la dama.', 'Take back this way: the bishop and queen can come out.'],
  ['Nxe5', 'Come el peón.', 'They take the pawn.'],
  ['Qe7', 'Atacas el caballo, y {e4} detrás.', 'You hit the knight, and {e4} behind it.', 'e7e5'],
  'Nf3',
  ['Bxc3', 'Quitas al defensor de {e4}.', 'You remove the defender of {e4}.'],
  'dxc3',
  ['Qxe4+', 'Recuperas el peón con jaque.', 'You win the pawn back with check.', 'e4e1'],
])
S('bb5-bxc6-d3', 3, 'nf3', '{Bb5}, cambia y {d3}', '{Bb5}, a trade and {d3}', 'B Bxc6 dxc6', [
  ['d3', 'Tranquilo: defiende {e4}.', 'Calm: it defends {e4}.', 'd3e4'],
  ['Qe7', 'Defiendes {e5}. Tienes los dos alfiles.', 'You defend {e5}. You have both bishops.', 'e7e5'],
])
S('bb5-bxc6-oo', 3, 'nf3', '{Bb5}, cambia y enroca', '{Bb5}, a trade and castles', 'B Bxc6 dxc6', [
  ['O-O', 'Rey a salvo; ahora sí amenaza {e5}.', 'King safe; now {e5} is a real threat.', 'f3e5'],
  ['Bg4', 'Clavas al caballo que quería comer.', 'You pin the knight that wanted to take.', 'g4f3'],
])
S('bb5-a3', 3, 'nf3', '{Bb5} y pregunta con {a3}', '{Bb5} and asks with {a3}', 'B', [
  ['a3', '¿Cambias o te vas?', 'Trade or leave?', 'a3b4'],
  ['Bxc3', 'Cambias.', 'You trade.'],
  'dxc3',
  ['d6', 'Defiendes {e5}.', 'You defend {e5}.', 'd6e5'],
])
S('bb5-d3', 3, 'nf3', '{Bb5} y {d3}', '{Bb5} and {d3}', 'B', [
  ['d3', 'Defiende {e4}.', 'It defends {e4}.', 'd3e4'],
  ['d6', 'Defiendes {e5}. Lo mismo que él.', 'You defend {e5}. Same as them.', 'd6e5'],
])
S('bb5-nd5', 3, 'nf3', '{Bb5} y salta a {d5}', '{Bb5} and a jump to {d5}', 'B', [
  ['Nd5', 'Ataca tu alfil.', 'It hits your bishop.', 'd5b4'],
  ['Nxd5', 'Lo cambias.', 'You trade it.'],
  'exd5',
  ['e4', 'Él ataca tu caballo; tú, el suyo.', 'They hit your knight; you hit theirs.', 'e4f3'],
])
S('c-d3', 2, 'nf3', 'Cuatro Caballos con {d3}', 'Four Knights with {d3}', 'C', [
  ['d3', 'Muy tranquilo.', 'Very quiet.', 'd3e4'],
  ['d5', 'Si te deja, toma el centro.', 'If they let you, take the centre.', 'd5e4'],
  'exd5',
  ['Nxd5', 'Caballo en el centro.', 'A knight in the centre.', 'd5c3'],
  'Bd2',
  ['Be7', 'Y a enrocar.', 'And castle next.'],
])
S('c-d3-nxd5', 3, 'nf3', 'Cuatro Caballos con {d3} y cambia en {d5}', 'Four Knights with {d3} and a trade on {d5}', 'C d3 d5 exd5 Nxd5', [
  ['Nxd5', 'Cambia caballos.', 'They trade knights.'],
  ['Qxd5', 'Dama en el centro: ya no hay un caballo en {c3} que la eche.', 'Queen in the centre: there is no longer a knight on {c3} to kick it.', 'd5f3'],
])
S('c-d3-bg5', 3, 'nf3', 'Cuatro Caballos con {d3} y {Bg5}', 'Four Knights with {d3} and {Bg5}', 'C d3 d5', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Bb4', 'Clavas tú el suyo.', 'You pin theirs.', 'b4c3'],
])
S('c-d3-be2', 3, 'nf3', 'Cuatro Caballos con {d3} y {Be2}', 'Four Knights with {d3} and {Be2}', 'C d3 d5', [
  ['Be2', 'Prepara el enroque.', 'They prepare to castle.'],
  ['d4', 'Ganas sitio echando al caballo.', 'You gain space by kicking the knight.', 'd4c3'],
])
S('c-a3', 2, 'nf3', 'Cuatro Caballos con {a3}', 'Four Knights with {a3}', 'C', [
  ['a3', 'Evita tu alfil en {b4}, y pierde un turno.', 'It stops your bishop from reaching {b4}, and costs a move.', 'a3b4'],
  ['d5', 'Úsalo: el centro.', 'Use it: the centre.', 'd5e4'],
  'exd5',
  ['Nxd5', 'Retomas con el caballo.', 'The knight takes back.', 'd5c3'],
  ['Bb5', 'Clava tu otro caballo.', 'They pin your other knight.', 'b5c6'],
  ['Nxc3', 'Cambias, y sus peones se doblan.', 'You trade, and their pawns get doubled.'],
  'bxc3',
  ['Bd6', 'Defiendes {e5} y vas a enrocar.', 'You defend {e5} and will castle.', 'd6e5'],
])
S('c-h3', 2, 'nf3', 'Cuatro Caballos con {h3}', 'Four Knights with {h3}', 'C', [
  ['h3', 'Evita tu alfil en {g4}.', 'It keeps your bishop off {g4}.', 'h3g4'],
  ['d5', 'Turno perdido, centro para ti.', 'They lost a move, you get the centre.', 'd5e4'],
  'exd5',
  ['Nxd5', 'Caballo en el centro.', 'A knight in the centre.', 'd5c3'],
])
S('c-be2', 3, 'nf3', 'Cuatro Caballos con {Be2}', 'Four Knights with {Be2}', 'C', [
  ['Be2', 'Solo prepara el enroque.', 'They only prepare to castle.'],
  ['d5', 'Nada lo impide.', 'Nothing stops it.', 'd5e4'],
])
S('c-g3', 3, 'nf3', 'Cuatro Caballos con {g3}', 'Four Knights with {g3}', 'C', [
  ['g3', 'Su alfil irá a {g2}.', 'Their bishop will go to {g2}.'],
  ['d5', 'Abres el centro antes de que llegue.', 'You open the centre before it gets there.', 'd5e4'],
])

// ── 3.f4 ──
S('f4', 1, 'f4', 'El Gambito Viena: {f4}', 'The Vienna Gambit: {f4}', 'V', [
  ['f4', 'Ofrece un peón para atacar rápido.', 'They offer a pawn for a quick attack.', 'f4e5'],
  ['d5', 'No comas en {f4}: golpea el centro. Lo que sigue tiene su propia guía, abajo.', 'Do not take on {f4}: strike in the centre. What follows has its own guide, below.', 'd5e4'],
])

// ── 3.Bc4 ──
api.n('V Bc4', 'Apunta a {f7}. {e4} parece bien defendido… pero no.', 'It aims at {f7}. {e4} looks well defended, but it is not.', 'c4f7')
api.n('F', '¡Cómelo! Si retoma, tu peón atacará dos piezas a la vez.', 'Take it! If they take back, your pawn will hit two pieces at once.', 'e4c3')
forkLines(api, 'bc4', false)

// ── 3.d3 ──
S('d3', 1, 'd3', 'Tranquilo con {d3}', 'Quiet with {d3}', 'V', [
  ['d3', 'Se encierra un poco.', 'They shut themselves in a little.', 'd3e4'],
  ['d5', 'Toma el centro.', 'Take the centre.', 'd5e4'],
  'exd5',
  ['Nxd5', 'Caballo en el centro.', 'A knight in the centre.', 'd5c3'],
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['Nc6', 'Lo defiendes sacando pieza.', 'You defend it with a new piece.', 'c6e5'],
])
S('d3-nxd5', 2, 'd3', '{d3} y cambia caballos en {d5}', '{d3} and a knight trade on {d5}', 'V d3 d5 exd5 Nxd5', [
  ['Nxd5', 'Cambia.', 'They trade.'],
  ['Qxd5', 'Dama en el centro: ya no hay un caballo en {c3} que la eche.', 'Queen in the centre: there is no longer a knight on {c3} to kick it.', 'd5g2'],
])
S('d3-bd2', 3, 'd3', '{d3} y {Bd2}', '{d3} and {Bd2}', 'V d3 d5 exd5 Nxd5', [
  ['Bd2', 'Protege {c3}.', 'It protects {c3}.', 'd2c3'],
  ['Nc6', 'Otra pieza al centro.', 'Another piece for the centre.', 'c6e5'],
])
S('d3-qh5', 3, 'd3', '{d3} y dama a {h5}: error', '{d3} and queen to {h5}: a mistake', 'V d3 d5 exd5 Nxd5', [
  ['Qh5', 'Ataca {e5} y {d5}.', 'It hits {e5} and {d5}.', 'h5e5'],
  ['Nc6', 'Defiendes {e5}. Si toma en {d5}, retomas con la dama.', 'You defend {e5}. If they take on {d5}, your queen takes back.', 'c6e5'],
], bad)
S('d3-bg5', 2, 'd3', '{d3} y clava con {Bg5}', '{d3} and the {Bg5} pin', 'V d3 d5', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['d4', 'Echas al suyo.', 'You kick theirs.', 'd4c3'],
  'Nce2',
  ['c5', 'Más sitio para ti.', 'More space for you.', 'c5d4'],
])
S('d3-nxd5-pronto', 3, 'd3', '{d3} y come en {d5} con el caballo', '{d3} and the knight takes on {d5}', 'V d3 d5', [
  ['Nxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Tomas.', 'You take.'],
  'exd5',
  ['Qxd5', 'Dama en el centro: ya no hay un caballo en {c3} que la eche.', 'Queen in the centre: there is no longer a knight on {c3} to kick it.', 'd5g2'],
])

// ── 3.d4 ──
S('d4-qd1', 1, 'd4', '{d4}, toma la dama y vuelve a casa', '{d4}, the queen takes and goes home', 'V', [
  ['d4', 'Abre el centro.', 'They open the centre.', 'd4e5'],
  ['exd4', 'Lo tomas.', 'You take it.'],
  ['Qxd4', 'La dama sale pronto.', 'The queen comes out early.', 'd4d7'],
  ['Nc6', 'La atacas sacando pieza.', 'You hit it with a new piece.', 'c6d4'],
  ['Qd1', 'Vuelve a casa: turnos perdidos.', 'Back home: wasted moves.'],
  ['Bb4', 'Clavas el caballo: {e4} queda flojo.', 'You pin the knight: {e4} is weak.', 'b4c3'],
])
for (const [q, d, es, en, arrow] of [
  ['Qe3', 1, 'Defiende {e4} y mira a tu rey.', 'It defends {e4} and eyes your king.', 'e3e4'],
  ['Qd3', 3, 'Defiende {e4}.', 'It defends {e4}.', 'd3e4'],
  ['Qa4', 3, 'Mira a tu caballo de {c6}.', 'It eyes your knight on {c6}.', 'a4c6'],
  ['Qd2', 3, 'Tapa a su propio alfil.', 'It blocks its own bishop.', 'd2d7'],
])
  S('d4-' + q.toLowerCase(), d, 'd4', `{d4}, toma la dama y va a {${q.slice(1)}}`, `{d4}, the queen takes and goes to {${q.slice(1)}}`, 'V d4 exd4 Qxd4 Nc6', [
    [q, es, en, arrow],
    ['Bb4', 'La misma clavada, vaya donde vaya la dama.', 'The same pin, wherever the queen goes.', 'b4c3'],
  ])

// ── Otras ──
S('g3', 2, 'otras', 'Prepara {Bg2} con {g3}', 'Prepares {Bg2} with {g3}', 'V', [
  ['g3', 'Su alfil irá a {g2}.', 'Their bishop will go to {g2}.'],
  ['d5', 'Abre el centro ya.', 'Open the centre now.', 'd5e4'],
  'exd5',
  ['Nxd5', 'Retomas.', 'You take back.', 'd5c3'],
  ['Bg2', 'Ataca tu caballo.', 'They hit your knight.', 'g2d5'],
  ['Nxc3', 'Lo cambias.', 'You trade it.'],
  'bxc3',
  ['Bd6', 'Defiendes {e5} y vas a enrocar.', 'You defend {e5} and will castle.', 'd6e5'],
])
S('g3-bg2', 3, 'otras', '{g3} y deja que avances: error', '{g3} and lets you push: a mistake', 'V g3 d5', [
  ['Bg2', 'Sigue con lo suyo.', 'They carry on.', 'g2e4'],
  ['d4', 'Echas al caballo y te quedas el centro.', 'You kick the knight and own the centre.', 'd4c3'],
], bad)
S('a3', 2, 'otras', 'Espera con {a3}', 'Waits with {a3}', 'V', [
  ['a3', 'Un turno de espera.', 'A waiting move.'],
  ['Nc6', 'Sacas pieza.', 'You develop.', 'c6d4'],
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['d5', 'Como siempre que pierde un turno: el centro.', 'As always when they lose a move: the centre.', 'd5e4'],
])
S('a3-bc4', 3, 'otras', '{a3} y alfil a {c4}', '{a3} and bishop to {c4}', 'V a3 Nc6', [
  ['Bc4', '¿Te suena?', 'Does it ring a bell?', 'c4f7'],
  ['Nxe4', 'La horquilla también funciona aquí.', 'The fork works here too.', 'e4c3'],
])
S('h3', 3, 'otras', 'Espera con {h3}', 'Waits with {h3}', 'V', [
  ['h3', 'Otro turno de espera.', 'Another waiting move.', 'h3g4'],
  ['Nc6', 'Sacas pieza.', 'You develop.', 'c6d4'],
  'Nf3',
  ['d5', 'Y el centro.', 'And the centre.', 'd5e4'],
])
S('h3-bc4', 3, 'otras', '{h3} y alfil a {c4}', '{h3} and bishop to {c4}', 'V h3 Nc6', [
  ['Bc4', 'Otra vez el alfil enfrente de {d5}.', 'The bishop in front of {d5} again.', 'c4f7'],
  ['Nxe4', 'Otra vez la horquilla.', 'The fork again.', 'e4c3'],
])
S('f3', 3, 'otras', 'Defiende con {f3} y saca {Bc4}: error', 'Defends with {f3} and plays {Bc4}: a mistake', 'V', [
  ['f3', 'Abre el camino a su rey.', 'It opens the road to their king.'],
  ['d5', 'Golpeas el centro.', 'You strike in the centre.', 'd5e4'],
  'exd5',
  ['Nxd5', 'Retomas.', 'You take back.', 'd5c3'],
  ['Bc4', 'Ataca tu caballo y pierde el alfil.', 'It hits your knight and loses the bishop.', 'c4d5'],
  ['Qh4+', 'Jaque, y el alfil está en la misma fila.', 'Check, with the bishop on the same rank.', 'h4e1'],
  'Kf1',
  ['Qxc4+', 'Te lo llevas, otra vez con jaque.', 'You take it, with check again.', 'c4f1'],
], { mistake: 4 })
S('f3-nxd5', 3, 'otras', '{f3} y cambia caballos en {d5}', '{f3} and a knight trade on {d5}', 'V f3 d5 exd5 Nxd5', [
  ['Nxd5', 'Cambia.', 'They trade.'],
  ['Qxd5', 'Dama en el centro.', 'Queen in the centre.', 'd5f3'],
])
S('be2', 3, 'otras', 'Alfil a {e2}', 'Bishop to {e2}', 'V', [
  ['Be2', 'Tímido.', 'Timid.'],
  ['d5', 'El centro es tuyo.', 'The centre is yours.', 'd5e4'],
])
S('nge2', 3, 'otras', 'Caballo a {e2}', 'Knight to {e2}', 'V', [
  ['Nge2', 'Tapa a su propio alfil.', 'It blocks its own bishop.'],
  ['Bc5', 'Tu alfil sale a mirar {f2}.', 'Your bishop comes out, eyeing {f2}.', 'c5f2'],
])
S('nd5', 3, 'otras', 'Salta a {d5}', 'Jumps to {d5}', 'V', [
  ['Nd5', 'Mueve dos veces la misma pieza.', 'The same piece moves twice.', 'd5f6'],
  ['Nxd5', 'Cambias.', 'You trade.'],
  'exd5',
  ['Bc5', 'Tú sacas piezas; él tiene un peón solo en {d5}.', 'You develop; they have a lone pawn on {d5}.', 'c5f2'],
])
S('bb5', 3, 'otras', 'Alfil a {b5}', 'Bishop to {b5}', 'V', [
  ['Bb5', 'No clava nada: tu caballo no ha salido.', 'It pins nothing: your knight is still home.', 'b5d7'],
  ['c6', 'Lo echas y preparas {d5}.', 'You kick it and prepare {d5}.', 'c6b5'],
])
S('qf3', 3, 'otras', 'Dama a {f3}', 'Queen to {f3}', 'V', [
  ['Qf3', 'Dama hacia {f7}.', 'The queen looks towards {f7}.', 'f3f6'],
  ['Nc6', 'Miras a {d4}: desde ahí atacarías la dama y {c2}.', 'You eye {d4}: from there you would hit the queen and {c2}.', 'c6d4'],
  ['Bc4', 'No vigila {d4}.', 'It does not guard {d4}.', 'c4f7'],
  ['Nd4', 'Dama y {c2} a la vez.', 'The queen and {c2} at once.', 'd4f3'],
])

// ── ¿Y ahora qué? ──
P('centro', 1, 'Después de la horquilla', 'After the fork', 'K Nxe4 d5 Bd3 dxe4 Bxe4 Bd6 O-O O-O', [
  ['f5', 'Echas al alfil y ganas sitio.', 'You kick the bishop and gain space.'],
  ['Bd7', 'La última pieza menor, fuera.', 'The last minor piece comes out.'],
  ['Qf6', 'La dama se une.', 'The queen joins in.'],
  ['Rae8', 'Las dos torres miran a su rey.', 'Both rooks look towards their king.'],
], 'Tus peones e y f mandan: empújalos con las piezas detrás.', 'Your e- and f-pawns rule: push them with the pieces behind.')
P('d4-plan', 2, 'Cuatro Caballos con {d4}', 'Four Knights with {d4}', 'G Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O O-O Bg5 c6', [
  ['Rb8', 'Columna abierta contra {b2}.', 'An open file against {b2}.'],
  ['Re8', 'Y la otra torre, en la columna e.', 'And the other rook on the e-file.'],
  ['Bg4', 'El alfil sale con molestias.', 'The bishop comes out with a threat.'],
  ['h6', 'Le preguntas al alfil.', 'You question the bishop.'],
], 'Peones firmes y torres activas: no tengas prisa por cambiar.', 'Solid pawns and active rooks: do not rush to trade.')
P('bb5-plan', 2, 'Cuatro Caballos con {Bb5}', 'Four Knights with {Bb5}', 'B O-O O-O d3 d6 Bg5 Bxc3 bxc3 Qe7', [
  ['h6', 'Preguntas al alfil.', 'You question the bishop.'],
  ['Nd8', 'El caballo va a {e6}, contra la clavada.', 'The knight heads for {e6}, against the pin.'],
  ['c5', 'Le quitas {d4}.', 'You take {d4} away.'],
  ['Ne6', 'Llega: ataca {g5} y mira a {f4}.', 'It arrives: it hits {g5} and eyes {f4}.'],
], 'Sus peones c doblados son flojos en el final: cambiar piezas te va bien.', 'Their doubled c-pawns are weak in an endgame: trades suit you.')

// ── Lo que no debes hacer ──
V('mate-f7', 1, 'Comer en {c3} con la dama en {h5}', 'Taking on {c3} with the queen on {h5}', 'F Qh5', 'Nxc3', 'Qxf7#', 'Mate: el alfil protege a la dama.', 'Checkmate: the bishop protects the queen.', 'Nd6', 'Defiende {f7} y ataca el alfil.', 'It defends {f7} and hits the bishop.')
V('exf4', 1, 'Aceptar el peón de {f4}', 'Accepting the {f4} pawn', 'V f4', 'exf4', 'e5', 'Tu caballo tiene que volver a casa.', 'Your knight has to go back home.', 'd5', 'Contra {f4}, siempre {d5}.', 'Against {f4}, always {d5}.')
V('sin-horquilla', 1, 'Olvidar la horquilla', 'Forgetting the fork', 'K Nxe4', 'Be7', 'd3', 'Has dado un caballo por un peón y no lo recuperas.', 'You gave a knight for a pawn and never get it back.', 'd5', 'El peón ataca dos piezas: una cae seguro.', 'The pawn hits two pieces: one of them must fall.')
V('no-tomar', 2, 'No comer el alfil de {f7}', 'Not taking the bishop on {f7}', 'F Bxf7+', 'Ke7', 'Nxe4', 'Te quedas sin caballo y sin el peón de {f7}, con el rey en medio.', 'You lose your knight and the {f7} pawn, with your king in the middle.', 'Kxf7', 'Cómelo: es una pieza, y tu rey vuelve a {g8}.', 'Take it: it is a piece, and your king goes back to {g8}.')

// ── Partidas ──
const trap = { bad: true, ask: true }
J('ZJSpHRxX', 'https://explorer.lichess.ovh/masters/pgn/ZJSpHRxX',
  'e4 e5 Nc3 Nf6 Bc4 Nxe4 Bxf7+ Kxf7 Nxe4 d5 Nc3 c6 Qh5+ g6 Qxe5 Bd6 Qd4 Re8+ Nce2 Na6 Kd1 Re4 Qc3 Bf5 Qf3 Kg8 h3 Rh4 d3 Bg4 hxg4 Rxh1 g3 Rh2 Bf4 Bxf4 gxf4 Qb6 d4 Qxb2 Rc1 Re8 Qg3 Rh1 Qg2 Rxe2 Kxe2 Qxc1 Qxh1 Qxc2+ Ke1 Nb4 Qh4 Qb1+ Ke2 Qd3+',
  'Iulia Ionica', 'Anna Muzychuk', ['Šibenik', 'Šibenik'], 2008, '0-1', ['Come en {f7} y luego un peón. Muzychuk saca piezas y el rey en apuros es el blanco.', 'White takes on {f7} and then a pawn. Muzychuk develops, and the king in trouble is White’s.'], [
    [7, 'Ya lo conoces: el alfil por el enroque.', 'You know this one: the bishop for castling.', 'f7e8'],
    [12, 'La posición de la guía: el centro es negro.', 'The guide’s position: Black owns the centre.', 'c6d5'],
    [15, 'Gana un peón y ataca la torre de {h8}. ¿Cómo contestas?', 'It wins a pawn and hits the rook on {h8}. How do you answer?', { ask: true }],
    [16, 'Sacas pieza atacando la dama. Y la torre va a salir con jaque.', 'You develop and hit the queen. And the rook is about to come out with check.', 'd6e5'],
    [18, 'Y otra, con jaque.', 'And another one, with check.', 'e8e1'],
    [21, 'Ahora es el rey blanco el que no enroca.', 'Now it is the white king that cannot castle.', { bad: true }],
    [29, 'Abre la diagonal de {d1}. ¿Ves la jugada?', 'This opens the diagonal to {d1}. Do you see the move?', trap],
    [30, 'El alfil ataca la dama, y detrás está el rey. Si come, cae la torre.', 'The bishop hits the queen, with the king behind it. If they take, the rook falls.', 'g4f3'],
    [32, 'Torre ganada.', 'A rook won.', 'h1g1'],
    [45, 'Ataca tu torre de {h1}. No la muevas: remata.', 'It hits your rook on {h1}. Do not move it: finish the game.', trap],
    [46, 'Quita al defensor de {c1}.', 'It removes the defender of {c1}.', 'b2c1'],
    [56, 'El rey está solo entre dama y caballo. La blanca se rindió: es mate enseguida.', 'The king is alone against queen and knight. White resigned: mate is next.', 'd3e2'],
  ])
J('UGuKRfV9', 'https://explorer.lichess.ovh/masters/pgn/UGuKRfV9',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Nc3 Nxe4 Nxe4 d5 Bd3 dxe4 Bxe4 Bd6 O-O O-O Re1 Bg4 h3 Bh5 g4 Bg6 d3 f5 gxf5 Bxf5 Bxf5 Rxf5 Be3 Bc5 Bxc5 Qd5 Nd2 Qxc5 Ne4 Qe7 c3 Raf8 Qb3+ Kh8 Qxb7 Nd8 Qb4 Qh4 Ng3 Rf4 Re4 Ne6 Rxf4 exf4 Re1 a5 Qe4 Ng5 Qe7 Kg8 Re4 Nxh3+ Kg2 Ng5',
  'Wesley So', 'Shakhriyar Mamedyarov', ['San Luis', 'Saint Louis'], 2018, '0-1', ['La línea principal de la guía, entre dos de los mejores del mundo.', 'The guide’s main line, between two of the best in the world.'], [
    [9, 'Otro orden, la misma posición. ¿Qué juegas?', 'Another move order, the same position. What do you play?', { ask: true }],
    [10, 'La horquilla, claro.', 'The fork, of course.', 'd5e4'],
    [16, 'Todo como en la guía.', 'Just like the guide.'],
    [22, 'Los peones que tapaban al rey blanco ya no están en casa.', 'The pawns that covered the white king have left home.', 'g6e4'],
    [24, 'Aquí está {f5}: abre la columna para la torre.', 'Here is {f5}: it opens the file for the rook.', 'f5g4'],
    [31, 'Cambia alfiles. ¿Hay algo mejor que retomar ya?', 'A bishop trade. Is there something better than taking back now?', { ask: true }],
    [32, 'Dama al centro: ataca {f3} y {c5} a la vez.', 'Queen to the centre: it hits {f3} and {c5} at once.', 'd5f3'],
    [41, 'So se come un peón lejos de su rey.', 'So takes a pawn far from the king.'],
    [45, 'El caballo se aparta y deja huecos. ¿Qué pieza entra?', 'The knight steps aside and leaves holes. Which piece comes in?', trap],
    [46, 'La torre ataca la dama por la fila.', 'The rook hits the queen along the rank.', 'f4b4'],
    [53, 'Dama al centro. Encuentra el golpe.', 'Queen to the centre. Find the shot.', trap],
    [54, 'Ataca la dama y mira a {h3} y {f3}.', 'It hits the queen and eyes {h3} and {f3}.', 'g5e4'],
    [60, 'Ataca la torre, y no hay forma de tapar todo. So se rindió.', 'It hits the rook, and not everything can be covered. So resigned.', 'g5e4'],
  ])
J('GUBN3y2e', 'https://explorer.lichess.ovh/masters/pgn/GUBN3y2e',
  'e4 e5 Nf3 Nc6 Nc3 Nf6 a3 d5 exd5 Nxd5 Bb5 Nxc3 bxc3 Bd6 d4 exd4 Qe2+ Qe7 Qxe7+ Kxe7 cxd4 a6 Bxc6 bxc6 c4 Re8 Be3 Kf8 Kd2 Be6 Kc3 f6 Rhb1 Reb8 Rxb8+ Rxb8 Nd2 Bf5 Nb3 g5 h4 h6 hxg5 fxg5 Na5 Bd7 f4 g4 c5 Be7 Rh1 Kg7 f5 Rh8 Bf4 h5 Bxc7 h4 d5 Bf6+ Kc4 cxd5+ Kxd5 Bxf5 c6 Re8 Nc4 Be4+ Kc5 Bxg2 Rg1 h3 Bh2 Bh4 Nd6 Bf2+ Kb4 Rb8+ Kc3 Bxg1 c7 Ra8 Bxg1 g3 Nf5+ Kf7 Nxg3 Rc8 Bb6 h2',
  'Alexander Motylev', 'Sergey Karjakin', ['Moscú', 'Moscow'], 2014, '0-1', ['Contra {a3}, el centro. Y luego los dos alfiles y un peón que corre.', 'Against {a3}, the centre. Then two bishops and a running pawn.'], [
    [7, 'Una jugada de espera.', 'A waiting move.', 'a3b4'],
    [8, 'La respuesta de la guía.', 'The guide’s answer.', 'd5e4'],
    [14, 'Hasta aquí, lo que ya sabes.', 'So far, all familiar.', 'd6e5'],
    [20, 'Sin damas, el rey en el centro no corre peligro.', 'With queens off, the king is safe in the centre.'],
    [24, 'Karjakin se queda con los dos alfiles.', 'Karjakin keeps both bishops.'],
    [48, 'Los peones de este lado empiezan a correr.', 'The pawns on this side start to run.', 'g4g3'],
    [58, 'Uno ya va por la mitad del tablero.', 'One is already past the middle.', 'h4h3'],
    [73, 'Pone el alfil para frenar los peones. ¿Cómo sigues?', 'The bishop comes to stop the pawns. What next?', trap],
    [74, 'El alfil va a {f2}: jaque y torre.', 'The bishop heads for {f2}: check, and the rook.', 'h4f2'],
    [80, 'Torre ganada.', 'A rook won.', 'g1h2'],
    [83, 'Recupera una pieza. ¿Qué peón decide?', 'White takes a piece back. Which pawn decides?', { ask: true }],
    [84, 'Peón y peón, protegidos por el alfil de {g2}.', 'Two pawns together, backed by the bishop on {g2}.', 'g3h2'],
    [90, 'Nadie puede pararlo. Motylev se rindió.', 'Nobody can stop it. Motylev resigned.', 'h2h1'],
  ])

save(
  {
    id: 'contra-vienesa', eco: 'C26', color: 'black', met: true, start: 'e4 e5 Nc3', name: ['Contra la Vienesa', 'Against the Vienna Game'],
    lead: ['Saca primero el caballo de dama. Tú contestas {Nf6} y buscas {d5}, o la horquilla si pone el alfil en {c4}.', 'They bring out the queen’s knight first. You answer {Nf6} and aim for {d5}, or for the fork if the bishop goes to {c4}.'],
    honest: ['Es una apertura sana: si juega bien, la partida queda igualada. Lo que cambia es que tú ya sabes qué hacer.', 'It is a sound opening: with good play the game stays equal. The difference is that you will know what to do.'],
  },
  [['nf3', 'Saca el caballo a {f3}: Cuatro Caballos', 'Brings the knight to {f3}: Four Knights'], ['f4', 'Ataca con {f4}', 'Attacks with {f4}'], ['bc4', 'Alfil a {c4}: la horquilla', 'Bishop to {c4}: the fork'], ['d3', 'Se queda tranquilo con {d3}', 'Stays quiet with {d3}'], ['d4', 'Abre con {d4}', 'Opens with {d4}'], ['otras', 'Otras jugadas', 'Other moves']],
)
