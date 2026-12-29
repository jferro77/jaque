// Gambito de Dama Rehusado (1.d4 d5 2.c4 e6), con negras. node scripts/guides/qgd.mjs
import { maker } from './maker.mjs'
const { S, P, V, J, save } = maker([
  // Las que se apoyan en otra van antes que ella.
  ['MAIN', 'AN Rc1 c6 Bd3 dxc4 Bxc4 Nd5'],
  ['AN', 'A e3 O-O Nf3 Nbd7'],
  ['A', 'O Bg5 Be7'],
  ['XB', 'X Bg5 Be7'],
  ['X', 'O cxd5 exd5'],
  ['F', 'ON Bf4 O-O e3 c5'],
  ['ON', 'O Nf3 Be7'],
  ['O', 'Q Nc3 Nf6'],
  ['G', 'K g3 Be7 Bg2 O-O O-O dxc4'],
  ['K', 'Q Nf3 Nf6'],
  ['Q', 'd4 d5 c4 e6'],
  ['LD', 'LC c3 Nc6 Nbd2 Bd6'],
  ['LC', 'L e3 e6 Nf3 c5'],
  ['L', 'd4 d5 Bf4 Nf6'],
  ['CO', 'Z e3 e6 Bd3 c5'],
  ['Z', 'd4 d5 Nf3 Nf6'],
  ['NC', 'd4 d5 Nc3 Nf6'],
  ['E', 'd4 d5 e3 Nf6'],
])
const bad = { mistake: 0 }

// ── 3.Cc3 Cf6 4.Ag5 ──
S('principal', 1, 'bg5', 'El Rehusado, de principio a fin', 'The Queen’s Gambit Declined, from start to finish', '', [
  ['d4', 'Ocupa el centro.', 'They take the centre.'],
  ['d5', 'Tú también: le frenas {e4}.', 'So do you: you hold back {e4}.', 'd5e4'],
  ['c4', 'El gambito de dama: ataca tu peón.', 'The Queen’s Gambit: they hit your pawn.', 'c4d5'],
  ['e6', 'Lo sostienes. Si cambia, retomas con otro peón y sigues en el centro.', 'You support it. If they trade, you take back with a pawn and keep the centre.', 'e6d5'],
  ['Nc3', 'Más presión sobre {d5}.', 'More pressure on {d5}.', 'c3d5'],
  ['Nf6', 'Otro defensor, y vigilas {e4}.', 'One more defender, and you watch {e4}.', 'f6d5'],
  ['Bg5', 'Clava al defensor de {d5}.', 'They pin the defender of {d5}.', 'g5f6'],
  ['Be7', 'Quitas la clavada y preparas el enroque.', 'You break the pin and get ready to castle.', 'e7f6'],
  ['e3', 'Abre paso a su otro alfil.', 'They open the way for the other bishop.', 'f1d3'],
  ['O-O', 'Rey a salvo. Primero esto, luego el centro.', 'King safe. This first, the centre later.'],
  ['Nf3', 'El otro caballo.', 'The other knight.', 'f3e5'],
  ['Nbd7', 'Apoya al de {f6} y prepara {c5} o {e5}. Va a {d7} para no tapar tu peón c.', 'It backs up {f6} and prepares {c5} or {e5}. It goes to {d7} so the c-pawn stays free.', 'd7c5'],
  ['Rc1', 'La torre mira por la columna c.', 'The rook eyes the c-file.'],
  ['c6', 'Refuerzas {d5} y tapas esa columna.', 'You back up {d5} and block that file.', 'c6d5'],
  ['Bd3', 'Saca el alfil.', 'The bishop comes out.', 'd3h7'],
  ['dxc4', '¡Ahora! Esperaste a que moviera el alfil: tendrá que moverlo otra vez.', 'Now! You waited for the bishop to move: it will have to move again.'],
  ['Bxc4', 'Recupera el peón.', 'They win the pawn back.', 'c4e6'],
  ['Nd5', 'Ofreces cambios: con menos piezas, tu posición respira.', 'You offer trades: with fewer pieces, your position can breathe.', 'e7g5'],
  ['Bxe7', 'Cambia alfiles.', 'They trade bishops.'],
  ['Qxe7', 'Retomas con la dama: ya apoya {e5}.', 'You take back with the queen: it already supports {e5}.'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['Nxc3', 'Otro cambio.', 'Another trade.'],
  ['Rxc3', 'Retoma.', 'They take back.'],
  ['e5', 'El golpe que buscabas: abres paso a tu alfil de {c8}.', 'The strike you wanted: you open the way for your {c8} bishop.', 'e5d4'],
])
S('libera-e4', 3, 'bg5', 'Los cambios, y él ocupa el centro', 'The trades, and they take the centre', 'MAIN Bxe7 Qxe7', [
  ['e4', 'Echa a tu caballo.', 'They kick your knight.', 'e4d5'],
  ['Nxc3', 'Cambias.', 'You trade.'],
  'Rxc3',
  ['e5', 'El mismo golpe contra su centro.', 'The same strike at the centre.', 'e5d4'],
])
S('libera-bf4', 3, 'bg5', 'Evita el cambio con {Bf4}', 'Avoids the trade with {Bf4}', 'MAIN', [
  ['Bf4', 'No quiere cambiar.', 'They do not want to trade.', 'f4c7'],
  ['Nxf4', 'Te quedas con su alfil, y sus peones se doblan.', 'You take the bishop, and their pawns get doubled.'],
])
S('an-bd3', 1, 'bg5', 'Saca el alfil a {d3} enseguida', 'Brings the bishop to {d3} at once', 'AN', [
  ['Bd3', 'Mueve el alfil: es tu señal.', 'They move the bishop: that is your signal.', 'd3h7'],
  ['dxc4', 'Tomas: el alfil pierde un turno.', 'You take: the bishop loses a move.'],
  ['Bxc4', 'Retoma.', 'They take back.', 'c4e6'],
  ['c5', 'Y golpeas {d4}.', 'And you hit {d4}.', 'c5d4'],
])
S('an-cxd5', 1, 'bg5', 'Cambia en {d5} más tarde', 'Trades on {d5} later on', 'AN', [
  ['cxd5', 'Cambia peones.', 'They trade pawns.'],
  ['exd5', 'Con el peón e: abres el camino a tu alfil de {c8}.', 'With the e-pawn: you open the way for your {c8} bishop.', 'd5e4'],
  ['Bd3', 'Mira a {h7}.', 'It eyes {h7}.', 'd3h7'],
  ['Re8', 'La torre, a la columna abierta. {Nf8} cuidará {h7}.', 'The rook takes the open file. {Nf8} will guard {h7}.', 'd7f8'],
])
S('an-qc2', 1, 'bg5', 'Pone la dama en {c2}', 'Puts the queen on {c2}', 'AN', [
  ['Qc2', 'Mira a {h7} y prepara {O-O-O}.', 'It eyes {h7} and prepares {O-O-O}.', 'c2h7'],
  ['c5', 'Golpeas ya: su dama quedará en una columna abierta.', 'Strike now: the queen will be on an open file.', 'c5d4'],
])
S('an-be2', 2, 'bg5', 'Saca el alfil a {e2}', 'Brings the bishop to {e2}', 'AN', [
  ['Be2', 'Ha movido el alfil.', 'They moved the bishop.'],
  ['dxc4', 'La misma señal: tomas ahora.', 'The same signal: take now.'],
  ['Bxc4', 'Retoma.', 'They take back.', 'c4e6'],
  ['c5', 'Y golpeas.', 'And you strike.', 'c5d4'],
])
S('an-a3', 2, 'bg5', 'Clava y luego espera con {a3}', 'Pins, then waits with {a3}', 'AN', [
  ['a3', 'Un turno tranquilo.', 'A quiet move.', 'a3b4'],
  ['dxc4', 'Aprovechas: tomas y luego {c5}.', 'You make use of it: take, and then {c5}.'],
])
S('an-c5', 3, 'bg5', 'Avanza a {c5}', 'Pushes to {c5}', 'AN', [
  ['c5', 'Gana sitio y suelta {d5}.', 'They gain space and let go of {d5}.', 'c5b6'],
  ['c6', 'Tranquilo: luego atacas la punta con {b6}.', 'Stay calm: next you hit the tip with {b6}.', 'b7b6'],
])
S('rc1-cxd5', 2, 'bg5', 'Torre a {c1} y cambia en {d5}', 'Rook to {c1} and trades on {d5}', 'AN Rc1 c6', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['exd5', 'Con el peón e, como siempre.', 'With the e-pawn, as always.', 'd5e4'],
])
S('rc1-qc2', 2, 'bg5', 'Torre a {c1} y dama a {c2}', 'Rook to {c1} and queen to {c2}', 'AN Rc1 c6', [
  ['Qc2', 'Espera antes de mover el alfil.', 'They wait before moving the bishop.', 'c2h7'],
  ['a6', 'Tú también esperas. Si mueve el alfil: {dxc4} y {b5}.', 'You wait too. If the bishop moves: {dxc4} and {b5}.', 'a6b5'],
])
S('a-e3-bd3', 2, 'bg5', 'Alfil a {d3} antes que el caballo', 'Bishop to {d3} before the knight', 'A e3 O-O', [
  ['Bd3', 'Se adelanta.', 'They hurry.', 'd3h7'],
  ['dxc4', 'La señal de siempre.', 'The usual signal.'],
  'Bxc4',
  ['c5', 'Y el golpe de siempre.', 'And the usual strike.', 'c5d4'],
])
S('a-e3-cxd5', 2, 'bg5', 'Clava, juega {e3} y cambia en {d5}', 'Pins, plays {e3} and trades on {d5}', 'A e3 O-O', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['exd5', 'Estás en la variante del Cambio.', 'You are in the Exchange Variation.', 'd5e4'],
])
S('a-e3-qc2', 2, 'bg5', 'Clava y pone la dama en {c2}', 'Pins and puts the queen on {c2}', 'A e3 O-O', [
  ['Qc2', 'Quiere enrocar en largo.', 'They want to castle long.', 'c2h7'],
  ['c5', 'Abres esa ala antes de que llegue su rey.', 'You open that side before their king gets there.', 'c5d4'],
])
S('a-e3-rc1', 3, 'bg5', 'Clava y pone la torre en {c1}', 'Pins and puts the rook on {c1}', 'A e3 O-O', [
  ['Rc1', 'Otro orden.', 'Another order.'],
  ['Nbd7', 'Tus pasos no cambian.', 'Your steps do not change.', 'd7c5'],
])
S('a-e3-bxf6', 2, 'bg5', 'Clava, juega {e3} y cambia en {f6}', 'Pins, plays {e3} and trades on {f6}', 'A e3 O-O', [
  ['Bxf6', 'Te da su alfil.', 'They give you the bishop.'],
  ['Bxf6', 'Retomas con el alfil: ahora mira a {d4}.', 'You take back with the bishop: it now eyes {d4}.', 'f6d4'],
  'Nf3',
  ['c5', 'Peón y alfil contra {d4}.', 'Pawn and bishop against {d4}.', 'c5d4'],
])
S('a-bxf6', 1, 'bg5', 'Clava y cambia enseguida', 'Pins and trades at once', 'A', [
  ['Bxf6', 'Cambia alfil por caballo.', 'They trade bishop for knight.'],
  ['Bxf6', 'Con el alfil: tus peones siguen sanos.', 'With the bishop: your pawns stay healthy.', 'f6d4'],
  ['Nf3', 'Defiende {d4}.', 'They defend {d4}.', 'f3d4'],
  ['O-O', 'Rey a salvo. {c5} viene después.', 'King safe. {c5} comes next.', 'c7c5'],
])
S('a-bxf6-e3', 2, 'bg5', 'Clava, cambia y juega {e3}', 'Pins, trades and plays {e3}', 'A Bxf6 Bxf6', [
  ['e3', 'Sostiene {d4}.', 'They support {d4}.', 'e3d4'],
  ['O-O', 'Lo mismo.', 'The same.', 'c7c5'],
])
S('a-bxf6-cxd5', 2, 'bg5', 'Clava y cambia todo en {d5}', 'Pins and trades everything on {d5}', 'A Bxf6 Bxf6', [
  ['cxd5', 'Cambia otra vez.', 'They trade again.'],
  ['exd5', 'Tu alfil manda en la diagonal.', 'Your bishop rules the diagonal.', 'f6d4'],
])
S('a-nxd5', 1, 'bg5', 'Cree que {d5} cae: error', 'Thinks {d5} is falling: a mistake', 'X Bg5 Be7', [
  ['Bxf6', 'Quita al defensor de {d5}…', 'They remove the defender of {d5}…'],
  ['Bxf6', '…y tú destapas a tu dama.', '…and you uncover your queen.', 'f6d4'],
  ['Nxd5', 'Come sin mirar.', 'They take without looking.'],
  ['Qxd5', 'Caballo gratis: tu dama defendía {d5} desde {d8}.', 'A free knight: your queen was guarding {d5} from {d8}.', 'd5d4'],
], { mistake: 2 })
S('a-nf3', 1, 'bg5', 'Saca el caballo antes de {e3}', 'Brings the knight before {e3}', 'A', [
  ['Nf3', 'El mismo plan, en otro orden.', 'The same plan, in another order.', 'f3e5'],
  ['O-O', 'Los mismos pasos: enroque.', 'The same steps: castling.'],
  'e3',
  ['Nbd7', 'Y {Nbd7}. Ya conoces esta posición.', 'And {Nbd7}. You know this position.', 'd7c5'],
])
S('a-nf3-e4', 2, 'bg5', 'Avanza a {e4} demasiado pronto: error', 'Pushes {e4} too soon: a mistake', 'A Nf3 O-O', [
  ['e4', 'No tiene bastantes defensores.', 'They do not have enough defenders.', 'e4d5'],
  ['dxe4', 'Peón, y atacas el caballo.', 'A pawn, and you hit the knight.', 'e4f3'],
], bad)
S('a-nf3-cxd5', 2, 'bg5', 'Saca el caballo y cambia en {d5}', 'Brings the knight and trades on {d5}', 'A Nf3 O-O', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['exd5', 'Con el peón e.', 'With the e-pawn.', 'd5e4'],
])
S('a-nf3-bxf6', 2, 'bg5', 'Saca el caballo y cambia en {f6}', 'Brings the knight and trades on {f6}', 'A Nf3 O-O', [
  ['Bxf6', 'Cambia.', 'They trade.'],
  ['Bxf6', 'Con el alfil.', 'With the bishop.', 'f6d4'],
])
S('a-nf3-qc2', 3, 'bg5', 'Saca el caballo y la dama', 'Brings the knight and the queen', 'A Nf3 O-O', [
  ['Qc2', 'Mira a {h7}.', 'It eyes {h7}.', 'c2h7'],
  ['c5', 'Golpeas {d4}: la dama ya no lo defiende.', 'You hit {d4}: the queen no longer defends it.', 'c5d4'],
])
S('a-e4', 2, 'bg5', 'Clava y avanza {e4}: error', 'Pins and pushes {e4}: a mistake', 'A', [
  ['e4', 'Quiere todo el centro.', 'They want the whole centre.', 'e4d5'],
  ['dxe4', 'Peón gratis.', 'A free pawn.', 'e4d3'],
], bad)
S('a-cxd5', 1, 'cambio', 'Clava y cambia en {d5}', 'Pins and trades on {d5}', 'A', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['exd5', 'La variante del Cambio.', 'The Exchange Variation.', 'd5e4'],
])
S('a-c5', 3, 'bg5', 'Clava y avanza a {c5}', 'Pins and pushes to {c5}', 'A', [
  ['c5', 'Suelta {d5}.', 'They let go of {d5}.', 'c5b6'],
  ['O-O', 'Primero el rey. {b6} viene después.', 'The king first. {b6} comes next.', 'b7b6'],
])

// ── El Cambio ──
S('cambio', 1, 'cambio', 'El Cambio: {cxd5}', 'The Exchange: {cxd5}', 'O', [
  ['cxd5', 'Resuelve el centro enseguida.', 'They settle the centre at once.'],
  ['exd5', 'Con el peón e: tu alfil de {c8} por fin tiene salida.', 'With the e-pawn: your {c8} bishop can finally get out.', 'd5e4'],
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Be7', 'Los mismos pasos.', 'The same steps.', 'e7f6'],
  'e3',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Bd3', 'Apunta a {h7}.', 'It aims at {h7}.', 'd3h7'],
  ['Nbd7', 'Apoya a {f6}. Desde aquí irá a {f8}.', 'It backs up {f6}. From here it goes to {f8}.', 'd7f6'],
  ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
  ['Re8', 'La columna e es tuya.', 'The e-file is yours.', 'd7f8'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['c6', 'Muro firme en {d5}. Ahora {Nf8} y {Ne4}.', 'A firm wall on {d5}. Now {Nf8} and {Ne4}.', 'c6d5'],
])
S('cambio-qc2', 1, 'cambio', 'El Cambio con la dama en {c2}', 'The Exchange with the queen on {c2}', 'XB e3 O-O Bd3 Nbd7', [
  ['Qc2', 'Alfil y dama contra {h7}.', 'Bishop and queen against {h7}.', 'd3h7'],
  ['Re8', 'Dejas {f8} libre: el caballo cuidará {h7}.', 'You free {f8}: the knight will guard {h7}.', 'd7f8'],
])
S('cambio-nge2', 2, 'cambio', 'El Cambio con el caballo en {e2}', 'The Exchange with the knight on {e2}', 'XB e3 O-O Bd3 Nbd7', [
  ['Nge2', 'Quiere avanzar {f3} y {e4}.', 'They want {f3} and {e4}.', 'f2f3'],
  ['Re8', 'Tu torre vigila {e4} y {e3}.', 'Your rook watches {e4} and {e3}.', 'e7b4'],
])
S('cambio-qc2-pronto', 2, 'cambio', 'El Cambio y la dama enseguida', 'The Exchange and an early queen', 'XB e3 O-O', [
  ['Qc2', 'La dama primero.', 'The queen first.', 'c2h7'],
  ['Nbd7', 'Tus pasos no cambian.', 'Your steps do not change.', 'd7f6'],
  'Nf3',
  ['Re8', 'La torre, a la columna abierta.', 'The rook takes the open file.', 'd7f8'],
])
S('cambio-nf3', 2, 'cambio', 'El Cambio con {Nf3}', 'The Exchange with {Nf3}', 'XB', [
  ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
  ['O-O', 'Enroque.', 'You castle.'],
])
S('x-nf3', 1, 'cambio', 'El Cambio sin clavar', 'The Exchange without the pin', 'X', [
  ['Nf3', 'Todavía no saca el alfil.', 'The bishop stays home for now.', 'f3e5'],
  ['Be7', 'Tus pasos: alfil y enroque.', 'Your steps: bishop and castling.'],
  ['Bf4', 'El alfil sale por aquí.', 'The bishop comes out here.', 'f4c7'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('x-bf4', 2, 'cambio', 'El Cambio con {Bf4}', 'The Exchange with {Bf4}', 'X', [
  ['Bf4', 'Mira a {c7}.', 'It eyes {c7}.', 'f4c7'],
  ['Be7', 'Los mismos pasos.', 'The same steps.'],
  'e3',
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('x-e3', 2, 'cambio', 'El Cambio con {e3}', 'The Exchange with {e3}', 'X', [
  ['e3', 'Encierra a su alfil de {c1}.', 'It shuts in the {c1} bishop.', 'e3d4'],
  ['Be7', 'Sin cambios en tu plan.', 'Your plan does not change.'],
  ['Bd3', 'Saca el otro.', 'The other one comes out.', 'd3h7'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('x-g3', 3, 'cambio', 'El Cambio con {g3}', 'The Exchange with {g3}', 'X', [
  ['g3', 'Alfil a {g2}, contra {d5}.', 'Bishop to {g2}, against {d5}.', 'f1g2'],
  ['Be7', 'Tus pasos. {c6} sujetará {d5}.', 'Your steps. {c6} will hold {d5}.', 'c7c6'],
])
S('q-cxd5', 1, 'cambio', 'Cambia en la tercera jugada', 'Trades on move three', 'Q', [
  ['cxd5', 'Cambia muy pronto.', 'They trade very early.'],
  ['exd5', 'Con el peón. La dama se quedaría expuesta.', 'With the pawn. The queen would be exposed.', 'd5e4'],
  ['Nc3', 'Ataca {d5}.', 'They hit {d5}.', 'c3d5'],
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6d5'],
])
S('q-cxd5-nf3', 2, 'cambio', 'Cambia pronto y saca {Nf3}', 'Trades early and plays {Nf3}', 'Q cxd5 exd5', [
  ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
  ['Nf6', 'Lo mismo.', 'The same.', 'f6e4'],
  'Nc3',
  ['Be7', 'Y tus pasos de siempre.', 'And your usual steps.'],
])
S('q-cxd5-e3', 2, 'cambio', 'Cambia pronto y juega {e3}', 'Trades early and plays {e3}', 'Q cxd5 exd5', [
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['Nf6', 'Lo mismo.', 'The same.', 'f6e4'],
])
S('q-cxd5-bf4', 2, 'cambio', 'Cambia pronto y saca {Bf4}', 'Trades early and plays {Bf4}', 'Q cxd5 exd5', [
  ['Bf4', 'El alfil, fuera.', 'The bishop is out.', 'f4c7'],
  ['Nf6', 'Lo mismo.', 'The same.', 'f6e4'],
])
S('q-cxd5-e4', 2, 'cambio', 'Cambia y regala {e4}: error', 'Trades and gives {e4} away: a mistake', 'Q cxd5 exd5', [
  ['e4', 'Avanza sin apoyo.', 'They push with no support.', 'e4d5'],
  ['dxe4', 'Peón de más.', 'A pawn up.', 'e4f3'],
], bad)

// ── 4.Cf3 y 4.Af4 ──
S('bf4', 1, 'bf4', 'Caballo a {f3} y alfil a {f4}', 'Knight to {f3} and bishop to {f4}', 'O', [
  ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
  ['Be7', 'Tus pasos.', 'Your steps.'],
  ['Bf4', 'No clava: mira a {c7}.', 'No pin: it eyes {c7}.', 'f4c7'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['e3', 'Sostiene {d4}.', 'They support {d4}.', 'e3d4'],
  ['c5', 'Sin clavada no hace falta esperar: golpea ya.', 'With no pin there is no need to wait: strike now.', 'c5d4'],
  ['dxc5', 'Toma.', 'They take.'],
  ['Bxc5', 'Retomas sacando el alfil a mejor sitio.', 'You take back and the bishop gets a better home.', 'c5e3'],
  ['cxd5', 'Abre el centro.', 'They open the centre.'],
  ['Nxd5', 'Con el caballo: ataca {f4} y {c3}.', 'With the knight: it hits {f4} and {c3}.', 'd5f4'],
])
S('f-dxc5-a3', 3, 'bf4', '{Bf4}, toma y juega {a3}', '{Bf4}, takes and plays {a3}', 'F dxc5 Bxc5', [
  ['a3', 'Prepara {b4}.', 'They prepare {b4}.', 'a3b4'],
  ['Nc6', 'Sacas pieza.', 'You develop.', 'c6b4'],
])
S('f-cxd5', 1, 'bf4', '{Bf4} y cambia en {d5}', '{Bf4} and trades on {d5}', 'F', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Aquí con el caballo: atacas el alfil de {f4}.', 'Here with the knight: you hit the {f4} bishop.', 'd5f4'],
])
S('f-bd3', 2, 'bf4', '{Bf4} y saca el alfil a {d3}', '{Bf4} and the bishop to {d3}', 'F', [
  ['Bd3', 'Ha movido el alfil: la señal.', 'They moved the bishop: the signal.', 'd3h7'],
  ['dxc4', 'Tomas.', 'You take.'],
  'Bxc4',
  ['cxd4', 'Y abres el centro.', 'And you open the centre.'],
])
S('f-nb5', 2, 'bf4', '{Bf4} y salta a {b5}', '{Bf4} and a jump to {b5}', 'F', [
  ['Nb5', 'Amenaza entrar en {c7}.', 'They threaten to land on {c7}.', 'b5c7'],
  ['cxd4', 'No pasa nada: tu dama guarda {c7}.', 'No problem: your queen guards {c7}.', 'd8c7'],
])
S('bf4-nb5', 2, 'bf4', '{Bf4} y salta a {b5} enseguida: error', '{Bf4} and an early jump to {b5}: a mistake', 'ON Bf4 O-O', [
  ['Nb5', 'Va a por {c7} con dos piezas.', 'They go for {c7} with two pieces.', 'b5c7'],
  ['dxc4', 'Peón. Si {Nxc7}, das jaque en {b4} y luego {e5} le corta el apoyo al caballo.', 'A pawn. If {Nxc7}, you check on {b4}, and then {e5} cuts off the knight’s support.', 'c4d3'],
], bad)
S('bf4-c5', 2, 'bf4', '{Bf4} y avanza a {c5}', '{Bf4} and pushes to {c5}', 'ON Bf4 O-O', [
  ['c5', 'Suelta {d5}.', 'They let go of {d5}.', 'c5b6'],
  ['b6', 'Atacas la punta de la cadena.', 'You hit the tip of the chain.', 'b6c5'],
])
S('on-e3', 1, 'bf4', 'Caballo a {f3} y {e3}', 'Knight to {f3} and {e3}', 'ON', [
  ['e3', 'Tranquilo: encierra a su alfil.', 'Quiet: it shuts in the bishop.', 'e3d4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Bd3', 'La señal: ha movido el alfil.', 'The signal: they moved the bishop.', 'd3h7'],
  ['dxc4', 'Tomas.', 'You take.'],
  'Bxc4',
  ['c5', 'Y golpeas {d4}.', 'And you hit {d4}.', 'c5d4'],
])
S('on-e3-be2', 2, 'bf4', '{Nf3}, {e3} y {Be2}', '{Nf3}, {e3} and {Be2}', 'ON e3 O-O', [
  ['Be2', 'Ha movido el alfil.', 'They moved the bishop.'],
  ['dxc4', 'La señal de siempre.', 'The usual signal.'],
  'Bxc4',
  ['c5', 'Y el golpe.', 'And the strike.', 'c5d4'],
])
S('on-e3-cxd5', 2, 'bf4', '{Nf3}, {e3} y cambia en {d5}', '{Nf3}, {e3} and trades on {d5}', 'ON e3 O-O', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['exd5', 'Con el peón e: su alfil de {c1} sigue encerrado.', 'With the e-pawn: the {c1} bishop is still shut in.', 'd5e4'],
])
S('on-g3', 2, 'bf4', '{Nf3} y {g3}', '{Nf3} and {g3}', 'ON', [
  ['g3', 'Hacia la Catalana.', 'Towards the Catalan.', 'f1g2'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bg2',
  ['dxc4', 'Su alfil ya no puede recuperar {c4}.', 'That bishop can no longer win {c4} back.', 'c4d3'],
])
S('on-cxd5', 2, 'cambio', 'Caballo a {f3} y cambia en {d5}', 'Knight to {f3} and trades on {d5}', 'ON', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['exd5', 'La variante del Cambio.', 'The Exchange Variation.', 'd5e4'],
])
S('on-a3', 2, 'bf4', '{Nf3} y {a3}', '{Nf3} and {a3}', 'ON', [
  ['a3', 'Evita {Bb4}, que no ibas a jugar.', 'They stop {Bb4}, which you were not planning.', 'a3b4'],
  ['O-O', 'Un turno de regalo.', 'A free move for you.'],
])
S('on-qc2', 3, 'bf4', '{Nf3} y dama a {c2}', '{Nf3} and queen to {c2}', 'ON', [
  ['Qc2', 'Prepara {e4}.', 'They prepare {e4}.', 'c2e4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('on-c5', 2, 'bf4', '{Nf3} y avanza a {c5}', '{Nf3} and pushes to {c5}', 'ON', [
  ['c5', 'Suelta {d5}.', 'They let go of {d5}.', 'c5b6'],
  ['b6', 'Atacas la punta.', 'You hit the tip.', 'b6c5'],
])
S('o-bf4', 1, 'bf4', 'Alfil a {f4} antes que el caballo', 'Bishop to {f4} before the knight', 'O', [
  ['Bf4', 'Mira a {c7}.', 'It eyes {c7}.', 'f4c7'],
  ['Be7', 'Tus pasos.', 'Your steps.'],
  'e3',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Nf3',
  ['c5', 'Y el golpe contra {d4}.', 'And the strike against {d4}.', 'c5d4'],
])
S('o-bf4-nb5', 2, 'bf4', '{Bf4} y caballo a {b5} pronto: error', '{Bf4} and an early knight to {b5}: a mistake', 'O Bf4 Be7', [
  ['Nb5', 'Amenaza {Nc7+}.', 'They threaten {Nc7+}.', 'b5c7'],
  ['Bb4+', 'Un jaque, y tu rey tendrá tiempo.', 'A check, and your king gains time.', 'b4e1'],
], bad)
S('o-bf4-cxd5', 3, 'cambio', '{Bf4} y cambia enseguida en {d5}', '{Bf4} and trades at once on {d5}', 'O Bf4 Be7', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['exd5', 'Con el peón e.', 'With the e-pawn.', 'd5e4'],
])
S('o-bf4-c5', 3, 'bf4', '{Bf4} y {c5} pronto', '{Bf4} and an early {c5}', 'O Bf4 Be7', [
  ['c5', 'Suelta {d5}.', 'They let go of {d5}.', 'c5b6'],
  ['O-O', 'El rey primero. Luego {b6}.', 'The king first. Then {b6}.', 'b7b6'],
])
S('o-e3', 1, 'otras4', 'La tranquila: {e3}', 'The quiet one: {e3}', 'O', [
  ['e3', 'Encierra a su propio alfil.', 'They shut in their own bishop.', 'e3d4'],
  ['Be7', 'Tus pasos.', 'Your steps.'],
  'Nf3',
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('o-e3-bd3', 2, 'otras4', '{e3} y alfil a {d3}', '{e3} and bishop to {d3}', 'O e3 Be7', [
  ['Bd3', 'Saca el alfil.', 'The bishop comes out.', 'd3h7'],
  ['O-O', 'Primero el rey. {dxc4} viene enseguida.', 'The king first. {dxc4} comes right after.'],
])
S('o-e3-a3', 3, 'otras4', '{e3} y {a3}', '{e3} and {a3}', 'O e3 Be7', [
  ['a3', 'Espera.', 'They wait.', 'a3b4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('o-a3', 2, 'otras4', 'Un turno perdido: {a3}', 'A lost move: {a3}', 'O', [
  ['a3', 'Evita {Bb4}.', 'They stop {Bb4}.', 'a3b4'],
  ['Be7', 'Tu alfil iba aquí de todos modos.', 'Your bishop was coming here anyway.'],
  'Nf3',
  ['O-O', 'Rey a salvo, y con un turno de más.', 'King safe, with a move in hand.'],
])
S('o-a3-bg5', 3, 'otras4', '{a3} y luego clava', '{a3} and then the pin', 'O a3 Be7', [
  ['Bg5', 'Clava.', 'They pin.', 'g5f6'],
  ['O-O', 'Los mismos pasos.', 'The same steps.'],
])
S('o-c5', 2, 'otras4', 'Caballo a {c3} y avanza a {c5}', 'Knight to {c3} and pushes to {c5}', 'O', [
  ['c5', 'Gana sitio y suelta {d5}.', 'They gain space and let go of {d5}.', 'c5b6'],
  ['b6', 'Atacas la punta de la cadena.', 'You hit the tip of the chain.', 'b6c5'],
  'cxb6',
  ['axb6', 'Con el peón a: tu torre de {a8} despierta.', 'With the a-pawn: your {a8} rook wakes up.', 'a8a2'],
])
S('o-c5-b4', 2, 'otras4', '{c5} y lo defiende con {b4}: error', '{c5}, then defends with {b4}: a mistake', 'O c5 b6', [
  ['b4', 'Quiere mantener la cadena.', 'They want to keep the chain.', 'b4c5'],
  ['a5', 'Otro golpe, y la cadena se rompe.', 'Another hit, and the chain breaks.', 'a5b4'],
], bad)
S('o-f3', 3, 'otras4', 'Prepara {e4} con {f3}: error', 'Prepares {e4} with {f3}: a mistake', 'O', [
  ['f3', 'Le quita la casa a su caballo.', 'It takes away the knight’s home.', 'f3e4'],
  ['c5', 'Golpeas el centro antes de que avance.', 'You hit the centre before they push.', 'c5d4'],
], bad)
S('o-e4', 2, 'otras4', 'Avanza {e4} sin prepararlo: error', 'Pushes {e4} unprepared: a mistake', 'O', [
  ['e4', 'Quiere todo el centro.', 'They want the whole centre.', 'e4d5'],
  ['dxe4', 'Peón, y tu caballo lo defiende.', 'A pawn, and your knight defends it.', 'e4f3'],
  ['Bg5', 'Va a por ese defensor.', 'They go for that defender.', 'g5f6'],
  ['Be7', 'Quitas la clavada y conservas el peón.', 'You break the pin and keep the pawn.', 'e7f6'],
], bad)
S('o-e4-f3', 3, 'otras4', '{e4} y luego {f3}: error', '{e4} and then {f3}: a mistake', 'O e4 dxe4', [
  ['f3', 'Ofrece otro peón.', 'They offer another pawn.', 'f3e4'],
  ['Bb4', 'Clavas su caballo: su rey no está listo para esto.', 'You pin the knight: their king is not ready for this.', 'b4c3'],
], bad)
S('o-g3', 3, 'otras4', 'Caballo a {c3} y {g3}', 'Knight to {c3} and {g3}', 'O', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Be7', 'Tus pasos.', 'Your steps.'],
])

// ── 3.Cf3 y la Catalana ──
S('catalana', 1, 'nf3', 'La Catalana: {g3}', 'The Catalan: {g3}', 'Q', [
  ['Nf3', 'El caballo primero.', 'The knight first.', 'f3e5'],
  ['Nf6', 'Tú también.', 'So do you.', 'f6e4'],
  ['g3', 'La Catalana: alfil a la diagonal larga.', 'The Catalan: bishop to the long diagonal.', 'f1g2'],
  ['Be7', 'Tus pasos.', 'Your steps.'],
  ['Bg2', 'Mira a {d5}.', 'It eyes {d5}.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['O-O', 'Él también.', 'So do they.'],
  ['dxc4', 'Ahora sí: su alfil está en {g2} y no puede recuperar el peón.', 'Now: the bishop is on {g2} and cannot win the pawn back.', 'c4d3'],
  ['Qc2', 'La dama va a por {c4}.', 'The queen goes for {c4}.', 'c2c4'],
  ['a6', 'Preparas {b5}. Si toma en {c4}, ganas un turno.', 'You prepare {b5}. If they take on {c4}, you gain a move.', 'b7b5'],
  ['Qxc4', 'Recupera el peón.', 'They win the pawn back.', 'c4c7'],
  ['b5', 'Atacas la dama. Tu alfil irá a {b7}, frente al suyo.', 'You hit the queen. Your bishop goes to {b7}, facing theirs.', 'b5c4'],
])
S('cat-a4', 2, 'nf3', 'La Catalana y frena {b5}', 'The Catalan, stopping {b5}', 'G Qc2 a6', [
  ['a4', 'Evita {b5}.', 'They stop {b5}.', 'a4b5'],
  ['Bd7', 'Otro camino: tu alfil irá a {c6}, contra el suyo.', 'Another road: your bishop goes to {c6}, against theirs.', 'd7a4'],
])
S('cat-qa4', 2, 'nf3', 'La Catalana con la dama en {a4}', 'The Catalan with the queen on {a4}', 'G', [
  ['Qa4', 'Va a por {c4}.', 'They go for {c4}.', 'a4c4'],
  ['a6', 'La misma idea: {b5}.', 'The same idea: {b5}.', 'b7b5'],
])
S('cat-ne5', 2, 'nf3', 'La Catalana y el salto a {e5}', 'The Catalan and the {e5} jump', 'G', [
  ['Ne5', 'Va a por {c4} y destapa su alfil.', 'They go for {c4} and uncover the bishop.', 'e5c4'],
  ['Nc6', 'Ofreces el cambio: si toma, te quedas la columna b.', 'You offer a trade: if they take, you get the b-file.', 'c6e5'],
])
S('cat-nc3', 2, 'nf3', 'La Catalana con {Nc3}', 'The Catalan with {Nc3}', 'G', [
  ['Nc3', 'Prefiere el centro al peón.', 'They prefer the centre to the pawn.', 'c3e4'],
  ['Nc6', 'Atacas {d4} y conservas {c4}.', 'You hit {d4} and keep {c4}.', 'c6d4'],
])
S('cat-cxd5', 3, 'nf3', 'La Catalana y cambia en {d5}', 'The Catalan and trades on {d5}', 'K g3 Be7', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['exd5', 'Con el peón e.', 'With the e-pawn.', 'd5e4'],
])
S('k-nc3', 1, 'nf3', 'Primero {Nf3} y después {Nc3}', '{Nf3} first, then {Nc3}', 'K', [
  ['Nc3', 'Los dos caballos fuera.', 'Both knights are out.', 'c3d5'],
  ['Be7', 'La misma posición, por otro camino.', 'The same position, by another road.'],
])
S('k-bg5', 1, 'nf3', '{Nf3} y clava', '{Nf3} and the pin', 'K', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
  'e3',
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('k-bg5-bxf6', 3, 'nf3', '{Nf3}, clava y cambia', '{Nf3}, pins and trades', 'K Bg5 Be7', [
  ['Bxf6', 'Te da el alfil.', 'They give you the bishop.'],
  ['Bxf6', 'Retomas con el alfil.', 'You take back with the bishop.', 'f6d4'],
])
S('k-e3', 1, 'nf3', '{Nf3} y {e3}', '{Nf3} and {e3}', 'K', [
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['Be7', 'Tus pasos.', 'Your steps.'],
  ['Bd3', 'Saca el alfil.', 'The bishop comes out.', 'd3h7'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['dxc4', 'La señal ya estaba: tomas.', 'You already had the signal: take.'],
  'Bxc4',
  ['c5', 'Y golpeas.', 'And you strike.', 'c5d4'],
])
S('k-bf4', 2, 'nf3', '{Nf3} y {Bf4}', '{Nf3} and {Bf4}', 'K', [
  ['Bf4', 'Mitad Londres, mitad gambito.', 'Half London, half Queen’s Gambit.', 'f4c7'],
  ['Be7', 'Tus pasos.', 'Your steps.'],
  'e3',
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('k-cxd5', 2, 'nf3', '{Nf3} y cambia en {d5}', '{Nf3} and trades on {d5}', 'K', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['exd5', 'Con el peón e.', 'With the e-pawn.', 'd5e4'],
])
S('k-c5', 3, 'nf3', '{Nf3} y {c5}', '{Nf3} and {c5}', 'K', [
  ['c5', 'Suelta {d5}.', 'They let go of {d5}.', 'c5b6'],
  ['b6', 'A por la punta.', 'Go for the tip.', 'b6c5'],
])
S('k-a3', 3, 'nf3', '{Nf3} y espera con {a3}', '{Nf3} and waits with {a3}', 'K', [
  ['a3', 'Espera.', 'They wait.', 'a3b4'],
  ['Be7', 'Tus pasos.', 'Your steps.'],
])

// ── Otras terceras ──
S('q-e3', 1, 'terceras', 'Defiende {c4} con {e3}', 'Defends {c4} with {e3}', 'Q', [
  ['e3', 'Defiende {c4} y encierra a su alfil.', 'They defend {c4} and shut in the bishop.', 'f1c4'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
  ['Nc3', 'Saca pieza.', 'They develop.', 'c3d5'],
  ['Be7', 'Alfil, y enroque.', 'Bishop, then castling.'],
])
S('q-e3-cxd5', 2, 'terceras', '{e3} y cambia en {d5}', '{e3} and trades on {d5}', 'Q e3 Nf6', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['exd5', 'Con el peón e.', 'With the e-pawn.', 'd5e4'],
])
S('q-e3-bd3', 2, 'terceras', '{e3} y alfil a {d3} pronto', '{e3} and an early bishop to {d3}', 'Q e3 Nf6', [
  ['Bd3', 'Mueve el alfil muy pronto.', 'They move the bishop very early.', 'd3h7'],
  ['dxc4', 'La señal: tomas y le haces moverlo otra vez.', 'The signal: you take and make it move again.'],
])
S('q-e3-c5', 3, 'terceras', '{e3} y avanza a {c5}', '{e3} and pushes to {c5}', 'Q e3 Nf6', [
  ['c5', 'Suelta {d5}.', 'They let go of {d5}.', 'c5b6'],
  ['b6', 'A por la punta.', 'Go for the tip.', 'b6c5'],
])
S('q-e3-a3', 3, 'terceras', '{e3} y {a3} pronto', '{e3} and an early {a3}', 'Q e3 Nf6', [
  ['a3', 'Espera.', 'They wait.', 'a3b4'],
  ['Be7', 'Tus pasos.', 'Your steps.'],
])
S('q-a3', 2, 'terceras', 'Espera con {a3}', 'Waits with {a3}', 'Q', [
  ['a3', 'Evita jaques en {b4}.', 'They stop checks on {b4}.', 'a3b4'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
  'Nc3',
  ['Be7', 'Sin cambios.', 'Nothing changes.'],
])
S('q-c5', 1, 'terceras', 'Avanza a {c5} en la tercera', 'Pushes to {c5} on move three', 'Q', [
  ['c5', 'Suelta {d5}: ya no te presiona.', 'They let go of {d5}: no more pressure.', 'c5b6'],
  ['b6', 'Atacas la punta de la cadena.', 'You hit the tip of the chain.', 'b6c5'],
  ['cxb6', 'Cambia.', 'They trade.'],
  ['axb6', 'Con el peón a: abres tu torre.', 'With the a-pawn: you open your rook.', 'a8a2'],
])
S('q-c5-b4', 1, 'terceras', '{c5} y lo sostiene con {b4}: error', '{c5}, supported by {b4}: a mistake', 'Q c5 b6', [
  ['b4', 'Sostiene la cadena.', 'They support the chain.', 'b4c5'],
  ['a5', 'Golpeas la base. Todo se cae.', 'You hit the base. It all falls down.', 'a5b4'],
  ['b5', 'Se escapa.', 'It runs away.'],
  ['bxc5', 'Peón de más.', 'A pawn up.', 'c5d4'],
], bad)
S('q-c5-b4-a3', 2, 'terceras', '{c5}, {b4} y {a3}', '{c5}, {b4} and {a3}', 'Q c5 b6 b4 a5', [
  ['a3', 'Parece defendido…', 'It looks defended…', 'a3b4'],
  ['axb4', '…pero el peón a está clavado: detrás está su torre.', '…but the a-pawn is pinned: their rook is behind it.', 'a8a3'],
])
S('q-c5-b4-cxb6', 3, 'terceras', '{c5}, {b4} y toma', '{c5}, {b4} and takes', 'Q c5 b6 b4 a5', [
  ['cxb6', 'Cambia.', 'They trade.'],
  ['Bxb4+', 'Peón con jaque.', 'A pawn, with check.', 'b4e1'],
])
S('q-bf4', 1, 'terceras', 'Un Londres con {c4}', 'A London with {c4}', 'Q', [
  ['Bf4', 'El alfil, fuera de la cadena.', 'The bishop gets outside the chain.', 'f4c7'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
  'Nc3',
  ['Be7', 'Y enroque a continuación.', 'And castling next.'],
])
S('q-bf4-e3', 2, 'terceras', '{Bf4} y {e3} en la tercera', '{Bf4} and {e3} on move three', 'Q Bf4 Nf6', [
  ['e3', 'Sostiene el centro.', 'They support the centre.', 'e3d4'],
  ['Be7', 'Tus pasos.', 'Your steps.'],
])
S('q-g3', 3, 'terceras', '{g3} en la tercera', '{g3} on move three', 'Q', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
  'Bg2',
  ['Be7', 'Y enroque.', 'And castling.'],
])
S('q-e4', 2, 'terceras', 'Avanza a {e4}: error', 'Pushes to {e4}: a mistake', 'Q', [
  ['e4', 'Un peón a cambio de nada.', 'A pawn for nothing.', 'e4d5'],
  ['dxe4', 'Tómalo.', 'Take it.', 'e4f3'],
  'Nc3',
  ['Nf6', 'Y lo defiendes sacando pieza.', 'And you defend it while developing.', 'f6e4'],
], bad)
S('q-b3', 3, 'terceras', 'Defiende con {b3}', 'Defends with {b3}', 'Q', [
  ['b3', 'Sostiene {c4}.', 'They support {c4}.', 'b3c4'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
])

// ── El Londres ──
S('londres', 1, 'londres', 'Contra el Londres', 'Against the London', '', [
  'd4',
  'd5',
  ['Bf4', 'El Londres: no juega {c4}. Aquí golpeas tú con {c5}.', 'The London: no {c4}. This time you strike with {c5}.', 'f4c7'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
  ['e3', 'Su pirámide.', 'Their pyramid.', 'e3d4'],
  ['e6', 'Abres paso a tu alfil.', 'You open the way for your bishop.', 'f8d6'],
  'Nf3',
  ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
  ['c3', 'Lo sostiene.', 'They support it.', 'c3d4'],
  ['Nc6', 'Otro atacante. Sin {c4}, el caballo va mejor aquí.', 'One more attacker. Without {c4}, the knight is better here.', 'c6d4'],
  ['Nbd2', 'Apoya {e4} y {e5}.', 'They support {e4} and {e5}.', 'd2f3'],
  ['Bd6', 'Enfrentas su mejor alfil.', 'You face their best bishop.', 'd6f4'],
  ['Bg3', 'Se aparta.', 'They step back.', 'g3d6'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Bd3', 'Mira a {h7}.', 'It eyes {h7}.', 'd3h7'],
  ['Qe7', 'Preparas {e5}: es tu golpe.', 'You prepare {e5}: that is your strike.', 'e6e5'],
])
S('lon-bxd6', 1, 'londres', 'El Londres y cambia alfiles', 'The London, trading bishops', 'LD', [
  ['Bxd6', 'Cambia su mejor pieza.', 'They trade their best piece.'],
  ['Qxd6', 'Tu dama ya apoya {e5}.', 'Your queen already supports {e5}.', 'e6e5'],
  'Bd3',
  ['O-O', 'Y ahora, {e5}.', 'And {e5} comes next.', 'e6e5'],
])
S('lon-ne5', 1, 'londres', 'El Londres y salta a {e5}', 'The London and the {e5} jump', 'LD', [
  ['Ne5', 'Ocupa su casilla soñada.', 'They take their dream square.', 'e5c6'],
  ['O-O', 'No lo tomes con el caballo: {dxe5} haría una horquilla.', 'Do not take with the knight: {dxe5} would be a fork.'],
])
S('lon-dxc5', 2, 'londres', 'El Londres y toma en {c5}', 'The London, taking on {c5}', 'LD', [
  ['dxc5', 'Suelta el centro.', 'They let go of the centre.', 'c5d6'],
  ['Bxc5', 'Retomas. {e5} será tuya.', 'You take back. {e5} will be yours.', 'c5e3'],
])
S('lon-bb5', 2, 'londres', 'El Londres y clava en {b5}', 'The London and the {b5} pin', 'LD', [
  ['Bb5', 'Clava tu caballo.', 'They pin your knight.', 'b5c6'],
  ['O-O', 'Enrocas y ya no hay clavada.', 'You castle, and the pin is gone.'],
])
S('lon-bd3', 1, 'londres', 'El Londres con {Bd3} antes de {Nbd2}', 'The London with {Bd3} before {Nbd2}', 'LC c3 Nc6', [
  ['Bd3', 'Otro orden.', 'Another order.', 'd3h7'],
  ['Bd6', 'La misma idea: enfrentas su alfil.', 'The same idea: you face the bishop.', 'd6f4'],
])
S('lon-be2', 2, 'londres', 'El Londres con {Be2}', 'The London with {Be2}', 'LC c3 Nc6', [
  ['Be2', 'Más tímido.', 'More timid.'],
  ['Bd6', 'La misma idea.', 'The same idea.', 'd6f4'],
])
S('lon-h3', 2, 'londres', 'El Londres con {h3}', 'The London with {h3}', 'LC c3 Nc6', [
  ['h3', 'Casa para su alfil en {h2}.', 'A home for the bishop on {h2}.', 'f4h2'],
  ['Bd6', 'Pues se lo cambias aquí.', 'So you trade it here.', 'd6f4'],
])
S('lon-c-bb5', 2, 'londres', 'El Londres y clava pronto', 'The London and an early pin', 'LC c3 Nc6', [
  ['Bb5', 'Clava.', 'They pin.', 'b5c6'],
  ['Bd7', 'Deshaces la clavada sacando pieza.', 'You break the pin while developing.'],
])
S('lon-c-dxc5', 1, 'londres', 'El Londres y toma pronto en {c5}', 'The London, taking early on {c5}', 'LC', [
  ['dxc5', 'Regala el centro.', 'They give up the centre.', 'c5b6'],
  ['Bxc5', 'Retomas sacando pieza.', 'You take back while developing.', 'c5e3'],
])
S('lon-c-bd3', 2, 'londres', 'El Londres con {Bd3} pronto', 'The London with an early {Bd3}', 'LC', [
  ['Bd3', 'Deja {d4} para luego.', 'They leave {d4} for later.', 'd3h7'],
  ['Nc6', 'Lo atacas.', 'You hit it.', 'c6d4'],
])
S('lon-c-nbd2', 2, 'londres', 'El Londres con {Nbd2} pronto', 'The London with an early {Nbd2}', 'LC', [
  ['Nbd2', 'Otro orden.', 'Another order.', 'd2f3'],
  ['Nc6', 'Más presión en {d4}.', 'More pressure on {d4}.', 'c6d4'],
])
S('lon-c-be2', 3, 'londres', 'El Londres con {Be2} pronto', 'The London with an early {Be2}', 'LC', [
  ['Be2', 'Va a enrocar.', 'They are about to castle.'],
  ['Nc6', 'Más presión en {d4}.', 'More pressure on {d4}.', 'c6d4'],
])
S('lon-c-c4', 3, 'londres', 'El Londres con {c4} tarde', 'The London with a late {c4}', 'LC', [
  ['c4', 'Todo se toca en el centro.', 'Everything clashes in the centre.', 'c4d5'],
  ['Nc6', 'Sacas pieza y mantienes la tensión.', 'You develop and keep the tension.', 'c6d4'],
])
S('lon-c-nc3', 2, 'londres', 'El Londres con {Nc3} tarde', 'The London with a late {Nc3}', 'LC', [
  ['Nc3', 'Mira a {b5}.', 'It eyes {b5}.', 'c3b5'],
  ['a6', 'Le quitas {b5}: así {c7} está segura.', 'You take {b5} away: now {c7} is safe.', 'a6b5'],
])
S('lon-bd3-antes', 1, 'londres', 'El Londres con el alfil antes que el caballo', 'The London with the bishop before the knight', 'L e3 e6', [
  ['Bd3', 'Los dos alfiles fuera.', 'Both bishops are out.', 'd3h7'],
  ['c5', 'El golpe de siempre.', 'The usual strike.', 'c5d4'],
  'c3',
  ['Nc6', 'Más presión.', 'More pressure.', 'c6d4'],
])
S('lon-e3-c3', 2, 'londres', 'El Londres con {c3} enseguida', 'The London with {c3} at once', 'L e3 e6', [
  ['c3', 'Su pirámide completa.', 'The full pyramid.', 'c3d4'],
  ['c5', 'Golpéala.', 'Hit it.', 'c5d4'],
])
S('lon-e3-nd2', 2, 'londres', 'El Londres con {Nd2} enseguida', 'The London with {Nd2} at once', 'L e3 e6', [
  ['Nd2', 'Caballo antes que el otro.', 'This knight before the other.', 'd2f3'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('lon-e3-h3', 3, 'londres', 'El Londres con {h3} enseguida', 'The London with {h3} at once', 'L e3 e6', [
  ['h3', 'Casa para su alfil.', 'A home for the bishop.', 'f4h2'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('lon-nf3', 1, 'londres', 'El Londres con {Nf3} antes de {e3}', 'The London with {Nf3} before {e3}', 'L', [
  ['Nf3', 'Otro orden.', 'Another order.', 'f3e5'],
  ['e6', 'Tus pasos.', 'Your steps.', 'f8d6'],
  'e3',
  ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
])
S('lon-nf3-nbd2', 3, 'londres', 'El Londres con {Nf3} y {Nbd2}', 'The London with {Nf3} and {Nbd2}', 'L Nf3 e6', [
  ['Nbd2', 'Sin {e3} todavía.', 'No {e3} yet.', 'd2e4'],
  ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
])
S('lon-nf3-h3', 3, 'londres', 'El Londres con {Nf3} y {h3}', 'The London with {Nf3} and {h3}', 'L Nf3 e6', [
  ['h3', 'Guarda su alfil.', 'They keep the bishop safe.', 'f4h2'],
  ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
])
S('lon-nf3-c3', 3, 'londres', 'El Londres con {Nf3} y {c3}', 'The London with {Nf3} and {c3}', 'L Nf3 e6', [
  ['c3', 'Sostiene {d4} antes de tiempo.', 'They support {d4} ahead of time.', 'c3d4'],
  ['c5', 'Golpeas igual.', 'You strike anyway.', 'c5d4'],
])
S('lon-nc3', 1, 'londres', 'Alfil a {f4} y caballo a {c3}', 'Bishop to {f4} and knight to {c3}', 'L', [
  ['Nc3', 'Alfil y caballo miran a {c7}: quiere {Nb5}.', 'Bishop and knight eye {c7}: they want {Nb5}.', 'c3b5'],
  ['a6', 'Le quitas {b5}. Es toda la defensa que necesitas.', 'You take {b5} away. That is all the defence you need.', 'a6b5'],
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['e6', 'Y tus pasos.', 'And your steps.', 'f8d6'],
  'Nf3',
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('lon-nc3-nf3', 2, 'londres', '{Bf4}, {Nc3} y {Nf3}', '{Bf4}, {Nc3} and {Nf3}', 'L Nc3 a6', [
  ['Nf3', 'Los dos caballos.', 'Both knights.', 'f3e5'],
  ['e6', 'Tus pasos.', 'Your steps.', 'f8d6'],
])
S('lon-nc3-bd3', 3, 'londres', '{Bf4}, {Nc3} y {Bd3}', '{Bf4}, {Nc3} and {Bd3}', 'L Nc3 a6 e3 e6', [
  ['Bd3', 'Mira a {h7}.', 'It eyes {h7}.', 'd3h7'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('lon-c4', 2, 'londres', 'Alfil a {f4} y luego {c4}', 'Bishop to {f4}, then {c4}', 'L', [
  ['c4', 'Vuelve al gambito de dama.', 'Back to the Queen’s Gambit.', 'c4d5'],
  ['e6', 'Y tú, al Rehusado.', 'And you, to the Declined.', 'e6d5'],
])
S('lon-h3-pronto', 3, 'londres', 'Alfil a {f4} y {h3}', 'Bishop to {f4} and {h3}', 'L', [
  ['h3', 'Guarda su alfil.', 'They keep the bishop safe.', 'f4h2'],
  ['e6', 'Tus pasos.', 'Your steps.', 'f8d6'],
])
S('lon-f3', 3, 'londres', 'Alfil a {f4} y {f3}: error', 'Bishop to {f4} and {f3}: a mistake', 'L', [
  ['f3', 'Debilita a su rey.', 'It weakens the king.', 'f3e4'],
  ['e6', 'Tus pasos. {c5} dolerá más que nunca.', 'Your steps. {c5} will hurt more than ever.', 'c7c5'],
], bad)

// ── Sin c4 ni Af4 ──
S('z-c4', 1, 'sinc4', 'Primero {Nf3} y {c4} después', '{Nf3} first, {c4} later', '', [
  'd4',
  'd5',
  ['Nf3', 'Todavía no enseña su plan.', 'They are not showing the plan yet.', 'f3e5'],
  ['Nf6', 'Tú, igual.', 'Neither are you.', 'f6e4'],
  ['c4', 'Ahora sí: gambito de dama.', 'Here it is: the Queen’s Gambit.', 'c4d5'],
  ['e6', 'Y el Rehusado, por otro camino.', 'And the Declined, by another road.', 'e6d5'],
])
S('z-bf4', 1, 'sinc4', 'Primero {Nf3} y luego {Bf4}', '{Nf3} first, then {Bf4}', 'Z', [
  ['Bf4', 'El Londres por el otro orden.', 'The London by the other order.', 'f4c7'],
  ['e6', 'Los mismos pasos: {c5}, {Nc6} y {Bd6}.', 'The same steps: {c5}, {Nc6} and {Bd6}.', 'f8d6'],
  'e3',
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('colle', 1, 'sinc4', 'El sistema Colle', 'The Colle System', 'Z', [
  ['e3', 'El Colle: deja su alfil dentro.', 'The Colle: the bishop stays inside.', 'e3d4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'f8d6'],
  ['Bd3', 'Quiere avanzar {e4}.', 'They want to push {e4}.', 'd3e4'],
  ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
  'c3',
  ['Nc6', 'Más presión.', 'More pressure.', 'c6d4'],
  'Nbd2',
  ['Bd6', 'Cuidas {e5}.', 'You guard {e5}.', 'd6h2'],
  'O-O',
  ['O-O', 'Listo para {e4}.', 'Ready for {e4}.'],
  ['e4', 'Su golpe.', 'Their strike.', 'e4d5'],
  ['cxd4', 'Primero abres aquí.', 'First you open this side.'],
  'cxd4',
  ['dxe4', 'Y ahora aquí: su peón de {d4} se queda solo.', 'And now here: the {d4} pawn is left alone.', 'e4d3'],
])
S('colle-dxc5', 2, 'sinc4', 'El Colle toma en {c5}', 'The Colle takes on {c5}', 'CO c3 Nc6 Nbd2 Bd6', [
  ['dxc5', 'Prepara {e4} de otra manera.', 'They prepare {e4} another way.', 'c5d6'],
  ['Bxc5', 'Retomas.', 'You take back.', 'c5e3'],
])
S('colle-oo', 2, 'sinc4', 'El Colle enroca pronto', 'The Colle castles early', 'CO', [
  ['O-O', 'Primero el rey.', 'The king first.'],
  ['Nc6', 'Más presión en {d4}.', 'More pressure on {d4}.', 'c6d4'],
])
S('colle-b3', 2, 'sinc4', 'El Colle con {b3}', 'The Colle with {b3}', 'CO', [
  ['b3', 'Alfil a {b2}, contra {e5}.', 'Bishop to {b2}, eyeing {e5}.', 'c1b2'],
  ['Nc6', 'Los mismos pasos.', 'The same steps.', 'c6d4'],
])
S('colle-c4', 2, 'sinc4', 'El Colle con {c4} tarde', 'The Colle with a late {c4}', 'CO', [
  ['c4', 'Ha movido el alfil antes que el peón.', 'They moved the bishop before the pawn.', 'c4d5'],
  ['dxc4', 'La señal: tomas y mueve otra vez.', 'The signal: you take, and it moves again.'],
])
S('z-e3-c4', 1, 'sinc4', '{Nf3}, {e3} y {c4}', '{Nf3}, {e3} and {c4}', 'Z e3 e6', [
  ['c4', 'Gambito de dama tranquilo.', 'A quiet Queen’s Gambit.', 'c4d5'],
  ['Be7', 'Los pasos del Rehusado.', 'The usual Declined steps.'],
])
S('z-e3-be2', 3, 'sinc4', '{Nf3}, {e3} y {Be2}, sin {c4}', '{Nf3}, {e3} and {Be2}, without {c4}', 'Z e3 e6', [
  ['Be2', 'Muy tranquilo.', 'Very quiet.'],
  ['c5', 'Sin {c4}, golpeas tú.', 'Without {c4}, you strike.', 'c5d4'],
])
S('z-e3-nc3', 3, 'sinc4', '{Nf3}, {e3} y {Nc3}', '{Nf3}, {e3} and {Nc3}', 'Z e3 e6', [
  ['Nc3', 'Tapa su peón c.', 'It blocks the c-pawn.', 'c3d5'],
  ['c5', 'Golpeas tú con el tuyo.', 'You strike with yours.', 'c5d4'],
])
S('z-nc3', 1, 'sinc4', '{Nf3} y {Nc3}', '{Nf3} and {Nc3}', 'Z', [
  ['Nc3', 'Los caballos antes que el peón c.', 'Knights before the c-pawn.', 'c3e4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'e6d5'],
  ['Bg5', 'Clava.', 'They pin.', 'g5f6'],
  ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
])
S('z-nc3-bf4', 2, 'sinc4', '{Nf3}, {Nc3} y {Bf4}', '{Nf3}, {Nc3} and {Bf4}', 'Z Nc3 e6', [
  ['Bf4', 'Mira a {c7}, con {Nb5} en la cabeza.', 'It eyes {c7}, with {Nb5} in mind.', 'f4c7'],
  ['a6', 'Le quitas {b5}.', 'You take {b5} away.', 'a6b5'],
])
S('z-bg5', 1, 'sinc4', '{Nf3} y clava, sin {c4}', '{Nf3} and a pin, without {c4}', 'Z', [
  ['Bg5', 'Clava muy pronto.', 'A very early pin.', 'g5f6'],
  ['e6', 'Tus pasos.', 'Your steps.', 'f8e7'],
  'e3',
  ['c5', 'Sin {c4}, golpeas tú.', 'Without {c4}, you strike.', 'c5d4'],
])
S('z-bg5-bxf6', 3, 'sinc4', '{Nf3}, clava y cambia en {f6}', '{Nf3}, pins and trades on {f6}', 'Z Bg5 e6', [
  ['Bxf6', 'Te da el alfil.', 'They give you the bishop.'],
  ['Qxf6', 'Retomas sacando la dama.', 'You take back and bring the queen.', 'f6d4'],
])
S('z-g3', 2, 'sinc4', '{Nf3} y {g3}, sin {c4}', '{Nf3} and {g3}, without {c4}', 'Z', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['e6', 'Tus pasos.', 'Your steps.', 'e6d5'],
  'Bg2',
  ['Be7', 'Si juega {c4}, es la Catalana.', 'If they play {c4}, it is the Catalan.'],
])
S('z-c3', 3, 'sinc4', '{Nf3} y {c3}', '{Nf3} and {c3}', 'Z', [
  ['c3', 'Muy sólido, sin prisa.', 'Very solid, no hurry.', 'c3d4'],
  ['e6', 'Tus pasos. {c5} viene después.', 'Your steps. {c5} comes next.', 'c7c5'],
])
S('z-h3', 3, 'sinc4', '{Nf3} y {h3}', '{Nf3} and {h3}', 'Z', [
  ['h3', 'Evita {Bg4}.', 'They stop {Bg4}.', 'h3g4'],
  ['e6', 'No pensabas ir allí: tus pasos.', 'You were not going there anyway: your steps.', 'c7c5'],
])
S('z-nbd2', 3, 'sinc4', '{Nf3} y {Nbd2}', '{Nf3} and {Nbd2}', 'Z', [
  ['Nbd2', 'Prepara {e4}.', 'They prepare {e4}.', 'd2e4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'c7c5'],
])
S('e3-nf3', 1, 'sinc4', 'Empieza con {e3}', 'Starts with {e3}', '', [
  'd4',
  'd5',
  ['e3', 'Tranquilo: encierra a su alfil de {c1}.', 'Quiet: it shuts in the {c1} bishop.', 'e3d4'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
  ['Nf3', 'Hacia el Colle.', 'Towards the Colle.', 'f3e5'],
  ['e6', 'Y luego {c5}.', 'And then {c5}.', 'c7c5'],
])
S('e3-bd3', 1, 'sinc4', '{e3} y {Bd3}', '{e3} and {Bd3}', 'E', [
  ['Bd3', 'Mira a {h7}.', 'It eyes {h7}.', 'd3h7'],
  ['e6', 'Tus pasos.', 'Your steps.', 'c7c5'],
  'Nf3',
  ['c5', 'El golpe contra {d4}.', 'The strike against {d4}.', 'c5d4'],
])
S('e3-c4', 1, 'sinc4', '{e3} y {c4}', '{e3} and {c4}', 'E', [
  ['c4', 'Gambito de dama tranquilo.', 'A quiet Queen’s Gambit.', 'c4d5'],
  ['e6', 'El Rehusado.', 'The Declined.', 'e6d5'],
])
S('e3-f4', 2, 'sinc4', 'El Muro de Piedra: {e3} y {f4}', 'The Stonewall: {e3} and {f4}', 'E', [
  ['f4', 'El Muro de Piedra: agarra {e5}, pero regala {e4}.', 'The Stonewall: they grab {e5} but give up {e4}.', 'f4e5'],
  ['Bf5', 'Aquí tu alfil sale antes de {e6}. Mira a {e4}, que es tuya.', 'Here your bishop comes out before {e6}. It eyes {e4}, which is yours.', 'f5e4'],
  'Nf3',
  ['e6', 'Y ahora sí, tus pasos.', 'And now, your steps.', 'c7c5'],
])
S('e3-nc3', 3, 'sinc4', '{e3} y {Nc3}', '{e3} and {Nc3}', 'E', [
  ['Nc3', 'Tapa su peón c.', 'It blocks the c-pawn.', 'c3d5'],
  ['e6', 'Tus pasos.', 'Your steps.', 'c7c5'],
])
S('e3-c3', 3, 'sinc4', '{e3} y {c3}', '{e3} and {c3}', 'E', [
  ['c3', 'Su pirámide, sin alfil fuera.', 'The pyramid, with the bishop inside.', 'c3d4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'c7c5'],
])
S('nc3-nf3', 2, 'sinc4', 'Caballo a {c3} en la segunda', 'Knight to {c3} on move two', '', [
  'd4',
  'd5',
  ['Nc3', 'Quiere avanzar {e4}.', 'They want to push {e4}.', 'c3e4'],
  ['Nf6', 'Se lo impides.', 'You stop it.', 'f6e4'],
  ['Nf3', 'Los dos caballos.', 'Both knights.', 'f3e5'],
  ['e6', 'Tus pasos.', 'Your steps.', 'f8e7'],
])
S('nc3-bf4', 1, 'sinc4', 'Caballo a {c3} y alfil a {f4}', 'Knight to {c3} and bishop to {f4}', 'NC', [
  ['Bf4', 'El Londres con el caballo en {c3}: apunta a {c7}.', 'The London with a knight on {c3}: it aims at {c7}.', 'f4c7'],
  ['a6', 'La jugada clave: sin {b5}, no hay ataque.', 'The key move: without {b5}, there is no attack.', 'a6b5'],
])
S('nc3-bg5', 2, 'sinc4', 'Caballo a {c3} y clava', 'Knight to {c3} and a pin', 'NC', [
  ['Bg5', 'Clava al que frena {e4}.', 'They pin the piece that stops {e4}.', 'g5f6'],
  ['e6', 'Refuerzas {d5}.', 'You back up {d5}.', 'e6d5'],
  ['e4', 'Avanza.', 'They push.', 'e4d5'],
  ['dxe4', 'Tomas.', 'You take.', 'e4d3'],
  'Nxe4',
  ['Be7', 'Quitas la clavada. Sólido y sin problemas.', 'You break the pin. Solid, with no worries.', 'e7f6'],
])
S('nc3-e4', 1, 'sinc4', 'Un gambito con {e4}', 'A gambit with {e4}', 'NC', [
  ['e4', 'Ofrece un peón para atacar.', 'They offer a pawn to attack.', 'e4d5'],
  ['dxe4', 'Tómalo.', 'Take it.', 'e4d3'],
  ['f3', 'Ofrece otro cambio para abrir líneas.', 'They offer another trade to open lines.', 'f3e4'],
  ['exf3', 'Acepta también.', 'Accept that too.'],
  ['Nxf3', 'Saca pieza a cambio.', 'They develop in return.', 'f3e5'],
  ['e6', 'Cierra puertas: alfil a {e7} y enroque. El peón de más es tuyo.', 'Shut the doors: bishop to {e7} and castling. The extra pawn is yours.', 'f8e7'],
])
S('nc3-e4-qxf3', 2, 'sinc4', 'El gambito con {e4} y la dama: error', 'The {e4} gambit with the queen: a mistake', 'NC e4 dxe4 f3 exf3', [
  ['Qxf3', 'Abandona {d4}.', 'They abandon {d4}.', 'f3b7'],
  ['Qxd4', 'Dos peones de más.', 'You are two pawns up.', 'd4d1'],
], bad)
S('nc3-e4-bg5', 3, 'sinc4', 'El gambito con {e4} y clava', 'The {e4} gambit and a pin', 'NC e4 dxe4', [
  ['Bg5', 'Quita al defensor de {e4}.', 'They go after the defender of {e4}.', 'g5f6'],
  ['Bf5', 'Otro defensor.', 'One more defender.', 'f5e4'],
])
S('nc3-e3', 3, 'sinc4', 'Caballo a {c3} y {e3}', 'Knight to {c3} and {e3}', 'NC', [
  ['e3', 'Se encierra solo.', 'They shut themselves in.', 'e3d4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'c7c5'],
])
S('nc3-f3', 3, 'sinc4', 'Caballo a {c3} y {f3}', 'Knight to {c3} and {f3}', 'NC', [
  ['f3', 'Prepara {e4}.', 'They prepare {e4}.', 'f3e4'],
  ['c5', 'Golpeas el centro primero.', 'You hit the centre first.', 'c5d4'],
])
S('e4-nc3', 1, 'sinc4', 'Regala {e4} en la segunda', 'Gives {e4} away on move two', '', [
  'd4',
  'd5',
  ['e4', 'Un gambito: quiere ataque rápido.', 'A gambit: they want a quick attack.', 'e4d5'],
  ['dxe4', 'Tómalo.', 'Take it.', 'e4d3'],
  ['Nc3', 'Ataca {e4}.', 'They hit {e4}.', 'c3e4'],
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6e4'],
])
S('e4-f3', 2, 'sinc4', '{e4} y {f3} enseguida', '{e4} and {f3} at once', 'd4 d5 e4 dxe4', [
  ['f3', 'Quiere abrir la columna f.', 'They want to open the f-file.', 'f3e4'],
  ['Nf6', 'Sacas pieza y defiendes.', 'You develop and defend.', 'f6e4'],
])
S('d-bg5', 2, 'sinc4', 'Alfil a {g5} en la segunda', 'Bishop to {g5} on move two', '', [
  'd4',
  'd5',
  ['Bg5', 'Espera a tu caballo para cambiarlo.', 'They wait for your knight to trade it.', 'g5e7'],
  ['Nf6', 'Que lo haga: tendrás los dos alfiles.', 'Let them: you will have both bishops.', 'f6e4'],
  ['Bxf6', 'Cambia.', 'They trade.'],
  ['exf6', 'Abres el paso a tu alfil de {f8}. Tu rey sigue bien tapado.', 'You open the way for your {f8} bishop. Your king is still well covered.', 'f8d6'],
])
S('d-bg5-e3', 3, 'sinc4', 'Alfil a {g5} y {e3}', 'Bishop to {g5} and {e3}', 'd4 d5 Bg5 Nf6', [
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'f8e7'],
])
S('d-c3', 3, 'sinc4', '{c3} en la segunda', '{c3} on move two', '', [
  'd4',
  'd5',
  ['c3', 'Sin prisa.', 'No hurry.', 'c3d4'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
])

// ── Planes ──
P('libera', 1, 'Libera tu alfil malo', 'Free your bad bishop', 'MAIN Bxe7 Qxe7 O-O Nxc3 Rxc3 e5', [
  ['exd4', 'Abres la diagonal de {c8}.', 'You open the {c8} diagonal.'],
  ['Nf6', 'El caballo se aparta y deja salir al alfil.', 'The knight steps aside and lets the bishop out.'],
  ['Bg4', 'El alfil que estaba encerrado ya juega.', 'The bishop that was shut in is now in play.'],
  ['Rad8', 'La última torre, a la columna abierta.', 'The last rook takes the open file.'],
], 'El problema del Rehusado es el alfil de {c8}. {e5} o {c5} lo resuelven.', 'The Declined has one problem: the {c8} bishop. {e5} or {c5} solve it.')
P('minoria', 1, 'El Cambio: al ataque', 'The Exchange: go on the attack', 'XB e3 O-O Bd3 Nbd7 Nf3 Re8 O-O c6', [
  ['Nf8', 'Cuida {h7} y libera a tu alfil.', 'It guards {h7} and frees your bishop.'],
  ['Ne4', 'El caballo a su mejor casilla, apoyado por {d5}.', 'The knight goes to its best square, backed by {d5}.'],
  ['Bf5', 'Y tu alfil de {c8} sale por fin.', 'And your {c8} bishop finally gets out.'],
  ['Qd6', 'La dama mira hacia su rey.', 'The queen looks towards their king.'],
], 'Él avanzará sus peones por la izquierda con {b4} y {b5}. Tú, a por el rey.', 'They will push on the queenside with {b4} and {b5}. You go for the king.')
P('londres-e5', 1, 'Contra el Londres: {e5}', 'Against the London: {e5}', 'LD Bxd6 Qxd6 Bd3 O-O', [
  ['e5', 'Tu golpe: tres piezas lo apoyan.', 'Your strike: queen and knight back it.'],
  ['Bg4', 'Tu alfil sale y clava.', 'Your bishop comes out with a pin.'],
  ['Rfe8', 'La torre detrás del peón.', 'The rook behind the pawn.'],
  ['Rad8', 'Y la otra, al centro.', 'And the other one, to the centre.'],
], 'Cuando cambia alfiles en {d6}, {e5} llega solo.', 'When they trade bishops on {d6}, {e5} comes by itself.')
P('golpe-c5', 2, 'Con {c5}, abre el centro', 'Open the centre with {c5}', 'ON e3 O-O Bd3 dxc4 Bxc4 c5', [
  ['a6', 'Preparas {b5}.', 'You prepare {b5}.'],
  ['b5', 'Atacas el alfil y ganas sitio.', 'You hit the bishop and gain space.'],
  ['Bb7', 'El alfil malo, a la mejor diagonal.', 'The bad bishop gets the best diagonal.'],
  ['Nbd7', 'La última pieza menor.', 'The last minor piece.'],
], '{dxc4}, {c5}, {a6} y {b5}: cuatro pasos, y el alfil de {c8} sale por {b7}.', '{dxc4}, {c5}, {a6} and {b5}: four steps, and the {c8} bishop gets out on {b7}.')
P('cadena', 2, 'Cuando avanza a {c5}', 'When they push to {c5}', 'Q c5 b6 cxb6 axb6', [
  ['Nf6', 'Saca pieza y mira a {e4}.', 'You develop and eye {e4}.'],
  ['Be7', 'Prepara el enroque.', 'You get ready to castle.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['c5', 'Y golpeas {d4}: el centro es tuyo.', 'And you hit {d4}: the centre is yours.'],
], 'Sin presión en {d5}, tú mandas en el centro.', 'With no pressure on {d5}, you rule the centre.')

// ── Lo que no debes hacer ──
V('qxd5', 1, 'Retomar en {d5} con la dama', 'Taking back on {d5} with the queen', 'Q cxd5', 'Qxd5', 'Nc3', 'Ataca tu dama y ocupa el centro con {e4}.', 'They hit your queen and take the centre with {e4}.', 'exd5', 'Con el peón sigues en el centro y abres tu alfil.', 'With the pawn you keep the centre and open your bishop.')
V('gxf6', 1, 'Retomar en {f6} con el peón', 'Taking back on {f6} with the pawn', 'A Bxf6', 'gxf6', 'cxd5 exd5 e3', 'La pared de tu rey queda rota y {d5}, débil.', 'The wall in front of your king is broken, and {d5} is weak.', 'Bxf6', 'Con el alfil todo sigue sano.', 'With the bishop everything stays healthy.')
V('nxe5', 1, 'Comer el caballo de {e5} con el tuyo', 'Taking the {e5} knight with yours', 'LD Ne5', 'Nxe5', 'dxe5', 'Horquilla: su peón ataca alfil y caballo.', 'A fork: the pawn hits bishop and knight.', 'O-O', 'Primero el rey. El caballo no amenaza nada grave.', 'The king first. The knight is not threatening much.')

// ── Partidas ──
const trap = { bad: true, ask: true }
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('UiRT85Ai', source('UiRT85Ai'),
  'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 Nbd7 Bd3 O-O Nf3 Re8 h3 a6 O-O b6 a3 c5 dxc5 bxc5 e4 d4 Na4 Bb7 Re1 Bd6 b3 h6 Bxf6 Qxf6 Nb2 Re6 Nc4 Bc7 Ra2 Rae8 Rae2 Nf8 e5 Qd8 Be4 Bxe4 Rxe4 Qd5 Nh4 Bxe5 Nxe5 Rxe5 Rxe5 Rxe5 Rxe5 Qxe5 Nf3 Qe4 b4 cxb4 axb4 d3 Qa4 Qc4',
  'Iván Salgado', 'Julio Granda', ['Camariñas', 'Camariñas'], 2013, '0-1', ['El Cambio. Granda pone todo en la columna e y un peón pasado gana la partida.', 'The Exchange. Granda puts everything on the e-file, and a passed pawn wins the game.'], [
    [8, 'Retoma con el peón e, como en la guía.', 'He takes back with the e-pawn, as in the guide.', 'd5e4'],
    [16, 'Torre en {e8}: los mismos pasos.', 'Rook on {e8}: the same steps.', 'e7b4'],
    [22, 'El golpe {c5}, con todo en su sitio.', 'The {c5} strike, with everything in place.', 'c5d4'],
    [25, 'Avanza {e4}. ¿Cómo contestas?', 'They push {e4}. What is your answer?', { ask: true }],
    [26, 'Con {d4}: un peón pasado y protegido.', 'With {d4}: a protected passed pawn.', 'd4c3'],
    [40, 'Las dos torres contra {e4}.', 'Both rooks against {e4}.', 'e6e4'],
    [49, 'El caballo se va y {e5} se queda corto de defensas.', 'The knight leaves, and {e5} is short of defenders.', trap],
    [50, 'Cuentas atacantes y tomas.', 'You count attackers and take.'],
    [56, 'Tras los cambios, peón de más.', 'After the trades, a pawn up.', 'e5d4'],
    [62, 'Y el peón de {d4} corre.', 'And the {d4} pawn runs.', 'd3d2'],
    [64, 'Dama delante, peón detrás. Salgado se rindió.', 'Queen in front, pawn behind. Salgado resigned.', 'c4c1'],
  ])
J('V3JMijQn', source('V3JMijQn'),
  'd4 Nf6 c4 e6 Nf3 d5 Nc3 Be7 Bf4 O-O e3 c5 dxc5 Bxc5 cxd5 Nxd5 Nxd5 exd5 Bd3 Bb4+ Nd2 d4 e4 Na6 O-O Nc5 Nb3 Be6 Nxc5 Bxc5 Qe2 Rc8 Bd2 Re8 Kh1 Qb6 b4 Bf8 f4 a6 e5 Bd5 a3 Qe6 Rac1 f5 Qf2 Rcd8 Rfe1 b5 h3 Bc4 Qf3 g6 Kh2 Be7 Rc2 Rc8 Rec1 Bd8 Qe2 Bxd3 Qxd3 Bb6 Be1 Rxc2 Rxc2 Rc8 Rxc8+ Qxc8 Bf2 Qc6 Qg3 Qd5 Qd3 Kf7 a4 Ke6 axb5 axb5 Qa3 Kd7 Qg3 d3 e6+ Kxe6 Bxb6 d2 Qe3+ Kd7 Bc5 d1=Q Qe7+ Kc8 Qe8+ Kc7 Qxb5 Qc6 Qa5+ Kd7 Qa7+ Qc7',
  'Fabiano Caruana', 'Hikaru Nakamura', ['San Luis', 'Saint Louis'], 2018, '0-1', ['Partida relámpago con {Bf4}. El peón de {d4} acaba coronando.', 'A blitz game with {Bf4}. The {d4} pawn ends up as a queen.'], [
    [10, 'Otro orden, la misma posición de la guía.', 'Another order, the same position as the guide.'],
    [12, 'El golpe {c5}.', 'The {c5} strike.', 'c5d4'],
    [16, 'Con el caballo, atacando el alfil.', 'With the knight, hitting the bishop.', 'd5f4'],
    [22, 'Ya tiene un peón pasado en {d4}.', 'He already has a passed pawn on {d4}.'],
    [52, 'Va a cambiar el alfil que frena a su peón.', 'He is about to trade the bishop that blocks his pawn.', 'c4d3'],
    [83, 'La dama se aleja del peón. ¿Lo ves?', 'The queen leaves the pawn. Do you see it?', { ask: true }],
    [84, 'A correr.', 'Off it goes.', 'd3d2'],
    [87, 'Come el alfil, pero el peón está a dos pasos.', 'They take the bishop, but the pawn is two steps away.', { ask: true }],
    [88, 'Un paso más: nada lo para.', 'One more step: nothing stops it.', 'd2d1'],
    [92, 'Dama nueva.', 'A new queen.', 'd1d4'],
    [102, 'Los jaques se acaban. Caruana se rindió.', 'The checks run out. Caruana resigned.', 'c7a7'],
  ])
J('sY0ykm9A', source('sY0ykm9A'),
  'd4 Nf6 Nf3 d5 Bf4 c5 e3 Nc6 Nbd2 cxd4 exd4 Bg4 c3 e6 Qb3 Bd6 Ne5 Qc7 Nxg4 Bxf4 Nxf6+ gxf6 Nf3 O-O-O g3 Bd6 O-O-O Kb8 Kb1 Na5 Qc2 Rc8 Bd3 a6 Qe2 Ka7 Rc1 b5 Nd2 Nc4 Bxc4 bxc4 b3 Ba3 Rc2 Rb8 Ka1 Rhc8 bxc4 dxc4 Rb1 Rb5 Qf3 f5 Rxb5 axb5 Nb1 Bd6 a4 Qa5 d5 b4 cxb4 Qxb4 Qc3 Qc5 Nd2 exd5 Nf3 d4 Qb2 d3 Rc3 Rb8 Qa2 Rb4 Qd2 Rxa4+ Kb1 Qb5+',
  'Pentala Harikrishna', 'Fabiano Caruana', ['San Luis', 'Saint Louis'], 2019, '0-1', ['Contra el Londres, en partida relámpago. Caruana golpea con {c5} y ataca al rey.', 'Against the London, in a blitz game. Caruana strikes with {c5} and goes for the king.'], [
    [6, 'El golpe {c5}, incluso antes de {e6}.', 'The {c5} strike, even before {e6}.', 'c5d4'],
    [16, 'Alfil a {d6}, contra el alfil del Londres.', 'Bishop to {d6}, against the London bishop.', 'd6f4'],
    [30, 'Los dos reyes al mismo lado. El caballo echa a la dama y busca {c4}.', 'Both kings on the same side. The knight kicks the queen and heads for {c4}.', 'a5b3'],
    [40, 'Ahí está: en {c4}.', 'There it is: on {c4}.', 'c4d2'],
    [44, 'El alfil entra junto al rey.', 'The bishop lands next to the king.', 'a3b2'],
    [67, 'El caballo tapa {d5}… pero no lo bastante. ¿Qué haces?', 'The knight comes back, but {d5} hangs. What do you do?', trap],
    [68, 'Peón de más.', 'A pawn up.', 'd5d4'],
    [70, 'Y los peones avanzan juntos.', 'And the pawns advance together.', 'd4c3'],
    [77, 'La dama se aparta y suelta {a4}.', 'The queen steps away and lets go of {a4}.', trap],
    [78, 'La torre entra con jaque.', 'The rook breaks in with check.', 'a4a1'],
    [80, 'Dama y torre junto al rey: no hay defensa. Harikrishna se rindió.', 'Queen and rook next to the king: no defence. Harikrishna resigned.', 'b5b1'],
  ])

save(
  {
    id: 'qgd', eco: 'D30', color: 'black', start: 'Q', reachFrom: 1, starts: ['Z c4 e6'],
    name: ['Gambito de Dama Rehusado', 'Queen’s Gambit Declined'],
    lead: ['Contra {d4}: {d5}, {e6}, {Nf6}, {Be7} y enroque. Un muro en el centro, y luego golpeas.', 'Against {d4}: {d5}, {e6}, {Nf6}, {Be7} and castling. A wall in the centre, and then you strike.'],
    honest: ['Es de lo más sólido que hay. A cambio, tu alfil de {c8} tarda en salir y las partidas son lentas.', 'It is as solid as it gets. In return, your {c8} bishop takes a while to get out, and games are slow.'],
  },
  [['bg5', 'Clava con {Bg5}', 'Pins with {Bg5}'], ['cambio', 'El Cambio: {cxd5}', 'The Exchange: {cxd5}'], ['bf4', 'Caballo a {f3} o alfil a {f4}', 'Knight to {f3} or bishop to {f4}'], ['otras4', 'Otras cuartas jugadas', 'Other fourth moves'], ['nf3', 'Primero {Nf3}: la Catalana y más', '{Nf3} first: the Catalan and more'], ['terceras', 'Otras terceras jugadas', 'Other third moves'], ['londres', 'El Londres: {Bf4}', 'The London: {Bf4}'], ['sinc4', 'No juega {c4}', 'Never plays {c4}']],
)
