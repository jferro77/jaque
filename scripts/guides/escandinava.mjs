// Escandinava (1.e4 d5), con negras. node scripts/guides/escandinava.mjs
import { maker } from './maker.mjs'
const { S, P, V, J, save } = maker([
  // Las que se apoyan en otra van antes que ella.
  ['BC', 'MD Bc4 Bf5'],
  ['BD', 'MD Bd2 Bf5'],
  ['MD', 'M4 Nf3 c6'],
  ['MB', 'M4 Bd2 c6'],
  ['M4', 'M d4 Nf6'],
  ['MN', 'M Nf3 Nf6'],
  ['MC', 'M Bc4 Nf6'],
  ['M3', 'M d3 Nf6 Bd2 c6'],
  ['MG', 'M b4 Qxb4'],
  ['M', 'Q Nc3 Qa5'],
  ['QN', 'Q Nf3 Nf6'],
  ['QD', 'Q d4 Nf6'],
  ['Q', 'I exd5 Qxd5'],
  ['AD', 'A d4 e6'],
  ['A', 'I e5 Bf5'],
  ['TG', 'T Ng5 e5'],
  ['TE', 'T Ne5 Nd7'],
  ['T', 'I Nf3 dxe4'],
  ['CE', 'C Nce2 e5'],
  ['CD', 'C Nd5 e5'],
  ['C', 'I Nc3 d4'],
  ['DN', 'D Nc3 Nf6'],
  ['D', 'I d4 dxe4'],
  ['E', 'I d3 dxe4'],
  ['I', 'e4 d5'],
])
const bad = { mistake: 0 }

// ── La principal: 3.Nc3 Qa5 ──
S('principal', 1, 'principal', 'La Escandinava, de principio a fin', 'The Scandinavian, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['d5', 'Chocas enseguida: su peón de {e4} tiene que decidirse.', 'You clash at once: the {e4} pawn has to decide.', 'd5e4'],
  ['exd5', 'Toma: es lo más normal.', 'They take: the most common choice.'],
  ['Qxd5', 'Recuperas el peón. Tu dama queda en el centro.', 'You win the pawn back. Your queen sits in the centre.'],
  ['Nc3', 'Saca pieza atacando tu dama. Es el precio de esta apertura.', 'They develop and hit your queen. That is the price of this opening.', 'c3d5'],
  ['Qa5', 'Su mejor casa: desde el borde mira a {c3} y a {e1}.', 'Its best home: from the edge it eyes {c3} and {e1}.', 'a5c3'],
  ['d4', 'Toma el centro, pero su caballo de {c3} queda clavado: detrás está el rey.', 'They take the centre, but the {c3} knight is now pinned to the king.'],
  ['Nf6', 'Caballo a su sitio, vigilando {d5} y {e4}.', 'The knight takes its place, watching {d5} and {e4}.', 'f6e4'],
  ['Nf3', 'Lo natural.', 'The natural move.', 'f3e5'],
  ['c6', 'La jugada clave: tu dama ya puede volver por {c7} o {d8}, y vigilas {b5} y {d5}.', 'The key move: your queen can now go back through {c7} or {d8}, and you watch {b5} and {d5}.', 'c6d5'],
  ['Bc4', 'Apunta a {f7}.', 'It aims at {f7}.', 'c4f7'],
  ['Bf5', 'Alfil fuera antes de cerrar con {e6}.', 'The bishop gets out before {e6} shuts the door.', 'f5c2'],
  ['Bd2', 'Una amenaza escondida: si su caballo de {c3} salta, el alfil ataca a tu dama.', 'A hidden threat: if the {c3} knight jumps, the bishop hits your queen.'],
  ['e6', 'Cierras el paso al alfil de {c4}. Tu dama ya tiene {d8}.', 'You shut out the {c4} bishop. Your queen already has {d8}.', 'e6d5'],
  ['Qe2', 'Prepara el enroque largo y el golpe {d5}.', 'They prepare castling long and the {d5} strike.', 'd4d5'],
  ['Bb4', 'Atas su caballo: así {d5} pierde fuerza. Luego, {Nbd7} y enroque.', 'You tie down the knight, so {d5} loses its sting. Next, {Nbd7} and castling.', 'b4c3'],
])
S('bc-oo', 1, 'principal', 'La principal: enroca', 'The main line: castles', 'BC', [
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['e6', 'Tus pasos: el alfil ya está fuera.', 'Your steps: the bishop is already out.', 'e6d5'],
])
S('bc-ne5', 1, 'principal', 'La principal: salta a {e5}', 'The main line: jumps to {e5}', 'BC', [
  ['Ne5', 'Alfil y caballo contra {f7}.', 'Bishop and knight against {f7}.', 'e5f7'],
  ['e6', 'Cierras la diagonal y {f7} deja de correr peligro.', 'You close the diagonal, and {f7} is out of danger.', 'e6d5'],
])
S('bc-nd5', 1, 'principal', 'La principal: el salto a {d5}', 'The main line: the jump to {d5}', 'BC Bd2 e6', [
  ['Nd5', 'El truco: su alfil de {d2} ataca ahora a tu dama.', 'The trick: the {d2} bishop now hits your queen.', 'd2a5'],
  ['Qd8', 'Para eso jugaste {c6}: la dama vuelve a casa y no pasa nada.', 'That is why you played {c6}: the queen goes home and nothing happens.', 'd8d5'],
  ['Nxf6+', 'Cambia con jaque.', 'They trade with check.'],
  ['Qxf6', 'La dama sale otra vez, ahora sin que nadie la persiga.', 'The queen comes out again, and this time nobody chases it.', 'f6d4'],
])
S('bc-bd2-oo', 2, 'principal', 'La principal: {Bd2} y enroca', 'The main line: {Bd2} and castles', 'BC Bd2 e6', [
  ['O-O', 'Enroca corto.', 'They castle short.'],
  ['Bb4', 'El mismo plan: atas su caballo.', 'The same plan: you tie the knight down.', 'b4c3'],
])
S('md-bd2', 1, 'principal', 'Primero {Bd2} y luego {Bc4}', 'First {Bd2}, then {Bc4}', 'MD', [
  ['Bd2', 'El alfil de casillas oscuras primero.', 'The dark-squared bishop first.'],
  ['Bf5', 'Tú, lo mismo de siempre.', 'You do the same as always.', 'f5c2'],
  'Bc4',
  ['e6', 'Llegas a la principal por otro camino.', 'You reach the main line by another road.', 'e6d5'],
])
S('bd-ne4', 2, 'principal', '{Nf3}, {Bd2} y salta a {e4}', '{Nf3}, {Bd2} and a jump to {e4}', 'BD', [
  ['Ne4', 'Destapa a su alfil: ataca tu dama.', 'It uncovers the bishop, which hits your queen.', 'd2a5'],
  ['Qc7', 'Te apartas defendiendo las casillas oscuras.', 'You step aside and guard the dark squares.', 'c7f4'],
])
S('bd-nd5', 1, 'principal', 'Salta a {d5} y pierde el caballo: error', 'Jumps to {d5} and loses the knight: a mistake', 'BD', [
  ['Nd5', 'Ataca tu dama con el alfil, pero {d5} no está defendida.', 'The bishop hits your queen, but nobody defends {d5}.', 'd2a5'],
  ['Qxd5', 'La dama se aparta comiendo. Caballo gratis.', 'The queen steps aside with a capture. A free knight.', 'd5f3'],
], bad)
S('bd-bd3', 2, 'principal', '{Bd2} y cambia alfiles', '{Bd2} and trades bishops', 'BD', [
  ['Bd3', 'Quiere cambiar tu mejor alfil.', 'They want to trade your best bishop.', 'd3f5'],
  ['Bxd3', 'Cambias: así juegas más cómodo.', 'You trade: it makes your game easier.'],
  'cxd3',
  ['e6', 'Muro sólido, y él con peones doblados.', 'A solid wall, and their pawns are doubled.', 'e6d5'],
])
S('md-ne5', 1, 'principal', 'Salta pronto a {e5}', 'An early jump to {e5}', 'MD', [
  ['Ne5', 'Quiere perseguir a tu alfil: si sale a {f5}, llega {g4}.', 'They want to chase your bishop: on {f5} it would meet {g4}.', 'e5f7'],
  ['Be6', 'Aquí el alfil va a {e6}: le quitas {c4} a sus piezas.', 'Here the bishop goes to {e6}: you take {c4} away from their pieces.', 'e6c4'],
])
S('md-bd3', 1, 'principal', 'Saca el alfil a {d3}', 'Puts the bishop on {d3}', 'MD', [
  ['Bd3', 'Quita {f5} a tu alfil.', 'It takes {f5} from your bishop.', 'd3f5'],
  ['Bg4', 'Sales por la otra casilla y clavas el caballo que defiende {d4}.', 'You go out the other way and pin the knight that defends {d4}.', 'g4f3'],
])
S('md-be2', 1, 'principal', 'Saca el alfil a {e2}', 'Puts the bishop on {e2}', 'MD', [
  ['Be2', 'Tranquilo: prepara el enroque.', 'Quiet: they get ready to castle.'],
  ['Bf5', 'Alfil fuera. Luego, {e6}.', 'Bishop out. Then {e6}.', 'f5c2'],
])
S('md-h3', 2, 'principal', 'Pierde un turno con {h3}', 'Loses a move with {h3}', 'MD', [
  ['h3', 'Te quita {g4}, pero no {f5}.', 'It takes {g4} away from you, but not {f5}.'],
  ['Bf5', 'Sales por ahí.', 'You go out that way.', 'f5c2'],
])
S('md-a3', 3, 'principal', 'Prepara {b4} con {a3}', 'Prepares {b4} with {a3}', 'MD', [
  ['a3', 'Quiere {b4} para echar a tu dama.', 'They want {b4} to kick your queen.', 'b2b4'],
  ['Bf5', 'Sin miedo: tu dama tiene {c7}.', 'No fear: your queen has {c7}.', 'f5c2'],
])
S('mb-nf3', 1, 'principal', 'Cuarta {d4} y quinta {Bd2}', 'Fourth {d4} and fifth {Bd2}', 'M4', [
  ['Bd2', 'Prepara ya el salto del caballo contra tu dama.', 'They already prepare the knight jump against your queen.'],
  ['c6', 'Tu dama ya tiene salida. Es la jugada que no puedes olvidar.', 'Your queen has a way back. This is the move you must not forget.', 'c6d5'],
  'Nf3',
  ['Bf5', 'La misma posición de antes.', 'The same position as before.', 'f5c2'],
])
S('mb-bc4', 1, 'principal', '{Bd2} y {Bc4} sin sacar el caballo', '{Bd2} and {Bc4} without the knight', 'MB', [
  ['Bc4', 'Mira a {f7} y vigila {d5}.', 'It eyes {f7} and watches {d5}.', 'c4f7'],
  ['Bf5', 'Tus pasos no cambian.', 'Your steps do not change.', 'f5c2'],
  'Nf3',
  ['e6', 'Otra vez la principal.', 'The main line again.', 'e6d5'],
])
S('mb-bc4-nd5', 2, 'principal', '{Bd2}, {Bc4} y salta a {d5}', '{Bd2}, {Bc4} and a jump to {d5}', 'MB Bc4 Bf5', [
  ['Nd5', 'Ahora el alfil de {c4} lo defiende: no lo tomes.', 'Now the {c4} bishop defends it: do not take.', 'd2a5'],
  ['Qd8', 'A casa. No has perdido nada.', 'Back home. You have lost nothing.', 'd8d5'],
])
S('mb-nd5', 1, 'principal', '{Bd2} y regala el caballo en {d5}: error', '{Bd2} and gives the knight away on {d5}: a mistake', 'MB', [
  ['Nd5', 'Amenaza tu dama, pero nadie defiende {d5}.', 'It threatens your queen, but nobody defends {d5}.', 'd2a5'],
  ['Qxd5', 'Dama a salvo y caballo de más.', 'Queen safe and a knight up.', 'd5d4'],
], bad)
S('mb-ne4', 1, 'principal', '{Bd2} y salta a {e4}', '{Bd2} and jumps to {e4}', 'MB', [
  ['Ne4', 'Su alfil ataca tu dama.', 'The bishop hits your queen.', 'd2a5'],
  ['Qd8', 'Vuelves a casa. Si cambia en {f6}, retomas y se abren líneas para ti.', 'You go home. If they trade on {f6}, you take back and lines open for you.', 'f6e4'],
])
S('mb-nb5', 2, 'principal', '{Bd2} y salta a {b5}', '{Bd2} and jumps to {b5}', 'MB', [
  ['Nb5', 'Ataca tu dama y mira a {c7}.', 'It uncovers the bishop and eyes {c7}.', 'd2a5'],
  ['Qb6', 'Te apartas. Ahora es su caballo el que está en peligro.', 'You step aside. Now it is their knight that is in danger.', 'c6b5'],
])
S('mb-bd3', 3, 'principal', '{Bd2} y {Bd3}', '{Bd2} and {Bd3}', 'MB', [
  ['Bd3', 'Quita {f5} a tu alfil.', 'It takes {f5} from your bishop.', 'd3f5'],
  ['Bg4', 'Sales por {g4} atacando su dama.', 'You go out to {g4} and hit their queen.', 'g4d1'],
])
S('m4-bc4', 1, 'principal', 'Cuarta {d4} y quinta {Bc4}', 'Fourth {d4} and fifth {Bc4}', 'M4', [
  ['Bc4', 'El alfil antes que el caballo.', 'The bishop before the knight.', 'c4f7'],
  ['c6', 'La jugada clave, otra vez.', 'The key move, again.', 'c6d5'],
  'Nf3',
  ['Bf5', 'La posición principal.', 'The main position.', 'f5c2'],
])
S('m4-bc4-bd2', 2, 'principal', 'Los dos alfiles antes que el caballo', 'Both bishops before the knight', 'M4 Bc4 c6', [
  ['Bd2', 'Se prepara para destapar el alfil contra tu dama.', 'They get ready to uncover the bishop against your queen.'],
  ['Bf5', 'Los mismos pasos.', 'The same steps.', 'f5c2'],
])
S('m4-bd3', 2, 'principal', 'Cuarta {d4} y quinta {Bd3}', 'Fourth {d4} and fifth {Bd3}', 'M4', [
  ['Bd3', 'Tapa a su propia dama: {d4} se queda sin defensa.', 'It blocks their own queen: nobody defends {d4}.', 'd3h7'],
  ['Nc6', 'Por eso aquí no va {c6}: atacas {d4}.', 'So here you do not play {c6}: you hit {d4}.', 'c6d4'],
])
S('m4-a3', 3, 'principal', 'Cuarta {d4} y quinta {a3}', 'Fourth {d4} and fifth {a3}', 'M4', [
  ['a3', 'Prepara {b4}.', 'They prepare {b4}.', 'b2b4'],
  ['c6', 'Tu dama ya puede volver por {c7}.', 'Your queen can go back through {c7}.', 'c6d5'],
])
S('m4-b4', 2, 'principal', 'Cuarta {d4} y regala {b4}', 'Fourth {d4} and gives {b4} away', 'M4', [
  ['b4', 'Da un peón para echar a tu dama.', 'They give a pawn to kick your queen.', 'b4a5'],
  ['Qxb4', 'Lo tomas, y atacas {c3} y {d4}.', 'You take it, and hit {c3} and {d4}.', 'b4d4'],
])

// ── 4.Nf3, 4.Bc4, 4.d3 y otras ──
S('mn-d4', 1, 'cuartas', 'Cuarta jugada {Nf3}', 'Fourth move {Nf3}', 'M', [
  ['Nf3', 'El caballo antes que el peón d.', 'The knight before the d-pawn.', 'f3e5'],
  ['Nf6', 'Tus pasos: caballo, {c6} y alfil.', 'Your steps: knight, {c6} and bishop.', 'f6e4'],
  'd4',
  ['c6', 'La principal, por otro camino.', 'The main line, by another road.', 'c6d5'],
])
S('mn-bc4', 1, 'cuartas', '{Nf3}, {Bc4} y enroca', '{Nf3}, {Bc4} and castles', 'MN', [
  ['Bc4', 'Apunta a {f7}.', 'It aims at {f7}.', 'c4f7'],
  ['c6', 'Salida para la dama.', 'A way back for the queen.', 'c6d5'],
  ['O-O', 'Enroca pronto.', 'They castle early.'],
  ['Bf5', 'Y tu alfil, fuera.', 'And your bishop comes out.', 'f5c2'],
])
S('mn-bc4-d3', 2, 'cuartas', '{Nf3}, {Bc4} y {d3}', '{Nf3}, {Bc4} and {d3}', 'MN Bc4 c6', [
  ['d3', 'Peón modesto, pero abre paso a {Bd2}.', 'A modest pawn, but it makes way for {Bd2}.'],
  ['Bf5', 'Igual que siempre.', 'Same as always.', 'f5d3'],
])
S('mn-bc4-d4', 1, 'cuartas', '{Nf3}, {Bc4} y {d4}', '{Nf3}, {Bc4} and {d4}', 'MN Bc4 c6', [
  ['d4', 'Ocupa el centro con otro orden.', 'They take the centre in another order.', 'd4e5'],
  ['Bf5', 'Es la principal.', 'It is the main line.', 'f5c2'],
])
S('mn-be2', 1, 'cuartas', '{Nf3} y {Be2}', '{Nf3} and {Be2}', 'MN', [
  ['Be2', 'Enroque rápido.', 'Quick castling.'],
  ['c6', 'Tus pasos.', 'Your steps.', 'c6d5'],
  'O-O',
  ['Bf5', 'Alfil fuera y {e6}. Fácil de recordar.', 'Bishop out and {e6}. Easy to remember.', 'f5c2'],
])
S('mn-bb5', 2, 'cuartas', '{Nf3} y un jaque en {b5}', '{Nf3} and a check on {b5}', 'MN', [
  ['Bb5+', 'Un jaque que te ayuda.', 'A check that helps you.', 'b5e8'],
  ['c6', 'Querías jugarla, y ahora además ataca.', 'You wanted this move, and now it also attacks.', 'c6b5'],
  ['Bc4', 'Se aparta.', 'It steps aside.', 'c4f7'],
  ['Bf5', 'Tu posición de siempre, con un turno de regalo.', 'Your usual position, with a free move.', 'f5c2'],
])
S('mn-bb5-ba4', 3, 'cuartas', '{Nf3}, jaque y se queda en {a4}', '{Nf3}, a check and stays on {a4}', 'MN Bb5+ c6', [
  ['Ba4', 'Allí no molesta a nadie.', 'It bothers nobody there.'],
  ['Bg4', 'Clavas su caballo.', 'You pin the knight.', 'g4f3'],
])
S('mn-d3', 1, 'cuartas', '{Nf3} y {d3}', '{Nf3} and {d3}', 'MN', [
  ['d3', 'Modesto: te deja más sitio.', 'Modest: it leaves you more room.'],
  ['c6', 'La salida de la dama.', 'The queen’s way back.', 'c6d5'],
  'Bd2',
  ['Bf5', 'Tus pasos.', 'Your steps.', 'f5d3'],
])
S('mn-d3-be2', 3, 'cuartas', '{Nf3}, {d3} y {Be2}', '{Nf3}, {d3} and {Be2}', 'MN d3 c6', [
  ['Be2', 'Solo quiere enrocar.', 'They just want to castle.'],
  ['Bf5', 'No cambia nada.', 'Nothing changes.', 'f5d3'],
])
S('mn-a3', 2, 'cuartas', '{Nf3} y echa a la dama con {b4}', '{Nf3} and kicks the queen with {b4}', 'MN', [
  ['a3', 'Prepara {b4}.', 'They prepare {b4}.', 'b2b4'],
  ['c6', 'Preparas la vuelta.', 'You prepare the way back.', 'c6d5'],
  ['b4', 'Echa a tu dama.', 'They kick your queen.', 'b4a5'],
  ['Qc7', 'Una casa muy buena.', 'A very good home.', 'c7f4'],
])
S('mn-b4', 2, 'cuartas', '{Nf3} y ofrece {b4}', '{Nf3} and offers {b4}', 'MN', [
  ['b4', 'Un gambito: quiere ganar tiempo con tu dama.', 'A gambit: they want to gain time on your queen.', 'b4a5'],
  ['Qxb4', 'Un peón es un peón.', 'A pawn is a pawn.', 'b4c3'],
  ['Rb1', 'Ataca tu dama.', 'They hit your queen.', 'b1b4'],
  ['Qd6', 'Lejos de sus piezas, con un peón de más.', 'Far from their pieces, a pawn up.', 'd6d2'],
])
S('mn-h3', 3, 'cuartas', '{Nf3} y {h3}', '{Nf3} and {h3}', 'MN', [
  ['h3', 'No quiere tu alfil en {g4}.', 'They do not want your bishop on {g4}.'],
  ['c6', 'Tranquilo: irá a {f5}.', 'No problem: it will go to {f5}.', 'c6d5'],
])
S('mc-nf3', 1, 'cuartas', 'Cuarta jugada {Bc4}', 'Fourth move {Bc4}', 'M', [
  ['Bc4', 'Apunta a {f7} cuanto antes.', 'It aims at {f7} right away.', 'c4f7'],
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
  ['Nf3', 'Lo natural.', 'The natural move.', 'f3e5'],
  ['c6', 'Tus pasos.', 'Your steps.', 'c6d5'],
])
S('mc-d4', 1, 'cuartas', '{Bc4} y {d4}', '{Bc4} and {d4}', 'MC', [
  ['d4', 'Centro y alfil activo.', 'Centre and an active bishop.', 'd4e5'],
  ['c6', 'La jugada clave.', 'The key move.', 'c6d5'],
])
S('mc-d3', 1, 'cuartas', '{Bc4}, {d3} y {Bd2}', '{Bc4}, {d3} and {Bd2}', 'MC', [
  ['d3', 'Prepara {Bd2} contra tu dama.', 'They prepare {Bd2} against your queen.'],
  ['c6', 'Abres la puerta de vuelta.', 'You open the way back.', 'c6d5'],
  ['Bd2', 'Amenaza un salto del caballo.', 'They threaten a knight jump.'],
  ['Qc7', 'Aquí te apartas ya: así ningún salto te molesta.', 'Here you step aside at once: no knight jump will bother you.', 'c7f4'],
])
S('mc-d3-nf3', 2, 'cuartas', '{Bc4}, {d3} y {Nf3}', '{Bc4}, {d3} and {Nf3}', 'MC d3 c6', [
  ['Nf3', 'Caballo primero, {Bd2} después.', 'Knight first, {Bd2} later.', 'f3e5'],
  ['Bf5', 'Alfil fuera.', 'Bishop out.', 'f5d3'],
  ['Bd2', 'El alfil mira a tu dama, detrás del caballo.', 'The bishop eyes your queen from behind the knight.'],
  ['e6', 'Si salta el caballo, {Qd8}.', 'If the knight jumps, {Qd8}.', 'e6d5'],
])
S('mc-qf3', 2, 'cuartas', '{Bc4} y {Qf3}', '{Bc4} and {Qf3}', 'MC', [
  ['Qf3', 'Dama y alfil miran a {f7}, pero tu caballo tapa.', 'Queen and bishop eye {f7}, but your knight blocks.', 'c4f7'],
  ['Nc6', 'Quieres {Nd4} o {Ne5}, contra su dama.', 'You want {Nd4} or {Ne5}, hitting their queen.', 'c6d4'],
])
S('mc-nge2', 3, 'cuartas', '{Bc4} y {Nge2}', '{Bc4} and {Nge2}', 'MC', [
  ['Nge2', 'El caballo va a {g3} o {f4}.', 'The knight heads for {g3} or {f4}.', 'e2f4'],
  ['c6', 'Tus pasos.', 'Your steps.', 'c6d5'],
])
S('mc-a3', 3, 'cuartas', '{Bc4} y {a3}', '{Bc4} and {a3}', 'MC', [
  ['a3', 'Guarda una casa para el alfil y piensa en {b4}.', 'It keeps a home for the bishop and thinks of {b4}.', 'b2b4'],
  ['c6', 'La misma respuesta.', 'The same answer.', 'c6d5'],
])
S('m3', 1, 'cuartas', 'Cuarta jugada {d3}', 'Fourth move {d3}', 'M', [
  ['d3', 'Tímida: solo abre paso al alfil.', 'Shy: it only makes way for the bishop.'],
  ['Nf6', 'Tu caballo.', 'Your knight.', 'f6e4'],
  ['Bd2', 'Amenaza el salto del caballo de {c3}.', 'They threaten a jump of the {c3} knight.'],
  ['c6', 'La respuesta que ya conoces.', 'The answer you already know.', 'c6d5'],
  'Nf3',
  ['Bf5', 'Tus pasos.', 'Your steps.', 'f5d3'],
])
S('m3-ne4', 1, 'cuartas', '{d3}, {Bd2} y salta a {e4}', '{d3}, {Bd2} and jumps to {e4}', 'M3', [
  ['Ne4', 'Ataca tu dama con el alfil.', 'The bishop hits your queen.', 'd2a5'],
  ['Qc7', 'Te apartas sin perder nada.', 'You step aside and lose nothing.', 'c7f4'],
])
S('m3-nd5', 1, 'cuartas', '{d3}, {Bd2} y salta a {d5}: error', '{d3}, {Bd2} and jumps to {d5}: a mistake', 'M3', [
  ['Nd5', 'El mismo truco, pero sin nadie que defienda {d5}.', 'The same trick, but with nobody defending {d5}.', 'd2a5'],
  ['Qxd5', 'Caballo gratis. Míralo siempre: ¿{d5} está defendida?', 'A free knight. Always check: is {d5} defended?', 'd5f3'],
], bad)
S('m-d3-nf3', 2, 'cuartas', '{d3} y {Nf3}', '{d3} and {Nf3}', 'M d3 Nf6', [
  ['Nf3', 'Desarrolla sin prisa.', 'They develop calmly.', 'f3e5'],
  ['c6', 'Como siempre.', 'As always.', 'c6d5'],
])
S('mg-rb1', 1, 'cuartas', 'El gambito {b4}', 'The {b4} gambit', 'M', [
  ['b4', 'Regala un peón para ganar tiempo atacando tu dama.', 'They give a pawn to gain time hitting your queen.', 'b4a5'],
  ['Qxb4', 'Acepta.', 'Accept it.', 'b4c3'],
  ['Rb1', 'La torre ataca tu dama.', 'The rook hits your queen.', 'b1b4'],
  ['Qd6', 'Vuelves al centro, donde nadie te molesta.', 'You go back to the centre, where nobody bothers you.', 'd6d2'],
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3e5'],
  ['Nf6', 'Tú también. Sigues con un peón de más.', 'So do you. You are still a pawn up.', 'f6e4'],
])
S('mg-rb1-d4', 2, 'cuartas', 'El gambito {b4} con {d4}', 'The {b4} gambit with {d4}', 'MG Rb1 Qd6', [
  ['d4', 'Toma el centro. Ojo: quiere {Nb5}.', 'They take the centre. Careful: they want {Nb5}.', 'c3b5'],
  ['Nf6', 'Desarrolla. Si {Nb5}, tu dama se aparta defendiendo {c7}.', 'Develop. After {Nb5}, your queen steps back and guards {c7}.', 'f6e4'],
])
S('mg-nb5', 1, 'cuartas', 'El gambito {b4} y ataca {c7}', 'The {b4} gambit, hitting {c7}', 'MG', [
  ['Nb5', 'Quiere entrar en {c7} con jaque.', 'They want to land on {c7} with check.', 'b5c7'],
  ['Qa5', 'Defiendes {c7} y atacas el caballo.', 'You defend {c7} and hit the knight.', 'a5b5'],
  ['Bb2', 'Desarrolla.', 'They develop.', 'b2g7'],
  ['c6', 'Echas al caballo. Peón de más.', 'You kick the knight. A pawn up.', 'c6b5'],
])
S('mg-bb2', 1, 'cuartas', 'El gambito {b4} y pierde el alfil: error', 'The {b4} gambit, losing the bishop: a mistake', 'MG', [
  ['Bb2', 'Defiende el caballo, pero el alfil se queda solo.', 'It defends the knight, but the bishop is left alone.', 'b2c3'],
  ['Qxb2', 'Alfil gratis. Luego, dama a casa.', 'A free bishop. Then bring the queen home.', 'b2c3'],
], bad)
S('mg-nf3', 2, 'cuartas', 'El gambito {b4} y {Nf3}', 'The {b4} gambit and {Nf3}', 'MG', [
  ['Nf3', 'Se conforma con sacar piezas rápido.', 'They settle for quick development.', 'f3e5'],
  ['Nf6', 'Desarrolla sin prisa: el peón ya es tuyo.', 'Develop calmly: the pawn is already yours.', 'f6e4'],
])
S('m-a3', 2, 'cuartas', 'Cuarta jugada {a3} y {b4}', 'Fourth move {a3} and {b4}', 'M', [
  ['a3', 'Quiere {b4}.', 'They want {b4}.', 'b2b4'],
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
  ['b4', 'Echa a tu dama.', 'They kick your queen.', 'b4a5'],
  ['Qb6', 'Con {c7} ocupada por un peón, este es el camino.', 'With a pawn still on {c7}, this is the way.', 'b6f2'],
])
S('m-a3-nf3', 3, 'cuartas', 'Cuarta jugada {a3} y {Nf3}', 'Fourth move {a3} and {Nf3}', 'M a3 Nf6', [
  ['Nf3', 'Deja {b4} para luego.', 'They leave {b4} for later.', 'b2b4'],
  ['c6', 'Abres la vuelta para la dama.', 'You open the way back for the queen.', 'c6d5'],
])
S('m-be2', 3, 'cuartas', 'Cuarta jugada {Be2}', 'Fourth move {Be2}', 'M', [
  ['Be2', 'Tranquila.', 'Quiet.'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
  'Nf3',
  ['c6', 'Y ahora el alfil a {f5}.', 'And now the bishop to {f5}.', 'c6d5'],
])
S('m-g3', 3, 'cuartas', 'Cuarta jugada {g3}', 'Fourth move {g3}', 'M', [
  ['g3', 'El alfil irá a {g2}.', 'The bishop will go to {g2}.'],
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
  ['Bg2', 'Apunta a {b7}.', 'It aims at {b7}.', 'g2b7'],
  ['c6', 'Le cierras la diagonal.', 'You close its diagonal.', 'c6d5'],
])
S('m-qf3', 3, 'cuartas', 'Cuarta jugada {Qf3}', 'Fourth move {Qf3}', 'M', [
  ['Qf3', 'Mira a {f7}.', 'It eyes {f7}.', 'f3f7'],
  ['Nf6', 'Tapas sacando pieza.', 'You block and develop.', 'f6e4'],
])
S('m-h3', 3, 'cuartas', 'Cuarta jugada {h3}', 'Fourth move {h3}', 'M', [
  ['h3', 'Pierde un turno.', 'They lose a move.'],
  ['Nf6', 'Lo aprovechas.', 'You use it.', 'f6e4'],
])

// ── Otras terceras jugadas ──
S('qn-d4', 1, 'terceras', 'Tercera {Nf3} y luego {c4}', 'Third {Nf3} and then {c4}', 'Q', [
  ['Nf3', 'No ataca tu dama todavía.', 'It does not hit your queen yet.', 'f3d4'],
  ['Nf6', 'Desarrollas. Tu dama se queda hasta que la echen.', 'You develop. Your queen stays until they kick it.', 'f6e4'],
  ['d4', 'Toma el centro.', 'They take the centre.', 'c2c4'],
  ['c6', 'El mismo muro de siempre.', 'The usual wall.', 'c8f5'],
  ['Be2', 'Prepara el enroque.', 'They get ready to castle.'],
  ['Bf5', 'Alfil fuera.', 'Bishop out.', 'f5c2'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['e6', 'Cierras.', 'You close up.'],
  ['c4', 'Ahora sí echa a tu dama.', 'Now they do kick your queen.', 'c4d5'],
  ['Qd8', 'A casa. Tu estructura es muy sólida.', 'Back home. Your structure is very solid.', 'd8d4'],
  ['Nc3', 'Saca la última pieza.', 'The last knight comes out.', 'c3e4'],
  ['Nbd7', 'Y tú. Quedan {Be7} y el enroque.', 'And yours. {Be7} and castling remain.', 'd7e5'],
])
S('qn-nc3', 1, 'terceras', 'Tercera {Nf3} y {Nc3}', 'Third {Nf3} and {Nc3}', 'QN', [
  ['Nc3', 'Ataca tu dama.', 'They hit your queen.', 'c3d5'],
  ['Qa5', 'A su casa de siempre.', 'To its usual home.', 'a5c3'],
])
S('qn-c4', 2, 'terceras', 'Tercera {Nf3} y {c4}', 'Third {Nf3} and {c4}', 'QN', [
  ['c4', 'Echa a tu dama, pero deja {d4} sin peón que la vigile.', 'They kick your queen, but no pawn will guard {d4} any more.', 'c4d5'],
  ['Qa5', 'A su casa.', 'To its home.', 'a5d2'],
  ['Nc3', 'Desarrolla.', 'They develop.', 'c3d5'],
  ['e5', 'Ocupas el centro y miras a {d4}.', 'You take the centre and eye {d4}.', 'e5d4'],
])
S('qn-be2', 2, 'terceras', 'Tercera {Nf3} y {Be2}', 'Third {Nf3} and {Be2}', 'QN', [
  ['Be2', 'Sin prisa.', 'In no hurry.'],
  ['c6', 'Tus pasos.', 'Your steps.', 'c8f5'],
  'O-O',
  ['Bf5', 'Alfil fuera y {e6}.', 'Bishop out and {e6}.', 'f5c2'],
])
S('qn-d4-bd3', 2, 'terceras', 'Tercera {Nf3}, {d4} y {Bd3}', 'Third {Nf3}, {d4} and {Bd3}', 'QN d4 c6', [
  ['Bd3', 'Vigila {f5}.', 'It watches {f5}.', 'd3f5'],
  ['Bg4', 'Clavas el caballo: ahora {d4} es débil.', 'You pin the knight: now {d4} is weak.', 'g4f3'],
])
S('qn-d4-nc3', 1, 'terceras', 'Tercera {Nf3}, {d4} y {Nc3}', 'Third {Nf3}, {d4} and {Nc3}', 'QN d4 c6', [
  ['Nc3', 'Ahora sí ataca tu dama.', 'Now they do hit your queen.', 'c3d5'],
  ['Qa5', 'Ya estás en la principal.', 'You are in the main line now.', 'a5c3'],
])
S('qn-d4-c4', 1, 'terceras', 'Tercera {Nf3}, {d4} y {c4}', 'Third {Nf3}, {d4} and {c4}', 'QN d4 c6', [
  ['c4', 'Echa a tu dama y gana sitio.', 'They kick your queen and gain space.', 'c4d5'],
  ['Qd8', 'Con {d4} jugada, la dama vuelve a casa.', 'Once {d4} is played, the queen goes home.', 'd8d4'],
  'Nc3',
  ['Bf5', 'Y tu alfil, fuera antes de {e6}.', 'And your bishop comes out before {e6}.', 'f5c2'],
])
S('qn-d3', 3, 'terceras', 'Tercera {Nf3} y {d3}', 'Third {Nf3} and {d3}', 'QN', [
  ['d3', 'Muy modesta.', 'Very modest.'],
  ['c6', 'Tus pasos.', 'Your steps.', 'c8f5'],
])
S('qd-nf3', 1, 'terceras', 'Tercera jugada {d4}', 'Third move {d4}', 'Q', [
  ['d4', 'Centro primero.', 'The centre first.'],
  ['Nf6', 'Defiendes tu dama y desarrollas.', 'You defend your queen and develop.', 'f6e4'],
  'Nf3',
  ['c6', 'El muro de siempre.', 'The usual wall.', 'c8f5'],
])
S('qd-nc3', 1, 'terceras', 'Tercera {d4} y {Nc3}', 'Third {d4} and {Nc3}', 'QD', [
  ['Nc3', 'Ataca tu dama con ganancia de tiempo.', 'They hit your queen and gain time.', 'c3d5'],
  ['Qa5', 'La principal, otra vez.', 'The main line, again.', 'a5c3'],
])
S('qd-c4', 1, 'terceras', 'Tercera {d4} y {c4}', 'Third {d4} and {c4}', 'QD', [
  ['c4', 'Dos peones en el centro, y tu dama atacada.', 'Two pawns in the centre, and your queen under attack.', 'c4d5'],
  ['Qd8', 'A casa, mirando a {d4}.', 'Home, eyeing {d4}.', 'd8d4'],
  ['Nc3', 'Desarrolla y se olvida de {d4}.', 'They develop and forget {d4}.', 'c3d5'],
  ['e5', '¡Golpe! Si toma, cambias damas y {Ng4} va a por el peón de {e5}.', 'Strike! If they take, you trade queens and {Ng4} goes after the {e5} pawn.', 'e5d4'],
])
S('qd-c4-nf3', 2, 'terceras', 'Tercera {d4}, {c4} y {Nf3}', 'Third {d4}, {c4} and {Nf3}', 'QD c4 Qd8', [
  ['Nf3', 'Defiende {d4}.', 'They defend {d4}.', 'f3d4'],
  ['Bg4', 'Clavas al defensor.', 'You pin the defender.', 'g4f3'],
])
S('qd-be3', 3, 'terceras', 'Tercera {d4} y {Be3}', 'Third {d4} and {Be3}', 'QD', [
  ['Be3', 'Defiende {d4} con el alfil.', 'The bishop defends {d4}.', 'e3d4'],
  ['e5', 'Nadie atacó tu dama: golpeas el centro.', 'Nobody hit your queen, so you strike in the centre.', 'e5d4'],
])
S('qd-c3', 3, 'terceras', 'Tercera {d4} y {c3}', 'Third {d4} and {c3}', 'QD', [
  ['c3', 'Le quita {c3} a su caballo: tu dama se queda tranquila.', 'It takes {c3} from their knight: your queen can relax.', 'c3d4'],
  ['e5', 'Entonces, al centro.', 'So you go for the centre.', 'e5d4'],
])
S('q-c4', 1, 'terceras', 'Tercera jugada {c4}', 'Third move {c4}', 'Q', [
  ['c4', 'Echa a tu dama y deja un agujero en {d4}.', 'They kick your queen and leave a hole on {d4}.', 'c4d5'],
  ['Qa5', 'A su casa de siempre.', 'To its usual home.', 'a5d2'],
  'Nc3',
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
  'Nf3',
  ['e5', 'Vigilas {d4}, el agujero.', 'You watch {d4}, the hole.', 'e5d4'],
])
S('q-c4-nf3', 3, 'terceras', 'Tercera {c4} y {Nf3}', 'Third {c4} and {Nf3}', 'Q c4 Qa5', [
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3e5'],
  ['Nf6', 'Luego, {e5}.', 'Then {e5}.', 'f6e4'],
])
S('q-c4-qe2', 3, 'terceras', 'Tercera {c4} y {Qe2}', 'Third {c4} and {Qe2}', 'Q c4 Qa5', [
  ['Qe2', 'Tapa a su propio alfil.', 'It blocks their own bishop.'],
  ['Nc6', 'Con {Nd4} en mente: ataca la dama y {c2}.', 'With {Nd4} in mind: it hits the queen and {c2}.', 'c6d4'],
])
S('q-c4-b4', 2, 'terceras', 'Tercera {c4} y {b4}: error', 'Third {c4} and {b4}: a mistake', 'Q c4 Qa5', [
  ['b4', 'Ataca tu dama y abre la diagonal de su torre.', 'They hit your queen and open the long diagonal to their rook.', 'b4a5'],
  ['Qe5+', 'Jaque, y a la vez atacas la torre de {a1}.', 'Check, and you hit the {a1} rook at the same time.', 'e5a1'],
], bad)
S('q-qf3', 2, 'terceras', 'Ofrece cambiar damas', 'Offers to trade queens', 'Q', [
  ['Qf3', 'Quiere cambiar damas.', 'They want to trade queens.', 'f3d5'],
  ['Qxf3', 'Aceptas: se acabaron las persecuciones.', 'You accept: no more chasing.'],
  'Nxf3',
  ['Nf6', 'Partida igualada y cómoda.', 'A level and comfortable game.', 'f6e4'],
])
S('q-d3', 3, 'terceras', 'Tercera jugada {d3}', 'Third move {d3}', 'Q', [
  ['d3', 'Pasiva.', 'Passive.'],
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
  'Nc3',
  ['Qa5', 'Lo de siempre.', 'The usual.', 'a5c3'],
])
S('q-be2', 2, 'terceras', 'Olvida {g2} con {Be2}: error', 'Forgets {g2} with {Be2}: a mistake', 'Q', [
  ['Be2', 'Su alfil ya no defiende {g2}.', 'The bishop no longer defends {g2}.'],
  ['Qxg2', 'Peón gratis, y atacas la torre.', 'A free pawn, and you hit the rook.', 'g2h1'],
  ['Bf3', 'Ataca tu dama.', 'They hit your queen.', 'f3g2'],
  ['Qg6', 'Te vas con el peón.', 'You leave with the pawn.', 'g6c2'],
], bad)
S('q-bd3', 3, 'terceras', 'Olvida {g2} con {Bd3}: error', 'Forgets {g2} with {Bd3}: a mistake', 'Q', [
  ['Bd3', 'El mismo descuido.', 'The same slip.', 'd3h7'],
  ['Qxg2', 'Peón, y torre atacada.', 'A pawn, and the rook is hit.', 'g2h1'],
  ['Qf3', 'Defiende la torre cambiando damas.', 'They save the rook by trading queens.', 'f3g2'],
  ['Qxf3', 'Cambias: con un peón de más, te conviene.', 'You trade: it suits you when you are a pawn up.'],
], bad)
S('q-c3', 3, 'terceras', 'Tercera jugada {c3}', 'Third move {c3}', 'Q', [
  ['c3', 'Prepara {d4}, pero quita {c3} a su caballo.', 'They prepare {d4}, but take {c3} from their knight.'],
  ['Nf6', 'Tu dama se queda en el centro.', 'Your queen stays in the centre.', 'f6e4'],
  'd4',
  ['e5', 'Golpeas ya.', 'You strike now.', 'e5d4'],
])
S('q-b3', 2, 'terceras', 'Abre la diagonal con {b3}: error', 'Opens the diagonal with {b3}: a mistake', 'Q', [
  ['b3', 'Quiere {Bb2}, pero su torre de {a1} queda a la vista.', 'They want {Bb2}, but the {a1} rook is in plain sight.'],
  ['Qe5+', 'Jaque y ataque a la torre.', 'Check, and you hit the rook.', 'e5a1'],
  ['Qe2', 'Tapa el jaque.', 'They block the check.', 'e2e5'],
  ['Qxa1', 'Torre gratis.', 'A free rook.', 'a1b1'],
], bad)
S('q-bc4', 1, 'terceras', 'Regala el alfil: error', 'Gives the bishop away: a mistake', 'Q', [
  ['Bc4', 'Ataca tu dama… pero nadie defiende el alfil.', 'It hits your queen… but nobody defends the bishop.', 'c4d5'],
  ['Qxc4', 'Alfil gratis.', 'A free bishop.', 'c4c2'],
], bad)
S('q-qe2', 3, 'terceras', 'Tercera jugada {Qe2}', 'Third move {Qe2}', 'Q', [
  ['Qe2', 'Tapa a su alfil.', 'It blocks their bishop.', 'e2e7'],
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
  'Nc3',
  ['Qa5', 'Lo de siempre.', 'The usual.', 'a5c3'],
])

// ── Avanza: 2.e5 ──
S('ad-nf3', 1, 'avanza', 'No cambia y avanza', 'Does not trade and pushes', 'I', [
  ['e5', 'Esquiva el choque y gana sitio.', 'They dodge the clash and gain space.', 'e5f6'],
  ['Bf5', 'Alfil fuera antes de {e6}: como en la Caro, pero con {c5} de una vez.', 'Bishop out before {e6}: like the Caro, but with {c5} in one go.', 'f5c2'],
  ['d4', 'Sostiene {e5}.', 'They support {e5}.', 'd4e5'],
  ['e6', 'Cierras con el alfil ya fuera.', 'You close up with the bishop already out.', 'e6d5'],
  ['Nf3', 'Lo natural.', 'The natural move.', 'f3d4'],
  ['c5', 'El golpe: atacas {d4}, la base de sus peones.', 'The strike: you hit {d4}, the base of their pawns.', 'c5d4'],
  ['c3', 'Lo sostiene.', 'They support it.', 'c3d4'],
  ['Nc6', 'Otro atacante contra {d4}.', 'One more attacker against {d4}.', 'c6d4'],
])
S('ad-nf3-bb5', 2, 'avanza', 'Avanza y da jaque en {b5}', 'Pushes and checks on {b5}', 'AD Nf3 c5', [
  ['Bb5+', 'Un jaque para frenarte.', 'A check to slow you down.', 'b5e8'],
  ['Nc6', 'Tapas sacando pieza.', 'You block and develop.', 'c6d4'],
])
S('ad-bd3', 1, 'avanza', 'Avanza y cambia alfiles', 'Pushes and trades bishops', 'AD', [
  ['Bd3', 'Ofrece el cambio.', 'They offer the trade.', 'd3f5'],
  ['Bxd3', 'Cambias: era su mejor alfil.', 'You trade: that was their best bishop.'],
  'Qxd3',
  ['c5', 'Y a por {d4}.', 'And go for {d4}.', 'c5d4'],
])
S('ad-nc3', 2, 'avanza', 'Avanza y saca {Nc3}', 'Pushes and plays {Nc3}', 'AD', [
  ['Nc3', 'Ya no podrá jugar {c3}.', 'Now {c3} is not possible.', 'c3b5'],
  ['c5', 'Por eso {c5} molesta más.', 'So {c5} hurts even more.', 'c5d4'],
])
S('ad-c3', 1, 'avanza', 'Avanza y refuerza con {c3}', 'Pushes and backs up with {c3}', 'AD', [
  ['c3', 'Refuerza {d4} por adelantado.', 'They back up {d4} in advance.', 'c3d4'],
  ['c5', 'Lo atacas igual.', 'You attack it all the same.', 'c5d4'],
])
S('ad-c4', 2, 'avanza', 'Avanza y rompe con {c4}', 'Pushes and breaks with {c4}', 'AD', [
  ['c4', 'Ataca {d5}.', 'They hit {d5}.', 'c4d5'],
  ['dxc4', 'Tomas: {d5} queda para tus caballos.', 'You take: {d5} is for your knights.'],
  'Bxc4',
  ['Ne7', 'Camino de {d5}, delante de su peón solo.', 'On its way to {d5}, in front of the lonely pawn.', 'e7d5'],
])
S('ad-f4', 2, 'avanza', 'Avanza y refuerza con {f4}', 'Pushes and backs up with {f4}', 'AD', [
  ['f4', 'Tres peones, y ninguna pieza fuera.', 'Three pawns, and no pieces out.', 'f4e5'],
  ['c5', 'A la base.', 'Go for the base.', 'c5d4'],
])
S('ad-be3', 3, 'avanza', 'Avanza y saca {Be3}', 'Pushes and plays {Be3}', 'AD', [
  ['Be3', 'Vigila {c5}.', 'It watches {c5}.', 'e3d4'],
  ['Ne7', 'Desarrollas. {c5} llegará con {Nbc6}.', 'You develop. {c5} will come after {Nbc6}.', 'e7c6'],
])
S('ad-g4', 2, 'avanza', 'Avanza y ataca tu alfil con {g4}', 'Pushes and hits your bishop with {g4}', 'AD', [
  ['g4', 'Persigue a tu alfil.', 'They chase your bishop.', 'g4f5'],
  ['Be4', 'Atacas la torre de {h1}.', 'You hit the {h1} rook.', 'e4h1'],
  ['f3', 'La tapa y debilita a su rey.', 'They block and weaken their king.', 'f3e4'],
  ['Bg6', 'Te apartas. Sus peones se han pasado de largo.', 'You step aside. Their pawns have gone too far.', 'g6c2'],
])
S('a-bd3', 2, 'avanza', 'Avanza y ofrece alfiles enseguida', 'Pushes and offers bishops at once', 'A', [
  ['Bd3', 'Ofrece el cambio antes de {d4}.', 'They offer the trade before {d4}.', 'd3f5'],
  ['Bxd3', 'Aceptas.', 'You accept.'],
  'cxd3',
  ['Nc6', 'Atacas {e5}, que nadie defiende.', 'You hit {e5}, which nobody defends.', 'c6e5'],
])
S('a-nf3-d4', 1, 'avanza', 'Avanza y saca antes el caballo', 'Pushes with the knight first', 'A', [
  ['Nf3', 'Defiende {e5}.', 'They defend {e5}.', 'f3e5'],
  ['e6', 'Tus pasos.', 'Your steps.', 'e6d5'],
  'd4',
  ['c5', 'El golpe de siempre.', 'The usual strike.', 'c5d4'],
])
S('a-nf3-nc3', 3, 'avanza', 'Avanza, {Nf3} y {Nc3}', 'Pushes, {Nf3} and {Nc3}', 'A Nf3 e6', [
  ['Nc3', 'Sin peón en {d4}, el centro está libre.', 'With no pawn on {d4}, the centre is free.', 'c3d5'],
  ['d4', 'Echas al caballo y ganas sitio.', 'You kick the knight and gain space.', 'd4c3'],
])
S('a-nf3-d3', 3, 'avanza', 'Avanza, {Nf3} y {d3}', 'Pushes, {Nf3} and {d3}', 'A Nf3 e6', [
  ['d3', 'No sostiene {e5} con un peón.', 'No pawn supports {e5}.'],
  ['c5', 'Ocupas el centro. Luego, {Nc6} contra {e5}.', 'You take the centre. Then {Nc6} against {e5}.', 'c5d4'],
])
S('a-qf3', 2, 'avanza', 'Avanza y olvida {c2}: error', 'Pushes and forgets {c2}: a mistake', 'A', [
  ['Qf3', 'Ataca tu alfil, pero deja {c2}.', 'They hit your bishop but leave {c2}.', 'f3f5'],
  ['Bxc2', 'Se aparta comiendo un peón.', 'It steps aside and takes a pawn.', 'c2b1'],
], bad)
S('a-d3', 3, 'avanza', 'Avanza y {d3}', 'Pushes and {d3}', 'A', [
  ['d3', 'Floja: {e5} se queda sin apoyo.', 'Weak: {e5} has no support.'],
  ['e6', 'Tus pasos. Luego, {c5} y {Nc6}.', 'Your steps. Then {c5} and {Nc6}.', 'e6d5'],
])
S('a-f4', 3, 'avanza', 'Avanza y {f4}', 'Pushes and {f4}', 'A', [
  ['f4', 'Sostiene {e5}.', 'They support {e5}.', 'f4e5'],
  ['e6', 'Tus pasos.', 'Your steps.', 'e6d5'],
])
S('a-nc3', 3, 'avanza', 'Avanza y {Nc3}', 'Pushes and {Nc3}', 'A', [
  ['Nc3', 'Mira a {d5}.', 'It eyes {d5}.', 'c3d5'],
  ['e6', 'Lo sostienes.', 'You hold it.', 'e6d5'],
  'd4',
  ['c5', 'Golpe a la base.', 'Strike at the base.', 'c5d4'],
])
S('a-g4', 3, 'avanza', 'Avanza y {g4} enseguida', 'Pushes and {g4} at once', 'A', [
  ['g4', 'Echa a tu alfil.', 'They kick your bishop.', 'g4f5'],
  ['Be4', 'Atacas la torre.', 'You hit the rook.', 'e4h1'],
  ['f3', 'La tapa.', 'They block.', 'f3e4'],
  ['Bg6', 'Y te apartas. Su rey no tiene abrigo.', 'And you step aside. Their king has no cover.', 'g6c2'],
])

// ── Regala e4: 2.Nf3 ──
S('t-ng5', 1, 'nf3', 'Olvida {e4} con {Nf3}', 'Forgets {e4} with {Nf3}', 'I', [
  ['Nf3', 'Muy común, y deja {e4} sin defensa.', 'Very common, and it leaves {e4} undefended.', 'f3e5'],
  ['dxe4', 'Peón gratis, y atacas el caballo.', 'A free pawn, and you hit the knight.', 'e4f3'],
  ['Ng5', 'Va a por el peón de {e4}.', 'It goes after the {e4} pawn.', 'g5e4'],
  ['e5', 'Tu dama ataca ahora el caballo.', 'Your queen now hits the knight.', 'd8g5'],
  ['Nxe4', 'Recupera el peón.', 'They win the pawn back.'],
  ['f5', 'Y lo vuelves a echar.', 'And you kick it again.', 'f5e4'],
  ['Ng3', 'Tres saltos para acabar aquí.', 'Three jumps to end up here.', 'g3f5'],
  ['Nf6', 'Dos peones en el centro y mejor desarrollo.', 'Two pawns in the centre and better development.', 'f6e4'],
])
S('tg-bc4', 1, 'nf3', '{Ng5} y sueña con {f7}: error', '{Ng5} and dreams of {f7}: a mistake', 'TG', [
  ['Bc4', 'Dos piezas contra {f7}, pero su caballo está colgando.', 'Two pieces against {f7}, but the knight is hanging.', 'c4f7'],
  ['Qxg5', 'Caballo gratis, y miras a {g2}.', 'A free knight, and you eye {g2}.', 'g5g2'],
], bad)
S('tg-nc3', 1, 'nf3', '{Ng5} y olvida el caballo: error', '{Ng5} and forgets the knight: a mistake', 'TG', [
  ['Nc3', 'Va a por {e4} y no ve tu dama.', 'They go for {e4} and miss your queen.', 'c3e4'],
  ['Qxg5', 'Caballo gratis. Pasa mucho.', 'A free knight. It happens a lot.', 'g5d2'],
], bad)
S('tg-h4', 2, 'nf3', '{Ng5} y lo defiende con {h4}', '{Ng5}, defending with {h4}', 'TG', [
  ['h4', 'Defiende el caballo.', 'They defend the knight.', 'h4g5'],
  ['h6', 'Lo echas de todos modos.', 'You kick it anyway.', 'h6g5'],
])
S('tg-d3', 2, 'nf3', '{Ng5} y {d3}', '{Ng5} and {d3}', 'TG', [
  ['d3', '¡Cuidado! Su alfil de {c1} defiende el caballo: no lo tomes.', 'Careful! The {c1} bishop defends the knight: do not take it.', 'd3e4'],
  ['Be7', 'Lo atacas otra vez, sacando pieza.', 'You hit it again and develop.', 'e7g5'],
])
S('tg-d4', 2, 'nf3', '{Ng5} y {d4}', '{Ng5} and {d4}', 'TG', [
  ['d4', 'También defiende el caballo con el alfil.', 'This also defends the knight with the bishop.', 'd4e5'],
  ['Qxd4', 'Come. Si cambia damas, te quedas con dos peones en el centro.', 'Take it. If they trade queens, you are left with two pawns in the centre.', 'd4f2'],
])
S('te-d4', 1, 'nf3', 'Olvida {e4} y salta a {e5}', 'Forgets {e4} and jumps to {e5}', 'T', [
  ['Ne5', 'Mira a {f7}.', 'It eyes {f7}.', 'e5f7'],
  ['Nd7', 'Le ofreces cambiar su única pieza.', 'You offer to trade their only piece.', 'd7e5'],
  ['d4', 'Sostiene el caballo.', 'They support the knight.', 'd4e5'],
  ['exd3', 'Comes al paso.', 'You take en passant.', 'd3c2'],
])
S('te-nxd7', 2, 'nf3', 'Salta a {e5} y cambia', 'Jumps to {e5} and trades', 'TE', [
  ['Nxd7', 'Cambia.', 'They trade.', 'd7f8'],
  ['Bxd7', 'Retomas sacando pieza. Peón de más.', 'You take back and develop. A pawn up.', 'd7c6'],
])
S('te-nc4', 2, 'nf3', 'Salta a {e5} y se va a {c4}', 'Jumps to {e5} and goes to {c4}', 'TE', [
  ['Nc4', 'Se retira.', 'It retreats.', 'c4e5'],
  ['Ngf6', 'Defiendes tu peón de {e4}.', 'You defend your {e4} pawn.', 'f6e4'],
])
S('t-ng1', 1, 'nf3', 'Olvida {e4} y vuelve a casa: error', 'Forgets {e4} and goes back home: a mistake', 'T', [
  ['Ng1', 'Peón perdido y ninguna pieza fuera.', 'A pawn down and no pieces out.'],
  ['Nf6', 'Lo defiendes desarrollando.', 'You defend it and develop.', 'f6e4'],
  'Nc3',
  ['Bf5', 'Otro defensor. El peón es tuyo.', 'One more defender. The pawn is yours.', 'f5e4'],
], bad)
S('t-nd4', 1, 'nf3', 'Olvida {e4} y pierde el caballo: error', 'Forgets {e4} and loses the knight: a mistake', 'T', [
  ['Nd4', 'Tu columna d está abierta…', 'Your d-file is open…', 'd4f5'],
  ['Qxd4', '…y tu dama se lo come.', '…and your queen takes it.', 'd4f2'],
], bad)
S('t-bc4', 2, 'nf3', 'No ve que atacas el caballo: error', 'Misses that the knight is hit: a mistake', 'T', [
  ['Bc4', 'Mira a {f7} y olvida su caballo.', 'It eyes {f7} and forgets the knight.', 'c4f7'],
  ['exf3', 'Caballo gratis.', 'A free knight.', 'f3g2'],
], bad)
S('t-nh4', 2, 'nf3', 'El caballo se encierra en {h4}: error', 'The knight traps itself on {h4}: a mistake', 'T', [
  ['Nh4', 'En el borde y sin salida.', 'On the edge with no way out.', 'h4f5'],
  ['g5', 'No tiene ninguna casilla buena.', 'It has no good square.', 'g5h4'],
], bad)

// ── 2.Nc3 ──
S('ce-ng3', 1, 'nc3', 'Segunda jugada {Nc3}', 'Second move {Nc3}', 'I', [
  ['Nc3', 'Defiende {e4} con el caballo.', 'The knight defends {e4}.', 'c3d5'],
  ['d4', 'Lo echas y ganas sitio.', 'You kick it and gain space.', 'd4c3'],
  ['Nce2', 'Se queda tapando a su alfil y a su dama.', 'It blocks its own bishop and queen.', 'e2d4'],
  ['e5', 'Defiendes {d4}. Gran centro.', 'You defend {d4}. A big centre.', 'e5d4'],
  ['Ng3', 'Busca {f5}.', 'It looks for {f5}.', 'g3f5'],
  ['Be6', 'Vigilas {f5} y {c4}, las casillas de sus piezas.', 'You watch {f5} and {c4}, the squares their pieces want.', 'e6c4'],
])
S('ce-nf3', 1, 'nc3', '{Nc3} y ataca {e5}', '{Nc3} and hits {e5}', 'CE', [
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['Nc6', 'Lo defiendes.', 'You defend it.', 'c6e5'],
  'd3',
  ['Nf6', 'Desarrollas atacando {e4}.', 'You develop and hit {e4}.', 'f6e4'],
])
S('ce-d3', 1, 'nc3', '{Nc3} y {d3}', '{Nc3} and {d3}', 'CE', [
  ['d3', 'Cierra el centro.', 'They close the centre.', 'd3e4'],
  ['c5', 'Una cadena de peones que le quita todo el sitio.', 'A pawn chain that takes all their room.', 'c5d4'],
])
S('ce-f4', 2, 'nc3', '{Nc3} y ataca con {f4}', '{Nc3} and strikes with {f4}', 'CE', [
  ['f4', 'Ataca {e5}.', 'They hit {e5}.', 'f4e5'],
  ['exf4', 'Tomas: su rey queda más abierto.', 'You take: their king is more open.', 'd8h4'],
])
S('ce-c3', 2, 'nc3', '{Nc3} y ataca {d4} con {c3}', '{Nc3} and hits {d4} with {c3}', 'CE', [
  ['c3', 'Ataca {d4}.', 'They hit {d4}.', 'c3d4'],
  ['c5', 'Lo sostienes.', 'You hold it.', 'c5d4'],
])
S('cd-c3', 1, 'nc3', '{Nc3} y salta a {d5}', '{Nc3} and jumps to {d5}', 'C', [
  ['Nd5', 'Salta hacia delante… y se queda casi sin salida.', 'It jumps forward… and has almost no way back.', 'd5c7'],
  ['e5', 'Defiendes {d4}. Ahora amenazas {c6}.', 'You defend {d4}. Now {c6} is a threat.', 'e5d4'],
  ['c3', 'Le busca una salida por {b4}.', 'They look for a way out through {b4}.', 'c3d4'],
  ['c6', 'Lo echas.', 'You kick it.', 'c6d5'],
])
S('cd-nf3', 1, 'nc3', '{Nd5} y pierde el caballo: error', '{Nd5} and loses the knight: a mistake', 'CD', [
  ['Nf3', 'Ataca {e5} y no ve la amenaza.', 'They hit {e5} and miss the threat.', 'f3e5'],
  ['c6', 'El caballo de {d5} no tiene adónde ir.', 'The {d5} knight has nowhere to go.', 'c6d5'],
], bad)
S('cd-bc4', 2, 'nc3', '{Nd5} y defiende con {Bc4}: error', '{Nd5}, defending with {Bc4}: a mistake', 'CD', [
  ['Bc4', 'Lo defiende, pero no le da salida.', 'It defends the knight but gives it no way out.', 'c4d5'],
  ['c6', 'Ataca igual: cae el caballo.', 'You attack it all the same: the knight falls.', 'c6d5'],
], bad)
S('cd-d3', 2, 'nc3', '{Nd5} y {d3}: error', '{Nd5} and {d3}: a mistake', 'CD', [
  ['d3', 'No ve {c6}.', 'They miss {c6}.'],
  ['c6', 'El caballo se queda atrapado.', 'The knight is trapped.', 'c6d5'],
], bad)
S('c-nb5', 1, 'nc3', '{Nc3} y salta a {b5}', '{Nc3} and jumps to {b5}', 'C', [
  ['Nb5', 'Ataca {d4}.', 'They hit {d4}.', 'b5d4'],
  ['Nc6', 'Lo defiendes.', 'You defend it.', 'c6d4'],
  ['Nf3', 'Más presión.', 'More pressure.', 'f3d4'],
  ['e5', 'Todo sujeto. Luego echas al caballo con {a6}.', 'All held. Next, {a6} kicks the knight.', 'a7a6'],
])
S('c-nb5-c3', 3, 'nc3', '{Nb5} y {c3}', '{Nb5} and {c3}', 'C Nb5 Nc6', [
  ['c3', 'Ataca {d4} otra vez.', 'They hit {d4} again.', 'c3d4'],
  ['e5', 'Lo sostienes.', 'You hold it.', 'e5d4'],
])
S('c-nb1', 2, 'nc3', '{Nc3} y vuelve a {b1}', '{Nc3} and back to {b1}', 'C', [
  ['Nb1', 'De vuelta a casa: dos turnos perdidos.', 'Back home: two moves lost.'],
  ['e5', 'Centro para ti.', 'The centre is yours.', 'e5d4'],
  'Nf3',
  ['Nc6', 'Defiendes {e5}.', 'You defend {e5}.', 'c6e5'],
])
S('c-bb5', 3, 'nc3', '{Nc3}, y un jaque que olvida el caballo: error', '{Nc3}, and a check that forgets the knight: a mistake', 'C', [
  ['Bb5+', 'Un jaque, con el caballo atacado.', 'A check, with the knight under attack.', 'b5e8'],
  ['c6', 'Ahora atacas dos piezas a la vez. Una cae.', 'Now you hit two pieces at once. One will fall.', 'c6b5'],
], bad)
S('c-bc4', 3, 'nc3', '{Nc3} y olvida el caballo con {Bc4}: error', '{Nc3} and forgets the knight with {Bc4}: a mistake', 'C', [
  ['Bc4', 'Mira a {f7} y olvida el caballo.', 'It eyes {f7} and forgets the knight.', 'c4f7'],
  ['dxc3', 'Caballo gratis. Vigila {Qf3} y no pasa nada.', 'A free knight. Watch out for {Qf3} and all is well.', 'c3b2'],
], bad)
S('c-nf3', 2, 'nc3', '{Nc3} y olvida el caballo con {Nf3}: error', '{Nc3} and forgets the knight with {Nf3}: a mistake', 'C', [
  ['Nf3', 'Ataca {d4}, pero su otro caballo cuelga.', 'They hit {d4}, but the other knight hangs.', 'f3d4'],
  ['dxc3', 'Caballo gratis.', 'A free knight.', 'c3b2'],
], bad)

// ── 2.d4 y 2.d3 ──
S('dn-f3', 1, 'd4', 'Da un peón: {d4} y {f3}', 'Gives a pawn: {d4} and {f3}', 'I', [
  ['d4', 'Un gambito: da {e4} para atacar.', 'A gambit: {e4} in exchange for an attack.', 'd4e5'],
  ['dxe4', 'Acepta.', 'Accept it.', 'e4d3'],
  ['Nc3', 'Va a por él.', 'They go for it.', 'c3e4'],
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6e4'],
  ['f3', 'Abre líneas para sus piezas.', 'They open lines for their pieces.', 'f3e4'],
  ['exf3', 'Otro peón.', 'One more pawn.', 'f3g2'],
  ['Nxf3', 'Piezas activas a cambio del peón.', 'Active pieces for the pawn.', 'f3e5'],
  ['e6', 'Muro, alfil a {e7} y enroque. El peón de más se notará al final.', 'A wall, bishop to {e7} and castling. The extra pawn will tell in the end.', 'f8e7'],
])
S('dn-qxf3', 1, 'd4', 'Da dos peones: retoma con la dama', 'Gives two pawns: takes back with the queen', 'DN f3 exf3', [
  ['Qxf3', 'Ataca {b7}, pero deja {d4} sin defensa.', 'It hits {b7} but leaves {d4} undefended.', 'f3b7'],
  ['Qxd4', 'Dos peones de más.', 'Two pawns up.', 'd4c3'],
], bad)
S('dn-bg5', 2, 'd4', '{d4}, {Nc3} y {Bg5}', '{d4}, {Nc3} and {Bg5}', 'DN', [
  ['Bg5', 'Quiere cambiar al defensor de {e4}.', 'They want to trade the {e4} defender.', 'g5f6'],
  ['Bf5', 'Otro defensor.', 'One more defender.', 'f5e4'],
])
S('dn-bc4', 2, 'd4', '{d4}, {Nc3} y {Bc4}', '{d4}, {Nc3} and {Bc4}', 'DN', [
  ['Bc4', 'Apunta a {f7}.', 'It aims at {f7}.', 'c4f7'],
  ['e6', 'Le cierras la diagonal. Sigues con el peón.', 'You close its diagonal. You keep the pawn.', 'e6d5'],
])
S('dn-be3', 3, 'd4', '{d4}, {Nc3} y {Be3}', '{d4}, {Nc3} and {Be3}', 'DN', [
  ['Be3', 'Desarrolla.', 'They develop.', 'e3d4'],
  ['Bf5', 'Defiendes {e4} otra vez.', 'You defend {e4} again.', 'f5e4'],
])
S('d-f3', 1, 'd4', '{d4} y {f3} enseguida', '{d4} and {f3} at once', 'D', [
  ['f3', 'Quiere un centro grande.', 'They want a big centre.', 'f3e4'],
  ['Nf6', 'Saca pieza y sostiene {e4}.', 'You develop and hold {e4}.', 'f6e4'],
  ['fxe4', 'Recupera el peón y descuida su rey.', 'They win the pawn back and neglect their king.', 'e4d5'],
  ['Nxe4', 'Lo comes: ya tienes un peón de más.', 'You take it: you are a pawn up.', 'e4f2'],
])
S('d-f3-nc3', 2, 'd4', '{d4}, {f3} y {Nc3}', '{d4}, {f3} and {Nc3}', 'D f3 Nf6', [
  ['Nc3', 'Otro atacante contra {e4}.', 'One more attacker against {e4}.', 'c3e4'],
  ['exf3', 'La posición que ya conoces.', 'The position you already know.', 'f3g2'],
  'Nxf3',
  ['e6', 'Los mismos pasos: {Be7} y enroque.', 'The same steps: {Be7} and castling.', 'f8e7'],
])
S('d-bc4', 2, 'd4', '{d4} y {Bc4}', '{d4} and {Bc4}', 'D', [
  ['Bc4', 'No recupera el peón.', 'They do not win the pawn back.', 'c4f7'],
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6e4'],
])
S('d-c4', 3, 'd4', '{d4} y {c4}: error', '{d4} and {c4}: a mistake', 'D', [
  ['c4', 'Mucho centro, pero nadie lo sostiene.', 'A lot of centre, but nothing holds it.', 'c4d5'],
  ['e5', 'Golpeas {d4}. Peón de más y piezas libres.', 'You hit {d4}. A pawn up and free pieces.', 'e5d4'],
], bad)
S('d-d5', 3, 'd4', '{d4} y avanza a {d5}: error', '{d4} and pushes to {d5}: a mistake', 'D', [
  ['d5', 'Otro peón solo.', 'One more lonely pawn.', 'd5e6'],
  ['Nf6', 'Atacas {d5} y defiendes {e4}.', 'You hit {d5} and defend {e4}.', 'f6d5'],
], bad)
S('d-ne2', 3, 'd4', '{d4} y {Ne2}', '{d4} and {Ne2}', 'D', [
  ['Ne2', 'El caballo irá a {g3}.', 'The knight will go to {g3}.', 'e2g3'],
  ['Nf6', 'Defiendes {e4} antes de que llegue.', 'You defend {e4} before it gets there.', 'f6e4'],
])
S('d-be3', 3, 'd4', '{d4} y {Be3}', '{d4} and {Be3}', 'D', [
  ['Be3', 'Defiende {d4}, pero no recupera.', 'They defend {d4} but do not win the pawn back.', 'e3d4'],
  ['Nf6', 'El peón de más es tuyo.', 'The extra pawn is yours.', 'f6e4'],
])
S('e-dxe4', 1, 'd4', 'Defiende con {d3}', 'Defends with {d3}', 'I', [
  ['d3', 'Defiende {e4} sin ambición.', 'They defend {e4}, with little ambition.', 'd3e4'],
  ['dxe4', 'Cambias.', 'You trade.', 'e4d3'],
  ['dxe4', 'Retoma.', 'They take back.'],
  ['Qxd1+', 'Damas fuera: su rey ya no podrá enrocar.', 'Queens off: their king can no longer castle.'],
  'Kxd1',
  ['e5', 'Ocupas el centro. {Be6} y enroque largo con jaque a la vista.', 'You take the centre. {Be6} and castling long, with a check in sight.', 'c8e6'],
])
S('e-nc3', 2, 'd4', '{d3} y ofrece un peón con {Nc3}', '{d3} and offers a pawn with {Nc3}', 'E', [
  ['Nc3', 'Un gambito casero.', 'A home-made gambit.', 'c3e4'],
  ['exd3', 'Acepta.', 'Accept it.', 'd3c2'],
  'Bxd3',
  ['Nf6', 'Desarrolla: {e6}, {Be7} y enroque.', 'Develop: {e6}, {Be7} and castling.', 'e7e6'],
])
S('e-d4', 1, 'd4', '{d3}, y luego regala el peón: error', '{d3}, then gives the pawn away: a mistake', 'E', [
  ['d4', 'No recupera {e4}.', 'They do not take back on {e4}.'],
  ['Nf6', 'Lo defiendes: peón de más.', 'You defend it: a pawn up.', 'f6e4'],
], bad)
S('e-f3', 3, 'd4', '{d3} y {f3}: error', '{d3} and {f3}: a mistake', 'E', [
  ['f3', 'Abre a su rey.', 'They open up their king.', 'f3e4'],
  ['exf3', 'Un peón más.', 'One more pawn.', 'f3g2'],
], bad)

// ── Otras segundas jugadas ──
S('i-f3', 2, 'otras', 'Defiende con {f3}', 'Defends with {f3}', 'I', [
  ['f3', 'Defiende {e4} y descubre a su rey.', 'It defends {e4} and uncovers their king.', 'f3e4'],
  ['dxe4', 'Cambias.', 'You trade.', 'e4f3'],
  ['fxe4', 'Retoma.', 'They take back.'],
  ['e5', 'Frenas {d4} y sueñas con {Qh4+}.', 'You stop {d4} and dream of {Qh4+}.', 'd8h4'],
])
S('i-f3-nc3', 3, 'otras', '{f3} y ofrece el peón con {Nc3}', '{f3} and offers the pawn with {Nc3}', 'I f3 dxe4', [
  ['Nc3', 'No retoma.', 'They do not take back.', 'c3e4'],
  ['exf3', 'Lo aceptas.', 'You accept it.', 'f3g2'],
  'Nxf3',
  ['Nf6', 'Desarrollas con un peón de más.', 'You develop, a pawn up.', 'f6e4'],
])
S('i-qf3', 1, 'otras', 'Saca la dama a {f3}: error', 'Brings the queen to {f3}: a mistake', 'I', [
  ['Qf3', 'La dama, demasiado pronto.', 'The queen, too early.', 'f3f7'],
  ['dxe4', 'La obligas a comer.', 'You force it to take.', 'e4f3'],
  ['Qxe4', 'Recupera.', 'They take back.', 'e4e7'],
  ['Nf6', 'Y sacas pieza atacándola.', 'And you develop by hitting it.', 'f6e4'],
], bad)
S('i-f4', 2, 'otras', 'Regala {e4} con {f4}: error', 'Gives {e4} away with {f4}: a mistake', 'I', [
  ['f4', 'Quiere un ataque y olvida {e4}.', 'They want an attack and forget {e4}.', 'f4e5'],
  ['dxe4', 'Peón gratis.', 'A free pawn.', 'e4d3'],
  'Nc3',
  ['Nf6', 'Lo conservas.', 'You keep it.', 'f6e4'],
], bad)
S('i-bc4', 1, 'otras', 'Pone el alfil en {c4}: error', 'Puts the bishop on {c4}: a mistake', 'I', [
  ['Bc4', 'La jugada de siempre… pero tu peón ataca {c4}.', 'A habit move… but your pawn attacks {c4}.', 'c4d5'],
  ['dxc4', 'Alfil gratis.', 'A free bishop.', 'c4b3'],
], bad)
S('i-bd3', 3, 'otras', 'Defiende con {Bd3}', 'Defends with {Bd3}', 'I', [
  ['Bd3', 'Defiende {e4} tapando su peón d.', 'It defends {e4} and blocks the d-pawn.', 'd3e4'],
  ['dxe4', 'Cambias.', 'You trade.', 'e4d3'],
  'Bxe4',
  ['Nf6', 'Atacas el alfil y ganas un turno.', 'You hit the bishop and gain a move.', 'f6e4'],
])
S('i-bb5', 2, 'otras', 'Da jaque y olvida {e4}', 'Gives a check and forgets {e4}', 'I', [
  ['Bb5+', 'Un jaque sin apoyo.', 'A check with no support.', 'b5e8'],
  ['c6', 'Tapas atacando el alfil.', 'You block and hit the bishop.', 'c6b5'],
  ['Ba4', 'Se aparta y deja {e4}.', 'It steps aside and leaves {e4}.'],
  ['dxe4', 'Peón gratis.', 'A free pawn.', 'e4d3'],
])
S('i-qh5', 1, 'otras', 'Saca la dama a {h5}: error', 'Brings the queen to {h5}: a mistake', 'I', [
  ['Qh5', 'Mira a {f7} y a {d5}.', 'It eyes {f7} and {d5}.', 'h5f7'],
  ['Nf6', 'Sacas pieza y la echas. Después cae {e4}.', 'You develop and kick it. Then {e4} falls.', 'f6h5'],
], bad)
S('i-c4', 3, 'otras', 'Ataca {d5} con {c4}: error', 'Hits {d5} with {c4}: a mistake', 'I', [
  ['c4', 'Ataca, pero no defiende {e4}.', 'They attack but do not defend {e4}.', 'c4d5'],
  ['dxe4', 'Peón, y {d4} se queda débil.', 'A pawn, and {d4} is left weak.', 'e4d3'],
], bad)
S('i-c3', 3, 'otras', 'Olvida {e4} con {c3}', 'Forgets {e4} with {c3}', 'I', [
  ['c3', 'Prepara {d4}, pero deja {e4}.', 'They prepare {d4} but leave {e4}.'],
  ['dxe4', 'Peón gratis.', 'A free pawn.', 'e4d3'],
])
S('i-b3', 3, 'otras', 'Olvida {e4} con {b3}: error', 'Forgets {e4} with {b3}: a mistake', 'I', [
  ['b3', 'Prepara {Bb2}, pero deja {e4}.', 'They prepare {Bb2} but leave {e4}.'],
  ['dxe4', 'Peón gratis.', 'A free pawn.', 'e4d3'],
], bad)
S('i-qe2', 3, 'otras', 'Defiende con la dama', 'Defends with the queen', 'I', [
  ['Qe2', 'Defiende {e4} y encierra a su alfil.', 'It defends {e4} and shuts in the bishop.', 'e2e4'],
  ['dxe4', 'La haces salir.', 'You draw it out.', 'e4d3'],
  'Qxe4',
  ['Nf6', 'La persigues desarrollando.', 'You chase it while developing.', 'f6e4'],
])

// ── Planes ──
P('sacar-todo', 1, 'La principal: completa el desarrollo', 'The main line: finish developing', 'BC Bd2 e6 Qe2 Bb4', [
  ['Nbd7', 'Vigilas {e5} y {c5}.', 'You watch {e5} and {c5}.'],
  ['Qc7', 'La dama, a cubierto.', 'The queen takes cover.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Rad8', 'La torre, frente a {d4}.', 'The rook lines up against {d4}.'],
], 'Muro en {c6} y {e6}, alfil fuera y presión sobre {d4}: ese es tu dibujo.', 'A wall on {c6} and {e6}, the bishop outside and pressure on {d4}: that is your setup.')
P('contra-c4', 2, 'Contra {c4} y {d4}: el golpe {c5}', 'Against {c4} and {d4}: the {c5} strike', 'QN d4 c6 Be2 Bf5 O-O e6 c4 Qd8 Nc3 Nbd7', [
  ['Be7', 'Sales y preparas el enroque.', 'You develop and prepare castling.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['c5', 'Con todo listo, golpeas {d4}.', 'Once ready, you strike at {d4}.'],
  ['Qb6', 'La dama también presiona.', 'The queen adds pressure.'],
], 'Él tiene más sitio, pero {d4} es su punto débil. No golpees antes de enrocar.', 'They have more space, but {d4} is their weak spot. Do not strike before castling.')
P('contra-e5', 1, 'Si avanza: todos contra {d4}', 'If they push: everyone against {d4}', 'AD Nf3 c5 c3 Nc6', [
  ['Qb6', 'La dama mira a {d4} y a {b2}.', 'The queen eyes {d4} and {b2}.'],
  ['Bg4', 'Clavas a un defensor.', 'You pin a defender.'],
  ['Nge7', 'El caballo va a {f5}.', 'The knight heads for {f5}.'],
  ['Nf5', 'Cuatro piezas contra {d4}.', 'Four pieces against {d4}.'],
], 'El plan de la Caro-Kann, con un turno de ventaja: {c5} ha ido de una vez.', 'The Caro-Kann plan with an extra move: {c5} went in one go.')
P('cadena', 2, 'Contra {Nc3}: aplástalo con peones', 'Against {Nc3}: squeeze with pawns', 'CE Ng3 Be6', [
  ['c5', 'Refuerzas {d4}.', 'You back up {d4}.'],
  ['Nc6', 'Y {e5}.', 'And {e5}.'],
  ['Qd7', 'Preparas el enroque largo.', 'You prepare castling long.'],
  ['O-O-O', 'Torre detrás del peón d.', 'The rook stands behind the d-pawn.'],
], 'Tienes más sitio: mantén la cadena {c5}, {d4} y {e5}, y ataca por su rey.', 'You have more space: keep the {c5}, {d4} and {e5} chain, and attack their king.')

// ── Lo que no debes hacer ──
V('dama-c6', 1, 'Llevar la dama a {c6}', 'Moving the queen to {c6}', 'Q Nc3', 'Qc6', 'Bb5', 'Tu dama está clavada delante del rey: la pierdes.', 'Your queen is pinned to the king: you lose it.', 'Qa5', 'En {a5} nadie puede clavarla.', 'On {a5} nobody can pin it.')
V('come-d5', 1, 'Comer el caballo de {d5} sin mirar', 'Taking the {d5} knight without looking', 'BC Bd2 e6 Nd5', 'cxd5', 'Bxa5', 'El caballo solo era el cebo: el alfil de {d2} se lleva tu dama.', 'The knight was only bait: the {d2} bishop takes your queen.', 'Qd8', 'Primero salva la dama. Para eso está la puerta de {c6}.', 'Save the queen first. That is what the {c6} door is for.')
V('olvida-d5', 2, 'Permitir el golpe {d5}', 'Allowing the {d5} strike', 'BC Bd2 e6 Qe2', 'Nbd7', 'd5', 'Abre el centro con tu rey todavía en medio.', 'They open the centre with your king still in the middle.', 'Bb4', 'Atando el caballo de {c3}, {d5} ya no funciona.', 'With the {c3} knight tied down, {d5} no longer works.')
V('defender-f5', 2, 'Defender {e4} con {f5}', 'Defending {e4} with {f5}', 'T Ng5', 'f5', 'Bc4', 'Has abierto el camino hacia tu rey, y él ya apunta a {f7}.', 'You opened the road to your king, and they already aim at {f7}.', 'e5', 'Mejor devuelve el peón: atacas el caballo y ocupas el centro.', 'Better give the pawn back: you hit the knight and take the centre.')

// ── Partidas ──
const trap = { bad: true, ask: true }
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('UoFw7aXu', source('UoFw7aXu'),
  'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Nd5 Qd8 Nxf6+ gxf6 c3 Nd7 Bf4 Nb6 Bb3 a5 a4 Nd5 Bg3 Bg4 O-O Qb6 c4 Nb4 Qe2 c5 Qe4 f5 Qe3 Bxf3 Qxf3 Nc6 dxc5 Bxc5 Rad1 Nd4 Qh5 Qxb3 Be5 O-O-O Bxh8 Rxh8 Qxf7 Rd8 Rxd4 Bxd4 Qxe6+ Kb8 Qxf5 Qxc4 b3 Qxb3 Qxa5 Bxf2+ Rxf2 Rd1+ Rf1 Qe3+ Kh1 Rxf1#',
  'Hagen Poetsch', 'Richard Rapport', ['Sankt Veit an der Glan', 'Sankt Veit an der Glan'], 2014, '0-1', ['La línea principal de la guía, con mate al final.', 'The guide’s main line, ending in mate.'], [
    [12, 'La posición principal: dama en {a5}, muro y alfil fuera.', 'The main position: queen on {a5}, the wall and the bishop outside.', 'f5c2'],
    [16, 'El salto a {d5}, contestado como en la guía.', 'The jump to {d5}, answered as in the guide.', 'd8d5'],
    [18, 'Rapport retoma con el peón: más riesgo, y una columna para su torre.', 'Rapport takes back with the pawn: riskier, but his rook gets a file.', 'h8g8'],
    [35, 'La dama blanca ataca {g4} y {b7}. ¿Qué respondes?', 'The white queen hits {g4} and {b7}. What is your answer?', trap],
    [36, 'La echas y defiendes el alfil con el mismo peón.', 'You kick it and defend the bishop with the same pawn.', 'f5e4'],
    [43, 'Se olvida de {d4}. ¿Dónde salta tu caballo?', 'He forgets {d4}. Where does your knight jump?', trap],
    [44, 'Ataca la dama y el alfil de {b3} a la vez.', 'It hits the queen and the {b3} bishop at once.', 'd4f3'],
    [46, 'Cae el alfil.', 'The bishop falls.', 'b3c4'],
    [47, 'Ataca el caballo y la torre de {h8}. ¿Y ahora?', 'He hits the knight and the {h8} rook. Now what?', { ask: true }],
    [48, 'Enroque: da la torre, pero el caballo queda defendido y el rey, a salvo.', 'Castling: he gives the rook, but the knight is defended and the king is safe.', 'd8d4'],
    [54, 'Recupera: dos alfiles menos en el tablero blanco y el rey casi solo.', 'He wins it back: White has no bishops left and the king is almost alone.', 'd4f2'],
    [61, 'La dama come un peón y se va lejos de su rey. ¿Qué ves?', 'The queen takes a pawn and leaves the king alone. What do you see?', { ask: true }],
    [62, 'El alfil entra. Si la torre lo toma, la primera fila queda vacía.', 'The bishop breaks in. If the rook takes it, the back rank is empty.', 'f2g1'],
    [63, 'La toma. ¿Cómo rematas?', 'He takes. How do you finish?', trap],
    [64, 'Jaque en la primera fila. El mate ya no se para.', 'Check on the back rank. Mate cannot be stopped.', 'd1g1'],
    [68, 'Mate.', 'Checkmate.', 'f1h1'],
  ])
J('flTMxhRq', source('flTMxhRq'),
  'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Ne5 c6 Bf4 Nbd7 Nc4 Qd8 d5 cxd5 Ne3 Be6 Qd2 Qa5 O-O-O g5 Bg3 Rc8 Bb5 Bg7 Be5 Rc5 Bxd7+ Kxd7 Nexd5 Bxd5 Qxg5 Rg8 Nxd5 Nxd5 Bxg7 Qxa2 Qf5+ Kc6 Bd4 Rc4 Rhe1 Qa1+ Kd2 Rxd4+',
  'Viswanathan Anand', 'Shakhriyar Mamedyarov', ['París', 'Paris'], 2019, '0-1', ['Una partida rápida: el rey blanco enroca en largo y todo el ataque negro va hacia él.', 'A rapid game: White castles long, and the whole black attack goes that way.'], [
    [10, 'Mamedyarov saca el alfil antes de {c6}: otro orden, algo más arriesgado.', 'Mamedyarov brings the bishop out before {c6}: another order, a bit riskier.', 'f5c2'],
    [16, 'El caballo atacó la dama y ella vuelve a casa por la puerta de {c6}.', 'The knight hit the queen, and it goes home through the {c6} door.'],
    [20, 'Un peón de más. Hay que cuidarlo.', 'A pawn up. It needs care.', 'e6d5'],
    [35, 'Come y ataca tu alfil de {g7}. ¿Qué haces?', 'He takes and hits your {g7} bishop. What do you do?', { ask: true }],
    [36, 'La torre defiende el alfil y amenaza una descubierta contra la dama.', 'The rook defends the bishop and threatens a discovered attack on the queen.', 'g8g7'],
    [40, 'La dama entra junto al rey.', 'The queen breaks in next to the king.', 'a2b2'],
    [45, 'Una torre al centro, pero se olvida de su rey. ¿Lo ves?', 'A rook to the centre, but he forgets his king. Do you see it?', trap],
    [46, 'Jaque: el rey tiene que salir.', 'Check: the king has to come out.', 'a1c1'],
    [47, 'El rey defiende la torre. ¿Qué cae ahora?', 'The king defends the rook. What falls now?', { ask: true }],
    [48, 'El alfil, y con jaque. Anand se rindió.', 'The bishop, and with check. Anand resigned.', 'd4d2'],
  ])
J('qBCL3Bkb', source('qBCL3Bkb'),
  'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 Nbd7 Qe2 Qc7 O-O-O e6 Nh4 Bg6 Nxg6 hxg6 d5 cxd5 Nxd5 Nxd5 Bxd5 Be7 Be4 a6 Bc3 Bf6 Bxg6 O-O-O Bxf6 Nxf6 Rxd8+ Kxd8 Bd3 Rxh2 Rxh2 Qxh2 Qf3 Qc7 c3 Ke7 g3 a5 Qe3 Qd6 Kc2 b6 Qg5 Kf8 Qh4 Qc5 g4 g5 Qg3 Ke7 a3 Nd7 Qe3 Qxe3 fxe3 Ne5 Be2 f5 gxf5 exf5 b4 g4 Kd2 Kd6 c4 Nc6 Kc3 g3 Bf3 Ne5 Bh1 Nc6 Bg2 Kc7 c5 axb4+ axb4 b5 Bf1 Kd8 Kd2 Nxb4 Ke2 Nc2 Kf3 g2',
  'Ivan Popov', 'Alexander Grischuk', ['Moscú', 'Moscow'], 2019, '0-1', ['Cómo se gana despacio: cambios, final de caballo contra alfil y un remate precioso.', 'How to win slowly: trades, a knight against bishop endgame and a lovely finish.'], [
    [12, 'Los pasos de la guía.', 'The guide’s steps.', 'f5c2'],
    [16, 'Grischuk aparta la dama antes de que la molesten.', 'Grischuk moves the queen away before it gets hit.', 'c7f4'],
    [22, 'Al cambiar en {g6}, la torre de {h8} tiene una columna abierta.', 'The trade on {g6} opens a file for the {h8} rook.', 'h8h2'],
    [39, 'Tu torre lleva rato mirando la columna h. ¿Qué cae?', 'Your rook has been eyeing the h-file for a while. What falls?', { ask: true }],
    [40, 'El peón de {h2}. Todo vuelve a estar igualado.', 'The {h2} pawn. Everything is level again.', 'h2h1'],
    [66, 'Final: caballo contra alfil. El caballo salta a cualquier color.', 'Endgame: knight against bishop. The knight can reach squares of both colours.', 'e5d3'],
    [92, 'Cae un peón, y el de {g3} sigue avanzando.', 'A pawn falls, and the one on {g3} keeps marching.', 'g3g2'],
    [95, 'El rey ataca tu peón de {g3}. ¿Cómo rematas?', 'The king hits your {g3} pawn. How do you finish?', trap],
    [96, 'Precioso: si toma el alfil, {Ne1+}; si toma el rey, {Nxe3+}. Popov se rindió.', 'Lovely: if the bishop takes, {Ne1+}; if the king takes, {Nxe3+}. Popov resigned.', 'g2f1'],
  ])

save(
  {
    id: 'escandinava', eco: 'B01', color: 'black', start: 'e4 d5', reachFrom: 1,
    name: ['Escandinava', 'Scandinavian Defense'],
    lead: ['Contra {e4}, {d5} desde la primera jugada. La dama va a {a5}; luego {c6}, y el alfil sale antes de {e6}.', 'Against {e4}, {d5} on move one. The queen goes to {a5}; then {c6}, and the bishop comes out before {e6}.'],
    honest: ['Fácil de aprender: casi siempre los mismos pasos. A cambio, tu dama sale pronto y él gana algún turno.', 'Easy to learn: nearly always the same steps. In return, your queen comes out early and they gain a move or two.'],
  },
  [['principal', 'La principal: {Nc3} y {d4}', 'The main line: {Nc3} and {d4}'], ['cuartas', '{Nc3} y otras cuartas jugadas', '{Nc3} and other fourth moves'], ['terceras', 'Otras terceras jugadas', 'Other third moves'], ['avanza', 'No cambia: {e5}', 'No trade: {e5}'], ['nf3', 'Olvida {e4}: {Nf3}', 'Forgets {e4}: {Nf3}'], ['nc3', 'Defiende con {Nc3}', 'Defends with {Nc3}'], ['d4', 'Los peones {d4} y {d3}', 'The pawn moves {d4} and {d3}'], ['otras', 'Otras segundas jugadas', 'Other second moves']],
)
