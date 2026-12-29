// Española: Berlinesa (1.e4 e5 2.Cf3 Cc6 3.Ab5 Cf6), con negras. node scripts/guides/berlinesa.mjs
import { maker } from './maker.mjs'
import { beforeSpanish } from './antes.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['GK', 'G Qxd8+ Kxd8'],
  ['G', 'F Bxc6 dxc6 dxe5 Nf5'],
  ['F', 'X d4 Nd6'],
  ['RO', 'RE Bf1 Nxe5 Rxe5 O-O'],
  ['RE', 'R Nxe5 Be7'],
  ['R', 'X Re1 Nd6'],
  ['XC', 'X Bxc6 dxc6'],
  ['X', 'P O-O Nxe4'],
  ['TCO', 'TC O-O d6'],
  ['TC', 'T c3 O-O'],
  ['TO', 'T O-O d6'],
  ['TX', 'T Bxc6 dxc6'],
  ['TG', 'T Bg5 h6'],
  ['T', 'P d3 Bc5'],
  ['NC', 'N Bxc6 dxc6'],
  ['N', 'P Nc3 Bb4'],
  ['CE', 'C Nxe5 Qd4'],
  ['CD', 'C d3 Bd6'],
  ['C', 'P Bxc6 dxc6'],
  ['D', 'P d4 exd4'],
  ['P', 'e4 e5 Nf3 Nc6 Bb5 Nf6'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }
const trap = { bad: true, ask: true }

// ── 4.O-O Cxe4 5.Te1 ──
S('principal', 1, 'oo', 'La Berlinesa, de principio a fin', 'The Berlin, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['e5', 'Tú también.', 'So do you.', 'e5d4'],
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['Nc6', 'Lo defiendes sacando pieza.', 'You defend it with a new piece.', 'c6e5'],
  ['Bb5', 'La Española: molesta al caballo que defiende {e5}.', 'The Ruy Lopez: it bothers the knight that defends {e5}.', 'b5c6'],
  ['Nf6', 'La Berlinesa: no haces caso al alfil y atacas {e4}.', 'The Berlin: you ignore the bishop and hit {e4}.', 'f6e4'],
  ['O-O', 'Enroca y te deja {e4}.', 'They castle and leave you {e4}.'],
  ['Nxe4', 'Lo tomas. Lo recuperará, pero gastando jugadas.', 'You take it. They will win it back, but it costs them moves.', 'e4f2'],
  ['Re1', 'Ataca tu caballo. Es lo que más verás.', 'They hit your knight. This is what you will see most.', 'e1e4'],
  ['Nd6', 'La casilla clave: el caballo se salva atacando el alfil.', 'The key square: the knight escapes by hitting the bishop.', 'd6b5'],
  ['Nxe5', 'Recupera el peón.', 'They win the pawn back.', 'e5c6'],
  ['Be7', 'Tapas la columna: tu rey, a salvo.', 'You block the file: your king is safe.'],
  ['Bf1', 'Guarda su alfil.', 'They tuck the bishop away.'],
  ['Nxe5', 'Cambias caballos: menos piezas, menos peligro.', 'You trade knights: fewer pieces, less danger.', 'e5f3'],
  ['Rxe5', 'Retoma con la torre.', 'The rook takes back.', 'e5e7'],
  ['O-O', 'Enrocado y con los mismos peones.', 'Castled, with the same number of pawns.'],
  ['d4', 'Ocupa el centro.', 'They take the centre.', 'd4d5'],
  ['Bf6', 'Atacas la torre.', 'You hit the rook.', 'f6e5'],
  ['Re1', 'Vuelve.', 'It goes back.'],
  ['Re8', 'Le ofreces el cambio de torres.', 'You offer to trade rooks.', 'e8e1'],
  ['c3', 'Refuerza {d4}.', 'They back up {d4}.', 'c3d4'],
  ['Rxe1', 'Cambias.', 'You trade.'],
  'Qxe1',
  ['Ne8', 'Dejas paso a {d5}: luego saldrá tu alfil de {c8}.', 'You make way for {d5}: then your {c8} bishop comes out.', 'd7d5'],
], { also: { 'e4 e5 Nf3 Nc6 Bb5': ['a6'] } })
S('ro-nc3', 2, 'oo', 'Sigue con {Nc3}', 'Goes on with {Nc3}', 'RO', [
  ['Nc3', 'Mira a {d5}.', 'It eyes {d5}.', 'c3d5'],
  ['Ne8', 'Dejas libre el peón d. Tu alfil puede salir a {f6} o a {d6}.', 'You free the d-pawn. Your bishop can go to {f6} or {d6}.', 'e7d6'],
])
S('re-bxc6', 1, 'oo', '{Re1}, come en {e5} y cambia en {c6}', '{Re1}, takes on {e5} and trades on {c6}', 'RE', [
  ['Bxc6', 'Cambia su alfil por tu caballo.', 'They trade the bishop for your knight.', 'c6b7'],
  ['dxc6', 'Con el peón d: tu alfil de {c8} ya puede salir.', 'With the d-pawn: your {c8} bishop can come out now.', 'c6d5'],
  ['d4', 'Defiende su caballo.', 'They defend the knight.', 'd4e5'],
  ['O-O', 'Rey a salvo. Tienes los dos alfiles.', 'King safe. You have both bishops.'],
])
S('re-nxc6', 2, 'oo', '{Re1} y cambia los caballos en {c6}', '{Re1} and trades knights on {c6}', 'RE', [
  ['Nxc6', 'Cambia caballos.', 'They trade knights.', 'c6d8'],
  ['dxc6', 'Retomas atacando el alfil por segunda vez.', 'You take back and hit the bishop a second time.', 'c6b5'],
  ['Bf1', 'Tiene que irse.', 'It has to leave.'],
  ['O-O', 'Todo igualado y sin problemas.', 'All level, with no worries.'],
])
S('re-bd3', 2, 'oo', '{Re1} y el alfil a {d3}', '{Re1} and the bishop to {d3}', 'RE', [
  ['Bd3', 'Mira a {h7}, pero encierra a su peón d.', 'It eyes {h7} but blocks the d-pawn.', 'd3h7'],
  ['O-O', 'No cambies nada de tus pasos: enroca.', 'Your steps do not change: castle.'],
])
S('re-ba4', 2, 'oo', '{Re1}, {Nxe5} y el alfil a {a4}', '{Re1}, {Nxe5} and the bishop to {a4}', 'RE', [
  ['Ba4', 'Sigue mirando a {c6}.', 'It still eyes {c6}.', 'a4c6'],
  ['O-O', 'Enrocas. {Nxe5} viene después.', 'You castle. {Nxe5} comes next.', 'c6e5'],
])
S('re-nc3', 2, 'oo', '{Re1} y deja el alfil: {Nc3}', '{Re1} and leaves the bishop: {Nc3}', 'RE', [
  ['Nc3', 'Defiende el alfil con el caballo.', 'The knight defends the bishop.', 'c3b5'],
  ['Nxb5', 'Te lo llevas: ahora los dos alfiles los tienes tú.', 'You take it: now you are the one with both bishops.', 'b5c3'],
])
S('re-d4', 2, 'oo', '{Re1} y olvida el alfil: error', '{Re1} and forgets the bishop: a mistake', 'RE', [
  ['d4', 'Defiende el caballo, no el alfil.', 'It defends the knight, not the bishop.', 'd4e5'],
  ['Nxb5', 'Te llevas el alfil.', 'You take the bishop.', 'b5d4'],
], bad)
S('re-nxf7', 1, 'oo', '{Re1} y sacrifica en {f7}: error', '{Re1} and sacrifices on {f7}: a mistake', 'RE', [
  ['Nxf7', 'Quiere asustar a tu rey.', 'They want to scare your king.', 'f7d8'],
  ['Nxf7', 'El caballo de {d6} también defiende {f7}: pieza por un peón.', 'The {d6} knight also defends {f7}: a piece for a pawn.', 'f7e5'],
], bad)
S('r-bxc6', 1, 'oo', '{Re1} y cambia antes de comer', '{Re1} and trades before taking', 'R', [
  ['Bxc6', 'Salva el alfil cambiándolo.', 'They save the bishop by trading it.', 'c6b7'],
  ['dxc6', 'Abres paso a tu otro alfil.', 'You open the way for the other bishop.', 'c6d5'],
  ['Nxe5', 'Recupera el peón.', 'They win the pawn back.', 'e5f7'],
  ['Be7', 'Como siempre: tapas la columna.', 'As always: you block the file.'],
  ['Qe2', 'Aprieta por la columna.', 'They press down the file.'],
  ['Be6', 'Otra pieza delante, y ya puedes enrocar.', 'One more piece in the way, and you can castle.', 'e6a2'],
])
S('r-rxe5', 2, 'oo', '{Re1}, cambia y come con la torre', '{Re1}, trades and takes with the rook', 'R Bxc6 dxc6', [
  ['Rxe5+', 'Peón y jaque.', 'A pawn, with check.', 'e5e8'],
  ['Be7', 'Paras el jaque sacando pieza. Ahora, a enrocar.', 'You stop the check and develop. Castling comes next.'],
])
S('r-ba4', 2, 'oo', '{Re1} y el alfil vuelve a {a4}', '{Re1} and the bishop goes to {a4}', 'R', [
  ['Ba4', 'Salva el alfil y deja {e5} para luego.', 'They save the bishop and leave {e5} for later.', 'a4c6'],
  ['Be7', 'La misma jugada de siempre.', 'The same move as always.'],
])
S('r-bf1', 2, 'oo', '{Re1} y el alfil vuelve a {f1}', '{Re1} and the bishop goes back to {f1}', 'R', [
  ['Bf1', 'Lo guarda en casa.', 'They bring it home.'],
  ['Be7', 'Tapas la columna y enrocas.', 'You block the file, then castle.'],
])
S('r-bd3', 3, 'oo', '{Re1}, {Nd6} y alfil a {d3}', '{Re1}, {Nd6} and bishop to {d3}', 'R', [
  ['Bd3', 'Tapa a su propio peón d.', 'It blocks their own d-pawn.', 'd3h7'],
  ['Be7', 'Otra vez lo mismo.', 'The same again.'],
])
S('r-nc3', 3, 'oo', '{Re1} y deja que tomes en {b5}', '{Re1} and lets you take on {b5}', 'R', [
  ['Nc3', 'Defiende el alfil.', 'They defend the bishop.', 'c3b5'],
  ['Nxb5', 'Lo tomas.', 'You take it.', 'b5c3'],
  ['Nxb5', 'Retoma.', 'They take back.', 'b5c7'],
  ['d6', 'Aseguras {e5}: peón de más y los dos alfiles.', 'You secure {e5}: a pawn up, with both bishops.', 'd6e5'],
])
S('r-a4', 3, 'oo', '{Re1} y defiende el alfil con {a4}', '{Re1} and defends the bishop with {a4}', 'R', [
  ['a4', 'Si tomas en {b5}, abre su torre.', 'If you take on {b5}, the rook opens up.', 'a4b5'],
  ['Be7', 'No hay prisa: primero, tu rey.', 'No hurry: your king comes first.'],
])

// ── 4.O-O Cxe4 5.d4: el final berlinés ──
S('final', 1, 'final', 'El final berlinés: {d4} y cambio de damas', 'The Berlin endgame: {d4} and a queen trade', 'X', [
  ['d4', 'Abre el centro en vez de recuperar el peón.', 'They open the centre instead of taking the pawn back.', 'd4e5'],
  ['Nd6', 'Tu casilla de siempre: atacas el alfil.', 'Your usual square: you hit the bishop.', 'd6b5'],
  ['Bxc6', 'Cambia.', 'They trade.', 'c6b7'],
  ['dxc6', 'Con el peón d.', 'With the d-pawn.', 'c6d5'],
  ['dxe5', 'Come y ataca tu caballo.', 'They take and hit your knight.', 'e5d6'],
  ['Nf5', 'Buena casilla: a salvo de su peón y mirando a {d4}.', 'A good square: safe from their pawn and eyeing {d4}.', 'f5d4'],
  ['Qxd8+', 'Cambia damas.', 'They trade queens.'],
  ['Kxd8', 'Ya no enrocas, pero sin damas tu rey está tranquilo. Tienes los dos alfiles.', 'You can no longer castle, but with no queens your king is calm. You have both bishops.', 'd8e8'],
  ['Nc3', 'Desarrolla.', 'They develop.', 'c3e4'],
  ['Ke8', 'Sales de la columna d: su torre ya no dará jaque.', 'You leave the d-file: no more rook check there.'],
  ['h3', 'Prepara {g4} para echar tu caballo.', 'They prepare {g4} to kick your knight.', 'g2g4'],
  ['h5', 'Frenas {g4}: el caballo se queda.', 'You hold {g4} back: the knight stays.', 'h5g4'],
])
S('gk-h3', 3, 'final', 'Final berlinés: {h3} antes', 'Berlin endgame: {h3} first', 'GK', [
  ['h3', 'La misma idea: {g4}.', 'The same idea: {g4}.', 'g2g4'],
  ['Ke8', 'Tu plan no cambia.', 'Your plan does not change.'],
  'Nc3',
  ['h5', 'La misma posición por otro orden.', 'The same position by another order.', 'h5g4'],
])
S('gk-rd1', 2, 'final', 'Final berlinés: jaque con la torre', 'Berlin endgame: rook check', 'GK', [
  ['Rd1+', 'Un jaque.', 'A check.', 'd1d8'],
  ['Ke8', 'Tu rey va donde quería ir.', 'Your king goes where it wanted to go.'],
  'Nc3',
  ['Be7', 'Sacas el alfil. Cada cambio de piezas te acerca a tablas.', 'You bring out the bishop. Every trade brings you closer to a draw.'],
])
S('gk-bg5', 3, 'final', 'Final berlinés: jaque con el alfil', 'Berlin endgame: bishop check', 'GK', [
  ['Bg5+', 'Otro jaque.', 'Another check.', 'g5d8'],
  ['Ke8', 'Te apartas. {h6} echará al alfil.', 'You step aside. {h6} will kick the bishop.', 'h7h6'],
])
S('g-qe2', 2, 'final', 'Evita el cambio de damas: {Qe2}', 'Avoids the queen trade: {Qe2}', 'G', [
  ['Qe2', 'Quiere jugar con damas.', 'They want to keep queens on.', 'e2e5'],
  ['Nd4', 'Saltas al centro atacando la dama.', 'You jump to the centre and hit the queen.', 'd4e2'],
  'Nxd4',
  ['Qxd4', 'Tu dama en el centro y tus dos alfiles listos para salir.', 'Your queen is in the centre, and both bishops are ready to come out.', 'd4e5'],
])
S('g-bg5', 3, 'final', 'Alfil a {g5} en el final: error', 'Bishop to {g5} in the endgame: a mistake', 'G', [
  ['Bg5', 'Ataca tu dama.', 'They hit your queen.', 'g5d8'],
  ['Qxd1', 'Cambias tú, y tu rey no ha tenido que mover.', 'You are the one trading, and your king has not had to move.', 'd1f1'],
], bad)
S('f-nxe5', 2, 'final', '{d4}, cambia y come con el caballo', '{d4}, trades and takes with the knight', 'F Bxc6 dxc6', [
  ['Nxe5', 'Come con el caballo.', 'They take with the knight.', 'e5f7'],
  ['Be7', 'Y enrocas en la siguiente. Has conservado las damas y los dos alfiles.', 'And you castle next. You keep queens on, with both bishops.'],
])
S('f-dxe5', 2, 'final', '{d4} y deja el alfil: {dxe5}', '{d4} and leaves the bishop: {dxe5}', 'F', [
  ['dxe5', 'Deja que tomes el alfil.', 'They let you take the bishop.', 'e5d6'],
  ['Nxb5', 'Tómalo.', 'Take it.', 'b5d4'],
  ['a4', 'Ahora persigue tu caballo.', 'Now they chase your knight.', 'a4b5'],
  ['Nbd4', 'Lo devuelves en el centro y quedáis igualados.', 'You return it in the centre, and the game is level.', 'd4f3'],
])
S('f-bg5', 3, 'final', '{d4} y clava con {Bg5}', '{d4} and pins with {Bg5}', 'F', [
  ['Bg5', 'Ataca tu dama.', 'They hit your queen.', 'g5d8'],
  ['Be7', 'Tapas y te preparas para enrocar.', 'You block and get ready to castle.', 'e7g5'],
])
S('f-ba4', 3, 'final', '{d4} y el alfil a {a4}', '{d4} and the bishop to {a4}', 'F', [
  ['Ba4', 'Salva el alfil.', 'They save the bishop.', 'a4c6'],
  ['e4', 'Tu peón ataca al caballo. Peón de más.', 'Your pawn hits the knight. A pawn up.', 'e4f3'],
])
S('f-re1', 2, 'final', '{d4} y olvida el alfil: error', '{d4} and forgets the bishop: a mistake', 'F', [
  ['Re1', 'Mira a tu rey y no a su alfil.', 'They look at your king and not at their bishop.', 'e1e5'],
  ['Nxb5', 'Alfil para ti. Luego, {Be7} tapa la columna.', 'The bishop is yours. Next, {Be7} blocks the file.', 'b5d4'],
], bad)
S('f-nc3', 3, 'final', '{d4} y {Nc3}: error', '{d4} and {Nc3}: a mistake', 'F', [
  ['Nc3', 'Defiende el alfil, pero pierde el tiempo.', 'It defends the bishop but loses time.', 'c3b5'],
  ['Nxb5', 'Lo cambias.', 'You trade it.', 'b5c3'],
  'Nxb5',
  ['a6', 'Echas al caballo. Peón de más.', 'You kick the knight. A pawn up.', 'a6b5'],
], bad)
S('x-d4-bd3', 3, 'final', '{d4} y el alfil a {d3}', '{d4} and the bishop to {d3}', 'F', [
  ['Bd3', 'Se esconde.', 'It hides.', 'd3h7'],
  ['e4', 'Atacas dos piezas a la vez: alfil y caballo.', 'You hit two pieces at once: bishop and knight.', 'e4d3'],
])

// ── 4.O-O Cxe4: otras quintas ──
S('xc-re1', 1, 'oo', 'Enroca, cambia en {c6} y {Re1}', 'Castles, trades on {c6}, then {Re1}', 'X', [
  ['Bxc6', 'Cambia antes de nada.', 'They trade first of all.', 'c6b7'],
  ['dxc6', 'Con el peón d, como siempre.', 'With the d-pawn, as always.', 'c6d5'],
  ['Re1', 'Ataca tu caballo.', 'They hit your knight.', 'e1e4'],
  ['Nd6', 'A su casilla. {Be7} y enroque, después.', 'To its square. {Be7} and castling come next.', 'd6c4'],
])
S('xc-nxe5', 2, 'oo', 'Enroca, cambia y come en {e5}', 'Castles, trades and takes on {e5}', 'XC', [
  ['Nxe5', 'Peón por peón.', 'A pawn for a pawn.', 'e5f7'],
  ['Qf6', 'Atacas el caballo y miras a {f2}.', 'You hit the knight and eye {f2}.', 'f6e5'],
])
S('xc-qe2', 3, 'oo', 'Enroca, cambia y {Qe2}', 'Castles, trades and {Qe2}', 'XC', [
  ['Qe2', 'Ataca tu caballo.', 'They hit your knight.', 'e2e4'],
  ['Nf6', 'Vuelve sin líos: ya no hay alfil que atacar en {b5}.', 'It simply goes back: there is no {b5} bishop left to hit.', 'f6d5'],
])
S('xc-d3', 3, 'oo', 'Enroca, cambia y {d3}', 'Castles, trades and {d3}', 'XC', [
  ['d3', 'Echa a tu caballo.', 'They kick your knight.', 'd3e4'],
  ['Nf6', 'Vuelve. Si come en {e5}, {Bd6} lo ataca sacando pieza.', 'It goes back. If they take on {e5}, {Bd6} hits it and develops.', 'f8d6'],
])
S('x-d3', 3, 'oo', 'Enroca y echa al caballo con {d3}', 'Castles and kicks the knight with {d3}', 'X', [
  ['d3', 'Ataca el caballo con el peón.', 'The pawn hits the knight.', 'd3e4'],
  ['Nd6', 'La casilla de siempre.', 'The usual square.', 'd6b5'],
  ['Bxc6', 'Cambia.', 'They trade.', 'c6b7'],
  ['dxc6', 'Con el peón d.', 'With the d-pawn.', 'c6d5'],
  'Nxe5',
  ['Be7', 'Y enroque. Igualado.', 'Castling comes next. Level game.'],
])
S('x-qe2', 2, 'oo', 'Enroca y ataca con {Qe2}', 'Castles and attacks with {Qe2}', 'X', [
  ['Qe2', 'Ataca el caballo con la dama.', 'The queen hits the knight.', 'e2e4'],
  ['Nd6', 'Otra vez {d6}.', '{d6} once more.', 'd6b5'],
  ['Bxc6', 'Cambia.', 'They trade.', 'c6b7'],
  ['dxc6', 'Con el peón d.', 'With the d-pawn.', 'c6d5'],
  ['Qxe5+', 'Peón y jaque.', 'A pawn, with check.', 'e5e8'],
  ['Qe7', 'Tapas ofreciendo damas. Quedas bien.', 'You block and offer queens. You are fine.', 'e7e5'],
])
S('x-nc3', 2, 'oo', 'Enroca y deja el peón: {Nc3}', 'Castles and gives the pawn: {Nc3}', 'X', [
  ['Nc3', 'Te ofrece el cambio de caballos.', 'They offer a knight trade.', 'c3e4'],
  ['Nxc3', 'Cambias.', 'You trade.', 'c3d1'],
  'dxc3',
  ['d6', 'Sostienes {e5}. Peón de más.', 'You hold {e5}. A pawn up.', 'd6e5'],
])

// ── 4.d3 ──
S('tco-re1', 1, 'd3', 'La tranquila: {d3}', 'The quiet one: {d3}', 'P', [
  ['d3', 'Defiende {e4} y evita el final berlinés.', 'It defends {e4} and avoids the Berlin endgame.', 'd3e4'],
  ['Bc5', 'Tu alfil sale a su mejor casilla y mira a {f2}.', 'Your bishop takes its best square and eyes {f2}.', 'c5f2'],
  ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
  ['O-O', 'Rey a salvo antes de que abra el centro.', 'King safe before the centre opens.'],
  ['O-O', 'También enroca.', 'They castle too.'],
  ['d6', 'Defiendes {e5} y abres paso al otro alfil.', 'You defend {e5} and open the way for the other bishop.', 'd6e5'],
  ['h3', 'No deja entrar nada en {g4}.', 'Nothing gets to {g4}.', 'h3g4'],
  ['a6', 'Preguntas al alfil y guardas {a7} para el tuyo.', 'You question the bishop and free {a7} for yours.', 'a6b5'],
  ['Ba4', 'Se queda.', 'It stays.', 'a4c6'],
  ['Ba7', 'Así {d4} ya no gana un turno.', 'Now {d4} no longer gains a move.', 'a7f2'],
  ['Re1', 'Refuerza {e4}.', 'They back up {e4}.', 'e1e4'],
  ['Ne7', 'Tu caballo va a {g6}, cerca de su rey.', 'Your knight heads for {g6}, near their king.', 'e7g6'],
  ['Nbd2', 'Su caballo hace el mismo viaje.', 'Their knight makes the same trip.', 'd2f1'],
  ['Ng6', 'Mira a {f4}. Todas tus piezas están bien puestas.', 'It eyes {f4}. All your pieces are well placed.', 'g6f4'],
])
S('tco-nbd2', 2, 'd3', '{d3}, {c3} y {Nbd2}', '{d3}, {c3} and {Nbd2}', 'TCO', [
  ['Nbd2', 'Desarrolla.', 'They develop.', 'd2f1'],
  ['a6', 'La casa para tu alfil: {a7}.', 'A home for your bishop: {a7}.', 'a6b5'],
])
S('tco-bg5', 2, 'd3', '{d3}, {c3}, enroque y {Bg5}', '{d3}, {c3}, castling and {Bg5}', 'TCO', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['h6', 'Le preguntas: ¿cambias o te vas?', 'You ask: trade or leave?', 'h6g5'],
])
S('tco-d4', 2, 'd3', '{d3}, {c3} y rompe con {d4}', '{d3}, {c3} and breaks with {d4}', 'TCO', [
  ['d4', 'Ahora sí: ataca tu alfil.', 'Here it comes: they hit your bishop.', 'd4c5'],
  ['Bb6', 'Un paso atrás. Sigues presionando {d4}.', 'One step back. You keep pressing {d4}.', 'b6d4'],
])
S('tc-bxc6', 2, 'd3', '{d3}, {c3} y cambia en {c6}', '{d3}, {c3} and trades on {c6}', 'TC', [
  ['Bxc6', 'Cambia y mira a {e5}.', 'They trade and look at {e5}.', 'c6d7'],
  ['bxc6', 'Con el peón b: con {c3} jugado, {Qd4} no funciona. Si come en {e5}, {d5} te da el centro.', 'With the b-pawn: once {c3} is played, {Qd4} does not work. If they take {e5}, {d5} gives you the centre.', 'c6d5'],
])
S('tc-d4', 2, 'd3', '{d3}, {c3} y {d4} sin enrocar: error', '{d3}, {c3} and {d4} without castling: a mistake', 'TC', [
  ['d4', 'Abre el centro con su rey en medio.', 'They open the centre with their king in the middle.', 'd4c5'],
  ['exd4', 'Ábrelo tú también.', 'Open it up too.', 'd4c3'],
], bad)
S('tc-bg5', 2, 'd3', '{d3}, {c3} y {Bg5} sin enrocar', '{d3}, {c3} and {Bg5} without castling', 'TC', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['h6', 'La misma pregunta.', 'The same question.', 'h6g5'],
])
S('tc-h3', 3, 'd3', '{d3}, {c3} y {h3}', '{d3}, {c3} and {h3}', 'TC', [
  ['h3', 'Lento.', 'Slow.', 'h3g4'],
  ['d6', 'Sigues tus pasos: {a6} y {Ba7}.', 'You follow your steps: {a6} and {Ba7}.', 'd6e5'],
])
S('to-c3', 1, 'd3', '{d3} y enroca antes de {c3}', '{d3} and castles before {c3}', 'T', [
  ['O-O', 'Enroca primero.', 'They castle first.'],
  ['d6', 'Defiendes {e5}.', 'You defend {e5}.', 'd6e5'],
  ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
  ['O-O', 'La misma posición de siempre.', 'The usual position again.'],
])
S('to-h3', 3, 'd3', '{d3}, enroca y {h3}', '{d3}, castles and {h3}', 'TO', [
  ['h3', 'Evita {Bg4}.', 'They stop {Bg4}.', 'h3g4'],
  ['O-O', 'Enrocas tú también.', 'You castle too.'],
])
S('to-nc3', 3, 'd3', '{d3}, enroca y {Nc3}', '{d3}, castles and {Nc3}', 'TO', [
  ['Nc3', 'Mira a {d5}. Ya no podrá apoyar {d4} con {c3}.', 'It eyes {d5}. {c3} can no longer support {d4}.', 'c3d5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('to-bg5', 2, 'd3', '{d3}, enroca y clava con {Bg5}', '{d3}, castles and pins with {Bg5}', 'TO', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['h6', 'Que decida.', 'Let them decide.', 'h6g5'],
])
S('to-bxc6', 2, 'd3', '{d3}, enroca y cambia con jaque', '{d3}, castles and trades with check', 'TO', [
  ['Bxc6+', 'Cambia con jaque.', 'They trade with check.', 'c6e8'],
  ['bxc6', 'Con {d6} jugado, solo puedes con este peón. {e5} está defendido.', 'With {d6} played, only this pawn can take. {e5} is defended.', 'c6d5'],
])
S('to-d4', 3, 'd3', '{d3}, enroca y {d4}', '{d3}, castles and {d4}', 'TO', [
  ['d4', 'Mueve otra vez el mismo peón.', 'They move the same pawn again.', 'd4c5'],
  ['exd4', 'Lo cambias.', 'You trade it.', 'd4c3'],
])
S('tx-nxe5', 1, 'd3', '{d3}, cambia y come en {e5}: error', '{d3}, trades and takes on {e5}: a mistake', 'T', [
  ['Bxc6', 'Cambia y pone el ojo en {e5}.', 'They trade and eye {e5}.', 'c6d7'],
  ['dxc6', 'Con el peón d: {e5} tiene trampa.', 'With the d-pawn: {e5} is a trap.', 'c6d5'],
  ['Nxe5', 'Cae en ella.', 'They fall for it.', 'e5f7'],
  ['Qd4', '¡Ataque doble! Amenazas mate en {f2} y comer el caballo.', 'A double attack! You threaten mate on {f2} and the knight.', 'd4f2'],
  ['Be3', 'Para el mate atacando tu dama.', 'They stop mate and hit your queen.', 'e3d4'],
  ['Qxe5', 'Caballo para ti, y tu alfil está defendido.', 'The knight is yours, and your bishop is defended.', 'e5b2'],
], { mistake: 2 })
S('tx-nbd2', 2, 'd3', '{d3}, cambia y {Nbd2}', '{d3}, trades and {Nbd2}', 'TX', [
  ['Nbd2', 'Su caballo va a {c4}, contra {e5}.', 'The knight heads for {c4}, against {e5}.', 'd2c4'],
  ['Be6', 'Vigilas {c4}.', 'You watch {c4}.', 'e6c4'],
  'O-O',
  ['Nd7', 'Defiendes {e5} con el caballo. Tienes los dos alfiles.', 'The knight defends {e5}. You have both bishops.', 'd7e5'],
])
S('tx-oo', 2, 'd3', '{d3}, cambia y enroca', '{d3}, trades and castles', 'TX', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['Bg4', 'Clavas su caballo.', 'You pin the knight.', 'g4f3'],
  ['h3', 'Te pregunta.', 'They ask the question.', 'h3g4'],
  ['Bh5', 'Mantienes la clavada: si juega {g4}, abre a su rey.', 'You keep the pin: {g4} would open up their king.', 'h5f3'],
])
S('tx-bg5', 3, 'd3', '{d3}, cambia y clava con {Bg5}', '{d3}, trades and pins with {Bg5}', 'TX', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Qd6', 'Te quitas la clavada y defiendes {e5}.', 'You break the pin and defend {e5}.', 'd6e5'],
])
S('tx-h3', 3, 'd3', '{d3}, cambia y {h3}', '{d3}, trades and {h3}', 'TX', [
  ['h3', 'No te deja clavar.', 'They stop the pin.', 'h3g4'],
  ['Nd7', 'El caballo defiende {e5}.', 'The knight defends {e5}.', 'd7e5'],
])
S('tx-nc3', 3, 'd3', '{d3}, cambia y {Nc3}', '{d3}, trades and {Nc3}', 'TX', [
  ['Nc3', 'Desarrolla.', 'They develop.', 'c3e2'],
  ['Bg4', 'Clavas su caballo.', 'You pin the knight.', 'g4f3'],
])
S('tx-qe2', 3, 'd3', '{d3}, cambia y {Qe2}', '{d3}, trades and {Qe2}', 'TX', [
  ['Qe2', 'Defiende {f2}: ahora sí amenaza {e5}.', 'It defends {f2}: now {e5} is a real threat.', 'e2f2'],
  ['Nd7', 'Lo defiendes.', 'You defend it.', 'd7e5'],
])
S('t-bg5', 2, 'd3', '{d3} y clava con {Bg5}', '{d3} and pins with {Bg5}', 'T', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['h6', 'Que decida.', 'Let them decide.', 'h6g5'],
  ['Bh4', 'Se queda.', 'It stays.', 'h4f6'],
  ['d6', 'Tranquilo. Aún no has enrocado: {g5} es posible.', 'Stay calm. You have not castled yet, so {g5} is possible.', 'g7g5'],
])
S('t-bg5-bxf6', 2, 'd3', '{d3}, {Bg5} y come el caballo', '{d3}, {Bg5} and takes the knight', 'TG', [
  ['Bxf6', 'Da su alfil.', 'They give up the bishop.', 'f6d8'],
  ['Qxf6', 'Retomas sacando la dama. Los dos alfiles son tuyos.', 'You take back and bring out the queen. Both bishops are yours.', 'f6f3'],
])
S('t-h3', 2, 'd3', '{d3} y {h3} enseguida', '{d3} and {h3} at once', 'T', [
  ['h3', 'Pierde un turno para evitar {Bg4}.', 'They spend a move to stop {Bg4}.', 'h3g4'],
  ['d6', 'Defiendes {e5}.', 'You defend {e5}.', 'd6e5'],
  'O-O',
  ['O-O', 'La posición de siempre.', 'The usual position.'],
])
S('t-h3-c3', 3, 'd3', '{d3}, {h3} y {c3}', '{d3}, {h3} and {c3}', 'T h3 d6', [
  ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('t-nc3', 2, 'd3', '{d3} y {Nc3}', '{d3} and {Nc3}', 'T', [
  ['Nc3', 'Mira a {d5}.', 'It eyes {d5}.', 'c3d5'],
  ['d6', 'Defiendes {e5}.', 'You defend {e5}.', 'd6e5'],
  ['Bg5', 'Clava.', 'They pin.', 'g5f6'],
  ['h6', 'La pregunta de siempre.', 'The usual question.', 'h6g5'],
])
S('t-be3', 3, 'd3', '{d3} y ofrece alfiles con {Be3}', '{d3} and offers bishops with {Be3}', 'T', [
  ['Be3', 'Quiere cambiar tu buen alfil.', 'They want to trade your good bishop.', 'e3c5'],
  ['Bxe3', 'Lo aceptas.', 'You accept.', 'e3f2'],
  'fxe3',
  ['O-O', 'Enrocas. Sus peones del centro quedan doblados.', 'You castle. Their centre pawns are doubled.'],
])

// ── 4.Axc6 ──
S('ce-nf3', 1, 'bxc6', 'Cambia y come en {e5}', 'Trades and takes on {e5}', 'P', [
  ['Bxc6', 'Cambia al defensor de {e5}.', 'They trade off the {e5} defender.', 'c6b7'],
  ['dxc6', 'Con el peón d: abres paso a tu dama.', 'With the d-pawn: you open the way for your queen.', 'c6d5'],
  ['Nxe5', 'Parece un peón gratis…', 'It looks like a free pawn…', 'e5f7'],
  ['Qd4', '…pero atacas el caballo y {e4} a la vez.', '…but you hit the knight and {e4} at once.', 'd4e5'],
  ['Nf3', 'Salva el caballo.', 'They save the knight.', 'f3d4'],
  ['Qxe4+', 'Recuperas el peón con jaque.', 'You win the pawn back with check.', 'e4e1'],
  ['Qe2', 'Tapa.', 'They block.', 'e2e4'],
  ['Qxe2+', 'Cambias damas.', 'You trade queens.'],
  'Kxe2',
  ['Bf5', 'Atacas {c2}. Con los dos alfiles, estás algo mejor.', 'You hit {c2}. With both bishops, you are slightly better.', 'f5c2'],
])
S('ce-nd3', 2, 'bxc6', 'Cambia, come en {e5} y {Nd3}: error', 'Trades, takes {e5} and {Nd3}: a mistake', 'CE', [
  ['Nd3', 'Se mete delante de su propio peón.', 'It sits in front of their own pawn.', 'd3f4'],
  ['Qxe4+', 'Recuperas el peón con jaque.', 'You win the pawn back with check.', 'e4e1'],
  ['Qe2', 'Tapa.', 'They block.', 'e2e4'],
  ['Bf5', 'Sacas pieza y defiendes la dama. Si cambia en {e4}, tus alfiles mandan.', 'You develop and defend the queen. If they trade on {e4}, your bishops rule.', 'f5e4'],
], bad)
S('ce-nxf7', 1, 'bxc6', 'Cambia y sacrifica en {f7}: error', 'Trades and sacrifices on {f7}: a mistake', 'CE', [
  ['Nxf7', 'Ataca tu torre a la desesperada.', 'A desperate hit on your rook.', 'f7h8'],
  ['Qxe4+', 'Primero el jaque.', 'The check first.', 'e4e1'],
  ['Kf1', 'El rey se mueve y ya no enroca.', 'The king moves and can no longer castle.'],
  ['Kxf7', 'Y ahora, el caballo.', 'And now, the knight.'],
], bad)
S('ce-ng4', 2, 'bxc6', 'Cambia y el caballo a {g4}: error', 'Trades and the knight to {g4}: a mistake', 'CE', [
  ['Ng4', 'Huye a una casilla que ve tu alfil.', 'It runs to a square your bishop sees.', 'g4f6'],
  ['Bxg4', 'Pieza gratis. Si su dama retoma, tu caballo se la lleva.', 'A free piece. If the queen takes back, your knight wins it.', 'f6g4'],
], bad)
S('ce-f4', 2, 'bxc6', 'Cambia y defiende con {f4}: error', 'Trades and defends with {f4}: a mistake', 'CE', [
  ['f4', 'Defiende el caballo y olvida {e4}.', 'It defends the knight and forgets {e4}.', 'f4e5'],
  ['Qxe4+', 'Jaque: su rey está al aire.', 'Check: their king is in the open.', 'e4e1'],
], bad)
S('cd-oo', 1, 'bxc6', 'Cambia y {d3}, tranquilo', 'Trades, then a quiet {d3}', 'C', [
  ['d3', 'Defiende {e4}: ahora sí amenaza {e5}.', 'It defends {e4}: now {e5} is a real threat.', 'd3e4'],
  ['Bd6', 'Defiendes {e5} sacando pieza.', 'You defend {e5} and develop.', 'd6e5'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['O-O', 'Tú también. Tienes los dos alfiles.', 'So do you. You have both bishops.'],
])
S('cd-bg5', 2, 'bxc6', 'Cambia, {d3} y clava con {Bg5}', 'Trades, {d3} and pins with {Bg5}', 'CD', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Be6', 'Sacas pieza. {h6} vendrá después.', 'You develop. {h6} comes later.', 'e6a2'],
])
S('cd-h3', 2, 'bxc6', 'Cambia, {d3} y {h3}', 'Trades, {d3} and {h3}', 'CD', [
  ['h3', 'No te deja {Bg4}.', 'They stop {Bg4}.', 'h3g4'],
  ['Be6', 'Entonces, aquí.', 'Then it goes here.', 'e6a2'],
])
S('cd-nc3', 2, 'bxc6', 'Cambia, {d3} y {Nc3}', 'Trades, {d3} and {Nc3}', 'CD', [
  ['Nc3', 'Desarrolla.', 'They develop.', 'c3e2'],
  ['Be6', 'Tú también.', 'So do you.', 'e6a2'],
])
S('cd-nbd2', 3, 'bxc6', 'Cambia, {d3} y {Nbd2}', 'Trades, {d3} and {Nbd2}', 'CD', [
  ['Nbd2', 'Busca {c4}, contra tu alfil.', 'It looks for {c4}, against your bishop.', 'd2c4'],
  ['Be6', 'Vigilas esa casilla.', 'You watch that square.', 'e6c4'],
])
S('c-nc3', 1, 'bxc6', 'Cambia y defiende con {Nc3}', 'Trades and defends with {Nc3}', 'C', [
  ['Nc3', 'Defiende {e4}: vuelve a amenazar {e5}.', 'It defends {e4}: {e5} is a threat again.', 'c3e4'],
  ['Bb4', 'Atacas al defensor.', 'You hit the defender.', 'b4c3'],
  ['d3', 'Refuerza {e4}.', 'They back up {e4}.', 'd3e4'],
  ['Qe7', 'Defiendes {e5}.', 'You defend {e5}.', 'e7e5'],
])
S('c-nc3-oo', 3, 'bxc6', 'Cambia, {Nc3} y enroca', 'Trades, {Nc3} and castles', 'C Nc3 Bb4', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['Bg4', 'Clavas su caballo.', 'You pin the knight.', 'g4f3'],
])
S('c-nc3-nxe5', 2, 'bxc6', 'Cambia, {Nc3} y come en {e5}', 'Trades, {Nc3} and takes {e5}', 'C Nc3 Bb4', [
  ['Nxe5', 'Come el peón.', 'They take the pawn.', 'e5f7'],
  ['Qe7', 'Atacas el caballo, y detrás está su rey.', 'You hit the knight, with their king behind it.', 'e7e5'],
  ['Nf3', 'Lo salva.', 'They save it.', 'f3d4'],
  ['Bxc3', 'Te llevas al defensor de {e4}.', 'You take the {e4} defender.', 'c3b2'],
  'dxc3',
  ['Qxe4+', 'Recuperas el peón con jaque.', 'You win the pawn back with check.', 'e4e1'],
])
S('c-oo-re1', 1, 'bxc6', 'Cambia y enroca', 'Trades and castles', 'C', [
  ['O-O', 'Deja {e4}.', 'They leave {e4}.'],
  ['Nxe4', 'Lo tomas, como en la línea principal.', 'You take it, as in the main line.', 'e4f2'],
  ['Re1', 'Ataca el caballo.', 'They hit the knight.', 'e1e4'],
  ['Nd6', 'A la casilla de siempre.', 'To the usual square.', 'd6c4'],
])
S('c-d4', 3, 'bxc6', 'Cambia y abre con {d4}: error', 'Trades and opens with {d4}: a mistake', 'C', [
  ['d4', 'Abre el centro justo cuando tienes los dos alfiles.', 'They open the centre just when you have both bishops.', 'd4e5'],
  ['exd4', 'Tomas: peón de más por ahora.', 'You take: a pawn up for now.', 'd4d3'],
], bad)
S('c-h3', 3, 'bxc6', 'Cambia y {h3}', 'Trades and {h3}', 'C', [
  ['h3', 'Pierde un turno.', 'They lose a move.', 'h3g4'],
  ['Bd6', 'Defiendes {e5}: ahora {e4} sí está en peligro.', 'You defend {e5}: now {e4} is in real danger.', 'd6e5'],
])
S('c-qe2', 3, 'bxc6', 'Cambia y {Qe2}', 'Trades and {Qe2}', 'C', [
  ['Qe2', 'Defiende {e4}.', 'It defends {e4}.', 'e2e4'],
  ['Bg4', 'Clavas el caballo contra la dama.', 'You pin the knight to the queen.', 'g4f3'],
])

// ── 4.Cc3 ──
S('n-oo', 1, 'nc3', 'Defiende con {Nc3}', 'Defends with {Nc3}', 'P', [
  ['Nc3', 'Defiende {e4}: son los Cuatro Caballos.', 'It defends {e4}: this is the Four Knights.', 'c3e4'],
  ['Bb4', 'Haces lo mismo que él: aprietas a su caballo.', 'You do the same as they do: you press the knight.', 'b4c3'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['O-O', 'Tú también.', 'So do you.'],
  ['d3', 'Abre paso a su alfil.', 'They open the way for the bishop.', 'd3e4'],
  ['d6', 'Tú, igual.', 'You do likewise.', 'd6e5'],
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Bxc3', 'Cambias para que su caballo no llegue a {d5}.', 'You trade so the knight never reaches {d5}.', 'c3b2'],
  'bxc3',
  ['Qe7', 'Tu caballo irá a {d8} y {e6}, contra el alfil. Más, en «Contra la Vienesa».', 'Your knight will go to {d8} and {e6}, against the bishop. More in “Against the Vienna Game”.', 'c6d8'],
])
S('n-bxc6', 1, 'nc3', '{Nc3}, cambia y come en {e5}', '{Nc3}, trades and takes {e5}', 'N', [
  ['Bxc6', 'Quita al defensor de {e5}.', 'They remove the {e5} defender.', 'c6b7'],
  ['dxc6', 'Con el peón d.', 'With the d-pawn.', 'c6d5'],
  ['Nxe5', 'Come.', 'They take.', 'e5f7'],
  ['Qe7', 'Atacas el caballo y recuperarás {e4}.', 'You hit the knight and will win {e4}.', 'e7e5'],
])
S('n-bxc6-d3', 3, 'nc3', '{Nc3}, cambia y {d3}', '{Nc3}, trades and {d3}', 'NC', [
  ['d3', 'Refuerza {e4}.', 'They back up {e4}.', 'd3e4'],
  ['Qe7', 'Defiendes {e5}.', 'You defend {e5}.', 'e7e5'],
])
S('n-bxc6-oo', 3, 'nc3', '{Nc3}, cambia y enroca', '{Nc3}, trades and castles', 'NC', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['Bg4', 'Clavas el caballo que ataca {e5}.', 'You pin the knight that hits {e5}.', 'g4f3'],
])
S('n-d3', 2, 'nc3', '{Nc3} y {d3}', '{Nc3} and {d3}', 'N', [
  ['d3', 'Quita la presión de {e4}.', 'It eases the pressure on {e4}.', 'd3e4'],
  ['d6', 'Haces lo mismo.', 'You do the same.', 'd6e5'],
])
S('n-a3', 2, 'nc3', '{Nc3} y pregunta con {a3}', '{Nc3} and asks with {a3}', 'N', [
  ['a3', 'Te pregunta.', 'They ask the question.', 'a3b4'],
  ['Bxc3', 'Cambias: {e4} pierde a su defensor.', 'You trade: {e4} loses its defender.', 'c3b2'],
  'dxc3',
  ['d6', 'Defiendes {e5} y sigues sacando piezas.', 'You defend {e5} and keep developing.', 'd6e5'],
])
S('n-a3-bxc3', 3, 'nc3', '{Nc3}, {a3} y retoma con el peón b', '{Nc3}, {a3} and takes back with the b-pawn', 'N a3 Bxc3', [
  ['bxc3', 'Deja {e4} sin defensa.', 'It leaves {e4} undefended.', 'c3d4'],
  ['Nxe4', 'Lo tomas.', 'You take it.', 'e4c3'],
])
S('n-a3-bxc6', 3, 'nc3', '{Nc3}, {a3} y cambia él también', '{Nc3}, {a3} and trades too', 'N a3 Bxc3', [
  ['Bxc6', 'Cambia antes de retomar.', 'They trade before taking back.', 'c6b7'],
  ['dxc6', 'Retomas. {e4} sigue en el aire.', 'You take back. {e4} is still hanging.', 'c6d5'],
])

// ── Otras cuartas ──
S('d-oo', 2, 'otras', 'Abre con {d4} y enroca', 'Opens with {d4} and castles', 'P', [
  ['d4', 'Abre el centro.', 'They open the centre.', 'd4e5'],
  ['exd4', 'Tomas.', 'You take.', 'd4c3'],
  ['O-O', 'Enroca y deja el peón.', 'They castle and leave the pawn.'],
  ['a6', 'Preguntas al alfil.', 'You question the bishop.', 'a6b5'],
  ['Ba4', 'Se queda.', 'It stays.', 'a4c6'],
  ['Be7', 'Listo para enrocar.', 'Ready to castle.'],
])
S('d-e5', 2, 'otras', 'Abre con {d4} y empuja {e5}', 'Opens with {d4} and pushes {e5}', 'D', [
  ['e5', 'Echa a tu caballo.', 'They kick your knight.', 'e5f6'],
  ['Ne4', 'Al centro.', 'Into the centre.', 'e4f2'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['a6', 'Preguntas al alfil.', 'You question the bishop.', 'a6b5'],
  ['Ba4', 'Se queda.', 'It stays.', 'a4c6'],
  ['Nc5', 'Vas a por él.', 'You go after it.', 'c5a4'],
  ['Bxc6', 'Cambia.', 'They trade.', 'c6b7'],
  ['dxc6', 'Con el peón d.', 'With the d-pawn.', 'c6d5'],
  ['Nxd4', 'Recupera el peón.', 'They win the pawn back.', 'd4c6'],
  ['Ne6', 'Atacas su caballo del centro. Los dos alfiles son tuyos.', 'You hit the centre knight. Both bishops are yours.', 'e6d4'],
])
S('d-nxd4', 2, 'otras', 'Abre con {d4} y retoma', 'Opens with {d4} and takes back', 'D', [
  ['Nxd4', 'Retoma y deja {e4}.', 'They take back and leave {e4}.', 'd4c6'],
  ['Nxe4', 'Peón. Nadie lo defendía.', 'A pawn. Nobody was defending it.', 'e4f2'],
  'O-O',
  ['Nxd4', 'Cambias un caballo: menos peligro para tu rey.', 'You trade a knight: less danger for your king.', 'd4b5'],
])
S('d-bxc6', 3, 'otras', 'Abre con {d4}, cambia y retoma con la dama: error', 'Opens with {d4}, trades and the queen takes back: a mistake', 'D', [
  ['Bxc6', 'Cambia.', 'They trade.', 'c6b7'],
  ['dxc6', 'Con el peón d.', 'With the d-pawn.', 'c6d5'],
  ['Qxd4', 'Retoma, pero deja {e4}.', 'They take back but leave {e4}.', 'd4f6'],
  ['Qxd4', 'Cambias damas…', 'You trade queens…', 'd4b2'],
  'Nxd4',
  ['Nxe4', '…y te llevas {e4}.', '…and you win {e4}.', 'e4f2'],
], { mistake: 2 })
S('d-bxc6-nxd4', 3, 'otras', 'Abre con {d4}, cambia y el caballo a {d4}: error', 'Opens with {d4}, trades and the knight to {d4}: a mistake', 'D Bxc6 dxc6', [
  ['Nxd4', 'Retoma con el caballo.', 'The knight takes back.', 'd4c6'],
  ['Bc5', 'Atacas el caballo. {e4} también caerá.', 'You hit the knight. {e4} is about to fall too.', 'c5d4'],
], bad)
S('p-qe2', 2, 'otras', 'Defiende con {Qe2}', 'Defends with {Qe2}', 'P', [
  ['Qe2', 'Defiende {e4} con la dama.', 'The queen defends {e4}.', 'e2e4'],
  ['Bc5', 'Alfil activo, como contra {d3}.', 'An active bishop, just as against {d3}.', 'c5f2'],
  ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'O-O',
  ['d6', 'Los mismos pasos de siempre.', 'The same steps as always.', 'd6e5'],
])
S('p-qe2-bxc6', 3, 'otras', '{Qe2}, cambia y come en {e5}', '{Qe2}, trades and takes {e5}', 'P Qe2 Bc5', [
  ['Bxc6', 'Cambia.', 'They trade.', 'c6b7'],
  ['bxc6', 'Aquí, con el peón b: su dama defiende {f2} y {e4}, y {Qd4} no gana nada.', 'Here, with the b-pawn: their queen defends {f2} and {e4}, so {Qd4} wins nothing.', 'c6d5'],
  ['Nxe5', 'Come el peón.', 'They take the pawn.', 'e5f7'],
  ['O-O', 'Enrocas: {Re8} y {Qe7} atacarán la columna.', 'You castle: {Re8} and {Qe7} will work on the file.', 'f8e8'],
])
S('p-qe2-oo', 3, 'otras', '{Qe2} y enroca', '{Qe2} and castles', 'P Qe2 Bc5', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['O-O', 'Tú también.', 'So do you.'],
])
S('p-qe2-d3', 3, 'otras', '{Qe2} y {d3}', '{Qe2} and {d3}', 'P Qe2 Bc5', [
  ['d3', 'Doble defensa de {e4}.', 'A double defence of {e4}.', 'd3e4'],
  ['O-O', 'Enrocas. {d5} golpeará el centro.', 'You castle. {d5} will strike in the centre.', 'd7d5'],
])
S('p-c3', 2, 'otras', 'Olvida {e4} y juega {c3}', 'Forgets {e4} and plays {c3}', 'P', [
  ['c3', 'Prepara {d4} sin defender {e4}.', 'They prepare {d4} without defending {e4}.', 'c3d4'],
  ['Nxe4', 'Lo tomas.', 'You take it.', 'e4f2'],
  ['Qe2', 'Ataca el caballo.', 'They hit the knight.', 'e2e4'],
  ['Nd6', 'La casilla de siempre: atacas el alfil.', 'The usual square: you hit the bishop.', 'd6b5'],
])
S('p-c3-oo', 3, 'otras', '{c3} y enroca', '{c3} and castles', 'P c3 Nxe4', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['Nd6', 'No esperes a que lo echen.', 'Do not wait to be kicked.', 'd6b5'],
])
S('p-c3-d3', 3, 'otras', '{c3} y {d3}', '{c3} and {d3}', 'P c3 Nxe4', [
  ['d3', 'Echa al caballo.', 'They kick the knight.', 'd3e4'],
  ['Nd6', 'A {d6}.', 'To {d6}.', 'd6b5'],
])
S('p-nxe5', 1, 'otras', 'Come {e5} sin cambiar: error', 'Takes {e5} without trading: a mistake', 'P', [
  ['Nxe5', 'Olvida que tu caballo lo defiende.', 'They forget your knight defends it.', 'e5f7'],
  ['Nxe5', 'Caballo gratis.', 'A free knight.', 'e5f3'],
  ['d4', 'Ataca el tuyo.', 'They hit yours.', 'd4e5'],
  ['Ng6', 'Lo apartas. Pieza por un peón.', 'You move it away. A piece for a pawn.', 'g6f4'],
], bad)
S('p-ng5', 3, 'otras', 'Ataca {f7} con {Ng5}: error', 'Goes for {f7} with {Ng5}: a mistake', 'P', [
  ['Ng5', 'Con el alfil en {b5}, {f7} no peligra.', 'With the bishop on {b5}, {f7} is in no danger.', 'g5f7'],
  ['Nd4', 'Atacas el alfil y ocupas el centro.', 'You hit the bishop and take the centre.', 'd4b5'],
], bad)
S('p-bc4', 3, 'otras', 'El alfil vuelve a {c4}: error', 'The bishop goes back to {c4}: a mistake', 'P', [
  ['Bc4', 'La Italiana con un turno menos.', 'An Italian with a move less.', 'c4f7'],
  ['Nxe4', 'Lo aprovechas: peón.', 'You use it: a pawn.', 'e4f2'],
], bad)
S('p-c4', 3, 'otras', 'Encierra su alfil con {c4}', 'Shuts in the bishop with {c4}', 'P', [
  ['c4', 'No defiende {e4}.', 'It does not defend {e4}.', 'c4d5'],
  ['Nxe4', 'Peón.', 'A pawn.', 'e4f2'],
])

// ── No juega la Española ──
S('a-italiana', 1, 'antes', 'La Italiana: {Bc4}', 'The Italian: {Bc4}', 'e4 e5 Nf3 Nc6', [
  ['Bc4', 'La Italiana: mira a {f7}.', 'The Italian: it eyes {f7}.', 'c4f7'],
  ['Nf6', 'La misma jugada: atacas {e4}. Sigue en «Dos Caballos».', 'The same move: you hit {e4}. It goes on in “Two Knights Defense”.', 'f6e4'],
])
S('a-d4-nxc6', 2, 'antes', 'La Escocesa y cambia en {c6}', 'The Scotch, trading on {c6}', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6', [
  ['Nxc6', 'Cambia caballos.', 'They trade knights.', 'c6d8'],
  ['bxc6', 'Con el peón b, hacia el centro.', 'With the b-pawn, towards the centre.', 'c6d5'],
  ['e5', 'Echa a tu caballo.', 'They kick your knight.', 'e5f6'],
  ['Qe7', 'Clavas ese peón: no puede comer.', 'You pin that pawn: it cannot take.', 'e7e5'],
  ['Qe2', 'Lo defiende y quita la clavada.', 'It defends and breaks the pin.', 'e2e5'],
  ['Nd5', 'Al centro.', 'Into the centre.', 'd5f4'],
  ['c4', 'Lo echa.', 'They kick it.', 'c4d5'],
  ['Nb6', 'Se aparta. {d6} atacará su peón de {e5}.', 'It steps aside. {d6} will hit the {e5} pawn.', 'd7d6'],
])
beforeSpanish(api, 'antes', true)

// ── Planes ──
P('cambios', 1, 'Tras recuperar él el peón: libera tus piezas', 'After they win the pawn back: free your pieces', 'RO', [
  ['Bf6', 'Ataca la torre.', 'It hits the rook.'],
  ['b6', 'Paso al otro alfil.', 'Way for the other bishop.'],
  ['Bb7', 'A la gran diagonal.', 'Onto the long diagonal.'],
  ['Re8', 'Torre a la columna abierta.', 'Rook to the open file.'],
], 'No tienes debilidades. Cambia piezas sin miedo y llega a un final igualado.', 'You have no weaknesses. Trade pieces without fear and reach a level endgame.')
P('final-plan', 2, 'El final berlinés: tu rey y tus alfiles', 'The Berlin endgame: king and bishops', 'GK Nc3 Ke8 h3 h5', [
  ['Bd7', 'Sales de {c8} y preparas {Rd8}.', 'You leave {c8} and prepare {Rd8}.'],
  ['Rd8', 'Torre a la columna abierta.', 'Rook to the open file.'],
  ['Be7', 'El otro alfil, junto al rey.', 'The other bishop, next to the king.'],
  ['c5', 'Le quitas {d4} al caballo.', 'You take {d4} away from the knight.'],
], 'Él tiene un peón más en el flanco de rey. Bloquéalo en las casillas claras, con {Be6} y el caballo.', 'They have an extra kingside pawn. Block it on the light squares, with {Be6} and the knight.')
P('d3-plan', 1, 'Contra {d3}: golpea con {d5}', 'Against {d3}: strike with {d5}', 'TCO h3 a6 Ba4 Ba7 Re1 Ne7 Nbd2 Ng6', [
  ['c6', 'Cierras el paso al alfil y apoyas {d5}.', 'You shut the bishop out and support {d5}.'],
  ['Re8', 'Torre detrás de {e5}.', 'Rook behind {e5}.'],
  ['h6', 'Nada en {g5}.', 'Nothing on {g5}.'],
  ['d5', 'El golpe: el centro es tuyo.', 'The strike: the centre is yours.'],
], 'Haz {d5} cuando {e5} esté bien defendido.', 'Play {d5} once {e5} is well defended.')
P('alfiles', 2, 'Tienes los dos alfiles: abre el juego', 'You have both bishops: open the game', 'CD O-O O-O', [
  ['Re8', 'Torre detrás de {e5}.', 'Rook behind {e5}.'],
  ['Nd7', 'El caballo busca {c5} o {f8}.', 'The knight looks for {c5} or {f8}.'],
  ['c5', 'Le quitas {d4}.', 'You take {d4} away.'],
  ['Nf8', 'Y de ahí, a {e6} o a {g6}.', 'And from there to {e6} or {g6}.'],
], 'Con sitio, tus alfiles valen más que sus caballos. No los cambies sin motivo.', 'With room, your bishops are better than knights. Do not trade them without a reason.')

// ── Lo que no debes hacer ──
V('descubierto', 1, 'Comer el alfil con la columna abierta', 'Taking the bishop with the file open', 'R Nxe5', 'Nxb5', 'Nxc6+', 'Al apartarse el caballo, la torre da jaque, y él come tu dama.', 'When the knight moves away, the rook gives check, and it takes your queen next.', 'Be7', 'Primero tapa la columna. El alfil no se escapa.', 'Block the file first. The bishop is not running away.')
V('d5-defiende', 1, 'Defender el caballo con {d5}', 'Defending the knight with {d5}', 'X Re1', 'd5', 'd3', 'Tu caballo está clavado delante del rey: lo pierdes.', 'Your knight is pinned in front of the king: you lose it.', 'Nd6', 'A {d6}, siempre: se salva y ataca el alfil.', 'To {d6}, always: it is safe and hits the bishop.')
V('bxc6-d3', 2, 'Retomar con el peón que no es', 'Taking back with the wrong pawn', 'T Bxc6', 'bxc6', 'Nxe5', 'Pierdes {e5}: tu dama no puede ir a {d4}.', 'You lose {e5}: your queen cannot get to {d4}.', 'dxc6', 'Con el peón d, {e5} se defiende solo gracias a {Qd4}.', 'With the d-pawn, {Qd4} protects {e5} for you.')
V('bxc6-final', 2, 'En el final, retomar con el peón b', 'In the endgame, taking back with the b-pawn', 'F Bxc6', 'bxc6', 'dxe5', 'Tu caballo solo puede ir a {b7} o a {e4}, y tu alfil sigue encerrado.', 'Your knight can only go to {b7} or {e4}, and your bishop is still shut in.', 'dxc6', 'Con el peón d: tu alfil sale y el caballo tiene {f5}.', 'With the d-pawn: your bishop comes out and the knight has {f5}.')

// ── Partidas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('OPU19aYh', source('OPU19aYh'),
  'e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O Re8 Re1 a6 Ba4 b5 Bb3 d6 Bg5 Be6 Nbd2 h6 Bh4 Bxb3 axb3 Nb8 h3 Nbd7 Nh2 Qe7 Ndf1 Bb6 Ne3 Qe6 b4 a5 bxa5 Bxa5 Nhg4 Bb6 Bxf6 Nxf6 Nxf6+ Qxf6 Qg4 Bxe3 fxe3 Qe7 Rf1 c5 Kh2 c4 d4 Rxa1 Rxa1 Qb7 Rd1 Qc6 Qf5 exd4 Rxd4 Re5 Qf3 Qc7 Kh1 Qe7 Qg4 Kh7 Qf4 g6 Kh2 Kg7 Qf3 Re6 Qg3 Rxe4 Qxd6 Rxe3 Qxe7 Rxe7 Rd5 Rb7 Rd6 f6 h4 Kf7 h5 gxh5 Rd5 Kg6 Kg3 Rb6 Rc5 f5 Kh4 Re6 Rxb5 Re4+ Kh3 Kg5 Rb8 h4 Rg8+ Kh5 Rf8 Rf4 Rc8 Rg4 Rf8 Rg3+ Kh2 Kg5 Rg8+ Kf4 Rc8 Ke3 Rxc4 f4 Ra4 h3 gxh3 Rg6 c4 f3 Ra3+ Ke2 b4 f2 Ra2+ Kf3 Ra3+ Kf4 Ra8 Rg1',
  'Viswanathan Anand', 'Magnus Carlsen', ['Chennai', 'Chennai'], 2013, '0-1', ['Mundial, sexta partida. Carlsen no arriesga nada y gana con un peón de más al final.', 'World Championship, game six. Carlsen risks nothing and wins with an extra pawn in the end.'], [
    [10, 'Las jugadas de la guía: alfil a {c5} y enroque.', 'The guide’s moves: bishop to {c5} and castling.', 'c5f2'],
    [24, 'Cambia el alfil que miraba a {f7}.', 'Black trades off the bishop that eyed {f7}.'],
    [62, 'La torre ataca la dama y mira a {e4}.', 'The rook hits the queen and eyes {e4}.', 'e5f5'],
    [76, 'Cae {e4}. Si toman la torre, retoma la dama.', '{e4} falls. If White takes the rook, the queen takes back.', 'e7e4'],
    [77, 'La dama toma en {d6}. ¿Cómo sales con un peón de más?', 'The queen takes on {d6}. How do you come out a pawn up?', { ask: true }],
    [78, 'Cae {e3}. Se cambian las damas y queda un peón de más.', '{e3} falls. Queens come off and Black is a pawn up.', 'e3c3'],
    [118, 'El rey ayuda a su peón: aquí es una pieza más.', 'The king helps the pawn: here it is one more piece.', 'f4f3'],
    [120, 'El peón h se entrega para que el otro corra.', 'The h-pawn gives itself up so the other one can run.', 'h3g2'],
    [127, 'Empuja su peón y es un error. ¿Y tú?', 'White pushes a pawn, and it is a mistake. What about you?', trap],
    [128, 'A una casilla de ser dama.', 'One square away from queening.', 'f2f1'],
    [134, 'Si el rey toma la torre, el peón come y es dama. Las blancas se rinden.', 'If the king takes the rook, the pawn captures and queens. White resigns.', 'f2f1'],
  ])
J('30kbcIxa', source('30kbcIxa'),
  'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 h3 Ke8 Nc3 h5 Rd1 Be7 g3 b6 a4 Bb7 a5 c5 Nd5 Bd8 Bg5 Rf8 c4 Bxd5 Rxd5 Bxg5 Nxg5 Ke7 Kg2 Nd4 Rd1 Rad8 Nf3 c6 Rxd8 Rxd8 Ng5 b5 cxb5 cxb5 Ne4 Nc6 Rxd8 Kxd8 e6 fxe6 Nxc5 Ke7 Nb3 Kd6 Kf3 Kd5 Kf4 Kc4 Nc1 Nxa5 Kg5 Nb3 Ne2 b4 Kxh5 a5',
  'Michael Adams', 'Viswanathan Anand', ['Londres', 'London'], 2014, '0-1', ['El final berlinés también se gana: Anand entra con el rey y corona en el otro lado.', 'The Berlin endgame can be won too: Anand walks in with his king and queens on the other side.'], [
    [20, 'La posición de la guía: rey en {e8} y {h5} contra {g4}.', 'The guide’s position: king on {e8} and {h5} against {g4}.', 'h5g4'],
    [26, 'El alfil, a la gran diagonal: {c5} se la abrirá.', 'The bishop takes the long diagonal: {c5} will open it.', 'c6c5'],
    [40, 'El caballo, al centro, apoyado por {c5}.', 'The knight goes to the centre, backed by {c5}.', 'c5d4'],
    [48, 'Los peones de dama se ponen en marcha.', 'The queenside pawns start rolling.', 'b5c4'],
    [62, 'Sin damas, el rey es una pieza de ataque.', 'With queens off, the king is an attacking piece.', 'd5c4'],
    [63, 'El rey blanco se va al otro lado, y es un error. ¿Y el tuyo?', 'The white king heads the other way, and it is a mistake. What about yours?', trap],
    [64, 'El rey entra y ataca el caballo.', 'The king walks in and hits the knight.', 'c4b3'],
    [66, 'Cae {a5}. Dos peones libres para correr.', '{a5} falls. Two pawns are free to run.', 'b5b4'],
    [69, 'El caballo quiere volver y es un error. ¿Qué peón avanzas?', 'The knight wants to come back, and it is a mistake. Which pawn do you push?', trap],
    [70, 'Le quita {c3} al caballo.', 'It takes {c3} away from the knight.', 'b4c3'],
    [72, 'El peón a corre y nadie llega a pararlo. Las blancas se rinden.', 'The a-pawn runs and nobody can stop it in time. White resigns.', 'a5a4'],
  ])
J('c2dUWsUL', source('c2dUWsUL'),
  'e4 e5 Nf3 Nc6 Bb5 Nf6 Bxc6 dxc6 d3 Bd6 Nbd2 Bg4 h3 Bh5 Nc4 Nd7 Ne3 Nf8 Nf5 Ne6 g4 Bg6 Be3 c5 c3 Qd7 Qc2 O-O-O O-O-O f6 Kb1 Kb8 d4 cxd4 cxd4 exd4 N3xd4 Nxd4 Rxd4 Bxf5 exf5 h5 Rhd1 hxg4 hxg4 Qe7 Qa4 b6 Qc6 Be5 Rd7 Rxd7 Rxd7 Qb4 Bd4 Bd6 Qe4 Qa4',
  'Hikaru Nakamura', 'Magnus Carlsen', ['Internet', 'Online'], 2020, '0-1', ['Final del Tour de Carlsen. Nakamura cambia en {c6} y Carlsen ataca al rey por las casillas negras.', 'Carlsen Tour Final. Nakamura trades on {c6}, and Carlsen goes for the king on the dark squares.'], [
    [10, 'La posición de la guía: el alfil defiende {e5}.', 'The guide’s position: the bishop defends {e5}.', 'd6e5'],
    [16, 'El caballo empieza un viaje: {f8} y {e6}.', 'The knight starts a trip: {f8} and {e6}.', 'd7f8'],
    [20, 'Llega. Desde aquí vigila {d4}.', 'It arrives. From here it watches {d4}.', 'e6d4'],
    [28, 'Enroca por el lado de dama.', 'Black castles queenside.'],
    [42, 'Abre la columna h para la torre.', 'Opening the h-file for the rook.', 'h5g4'],
    [50, 'El alfil ataca la torre. Detrás está {b2}, junto al rey.', 'The bishop hits the rook. Behind it is {b2}, next to the king.', 'e5d4'],
    [53, 'La torre ataca tu dama y es un error. ¿Adónde la llevas?', 'The rook hits your queen, and it is a mistake. Where do you take it?', trap],
    [54, 'Se salva y amenaza mate en {b2}.', 'It escapes and threatens mate on {b2}.', 'b4b2'],
    [57, 'La dama se pone en {e4} y es un error. ¿Qué amenazas a la vez?', 'The queen goes to {e4}, and it is a mistake. What double threat do you have?', trap],
    [58, 'Mate en {d1} y la torre de {d7}: no se para todo. Las blancas se rinden.', 'Mate on {d1} and the {d7} rook: White cannot stop both. White resigns.', 'a4d7'],
  ])

save(
  {
    id: 'berlinesa', eco: 'C65', color: 'black', start: 'P', reachFrom: 2, name: ['Española: Berlinesa', 'Ruy Lopez: Berlin'],
    lead: ['Contra la Española: atacas {e4} con el otro caballo. Si él enroca, te lo comes y vuelves a {d6}.', 'Against the Ruy Lopez: you hit {e4} with the other knight. If they castle, you take it and go back to {d6}.'],
    honest: ['Es muy sólida: quedas igualado con pocas jugadas que aprender. A cambio, muchas partidas se cambian pronto y es difícil ganar rápido.', 'It is very solid: you reach equality with few moves to learn. In return, pieces often come off early and quick wins are rare.'],
  },
  [['oo', 'Enroca y te deja {e4}', 'Castles and leaves you {e4}'], ['d3', 'La tranquila: {d3}', 'The quiet one: {d3}'], ['bxc6', 'Cambia en {c6}', 'Trades on {c6}'], ['nc3', 'Defiende con {Nc3}', 'Defends with {Nc3}'], ['final', 'El final berlinés: {d4}', 'The Berlin endgame: {d4}'], ['otras', 'Otras jugadas', 'Other moves'], ['antes', 'No juega la Española', 'Does not play the Ruy Lopez']],
)
