// Dos Caballos (1.e4 e5 2.Cf3 Cc6 3.Ac4 Cf6), con negras. node scripts/guides/doscaballos.mjs
import { maker } from './maker.mjs'
import { beforeItalian } from './antes.mjs'
const api = maker([
  ['M', 'D O-O O-O'],
  ['D', 'T d3 Be7'],
  ['B', 'G Bb5+ c6 dxc6 bxc6'],
  ['G', 'T Ng5 d5 exd5 Na5'],
  ['H', 'T Nc3 Nxe4'],
  ['R', 'T O-O Nxe4'],
  ['F', 'T d4 exd4'],
  ['T', 'e4 e5 Nf3 Nc6 Bc4 Nf6'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── 4.d3 ──
S('principal', 1, 'd3', 'Los Dos Caballos, de principio a fin', 'The Two Knights, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['e5', 'Tú también.', 'So do you.', 'e5d4'],
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['Nc6', 'Lo defiendes sacando pieza.', 'You defend it with a new piece.', 'c6e5'],
  ['Bc4', 'La Italiana: apunta a {f7}, el peón que solo defiende tu rey.', 'The Italian: it aims at {f7}, the pawn only your king defends.', 'c4f7'],
  ['Nf6', 'Tus dos caballos fuera, y atacas {e4}.', 'Both knights out, and you hit {e4}.', 'f6e4'],
  ['d3', 'Lo más jugado: lo defiende con calma.', 'The most common move: a calm defence.', 'd3e4'],
  ['Be7', 'Sencillo: dejas listo el enroque y nadie te clava el caballo. {Bc5} también vale: es la guía del Giuoco Piano.', 'Simple: you are ready to castle and nobody pins your knight. {Bc5} is fine too: see the Giuoco Piano guide.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['O-O', 'El tuyo también.', 'Yours too.'],
  ['Re1', 'Refuerza {e4}.', 'More support for {e4}.', 'e1e4'],
  ['d6', 'Defiendes {e5} y abres paso al otro alfil.', 'You defend {e5} and open the way for the other bishop.', 'd6e5'],
  ['c3', 'Prepara {d4} y una casa para su alfil.', 'They prepare {d4} and a home for the bishop.', 'c3d4'],
  ['Na5', 'A por su mejor pieza: el alfil.', 'Go for their best piece: the bishop.', 'a5c4'],
  ['Bb5', 'Se escapa.', 'It escapes.'],
  ['a6', 'Lo persigues.', 'You chase it.', 'a6b5'],
  ['Ba4', 'Un paso atrás.', 'One step back.'],
  ['b5', 'Otra vez.', 'Again.', 'b5a4'],
  ['Bc2', 'Acaba en un rincón.', 'It ends up in a corner.'],
  ['c5', 'Has ganado sitio en ese lado y frenas {d4}. Tu caballo volverá por {c6}.', 'You gained space on that side and slow {d4} down. Your knight will come back to {c6}.', 'c5d4'],
], { also: { 'T d3': ['Bc5'] } })
S('c3-bb3', 2, 'd3', 'Deja que cambies el alfil: {Bb3}', 'Lets you trade the bishop: {Bb3}', 'M Re1 d6 c3 Na5', [
  ['Bb3', 'Se deja cambiar.', 'They let you trade it.'],
  ['Nxb3', 'Te lo llevas: ahora los dos alfiles los tienes tú.', 'You take it: now you are the one with both bishops.'],
])
S('re1-nc3', 2, 'd3', '{d3} y el caballo a {c3}', '{d3} and the knight to {c3}', 'M Re1 d6', [
  ['Nc3', 'Mira a {d5}, pero le quita la salida a su alfil.', 'It eyes {d5} but takes away the bishop’s way out.', 'c3d5'],
  ['Na5', 'El alfil no puede ir a {c2}: lo vas a cambiar.', 'The bishop cannot go to {c2}: you will trade it.', 'a5c4'],
])
S('re1-h3', 2, 'd3', '{d3} y cierra {g4} con {h3}', '{d3} and {h3} shuts {g4}', 'M Re1 d6', [
  ['h3', 'No deja entrar nada en {g4}.', 'Nothing gets to {g4}.', 'h3g4'],
  ['Na5', 'La misma idea: a por el alfil.', 'The same idea: go for the bishop.', 'a5c4'],
])
S('re1-ng5', 2, 'd3', '{d3}, torre a {e1} y salta a {g5}', '{d3}, rook to {e1} and a jump to {g5}', 'M Re1 d6', [
  ['Ng5', 'Mira a {f7}, pero tu torre lo defiende.', 'It eyes {f7}, but your rook defends it.', 'g5f7'],
  ['Na5', 'Sin alfil no hay ataque: ve a por él.', 'No bishop, no attack: go for it.', 'a5c4'],
])
S('c3-na5', 1, 'd3', '{d3} y {c3} antes que la torre', '{d3} and {c3} before the rook move', 'M', [
  ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
  ['d6', 'Tus jugadas no cambian.', 'Your moves do not change.', 'd6e5'],
  'Re1',
  ['Na5', 'La posición de siempre: a por el alfil.', 'The usual position: go for the bishop.', 'a5c4'],
])
S('oo-nc3', 1, 'd3', '{d3}, enroca y {Nc3}', '{d3}, castles and {Nc3}', 'M', [
  ['Nc3', 'Otra pieza fuera.', 'Another piece out.', 'c3d5'],
  ['d6', 'Defiendes {e5}.', 'You defend {e5}.', 'd6e5'],
  ['h3', 'Cuida {g4}.', 'They guard {g4}.', 'h3g4'],
  ['Na5', 'Su caballo le tapa la salida al alfil: a por él.', 'Their knight blocks the bishop’s way out: go for it.', 'a5c4'],
])
S('oo-nc3-bg5', 2, 'd3', '{d3}, {Nc3} y {Bg5}', '{d3}, {Nc3} and {Bg5}', 'M Nc3 d6', [
  ['Bg5', 'Quiere cambiar tu caballo.', 'They want to trade your knight.', 'g5f6'],
  ['Na5', 'Con tu alfil en {e7} no hay clavada. Tú, a por el alfil de {c4}.', 'With your bishop on {e7} there is no pin. You go for the {c4} bishop.', 'a5c4'],
])
S('oo-bg5', 2, 'd3', '{d3}, enroca y {Bg5}', '{d3}, castles and {Bg5}', 'M', [
  ['Bg5', 'Parece una clavada, pero tu alfil está detrás.', 'It looks like a pin, but your bishop is right behind.', 'g5f6'],
  ['d6', 'Ni caso: sigues con lo tuyo.', 'Never mind it: you carry on.', 'd6e5'],
])
S('oo-h3', 2, 'd3', '{d3}, enroca y {h3}', '{d3}, castles and {h3}', 'M', [
  ['h3', 'Un turno para cuidar {g4}.', 'A move spent guarding {g4}.', 'h3g4'],
  ['d6', 'Sigues igual.', 'You carry on the same way.', 'd6e5'],
])
S('oo-ng5', 2, 'd3', '{d3}, enroca y salta a {g5}', '{d3}, castles and jumps to {g5}', 'M', [
  ['Ng5', 'Dos piezas contra {f7}.', 'Two pieces against {f7}.', 'g5f7'],
  ['d5', 'Tapas al alfil golpeando el centro. {f7} ya lo defiende tu torre.', 'You shut the bishop out and strike in the centre. Your rook already defends {f7}.', 'd5c4'],
  ['exd5', 'Toma.', 'They take.'],
  ['Nxd5', 'Aquí sí retomas: tu alfil de {e7} mira a su caballo.', 'Here you can take back: your {e7} bishop eyes their knight.', 'e7g5'],
])
S('d-ng5', 1, 'd3', '{d3} y salta a {g5} para comer en {f7}: error', '{d3}, jumps to {g5} and takes on {f7}: a mistake', 'D', [
  ['Ng5', 'Caballo y alfil contra {f7}.', 'Knight and bishop against {f7}.', 'g5f7'],
  ['O-O', 'Enrocas: rey fuera y torre defendiendo.', 'You castle: the king leaves and the rook defends.', 'f8f7'],
  ['Nxf7', 'Come igual.', 'They take anyway.'],
  ['Rxf7', 'Tomas.', 'You take.'],
  'Bxf7+',
  ['Kxf7', 'Dos piezas por una torre y un peón. Y él no tiene nada más fuera.', 'Two pieces for a rook and a pawn. And they have nothing else out.'],
], { mistake: 2 })
S('d-nc3', 1, 'd3', '{d3} y {Nc3} sin enrocar', '{d3} and {Nc3} without castling', 'D', [
  ['Nc3', 'Saca otra pieza.', 'They bring another piece.', 'c3d5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['d6', 'Y ya puedes ir a por el alfil con {Na5}.', 'And now you can go for the bishop with {Na5}.', 'd6e5'],
])
S('d-nc3-ng5', 2, 'd3', '{d3}, {Nc3} y salta a {g5}', '{d3}, {Nc3} and a jump to {g5}', 'D Nc3 O-O', [
  ['Ng5', 'Otra vez {f7}.', '{f7} again.', 'g5f7'],
  ['Na5', 'Le quitas el alfil y se acabó el ataque.', 'You take the bishop away and the attack is over.', 'a5c4'],
])
S('d-nc3-bg5', 2, 'd3', '{d3}, {Nc3} y {Bg5} sin enrocar', '{d3}, {Nc3} and {Bg5} without castling', 'D Nc3 O-O', [
  ['Bg5', 'Mira a tu caballo.', 'It eyes your knight.', 'g5f6'],
  ['d6', 'Sigues con tu plan.', 'You go on with your plan.', 'd6e5'],
])
S('d-c3', 1, 'd3', '{d3} y {c3} sin enrocar', '{d3} and {c3} without castling', 'D', [
  ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['d6', 'Siempre las mismas tres: {Be7}, enroque y {d6}.', 'Always the same three: {Be7}, castling and {d6}.', 'd6e5'],
])
S('d-bg5', 2, 'd3', '{d3} y {Bg5}', '{d3} and {Bg5}', 'D', [
  ['Bg5', 'Aquí no clava nada: tu alfil está en {e7}.', 'It pins nothing here: your bishop is on {e7}.', 'g5f6'],
  ['O-O', 'Enrocas tan tranquilo.', 'You castle without a worry.'],
])
S('d-h3', 2, 'd3', '{d3} y {h3}', '{d3} and {h3}', 'D', [
  ['h3', 'Pierde un turno.', 'It costs them a move.', 'h3g4'],
  ['O-O', 'Tú lo aprovechas.', 'You use it.'],
])
S('d-be3', 3, 'd3', '{d3} y {Be3}', '{d3} and {Be3}', 'D', [
  ['Be3', 'Saca el otro alfil.', 'They bring the other bishop.'],
  ['O-O', 'Rey a salvo, como siempre.', 'King safe, as always.'],
])
S('d-a3', 3, 'd3', '{d3} y {a3}', '{d3} and {a3}', 'D', [
  ['a3', 'Le hace una casa al alfil en {a2}.', 'It makes a home for the bishop on {a2}.'],
  ['O-O', 'Un turno de regalo para ti.', 'A free move for you.'],
])

// ── 4.Ng5 ──
S('ng5', 1, 'ng5', 'El ataque a {f7}: {Ng5}', 'The attack on {f7}: {Ng5}', 'T', [
  ['Ng5', 'Dos piezas contra {f7}, y no llegas a enrocar.', 'Two pieces against {f7}, and you cannot castle in time.', 'g5f7'],
  ['d5', 'La única buena: cortas el camino del alfil.', 'The only good move: you cut the bishop off.', 'd5c4'],
  ['exd5', 'Toma y ataca tu caballo.', 'They take and hit your knight.', 'd5c6'],
  ['Na5', 'No comas en {d5}: ataca el alfil.', 'Do not take on {d5}: hit the bishop.', 'a5c4'],
  ['Bb5+', 'Jaque para salvarlo.', 'A check to save it.', 'b5e8'],
  ['c6', 'Tapas atacando. Das un peón y ganas turnos.', 'You block with a threat. You give a pawn and gain moves.', 'c6b5'],
  ['dxc6', 'Toma.', 'They take.'],
  ['bxc6', 'Retomas. El alfil sigue atacado.', 'You take back. The bishop is still hit.', 'c6b5'],
  ['Be2', 'Se retira.', 'It retreats.'],
  ['h6', 'Echas al caballo.', 'You kick the knight.', 'h6g5'],
  ['Nf3', 'Se vuelve.', 'It goes back.'],
  ['e4', 'Y otra vez. Todo a cambio de un peón.', 'And again. All for one pawn.', 'e4f3'],
  ['Ne5', 'Busca un sitio en el centro.', 'It looks for a spot in the centre.', 'e5c6'],
  ['Bd6', 'Lo atacas sacando pieza.', 'You hit it with a new piece.', 'd6e5'],
  ['d4', 'Lo sostiene.', 'They support it.', 'd4e5'],
  ['exd3', 'Comes al paso.', 'You take en passant.'],
  'Nxd3',
  ['Qc7', 'Dama y alfil miran a {h2}. Tienes más piezas en juego por el peón.', 'Queen and bishop eye {h2}. For the pawn you have more pieces in play.', 'd6h2'],
])
S('ng5-ba4', 1, 'ng5', '{Ng5} y el alfil a {a4}', '{Ng5} and the bishop to {a4}', 'B', [
  ['Ba4', 'Sigue mirando a {c6}, pero le falta sitio.', 'It still eyes {c6} but has little room.', 'a4c6'],
  ['h6', 'Echas al caballo.', 'You kick the knight.', 'h6g5'],
  'Nf3',
  ['e4', 'Otra vez: no le queda ni una casilla buena.', 'Again: it has no good square left.', 'e4f3'],
])
S('ng5-bd3', 1, 'ng5', '{Ng5} y el alfil a {d3}', '{Ng5} and the bishop to {d3}', 'B', [
  ['Bd3', 'Cuida {e4}, pero tapa su propio peón d.', 'It guards {e4} but blocks its own d-pawn.', 'd3e4'],
  ['Nd5', 'Al centro: tu dama ataca {g5} y vas a {f4}.', 'To the centre: your queen hits {g5}, and you are heading for {f4}.', 'd5f4'],
])
S('ng5-qf3', 2, 'ng5', '{Ng5} y la dama a {f3}', '{Ng5} and the queen to {f3}', 'B', [
  ['Qf3', 'Clava tu peón de {c6}: detrás está la torre.', 'It pins your {c6} pawn: the rook is behind it.', 'f3c6'],
  ['Be7', 'Sacas pieza y vas a enrocar. Aquí sí tienes tiempo.', 'You develop and get ready to castle. Here you do have time.'],
])
S('ng5-b-nxf7', 3, 'ng5', '{Ng5} y come tarde en {f7}: error', '{Ng5} and a late grab on {f7}: a mistake', 'B', [
  ['Nxf7', 'Deja colgando el alfil y da el caballo.', 'They leave the bishop hanging and give the knight.', 'f7d8'],
  ['Kxf7', 'Tómalo: el alfil de {b5} también está atacado.', 'Take it: the {b5} bishop is under attack too.'],
], bad)
S('ng5-be2-nd4', 3, 'ng5', '{Ng5}, {Be2} y el caballo a {d4}: error', '{Ng5}, {Be2} and the knight to {d4}: a mistake', 'B Be2 h6 Nf3 e4', [
  ['Nd4', 'Parece un buen sitio.', 'It looks like a good square.', 'd4c6'],
  ['Qxd4', 'Pero nadie lo defiende.', 'But nobody defends it.'],
], bad)
S('ng5-be2-ng1', 3, 'ng5', '{Ng5}, {Be2} y el caballo a casa', '{Ng5}, {Be2} and the knight goes home', 'B Be2 h6 Nf3 e4', [
  ['Ng1', 'Todas sus piezas, otra vez en casa.', 'All of their pieces are home again.'],
  ['Bc5', 'Las tuyas no: apuntas a {f2}.', 'Yours are not: you aim at {f2}.', 'c5f2'],
])
S('ng5-d3', 2, 'ng5', '{Ng5} y sostiene el alfil con {d3}', '{Ng5} and {d3} holds the bishop', 'G', [
  ['d3', 'Defiende el alfil.', 'They defend the bishop.', 'd3c4'],
  ['h6', 'Echas al caballo.', 'You kick the knight.', 'h6g5'],
  ['Nf3', 'Se vuelve.', 'It goes back.'],
  ['e4', 'Y otra vez.', 'And again.', 'e4f3'],
  ['Qe2', 'Clava tu peón al rey.', 'They pin your pawn to the king.', 'e2e4'],
  ['Nxc4', 'Primero te llevas el alfil.', 'First you take the bishop.', 'c4e5'],
])
S('ng5-qe2', 2, 'ng5', '{Ng5} y defiende con la dama', '{Ng5} and the queen defends', 'G', [
  ['Qe2', 'Defiende el alfil con la dama.', 'The queen defends the bishop.', 'e2c4'],
  ['Nxc4', 'Lo cambias.', 'You trade it.'],
  'Qxc4',
  ['Qxd5', 'Recuperas el peón y ofreces damas. Los dos alfiles son tuyos.', 'You win the pawn back and offer queens. Both bishops are yours.', 'd5c4'],
])
S('ng5-bb3', 2, 'ng5', '{Ng5} y el alfil a {b3}: error', '{Ng5} and the bishop to {b3}: a mistake', 'G', [
  ['Bb3', 'Se deja cambiar.', 'They let you trade it.'],
  ['Nxb3', 'Su mejor pieza fuera.', 'Their best piece is gone.'],
  'axb3',
  ['h6', 'Ahora echas al caballo. {d5} caerá después.', 'Now you kick the knight. {d5} will fall later.', 'h6g5'],
], bad)
S('ng5-nc3', 3, 'ng5', '{Ng5} y deja el alfil: error', '{Ng5} and leaves the bishop: a mistake', 'G', [
  ['Nc3', 'Defiende {d5}, pero olvida el alfil.', 'It defends {d5} but forgets the bishop.', 'c3d5'],
  ['Nxc4', 'Alfil gratis.', 'A free bishop.', 'c4e5'],
], bad)
S('ng5-nxf7', 2, 'ng5', '{Ng5} y come en {f7} antes de tiempo: error', '{Ng5} and takes on {f7} too early: a mistake', 'T Ng5 d5', [
  ['Nxf7', 'No espera: come ya.', 'No patience: they take at once.', 'f7d8'],
  ['Kxf7', 'Tómalo. Su alfil está atacado, así que no hay ataque.', 'Take it. Their bishop is hit, so there is no attack.'],
], bad)
S('ng5-bxd5', 1, 'ng5', '{Ng5} y toma con el alfil: error', '{Ng5} and takes with the bishop: a mistake', 'T Ng5 d5', [
  ['Bxd5', 'Toma con la pieza equivocada.', 'They take with the wrong piece.', 'd5f7'],
  ['Nxd5', 'Tomas: ahora tu dama ve el caballo de {g5}.', 'You take: now your queen sees the {g5} knight.', 'd8g5'],
], bad)
S('ng5-bb5', 3, 'ng5', '{Ng5} y clava con {Bb5}: error', '{Ng5} and pins with {Bb5}: a mistake', 'T Ng5 d5', [
  ['Bb5', 'Aparta el alfil: adiós al ataque a {f7}.', 'The bishop leaves: the attack on {f7} is over.', 'b5c6'],
  ['dxe4', 'Peón, y su caballo se queda sin apoyo.', 'A pawn, and their knight has lost its support.'],
], bad)
S('ng5-bb3-pronto', 3, 'ng5', '{Ng5} y retira el alfil enseguida: error', '{Ng5} and the bishop retreats at once: a mistake', 'T Ng5 d5', [
  ['Bb3', 'Se guarda el alfil.', 'They tuck the bishop away.', 'b3d5'],
  ['Nxe4', 'Te comes el centro. {f7} aguanta: su caballo también cuelga.', 'You take the centre. {f7} holds: their knight is hanging too.', 'e4g5'],
], bad)

// ── 4.Nc3 ──
S('fork', 1, 'nc3', '{Nc3}: la horquilla', '{Nc3}: the fork', 'T', [
  ['Nc3', 'Defiende {e4} con el caballo. Parece bastante… pero no.', 'The knight defends {e4}. It looks like enough, but it is not.', 'c3e4'],
  ['Nxe4', '¡Cómelo igual! Si retoma, viene la horquilla.', 'Take it anyway! If they take back, the fork comes.', 'e4c3'],
  ['Nxe4', 'Retoma.', 'They take back.'],
  ['d5', 'La horquilla: alfil y caballo.', 'The fork: bishop and knight.', 'd5e4'],
  ['Bxd5', 'Da el alfil por el peón.', 'They give the bishop for the pawn.'],
  ['Qxd5', 'Retomas y atacas el caballo.', 'You take back and hit the knight.', 'd5e4'],
  ['Nc3', 'Ataca tu dama.', 'It hits your queen.', 'c3d5'],
  ['Qa5', 'Un buen sitio: lejos y con vista a {e5}.', 'A good square: out of reach, with an eye on {e5}.', 'a5e5'],
])
S('nc3-d3', 2, 'nc3', '{Nc3}, la horquilla y {d3}', '{Nc3}, the fork and {d3}', 'H Nxe4 d5 Bxd5 Qxd5', [
  ['d3', 'Defiende el caballo.', 'They defend the knight.', 'd3e4'],
  ['Bg4', 'Clavas el otro. Tienes los dos alfiles.', 'You pin the other one. You have both bishops.', 'g4f3'],
])
S('nc3-qe2', 3, 'nc3', '{Nc3}, la horquilla y {Qe2}: error', '{Nc3}, the fork and {Qe2}: a mistake', 'H Nxe4 d5 Bxd5 Qxd5', [
  ['Qe2', 'Defiende el caballo con la dama.', 'The queen defends the knight.', 'e2e4'],
  ['Bg4', 'Clavas y vas a enrocar largo.', 'You pin, and you will castle long.', 'g4f3'],
], bad)
S('nc3-bd3', 1, 'nc3', '{Nc3} y defiende con {Bd3}', '{Nc3} and {Bd3} defends', 'H Nxe4 d5', [
  ['Bd3', 'Lo mejor: salva el alfil y defiende el caballo.', 'Their best: it saves the bishop and defends the knight.', 'd3e4'],
  ['dxe4', 'Recuperas la pieza.', 'You win the piece back.'],
  'Bxe4',
  ['Bd6', 'Defiendes {e5} y vas a enrocar.', 'You defend {e5} and will castle.', 'd6e5'],
  'O-O',
  ['O-O', 'Rey a salvo. Todo igualado y tus piezas salen solas.', 'King safe. All level, and your pieces come out easily.'],
])
S('nc3-bb5', 2, 'nc3', '{Nc3} y clava con {Bb5}', '{Nc3} and the {Bb5} pin', 'H Nxe4 d5', [
  ['Bb5', 'Salva el alfil y deja el caballo.', 'They save the bishop and leave the knight.', 'b5c6'],
  ['dxe4', 'Te lo comes.', 'You take it.'],
  ['Nxe5', 'Ataca {c6} dos veces.', 'They hit {c6} twice.', 'e5c6'],
  ['Qg5', 'Atacas {e5} y {g2} a la vez.', 'You hit {e5} and {g2} at once.', 'g5g2'],
])
S('nc3-bxf7', 1, 'nc3', '{Nc3} y come antes en {f7}', '{Nc3} and takes on {f7} first', 'H', [
  ['Bxf7+', 'Saca a tu rey antes de recuperar.', 'They drag your king out before taking back.', 'f7e8'],
  ['Kxf7', 'Lo tomas.', 'You take it.'],
  ['Nxe4', 'Recupera la pieza.', 'They win the piece back.'],
  ['d5', 'El centro es tuyo. Tu rey estará bien en {g8}.', 'The centre is yours. Your king will be fine on {g8}.', 'd5e4'],
  ['Neg5+', 'Jaque.', 'Check.', 'g5f7'],
  ['Kg8', 'A casa. Tienes los dos alfiles y el centro.', 'Home. You have both bishops and the centre.'],
])
S('nc3-bxf7-ng3', 2, 'nc3', '{Nc3}, come en {f7} y se retira a {g3}', '{Nc3}, takes on {f7} and goes back to {g3}', 'H Bxf7+ Kxf7 Nxe4 d5', [
  ['Ng3', 'Se retira.', 'It retreats.'],
  ['e4', 'Avanzas y echas al otro caballo.', 'You push and kick the other knight.', 'e4f3'],
])
S('nc3-bxf7-nfg5', 3, 'nc3', '{Nc3}, come en {f7} y jaque con el otro caballo', '{Nc3}, takes on {f7} and checks with the other knight', 'H Bxf7+ Kxf7 Nxe4 d5', [
  ['Nfg5+', 'Jaque con el caballo de {f3}.', 'Check with the {f3} knight.', 'g5f7'],
  ['Ke8', 'Te apartas. Sus dos caballos quedan en el aire.', 'You step aside. Both knights are left loose.'],
])
S('nc3-oo', 2, 'nc3', '{Nc3} y enroca sin recuperar', '{Nc3} and castles without taking back', 'H', [
  ['O-O', 'No recupera el peón.', 'They do not win the pawn back.'],
  ['Nxc3', 'Cambias.', 'You trade.'],
  'dxc3',
  ['Qe7', 'Defiendes {e5} y {f7}. Después, {d6}.', 'You defend {e5} and {f7}. Next, {d6}.', 'e7e5'],
])
S('nc3-dd3', 3, 'nc3', '{Nc3} y echa al caballo con {d3}: error', '{Nc3} and kicks the knight with {d3}: a mistake', 'H', [
  ['d3', 'Ataca el caballo, pero no recupera el peón.', 'They hit the knight but do not win the pawn back.', 'd3e4'],
  ['Nxc3', 'Cambias y le doblas los peones. Peón de más.', 'You trade and double their pawns. A pawn up.'],
], bad)

// ── 4.O-O ──
S('enroque', 1, 'oo', 'Enroca y ataca con la torre', 'Castles and attacks with the rook', 'T', [
  ['O-O', 'Deja {e4} sin defensa.', 'They leave {e4} undefended.'],
  ['Nxe4', 'Tómalo.', 'Take it.'],
  ['Re1', 'La torre lo ataca.', 'The rook attacks it.', 'e1e4'],
  ['d5', 'Lo defiendes atacando su alfil.', 'You defend it and hit the bishop.', 'd5c4'],
  ['Bb5', 'Clava tu otro caballo.', 'They pin your other knight.', 'b5c6'],
  ['Bc5', 'Pieza fuera y mirada a {f2}. Conservas el peón.', 'A new piece, eyeing {f2}. You keep the pawn.', 'c5f2'],
])
S('oo-bb3', 2, 'oo', 'Enroca y retira el alfil a {b3}: error', 'Castles and the bishop goes to {b3}: a mistake', 'R Re1 d5', [
  ['Bb3', 'Se guarda el alfil.', 'They tuck the bishop away.', 'b3d5'],
  ['Bc5', 'Caballo y alfil van a {f2}.', 'Knight and bishop aim at {f2}.', 'c5f2'],
], bad)
S('oo-bxd5', 3, 'oo', 'Enroca y da el alfil en {d5}: error', 'Castles and gives the bishop on {d5}: a mistake', 'R Re1 d5', [
  ['Bxd5', 'Con {d4} en el tablero sería buena. Aquí no.', 'With pawns traded on {d4} it would be good. Not here.', 'd5e4'],
  ['Qxd5', 'Pieza de más: tu caballo sigue defendido.', 'A piece up: your knight is still defended.', 'd5e4'],
], bad)
S('oo-d3', 1, 'oo', 'Enroca y echa al caballo con {d3}', 'Castles and kicks the knight with {d3}', 'R', [
  ['d3', 'Ataca el caballo.', 'They hit the knight.', 'd3e4'],
  ['Nf6', 'Vuelves, con un peón más.', 'You go back, a pawn up.'],
  ['Ng5', 'Busca {f7}.', 'They go for {f7}.', 'g5f7'],
  ['d5', 'La de siempre: cortas el camino del alfil.', 'The usual one: you cut the bishop off.', 'd5c4'],
])
S('oo-d3-re1', 2, 'oo', 'Enroca, {d3} y la torre a {e1}', 'Castles, {d3} and the rook to {e1}', 'R d3 Nf6', [
  ['Re1', 'Quiere recuperar {e5}.', 'They want {e5} back.', 'e1e5'],
  ['Be7', 'Devuelves el peón si hace falta: primero, tu rey.', 'You can give the pawn back: your king comes first.'],
])
S('oo-d4', 2, 'oo', 'Enroca y abre con {d4}', 'Castles and opens with {d4}', 'R', [
  ['d4', 'Abre el centro.', 'They open the centre.', 'd4e5'],
  ['d5', 'Sostienes el caballo y atacas el alfil.', 'You support the knight and hit the bishop.', 'd5c4'],
])
S('en-nc3', 3, 'oo', 'Enroca y ofrece caballos con {Nc3}', 'Castles and offers knights with {Nc3}', 'R', [
  ['Nc3', 'Ofrece cambiar caballos.', 'They offer to trade knights.', 'c3e4'],
  ['Nxc3', 'Aceptas: vas con un peón más.', 'You accept: you are a pawn up.'],
  'dxc3',
  ['Qe7', 'Tu dama cuida {e5} y {f7}.', 'Your queen guards {e5} and {f7}.', 'e7e5'],
])
S('oo-bd5', 3, 'oo', 'Enroca y pone el alfil en {d5}', 'Castles and puts the bishop on {d5}', 'R', [
  ['Bd5', 'Ataca {e4}.', 'They hit {e4}.', 'd5e4'],
  ['Nf6', 'Vuelves atacando el alfil.', 'You go back and hit the bishop.', 'f6d5'],
])
S('oo-qe2', 3, 'oo', 'Enroca y ataca con la dama', 'Castles and attacks with the queen', 'R', [
  ['Qe2', 'La dama ataca el caballo.', 'The queen hits the knight.', 'e2e4'],
  ['d5', 'Lo sostienes atacando el alfil.', 'You support it and hit the bishop.', 'd5c4'],
])
S('oo-bxf7', 3, 'oo', 'Enroca y da el alfil en {f7}: error', 'Castles and gives the bishop on {f7}: a mistake', 'R', [
  ['Bxf7+', 'Da el alfil por un peón.', 'They give the bishop for a pawn.', 'f7e8'],
  ['Kxf7', 'Tómalo: pieza de más.', 'Take it: a piece up.'],
], bad)

// ── 4.d4 ──
S('d4-e5', 1, 'd4', '{d4} y avanza {e5}', '{d4} and the {e5} push', 'T', [
  ['d4', 'Abre el centro.', 'They open the centre.', 'd4e5'],
  ['exd4', 'Tomas.', 'You take.'],
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['d5', 'No huyas: ataca tú. El alfil también cuelga.', 'Do not run: hit back. Their bishop hangs too.', 'd5c4'],
  ['Bb5', 'Salva el alfil y clava tu caballo.', 'It saves the bishop and pins your knight.', 'b5c6'],
  ['Ne4', 'Y tú salvas el tuyo, en el centro.', 'And you save yours, in the centre.', 'e4f2'],
  ['Nxd4', 'Recupera el peón.', 'They win the pawn back.', 'd4c6'],
  ['Bd7', 'Quitas la clavada. Estás cómodo.', 'You break the pin. You are comfortable.', 'd7c6'],
])
S('d4-exf6', 2, 'd4', '{d4}, {e5} y come el caballo', '{d4}, {e5} and takes the knight', 'F e5 d5', [
  ['exf6', 'Se lleva tu caballo.', 'They take your knight.', 'f6g7'],
  ['dxc4', 'Y tú su alfil. Los peones de {c4} y {d4} le estorban.', 'And you take the bishop. The {c4} and {d4} pawns are in their way.'],
])
S('d4-oo', 1, 'd4', '{d4} y enroca', '{d4} and castles', 'F', [
  ['O-O', 'Deja {e4} para ganar tiempo.', 'They leave {e4} to gain time.'],
  ['Nxe4', 'Lo tomas.', 'You take it.'],
  'Re1',
  ['d5', 'Lo defiendes atacando el alfil.', 'You defend it and hit the bishop.', 'd5c4'],
  ['Bxd5', 'Ahora sí: el caballo queda clavado.', 'Now it works: the knight is left pinned.', 'e1e4'],
  ['Qxd5', 'Retomas.', 'You take back.'],
  ['Nc3', '¡Ojo! Tu peón de {d4} está clavado: si come, cae tu dama.', 'Careful! Your {d4} pawn is pinned: if it takes, your queen falls.', 'c3d5'],
  ['Qa5', 'Apartas la dama. Él recupera la pieza y quedáis iguales.', 'You move the queen away. They win the piece back and it is level.'],
  ['Nxe4', 'La recupera.', 'They win it back.'],
  ['Be6', 'Tapas la columna. Y a enrocar largo.', 'You block the file. Castling long comes next.'],
])
S('d4-nxd4', 1, 'd4', '{d4} y retoma con el caballo', '{d4} and the knight takes back', 'F', [
  ['Nxd4', 'Recupera el peón, pero {e4} está solo.', 'They win the pawn back, but {e4} is alone.', 'd4c6'],
  ['Nxe4', 'Peón de más.', 'A pawn up.', 'e4f2'],
  ['Nxc6', 'Cambia caballos.', 'They trade knights.'],
  ['bxc6', 'Retomas y preparas {d5}.', 'You take back and prepare {d5}.', 'c6d5'],
])
S('d4-nxd4-bxf7', 2, 'd4', '{d4}, retoma y da el alfil en {f7}', '{d4}, takes back and gives the bishop on {f7}', 'F Nxd4 Nxe4', [
  ['Bxf7+', 'Un truco para recuperar la pieza.', 'A trick to win the piece back.', 'f7e8'],
  ['Kxf7', 'Tomas.', 'You take.'],
  ['Qh5+', 'Jaque.', 'Check.', 'h5f7'],
  ['g6', 'Tapas atacando la dama.', 'You block and hit the queen.', 'g6h5'],
  ['Qd5+', 'Jaque, y el caballo de {e4} cae.', 'Check, and the {e4} knight falls.', 'd5e4'],
  ['Kg7', 'Tranquilo: tu rey está bien y tienes los dos alfiles.', 'No panic: your king is fine and you have both bishops.'],
])
S('d4-ng5', 2, 'd4', '{d4} y salta a {g5}', '{d4} and a jump to {g5}', 'F', [
  ['Ng5', 'Otra vez {f7}.', '{f7} again.', 'g5f7'],
  ['d5', 'La misma respuesta: cortas al alfil.', 'The same answer: you cut the bishop off.', 'd5c4'],
  'exd5',
  ['Qe7+', 'Aquí hay un jaque: su rey no podrá enrocar tranquilo.', 'Here you have a check: they will not castle easily.', 'e7e1'],
])
S('d4-c3', 3, 'd4', '{d4} y ofrece otro peón con {c3}', '{d4} and offers another pawn with {c3}', 'F', [
  ['c3', 'Ofrece otro peón y olvida {e4}.', 'They offer another pawn and forget {e4}.', 'c3d4'],
  ['Nxe4', 'El de {e4} es mejor.', 'The one on {e4} is better.', 'e4f2'],
])
S('d4-bg5', 3, 'd4', '{d4} y clava con {Bg5}: error', '{d4} and pins with {Bg5}: a mistake', 'F', [
  ['Bg5', 'Clava el caballo y deja el peón.', 'They pin the knight and leave the pawn.', 'g5f6'],
  ['Be7', 'Quitas la clavada, con un peón de más.', 'You break the pin, a pawn up.', 'e7f6'],
], bad)

// ── Otras ──
S('c3', 1, 'otras', 'Deja {e4} con {c3}: error', 'Leaves {e4} with {c3}: a mistake', 'T', [
  ['c3', 'Prepara {d4} y se olvida de {e4}.', 'They prepare {d4} and forget {e4}.', 'c3d4'],
  ['Nxe4', 'Peón gratis.', 'A free pawn.'],
  ['d4', 'Abre el centro.', 'They open the centre.', 'd4e5'],
  ['d5', 'Lo sostienes atacando el alfil.', 'You support it and hit the bishop.', 'd5c4'],
], bad)
S('c3-d3', 2, 'otras', 'Deja {e4} con {c3} y echa al caballo', 'Leaves {e4} with {c3}, then kicks the knight', 'T c3 Nxe4', [
  ['d3', 'Echa al caballo.', 'They kick the knight.', 'd3e4'],
  ['Nf6', 'Vuelves con tu peón.', 'You go back with your pawn.'],
])
S('c3-oo', 2, 'otras', 'Deja {e4} con {c3} y enroca', 'Leaves {e4} with {c3}, then castles', 'T c3 Nxe4', [
  ['O-O', 'Rey a salvo, peón de menos.', 'King safe, a pawn down.'],
  ['d5', 'Sostienes el caballo y atacas el alfil.', 'You support the knight and hit the bishop.', 'd5c4'],
])
S('c3-qe2', 3, 'otras', 'Deja {e4} con {c3} y ataca con la dama', 'Leaves {e4} with {c3}, then attacks with the queen', 'T c3 Nxe4', [
  ['Qe2', 'La dama ataca el caballo.', 'The queen hits the knight.', 'e2e4'],
  ['d5', 'Siempre {d5}.', 'Always {d5}.', 'd5c4'],
])
S('bxf7', 1, 'otras', 'Come en {f7} de golpe: error', 'Takes on {f7} at once: a mistake', 'T', [
  ['Bxf7+', 'Da el alfil por un peón para sacar a tu rey.', 'They give the bishop for a pawn to drag your king out.', 'f7e8'],
  ['Kxf7', 'Tómalo. No hay ataque detrás.', 'Take it. There is no attack behind it.'],
  ['Ng5+', 'El jaque que venía buscando.', 'The check they were after.', 'g5f7'],
  ['Kg8', 'Y ya está: pieza de más. {h6} echará al caballo.', 'And that is it: a piece up. {h6} will kick the knight.'],
], bad)
S('qe2', 3, 'otras', 'Defiende {e4} con la dama', 'Defends {e4} with the queen', 'T', [
  ['Qe2', 'Defiende {e4}, pero la dama tapa la salida a su rey.', 'It defends {e4}, but the queen is in the king’s way.', 'e2e4'],
  ['Bc5', 'Tu alfil puede salir más lejos: {e5} no corre peligro.', 'Your bishop can go further: {e5} is in no danger.', 'c5f2'],
])
S('nxe5', 3, 'otras', 'Da el caballo en {e5}: error', 'Gives the knight on {e5}: a mistake', 'T', [
  ['Nxe5', 'Da un caballo por un peón.', 'They give a knight for a pawn.', 'e5f7'],
  ['Nxe5', 'Gracias. Y su alfil queda atacado.', 'Thank you. And their bishop is hit.', 'e5c4'],
  'd4',
  ['Nxc4', 'Pieza de más, y otra.', 'One piece up, and then another.'],
], bad)
S('h3', 3, 'otras', 'Pierde un turno con {h3}', 'Loses a move with {h3}', 'T', [
  ['h3', 'No defiende {e4}.', 'They do not defend {e4}.'],
  ['Nxe4', 'Pues te lo comes.', 'So you take it.'],
])
S('a3', 3, 'otras', 'Pierde un turno con {a3}: error', 'Loses a move with {a3}: a mistake', 'T', [
  ['a3', 'Tampoco defiende {e4}.', 'That does not defend {e4} either.'],
  ['Nxe4', 'Otro peón gratis.', 'Another free pawn.'],
], bad)

// ── Antes ──
beforeItalian(api, 'antes')

// ── ¿Y ahora qué? ──
P('ala', 1, 'Has echado al alfil a un rincón', 'You pushed the bishop into a corner', 'M Re1 d6 c3 Na5 Bb5 a6 Ba4 b5 Bc2 c5', [
  ['Nc6', 'El caballo vuelve al centro.', 'The knight goes back to the centre.'],
  ['Re8', 'La torre empuja a {e5}.', 'The rook backs up {e5}.'],
  ['Bf8', 'Haces sitio: ahora la torre ve toda la columna.', 'You make room: now the rook sees the whole file.'],
  ['g6', 'Y el alfil saldrá por {g7}.', 'And the bishop will come out on {g7}.'],
], 'Tienes más sitio en el lado de dama. El golpe que buscas es {d5}.', 'You have more space on the queenside. The strike you want is {d5}.')
P('peon-menos', 1, 'Has dado un peón contra {Ng5}', 'You gave a pawn against {Ng5}', 'B Be2 h6 Nf3 e4 Ne5 Bd6 d4 exd3 Nxd3 Qc7', [
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Re8', 'La columna abierta es tuya.', 'The open file is yours.'],
  ['c5', 'Ganas sitio y abres la diagonal.', 'You gain space and open the diagonal.'],
  ['Bb7', 'Los dos alfiles apuntan a su rey.', 'Both bishops aim at the king.'],
], 'Con un peón menos no cambies piezas: tu fuerza es que juegan todas.', 'When you are a pawn down, do not trade pieces: your strength is that they all play.')
P('horquilla', 2, 'Después de la horquilla', 'After the fork', 'H Nxe4 d5 Bxd5 Qxd5 Nc3 Qa5', [
  ['Bd6', 'Defiendes {e5}.', 'You defend {e5}.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Bg4', 'Clavas su caballo.', 'You pin the knight.'],
  ['f5', 'Más centro para tus alfiles.', 'More centre for your bishops.'],
], 'Tus dos alfiles valen más cuando se abre la partida: cambia peones, no alfiles.', 'Your two bishops love open games: trade pawns, not bishops.')
P('peon-e4', 2, 'Te has comido {e4}', 'You have won {e4}', 'R d3 Nf6', [
  ['Be7', 'Dejas listo el enroque.', 'You get ready to castle.'],
  ['O-O', 'Rey a salvo antes que nada.', 'King safe before anything else.'],
  ['d5', 'El centro es tuyo.', 'The centre is yours.'],
  ['Re8', 'Y la torre lo apoya.', 'And the rook supports it.'],
], 'Con un peón de más, cambia piezas: cada cambio te acerca a ganar.', 'When you are a pawn up, trade pieces: every trade brings you closer to winning.')

// ── Lo que no debes hacer ──
V('nxd5', 1, 'Retomar en {d5} con el caballo', 'Taking back on {d5} with the knight', 'T Ng5 d5 exd5', 'Nxd5', 'Nxf7 Kxf7 Qf3+', 'Tu rey sale al centro y el caballo de {d5} está clavado.', 'Your king is dragged out and the {d5} knight is pinned.', 'Na5', 'Primero, el alfil. Sin él no hay ataque.', 'The bishop first. Without it there is no attack.')
V('h6-tarde', 1, 'Echar al caballo con {h6} cuando ya está en {g5}', 'Kicking the knight with {h6} once it is on {g5}', 'T Ng5', 'h6', 'Nxf7', 'Dama y torre atacadas a la vez.', 'Your queen and rook are both hit.', 'd5', 'Solo {d5} corta el camino del alfil.', 'Only {d5} cuts the bishop off.')
V('nxe4-d4', 2, 'Comer en {e4} contra {d4}', 'Taking on {e4} against {d4}', 'T d4', 'Nxe4', 'dxe5', 'Tu caballo se queda solo, y {Qd5} atacaría {f7} y {e4}.', 'Your knight is alone, and {Qd5} would hit {f7} and {e4}.', 'exd4', 'Toma en {d4}: así su centro desaparece.', 'Take on {d4}: that way their centre is gone.')
V('clavado', 2, 'Comer el caballo con el peón clavado', 'Taking the knight with the pinned pawn', 'F O-O Nxe4 Re1 d5 Bxd5 Qxd5 Nc3', 'dxc3', 'Qxd5', 'Detrás del peón estaba su dama: se lleva la tuya.', 'Their queen was behind the pawn: it takes yours.', 'Qa5', 'La dama se aparta sin tapar a nadie: enrocarás largo.', 'The queen steps aside without blocking anyone: you will castle long.')
V('sin-horquilla', 2, 'Olvidar la horquilla', 'Forgetting the fork', 'H Nxe4', 'Be7', 'd3', 'Has dado un caballo por un peón y no lo recuperas.', 'You gave a knight for a pawn and never get it back.', 'd5', 'El peón ataca dos piezas: una cae seguro.', 'The pawn hits two pieces: one of them must fall.')

// ── Partidas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
const trap = { ask: true, bad: true }
J('xFX6XXBE', source('xFX6XXBE'),
  'e4 e5 Bc4 Nf6 d3 Nc6 Nf3 Be7 O-O O-O Bb3 d6 c3 Be6 Re1 Qd7 Nbd2 Rab8 Bc2 d5 h3 h6 exd5 Nxd5 Nxe5 Nxe5 Rxe5 Bd6 Re1 Bxh3 gxh3 Qxh3 Nf1 Rbe8 d4 f5 Bb3 c6 f4 Kh7 Bxd5 cxd5 Re3 Rxe3 Bxe3 g5 Kf2 gxf4 Qf3 fxe3+ Nxe3 Qh2+ Kf1 Rg8 Qxf5+ Rg6 Ke1 h5 Kd1 Kh6 Nc2 h4 Ne1 h3 Nf3 Qg2 Ne1 Qg4+ Qxg4 Rxg4 Nf3 Rg1+',
  'Magnus Carlsen', 'Bu Xiangzhi', ['Tiflis', 'Tbilisi'], 2017, '0-1', ['Copa del Mundo. Con las jugadas tranquilas de la guía, Bu gana al campeón del mundo y lo elimina.', 'World Cup. With the guide’s quiet moves, Bu beats the World Champion and knocks him out.'], [
    [10, 'La posición de la guía: {Be7} y enroque.', 'The guide’s position: {Be7} and castling.'],
    [20, 'Todo colocado. Ahora, el golpe {d5}.', 'Everything is in place. Now, the {d5} strike.', 'd5e4'],
    [28, 'Da un peón y gana tiempo: el alfil ataca la torre.', 'Black gives a pawn and gains time: the bishop hits the rook.', 'd6e5'],
    [29, 'La torre vuelve y el rey blanco se queda casi solo. ¿Cómo abres su enroque?', 'The rook goes back and the white king is almost alone. How do you break in?', { ask: true }],
    [30, '¡El alfil por dos peones! La dama llegará a {h3}.', 'The bishop for two pawns! The queen will land on {h3}.', 'h3g2'],
    [34, 'La última torre entra en juego. Ahora atacan todas.', 'The last rook joins in. Now everyone attacks.', 'e8e1'],
    [45, 'El alfil toma en {e3}. ¿Cómo abres otra línea?', 'The bishop takes on {e3}. How do you open another line?', { ask: true }],
    [46, 'Otro peón al ataque.', 'One more pawn joins the attack.', 'g5f4'],
    [54, 'Y la otra torre, a la columna abierta.', 'And the other rook takes the open file.', 'g8g1'],
    [72, '¡Ofrece la torre! Si el caballo la toma, {h2} y el peón corona.', 'Black offers the rook! If the knight takes, {h2} and the pawn queens.', 'g1d1'],
  ])
J('E1hSLllo', source('E1hSLllo'),
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bd6 d4 exd3 Nxd3 O-O O-O Qc7 h3 c5 b3 c4 bxc4 Nxc4 Nd2 Nxd2 Bxd2 Bf5 Bf3 Rac8 Re1 Rfd8 a4 Qxc2 Nb4 Qb2 Nc6 Rxc6 Bxc6 Bb4 Qf3 Bxd2 Rf1 Qe5 Ra3 Bc2 Bb5 Be4 Qe2 Bb4 Rd3 Bd6',
  'Zeng Chongsheng', 'Pentala Harikrishna', ['Liga china', 'Chinese League'], 2018, '0-1', ['El ataque {Ng5}, con la respuesta de la guía: un peón a cambio de que jueguen todas las piezas.', 'The {Ng5} attack, met just like the guide: one pawn in return for having every piece in play.'], [
    [12, 'El peón que se da para ganar turnos.', 'The pawn you give to gain moves.', 'c6b5'],
    [18, 'El caballo, otra vez a la carrera.', 'The knight is on the run again.', 'e4f3'],
    [26, 'Dama y alfil miran a {h2}.', 'Queen and bishop eye {h2}.', 'd6h2'],
    [30, 'Los peones también empujan.', 'The pawns push too.', 'c4d3'],
    [36, 'Todas las piezas negras juegan. Las blancas se estorban.', 'Every black piece is in play. White’s get in each other’s way.', 'f5d3'],
    [42, 'El peón vuelve a casa.', 'The pawn is won back.', 'c2d2'],
    [43, 'El caballo ataca tu dama, y es un error. ¿Adónde vas?', 'The knight hits your queen, and it is a mistake. Where do you go?', trap],
    [44, 'Aquí ataca torre, caballo y alfil a la vez.', 'Here it hits rook, knight and bishop all at once.', 'b2b4'],
    [45, 'El caballo salta a {c6} y ataca tu torre. ¿Qué haces?', 'The knight jumps to {c6} and hits your rook. What do you do?', trap],
    [46, 'Da la torre por el caballo: lo importante es lo que viene.', 'The rook goes for the knight: what matters is what comes next.'],
    [48, 'Dama, torre y alfil contra {d2}. Cae seguro.', 'Queen, rook and bishop against {d2}. It must fall.', 'b4d2'],
    [60, 'Amenaza mate en {h2}. Las blancas se rinden.', 'It threatens mate on {h2}. White resigns.', 'e5h2'],
  ])
J('H1ndQQY1', source('H1ndQQY1'),
  'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3 Na5 Bb5 a6 Ba4 b5 Bc2 c5 Nbd2 Re8 Nf1 h6 h3 Bf8 Ng3 Qc7 d4 Nc4 d5 g6 b3 Nb6 Be3 Bg7 Nh2 h5 Qd2 a5 Bh6 Bh8 Nf3 c4 b4 axb4 cxb4 Ra3 Ne2 Bxh3 gxh3 Rxf3 Kg2 Ra3 Nc3 Qd7 Kh2 Rea8 Rg1 Na4 Bxa4 R8xa4 Qb2 Nxe4',
  'Xie Jun', 'Vassily Ivanchuk', ['Montecarlo', 'Monte Carlo'], 1996, '0-1', ['La línea principal, tal cual: el alfil al rincón, y el ataque llega por el lado de dama.', 'The main line, move by move: the bishop goes to the corner, and the attack comes on the queenside.'], [
    [20, 'La línea principal de la guía, entera.', 'The guide’s main line, in full.', 'c5d4'],
    [30, 'El caballo aprovecha el sitio que ganaron los peones.', 'The knight uses the space the pawns gained.', 'c4b2'],
    [40, 'Más peones adelante en ese lado.', 'More pawns forward on that side.', 'a5b4'],
    [48, 'La torre se cuela por la columna abierta.', 'The rook slips in through the open file.', 'a3f3'],
    [49, 'El caballo se aparta y es un error. A {f3} solo lo defiende un peón.', 'The knight steps away, and it is a mistake. Only a pawn defends {f3}.', trap],
    [50, 'El alfil se lleva un peón. Si lo toman, la torre come en {f3}.', 'The bishop takes a pawn. If White takes it, the rook captures on {f3}.', 'h3g2'],
    [52, 'Peón de más y el rey blanco al aire.', 'A pawn up, with the white king in the open.', 'f3h3'],
    [59, 'La torre se va y es un error. Al caballo de {c3} solo lo defiende la dama.', 'The rook leaves, and it is a mistake. Only the queen defends the {c3} knight.', trap],
    [60, 'Torre y caballo contra {c3}.', 'Rook and knight against {c3}.', 'a4c3'],
    [64, 'Otro peón, y la dama mira a {h3}. Las blancas se rinden.', 'Another pawn, and the queen eyes {h3}. White resigns.', 'd7h3'],
  ])

save(
  {
    id: 'doscaballos', eco: 'C55', color: 'black', start: 'T', name: ['Dos Caballos', 'Two Knights Defense'],
    lead: ['Contra la Italiana: sacas el otro caballo y atacas {e4}. El que tiene que decidir es él.', 'Against the Italian: you bring out the other knight and hit {e4}. They are the one who must decide.'],
    honest: ['Quedas igualado con jugadas fáciles. Eso sí: contra {Ng5} hay que saberse la respuesta, y das un peón.', 'You get an equal game with easy moves. One thing, though: against {Ng5} you must know the answer, and you give a pawn.'],
  },
  [['d3', 'La tranquila: {d3}', 'The quiet one: {d3}'], ['ng5', 'El ataque: {Ng5}', 'The attack: {Ng5}'], ['nc3', 'Defiende con {Nc3}', 'Defends with {Nc3}'], ['oo', 'Enroca y deja {e4}', 'Castles and leaves {e4}'], ['d4', 'Abre con {d4}', 'Opens with {d4}'], ['otras', 'Otras jugadas', 'Other moves'], ['antes', 'No juega la Italiana', 'Does not play the Italian']],
)
