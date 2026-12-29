// Contra la Nimzoindia (1.d4 Cf6 2.c4 e6 3.Cc3 Ab4), con blancas y 4.e3, como n4-w-nimzo. node scripts/guides/contra-nimzo.mjs
import { maker } from './maker.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['MA', 'M Nc6 a3'],
  ['M', 'K c5 O-O'],
  ['K', 'R d5 Nf3'],
  ['RC', 'R c5 Nf3'],
  ['R', 'W O-O Bd3'],
  ['HN', 'H Nc6 Nf3'],
  ['H', 'W c5 Bd3'],
  ['BB', 'B Bb7 Nf3'],
  ['B', 'W b6 Bd3'],
  ['CB', 'CA Bxc3+ bxc3'],
  ['CA', 'W d5 a3'],

  ['X', 'W Bxc3+ bxc3'],
  ['SE', 'W Ne4 Qc2'],
  ['W', 'F Bb4 e3'],
  ['F', 'd4 Nf6 c4 e6 Nc3'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── 4…O-O y 5…d5 ──
S('principal', 1, 'oo', 'Contra la Nimzoindia, de principio a fin', 'Against the Nimzo-Indian, from start to finish', '', [
  ['d4', 'Ocupas el centro.', 'You take the centre.'],
  ['Nf6', 'Frena {e4}.', 'They hold back {e4}.', 'f6e4'],
  ['c4', 'Ganas espacio.', 'You gain space.', 'c4d5'],
  ['e6', 'Abre paso a su alfil.', 'They open the way for the bishop.', 'f8b4'],
  ['Nc3', 'Preparas {e4}.', 'You prepare {e4}.', 'c3e4'],
  ['Bb4', 'La Nimzoindia: clava tu caballo para que no juegues {e4}.', 'The Nimzo-Indian: they pin your knight to stop {e4}.', 'b4c3'],
  ['e3', 'Con calma: abres paso a tu alfil y {c4} queda defendido.', 'No rush: you free your bishop, and {c4} is defended.', 'f1c4'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['Bd3', 'Tu alfil mira a su rey y apoya {e4}.', 'Your bishop eyes the king and supports {e4}.', 'd3h7'],
  ['d5', 'Golpea en el centro.', 'They strike in the centre.', 'd5c4'],
  ['Nf3', 'Desarrollas y preparas el enroque.', 'You develop and get ready to castle.', 'f3e5'],
  ['c5', 'Otro golpe, por el otro lado.', 'Another strike, from the other side.', 'c5d4'],
  ['O-O', 'Rey a salvo antes de que se abra el centro.', 'King safe before the centre opens.'],
  ['Nc6', 'Más presión sobre {d4}.', 'More pressure on {d4}.', 'c6d4'],
  ['a3', 'Preguntas al alfil: o cambia, o pierde tiempo.', 'You question the bishop: it trades or loses time.', 'a3b4'],
  ['Bxc3', 'Cambia.', 'They trade.'],
  ['bxc3', 'Tienes la pareja de alfiles, y {d4} bien sostenido.', 'You have both bishops, and {d4} is well supported.', 'c3d4'],
  ['dxc4', 'Hace mover a tu alfil otra vez.', 'They make your bishop move again.'],
  ['Bxc4', 'Retomas.', 'You take back.', 'c4e6'],
  ['Qc7', 'Prepara {e5}.', 'They prepare {e5}.', 'e6e5'],
  ['Bd3', 'Vuelves a apoyar {e4}.', 'You go back to support {e4}.', 'd3e4'],
  ['e5', 'Su golpe.', 'Their strike.', 'e5d4'],
  ['Qc2', 'Dama y alfil juntos, hacia {h7} y {e4}. Avanzar {e4} es tu plan.', 'Queen and bishop together, towards {h7} and {e4}. Pushing {e4} is your plan.', 'd3h7'],
])
S('m-b6', 2, 'oo', 'La principal, con …{b6} tras el cambio', 'The main line, with …{b6} after the trade', 'MA Bxc3 bxc3', [
  ['b6', 'Prepara sacar el alfil.', 'They prepare to bring the bishop out.', 'c8b7'],
  ['cxd5', 'Aclaras el centro: tus peones de {c3} y {d4} quedan juntos.', 'You clear the centre: your {c3} and {d4} pawns stand together.'],
])
S('m-qc7', 2, 'oo', 'La principal, con …{Qc7} pronto', 'The main line, with an early …{Qc7}', 'MA Bxc3 bxc3', [
  ['Qc7', 'La dama antes que nada.', 'The queen comes first.', 'e6e5'],
  ['cxd5', 'Cambias y ya no hay peón que atacar en {c4}.', 'You trade, and there is no {c4} pawn left to hit.'],
])
S('m-ba5', 2, 'oo', 'La principal, y guarda el alfil en {a5}', 'The main line, keeping the bishop on {a5}', 'MA', [
  ['Ba5', 'No quiere darte los dos alfiles.', 'They do not want to give you both bishops.', 'a5c3'],
  ['cxd5', 'Cambias.', 'You trade.'],
  'exd5',
  ['dxc5', 'Un peón de más: le costará recuperarlo.', 'A pawn up: winning it back will cost them.'],
])
S('m-a3-cxd4', 3, 'oo', 'La principal, y contesta con …{cxd4}', 'The main line, answered with …{cxd4}', 'MA', [
  ['cxd4', 'No salva el alfil: toma en el centro.', 'The bishop is left there: they take in the centre.', 'd4c3'],
  ['axb4', 'Tomas el alfil.', 'You take the bishop.'],
  'dxc3',
  ['bxc3', 'Pieza por pieza, y con tus dos alfiles.', 'A piece for a piece, and you keep both bishops.'],
])
S('m-a3-dxc4', 2, 'oo', 'La principal, y contesta con …{dxc4}', 'The main line, answered with …{dxc4}', 'MA', [
  ['dxc4', 'Toma antes de decidir con el alfil.', 'They take before deciding on the bishop.', 'c4d3'],
  ['Bxc4', 'Retomas, y su alfil sigue atacado… por tu peón.', 'You take back, and their bishop is still hit by your pawn.', 'a3b4'],
])
S('m-dxc4', 1, 'oo', 'Cambia en {c4} y saca los caballos', 'They trade on {c4} and develop', 'M', [
  ['dxc4', 'Espera a que tu alfil haya movido.', 'They waited until your bishop had moved.', 'c4d3'],
  ['Bxc4', 'Retomas.', 'You take back.', 'c4e6'],
  ['Nbd7', 'Tranquilo.', 'Quiet.', 'd7f6'],
  ['Qe2', 'La dama apoya {e4} y deja sitio a la torre.', 'The queen supports {e4} and makes room for the rook.', 'e3e4'],
  'b6',
  ['Rd1', 'La torre, frente a su dama.', 'The rook faces the queen.', 'd1d4'],
])
S('m-karpov', 1, 'oo', 'Te deja un peón solo en {d4}', 'They leave you a lone {d4} pawn', 'M dxc4 Bxc4', [
  ['cxd4', 'Cambia peones.', 'They trade pawns.'],
  ['exd4', 'Tu peón queda sin compañeros al lado, pero te da espacio y {e5}.', 'Your pawn has no neighbours, but it gives you space and {e5}.', 'd4e5'],
  ['b6', 'Alfil a {b7}, frente a tu peón.', 'Bishop to {b7}, facing your pawn.', 'c8b7'],
  ['Bg5', 'Clavas al defensor de su rey. Con peón solo, ataca: no te cambies todo.', 'You pin the king’s defender. With a lone pawn, attack: do not trade everything.', 'g5f6'],
])
S('m-dxc4-nc6', 2, 'oo', 'Cambia en {c4} y …{Nc6}', 'They trade on {c4} and play …{Nc6}', 'M dxc4 Bxc4', [
  ['Nc6', 'Ataca {d4}.', 'They hit {d4}.', 'c6d4'],
  ['a3', 'La pregunta de siempre.', 'The usual question.', 'a3b4'],
])
S('m-cxd4', 1, 'oo', 'Primero cambia en {d4}', 'They trade on {d4} first', 'M', [
  ['cxd4', 'Cambia peones.', 'They trade pawns.'],
  ['exd4', 'Retomas y tu alfil de {c1} despierta.', 'You take back, and your {c1} bishop wakes up.', 'c1g5'],
  'dxc4',
  ['Bxc4', 'La misma posición, por otro orden.', 'The same position by another order.', 'c4e6'],
])
S('m-b6-pronto', 2, 'oo', 'Juega …{b6} con todo tenso', 'They play …{b6} with everything tense', 'M', [
  ['b6', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
  ['cxd5', 'Cierras la diagonal de ese alfil.', 'You close that bishop’s diagonal.'],
  'exd5',
  ['dxc5', 'Y le dejas peones sueltos en el centro.', 'And you leave them loose centre pawns.'],
])
S('m-nbd7', 3, 'oo', 'Juega …{Nbd7}', 'They play …{Nbd7}', 'M', [
  ['Nbd7', 'Sólido.', 'Solid.', 'd7c5'],
  ['cxd5', 'Aclaras el centro.', 'You clear the centre.'],
])
S('k-b6', 2, 'oo', 'Enroque, …{d5} y …{b6}', 'Castling, …{d5} and …{b6}', 'K', [
  ['b6', 'Alfil a la gran diagonal.', 'Bishop to the long diagonal.', 'c8b7'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bb7',
  ['cxd5', 'Cierras su diagonal.', 'You close the diagonal.'],
  'exd5',
  ['a3', 'Y preguntas al otro alfil.', 'And you question the other bishop.', 'a3b4'],
])
S('k-dxc4', 2, 'oo', 'Enroque y …{dxc4} enseguida', 'Castling and an instant …{dxc4}', 'K', [
  ['dxc4', 'Toma pronto.', 'They take early.', 'c4d3'],
  ['Bxc4', 'Retomas con una pieza ya colocada.', 'You take back with a well-placed piece.', 'c4e6'],
])
S('k-nbd7', 2, 'oo', 'Enroque, …{d5} y …{Nbd7}', 'Castling, …{d5} and …{Nbd7}', 'K', [
  ['Nbd7', 'Sin prisa.', 'No rush.', 'd7f6'],
  ['O-O', 'Tú tampoco: enrocas.', 'No rush for you either: you castle.'],
])
S('k-bxc3', 2, 'oo', 'Enroque, …{d5} y cambia en {c3}', 'Castling, …{d5} and a trade on {c3}', 'K', [
  ['Bxc3+', 'Cambia sin que le preguntes.', 'They trade without being asked.'],
  ['bxc3', 'Has ahorrado {a3}, y los dos alfiles son tuyos.', 'You saved {a3}, and both bishops are yours.', 'c3d4'],
])
S('k-nc6', 1, 'oo', 'Enroque, …{d5} y …{Nc6}', 'Castling, …{d5} and …{Nc6}', 'K', [
  ['Nc6', 'Tapa su propio peón c.', 'They block their own c-pawn.', 'c6d4'],
  ['O-O', 'Rey a salvo. Luego {a3}.', 'King safe. {a3} comes next.', 'a2a3'],
])

// ── 4…O-O y otra quinta ──
S('r-c5', 1, 'oo5', 'Enroque y …{c5} primero', 'Castling and …{c5} first', 'R', [
  ['c5', 'El peón c antes que el d.', 'The c-pawn before the d-pawn.', 'c5d4'],
  ['Nf3', 'Defiendes {d4}.', 'You defend {d4}.', 'f3d4'],
  'd5',
  ['O-O', 'Y ya estás en la principal.', 'And you are in the main line.'],
])
S('r-c5-nc6', 1, 'oo5', 'Enroque, …{c5} y …{Nc6}', 'Castling, …{c5} and …{Nc6}', 'RC', [
  ['Nc6', 'Más presión sobre {d4}.', 'More pressure on {d4}.', 'c6d4'],
  ['O-O', 'Enrocas: {d4} aguanta.', 'You castle: {d4} holds.'],
])
S('r-c5-cxd4', 2, 'oo5', 'Enroque, …{c5} y cambia en {d4}', 'Castling, …{c5} and a trade on {d4}', 'RC', [
  ['cxd4', 'Cambia peones.', 'They trade pawns.'],
  ['exd4', 'Con el peón: tienes más centro y tu alfil de {c1} sale.', 'With the pawn: more centre, and your {c1} bishop can come out.', 'c1g5'],
])
S('r-c5-b6', 3, 'oo5', 'Enroque, …{c5} y …{b6}', 'Castling, …{c5} and …{b6}', 'RC', [
  ['b6', 'Prepara {Bb7}.', 'They prepare {Bb7}.', 'c8b7'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('r-c5-bxc3', 2, 'oo5', 'Enroque, …{c5} y cambia en {c3}', 'Castling, …{c5} and a trade on {c3}', 'RC', [
  ['Bxc3+', 'Cambia.', 'They trade.'],
  ['bxc3', 'Dos alfiles y un centro fuerte. {e4} es tu sueño.', 'Two bishops and a strong centre. {e4} is your dream.', 'e3e4'],
])
S('r-b6', 1, 'oo5', 'Enroque y …{b6}', 'Castling and …{b6}', 'R', [
  ['b6', 'Quiere vigilar {e4} desde {b7}.', 'They want to watch {e4} from {b7}.', 'c8b7'],
  ['Nf3', 'Desarrollas.', 'You develop.', 'f3e5'],
  'Bb7',
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('r-d6', 1, 'oo5', 'Enroque y …{d6}', 'Castling and …{d6}', 'R', [
  ['d6', 'Prepara {e5}.', 'They prepare {e5}.', 'e6e5'],
  ['Ne2', 'El caballo aquí: su avance {e5} no lo molestará, y defiende {c3}.', 'The knight goes here: the {e5} push will not bother it, and it defends {c3}.', 'e2c3'],
])
S('r-bxc3', 2, 'oo5', 'Enroque y cambia en {c3}: …{d5}', 'Castling and a trade on {c3}: …{d5}', 'R Bxc3+ bxc3', [
  ['d5', 'Golpea el centro.', 'They hit the centre.', 'd5c4'],
  ['Nf3', 'Desarrollas. Los dos alfiles ya son tuyos.', 'You develop. Both bishops are already yours.', 'f3e5'],
])
S('r-bxc3-d6', 2, 'oo5', 'Enroque y cambia en {c3}: …{d6}', 'Castling and a trade on {c3}: …{d6}', 'R', [
  ['Bxc3+', 'Cambia.', 'They trade.'],
  ['bxc3', 'Peones doblados, sí, pero dos alfiles y más centro.', 'Doubled pawns, yes, but two bishops and more centre.', 'c3d4'],
  ['d6', 'Prepara {e5}.', 'They prepare {e5}.', 'e6e5'],
  ['Ne2', 'Fuera del alcance de {e5} y {e4}.', 'Out of reach of {e5} and {e4}.', 'e2g3'],
])
S('r-re8', 3, 'oo5', 'Enroque y …{Re8}', 'Castling and …{Re8}', 'R', [
  ['Re8', 'Una jugada de espera.', 'A waiting move.', 'e8e6'],
  ['Nf3', 'Tú, a desarrollar.', 'You just develop.', 'f3e5'],
])
S('r-h6', 3, 'oo5', 'Enroque y …{h6}', 'Castling and …{h6}', 'R', [
  ['h6', 'Gasta un turno por miedo a {g5}.', 'They spend a move worrying about {g5}.', 'h6g5'],
  ['Nf3', 'Desarrollas.', 'You develop.', 'f3e5'],
])
S('r-nc6', 2, 'oo5', 'Enroque y …{Nc6}', 'Castling and …{Nc6}', 'R', [
  ['Nc6', 'Mira a {d4} y a {e5}.', 'It eyes {d4} and {e5}.', 'c6d4'],
  ['Nf3', 'Defiendes {d4} y frenas {e5}.', 'You defend {d4} and hold back {e5}.', 'f3e5'],
])

// ── 4…c5 ──
S('h-principal', 1, 'c5', 'Ataca con …{c5}', 'They hit with …{c5}', 'W', [
  ['c5', 'Golpea {d4} sin enrocar.', 'They hit {d4} before castling.', 'c5d4'],
  ['Bd3', 'Desarrollas: {d4} está bien defendido.', 'You develop: {d4} is well defended.', 'd3h7'],
  'Nc6',
  ['Nf3', 'Otro defensor.', 'One more defender.', 'f3d4'],
  ['Bxc3+', 'Te da los dos alfiles…', 'They give you both bishops…'],
  ['bxc3', '…a cambio de doblarte los peones.', '…in return for doubled pawns.', 'c3d4'],
  ['d6', 'Quiere cerrar con {e5}.', 'They want to close with {e5}.', 'e6e5'],
  ['e4', 'Ocupas el centro.', 'You take the centre.', 'e4e5'],
  ['e5', 'Cierra.', 'They close it.', 'e5d4'],
  ['d5', 'Ganas espacio y echas al caballo.', 'You gain space and kick the knight.', 'd5c6'],
  'Ne7',
  ['Nh4', 'Preparas {f4} para abrir: tus alfiles lo necesitan.', 'You prepare {f4} to open up: your bishops need it.', 'f2f4'],
])
S('h-nc6-cxd4', 2, 'c5', '…{c5}, …{Nc6} y cambia en {d4}', '…{c5}, …{Nc6} and a trade on {d4}', 'HN', [
  ['cxd4', 'Cambia.', 'They trade.'],
  ['exd4', 'Más centro y alfil libre.', 'More centre and a free bishop.', 'c1g5'],
])
S('h-nc6-oo', 1, 'c5', '…{c5}, …{Nc6} y enroque', '…{c5}, …{Nc6} and castling', 'HN', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['O-O', 'Tú también. Si juega {d5}, es la principal.', 'So do you. If they play {d5}, it is the main line.'],
])
S('h-nc6-d5', 2, 'c5', '…{c5}, …{Nc6} y …{d5}', '…{c5}, …{Nc6} and …{d5}', 'HN', [
  ['d5', 'Los dos golpes.', 'Both strikes.', 'd5c4'],
  ['O-O', 'Rey a salvo primero.', 'King safe first.'],
])
S('h-cxd4', 1, 'c5', '…{c5} y cambia en {d4}', '…{c5} and a trade on {d4}', 'H', [
  ['cxd4', 'Cambia pronto.', 'They trade early.'],
  ['exd4', 'Con el peón.', 'With the pawn.', 'c1g5'],
  'd5',
  ['Nf3', 'Desarrollas. Luego enroque y, si puedes, {Ne5}.', 'You develop. Then castle and, if you can, {Ne5}.', 'f3e5'],
])
S('h-d5', 2, 'c5', '…{c5} y …{d5}', '…{c5} and …{d5}', 'H', [
  ['d5', 'Dos golpes sin enrocar.', 'Two strikes, still uncastled.', 'd5c4'],
  ['Nf3', 'Desarrollas igual.', 'You develop all the same.', 'f3d4'],
])
S('h-oo', 1, 'c5', '…{c5} y enroque', '…{c5} and castling', 'H', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['Nf3', 'Y tú, a lo tuyo: desarrollar y enrocar.', 'You carry on: develop and castle.', 'f3d4'],
])
S('h-b6', 2, 'c5', '…{c5} y …{b6}', '…{c5} and …{b6}', 'H', [
  ['b6', 'Alfil a {b7}, que atacará {g2}.', 'Bishop to {b7}, where it hits {g2}.', 'c8b7'],
  ['Nf3', 'Tapas esa diagonal desarrollando.', 'You block that diagonal by developing.', 'f3d4'],
])
S('h-bxc3', 1, 'c5', '…{c5} y cambia en {c3}', '…{c5} and a trade on {c3}', 'H', [
  ['Bxc3+', 'Cambia sin que se lo pidas.', 'They trade unasked.'],
  ['bxc3', 'Dos alfiles, y {d4} con otro apoyo.', 'Both bishops, and extra support for {d4}.', 'c3d4'],
])
S('h-d6', 3, 'c5', '…{c5} y …{d6}', '…{c5} and …{d6}', 'H', [
  ['d6', 'Sólido.', 'Solid.', 'd6e5'],
  ['Nf3', 'Desarrollas.', 'You develop.', 'f3d4'],
])

// ── 4…d5 ──
S('d5-c5', 1, 'd5', 'Golpea con …{d5}', 'They strike with …{d5}', 'W', [
  ['d5', 'Peón al centro.', 'A pawn in the centre.', 'd5c4'],
  ['a3', 'Preguntas al alfil.', 'You question the bishop.', 'a3b4'],
  ['Bxc3+', 'Cambia.', 'They trade.'],
  ['bxc3', 'Los dos alfiles son tuyos.', 'Both bishops are yours.', 'c3d4'],
  ['c5', 'Presiona {d4}.', 'They press on {d4}.', 'c5d4'],
  ['cxd5', 'Te quitas el peón doblado de {c4}.', 'You get rid of the doubled {c4} pawn.'],
  'exd5',
  ['Bd3', 'Mirando a {h7}.', 'Eyeing {h7}.', 'd3h7'],
  'O-O',
  ['Ne2', 'Desde aquí no tapa a {f3}. Plan: enroque, {f3} y {e4}.', 'From here it leaves {f3} free. The plan: castle, {f3} and {e4}.', 'f2f3'],
])
S('d5-oo', 1, 'd5', '…{d5}, cambia y enroca', '…{d5}, a trade and castling', 'CB', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['cxd5', 'Fuera el peón doblado.', 'Goodbye, doubled pawn.'],
  'exd5',
  ['Bd3', 'El mismo plan: {Ne2}, {f3} y {e4}.', 'The same plan: {Ne2}, {f3} and {e4}.', 'd3h7'],
])
S('d5-b6', 3, 'd5', '…{d5}, cambia y …{b6}', '…{d5}, a trade and …{b6}', 'CB', [
  ['b6', 'Prepara {Ba6}, contra {c4}.', 'They prepare {Ba6}, against {c4}.', 'c8a6'],
  ['cxd5', 'Y ya no hay {c4} que atacar.', 'And there is no {c4} left to hit.'],
])
S('d5-be7', 1, 'd5', '…{d5} y se retira a {e7}', '…{d5} and a retreat to {e7}', 'CA', [
  ['Be7', 'Ha movido el alfil dos veces.', 'The bishop has moved twice.'],
  ['Nf3', 'Tú llevas un turno de más.', 'You are a move ahead.', 'f3e5'],
  'O-O',
  ['Bd3', 'Enroque y {e4}: ya nadie te clava.', 'Castling and {e4}: nobody pins you now.', 'd3h7'],
])
S('d5-ba5', 2, 'd5', '…{d5} y guarda el alfil en {a5}: error', '…{d5}, keeping the bishop on {a5}: a mistake', 'CA', [
  ['Ba5', 'Quiere mantener la clavada.', 'They want to keep the pin.', 'a5c3'],
  ['b4', 'Lo persigues.', 'You chase it.', 'b4a5'],
  'Bb6',
  ['c5', 'Y se queda encerrado: no tiene salida.', 'And it is shut in: there is no way out.', 'c5b6'],
], bad)
S('d5-bd6', 2, 'd5', '…{d5} y se retira a {d6}', '…{d5} and a retreat to {d6}', 'CA', [
  ['Bd6', 'Mira a {h2}.', 'It eyes {h2}.', 'd6h2'],
  ['Nf3', 'Desarrollas. {c5} lo echará otra vez.', 'You develop. {c5} will kick it again.', 'c4c5'],
])

// ── 4…b6 ──
S('b6-principal', 1, 'b6', 'Prepara el otro alfil: …{b6}', 'Getting the other bishop out: …{b6}', 'W', [
  ['b6', 'Quiere mandar en {e4} con sus dos alfiles.', 'They want to rule {e4} with both bishops.', 'c8b7'],
  ['Bd3', 'Peleas por {e4}.', 'You fight for {e4}.', 'd3e4'],
  ['Bb7', 'Ataca {g2}.', 'They hit {g2}.', 'b7g2'],
  ['Nf3', 'Tapas la diagonal desarrollando.', 'You block the diagonal by developing.', 'f3e5'],
  'O-O',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['d5', 'Ocupa el centro.', 'They take the centre.', 'd5c4'],
  ['cxd5', 'Así su alfil de {b7} choca con su propio peón.', 'Now the {b7} bishop bumps into its own pawn.'],
  'exd5',
  ['a3', 'Preguntas al otro.', 'You question the other one.', 'a3b4'],
])
S('b6-c5', 2, 'b6', '…{b6}, enroque y …{c5}', '…{b6}, castling and …{c5}', 'BB O-O O-O', [
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['Na4', 'Un salto con truco: su alfil de {b4} se queda con muy pocas casillas y {a3} amenaza.', 'A sly jump: the {b4} bishop has very few squares left, and {a3} is a threat.', 'a2a3'],
])
S('b6-oo-bxc3', 2, 'b6', '…{b6}, enroque y cambia en {c3}', '…{b6}, castling and a trade on {c3}', 'BB O-O O-O', [
  ['Bxc3', 'Cambia.', 'They trade.'],
  ['bxc3', 'Los dos alfiles, para ti.', 'Both bishops for you.', 'c3d4'],
])
S('b6-ne4', 2, 'b6', '…{b6} y salta a {e4}', '…{b6} and a jump to {e4}', 'BB', [
  ['Ne4', 'Ataca {c3} otra vez.', 'They hit {c3} again.', 'e4c3'],
  ['O-O', 'Enrocas: si come en {c3}, abre líneas para ti y se queda atrás en desarrollo.', 'You castle: if they grab on {c3}, lines open for you and they fall behind.'],
])
S('b6-bb7-bxc3', 2, 'b6', '…{b6}, …{Bb7} y cambia en {c3}', '…{b6}, …{Bb7} and a trade on {c3}', 'BB', [
  ['Bxc3+', 'Cambia.', 'They trade.'],
  ['bxc3', 'Más centro para ti.', 'More centre for you.', 'c3d4'],
])
S('b6-d5', 2, 'b6', '…{b6}, …{Bb7} y …{d5}', '…{b6}, …{Bb7} and …{d5}', 'BB', [
  ['d5', 'Se tapa su propio alfil.', 'They block their own bishop.', 'd5c4'],
  ['cxd5', 'Cambias para que siga tapado.', 'You trade, so it stays blocked.'],
])
S('b6-bxc3', 2, 'b6', '…{b6} y cambia enseguida en {c3}', '…{b6} and an instant trade on {c3}', 'B', [
  ['Bxc3+', 'Cambia.', 'They trade.'],
  ['bxc3', 'Tus alfiles y {e4}: ese es el plan.', 'Your bishops and {e4}: that is the plan.', 'e3e4'],
])
S('b6-oo', 1, 'b6', '…{b6} y enroque', '…{b6} and castling', 'B', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['Nf3', 'Tapas la diagonal antes de {Bb7}.', 'You block the diagonal before {Bb7}.', 'f3e5'],
])

// ── Cambio enseguida y otras ──
S('x-d5', 1, 'cambio', 'Cambia en {c3} sin que preguntes', 'They trade on {c3} unasked', 'W', [
  ['Bxc3+', 'Muy común en partidas de aficionados.', 'Very common in amateur games.'],
  ['bxc3', 'Regalo: dos alfiles y un centro más ancho.', 'A gift: two bishops and a wider centre.', 'c3d4'],
  'd5',
  ['Bd3', 'Desarrollas mirando a {h7}.', 'You develop, eyeing {h7}.', 'd3h7'],
])
S('x-oo', 1, 'cambio', 'Cambia en {c3} y enroca', 'They trade on {c3} and castle', 'X', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['Bd3', 'El mismo sitio de siempre.', 'The usual spot.', 'd3h7'],
])
S('x-d6', 1, 'cambio', 'Cambia en {c3} y …{d6}', 'They trade on {c3}, then …{d6}', 'X', [
  ['d6', 'Prepara {e5}.', 'They prepare {e5}.', 'e6e5'],
  ['Bd3', 'Apoyas {e4}.', 'You support {e4}.', 'd3e4'],
])
S('x-b6', 2, 'cambio', 'Cambia en {c3} y …{b6}', 'They trade on {c3}, then …{b6}', 'X', [
  ['b6', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
  ['Bd3', 'Peleas por {e4}.', 'You fight for {e4}.', 'd3e4'],
])
S('x-c5', 2, 'cambio', 'Cambia en {c3} y …{c5}', 'They trade on {c3}, then …{c5}', 'X', [
  ['c5', 'Presiona {d4}.', 'They press on {d4}.', 'c5d4'],
  ['Bd3', 'Desarrollas: {d4} aguanta.', 'You develop: {d4} holds.', 'd3h7'],
])
S('x-nc6', 3, 'cambio', 'Cambia en {c3} y …{Nc6}', 'They trade on {c3}, then …{Nc6}', 'X', [
  ['Nc6', 'Desarrolla.', 'They develop.', 'c6d4'],
  ['Bd3', 'Tu alfil a su puesto.', 'Your bishop takes its post.', 'd3h7'],
])
S('x-ne4', 1, 'cambio', 'Cambia en {c3} y salta a {e4}: error', 'They trade on {c3} and jump to {e4}: a mistake', 'X', [
  ['Ne4', 'Ataca {c3}, pero deja solo {g7}.', 'They hit {c3} but leave {g7} alone.', 'e4c3'],
  ['Qg4', 'Doble ataque: {e4} y {g7}.', 'A double attack: {e4} and {g7}.', 'g4g7'],
], bad)
S('se-bxc3', 1, 'cambio', 'Salta a {e4} y cambia', 'They jump to {e4} and trade', 'W', [
  ['Ne4', 'Ataca {c3} dos veces.', 'They hit {c3} twice.', 'e4c3'],
  ['Qc2', 'Defiendes {c3} y atacas el caballo.', 'You defend {c3} and hit the knight.', 'c2e4'],
  ['Bxc3+', 'Cambia.', 'They trade.'],
  ['bxc3', 'Y su caballo tendrá que decidir.', 'And the knight has to decide.', 'c2e4'],
])
S('se-f5', 1, 'cambio', 'Salta a {e4} y lo apoya con …{f5}', 'They jump to {e4} and back it with …{f5}', 'SE', [
  ['f5', 'Sostiene el caballo.', 'They hold the knight.', 'f5e4'],
  ['Bd3', 'Otro atacante de {e4}.', 'One more attacker of {e4}.', 'd3e4'],
])
S('se-d5', 2, 'cambio', 'Salta a {e4} y lo apoya con …{d5}', 'They jump to {e4} and back it with …{d5}', 'SE', [
  ['d5', 'Sostiene el caballo.', 'They hold the knight.', 'd5e4'],
  ['Bd3', 'Vas a cambiarlo.', 'You are going to trade it.', 'd3e4'],
])
S('se-nxc3', 2, 'cambio', 'Salta a {e4} y toma en {c3}', 'They jump to {e4} and take on {c3}', 'SE', [
  ['Nxc3', 'Cambia caballos.', 'They trade knights.'],
  ['bxc3', 'Con el peón: atacas el alfil y refuerzas {d4}.', 'With the pawn: you hit the bishop and back up {d4}.', 'c3b4'],
])
S('o-d6', 1, 'cambio', 'Contesta con …{d6}', 'They answer with …{d6}', 'W', [
  ['d6', 'Tranquilo.', 'Quiet.', 'd6e5'],
  ['Bd3', 'Desarrollas y apoyas {e4}.', 'You develop and support {e4}.', 'd3e4'],
])
S('o-nc6', 1, 'cambio', 'Contesta con …{Nc6}', 'They answer with …{Nc6}', 'W', [
  ['Nc6', 'Desarrolla, pero tapa su peón c.', 'They develop but block the c-pawn.', 'c6d4'],
  ['Bd3', 'Tu alfil a su puesto.', 'Your bishop takes its post.', 'd3h7'],
])
S('o-h6', 3, 'cambio', 'Contesta con …{h6}', 'They answer with …{h6}', 'W', [
  ['h6', 'Un turno regalado.', 'A wasted move.', 'h6g5'],
  ['Bd3', 'Lo aprovechas.', 'You make use of it.', 'd3h7'],
])
S('o-c6', 3, 'cambio', 'Contesta con …{c6}', 'They answer with …{c6}', 'W', [
  ['c6', 'Prepara {d5}.', 'They prepare {d5}.', 'd7d5'],
  ['Bd3', 'Desarrollas.', 'You develop.', 'd3h7'],
])
S('o-be7', 3, 'cambio', 'Se arrepiente y vuelve a {e7}', 'They change their mind and go back to {e7}', 'W', [
  ['Be7', 'Dos turnos con el mismo alfil.', 'Two moves with the same bishop.'],
  ['e4', 'Todo el centro para ti.', 'The whole centre is yours.', 'e4e5'],
])

// ── Sin …Ab4 ──
S('f-d5', 1, 'noclava', 'No clava: …{d5}', 'No pin: …{d5}', 'F', [
  ['d5', 'Ha pasado al Gambito de Dama.', 'It has become a Queen’s Gambit.', 'd5c4'],
  ['cxd5', 'El Cambio: aclaras el centro.', 'The Exchange: you clear the centre.'],
  'exd5',
  ['Bg5', 'Clavas su caballo. Luego {e3} y {Bd3}.', 'You pin the knight. {e3} and {Bd3} come next.', 'g5f6'],
])
S('f-d5-nxd5', 1, 'noclava', 'No clava: …{d5} y toma con el caballo', 'No pin: …{d5}, taking with the knight', 'F d5 cxd5', [
  ['Nxd5', 'Retoma con el caballo.', 'The knight takes back.', 'd5c3'],
  ['e4', 'Lo echas y te quedas con el centro.', 'You kick it and take the centre.', 'e4d5'],
])
S('f-b6', 1, 'noclava', 'No clava: …{b6}', 'No pin: …{b6}', 'F', [
  ['b6', 'Alfil a {b7}, pero sin frenar {e4}.', 'Bishop to {b7}, but {e4} is not stopped.', 'c8b7'],
  ['e4', 'Pues lo juegas.', 'So you play it.', 'e4e5'],
  'Bb7',
  ['Bd3', 'Defiendes {e4} desarrollando.', 'You defend {e4} with a new piece.', 'd3e4'],
])
S('f-b6-bb4', 2, 'noclava', 'No clava: …{b6} y clava tarde', 'No pin: …{b6} and a late pin', 'F b6 e4', [
  ['Bb4', 'Clava tarde: ya has jugado {e4}.', 'Too late a pin: {e4} is already on the board.', 'b4c3'],
  ['e5', 'Avanzas y echas a su caballo.', 'You push and kick the knight.', 'e5f6'],
])
S('f-c5', 1, 'noclava', 'No clava: …{c5}', 'No pin: …{c5}', 'F', [
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['d5', 'Avanzas y ganas espacio.', 'You push and gain space.', 'd5e6'],
])
S('f-be7', 1, 'noclava', 'No clava: …{Be7}', 'No pin: …{Be7}', 'F', [
  ['Be7', 'Tímido: no frena {e4}.', 'Timid: it does not stop {e4}.'],
  ['e4', 'Tres peones en el centro.', 'Three pawns in the centre.', 'e4e5'],
])
S('f-d6', 2, 'noclava', 'No clava: …{d6}', 'No pin: …{d6}', 'F', [
  ['d6', 'Se queda atrás.', 'They stay back.', 'd6e5'],
  ['e4', 'Ocupas todo el centro.', 'You take the whole centre.', 'e4e5'],
])
S('f-c6', 2, 'noclava', 'No clava: …{c6}', 'No pin: …{c6}', 'F', [
  ['c6', 'Prepara {d5}.', 'They prepare {d5}.', 'd7d5'],
  ['e4', 'Llegas antes.', 'You get there first.', 'e4e5'],
])
S('f-nc6', 2, 'noclava', 'No clava: …{Nc6}', 'No pin: …{Nc6}', 'F', [
  ['Nc6', 'Desarrolla.', 'They develop.', 'c6d4'],
  ['e4', 'El centro es tuyo.', 'The centre is yours.', 'e4e5'],
])

// ── Planes ──
P('plan-e4', 1, 'La principal: avanza {e4}', 'The main line: push {e4}', 'MA Bxc3 bxc3 dxc4 Bxc4 Qc7 Bd3 e5 Qc2', [
  ['Re1', 'La torre detrás del peón e.', 'The rook behind the e-pawn.'],
  ['e4', 'El avance que todo lo abre.', 'The push that opens everything.'],
  ['Bb2', 'El alfil, apuntando hacia su rey a través del centro.', 'The bishop aims at the king through the centre.'],
  ['Rad1', 'La última torre, al centro.', 'The last rook joins the centre.'],
], 'Tus dos alfiles quieren líneas abiertas. {e4} se las da.', 'Your two bishops want open lines. {e4} gives them that.')
P('plan-f3', 1, 'Centro cerrado: {f3} y {e4}', 'A solid centre: {f3} and {e4}', 'CB c5 cxd5 exd5 Bd3 O-O Ne2', [
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['f3', 'Preparas {e4}.', 'You prepare {e4}.'],
  ['Ng3', 'Otro apoyo para {e4}.', 'More support for {e4}.'],
  ['e4', 'Y avanzas.', 'And you push.'],
], 'Despacio y con todo detrás. Si {e4} llega bien apoyado, su rey lo notará.', 'Slowly, with everything behind it. If {e4} comes well supported, their king will feel it.')
P('plan-solo', 2, 'Con un peón solo en {d4}: ataca', 'With a lone {d4} pawn: attack', 'M dxc4 Bxc4 cxd4 exd4 b6 Bg5', [
  ['Re1', 'La torre a la columna abierta.', 'The rook takes the open file.'],
  ['Rc1', 'La otra, a la otra.', 'The other one takes the other.'],
  ['Qe2', 'Más ojos sobre {e6}.', 'More eyes on {e6}.'],
  ['Ne5', 'El caballo, al puesto que te da {d4}.', 'The knight takes the post {d4} gives you.'],
], 'Un peón solo es débil en el final y fuerte en el medio juego. No cambies piezas sin motivo.', 'A lone pawn is weak in the endgame and strong in the middlegame. Do not trade without a reason.')

// ── Lo que no debes hacer ──
V('nf3-ne4', 1, 'Dejar solo {c3}', 'Leaving {c3} alone', 'W Ne4', 'Bd3', 'Nxc3', 'Tu peón de {c3} acaba cayendo con jaque: nadie lo defendía.', 'Your {c3} pawn ends up falling with check: nobody defended it.', 'Qc2', 'Defiende {c3} y ataca el caballo.', 'It defends {c3} and hits the knight.')
V('b6-g2', 1, 'Olvidar {g2}', 'Forgetting {g2}', 'B Bb7', 'a3', 'Bxg2', 'Se lleva el peón y ataca tu torre.', 'They take the pawn and hit your rook.', 'Nf3', 'Tapa la diagonal y desarrolla.', 'It blocks the diagonal and develops.')
V('e4-pronto', 1, 'Jugar {e4} con el caballo clavado', 'Playing {e4} with the knight pinned', 'F Bb4', 'e4', 'Nxe4', 'Pierdes el peón: el caballo clavado no puede retomar.', 'You lose the pawn: the pinned knight cannot take back.', 'e3', 'Primero saca las piezas. {e4} llegará después.', 'Bring the pieces out first. {e4} will come later.')
// ── Partidas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
const trap = { ask: true, bad: true }
J('bddAqsI0', source('bddAqsI0'),
  'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O cxd4 exd4 dxc4 Bxc4 b6 Bg5 Bb7 Re1 Nbd7 Rc1 Rc8 Qb3 Be7 Bxf6 Nxf6 Bxe6 fxe6 Qxe6+ Kh8 Qxe7 Bxf3 gxf3 Qxd4 Nb5 Qxb2 Rxc8 Rxc8 Nd6 Rb8 Nf7+ Kg8 Qe6 Rf8 Nd8+ Kh8 Qe7',
  'Vladimir Kramnik', 'Garry Kasparov', ['Londres, Campeonato del Mundo', 'London, World Championship'], 2000, '1-0', ['Un peón solo en {d4} y muchas piezas mirando al rey: 25 jugadas.', 'A lone {d4} pawn and many pieces facing the king: 25 moves.'], [
    [7, 'La respuesta de la guía: {e3}.', 'The answer from the guide: {e3}.', 'f1d3'],
    [13, 'Enroca antes de que se abra el centro.', 'He castles before the centre opens.'],
    [15, 'Le queda un peón solo en {d4}, con espacio para atacar.', 'He gets a lone {d4} pawn, with room to attack.', 'd4e5'],
    [19, 'Clava al defensor del rey, como en la guía.', 'He pins the king’s defender, as in the guide.', 'g5f6'],
    [25, 'Dama y alfil miran a {e6}.', 'Queen and bishop eye {e6}.', 'c4e6'],
    [28, 'Todo apunta a {e6}. ¿Te atreves?', 'Everything points at {e6}. Do you dare?', { ask: true }],
    [29, 'Sí: el alfil abre la puerta.', 'Yes: the bishop opens the door.', 'e6f7'],
    [31, 'Con jaque, y {e7} caerá después.', 'With check, and {e7} falls next.', 'e6e7'],
    [40, 'Ha cambiado torres. ¿Cuál es el mejor salto?', 'The rooks came off. What is the best jump?', { ask: true }],
    [41, 'Ataca la torre y prepara el jaque en {f7}.', 'It hits the rook and prepares the check on {f7}.', 'd6f7'],
    [43, 'Ahí está.', 'There it is.', 'f7h8'],
    [49, 'Dama y caballo rodean a la torre. Kasparov se rindió.', 'Queen and knight surround the rook. Kasparov resigned.', 'e7f8'],
  ])
J('JBl4r8hw', source('JBl4r8hw'),
  'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 c5 Nf3 d5 O-O Nc6 a3 Bxc3 bxc3 dxc4 Bxc4 Qc7 h3 e5 Ba2 e4 Nd2 b6 Bb2 Bf5 Qe2 Bg6 Rfc1 Rad8 a4 Bh5 Qb5 Rfe8 Ba3 g5 Nf1 Nd7 Ng3 Bg6 Rd1 Na5 Rd2 h5 Rad1 h4 dxc5 Nxc5 Bxc5 bxc5 Nf1 Rb8 Rd7 Rxb5 Rxc7 Rb2 Bd5 Reb8 Rxa7 Nb3 a5 Bh5 Re1 Be2',
  'Viswanathan Anand', 'Etienne Bacrot', ['Nankín (China)', 'Nanjing (China)'], 2010, '1-0', ['La principal con {a3}. La pareja de alfiles espera su momento y gana.', 'The main line with {a3}. The two bishops wait for their moment and win.'], [
    [15, 'La pregunta: o cambia, o se retira.', 'The question: trade or retreat.', 'a3b4'],
    [17, 'Dos alfiles, y {d4} bien sostenido.', 'Two bishops, and {d4} well supported.', 'c3d4'],
    [23, 'Aquí el alfil va a {a2}, no a {d3}: otra forma de guardarlo.', 'Here the bishop goes to {a2}, not {d3}: another way to keep it.', 'a2f7'],
    [31, 'La torre, hacia el centro cuando se abra.', 'The rook gets ready for the centre to open.'],
    [47, 'Las dos torres en la columna d.', 'Both rooks on the d-file.'],
    [55, 'La torre entra y ataca la dama.', 'The rook breaks in and hits the queen.', 'd7c7'],
    [59, 'El alfil, en el centro: mira a {f7}.', 'The bishop takes the centre: it eyes {f7}.', 'd5f7'],
    [60, 'Dobla torres y suelta algo. ¿Lo ves?', 'They double rooks and let something go. Do you see it?', { ask: true }],
    [61, 'Un peón, y el tuyo de {a4} ya es pasado.', 'A pawn, and your {a4} pawn is now passed.'],
    [66, 'El peón de {a5} corre con la torre detrás. Bacrot se rindió.', 'The {a5} pawn runs, with the rook’s help. Bacrot resigned.', 'a5a6'],
  ])
J('9g6vywje', source('9g6vywje'),
  'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 c5 Nf3 d5 O-O dxc4 Bxc4 cxd4 exd4 b6 Bd3 Bb7 a3 Be7 Re1 Nbd7 Qe2 Nd5 Nxd5 Bxd5 Bf4 Nf6 Ne5 Bb7 Qe3 Nh5 Qh3 g6 Be3 Rc8 Rac1 Rxc1 Rxc1 Bf6 Be2 Ng7 Bf3 Bxf3 Qxf3 Nf5 Nc6 Qc7 g4 Nxe3 fxe3 Bh4 Qf4 Qxf4 exf4 a5 Kg2 h6 Kf3 Kg7 Ne5 Bf6 Rc6 Bxe5 fxe5 g5 Ke4 h5 h3 hxg4 hxg4 Rh8 d5 exd5+ Kf5 Rh2 Rxb6 Rf2+ Kxg5 d4 Rd6 Rxb2 Rxd4 Rb3 a4 Rb4 Rf4 Kf8 Kf5 Rb1 e6 Ke7 exf7 Kxf7 Kg5+ Kg7 Rf5 Rb6 Rxa5 Rg6+ Kf4 Rc6 Re5 Kf6 g5+ Kg6 a5 Rc1 Re6+ Kf7 Rb6 Rc4+ Ke3 Ra4 a6 Kg7 g6 Kh6 Kd3 Kg7 Kc3 Kh6 Kb3 Ra1 Rc6',
  'Magnus Carlsen', 'Levon Aronian', ['Por internet, rápidas', 'Online, rapid'], 2021, '1-0', ['Otra vez el peón solo en {d4}. Carlsen llega al final con su rey en el ataque.', 'The lone {d4} pawn again. Carlsen reaches the endgame with his king on the attack.'], [
    [9, 'El alfil a su puesto de siempre.', 'The bishop goes to its usual post.', 'd3h7'],
    [17, 'El peón solo de {d4}, con {e5} para el caballo.', 'The lone {d4} pawn, with {e5} for the knight.', 'd4e5'],
    [31, 'Y el caballo llega a {e5}.', 'And the knight reaches {e5}.', 'e5f7'],
    [49, 'Salta y ataca la dama.', 'It jumps in and hits the queen.', 'c6d8'],
    [65, 'La torre, detrás de los peones débiles.', 'The rook goes for the weak pawns.', 'c6b6'],
    [77, 'En el final, el rey también ataca.', 'In the endgame, the king attacks too.', 'f5g5'],
    [94, 'El rey se acerca al peón. ¿Qué haces?', 'The king steps towards the pawn. What do you do?', trap],
    [95, 'Cambias y te quedan dos peones pasados.', 'You trade and are left with two passed pawns.', 'f7f8'],
    [101, 'Uno a cada lado: un rey solo no para los dos.', 'One on each side: a lone king cannot stop both.', 'a5a8'],
    [127, 'La torre protege los dos peones. Aronian se rindió.', 'The rook guards both pawns. Aronian resigned.', 'c6a6'],
  ])

save({
  id: 'contra-nimzo', name: ['Contra la Nimzoindia', 'Against the Nimzo-Indian'], eco: 'E40', color: 'white', start: 'F Bb4', met: true,
  lead: ['Te clavan el caballo con {Bb4}. Contestas {e3}, {Bd3}, {Nf3} y enroque, y luego preguntas al alfil con {a3}.', 'They pin your knight with {Bb4}. You answer {e3}, {Bd3}, {Nf3} and castling, and then question the bishop with {a3}.'],
  honest: ['No la eliges: te la juegan. Es una defensa muy buena y la partida suele quedar igualada, pero tu plan es claro. Aquí solo se estudia {e3}.', 'You do not choose it: they play it. It is a very good defence and the game is usually level, but your plan is clear. Only {e3} is studied here.'],
}, [
  ['oo', 'La principal: enroque y …{d5}', 'The main line: castling and …{d5}'],
  ['oo5', 'Enroca y juega otra cosa', 'They castle and play something else'],
  ['c5', 'Contesta con …{c5}', 'They answer with …{c5}'],
  ['d5', 'Contesta con …{d5}', 'They answer with …{d5}'],
  ['b6', 'Contesta con …{b6}', 'They answer with …{b6}'],
  ['cambio', 'Cambia enseguida, y otras', 'An instant trade, and others'],
  ['noclava', 'Si no clava: sin …{Bb4}', 'If they do not pin: no …{Bb4}'],
])
