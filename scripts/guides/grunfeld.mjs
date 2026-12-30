// Grünfeld (1.d4 Cf6 2.c4 g6 3.Cc3 d5), con negras. node scripts/guides/grunfeld.mjs
import { maker } from './maker.mjs'
import { NO_C4, NO_C4_GROUPS, notC4 } from './sin-c4-g6.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['EC', 'E Bc4 c5'],
  ['EN', 'E Nf3 c5'],
  ['E', 'X e4 Nxc3 bxc3 Bg7'],
  ['X', 'G cxd5 Nxd5'],
  ['GE', 'GN e3 O-O'],
  ['GN', 'G Nf3 Bg7'],
  ['GG', 'G Bg5 Ne4'],
  ['GF', 'G Bf4 Bg7'],
  ['G', 'C Nc3 d5'],
  ['CN', 'C Nf3 Bg7'],
  ['C', 'd4 Nf6 c4 g6'],
  ...NO_C4,
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── El Cambio: 4.cxd5 y 5.e4 ──
S('principal', 1, 'cambio', 'La Grünfeld, de principio a fin', 'The Grünfeld, from start to finish', '', [
  ['d4', 'Ocupa el centro.', 'They take the centre.'],
  ['Nf6', 'Vigilas {e4}.', 'You watch {e4}.', 'f6e4'],
  ['c4', 'Más centro.', 'More centre.', 'c4d5'],
  ['g6', 'Tu alfil irá a {g7}.', 'Your bishop goes to {g7}.', 'f8g7'],
  ['Nc3', 'Prepara {e4}.', 'They prepare {e4}.', 'c3e4'],
  ['d5', '¡La Grünfeld! Le ofreces un gran centro… para atacarlo.', 'The Grünfeld! You offer a big centre… so you can attack it.', 'd5e4'],
  ['cxd5', 'Acepta el reto.', 'They accept the challenge.'],
  ['Nxd5', 'Retomas con el caballo.', 'The knight takes back.', 'd5c3'],
  ['e4', 'Ocupa el centro y echa a tu caballo.', 'They take the centre and kick your knight.', 'e4d5'],
  ['Nxc3', 'Cambias antes de irte.', 'You trade before leaving.'],
  ['bxc3', 'Retoma. Mira esos tres peones: son tu blanco.', 'They take back. Look at those three pawns: they are your target.', 'c3d4'],
  ['Bg7', 'El alfil apunta a {d4} y, detrás, a {c3} y {a1}.', 'The bishop aims at {d4} and, behind it, {c3} and {a1}.', 'g7d4'],
  ['Nf3', 'Defiende {d4}.', 'They defend {d4}.', 'f3d4'],
  ['c5', 'El golpe que le da sentido a todo: peón y alfil contra {d4}.', 'The strike that makes sense of it all: pawn and bishop against {d4}.', 'c5d4'],
  ['Be3', 'Otro defensor. Es lo que más verás.', 'One more defender. This is what you will see most.', 'e3d4'],
  ['Qa5', 'Clavas el peón de {c3}: su rey está detrás.', 'You pin the {c3} pawn: the king is behind it.', 'a5c3'],
  'Qd2',
  ['Nc6', 'Otro atacante contra {d4}.', 'One more attacker against {d4}.', 'c6d4'],
  'Rc1',
  ['cxd4', 'Ahora sí cambias.', 'Now you trade.'],
  'cxd4',
  ['Qxd2+', 'Y cambias damas: sin ellas, su centro es más un blanco que una fuerza.', 'And trade queens: without them, the centre is more a target than a strength.'],
  'Kxd2',
  ['O-O', 'Tu torre irá a {d8}, contra {d4} y su rey.', 'Your rook goes to {d8}, against {d4} and the king.', 'f8d8'],
])
S('en-be3-bd2', 2, 'cambio', '{Nf3}, {Be3} y defiende con {Bd2}', '{Nf3}, {Be3} and defends with {Bd2}', 'EN Be3 Qa5', [
  ['Bd2', 'El alfil da marcha atrás.', 'The bishop backs up.', 'd2c3'],
  ['O-O', 'Has ganado un turno. Enrocas.', 'You have gained a move. You castle.'],
])
S('en-rb1', 2, 'cambio', '{Nf3} y {Rb1}: come en {a2}', '{Nf3} and {Rb1}: take on {a2}', 'EN', [
  ['Rb1', 'Quita la torre de tu diagonal y mira a {b7}.', 'The rook leaves your diagonal and eyes {b7}.', 'b1b7'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Be2',
  ['cxd4', 'Cambias.', 'You trade.'],
  'cxd4',
  ['Qa5+', 'Jaque, y {a2} se queda solo.', 'Check, and {a2} is left alone.', 'a5a2'],
  ['Bd2', 'Ofrece el peón a cambio de sacar piezas rápido.', 'They offer the pawn for quick development.', 'd2a5'],
  ['Qxa2', 'Lo aceptas. Ahora desarrolla deprisa.', 'You accept. Now develop quickly.', 'a2b1'],
  'O-O',
  ['Bg4', 'Contra el caballo que cuida {d4}.', 'Against the knight that guards {d4}.', 'g4f3'],
])
S('en-rb1-qd2', 3, 'cambio', '{Nf3}, {Rb1} y tapa con la dama', '{Nf3}, {Rb1} and blocks with the queen', 'EN Rb1 O-O Be2 cxd4 cxd4 Qa5+', [
  ['Qd2', 'Prefiere el final.', 'They prefer the endgame.', 'd2a5'],
  ['Qxd2+', 'Cambias.', 'You trade.'],
  'Bxd2',
  ['e6', 'Frenas {d5}. Luego {b6} y alfil a {b7}.', 'You hold back {d5}. Then {b6} and bishop to {b7}.', 'e6d5'],
])
S('en-be2', 1, 'cambio', '{Nf3} y {Be2}', '{Nf3} and {Be2}', 'EN', [
  ['Be2', 'Tranquilo: va a enrocar.', 'Quiet: about to castle.'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'O-O',
  ['cxd4', 'Cambias.', 'You trade.'],
  'cxd4',
  ['Nc6', 'Contra {d4}.', 'Against {d4}.', 'c6d4'],
  'Be3',
  ['Bg4', 'Y contra el caballo que lo cuida. Todo apunta a {d4}.', 'And against the knight that guards it. Everything aims at {d4}.', 'g4f3'],
])
S('en-bc4', 1, 'cambio', '{Nf3} y {Bc4}', '{Nf3} and {Bc4}', 'EN', [
  ['Bc4', 'Mira a {f7}.', 'It eyes {f7}.', 'c4f7'],
  ['O-O', 'Enrocas: {f7} está cubierto.', 'You castle: {f7} is covered.'],
  'O-O',
  ['Nc6', 'Contra {d4}. {Bg4} viene después.', 'Against {d4}. {Bg4} comes next.', 'c6d4'],
])
S('en-bb5', 2, 'cambio', '{Nf3} y jaque en {b5}', '{Nf3} and a check on {b5}', 'EN', [
  ['Bb5+', 'Jaque para estorbarte.', 'A check to get in your way.', 'b5e8'],
  ['Bd7', 'Tapas sacando pieza.', 'You block while developing.', 'd7b5'],
])
S('en-e5', 2, 'cambio', '{Nf3} y {e5}', '{Nf3} and {e5}', 'EN', [
  ['e5', 'Cierra tu diagonal, pero deja {d5} y {f5} para tus piezas.', 'It shuts your diagonal, but leaves {d5} and {f5} to your pieces.', 'e5d6'],
  ['O-O', 'Enrocas. Luego {Nc6} y {Bg4}.', 'You castle. Then {Nc6} and {Bg4}.', 'b8c6'],
])
S('en-h3', 2, 'cambio', '{Nf3} y {h3}', '{Nf3} and {h3}', 'EN', [
  ['h3', 'Evita {Bg4}, y pierde un turno.', 'They stop {Bg4}, and lose a move.', 'h3g4'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('en-bd3', 2, 'cambio', '{Nf3} y {Bd3}', '{Nf3} and {Bd3}', 'EN', [
  ['Bd3', 'Sostiene {e4}, pero tapa a la dama: {d4} sufre.', 'It holds {e4}, but blocks the queen: {d4} suffers.', 'd3e4'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'O-O',
  ['Nc6', 'A por {d4}.', 'Go for {d4}.', 'c6d4'],
])
S('en-dxc5', 2, 'cambio', '{Nf3} y toma en {c5}', '{Nf3} and takes on {c5}', 'EN', [
  ['dxc5', 'Deshace su propio centro.', 'They break up their own centre.', 'c5b6'],
  ['O-O', 'Sin prisa: sus tres peones de ese lado están sueltos.', 'No rush: those loose pawns are not going anywhere.'],
])
S('en-d5', 1, 'cambio', '{Nf3} y avanza a {d5}', '{Nf3} and pushes {d5}', 'EN', [
  ['d5', 'Abre tu diagonal de par en par.', 'It throws your diagonal wide open.', 'd5e6'],
  ['Bxc3+', 'Peón y jaque. Cuida luego las casillas negras: sin tu alfil, tu rey las echa de menos.', 'A pawn with check. Mind the dark squares later: without that bishop, your king misses them.', 'c3a1'],
])
S('ec', 1, 'cambio', '{Bc4} y {Ne2}: la clásica', '{Bc4} and {Ne2}: the Classical', 'E', [
  ['Bc4', 'Mira a {f7}.', 'It eyes {f7}.', 'c4f7'],
  ['c5', 'El golpe de siempre.', 'The usual strike.', 'c5d4'],
  ['Ne2', 'Así, si juegas {Bg4}, contesta {f3}.', 'This way, {Bg4} is met by {f3}.', 'e2d4'],
  ['Nc6', 'Contra {d4}.', 'Against {d4}.', 'c6d4'],
  'Be3',
  ['O-O', 'Enrocas.', 'You castle.'],
  'O-O',
  ['Bg4', 'Le obligas a jugar {f3}.', 'You force {f3}.', 'g4e2'],
  'f3',
  ['Na5', 'Y ahora atacas su alfil.', 'And now you hit the bishop.', 'a5c4'],
  'Bd3',
  ['cxd4', 'Cambias.', 'You trade.'],
  'cxd4',
  ['Be6', 'Alfil y caballo miran a {c4}.', 'Bishop and knight eye {c4}.', 'e6c4'],
])
S('ec-d5', 2, 'cambio', '{Bc4}, {Ne2} y {d5}', '{Bc4}, {Ne2} and {d5}', 'EC Ne2 Nc6', [
  ['d5', 'Echa a tu caballo.', 'They kick your knight.', 'd5c6'],
  ['Ne5', 'Salta atacando el alfil.', 'It jumps and hits the bishop.', 'e5c4'],
])
S('ec-oo', 2, 'cambio', '{Bc4}, {Ne2} y enroca', '{Bc4}, {Ne2} and castles', 'EC Ne2 Nc6', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['O-O', 'Tú también. Luego {Bg4}.', 'So do you. Then {Bg4}.', 'c8g4'],
])
S('ec-be3', 1, 'cambio', '{Bc4} y {Be3}', '{Bc4} and {Be3}', 'EC', [
  ['Be3', 'Defiende {d4}.', 'They defend {d4}.', 'e3d4'],
  ['Nc6', 'Otro atacante.', 'One more attacker.', 'c6d4'],
  'Nf3',
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('ec-dxc5', 1, 'cambio', '{Bc4} y toma en {c5}: error', '{Bc4} and takes on {c5}: a mistake', 'EC', [
  ['dxc5', 'Abre la puerta de {c3}.', 'It opens the door to {c3}.', 'c5b6'],
  ['Bxc3+', 'Peón y jaque, con la torre detrás.', 'A pawn with check, and the rook behind.', 'c3a1'],
], bad)
S('ec-e5', 3, 'cambio', '{Bc4} y {e5}', '{Bc4} and {e5}', 'EC', [
  ['e5', 'Cierra tu diagonal.', 'It shuts your diagonal.', 'e5d6'],
  ['Nc6', 'A por {d4}, como siempre.', 'Go for {d4}, as always.', 'c6d4'],
])
S('ec-qf3', 2, 'cambio', '{Bc4} y {Qf3}: amenaza mate', '{Bc4} and {Qf3}: threatens mate', 'EC', [
  ['Qf3', 'Dama y alfil contra {f7}.', 'Queen and bishop against {f7}.', 'f3f7'],
  ['O-O', 'Enrocas y se acabó la amenaza.', 'You castle, and the threat is gone.'],
])
S('ec-d5-ya', 2, 'cambio', '{Bc4} y {d5} enseguida: error', '{Bc4} and {d5} at once: a mistake', 'EC', [
  ['d5', 'Abre tu diagonal.', 'It opens your diagonal.', 'd5e6'],
  ['Bxc3+', 'Jaque, y la torre de {a1} está detrás.', 'Check, with the {a1} rook behind.', 'c3a1'],
], bad)
S('e-be3', 1, 'cambio', '{Be3} antes que {Nf3}', '{Be3} before {Nf3}', 'E', [
  ['Be3', 'Se adelanta a defender {d4}.', 'They defend {d4} early.', 'e3d4'],
  ['c5', 'El golpe igual.', 'The strike all the same.', 'c5d4'],
  'Qd2',
  ['Qa5', 'Clavas {c3} contra su dama.', 'You pin {c3} against the queen.', 'a5c3'],
  'Rc1',
  ['cxd4', 'Cambias.', 'You trade.'],
  'cxd4',
  ['Qxd2+', 'Fuera damas.', 'Queens off.'],
  'Kxd2',
  ['O-O', 'Y tu torre, a {d8}.', 'And your rook heads for {d8}.', 'f8d8'],
])
S('e-be3-dxc5', 2, 'cambio', '{Be3} y toma en {c5}: error', '{Be3} and takes on {c5}: a mistake', 'E Be3 c5', [
  ['dxc5', 'Descuida {c3}.', 'They neglect {c3}.', 'c5b6'],
  ['Bxc3+', 'Peón y jaque, con la torre detrás.', 'A pawn with check, and the rook behind.', 'c3a1'],
], bad)
S('e-bd3', 1, 'cambio', '{Bd3} y {Ne2}', '{Bd3} and {Ne2}', 'E', [
  ['Bd3', 'Tapa a su dama: {d4} pierde un defensor.', 'It blocks the queen: {d4} loses a defender.', 'd3e4'],
  ['c5', 'Aprovechas.', 'You make use of it.', 'c5d4'],
  'Ne2',
  ['Nc6', 'Aprietas {d4}.', 'You press {d4}.', 'c6d4'],
])
S('e-bd3-be3', 3, 'cambio', '{Bd3} y {Be3}', '{Bd3} and {Be3}', 'E Bd3 c5', [
  ['Be3', 'Defiende {d4}.', 'They defend {d4}.', 'e3d4'],
  ['Nc6', 'Otro atacante.', 'One more attacker.', 'c6d4'],
])
S('e-f4', 2, 'cambio', '{f4}: aún más centro', '{f4}: even more centre', 'E', [
  ['f4', 'Cuatro peones y ninguna pieza fuera.', 'Four pawns and no pieces out.', 'f4e5'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
  'Nf3',
  ['cxd4', 'Cambias.', 'You trade.'],
  'cxd4',
  ['Bg4', 'Contra el caballo que sostiene {d4}.', 'Against the knight that holds {d4}.', 'g4f3'],
])
S('e-e5', 2, 'cambio', '{e5} enseguida', '{e5} at once', 'E', [
  ['e5', 'Cierra tu alfil, pero regala {d5} y {f5}.', 'It shuts in your bishop, but gives you {d5} and {f5}.', 'e5d6'],
  ['c5', 'Atacas {d4}, que sostiene a {e5}.', 'You hit {d4}, which holds up {e5}.', 'c5d4'],
])
S('e-bb5', 2, 'cambio', 'Jaque en {b5} enseguida', 'An early check on {b5}', 'E', [
  ['Bb5+', 'Jaque.', 'Check.', 'b5e8'],
  ['c6', 'Tapas, y su alfil pierde un turno.', 'You block, and the bishop loses a move.', 'c6b5'],
  'Bc4',
  ['O-O', 'Enrocas. Luego prepararás {c5} o {b5}.', 'You castle. {b5} or {c5} comes later.', 'b7b5'],
])
S('e-ba3', 3, 'cambio', '{Ba3}: frena {c5}', '{Ba3}: holds back {c5}', 'E', [
  ['Ba3', 'No quiere tu golpe.', 'They do not want your strike.', 'a3c5'],
  ['Nd7', 'Lo preparas con otra pieza.', 'You prepare it with another piece.', 'd7c5'],
])
S('e-be2', 3, 'cambio', '{Be2} enseguida', '{Be2} at once', 'E', [
  ['Be2', 'Modesto.', 'Modest.'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('e-h3', 3, 'cambio', '{h3} enseguida', '{h3} at once', 'E', [
  ['h3', 'Un turno para ti.', 'A free move for you.', 'h3g4'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])

// ── 4.cxd5 sin 5.e4 ──
S('x-nxd5', 1, 'sine4', 'Cambia caballos en {d5}', 'Trades knights on {d5}', 'X', [
  ['Nxd5', 'Te regala el centro.', 'They give you the centre.'],
  ['Qxd5', 'Tu dama en el centro, y ya no hay {Nc3} que la eche.', 'Your queen in the centre, with no {Nc3} to kick it.', 'd5d4'],
  'e3',
  ['Bg7', 'Y tu alfil. Luego {c5}.', 'And your bishop. {c5} comes next.', 'c7c5'],
])
S('x-nxd5-nf3', 2, 'sine4', 'Cambia caballos y {Nf3}', 'Trades knights and {Nf3}', 'X Nxd5 Qxd5', [
  ['Nf3', 'Defiende {d4}.', 'They defend {d4}.', 'f3d4'],
  ['Bg7', 'Presionas {d4}.', 'You press {d4}.', 'g7d4'],
])
S('x-nxd5-be3', 3, 'sine4', 'Cambia caballos y {Be3}', 'Trades knights and {Be3}', 'X Nxd5 Qxd5', [
  ['Be3', 'Defiende {d4}.', 'They defend {d4}.', 'e3d4'],
  ['Bg7', 'Presionas {d4}.', 'You press {d4}.', 'g7d4'],
])
S('x-nxd5-f3', 3, 'sine4', 'Cambia caballos y {f3}', 'Trades knights and {f3}', 'X Nxd5 Qxd5', [
  ['f3', 'Quiere {e4}.', 'They want {e4}.', 'f3e4'],
  ['Bg7', 'Presionas {d4}.', 'You press {d4}.', 'g7d4'],
])
S('x-nf3', 1, 'sine4', 'Cambia en {d5} y {Nf3}', 'Trades on {d5} and {Nf3}', 'X', [
  ['Nf3', 'Primero saca pieza.', 'They develop first.', 'f3e5'],
  ['Bg7', 'Tus pasos.', 'Your steps.', 'g7d4'],
  'e4',
  ['Nxc3', 'Cambias.', 'You trade.'],
  'bxc3',
  ['c5', 'Y ya estás en la línea principal.', 'And you are in the main line.', 'c5d4'],
])
S('x-nf3-e3', 1, 'sine4', 'Cambia en {d5}, {Nf3} y {e3}', 'Trades on {d5}, {Nf3} and {e3}', 'X Nf3 Bg7', [
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['O-O', 'Enrocas. Luego {c5}.', 'You castle. Then {c5}.', 'c7c5'],
])
S('x-nf3-nxd5', 2, 'sine4', 'Cambia en {d5}, {Nf3} y cambia caballos', 'Trades on {d5}, {Nf3} and trades knights', 'X Nf3 Bg7', [
  ['Nxd5', 'Cambia.', 'They trade.'],
  ['Qxd5', 'La dama manda en el centro.', 'The queen rules the centre.', 'd5d4'],
])
S('x-nf3-bd2', 2, 'sine4', 'Cambia en {d5}, {Nf3} y {Bd2}', 'Trades on {d5}, {Nf3} and {Bd2}', 'X Nf3 Bg7', [
  ['Bd2', 'Quiere retomar en {c3} con el alfil.', 'They want to take back on {c3} with the bishop.', 'd2c3'],
  ['O-O', 'Enrocas. Si {e4}, el caballo se va a {b6}.', 'You castle. On {e4}, the knight goes to {b6}.', 'd5b6'],
])
S('x-nf3-qb3', 3, 'sine4', 'Cambia en {d5}, {Nf3} y {Qb3}', 'Trades on {d5}, {Nf3} and {Qb3}', 'X Nf3 Bg7', [
  ['Qb3', 'Ataca tu caballo.', 'They hit your knight.', 'b3d5'],
  ['Nxc3', 'Cambias, y luego {c5}.', 'You trade, and then {c5}.', 'c7c5'],
])
S('x-nf3-bg5', 3, 'sine4', 'Cambia en {d5}, {Nf3} y {Bg5}', 'Trades on {d5}, {Nf3} and {Bg5}', 'X Nf3 Bg7', [
  ['Bg5', 'Mira a {e7}.', 'It eyes {e7}.', 'g5e7'],
  ['c5', 'Golpeas {d4} sin esperar.', 'You hit {d4} without waiting.', 'c5d4'],
])
S('x-bd2', 2, 'sine4', 'Cambia en {d5} y {Bd2}', 'Trades on {d5} and {Bd2}', 'X', [
  ['Bd2', 'Si cambias en {c3}, retomará con el alfil, así que no cambies.', 'If you trade on {c3}, the bishop takes back, so do not.', 'd2c3'],
  ['Bg7', 'Tus pasos.', 'Your steps.', 'g7d4'],
  'e4',
  ['Nb6', 'Te retiras: desde aquí el caballo vigila {c4} y {d5}.', 'You step back: from here the knight watches {c4} and {d5}.', 'b6c4'],
])
S('x-e3', 2, 'sine4', 'Cambia en {d5} y {e3}', 'Trades on {d5} and {e3}', 'X', [
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['Bg7', 'Tus pasos: enroque y {c5}.', 'Your steps: castling and {c5}.', 'c7c5'],
])
S('x-qb3', 3, 'sine4', 'Cambia en {d5} y {Qb3}', 'Trades on {d5} and {Qb3}', 'X', [
  ['Qb3', 'Ataca tu caballo.', 'They hit your knight.', 'b3d5'],
  ['Nxc3', 'Cambias.', 'You trade.'],
  'bxc3',
  ['Bg7', 'Y {c5} viene.', 'And {c5} is coming.', 'c7c5'],
])
S('x-g3', 3, 'sine4', 'Cambia en {d5} y {g3}', 'Trades on {d5} and {g3}', 'X', [
  ['g3', 'Alfil a {g2}, contra {d5}.', 'Bishop to {g2}, against {d5}.', 'f1g2'],
  ['Bg7', 'Tus pasos.', 'Your steps.', 'g7d4'],
  'Bg2',
  ['Nxc3', 'Cambias: lo atacaban dos piezas.', 'You trade: two pieces were attacking it.'],
  'bxc3',
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])

// ── 4.Cf3 y 5.Db3: la rusa ──
S('rusa', 1, 'rusa', 'La Rusa: {Qb3}', 'The Russian: {Qb3}', 'G', [
  ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
  ['Qb3', 'Dama, caballo y peón contra {d5}.', 'Queen, knight and pawn against {d5}.', 'b3b7'],
  ['dxc4', 'Tomas: la dama tendrá que mover otra vez.', 'You take: the queen has to move again.'],
  'Qxc4',
  ['O-O', 'Enrocas.', 'You castle.'],
  ['e4', 'Un gran centro, y la dama por delante.', 'A big centre, with the queen out in front.', 'e4e5'],
  ['Na6', 'Preparas {c5} sin tapar a tu alfil de {c8}.', 'You prepare {c5} without blocking your {c8} bishop.', 'c7c5'],
  'Be2',
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
  'd5',
  ['e6', 'El segundo golpe.', 'The second strike.', 'e6d5'],
  'O-O',
  ['exd5', 'Abres.', 'You open up.'],
  'exd5',
  ['Bf5', 'Tus piezas salen todas con facilidad. Su peón de {d5} está solo.', 'All your pieces come out easily. The {d5} pawn is alone.', 'f5b1'],
])
S('rusa-e3', 3, 'rusa', 'La Rusa con {e3}', 'The Russian with {e3}', 'GN Qb3 dxc4 Qxc4 O-O', [
  ['e3', 'Más modesto.', 'More modest.', 'e3d4'],
  ['Nbd7', 'Luego {Nb6} echará a la dama.', '{Nb6} will kick the queen.', 'd7b6'],
])
S('g-qb3', 2, 'rusa', '{Qb3} antes que {Nf3}', '{Qb3} before {Nf3}', 'G', [
  ['Qb3', 'La Rusa con prisa.', 'The Russian in a hurry.', 'b3b7'],
  ['dxc4', 'La misma respuesta.', 'The same answer.'],
  'Qxc4',
  ['Bg7', 'Tus pasos.', 'Your steps.'],
  'e4',
  ['O-O', 'Enrocas. Luego {Na6} y {c5}.', 'You castle. Then {Na6} and {c5}.', 'b8a6'],
])

// ── Ag5 ──
S('gn-bg5', 1, 'gbg5', '{Nf3} y {Bg5}: salta a {e4}', '{Nf3} and {Bg5}: jump to {e4}', 'GN', [
  ['Bg5', 'Va a por el defensor de {d5}.', 'They go for the defender of {d5}.', 'g5f6'],
  ['Ne4', 'Lo quitas de ahí atacando el alfil.', 'You move it away and hit the bishop.', 'e4g5'],
  ['cxd5', 'Toma el peón.', 'They take the pawn.'],
  ['Nxg5', 'Tú, el alfil.', 'You take the bishop.', 'g5f3'],
  'Nxg5',
  ['e6', 'Atacas {d5} y destapas a tu dama contra {g5}.', 'You hit {d5} and uncover your queen against {g5}.', 'd8g5'],
  'Nf3',
  ['exd5', 'Recuperas el peón y te quedas con los dos alfiles.', 'You win the pawn back and keep both bishops.'],
])
S('gn-bg5-nxe4', 1, 'gbg5', '{Nf3}, {Bg5} y cambia en {e4}: error', '{Nf3}, {Bg5} and trades on {e4}: a mistake', 'GN Bg5 Ne4', [
  ['Nxe4', 'Cambia, pero tu peón caerá sobre su otro caballo.', 'They trade, but your pawn will land on the other knight.'],
  ['dxe4', 'Echas al caballo que cuidaba {d4}.', 'You kick the knight that guarded {d4}.', 'e4f3'],
  'Nd2',
  ['Qxd4', 'Peón de más, y también apuntas a {b2}.', 'A pawn up, and you also aim at {b2}.', 'd4b2'],
], bad)
S('gn-bg5-bh4', 2, 'gbg5', '{Nf3}, {Bg5} y guarda el alfil', '{Nf3}, {Bg5} and saves the bishop', 'GN Bg5 Ne4', [
  ['Bh4', 'Lo aparta.', 'It steps aside.', 'h4e7'],
  ['Nxc3', 'Cambias.', 'You trade.'],
  'bxc3',
  ['dxc4', 'Y comes en {c4}: tendrá que trabajar para recuperarlo.', 'And take on {c4}: they must work to win it back.', 'c4d3'],
])
S('gn-bg5-e3', 3, 'gbg5', '{Nf3}, {Bg5} y {e3}', '{Nf3}, {Bg5} and {e3}', 'GN Bg5 Ne4', [
  ['e3', 'Deja que tomes.', 'They let you take.', 'e3d4'],
  ['Nxg5', 'Te quedas con el alfil.', 'You take the bishop.', 'g5f3'],
])
S('gg-nxe4', 1, 'gbg5', '{Bg5} pronto y cambia en {e4}', 'An early {Bg5}, then a trade on {e4}', 'G', [
  ['Bg5', 'Muy de aficionado: ataca al defensor de {d5}.', 'A club favourite: it hits the defender of {d5}.', 'g5f6'],
  ['Ne4', 'La misma respuesta: saltas y atacas el alfil.', 'The same answer: you jump and hit the bishop.', 'e4g5'],
  ['Nxe4', 'Cambia.', 'They trade.'],
  ['dxe4', 'Tu peón estorba a todo su lado de rey.', 'Your pawn cramps their whole kingside.', 'e4d3'],
  'e3',
  ['Bg7', 'Tus pasos: luego {c5}.', 'Your steps: then {c5}.', 'c7c5'],
])
S('gg-nxe4-f3', 2, 'gbg5', '{Bg5} pronto, cambia y {f3}', 'An early {Bg5}, a trade and {f3}', 'GG Nxe4 dxe4', [
  ['f3', 'Quiere quitarte ese peón.', 'They want to remove that pawn.', 'f3e4'],
  ['Bg7', 'Contra {d4}.', 'Against {d4}.', 'g7d4'],
])
S('gg-nxe4-d5', 3, 'gbg5', '{Bg5} pronto, cambia y {d5}', 'An early {Bg5}, a trade and {d5}', 'GG Nxe4 dxe4', [
  ['d5', 'Te abre la diagonal.', 'It opens your diagonal.', 'd5e6'],
  ['Bg7', 'Contra {b2}.', 'Against {b2}.', 'g7b2'],
])
S('gg-bh4', 2, 'gbg5', '{Bg5} pronto y lo guarda en {h4}', 'An early {Bg5}, tucked away on {h4}', 'GG', [
  ['Bh4', 'Lo aparta.', 'It steps aside.', 'h4e7'],
  ['Nxc3', 'Cambias.', 'You trade.'],
  'bxc3',
  ['dxc4', 'Tomas.', 'You take.', 'c4d3'],
  'e3',
  ['Be6', 'Y defiendes el peón de más por ahora.', 'And you hold the extra pawn for now.', 'e6c4'],
])
S('gg-cxd5', 1, 'gbg5', '{Bg5} pronto y toma en {d5}', 'An early {Bg5}, then takes on {d5}', 'GG', [
  ['cxd5', 'Toma el peón.', 'They take the pawn.'],
  ['Nxc3', 'Cambias caballos: así {d5} se queda sin apoyo.', 'You trade knights: now {d5} has no support.', 'c3d5'],
  'bxc3',
  ['Qxd5', 'Y lo recuperas, con la dama en el centro.', 'And you win it back, with the queen in the centre.', 'd5a2'],
])
S('gg-bf4', 3, 'gbg5', '{Bg5} pronto y se va a {f4}', 'An early {Bg5}, then {f4}', 'GG', [
  ['Bf4', 'Ha gastado dos turnos.', 'They have used two moves.', 'f4c7'],
  ['Nxc3', 'Cambias.', 'You trade.'],
  'bxc3',
  ['Bg7', 'Y {c5} viene.', 'And {c5} is coming.', 'c7c5'],
])
S('gg-nf3', 2, 'gbg5', '{Bg5} pronto y {Nf3}', 'An early {Bg5}, then {Nf3}', 'GG', [
  ['Nf3', 'Deja el alfil ahí.', 'They leave the bishop there.', 'f3g5'],
  ['Bg7', 'Tus pasos: ya conoces esta posición.', 'Your steps: you know this position.', 'g7d4'],
])
S('gg-bd2', 3, 'gbg5', '{Bg5} pronto y vuelve a {d2}', 'An early {Bg5}, then back to {d2}', 'GG', [
  ['Bd2', 'Dos turnos para llegar a {d2}.', 'Two moves to reach {d2}.', 'd2c3'],
  ['Bg7', 'Tus pasos.', 'Your steps.', 'g7d4'],
])

// ── e3 ──
S('ge-be2', 1, 'ge3', '{Nf3}, {e3} y {Be2}, tras {d5}', '{Nf3}, {e3} and {Be2}, after {d5}', 'GN', [
  ['e3', 'Tranquilo: encierra a su alfil de {c1}.', 'Quiet: it shuts in the {c1} bishop.', 'e3d4'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Be2',
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
  'O-O',
  ['cxd4', 'Cambias.', 'You trade.'],
  'exd4',
  ['Nc6', 'Contra {d4}: cuando cambies en {c4}, se quedará solo.', 'Against {d4}: once you take on {c4}, it will be alone.', 'c6d4'],
])
S('ge-be2-cxd5', 2, 'ge3', '{e3}, {Be2} y cambia en {d5}', '{e3}, {Be2} and trades on {d5}', 'GE Be2 c5', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Con el caballo.', 'With the knight.', 'd5c3'],
])
S('ge-be2-dxc5', 2, 'ge3', '{e3}, {Be2} y toma en {c5}', '{e3}, {Be2} and takes on {c5}', 'GE Be2 c5', [
  ['dxc5', 'Toma.', 'They take.', 'c5b6'],
  ['dxc4', 'Tú también: recuperarás {c5} con {Qa5}.', 'So do you: {Qa5} will win {c5} back.', 'd8a5'],
])
S('ge-cxd5', 1, 'ge3', '{e3} y cambia en {d5}', '{e3} and trades on {d5}', 'GE', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Con el caballo.', 'With the knight.', 'd5c3'],
  'Bc4',
  ['Nxc3', 'Tu caballo estaba atacado: cambias.', 'Your knight was under attack: you trade.'],
  'bxc3',
  ['c5', 'Y golpeas.', 'And you strike.', 'c5d4'],
])
S('ge-cxd5-nxd5', 2, 'ge3', '{e3} y cambia todo en {d5}', '{e3} and trades everything on {d5}', 'GE cxd5 Nxd5', [
  ['Nxd5', 'Cambia caballos.', 'They trade knights.'],
  ['Qxd5', 'Tu dama, en el centro.', 'Your queen, in the centre.', 'd5a2'],
])
S('ge-cxd5-be2', 3, 'ge3', '{e3}, cambia y {Be2}', '{e3}, a trade and {Be2}', 'GE cxd5 Nxd5', [
  ['Be2', 'Tranquilo.', 'Quiet.'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('ge-cxd5-bd3', 3, 'ge3', '{e3}, cambia y {Bd3}', '{e3}, a trade and {Bd3}', 'GE cxd5 Nxd5', [
  ['Bd3', 'Mira a {g6}.', 'It eyes {g6}.', 'd3g6'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('ge-bd3', 1, 'ge3', '{Nf3}, {e3} y {Bd3}, con {c4}', '{Nf3}, {e3} and {Bd3}, with {c4}', 'GE', [
  ['Bd3', 'Mira a {g6}.', 'It eyes {g6}.', 'd3g6'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
  'O-O',
  ['cxd4', 'Cambias.', 'You trade.'],
  'exd4',
  ['dxc4', 'Y le dejas un peón solo en {d4}.', 'And you leave a lonely pawn on {d4}.'],
])
S('ge-bd3-cxd5', 3, 'ge3', '{e3}, {Bd3} y cambia en {d5}', '{e3}, {Bd3} and trades on {d5}', 'GE Bd3 c5', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Con el caballo.', 'With the knight.', 'd5c3'],
])
S('ge-bd3-dxc5', 3, 'ge3', '{e3}, {Bd3} y toma en {c5}', '{e3}, {Bd3} and takes on {c5}', 'GE Bd3 c5', [
  ['dxc5', 'Toma.', 'They take.', 'c5b6'],
  ['dxc4', 'Tú también.', 'So do you.', 'c4d3'],
])
S('ge-bd2', 2, 'ge3', '{e3} y {Bd2}', '{e3} and {Bd2}', 'GE', [
  ['Bd2', 'Pasivo.', 'Passive.'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('ge-h3', 3, 'ge3', '{Nf3}, {e3} y {h3}', '{Nf3}, {e3} and {h3}', 'GE', [
  ['h3', 'Un turno para ti.', 'A free move for you.', 'h3g4'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('ge-b3', 2, 'ge3', '{e3} y {b3}', '{e3} and {b3}', 'GE', [
  ['b3', 'Debilita {c3}.', 'It weakens {c3}.', 'b3c4'],
  ['c5', 'El golpe: si se abre el centro, {c3} sufre.', 'The strike: if the centre opens, {c3} suffers.', 'c5d4'],
])
S('ge-a3', 3, 'ge3', '{e3} y {a3}', '{e3} and {a3}', 'GE', [
  ['a3', 'Un turno para ti.', 'A free move for you.', 'a3b4'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('ge-qb3', 3, 'ge3', '{e3} y {Qb3}', '{e3} and {Qb3}', 'GE', [
  ['Qb3', 'Presiona {d5}.', 'They press {d5}.', 'b3b7'],
  ['dxc4', 'A {Qb3}, siempre {dxc4}.', '{Qb3} is always met by {dxc4}.'],
])
S('ge-c5', 3, 'ge3', '{e3} y avanza a {c5}', '{e3} and pushes {c5}', 'GE', [
  ['c5', 'Suelta {d5}.', 'They let go of {d5}.', 'c5b6'],
  ['c6', 'Tranquilo: ahora prepararás {e5}.', 'Stay calm: now you prepare {e5}.', 'e7e5'],
])
S('g-e3', 1, 'ge3', '{e3} en la cuarta', '{e3} on move four', 'G', [
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
  'Bd3',
  ['O-O', 'Enrocas.', 'You castle.'],
  'Nf3',
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('g-e3-nge2', 2, 'ge3', '{e3}, {Bd3} y {Nge2}', '{e3}, {Bd3} and {Nge2}', 'G e3 Bg7 Bd3 O-O', [
  ['Nge2', 'Deja libre el peón f.', 'It keeps the f-pawn free.', 'e2f4'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('g-e3-cxd5', 2, 'ge3', '{e3} y cambia pronto en {d5}', '{e3} and an early trade on {d5}', 'G e3 Bg7', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Con el caballo.', 'With the knight.', 'd5c3'],
  'Nf3',
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('g-e3-be2', 3, 'ge3', '{e3} y {Be2}', '{e3} and {Be2}', 'G e3 Bg7', [
  ['Be2', 'Modesto.', 'Modest.'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('g-e3-bd2', 3, 'ge3', '{e3} y {Bd2} pronto', '{e3} and an early {Bd2}', 'G e3 Bg7', [
  ['Bd2', 'Pasivo.', 'Passive.'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('g-e3-b3', 3, 'ge3', '{e3} y {b3} pronto', '{e3} and an early {b3}', 'G e3 Bg7', [
  ['b3', 'Debilita {c3}.', 'It weakens {c3}.', 'b3c4'],
  ['O-O', 'Enrocas. Luego {c5}.', 'You castle. Then {c5}.', 'c7c5'],
])

// ── Af4 ──
S('gf', 1, 'gbf4', '{Bf4} en la cuarta: recupera en {c5}', '{Bf4} on move four: win back {c5}', 'G', [
  ['Bf4', 'Un Londres con {c4}. Mira a {c7}.', 'A London with {c4}. It eyes {c7}.', 'f4c7'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
  'e3',
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
  ['dxc5', 'Se come el peón.', 'They grab the pawn.', 'c5b6'],
  ['Qa5', 'Clavas su caballo y miras a {c5}.', 'You pin the knight and eye {c5}.', 'a5c5'],
  'Rc1',
  ['dxc4', 'Abres el centro.', 'You open the centre.'],
  'Bxc4',
  ['O-O', 'Enrocas.', 'You castle.'],
  'Nf3',
  ['Qxc5', 'Recuperado, y atacas el alfil de {c4}.', 'Won back, and you hit the {c4} bishop.', 'c5c4'],
])
S('gf-nf3', 2, 'gbf4', '{Bf4}, {e3} y {Nf3}', '{Bf4}, {e3} and {Nf3}', 'GF e3 c5', [
  ['Nf3', 'Defiende {d4}.', 'They defend {d4}.', 'f3d4'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('gf-cxd5', 2, 'gbf4', '{Bf4}, {e3} y cambia en {d5}', '{Bf4}, {e3} and trades on {d5}', 'GF e3 c5', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Y atacas el alfil de {f4}.', 'And you hit the {f4} bishop.', 'd5f4'],
])
S('gf-cxd5-ya', 1, 'gbf4', '{Bf4} y cambia en {d5} enseguida', '{Bf4} and trades on {d5} at once', 'GF', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Atacas {f4} y {c3}.', 'You hit {f4} and {c3}.', 'd5f4'],
  'Nxd5',
  ['Qxd5', 'Y ahora {d4}. Si {Bxc7}, {Na6} y el alfil tiene que huir otra vez.', 'And now {d4}. On {Bxc7}, {Na6} makes the bishop run again.', 'd5d4'],
])
S('gf-cxd5-be5', 3, 'gbf4', '{Bf4}, cambia y {Be5}', '{Bf4}, a trade and {Be5}', 'GF cxd5 Nxd5', [
  ['Be5', 'Quiere cambiar tu alfil.', 'They want to trade your bishop.', 'e5g7'],
  ['Nxc3', 'Primero tomas el caballo.', 'First you take the knight.', 'c3d1'],
])
S('gf-nb5', 3, 'gbf4', '{Bf4} y salta a {b5}', '{Bf4} and a jump to {b5}', 'GF', [
  ['Nb5', 'Contra {c7}.', 'Against {c7}.', 'b5c7'],
  ['Na6', 'Lo cubres. Luego {c6} lo echa.', 'You cover it. Then {c6} kicks it.', 'a6c7'],
])
S('gn-bf4', 1, 'gbf4', '{Nf3} y {Bf4}, con {c4}', '{Nf3} and {Bf4}, with {c4}', 'GN', [
  ['Bf4', 'El alfil fuera, antes de {e3}.', 'The bishop comes out before {e3}.', 'f4c7'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'e3',
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
  'dxc5',
  ['Qa5', 'Lo de siempre: clavas y miras a {c5}.', 'As always: you pin and eye {c5}.', 'a5c5'],
  'Rc1',
  ['dxc4', 'Abres el centro.', 'You open the centre.'],
  'Bxc4',
  ['Qxc5', 'Y recuperas atacando {c4}.', 'And you win it back, hitting {c4}.', 'c5c4'],
])
S('gn-bf4-be2', 2, 'gbf4', '{Nf3}, {Bf4} y {Be2}', '{Nf3}, {Bf4} and {Be2}', 'GN Bf4 O-O e3 c5', [
  ['Be2', 'Desarrolla.', 'They develop.'],
  ['cxd4', 'Cambias.', 'You trade.'],
  'exd4',
  ['Nc6', 'A por {d4}.', 'Go for {d4}.', 'c6d4'],
])
S('gn-bf4-cxd5', 2, 'gbf4', '{Nf3}, {Bf4}, {e3} y cambia en {d5}', '{Nf3}, {Bf4}, {e3} and trades on {d5}', 'GN Bf4 O-O e3 c5', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Atacas {f4}.', 'You hit {f4}.', 'd5f4'],
])
S('gn-bf4-h3-e3', 3, 'gbf4', '{Nf3}, {Bf4}, {e3} y {h3}', '{Nf3}, {Bf4}, {e3} and {h3}', 'GN Bf4 O-O e3 c5', [
  ['h3', 'Lento.', 'Slow.', 'f4h2'],
  ['cxd4', 'Cambias, y tu caballo irá a {c6}.', 'You trade, and your knight goes to {c6}.', 'b8c6'],
])
S('gn-bf4-cxd5-ya', 2, 'gbf4', '{Nf3}, {Bf4} y cambia enseguida', '{Nf3}, {Bf4} and an immediate trade', 'GN Bf4 O-O', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Atacas {f4}.', 'You hit {f4}.', 'd5f4'],
])
S('gn-bf4-h3', 3, 'gbf4', '{Nf3}, {Bf4} y {h3}', '{Nf3}, {Bf4} and {h3}', 'GN Bf4 O-O', [
  ['h3', 'Lento.', 'Slow.', 'f4h2'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])

// ── Otras cuartas y quintas ──
S('gn-cxd5', 1, 'otras', '{Nf3} y luego cambia en {d5}', '{Nf3}, then trades on {d5}', 'GN', [
  ['cxd5', 'Otro orden.', 'Another order.'],
  ['Nxd5', 'Con el caballo. Si {e4}, ya sabes: {Nxc3} y {c5}.', 'With the knight. On {e4}, you know it: {Nxc3} and {c5}.', 'd5c3'],
])
S('gn-g3', 3, 'otras', '{Nf3} y {g3}', '{Nf3} and {g3}', 'GN', [
  ['g3', 'Alfil a {g2}, contra {d5}.', 'Bishop to {g2}, against {d5}.', 'f1g2'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Bg2',
  ['dxc4', 'Tomas: su alfil ya no puede recuperarlo.', 'You take: the bishop can no longer win it back.', 'c4d3'],
])
S('gn-h3', 3, 'otras', '{Nf3} y {h3}, con {c4}', '{Nf3} and {h3}, with {c4}', 'GN', [
  ['h3', 'Un turno para ti.', 'A free move for you.', 'h3g4'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('gn-a3', 3, 'otras', '{Nf3} y {a3}', '{Nf3} and {a3}', 'GN', [
  ['a3', 'Un turno para ti.', 'A free move for you.', 'a3b4'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('gn-c5', 3, 'otras', '{Nf3} y avanza a {c5}', '{Nf3} and pushes {c5}', 'GN', [
  ['c5', 'Suelta {d5}.', 'They let go of {d5}.', 'c5b6'],
  ['O-O', 'Enrocas. {b6} atacará la punta.', 'You castle. {b6} will hit the tip.', 'b7b6'],
])
S('gn-ne5', 3, 'otras', '{Nf3} y salta a {e5}', '{Nf3} and a jump to {e5}', 'GN', [
  ['Ne5', 'Muy pronto.', 'Very early.', 'e5f7'],
  ['O-O', 'Enrocas. Luego lo cambias o lo echas.', 'You castle. Later you trade it or kick it.'],
])
S('gn-e4', 2, 'otras', '{Nf3} y {e4}: error', '{Nf3} and {e4}: a mistake', 'GN', [
  ['e4', 'No tiene bastantes defensores.', 'They do not have enough defenders.', 'e4d5'],
  ['dxe4', 'Peón, y atacas el caballo.', 'A pawn, and you hit the knight.', 'e4f3'],
], bad)
S('g-e4', 1, 'otras', '{e4} en la cuarta: un gambito', '{e4} on move four: a gambit', 'G', [
  ['e4', 'Un gambito que no compensa.', 'A gambit that does not pay.', 'e4d5'],
  ['dxe4', 'Tómalo.', 'Take it.', 'e4d3'],
  'f3',
  ['exf3', 'Este también lo aceptas.', 'You take this one too.'],
  'Nxf3',
  ['Bg7', 'Tus pasos: con el peón de más, enroca y {c5}.', 'Your steps: a pawn up, castle and play {c5}.', 'c7c5'],
])
S('g-e4-bg5', 3, 'otras', '{e4} en la cuarta y {Bg5}', '{e4} on move four and {Bg5}', 'G e4 dxe4', [
  ['Bg5', 'Quiere recuperar {e4}.', 'They want {e4} back.', 'g5f6'],
  ['Bg7', 'Defiendes al caballo.', 'You defend the knight.', 'g7f6'],
])
S('g-qa4', 3, 'otras', 'Jaque con {Qa4+}', 'A check with {Qa4+}', 'G', [
  ['Qa4+', 'Un jaque sin más.', 'Just a check.', 'a4e8'],
  ['Bd7', 'Tapas y atacas a la dama.', 'You block and hit the queen.', 'd7a4'],
])
S('g-c5', 2, 'otras', 'Avanza a {c5} en la cuarta', 'Pushes {c5} on move four', 'G', [
  ['c5', 'Suelta la presión: ningún peón ataca ya {d5}.', 'They ease the pressure: no pawn attacks {d5} now.', 'c5b6'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
  'Nf3',
  ['O-O', 'Enrocas. Luego {b6}.', 'You castle. Then {b6}.', 'b7b6'],
])
S('g-c5-bf4', 2, 'otras', '{c5} y {Bf4}', '{c5} and {Bf4}', 'G c5 Bg7', [
  ['Bf4', 'Mira a {c7}, con {Nb5} en la cabeza.', 'It eyes {c7}, with {Nb5} in mind.', 'f4c7'],
  ['c6', 'Le quitas {b5}.', 'You take {b5} away.', 'c6b5'],
])
S('g-c5-bg5', 3, 'otras', '{c5} y {Bg5}', '{c5} and {Bg5}', 'G c5 Bg7', [
  ['Bg5', 'Contra tu caballo.', 'Against your knight.', 'g5f6'],
  ['Ne4', 'Saltas, como siempre contra {Bg5}.', 'You jump, as always against {Bg5}.', 'e4g5'],
])
S('g-c5-e3', 3, 'otras', '{c5} y {e3}', '{c5} and {e3}', 'G c5 Bg7', [
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['O-O', 'Enrocas. Luego {b6}.', 'You castle. Then {b6}.', 'b7b6'],
])
S('g-f3', 2, 'otras', '{f3} en la cuarta', '{f3} on move four', 'G', [
  ['f3', 'Quiere {e4}, y le quita la casa a su caballo.', 'They want {e4}, and take away the knight’s home.', 'f3e4'],
  ['c5', 'Golpeas ya: su rey tiene un agujero en {e3}.', 'Strike now: there is a hole on {e3} by their king.', 'c5d4'],
])
S('g-h3', 3, 'otras', '{h3} en la cuarta', '{h3} on move four', 'G', [
  ['h3', 'Un turno para ti.', 'A free move for you.', 'h3g4'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
])
S('g-a3', 3, 'otras', '{a3} en la cuarta', '{a3} on move four', 'G', [
  ['a3', 'Un turno para ti.', 'A free move for you.', 'a3b4'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
])
S('g-g3', 3, 'otras', '{g3} en la cuarta', '{g3} on move four', 'G', [
  ['g3', 'Alfil a {g2}, contra {d5}.', 'Bishop to {g2}, against {d5}.', 'f1g2'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
])

// ── Terceras jugadas sin Cc3 ──
S('cn-nc3', 1, 'terceras', 'Caballo a {f3} y luego {Nc3}', 'Knight to {f3}, then {Nc3}', 'C', [
  ['Nf3', 'Retrasa {Nc3}.', 'They delay {Nc3}.', 'f3e5'],
  ['Bg7', 'Tu alfil, a su sitio.', 'Your bishop goes home.'],
  'Nc3',
  ['d5', 'En cuanto sale el caballo, {d5}. Ya conoces la posición.', 'As soon as the knight comes out, {d5}. You know this position.', 'd5e4'],
])
S('cn-g3', 1, 'terceras', '{Nf3} y {g3}, sin {Nc3}', '{Nf3} and {g3}, without {Nc3}', 'CN', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['d5', 'También aquí {d5}.', '{d5} here too.', 'd5c4'],
  'cxd5',
  ['Nxd5', 'Con el caballo.', 'With the knight.'],
  'Bg2',
  ['O-O', 'Enrocas.', 'You castle.'],
  'O-O',
  ['Nb6', 'Te apartas del alfil, y {Nc6} apretará {d4}.', 'You step away from the bishop, and {Nc6} will press {d4}.', 'b8c6'],
])
S('cn-g3-bg2', 2, 'terceras', '{Nf3}, {g3} y deja {c4}', '{Nf3}, {g3} and leaves {c4}', 'CN g3 d5', [
  ['Bg2', 'No cambia.', 'They do not trade.'],
  ['dxc4', 'Tomas: su alfil ya no puede recuperarlo.', 'You take: the bishop can no longer win it back.', 'c4d3'],
])
S('cn-e3', 1, 'terceras', '{Nf3} y {e3}, con {c4}', '{Nf3} and {e3}, with {c4}', 'CN', [
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Nc3',
  ['d5', 'Sale el caballo: {d5}.', 'The knight is out: {d5}.', 'd5e4'],
])
S('cn-e3-bd3', 2, 'terceras', '{Nf3}, {e3} y {Bd3}, sin {Nc3}', '{Nf3}, {e3} and {Bd3}, without {Nc3}', 'CN e3 O-O', [
  ['Bd3', 'No quiere tu {d5} de siempre.', 'They dodge your usual {d5}.', 'd3g6'],
  ['d6', 'Aquí juegas {Nbd7} y {e5}: con su alfil en {d3}, {e4} será horquilla.', 'Here you play {Nbd7} and {e5}: with the bishop on {d3}, {e4} will be a fork.', 'e7e5'],
  'O-O',
  ['Nbd7', 'Preparas {e5}.', 'You prepare {e5}.', 'd7e5'],
])
S('cn-e3-be2', 3, 'terceras', '{Nf3}, {e3} y {Be2}, sin {Nc3}', '{Nf3}, {e3} and {Be2}, without {Nc3}', 'CN e3 O-O', [
  ['Be2', 'Modesto.', 'Modest.'],
  ['d6', 'El mismo plan: {Nbd7} y {e5}.', 'The same plan: {Nbd7} and {e5}.', 'e7e5'],
])
S('cn-e3-nbd2', 3, 'terceras', '{Nf3}, {e3} y {Nbd2}, con {c4}', '{Nf3}, {e3} and {Nbd2}, with {c4}', 'CN e3 O-O', [
  ['Nbd2', 'El caballo por el otro camino.', 'The knight takes the other route.', 'd2e4'],
  ['d5', 'Ocupas el centro.', 'You take the centre.', 'd5e4'],
])
S('cn-bg5', 2, 'terceras', '{Nf3} y {Bg5}, sin {Nc3}', '{Nf3} and {Bg5}, without {Nc3}', 'CN', [
  ['Bg5', 'Contra tu caballo.', 'Against your knight.', 'g5f6'],
  ['Ne4', 'A {Bg5}, saltas a {e4}.', '{Bg5} is met by a jump to {e4}.', 'e4g5'],
])
S('cn-bf4', 2, 'terceras', '{Nf3} y {Bf4}, sin {Nc3}', '{Nf3} and {Bf4}, without {Nc3}', 'CN', [
  ['Bf4', 'Un Londres con {c4}.', 'A London with {c4}.', 'f4c7'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Nc3',
  ['d5', 'Sale el caballo: {d5}.', 'The knight is out: {d5}.', 'd5e4'],
])
S('cn-bf4-e3', 3, 'terceras', '{Nf3}, {Bf4} y {e3}, con {c4}', '{Nf3}, {Bf4} and {e3}, with {c4}', 'CN Bf4 O-O', [
  ['e3', 'La pirámide.', 'The pyramid.', 'e3d4'],
  ['d6', 'Como contra el Londres: enroque, {d6} y {c5}.', 'As against the London: castling, {d6} and {c5}.', 'c7c5'],
])
S('cn-e4', 2, 'terceras', '{Nf3} y regala {e4}: error', '{Nf3} and gives {e4} away: a mistake', 'CN', [
  ['e4', 'Sin caballo en {c3}, nadie lo cuida.', 'With no knight on {c3}, nobody guards it.', 'e4e5'],
  ['Nxe4', 'Peón gratis.', 'A free pawn.', 'e4f2'],
], bad)
S('c-g3', 2, 'terceras', '{g3} en la tercera', '{g3} on move three', 'C', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
  'Bg2',
  ['d5', 'Tu golpe de siempre.', 'Your usual strike.', 'd5c4'],
  'cxd5',
  ['Nxd5', 'Con el caballo.', 'With the knight.'],
  'e4',
  ['Nb6', 'Te apartas. Su centro es grande y {d4} queda en tu diagonal.', 'You step back. The centre is big, and {d4} sits on your diagonal.', 'g7d4'],
])
S('c-f3', 2, 'terceras', '{f3} en la tercera', '{f3} on move three', 'C', [
  ['f3', 'Prepara {e4} sin {Nc3}.', 'They prepare {e4} without {Nc3}.', 'f3e4'],
  ['d5', 'Golpeas antes de que llegue.', 'You strike before it comes.', 'd5e4'],
  'cxd5',
  ['Nxd5', 'Con el caballo.', 'With the knight.'],
  'e4',
  ['Nb6', 'Te apartas: aquí no hay caballo en {c3} que cambiar.', 'You step back: there is no knight on {c3} to trade.', 'b6c4'],
  'Nc3',
  ['Bg7', 'Tus pasos.', 'Your steps.', 'g7d4'],
  'Be3',
  ['O-O', 'Enrocas. Luego {Nc6} contra {d4}.', 'You castle. Then {Nc6} against {d4}.', 'b8c6'],
])
S('c-e3', 1, 'terceras', '{e3} en la tercera', '{e3} on move three', 'C', [
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
  'Nc3',
  ['d5', 'Sale el caballo: {d5}.', 'The knight is out: {d5}.', 'd5e4'],
])
S('c-e3-bd3', 3, 'terceras', '{e3} en la tercera y {Bd3}', '{e3} on move three and {Bd3}', 'C e3 Bg7', [
  ['Bd3', 'Mira a {g6}.', 'It eyes {g6}.', 'd3g6'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('c-bg5', 2, 'terceras', '{Bg5} en la tercera', '{Bg5} on move three', 'C', [
  ['Bg5', 'Muy pronto.', 'Very early.', 'g5f6'],
  ['Bg7', 'Defiendes a {f6}.', 'You defend {f6}.', 'g7f6'],
  'Nc3',
  ['d5', 'Sale el caballo: {d5}.', 'The knight is out: {d5}.', 'd5e4'],
])
S('c-bg5-bxf6', 2, 'terceras', '{Bg5} en la tercera y cambia', '{Bg5} on move three, then a trade', 'C Bg5 Bg7', [
  ['Bxf6', 'Te da el alfil.', 'They give you the bishop.'],
  ['Bxf6', 'Los dos alfiles son tuyos.', 'Both bishops are yours.', 'f6d4'],
])
S('c-bg5-e3', 3, 'terceras', '{Bg5} en la tercera y {e3}', '{Bg5} on move three and {e3}', 'C Bg5 Bg7', [
  ['e3', 'Sostiene {d4}.', 'They support {d4}.', 'e3d4'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('c-bf4', 2, 'terceras', '{Bf4} en la tercera', '{Bf4} on move three', 'C', [
  ['Bf4', 'Un Londres con {c4}.', 'A London with {c4}.', 'f4c7'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
  'Nc3',
  ['d5', 'Sale el caballo: {d5}.', 'The knight is out: {d5}.', 'd5e4'],
])
S('c-bf4-e3', 3, 'terceras', '{Bf4} en la tercera y {e3}', '{Bf4} on move three and {e3}', 'C Bf4 Bg7', [
  ['e3', 'La pirámide.', 'The pyramid.', 'e3d4'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('c-e4', 1, 'terceras', '{e4} en la tercera: error', '{e4} on move three: a mistake', 'C', [
  ['e4', 'Olvida sacar {Nc3} antes.', 'They forget {Nc3} first.', 'e4e5'],
  ['Nxe4', 'Peón gratis.', 'A free pawn.', 'e4f2'],
], bad)

notC4(api, { grunfeld: true })

// ── Planes ──
P('plan-d4', 1, 'Todo contra {d4}', 'Everything against {d4}', 'EN Be2 O-O O-O cxd4 cxd4 Nc6 Be3 Bg4', [
  ['Rc8', 'Torre a la columna abierta.', 'Rook to the open file.'],
  ['Qa5', 'La dama sale y mira a {a2}.', 'The queen comes out and eyes {a2}.'],
  ['Rfd8', 'La otra torre, contra {d4}.', 'The other rook, against {d4}.'],
], 'Si {d4} avanza, tu alfil respira. Si se queda, lo atacas con todo.', 'If the {d4} pawn advances, your bishop breathes. If it stays, everything hits it.')
P('plan-final', 1, 'Sin damas: tus peones del lado a y b', 'Queens off: your a- and b-pawns', 'EN Be3 Qa5 Qd2 Nc6 Rc1 cxd4 cxd4 Qxd2+ Kxd2 O-O', [
  ['Rd8', 'Contra {d4}, con su rey detrás.', 'Against {d4}, with the king behind it.'],
  ['Bg4', 'Molestas al caballo que lo cuida.', 'You bother the knight that guards it.'],
  ['e6', 'Le cierras el paso a {d5}.', 'You close the door on {d5}.'],
], 'Tienes dos peones contra uno en ese lado: en un final largo, uno llegará a ser peligroso.', 'You have two pawns against one on that side: in a long endgame, one of them becomes dangerous.')
P('plan-c4', 2, 'Contra {Bc4}: la casilla {c4}', 'Against {Bc4}: the {c4} square', 'EC Ne2 Nc6 Be3 O-O O-O Bg4 f3 Na5 Bd3 cxd4 cxd4 Be6', [
  ['Rc8', 'Torre a la columna abierta.', 'Rook to the open file.'],
  ['Nc4', 'El caballo se planta en {c4}.', 'The knight lands on {c4}.'],
  ['b5', 'Y lo sostienes.', 'And you support it.'],
], 'Con el caballo en {c4}, sus peones del centro tienen que quedarse a defender.', 'With the knight on {c4}, the centre pawns are stuck defending.')
P('plan-londres', 2, 'Contra el Londres: aprieta {d4} y {b2}', 'Against the London: press {d4} and {b2}', 'LG Nf3 O-O Be2 d6 h3 c5 O-O Nc6', [
  ['Qb6', 'La dama mira a {b2}, que el alfil dejó solo.', 'The queen eyes {b2}, which the bishop left behind.'],
  ['Re8', 'Preparas {e5}.', 'You prepare {e5}.'],
  ['e5', 'Y el alfil de {f4} tiene que correr.', 'And the {f4} bishop has to run.'],
], 'Primero {c5}; después, {e5} cuando se pueda.', 'First {c5}; then {e5} when it works.')

// ── Lo que no debes hacer ──
V('olvidar-f7', 1, 'Olvidar el mate en {f7}', 'Forgetting mate on {f7}', 'EC Qf3', 'Nc6', 'Qxf7+', 'Dama y alfil entran juntos, y tu rey se queda en la calle.', 'Queen and bishop come in together, and your king is out in the open.', 'O-O', 'Con dama y alfil contra {f7}, primero el enroque.', 'With queen and bishop aimed at {f7}, castle first.')
V('nf6-atras', 1, 'Volver con el caballo a {f6}', 'Going back to {f6}', 'X e4', 'Nf6', 'e5', 'Le regalas el centro y un turno.', 'You hand over the centre and a move.', 'Nxc3', 'Cambia: así tiene un peón en {c3} al que apuntar.', 'Trade: that gives you a {c3} pawn to aim at.')
V('bg5-dxc4', 2, 'Olvidar {Ne4} contra {Bg5}', 'Forgetting {Ne4} against {Bg5}', 'GN Bg5', 'O-O', 'Bxf6 Bxf6 cxd5', 'Pierdes el peón de {d5}.', 'You lose the {d5} pawn.', 'Ne4', 'El caballo salta y ataca antes a su alfil.', 'The knight jumps and hits the bishop first.')

// ── Partidas comentadas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('siglo', 'https://en.wikipedia.org/wiki/Game_of_the_Century_(chess)',
  'Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O Bf4 d5 Qb3 dxc4 Qxc4 c6 e4 Nbd7 Rd1 Nb6 Qc5 Bg4 Bg5 Na4 Qa3 Nxc3 bxc3 Nxe4 Bxe7 Qb6 Bc4 Nxc3 Bc5 Rfe8+ Kf1 Be6 Bxb6 Bxc4+ Kg1 Ne2+ Kf1 Nxd4+ Kg1 Ne2+ Kf1 Nc3+ Kg1 axb6 Qb4 Ra4 Qxb6 Nxd1 h3 Rxa2 Kh2 Nxf2 Re1 Rxe1 Qd8+ Bf8 Nxe1 Bd5 Nf3 Ne4 Qb8 b5 h4 h5 Ne5 Kg7 Kg1 Bc5+ Kf1 Ng3+ Ke1 Bb4+ Kd1 Bb3+ Kc1 Ne2+ Kb1 Nc3+ Kc1 Rc2#',
  'Donald Byrne', 'Bobby Fischer', ['Nueva York (EE. UU.)', 'New York (USA)'], 1956, '0-1',
  ['La «partida del siglo»: Fischer tenía 13 años.', 'The “Game of the Century”: Fischer was 13.'], [
    [10, 'La Grünfeld, por otro orden de jugadas.', 'The Grünfeld, by another move order.', 'd5c4'],
    [12, 'Contra {Qb3}, {dxc4}.', 'Against {Qb3}, {dxc4}.'],
    [21, 'Las blancas atacan sin enrocar. Hay una jugada asombrosa: ¿la ves?', 'White attacks without castling. There is an astonishing move: do you see it?', { bad: true, ask: true }],
    [22, '¡El caballo al borde! Si lo toman, {Nxe4} ataca dama y alfil.', 'A knight to the edge! If it is taken, {Nxe4} hits queen and bishop.', 'a4c3'],
    [26, 'Abre la columna e contra el rey que no enrocó.', 'He opens the e-file against the uncastled king.', 'e4g5'],
    [33, 'Su dama está atacada. ¿La salvas?', 'His queen is attacked. Do you save it?', { ask: true }],
    [34, '¡No! Entrega la dama por un ataque sin fin.', 'No! He gives up the queen for an endless attack.', 'e6c4'],
    [44, 'A base de jaques ha ido comiendo. Ahora caerá también el alfil de {b6}.', 'Check after check, he kept taking. Now the {b6} bishop falls too.', 'c3d1'],
    [56, 'Torre, dos alfiles y peones por la dama, y todo coordinado.', 'A rook, two bishops and pawns for the queen, all working together.', 'e1h1'],
    [82, 'Mate con las piezas pequeñas y la torre; la dama blanca solo mira.', 'Checkmate with the small pieces and the rook; the white queen just watches.', 'c2c1'],
  ])
J('hA5yteoy', source('hA5yteoy'),
  'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Rb1 O-O Be2 cxd4 cxd4 Qa5+ Bd2 Qxa2 h3 Qe6 Bd3 a5 O-O a4 Qe2 a3 Bc4 Qd7 Bc3 Nc6 Rfd1 e6 Qa2 Rd8 Bb5 Qc7 Rb3 Bd7 d5 Bxc3 Rxc3 exd5 exd5 Qd6 Qa1 a2 dxc6 Qxd1+ Qxd1 a1=Q Rc1 Bxc6 Rxa1 Rxd1+ Rxd1 Bxb5 Rb1 Bc6 Nd4 Bd5 Rb5 Rd8 Rb4 Kf8 f3 Ke7 Rb6 Rd6 Rb2 Ra6 Rd2 Ra2 Rd1 Rb2 Nf5+ Ke6 Ng7+ Ke5 Ne8 Be6 Re1+ Kd4 Nf6 h5 h4 b5 g4 b4 gxh5 gxh5 Nxh5 b3 Ng3 Ra2 h5 b2 h6 Ra1 h7 Rxe1+ Kf2 b1=Q h8=Q+ Kc4 Qh4+ Kb3 Qd4 Rc1 Ne2 Rc4 Qb6+ Kc2 Qa7 Qb2',
  'Alexander Grischuk', 'Anish Giri', ['Torneo por internet, partida rápida', 'Online event, rapid game'], 2021, '0-1',
  ['El peón de {a2} que te comes… y el tuyo, que corre hasta el final.', 'The {a2} pawn you grab… and your own, which runs all the way.'], [
    [14, 'La línea de la guía.', 'The line from this guide.', 'c5d4'],
    [22, 'Acepta el peón.', 'He accepts the pawn.', 'a2b1'],
    [30, 'Su peón a corre solo por la columna.', 'The a-pawn runs down its file.', 'a3a2'],
    [40, 'Las blancas presionan, pero todo está defendido.', 'White presses, but everything is defended.'],
    [50, 'A una casilla de coronar. Las blancas tienen la dama atada.', 'One square from queening. The white queen is tied down.'],
    [54, '¡Corona! Se cambian las damas y llega el final.', 'He queens! The queens come off, and the endgame begins.', 'a1d1'],
    [60, 'Alfil contra caballo y un peón de más.', 'Bishop against knight, and an extra pawn.', 'b5a4'],
    [92, 'Ahora corre el peón b.', 'Now the b-pawn runs.', 'b4b3'],
    [106, 'Segunda coronación de la partida.', 'The second new queen of the game.', 'b1e1'],
    [118, 'Las blancas se rinden.', 'White resigns.'],
  ])
J('FrpQ7fOy', source('FrpQ7fOy'),
  'd4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Bg5 Ne4 Bf4 Nxc3 bxc3 c5 e3 O-O Be2 dxc4 Bxc4 Nd7 O-O Nb6 Bb3 c4 Bc2 Nd5 Qd2 Nxf4 exf4 Be6 a4 Bd5 Ne5 e6 Rfb1 Rb8 Qe3 a6 a5 b5 axb6 Rxb6 g3 Rxb1+ Rxb1 Bxe5 Qxe5 Qa8 h4 Bh1 Kf1 h5 Ke1 a5 Ra1 Qg2 Rxa5 Qg1+ Ke2 Bg2 Qe3 Rb8 Ra2 Bh3 Kd2 Bf5 Qe1 Qg2 Bxf5 exf5 Kc2 Qb7 Kd2 Qg2 Kc1 Qf3 Rc2 Ra8 Qe2 Qh1+ Kd2 Ra1 Qe8+ Kg7 Qe5+ Kh7 Qe2 Rb1 f3 Rg1',
  'Pavel Eljanov', 'Fabiano Caruana', ['Shamkir (Azerbaiyán)', 'Shamkir (Azerbaijan)'], 2016, '0-1',
  ['Contra {Bg5}: el salto a {e4} y una dama que se cuela por las casillas blancas.', 'Against {Bg5}: the jump to {e4}, and a queen that slips in on the light squares.'], [
    [10, 'La jugada de la guía.', 'The move from this guide.', 'e4g5'],
    [14, 'Y el golpe de siempre.', 'And the usual strike.', 'c5d4'],
    [26, 'El caballo cae sobre {f4}.', 'The knight is after {f4}.', 'd5f4'],
    [32, 'El alfil en {d5}: nadie puede echarlo. Manda en las casillas blancas.', 'The bishop on {d5}: nothing can kick it. It rules the light squares.', 'd5f3'],
    [48, 'Dama y alfil en la misma diagonal, hacia el rey.', 'Queen and bishop on the same diagonal, towards the king.', 'd5h1'],
    [50, '¡El alfil en la esquina, para dejar pasar a la dama!', 'The bishop goes to the corner, to let the queen through!'],
    [56, 'La dama entra.', 'The queen is in.', 'g2h1'],
    [80, 'El rey blanco no encuentra refugio.', 'The white king finds no shelter.', 'h1e4'],
    [90, 'Las blancas se rinden: no hay forma de sujetarlo todo.', 'White resigns: there is no way to hold everything.', 'g1g3'],
  ])

save({
  id: 'grunfeld', name: ['Grünfeld', 'Grünfeld Defense'], eco: 'D80', color: 'black', start: 'G', starts: ['CN Nc3 d5'],
  lead: ['Dejas que monte un gran centro y lo atacas con {c5} y tu alfil de {g7}.', 'You let them build a big centre, then attack it with {c5} and your {g7} bishop.'],
  honest: ['No das nada y el motor la aprueba, pero hay que golpear a tiempo: si te duermes, su centro te aplasta. Pocos aficionados la juegan, así que hay pocas partidas para medir.', 'You give nothing away and the engine approves, but you must strike in time or the centre crushes you. Few club players use it, so there are few games to measure.'],
}, [
  ['cambio', 'El Cambio: {cxd5} y {e4}', 'The Exchange: {cxd5} and {e4}'],
  ['sine4', 'Cambia en {d5}, sin {e4}', 'Trades on {d5}, without {e4}'],
  ['rusa', 'La Rusa: {Qb3}', 'The Russian: {Qb3}'],
  ['gbg5', 'Con {Bg5}', 'With {Bg5}'],
  ['ge3', 'Tranquila: {e3}', 'Quiet: {e3}'],
  ['gbf4', 'Con {Bf4}', 'With {Bf4}'],
  ['otras', 'Otras jugadas tras {d5}', 'Other moves after {d5}'],
  ['terceras', 'Otras terceras jugadas', 'Other third moves'],
  ...NO_C4_GROUPS,
])
