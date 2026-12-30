// Gambito de Dama con blancas: variante del Cambio (1.d4 d5 2.c4). node scripts/guides/cambio.mjs
import { maker } from './maker.mjs'
import { aceptado, contragolpes, indias, primeras } from './d4-blancas.mjs'
const k = maker([
  // Las que se apoyan en otra van antes que ella.
  ['XR', 'XM Re8 O-O Nf8 Rab1'],
  ['XM', 'XC Be7 e3 Nbd7 Bd3 O-O Nf3'],
  ['XC', 'X c6 Qc2'],
  ['XO', 'XB O-O Bd3'],
  ['XB', 'X Be7 e3'],
  ['X', 'O exd5 Bg5'],
  ['O', 'Q Nc3 Nf6 cxd5'],
  ['TA', 'Q Nc3 c5 cxd5 exd5 Nf3'],
  ['Q', 'd4 d5 c4 e6'],
  ['SY', 'SX Nc6 e3'],
  ['SX', 'SC Nf6 Bf4'],
  ['SC', 'S cxd5 Nc3'],
  ['S', 'd4 d5 c4 c6 cxd5'],
  ['AE', 'A Nf6 e3 e6 Bxc4'],
  ['A', 'd4 d5 c4 dxc4 Nf3'],
  ['NX', 'N Nxd5 Nf3'],
  ['N', 'd4 d5 c4 Nf6 cxd5'],
  ['BF', 'd4 d5 c4 Bf5 cxd5'],
  ['AD', 'AL d4 Nf3 Nc6 g3'],
  ['AL', 'd4 d5 c4 e5 dxe5'],
  ['CH', 'd4 d5 c4 Nc6 Nc3'],
  ['C5', 'd4 d5 c4 c5 cxd5'],
  ['KI', 'KG d6 Nf3 O-O Be2'],
  ['KG', 'I g6 Nc3 Bg7 e4'],
  ['GR', 'I g6 Nc3 d5 cxd5 Nxd5 e4'],
  ['NI', 'I e6 Nc3 Bb4 e3'],
  ['BB', 'BE e6 Nc3 exd5 cxd5 d6'],
  ['BE', 'I c5 d5'],
  ['BG', 'I e5 dxe5'],
  ['I', 'd4 Nf6 c4'],
  ['EG', 'd4 e5 dxe5'],
  ['BN', 'd4 c5 d5'],
  ['HO', 'd4 f5 Nf3 Nf6 g3'],
])
const { S, P, V, J, save } = k
const bad = { mistake: 0 }

// ── 2…e6 3.Cc3 Cf6 4.cxd5 exd5 5.Ag5 ──
S('principal', 1, 'cambio', 'El Cambio, de principio a fin', 'The Exchange, from start to finish', '', [
  ['d4', 'Ocupas el centro.', 'You take the centre.'],
  ['d5', 'Él también.', 'So do they.'],
  ['c4', 'El Gambito de Dama: atacas su peón. No regalas nada: si toma, lo recuperas.', 'The Queen’s Gambit: you hit the pawn. You give nothing away: if they take, you win it back.', 'c4d5'],
  ['e6', 'Lo sostiene, pero encierra a su alfil de {c8}.', 'They support it, but shut in the {c8} bishop.', 'e6d5'],
  ['Nc3', 'Más presión sobre {d5}.', 'More pressure on {d5}.', 'c3d5'],
  ['Nf6', 'Otro defensor.', 'One more defender.', 'f6d5'],
  ['cxd5', 'El Cambio: ahora el centro queda fijo y tú sabes qué hacer.', 'The Exchange: now the centre is fixed and you know what to do.'],
  ['exd5', 'Retoma con el peón.', 'They take back with the pawn.'],
  ['Bg5', 'Tu alfil sale antes de {e3}, y clava al defensor de {d5}.', 'Your bishop gets out before {e3}, and pins the defender of {d5}.', 'g5f6'],
  ['c6', 'Refuerza {d5}.', 'They back up {d5}.', 'c6d5'],
  ['Qc2', 'La dama vigila {f5}: su alfil de {c8} no tiene buena salida.', 'The queen watches {f5}: the {c8} bishop has no good way out.', 'c2f5'],
  ['Be7', 'Quita la clavada.', 'They break the pin.', 'e7f6'],
  ['e3', 'Ahora sí: tu otro alfil sale a {d3}.', 'Now you can: your other bishop comes to {d3}.', 'f1d3'],
  ['Nbd7', 'Otro defensor para {f6}.', 'One more defender for {f6}.', 'd7f6'],
  ['Bd3', 'Alfil y dama miran a {h7}.', 'Bishop and queen look at {h7}.', 'd3h7'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nf3', 'La última pieza menor.', 'The last minor piece.', 'f3e5'],
  ['Re8', 'La torre, a la columna abierta.', 'The rook takes the open file.'],
  ['O-O', 'El tuyo también.', 'Yours too.'],
  ['Nf8', 'Cuida {h7}.', 'It guards {h7}.', 'f8h7'],
  ['Rab1', 'Empieza el ataque de minorías: {b4} y {b5}. Dos peones contra tres, para romperle {c6}.', 'The minority attack begins: {b4} and {b5}. Two pawns against three, to break up {c6}.', 'b2b4'],
  ['a5', 'Quiere frenar {b4}.', 'They want to stop {b4}.', 'a5b4'],
  ['a3', 'Lo juegas igual, un turno después.', 'You play it anyway, one move later.', 'a3b4'],
])
S('xr-ne4', 1, 'cambio', 'La principal y salta a {e4}', 'The main line, jumping to {e4}', 'XR', [
  ['Ne4', 'Busca cambios.', 'They look for trades.', 'e4g5'],
  ['Bxe7', 'Cambias tú primero. {b4} no se mueve de tus planes.', 'You trade first. {b4} is still your plan.'],
])
S('xr-g6', 2, 'cambio', 'La principal y {g6}', 'The main line and {g6}', 'XR', [
  ['g6', 'Tapa la diagonal hacia {h7}.', 'It blocks the diagonal to {h7}.', 'f8e6'],
  ['b4', 'Tú, a lo tuyo: {b5} viene detrás.', 'You carry on: {b5} comes next.', 'b4b5'],
])
S('xr-be6', 2, 'cambio', 'La principal y {Be6}', 'The main line and {Be6}', 'XR', [
  ['Be6', 'Saca el alfil malo.', 'The bad bishop comes out.', 'e6d5'],
  ['b4', 'El plan de siempre.', 'The usual plan.', 'b4b5'],
])
S('xm-h6', 1, 'cambio', 'Echa a tu alfil con {h6}', 'Kicks your bishop with {h6}', 'XM', [
  ['h6', 'Pregunta a tu alfil.', 'They question your bishop.', 'h6g5'],
  ['Bh4', 'Se queda en la diagonal: la presión sigue.', 'It stays on the diagonal: the pressure goes on.', 'h4f6'],
])
S('xm-re8-ne4', 1, 'cambio', 'Torre a {e8} y salta a {e4}: error', 'Rook to {e8} and a jump to {e4}: a mistake', 'XM Re8 O-O', [
  ['Ne4', 'Busca cambios, pero {e4} no está tan defendida.', 'They look for trades, but {e4} is not that well guarded.', 'e4g5'],
  ['Bxe4', 'Cambias aquí.', 'You trade here.', 'e4h7'],
  'dxe4',
  ['Nxe4', '¡Y te llevas el peón! Si toma en {g5}, retomas con un caballo.', 'And you win the pawn! If they take on {g5}, a knight takes back.', 'e4g5'],
], bad)
S('xm-re8-h6', 2, 'cambio', 'Torre a {e8} y {h6}', 'Rook to {e8} and {h6}', 'XM Re8 O-O', [
  ['h6', 'Pregunta a tu alfil.', 'They question your bishop.', 'h6g5'],
  ['Bh4', 'Se queda en la diagonal: la presión sigue.', 'It stays on the diagonal: the pressure goes on.', 'h4f6'],
])
S('xc-h6', 2, 'cambio', '{c6} y echa a tu alfil', '{c6} and kicks your bishop', 'XC', [
  ['h6', 'Pregunta a tu alfil.', 'They question your bishop.', 'h6g5'],
  ['Bh4', 'Se queda en la diagonal: la presión sigue.', 'It stays on the diagonal: the pressure goes on.', 'h4f6'],
  ['g5', 'Lo echa, y abre su propio rey.', 'They chase it, opening their own king.', 'g5h4'],
  ['Bg3', 'Otra buena diagonal. Esos peones ya no vuelven.', 'Another good diagonal. Those pawns can never go back.', 'g3b8'],
])
S('xc-bd6', 2, 'cambio', '{c6} y {Bd6}', '{c6} and {Bd6}', 'XC', [
  ['Bd6', 'Otra casilla para el alfil: la clavada sigue.', 'Another square for the bishop: the pin remains.', 'd6h2'],
  ['e3', 'Los mismos pasos: {Bd3}, {Nf3} y enroque.', 'The same steps: {Bd3}, {Nf3} and castling.', 'f1d3'],
])
S('xc-be6', 2, 'cambio', '{c6} y {Be6}', '{c6} and {Be6}', 'XC', [
  ['Be6', 'Saca el alfil malo.', 'The bad bishop comes out.', 'e6d5'],
  ['e3', 'Los mismos pasos: {Bd3}, {Nf3} y enroque.', 'The same steps: {Bd3}, {Nf3} and castling.', 'f1d3'],
])
S('xc-nbd7', 1, 'cambio', '{c6} y {Nbd7}', '{c6} and {Nbd7}', 'XC', [
  ['Nbd7', 'Defiende {f6}.', 'They defend {f6}.', 'd7f6'],
  ['e3', 'Los mismos pasos: {Bd3}, {Nf3} y enroque.', 'The same steps: {Bd3}, {Nf3} and castling.', 'f1d3'],
])
S('xc-bg4', 3, 'cambio', '{c6} y {Bg4}', '{c6} and {Bg4}', 'XC', [
  ['Bg4', 'Busca salida para el alfil.', 'They look for a way out for the bishop.', 'g4e2'],
  ['e3', 'Los mismos pasos: {Bd3}, {Nf3} y enroque.', 'The same steps: {Bd3}, {Nf3} and castling.', 'f1d3'],
])
S('xb-c6', 1, 'cambio', '{Be7} primero, y luego {c6}', '{Be7} first, then {c6}', 'X', [
  ['Be7', 'Lo más jugado: quita la clavada.', 'The most common: they break the pin.', 'e7f6'],
  ['e3', 'Tu otro alfil saldrá a {d3}.', 'Your other bishop will come to {d3}.', 'f1d3'],
  ['c6', 'Refuerza {d5}.', 'They back up {d5}.', 'c6d5'],
  ['Qc2', 'La dama vigila {f5} y mira a {h7}.', 'The queen watches {f5} and eyes {h7}.', 'c2f5'],
  'Nbd7',
  ['Bd3', 'Y ya estás en la principal.', 'And you are in the main line.', 'd3h7'],
])
S('xo-c6', 1, 'cambio', '{Be7}, enroca y {c6}', '{Be7}, castles and {c6}', 'XB', [
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Bd3', 'Miras a {h7}, al lado de su rey.', 'You eye {h7}, next to their king.', 'd3h7'],
  ['c6', 'Refuerza {d5}.', 'They back up {d5}.', 'c6d5'],
  ['Qc2', 'Dama y alfil contra {h7}.', 'Queen and bishop against {h7}.', 'd3h7'],
])
S('xo-h6', 1, 'cambio', '{Be7}, enroca y {h6}', '{Be7}, castles and {h6}', 'XO', [
  ['h6', 'Pregunta a tu alfil.', 'They question your bishop.', 'h6g5'],
  ['Bh4', 'Se queda en la diagonal: la presión sigue.', 'It stays on the diagonal: the pressure goes on.', 'h4f6'],
])
S('xo-nc6', 1, 'cambio', '{Be7}, enroca y {Nc6}', '{Be7}, castles and {Nc6}', 'XO', [
  ['Nc6', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4'],
  ['Nf3', 'Defiendes {d4}. La torre irá a {c1}: su punto débil es {c7}.', 'You defend {d4}. A rook will go to {c1}: the weak spot is {c7}.', 'a1c1'],
])
S('xo-re8', 1, 'cambio', '{Be7}, enroca y {Re8}', '{Be7}, castles and {Re8}', 'XO', [
  ['Re8', 'La torre, a la columna abierta.', 'The rook takes the open file.'],
  ['Nf3', 'Los mismos pasos: luego {Qc2} y enroque.', 'The same steps: then {Qc2} and castling.', 'd1c2'],
])
S('xo-nbd7', 1, 'cambio', '{Be7}, enroca y {Nbd7}', '{Be7}, castles and {Nbd7}', 'XO', [
  ['Nbd7', 'Defiende {f6}.', 'They defend {f6}.', 'd7f6'],
  ['Nf3', 'Los mismos pasos: luego {Qc2} y enroque.', 'The same steps: then {Qc2} and castling.', 'd1c2'],
])
S('xo-be6', 2, 'cambio', '{Be7}, enroca y {Be6}', '{Be7}, castles and {Be6}', 'XO', [
  ['Be6', 'Saca el alfil malo.', 'The bad bishop comes out.', 'e6d5'],
  ['Nf3', 'Los mismos pasos: luego {Qc2} y enroque.', 'The same steps: then {Qc2} and castling.', 'd1c2'],
])
S('xo-c5', 1, 'cambio', '{Be7}, enroca y golpea con {c5}', '{Be7}, castles and strikes with {c5}', 'XO', [
  ['c5', 'Golpea tu centro, pero {d5} se queda solo.', 'They hit your centre, but {d5} is left alone.', 'c5d4'],
  ['dxc5', 'Tomas: le queda un peón aislado.', 'You take: they are left with an isolated pawn.', 'c5b6'],
  'Bxc5',
  ['Nf3', 'Caballo delante del peón aislado: {d4} será tu casa.', 'The knight blocks the isolated pawn: {d4} will be your home.', 'f3d4'],
])
S('xo-b6', 1, 'cambio', '{Be7}, enroca y {b6}: error', '{Be7}, castles and {b6}: a mistake', 'XO', [
  ['b6', 'Quiere el alfil en {b7}. Pero suelta {d5}.', 'They want the bishop on {b7}. But {d5} comes loose.', 'c8b7'],
  ['Bxf6', 'Quitas al defensor.', 'You remove the defender.'],
  'Bxf6',
  ['Qh5', '¡Doble ataque! Mate en {h7} y peón en {d5}.', 'A double attack! Mate on {h7} and the pawn on {d5}.', 'h5h7'],
  'g6',
  ['Qxd5', 'Peón de más, y su torre de {a8} también está atacada.', 'A pawn up, and the {a8} rook is under attack too.', 'd5a8'],
], bad)
S('xo-bg4', 2, 'cambio', '{Be7}, enroca y ataca tu dama', '{Be7}, castles and hits your queen', 'XO', [
  ['Bg4', 'Ataca tu dama.', 'They hit your queen.', 'g4d1'],
  ['Qb3', 'Te vas atacando {b7} y {d5}.', 'You leave, hitting {b7} and {d5}.', 'b3b7'],
])
S('xb-h6', 1, 'cambio', '{Be7} y {h6}', '{Be7} and {h6}', 'XB', [
  ['h6', 'Pregunta a tu alfil.', 'They question your bishop.', 'h6g5'],
  ['Bh4', 'Se queda en la diagonal: la presión sigue.', 'It stays on the diagonal: the pressure goes on.', 'h4f6'],
])
S('xb-nbd7', 2, 'cambio', '{Be7} y {Nbd7}', '{Be7} and {Nbd7}', 'XB', [
  ['Nbd7', 'Defiende {f6}.', 'They defend {f6}.', 'd7f6'],
  ['Bd3', 'Los mismos pasos: {Qc2}, {Nf3} y enroque.', 'The same steps: {Qc2}, {Nf3} and castling.', 'd3h7'],
])
S('xb-nc6', 2, 'cambio', '{Be7} y {Nc6}', '{Be7} and {Nc6}', 'XB', [
  ['Nc6', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4'],
  ['Bd3', 'Los mismos pasos: {Qc2}, {Nf3} y enroque.', 'The same steps: {Qc2}, {Nf3} and castling.', 'd3h7'],
])
S('xb-be6', 2, 'cambio', '{Be7} y {Be6}', '{Be7} and {Be6}', 'XB', [
  ['Be6', 'Saca el alfil malo.', 'The bad bishop comes out.', 'e6d5'],
  ['Bd3', 'Los mismos pasos: {Qc2}, {Nf3} y enroque.', 'The same steps: {Qc2}, {Nf3} and castling.', 'd3h7'],
])
S('xb-bf5', 1, 'cambio', '{Be7} y saca {Bf5}: error', '{Be7} and {Bf5}: a mistake', 'XB', [
  ['Bf5', 'Saca el alfil que tenía encerrado. Pero deja {b7} y {d5}.', 'The bad bishop gets out. But it leaves {b7} and {d5}.', 'f5e4'],
  ['Bxf6', 'Primero quitas al defensor de {d5}.', 'First you remove the defender of {d5}.'],
  'Bxf6',
  ['Qb3', 'Doble ataque: {b7} y {d5}. Uno cae.', 'A double attack: {b7} and {d5}. One of them falls.', 'b3b7'],
], bad)
S('xb-ne4', 2, 'cambio', '{Be7} y salta a {e4}', '{Be7} and a jump to {e4}', 'XB', [
  ['Ne4', 'Busca cambios.', 'They look for trades.', 'e4g5'],
  ['Bxe7', 'Cambias alfiles: le quedará el malo.', 'You trade bishops: they keep the bad one.'],
])
S('xb-bg4', 3, 'cambio', '{Be7} y {Bg4}', '{Be7} and {Bg4}', 'XB', [
  ['Bg4', 'Ataca tu dama.', 'They hit your queen.', 'g4d1'],
  ['Qb3', 'Te vas atacando {b7} y {d5}.', 'You leave, hitting {b7} and {d5}.', 'b3b7'],
])
S('x-bb4', 1, 'cambio', 'Clava también con {Bb4}', 'Pins as well with {Bb4}', 'X', [
  ['Bb4', 'También clava.', 'They pin too.', 'b4c3'],
  ['e3', 'Tranquilo: abres paso al alfil.', 'Stay calm: you open the way for the bishop.', 'f1d3'],
  'O-O',
  ['Bd3', 'Y miras a {h7}. La clavada de {f6} sigue.', 'And you eye {h7}. The {f6} pin remains.', 'd3h7'],
])
S('x-bb4-h6', 2, 'cambio', '{Bb4} y {h6}', '{Bb4} and {h6}', 'X Bb4 e3', [
  ['h6', 'Pregunta a tu alfil.', 'They question your bishop.', 'h6g5'],
  ['Bh4', 'Se queda en la diagonal: la presión sigue.', 'It stays on the diagonal: the pressure goes on.', 'h4f6'],
])
S('x-bb4-c6', 2, 'cambio', '{Bb4} y {c6}', '{Bb4} and {c6}', 'X Bb4 e3', [
  ['c6', 'Refuerza {d5}.', 'They back up {d5}.', 'c6d5'],
  ['Bd3', 'Y miras a {h7}. La clavada de {f6} sigue.', 'And you eye {h7}. The {f6} pin remains.', 'd3h7'],
])
S('x-bb4-bxc3', 2, 'cambio', '{Bb4} y cambia en {c3}', '{Bb4} and trades on {c3}', 'X Bb4 e3', [
  ['Bxc3+', 'Te da su alfil bueno.', 'They give you the good bishop.'],
  ['bxc3', 'Dos alfiles, y tu centro más fuerte. Luego, {c4}.', 'Two bishops, and a stronger centre. Then {c4}.', 'c3d4'],
])
S('x-nbd7', 1, 'cambio', '{Nbd7} y una trampa que debes conocer', '{Nbd7} and a trap you must know', 'X', [
  ['Nbd7', 'Parece que {d5} se cae. ¡No lo tomes! Es una trampa.', 'It looks like {d5} falls. Do not take it! It is a trap.', 'd7f6'],
  ['e3', 'Los mismos pasos: {Bd3}, {Qc2}, {Nf3} y enroque.', 'The same steps: {Bd3}, {Qc2}, {Nf3} and castling.', 'f1d3'],
  'c6',
  ['Qc2', 'Y ya estás en la principal.', 'And you are in the main line.', 'c2f5'],
])
S('x-nbd7-be7', 2, 'cambio', '{Nbd7} y {Be7}', '{Nbd7} and {Be7}', 'X Nbd7 e3', [
  ['Be7', 'Quita la clavada.', 'They break the pin.', 'e7f6'],
  ['Bd3', 'Los mismos pasos: {Qc2}, {Nf3} y enroque.', 'The same steps: {Qc2}, {Nf3} and castling.', 'd3h7'],
])
S('x-nbd7-bb4', 3, 'cambio', '{Nbd7} y {Bb4}', '{Nbd7} and {Bb4}', 'X Nbd7 e3', [
  ['Bb4', 'También clava.', 'They pin too.', 'b4c3'],
  ['Bd3', 'Los mismos pasos: {Qc2}, {Nf3} y enroque.', 'The same steps: {Qc2}, {Nf3} and castling.', 'd3h7'],
])
for (const [id, mv, d, es, en, tes, ten, ar, last, les, len, lar] of [
  ['x-h6', 'h6', 1, 'Echa al alfil con {h6}: error', 'Kicks the bishop with {h6}: a mistake', 'Parece natural, pero {d5} se queda sin defensor.', 'It looks natural, but {d5} loses its defender.', 'h6g5', 'Nxd5', 'Peón limpio.', 'A clean pawn.', 'd5f6'],
  ['x-c5', 'c5', 2, 'Golpea con {c5}: error', 'Strikes with {c5}: a mistake', 'Golpea sin mirar la clavada.', 'They strike and forget the pin.', 'c5d4', 'Nxd5', 'Peón limpio.', 'A clean pawn.', 'd5f6'],
  ['x-bf5', 'Bf5', 1, 'Saca {Bf5} enseguida: error', '{Bf5} at once: a mistake', 'Libera su alfil malo, pero {d5} se queda sin defensor.', 'The bad bishop gets out, but {d5} loses its defender.', 'f5e4', 'Nxd5', 'Peón limpio.', 'A clean pawn.', 'd5f6'],
  ['x-bg4', 'Bg4', 2, 'Saca {Bg4} enseguida: error', '{Bg4} at once: a mistake', 'Libera el alfil y se olvida de {d5}.', 'They free the bishop and forget {d5}.', 'g4e2', 'Nxd5', 'Peón limpio.', 'A clean pawn.', 'd5f6'],
  ['x-bd6', 'Bd6', 2, 'Pone el alfil en {d6}: error', 'Bishop to {d6}: a mistake', 'Tapa a su dama: {d5} se queda sin defensa.', 'It blocks their queen: {d5} has no defence.', 'd6h2', 'Nxd5', 'Peón limpio.', 'A clean pawn.', 'd5f6'],
])
  S(id, d, 'cambio', es, en, 'X', [
    [mv, tes, ten, ar],
    ['Bxf6', 'Cambia: su dama tiene que salir a tomar.', 'Trade: the queen has to come out and take.'],
    'Qxf6',
    [last, les, len, lar],
  ], bad)
S('x-be6', 2, 'cambio', 'Defiende con {Be6}', 'Defends with {Be6}', 'X', [
  ['Be6', 'Defiende {d5} con el alfil.', 'The bishop defends {d5}.', 'e6d5'],
  ['e3', 'Los mismos pasos: {Bd3}, {Qc2}, {Nf3} y enroque.', 'The same steps: {Bd3}, {Qc2}, {Nf3} and castling.', 'f1d3'],
])
S('x-nc6', 2, 'cambio', 'Saca {Nc6}', 'Plays {Nc6}', 'X', [
  ['Nc6', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4'],
  ['e3', 'Los mismos pasos: {Bd3}, {Qc2}, {Nf3} y enroque.', 'The same steps: {Bd3}, {Qc2}, {Nf3} and castling.', 'f1d3'],
])
S('o-nxd5', 1, 'cambio', 'Retoma en {d5} con el caballo', 'Takes back on {d5} with the knight', 'O', [
  ['Nxd5', 'Con el caballo: te deja el centro.', 'With the knight: they leave you the centre.', 'd5c3'],
  ['e4', 'El centro entero, y con ataque.', 'The whole centre, with an attack.', 'e4d5'],
  'Nxc3',
  ['bxc3', 'Tu centro es aún más fuerte.', 'Your centre is even stronger.', 'c3d4'],
  ['c5', 'Lo golpea.', 'They hit it.', 'c5d4'],
  ['Nf3', 'Lo sostienes. Luego {Be2} o {Bc4} y enroque.', 'You support it. Then {Be2} or {Bc4} and castling.', 'f3d4'],
  'cxd4',
  ['cxd4', 'Peones en {d4} y {e4}: el centro soñado.', 'Pawns on {d4} and {e4}: the dream centre.', 'd4d5'],
  'Bb4+',
  ['Bd2', 'Cambias alfiles y enrocas en paz.', 'You trade bishops and castle in peace.', 'd2b4'],
])
S('o-nxd5-be7', 2, 'cambio', 'Retoma con el caballo y {Be7}', 'Takes with the knight and {Be7}', 'O Nxd5 e4 Nxc3 bxc3', [
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['Nf3', 'Lo sostienes. Luego {Bd3} y enroque.', 'You support it. Then {Bd3} and castling.', 'f1d3'],
])
S('o-nxd5-b6', 3, 'cambio', 'Retoma con el caballo y {b6}', 'Takes with the knight and {b6}', 'O Nxd5 e4 Nxc3 bxc3', [
  ['b6', 'Alfil a {b7}, contra {e4}.', 'Bishop to {b7}, against {e4}.', 'c8b7'],
  ['Nf3', 'Sacas pieza. {Bd3} defenderá {e4}.', 'You develop. {Bd3} will guard {e4}.', 'f1d3'],
])
S('o-nxd5-nf6', 2, 'cambio', 'Retoma con el caballo y vuelve a {f6}: error', 'Takes with the knight and goes back to {f6}: a mistake', 'O Nxd5 e4', [
  ['Nf6', 'Vuelve: tres turnos con la misma pieza.', 'It goes back: three moves with the same piece.', 'f6e4'],
  ['Nf3', 'Sacas pieza con todo el centro.', 'You develop, with the whole centre.', 'f3e5'],
], bad)
S('o-nxd5-nb6', 3, 'cambio', 'Retoma con el caballo y se va a {b6}: error', 'Takes with the knight and goes to {b6}: a mistake', 'O Nxd5 e4', [
  ['Nb6', 'Se aparta al lado.', 'It steps aside.', 'b6d5'],
  ['Nf3', 'Sacas pieza con todo el centro.', 'You develop, with the whole centre.', 'f3e5'],
], bad)
S('o-nxd5-bb4', 2, 'cambio', 'Retoma con el caballo y clava: error', 'Takes with the knight and pins: a mistake', 'O Nxd5 e4', [
  ['Bb4', 'Cree que tu peón ya no puede tomar.', 'They think your pawn cannot take now.', 'b4c3'],
  ['exd5', 'Sí puede: una pieza entera.', 'It can: a whole piece.', 'd5e6'],
], bad)

// ── Otras terceras ──
S('be7', 1, 'terceras', '{Be7} antes que {Nf6}', '{Be7} before {Nf6}', 'Q Nc3', [
  ['Be7', 'Espera: así no podrás clavar en {g5}.', 'They wait: this way you cannot pin on {g5}.', 'e7g5'],
  ['cxd5', 'Cambias igual.', 'You trade anyway.'],
  'exd5',
  ['Bf4', 'El alfil, por aquí. Siempre antes de {e3}.', 'The bishop goes here. Always before {e3}.', 'f4c7'],
  'Nf6',
  ['e3', 'Los mismos pasos.', 'The same steps.', 'f1d3'],
  'O-O',
  ['Bd3', 'Miras a {h7}, al lado de su rey.', 'You eye {h7}, next to their king.', 'd3h7'],
  ['c5', 'Golpea tu centro.', 'They hit your centre.', 'c5d4'],
  ['Nf3', 'Sostienes {d4} sacando pieza.', 'You support {d4} while developing.', 'f3d4'],
])
S('be7-c6', 1, 'terceras', '{Be7} y {c6}', '{Be7} and {c6}', 'Q Nc3 Be7 cxd5 exd5 Bf4', [
  ['c6', 'Refuerza {d5}.', 'They back up {d5}.', 'c6d5'],
  ['e3', 'Los mismos pasos.', 'The same steps.', 'f1d3'],
  'Nf6',
  ['Bd3', 'Vigilas {f5}: su alfil sigue encerrado.', 'You guard {f5}: their bishop stays shut in.', 'd3f5'],
])
S('be7-bf5', 2, 'terceras', '{Be7}, cambias y saca {Bf5}', '{Be7}, you trade, and {Bf5}', 'Q Nc3 Be7 cxd5 exd5 Bf4', [
  ['Bf5', 'Alfil fuera, y {b7} solo.', 'Bishop out, and {b7} alone.', 'f5e4'],
  ['Qb3', 'Doble ataque: {b7} y {d5}.', 'A double attack: {b7} and {d5}.', 'b3b7'],
])
S('be7-nf6-bf5', 2, 'terceras', '{Be7}, {Nf6} y {Bf5}', '{Be7}, {Nf6} and {Bf5}', 'Q Nc3 Be7 cxd5 exd5 Bf4 Nf6 e3', [
  ['Bf5', 'Alfil fuera, y {b7} solo.', 'Bishop out, and {b7} alone.', 'f5e4'],
  ['Qb3', 'A por {b7}, y también {d5}.', 'Going for {b7}, and {d5} too.', 'b3b7'],
])
S('bb4', 1, 'terceras', 'Clava con {Bb4}', 'Pins with {Bb4}', 'Q Nc3', [
  ['Bb4', 'Clava tu caballo.', 'They pin your knight.', 'b4c3'],
  ['cxd5', 'Cambias igual.', 'You trade anyway.'],
  'exd5',
  ['Nf3', 'Sacas pieza y frenas {e5}.', 'You develop and guard {e5}.', 'f3e5'],
  'Nf6',
  ['Bg5', 'El alfil, siempre antes de {e3}.', 'The bishop, always before {e3}.', 'g5f6'],
  'O-O',
  ['e3', 'Los mismos pasos: {Bd3} y enroque.', 'The same steps: {Bd3} and castling.', 'f1d3'],
])
S('bb4-qxd5', 2, 'terceras', 'Clava y toma con la dama', 'Pins and takes with the queen', 'Q Nc3 Bb4 cxd5', [
  ['Qxd5', 'Tu caballo está clavado y no puede tomarla.', 'Your knight is pinned and cannot take her.', 'd5d4'],
  ['e3', 'Defiendes {d4}. Luego {Bd2}, y la dama tendrá que irse.', 'You defend {d4}. Then {Bd2}, and the queen must leave.', 'e3d4'],
])
S('bb4-bxc3', 3, 'terceras', 'Clava y cambia en {c3}', 'Pins and trades on {c3}', 'Q Nc3 Bb4 cxd5', [
  ['Bxc3+', 'Te da su alfil bueno.', 'They give you the good bishop.'],
  ['bxc3', 'Dos alfiles, y tu centro más fuerte.', 'Two bishops, and a stronger centre.', 'c3d4'],
])
S('c6', 1, 'terceras', 'La Semieslava: {e6} y {c6}', 'The Semi-Slav: {e6} and {c6}', 'Q Nc3', [
  ['c6', 'Sostiene {d5} dos veces.', 'They support {d5} twice.', 'c6d5'],
  ['cxd5', 'Cambias, y evitas mucha teoría.', 'You trade, and dodge a lot of theory.'],
  'exd5',
  ['Qc2', 'Vigilas {f5} desde ya.', 'You guard {f5} right away.', 'c2f5'],
  'Nf6',
  ['Bg5', 'Y ya estás en la principal.', 'And you are in the main line.', 'g5f6'],
])
S('c6-cxd5', 2, 'terceras', 'La Semieslava y retoma con el peón c', 'The Semi-Slav, taking with the c-pawn', 'Q Nc3 c6 cxd5', [
  ['cxd5', 'Todo simétrico, pero su alfil de {c8} está encerrado.', 'All symmetrical, but the {c8} bishop is shut in.', 'd5e4'],
  ['Bf4', 'El tuyo no. Esa es tu ventaja.', 'Yours is not. That is your edge.', 'f4b8'],
])
S('tar', 1, 'terceras', 'La Tarrasch: golpea con {c5}', 'The Tarrasch: strikes with {c5}', 'Q Nc3', [
  ['c5', 'La Tarrasch: acepta un peón aislado a cambio de piezas libres.', 'The Tarrasch: they accept an isolated pawn for free pieces.', 'c5d4'],
  ['cxd5', 'Se lo creas.', 'You create it.'],
  'exd5',
  ['Nf3', 'Sostienes {d4}.', 'You support {d4}.', 'f3d4'],
  'Nc6',
  ['g3', 'El alfil irá a {g2}: directo contra {d5}.', 'The bishop goes to {g2}: straight at {d5}.', 'f1g2'],
  'Nf6',
  ['Bg2', 'Ahí está.', 'There it is.'],
  'Be7',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['Bg5', 'Vas a por el caballo que defiende {d5}.', 'You go for the knight that guards {d5}.', 'g5f6'],
])
S('tar-nf6', 2, 'terceras', 'La Tarrasch con {Nf6} antes', 'The Tarrasch with {Nf6} first', 'TA', [
  ['Nf6', 'Otro orden.', 'Another order.', 'f6e4'],
  ['g3', 'El mismo plan.', 'The same plan.', 'f1g2'],
])
S('tar-cxd4', 2, 'terceras', 'La Tarrasch y cambia en {d4}', 'The Tarrasch, trading on {d4}', 'TA', [
  ['cxd4', 'Suelta la tensión.', 'They release the tension.'],
  ['Nxd4', 'Tu caballo se planta delante del peón aislado.', 'Your knight sits right in front of the isolated pawn.', 'd4b5'],
])
S('tar-gambito', 2, 'terceras', 'La Tarrasch con gambito: {cxd4}', 'The Tarrasch gambit: {cxd4}', 'Q Nc3 c5 cxd5', [
  ['cxd4', 'El gambito Schara: da un peón por rapidez.', 'The Schara Gambit: a pawn for speed.'],
  ['Qa4+', 'El jaque va primero.', 'The check comes first.', 'a4e8'],
  'Bd7',
  ['Qxd4', 'Y ahora tomas.', 'And now you take.', 'd4d5'],
  'exd5',
  ['Qxd5', 'Peón de más. Saca piezas deprisa: es todo lo que él tiene.', 'A pawn up. Develop fast: speed is all they have.', 'd5b7'],
])
S('dxc4', 1, 'terceras', '{e6} y toma en {c4}', '{e6} and takes on {c4}', 'Q Nc3', [
  ['dxc4', 'Toma ahora.', 'They take now.', 'c4d3'],
  ['e3', 'A por {c4}. {e4} es más ambicioso; esto, más sencillo.', 'Going for {c4}. {e4} is more ambitious; this is simpler.', 'f1c4'],
  'c5',
  ['Bxc4', 'Peón recuperado.', 'Pawn won back.', 'c4e6'],
  'Nf6',
  ['Nf3', 'Y enroque. Es un Aceptado.', 'And castling. It is a Queen’s Gambit Accepted.', 'f3d4'],
])
S('dxc4-nf6', 1, 'terceras', '{e6}, toma y saca {Nf6}', '{e6}, takes and plays {Nf6}', 'Q Nc3 dxc4 e3', [
  ['Nf6', 'Saca el caballo.', 'They bring the knight out.', 'f6e4'],
  ['Bxc4', 'Peón recuperado.', 'Pawn won back.', 'c4e6'],
])
S('dxc4-bb4', 2, 'terceras', '{e6}, toma y clava', '{e6}, takes and pins', 'Q Nc3 dxc4 e3', [
  ['Bb4', 'Clava tu caballo.', 'They pin your knight.', 'b4c3'],
  ['Bxc4', 'Peón recuperado.', 'Pawn won back.', 'c4e6'],
])
S('dxc4-b5', 2, 'terceras', '{e6}, toma y defiende con {b5}: error', '{e6}, takes and holds with {b5}: a mistake', 'Q Nc3 dxc4 e3', [
  ['b5', 'Quiere quedárselo.', 'They want to keep it.', 'b5c4'],
  ['Nxb5', 'Te lo comes: nadie lo defendía.', 'You eat it: nobody was defending it.', 'b5c7'],
], bad)
S('e6-nc6', 2, 'terceras', '{d5}, {e6} y {Nc6}', '{d5}, {e6} and {Nc6}', 'Q Nc3', [
  ['Nc6', 'Tapa su peón c: ya no podrá golpear con {c5}.', 'It blocks the c-pawn: no {c5} strike any more.', 'c6d4'],
  ['Nf3', 'Sacas pieza.', 'You develop.', 'f3e5'],
])
S('e6-a6', 2, 'terceras', '{e6} y {a6}', '{e6} and {a6}', 'Q Nc3', [
  ['a6', 'Espera, y prepara {b5}.', 'They wait, and prepare {b5}.', 'b7b5'],
  ['cxd5', 'Cambias igual.', 'You trade anyway.'],
  'exd5',
  ['Bf4', 'El alfil, por aquí. Siempre antes de {e3}.', 'The bishop goes here. Always before {e3}.', 'f4c7'],
])
S('e6-b6', 2, 'terceras', '{d5}, {e6} y {b6}', '{d5}, {e6} and {b6}', 'Q Nc3', [
  ['b6', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
  ['cxd5', 'Cambias: su alfil mirará a su propio peón.', 'You trade: the bishop will stare at its own pawn.'],
  'exd5',
  ['Bf4', 'El alfil, por aquí. Siempre antes de {e3}.', 'The bishop goes here. Always before {e3}.', 'f4c7'],
])
S('e6-f5', 2, 'terceras', 'El Muro de Piedra: {e6} y {f5}', 'The Stonewall: {e6} and {f5}', 'Q Nc3', [
  ['f5', 'Agarra {e4}, pero regala {e5}.', 'They grab {e4}, but give up {e5}.', 'f5e4'],
  ['Nf3', 'Directo a esa casilla.', 'Straight at that square.', 'f3e5'],
])
S('e6-h6', 3, 'terceras', '{e6} y {h6}', '{e6} and {h6}', 'Q Nc3', [
  ['h6', 'Te quita {g5}.', 'They take {g5} away.', 'h6g5'],
  ['cxd5', 'Cambias igual.', 'You trade anyway.'],
  'exd5',
  ['Bf4', 'El alfil, por aquí. Siempre antes de {e3}.', 'The bishop goes here. Always before {e3}.', 'f4c7'],
])

// ── 2…c6: la Eslava ──
S('esl', 1, 'eslava', 'Contra la Eslava, también el Cambio', 'Against the Slav, the Exchange too', '', [
  'd4',
  'd5',
  'c4',
  ['c6', 'La Eslava: sostiene {d5} sin encerrar a su alfil.', 'The Slav: it supports {d5} without shutting in the bishop.', 'c6d5'],
  ['cxd5', 'Cambias: sin líos y con el turno a tu favor.', 'You trade: no mess, and you move first.'],
  ['cxd5', 'Todo simétrico.', 'All symmetrical.', 'd5e4'],
  ['Nc3', 'Presionas {d5}.', 'You press {d5}.', 'c3d5'],
  ['Nf6', 'Lo defiende.', 'They defend it.', 'f6d5'],
  ['Bf4', 'El alfil sale antes de {e3}.', 'The bishop gets out before {e3}.', 'f4b8'],
  ['Nc6', 'Te imita.', 'They copy you.', 'c6d4'],
  ['e3', 'Sostienes {d4} y abres paso al otro alfil.', 'You support {d4} and open the way for the other bishop.', 'f1d3'],
  ['Bf5', 'Sigue imitándote. Pero deja {b7} solo.', 'Still copying you. But {b7} is left alone.', 'f5e4'],
  ['Nf3', 'La última pieza menor.', 'The last minor piece.', 'f3e5'],
  'e6',
  ['Qb3', 'Aquí dejas de ser simétrico: a por {b7}.', 'Here the symmetry ends: you go for {b7}.', 'b3b7'],
  ['Bb4', 'Te corta el paso.', 'They cut you off.', 'b4c3'],
  ['Bb5', 'Clavas su caballo: {Ne5} es la amenaza.', 'You pin the knight: {Ne5} is the threat.', 'b5c6'],
])
S('esl-qb6', 2, 'eslava', 'Eslava: cambia damas en {b6}', 'Slav: trades queens on {b6}', 'SY Bf5 Nf3 e6 Qb3', [
  ['Qb6', 'Ofrece el cambio.', 'They offer the trade.', 'b6b3'],
  ['Qxb6', 'Acepta: sus peones quedan doblados.', 'Accept: their pawns get doubled.'],
])
S('esl-qd7', 2, 'eslava', 'Eslava: defiende {b7} con {Qd7}: error', 'Slav: defends {b7} with {Qd7}: a mistake', 'SY Bf5 Nf3 e6 Qb3', [
  ['Qd7', 'Defiende, pero la dama queda a tiro.', 'It defends, but the queen is in range.', 'd7b7'],
  ['Ne5', '¡Salto! Atacas la dama, y si toma, tu alfil de {f4} manda.', 'Jump! You hit the queen, and if they take, your {f4} bishop rules.', 'e5d7'],
], bad)
S('esl-e6', 1, 'eslava', 'Eslava: se encierra con {e6}', 'Slav: shuts itself in with {e6}', 'SY', [
  ['e6', 'Encierra a su alfil de {c8}.', 'They shut in the {c8} bishop.', 'e6d5'],
  ['Bd3', 'Tú no. Miras a {h7}.', 'You do not. You eye {h7}.', 'd3h7'],
])
S('esl-g6', 2, 'eslava', 'Eslava con {g6}', 'Slav with {g6}', 'SY', [
  ['g6', 'Prepara {Bf5} y {Bg7}.', 'They prepare {Bf5} and {Bg7}.', 'g6f5'],
  ['Bd3', 'Vigilas {f5}.', 'You guard {f5}.', 'd3f5'],
])
S('esl-a6', 1, 'eslava', 'Eslava con {a6}', 'Slav with {a6}', 'SY', [
  ['a6', 'Te quita {b5}.', 'They take {b5} away.', 'a6b5'],
  ['Bd3', 'Pues por aquí. Vigilas {f5}.', 'Then this way. You guard {f5}.', 'd3f5'],
])
S('esl-bg4', 2, 'eslava', 'Eslava con {Bg4}', 'Slav with {Bg4}', 'SY', [
  ['Bg4', 'Ataca tu dama.', 'They hit your queen.', 'g4d1'],
  ['Qb3', 'Te vas atacando {b7} y {d5}.', 'You leave, hitting {b7} and {d5}.', 'b3b7'],
])
S('esl-nh5', 2, 'eslava', 'Eslava: persigue tu alfil con {Nh5}: error', 'Slav: chases your bishop with {Nh5}: a mistake', 'SY', [
  ['Nh5', 'Persigue tu alfil. Pero tu {e3} abrió una diagonal.', 'They chase your bishop. But your {e3} opened a diagonal.', 'h5f4'],
  ['Qxh5', 'Caballo gratis.', 'A free knight.', 'h5f7'],
], bad)
S('esl-sin-nc6', 1, 'eslava', 'Eslava: {e6} antes de {Nc6}', 'Slav: {e6} before {Nc6}', 'SX', [
  ['e6', 'Encierra a su alfil de {c8}.', 'They shut in the {c8} bishop.', 'e6d5'],
  ['e3', 'Los mismos pasos: {Bd3}, {Nf3} y enroque.', 'The same steps: {Bd3}, {Nf3} and castling.', 'f1d3'],
])
S('esl-bf5-pronto', 1, 'eslava', 'Eslava: {Bf5} antes de {Nc6}', 'Slav: {Bf5} before {Nc6}', 'SX', [
  ['Bf5', 'Alfil fuera, y {b7} solo.', 'Bishop out, and {b7} alone.', 'f5e4'],
  ['e3', 'Preparas {Qb3}.', 'You prepare {Qb3}.', 'd1b3'],
])
S('esl-a6-pronto', 2, 'eslava', 'Eslava: {a6} enseguida', 'Slav: {a6} at once', 'SX', [
  ['a6', 'Te quita {b5}.', 'They take {b5} away.', 'a6b5'],
  ['e3', 'Los mismos pasos: {Bd3}, {Nf3} y enroque.', 'The same steps: {Bd3}, {Nf3} and castling.', 'f1d3'],
])
S('esl-g6-pronto', 2, 'eslava', 'Eslava: {g6} enseguida', 'Slav: {g6} at once', 'SX', [
  ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
  ['e3', 'Los mismos pasos: {Bd3}, {Nf3} y enroque.', 'The same steps: {Bd3}, {Nf3} and castling.', 'f1d3'],
])
S('esl-qb6-pronto', 2, 'eslava', 'Eslava: {Qb6} y ataca {b2}', 'Slav: {Qb6} hitting {b2}', 'SX', [
  ['Qb6', 'A por {b2}: tu alfil ya no está en {c1}.', 'Going for {b2}: your bishop has left {c1}.', 'b6b2'],
  ['Qd2', 'La dama lo guarda.', 'The queen guards it.', 'd2b2'],
])
S('esl-nc6-antes', 1, 'eslava', 'Eslava: {Nc6} antes de {Nf6}', 'Slav: {Nc6} before {Nf6}', 'SC', [
  ['Nc6', 'Otro orden.', 'Another order.', 'c6d4'],
  ['Bf4', 'Los mismos pasos.', 'The same steps.', 'f4b8'],
  ['e5', 'Un golpe con trampa: quiere {d4} después.', 'A tricky strike: {d4} is the idea.', 'e5f4'],
  ['dxe5', 'Tomas: el peón es tuyo.', 'You take: the pawn is yours.', 'f4e5'],
])
S('esl-e6-antes', 1, 'eslava', 'Eslava: {e6} antes de {Nf6}', 'Slav: {e6} before {Nf6}', 'SC', [
  ['e6', 'Encierra a su alfil de {c8}.', 'They shut in the {c8} bishop.', 'e6d5'],
  ['Bf4', 'El tuyo sale.', 'Yours comes out.', 'f4b8'],
])
S('esl-bf5-antes', 1, 'eslava', 'Eslava: {Bf5} antes de {Nf6}: error', 'Slav: {Bf5} before {Nf6}: a mistake', 'SC', [
  ['Bf5', 'Alfil fuera, y {b7} y {d5} solos.', 'Bishop out, leaving {b7} and {d5} alone.', 'f5e4'],
  ['Qb3', 'Doble ataque: {b7} y {d5}.', 'A double attack: {b7} and {d5}.', 'b3b7'],
], bad)
S('esl-a6-antes', 3, 'eslava', 'Eslava: {a6} antes de {Nf6}', 'Slav: {a6} before {Nf6}', 'SC', [
  ['a6', 'Te quita {b5}.', 'They take {b5} away.', 'a6b5'],
  ['Bf4', 'Los mismos pasos.', 'The same steps.', 'f4b8'],
])
S('esl-g6-antes', 3, 'eslava', 'Eslava: {g6} antes de {Nf6}', 'Slav: {g6} before {Nf6}', 'SC', [
  ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
  ['Bf4', 'Los mismos pasos.', 'The same steps.', 'f4b8'],
])
S('esl-qxd5', 1, 'eslava', 'Eslava: toma con la dama: error', 'Slav: takes with the queen: a mistake', 'S', [
  ['Qxd5', 'La dama sale demasiado pronto.', 'The queen comes out too early.', 'd5d4'],
  ['Nc3', 'Sacas pieza atacándola.', 'You develop and hit it.', 'c3d5'],
  ['Qd8', 'Vuelve: dos turnos perdidos.', 'It goes back: two moves lost.'],
  ['e4', 'Y tú, el centro entero.', 'And you take the whole centre.', 'e4e5'],
], bad)
S('esl-qa5', 2, 'eslava', 'Eslava: toma con la dama y va a {a5}', 'Slav: takes with the queen and goes to {a5}', 'S Qxd5 Nc3', [
  ['Qa5', 'Clava tu caballo.', 'They pin your knight.', 'a5c3'],
  ['Bd2', 'Deshaces la clavada. Luego, {e4}.', 'You break the pin. Then {e4}.', 'e2e4'],
])

// ── Lo demás tras 1.d4 d5 2.c4 ──
aceptado(k, true)
contragolpes(k, true)

// ── 1…Cf6 ──
S('kid', 1, 'indias', 'La India de Rey', 'The King’s Indian', 'I', [
  ['g6', 'Alfil a {g7}: te deja el centro para atacarlo después.', 'Bishop to {g7}: they leave you the centre, to hit it later.', 'f8g7'],
  ['Nc3', 'Preparas {e4}.', 'You prepare {e4}.', 'c3e4'],
  'Bg7',
  ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
  ['d6', 'Te frena {e5}.', 'They stop {e5}.', 'd6e5'],
  ['Nf3', 'Sacas pieza.', 'You develop.', 'f3e5'],
  'O-O',
  ['Be2', 'Y a enrocar.', 'And castling next.', 'e2f3'],
  ['e5', 'Su golpe.', 'Their strike.', 'e5d4'],
  ['O-O', 'No ganas nada tomando: si cambias en {e5} y tomas el peón, {Nxe4} te lo quita.', 'Taking wins nothing: if you trade on {e5} and grab the pawn, {Nxe4} wins it back.'],
  'Nc6',
  ['d5', 'Cierras el centro echando al caballo.', 'You close the centre, kicking the knight.', 'd5c6'],
  'Ne7',
  ['Ne1', 'El caballo va a {d3}, para empujar {c5}. Tú atacas por la izquierda; él, por tu rey.', 'The knight goes to {d3}, to push {c5}. You attack on the left; they go for your king.', 'e1d3'],
])
S('kid-nbd7', 1, 'indias', 'La India de Rey con {Nbd7}', 'The King’s Indian with {Nbd7}', 'KI', [
  ['Nbd7', 'Prepara {e5}.', 'They prepare {e5}.', 'd7e5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'e5',
  ['Qc2', 'Defiendes {e4}. Tu centro aguanta.', 'You defend {e4}. Your centre holds.', 'c2e4'],
])
S('kid-exd4', 2, 'indias', 'La India de Rey: cambia en {d4}', 'The King’s Indian: trades on {d4}', 'KI e5 O-O', [
  ['exd4', 'Abre la diagonal de su alfil.', 'It opens the bishop’s diagonal.'],
  ['Nxd4', 'Tienes más sitio.', 'You have more space.', 'd4f5'],
])
S('kid-c5', 1, 'indias', 'La India de Rey con {c5}', 'The King’s Indian with {c5}', 'KI', [
  ['c5', 'Golpea por aquí.', 'They strike here.', 'c5d4'],
  ['d5', 'Avanza: ganas sitio.', 'Push: you gain space.', 'd5c6'],
  ['e6', 'Ataca la punta.', 'They hit the tip.', 'e6d5'],
  ['O-O', 'Rey a salvo primero.', 'King safe first.'],
  'exd5',
  ['exd5', 'Tranquilo: más sitio y sin contrajuego para él.', 'Quiet: more space, and no counterplay for them.', 'd5c6'],
])
S('kid-bg4', 2, 'indias', 'La India de Rey con {Bg4}', 'The King’s Indian with {Bg4}', 'KI', [
  ['Bg4', 'Presiona tu caballo.', 'They press your knight.', 'g4f3'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('kid-c6', 2, 'indias', 'La India de Rey con {c6}', 'The King’s Indian with {c6}', 'KI', [
  ['c6', 'Espera.', 'They wait.', 'c6d5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('kid-nc6', 2, 'indias', 'La India de Rey con {Nc6} antes de {e5}', 'The King’s Indian with {Nc6} before {e5}', 'KI', [
  ['Nc6', 'Presiona {d4}.', 'They press {d4}.', 'c6d4'],
  ['O-O', 'Rey a salvo. Si {e5}, entonces {d5}.', 'King safe. After {e5}, then {d5}.', 'd4d5'],
])
S('kid-na6', 3, 'indias', 'La India de Rey con {Na6}', 'The King’s Indian with {Na6}', 'KI', [
  ['Na6', 'Va a {c5} o {c7}.', 'It heads for {c5} or {c7}.', 'a6c5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('kid-a6', 3, 'indias', 'La India de Rey con {a6}', 'The King’s Indian with {a6}', 'KI', [
  ['a6', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('kid-b6', 3, 'indias', 'La India de Rey con {b6}', 'The King’s Indian with {b6}', 'KI', [
  ['b6', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('kg-bg4', 2, 'indias', 'La India de Rey: {Bg4} antes de enrocar', 'The King’s Indian: {Bg4} before castling', 'KG d6 Nf3', [
  ['Bg4', 'Presiona tu caballo.', 'They press your knight.', 'g4f3'],
  ['Be2', 'Quitas la clavada.', 'You break the pin.', 'e2f3'],
])
S('kg-nbd7', 2, 'indias', 'La India de Rey: {Nbd7} antes de enrocar', 'The King’s Indian: {Nbd7} before castling', 'KG d6 Nf3', [
  ['Nbd7', 'Prepara {e5}.', 'They prepare {e5}.', 'd7e5'],
  ['Be2', 'Los mismos pasos.', 'The same steps.', 'e2f3'],
])
S('kg-c5', 2, 'indias', 'La India de Rey: {c5} antes de enrocar', 'The King’s Indian: {c5} before castling', 'KG d6 Nf3', [
  ['c5', 'Golpea por aquí.', 'They strike here.', 'c5d4'],
  ['d5', 'Avanza: ganas sitio.', 'Push: you gain space.', 'd5c6'],
])
S('kg-e5', 1, 'indias', 'La India de Rey: {e5} sin enrocar: error', 'The King’s Indian: {e5} without castling: a mistake', 'KG d6 Nf3', [
  ['e5', 'Se adelanta: su rey sigue en el centro.', 'Too soon: the king is still in the centre.', 'e5d4'],
  ['dxe5', 'Ahora sí funciona.', 'Now it works.', 'e5f6'],
  'dxe5',
  ['Qxd8+', 'Cambias damas con jaque.', 'You trade queens with check.', 'd8e8'],
  'Kxd8',
  ['Nxe5', 'Peón de más, y {f7} atacado.', 'A pawn up, with {f7} under attack.', 'e5f7'],
], bad)
S('kg-oo', 1, 'indias', 'La India de Rey: enroca antes de {d6}', 'The King’s Indian: castles before {d6}', 'KG', [
  ['O-O', 'Otro orden.', 'Another order.'],
  ['Nf3', 'Sacas pieza.', 'You develop.', 'f3e5'],
  'd6',
  ['Be2', 'La misma posición.', 'The same position.', 'e2f3'],
])
S('kg-c5-pronto', 2, 'indias', '{g6} y {c5}', '{g6} and {c5}', 'KG', [
  ['c5', 'Golpea por aquí.', 'They strike here.', 'c5d4'],
  ['d5', 'Avanza: ganas sitio.', 'Push: you gain space.', 'd5c6'],
])
S('kg-b6', 3, 'indias', '{g6} y {b6}: error', '{g6} and {b6}: a mistake', 'KG', [
  ['b6', 'Los dos alfiles en las esquinas, sin frenar tu centro.', 'Both bishops in the corners, and nothing stops your centre.', 'c8b7'],
  ['e5', 'Pues avanza: el caballo no tiene buena casilla.', 'So push: the knight has no good square.', 'e5f6'],
], bad)
S('g6-d6', 2, 'indias', '{g6} y {d6} antes de {Bg7}', '{g6} and {d6} before {Bg7}', 'I g6 Nc3', [
  ['d6', 'Otro orden.', 'Another order.', 'd6e5'],
  ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
])
S('gru', 1, 'indias', 'La Grünfeld: {g6} y {d5}', 'The Grünfeld: {g6} and {d5}', 'I g6 Nc3', [
  ['d5', 'La Grünfeld: te da el centro para bombardearlo.', 'The Grünfeld: they give you the centre in order to bombard it.', 'd5c4'],
  ['cxd5', 'Aceptas el reto.', 'You take up the challenge.'],
  'Nxd5',
  ['e4', 'El centro entero, y con ataque.', 'The whole centre, with an attack.', 'e4d5'],
  'Nxc3',
  ['bxc3', 'Tu centro es aún más fuerte.', 'Your centre is even stronger.', 'c3d4'],
  'Bg7',
  ['Nf3', 'Defiendes {d4}.', 'You defend {d4}.', 'f3d4'],
  ['c5', 'Lo bombardea.', 'The bombardment.', 'c5d4'],
  ['Rb1', 'La torre sale de la diagonal del alfil y mira a {b7}.', 'The rook leaves the bishop’s diagonal and eyes {b7}.'],
  'O-O',
  ['Be2', 'Y enroque. Tu centro es un tesoro: cuídalo.', 'And castling. Your centre is a treasure: look after it.', 'e2f3'],
])
S('gru-nb6', 2, 'indias', 'La Grünfeld y se va a {b6}: error', 'The Grünfeld, going to {b6}: a mistake', 'GR', [
  ['Nb6', 'No cambia.', 'No trade.', 'b6c4'],
  ['Nf3', 'Sacas pieza con todo el centro.', 'You develop, with the whole centre.', 'f3e5'],
], bad)
S('gru-nf6', 3, 'indias', 'La Grünfeld y vuelve a {f6}: error', 'The Grünfeld, going back to {f6}: a mistake', 'GR', [
  ['Nf6', 'Vuelve: tres turnos con la misma pieza.', 'It goes back: three moves with the same piece.', 'f6e4'],
  ['Nf3', 'Sacas pieza con todo el centro.', 'You develop, with the whole centre.', 'f3e5'],
], bad)
S('nim', 1, 'indias', 'La Nimzoindia: clava con {Bb4}', 'The Nimzo-Indian: pins with {Bb4}', 'I', [
  ['e6', 'Si ahora juega {d5}, es tu Cambio.', 'If they play {d5} now, it is your Exchange.', 'd7d5'],
  ['Nc3', 'Los mismos pasos.', 'The same steps.', 'c3e4'],
  ['Bb4', 'La Nimzoindia: clava para frenar {e4}.', 'The Nimzo-Indian: they pin to hold back {e4}.', 'b4c3'],
  ['e3', 'Sólido: sacas el alfil y enrocas.', 'Solid: bishop out and castling.', 'f1d3'],
  'O-O',
  ['Bd3', 'Vigilas {e4} y miras a {h7}.', 'You watch {e4} and eye {h7}.', 'd3h7'],
  'd5',
  ['Nf3', 'Sacas pieza.', 'You develop.', 'f3e5'],
  'c5',
  ['O-O', 'Todos listos. Si cambia en {c3}, tendrás dos alfiles.', 'Everyone is ready. If they trade on {c3}, you get two bishops.'],
])
S('nim-c5', 1, 'indias', 'La Nimzoindia con {c5}', 'The Nimzo-Indian with {c5}', 'NI', [
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['Bd3', 'Los mismos pasos.', 'The same steps.', 'd3h7'],
])
S('nim-bxc3', 1, 'indias', 'La Nimzoindia y cambia en {c3}', 'The Nimzo-Indian, trading on {c3}', 'NI', [
  ['Bxc3+', 'Te da su alfil bueno.', 'They give you the good bishop.'],
  ['bxc3', 'Dos alfiles, y tu centro más fuerte.', 'Two bishops, and a stronger centre.', 'c3d4'],
])
S('nim-b6', 2, 'indias', 'La Nimzoindia con {b6}', 'The Nimzo-Indian with {b6}', 'NI', [
  ['b6', 'Alfil a {b7}, contra {e4}.', 'Bishop to {b7}, against {e4}.', 'c8b7'],
  ['Bd3', 'Los mismos pasos.', 'The same steps.', 'd3h7'],
])
S('nim-d5', 1, 'indias', 'La Nimzoindia con {d5} antes de enrocar', 'The Nimzo-Indian with {d5} before castling', 'NI', [
  ['d5', 'Ocupa el centro.', 'They take the centre.', 'd5c4'],
  ['a3', 'Preguntas al alfil: ¿cambia o se va?', 'You question the bishop: trade or leave?', 'a3b4'],
  'Bxc3+',
  ['bxc3', 'Dos alfiles, y tu centro más fuerte.', 'Two bishops, and a stronger centre.', 'c3d4'],
])
S('nim-ne4', 2, 'indias', 'La Nimzoindia y salta a {e4}', 'The Nimzo-Indian and a jump to {e4}', 'NI', [
  ['Ne4', 'Dos piezas contra {c3}.', 'Two pieces against {c3}.', 'e4c3'],
  ['Qc2', 'Defiendes {c3} y atacas el caballo.', 'You defend {c3} and hit the knight.', 'c2e4'],
])
S('nim-nc6', 3, 'indias', 'La Nimzoindia con {Nc6}', 'The Nimzo-Indian with {Nc6}', 'NI', [
  ['Nc6', 'Mira a {d4}.', 'It eyes {d4}.', 'c6d4'],
  ['Bd3', 'Los mismos pasos.', 'The same steps.', 'd3h7'],
])
S('nim-d6', 3, 'indias', 'La Nimzoindia con {d6}', 'The Nimzo-Indian with {d6}', 'NI', [
  ['d6', 'Tranquilo.', 'Quiet.', 'd6e5'],
  ['Bd3', 'Los mismos pasos.', 'The same steps.', 'd3h7'],
])
S('nim-oo-b6', 2, 'indias', 'La Nimzoindia, enroca y {b6}', 'The Nimzo-Indian, castles and {b6}', 'NI O-O Bd3', [
  ['b6', 'Alfil a {b7}, contra {e4}.', 'Bishop to {b7}, against {e4}.', 'c8b7'],
  ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3e5'],
])
S('nim-oo-c5', 2, 'indias', 'La Nimzoindia, enroca y {c5}', 'The Nimzo-Indian, castles and {c5}', 'NI O-O Bd3', [
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3e5'],
])
S('nim-oo-bxc3', 2, 'indias', 'La Nimzoindia, enroca y cambia en {c3}', 'The Nimzo-Indian, castles and trades on {c3}', 'NI O-O Bd3', [
  ['Bxc3+', 'Te da su alfil bueno.', 'They give you the good bishop.'],
  ['bxc3', 'Dos alfiles, y tu centro más fuerte.', 'Two bishops, and a stronger centre.', 'c3d4'],
])
S('nim-oo-d6', 3, 'indias', 'La Nimzoindia, enroca y {d6}', 'The Nimzo-Indian, castles and {d6}', 'NI O-O Bd3', [
  ['d6', 'Prepara {e5}, con horquilla si sacas {Nf3}.', 'They prepare {e5}, with a fork if you play {Nf3}.', 'e6e5'],
  ['Ne2', 'Por eso el caballo va aquí. Y sostiene {c3}.', 'So the knight goes here. And it backs up {c3}.', 'e2c3'],
])
S('i-e6-d5', 1, 'indias', 'Tu Cambio, por otro camino', 'Your Exchange, by another road', 'I e6 Nc3', [
  ['d5', 'La misma posición que con {d5} primero.', 'The same position as with {d5} first.', 'd5c4'],
  ['cxd5', 'Y tu Cambio.', 'And your Exchange.'],
])
S('i-e6-b6', 1, 'indias', '{e6} y {b6}, sin clavar', '{e6} and {b6}, without the pin', 'I e6 Nc3', [
  ['b6', 'Alfil a {b7}, para frenar {e4}.', 'Bishop to {b7}, to hold back {e4}.', 'c8b7'],
  ['e4', 'Llega tarde: el centro es tuyo.', 'Too late: the centre is yours.', 'e4e5'],
  'Bb7',
  ['Bd3', 'Defiendes {e4}.', 'You defend {e4}.', 'd3e4'],
])
S('i-e6-b6-bb4', 2, 'indias', '{e6}, {b6} y clava después', '{e6}, {b6} and a late pin', 'I e6 Nc3 b6 e4', [
  ['Bb4', 'Clava al que defiende {e4}.', 'They pin the defender of {e4}.', 'b4c3'],
  ['Bd3', 'Otro defensor.', 'One more defender.', 'd3e4'],
])
S('i-e6-be7', 2, 'indias', '{e6} y {Be7}: error', '{e6} and {Be7}: a mistake', 'I e6 Nc3', [
  ['Be7', 'Tímido: ni clava ni ocupa el centro.', 'Timid: no pin and no centre.', 'e7f6'],
  ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
  'd6',
  ['Nf3', 'Sacas pieza con todo el centro.', 'You develop, with the whole centre.', 'f3e5'],
], bad)
S('i-e6-be7-d5', 2, 'indias', '{e6}, {Be7} y {d5} tarde', '{e6}, {Be7} and a late {d5}', 'I e6 Nc3 Be7 e4', [
  ['d5', 'Golpea tu centro.', 'They hit your centre.', 'd5e4'],
  ['e5', 'Avanza echando al caballo.', 'Push, kicking the knight.', 'e5f6'],
])
S('i-e6-be7-oo', 3, 'indias', '{e6}, {Be7} y enroca', '{e6}, {Be7} and castles', 'I e6 Nc3 Be7 e4', [
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nf3', 'Sacas pieza con todo el centro.', 'You develop, with the whole centre.', 'f3e5'],
])
S('i-e6-d6', 2, 'indias', '{Nf6}, {e6} y {d6}', '{Nf6}, {e6} and {d6}', 'I e6 Nc3', [
  ['d6', 'Muy atrás.', 'Very passive.', 'd6e5'],
  ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
])
S('i-e6-nc6', 3, 'indias', '{e6} y {Nc6}', '{e6} and {Nc6}', 'I e6 Nc3', [
  ['Nc6', 'Mira a {d4}.', 'It eyes {d4}.', 'c6d4'],
  ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
])
S('i-e6-c5', 2, 'indias', '{e6} y {c5}: error', '{e6} and {c5}: a mistake', 'I e6 Nc3', [
  ['c5', 'Golpea {d4} a destiempo.', 'They hit {d4} at the wrong moment.', 'c5d4'],
  ['d5', 'Avanza: es una Benoni con más sitio para ti.', 'Push: a Benoni with even more space for you.', 'd5e6'],
], bad)
S('ben', 1, 'indias', 'La Benoni Moderna', 'The Modern Benoni', 'BE', [
  ['e6', 'Ataca {d5}.', 'They hit {d5}.', 'e6d5'],
  ['Nc3', 'Lo defiendes.', 'You defend it.', 'c3d5'],
  'exd5',
  ['cxd5', 'Tu peón de {d5} les quita sitio.', 'Your {d5} pawn takes their space.', 'd5c6'],
  'd6',
  ['e4', 'Dos peones en el centro: el plan es {e5}.', 'Two pawns in the centre: the plan is {e5}.', 'e4e5'],
  'g6',
  ['Nf3', 'Sacas pieza y cuidas {e5}.', 'You develop and guard {e5}.', 'f3e5'],
  'Bg7',
  ['Be2', 'Y a enrocar.', 'And castling next.', 'e2f3'],
  'O-O',
  ['O-O', 'Prepara {e5} con calma: {Nd2}, {f4} y {Re1}.', 'Prepare {e5} without rushing: {Nd2}, {f4} and {Re1}.', 'e4e5'],
])
S('ben-e6-d6', 2, 'indias', 'La Benoni: {e6} y {d6} sin cambiar', 'The Benoni: {e6} and {d6}, no trade', 'BE e6 Nc3', [
  ['d6', 'Aguanta la tensión.', 'They keep the tension.', 'd6e5'],
  ['e4', 'Dos peones en el centro.', 'Two pawns in the centre.', 'e4e5'],
])
S('ben-g6-pronto', 2, 'indias', 'La Benoni: {g6} antes de {d6}', 'The Benoni: {g6} before {d6}', 'BE e6 Nc3 exd5 cxd5', [
  ['g6', 'Alfil a {g7}, pero se salta {d6}.', 'Bishop to {g7}, but they skip {d6}.', 'f8g7'],
  ['d6', 'Pues te cuelas tú: su alfil de {c8} y su dama se quedan sin sitio.', 'So you sneak in: their {c8} bishop and queen have no room.'],
])
S('ben-bd6', 3, 'indias', 'La Benoni con el alfil en {d6}', 'The Benoni with the bishop on {d6}', 'BE e6 Nc3 exd5 cxd5', [
  ['Bd6', 'Frena {e5}, pero tapa su propio peón.', 'It stops {e5}, but blocks its own pawn.', 'd6e5'],
  ['e4', 'Dos peones en el centro.', 'Two pawns in the centre.', 'e4e5'],
])
S('ben-be7', 3, 'indias', 'La Benoni con {Be7}', 'The Benoni with {Be7}', 'BB e4', [
  ['Be7', 'Más modesto.', 'More modest.', 'e7f6'],
  ['Nf3', 'Sacas pieza y cuidas {e5}.', 'You develop and guard {e5}.', 'f3e5'],
])
indias(k, true)

// ── 1.d4 y otra cosa ──
primeras(k, true)
S('hol', 1, 'primeras', 'La Holandesa: {f5}', 'The Dutch: {f5}', '', [
  'd4',
  ['f5', 'La Holandesa: agarra {e4}, pero destapa a su rey.', 'The Dutch: they grab {e4}, but expose the king.', 'f5e4'],
  ['Nf3', 'Sacas pieza.', 'You develop.', 'f3e5'],
  'Nf6',
  ['g3', 'Aquí el alfil va a {g2}: vigila {e4}, que es lo que él quiere.', 'Here the bishop goes to {g2}: it watches {e4}, the square they want.', 'f1g2'],
  'e6',
  ['Bg2', 'Ahí está.', 'There it is.'],
  'Be7',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['c4', 'Y ahora, tu golpe de siempre.', 'And now, your usual strike.', 'c4d5'],
  'd6',
  ['Nc3', 'Preparas {e4}: si lo consigues, ganas la batalla.', 'You prepare {e4}: get it in and you win the battle.', 'c3e4'],
])
S('hol-muro', 1, 'primeras', 'La Holandesa: el Muro de Piedra', 'The Dutch: the Stonewall', 'HO e6 Bg2', [
  ['d5', 'Muro de peones: {e5} se queda sin guardia.', 'A wall of pawns: {e5} has no guard.', 'd5e4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bd6',
  ['c4', 'Golpeas el muro. Tu caballo irá a {e5}.', 'You hit the wall. Your knight will land on {e5}.', 'c4d5'],
])
S('hol-g6', 1, 'primeras', 'La Holandesa con {g6}', 'The Dutch with {g6}', 'HO', [
  ['g6', 'La Leningrado: alfil a {g7}.', 'The Leningrad: bishop to {g7}.', 'f8g7'],
  ['Bg2', 'Los mismos pasos.', 'The same steps.'],
  'Bg7',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['c4', 'Y ahora, tu golpe de siempre.', 'And now, your usual strike.', 'c4d5'],
])
S('hol-d6', 2, 'primeras', 'La Holandesa con {d6}', 'The Dutch with {d6}', 'HO', [
  ['d6', 'Vigila {e5}.', 'They watch {e5}.', 'd6e5'],
  ['Bg2', 'Los mismos pasos.', 'The same steps.'],
])
S('hol-d5', 2, 'primeras', 'La Holandesa con {d5} pronto', 'The Dutch with an early {d5}', 'HO', [
  ['d5', 'Muro de peones: {e5} se queda sin guardia.', 'A wall of pawns: {e5} has no guard.', 'd5e4'],
  ['Bg2', 'Los mismos pasos.', 'The same steps.'],
])
S('hol-b6', 3, 'primeras', 'La Holandesa con {b6}', 'The Dutch with {b6}', 'HO', [
  ['b6', 'Alfil a {b7}, contra {e4}.', 'Bishop to {b7}, against {e4}.', 'c8b7'],
  ['Bg2', 'Alfil contra alfil.', 'Bishop against bishop.'],
])
for (const [id, mv, d, es, en] of [
  ['hol-e6', 'e6', 1, 'La Holandesa con {e6} antes de {Nf6}', 'The Dutch with {e6} before {Nf6}'],
  ['hol-d5-ya', 'd5', 2, 'La Holandesa con {d5} antes de {Nf6}', 'The Dutch with {d5} before {Nf6}'],
  ['hol-d6-ya', 'd6', 2, 'La Holandesa con {d6} antes de {Nf6}', 'The Dutch with {d6} before {Nf6}'],
  ['hol-g6-ya', 'g6', 3, 'La Holandesa con {g6} antes de {Nf6}', 'The Dutch with {g6} before {Nf6}'],
])
  S(id, d, 'primeras', es, en, 'd4 f5 Nf3', [
    [mv, 'Otro orden.', 'Another order.'],
    ['g3', 'El mismo plan.', 'The same plan.', 'f1g2'],
  ])

// ── Planes ──
P('minorias', 1, 'El ataque de minorías: {b4} y {b5}', 'The minority attack: {b4} and {b5}', 'XR', [
  ['b4', 'Dos peones avanzan contra tres.', 'Two pawns march against three.'],
  ['a4', 'El segundo acompaña.', 'The second one comes along.'],
  ['b5', 'El choque: golpeas {c6}.', 'The clash: you hit {c6}.'],
  ['Rfc1', 'Y la otra torre, a la columna que se abre.', 'And the other rook goes to the file that opens.'],
], 'Tome él o tomes tú, le queda un peón débil en {c6} o en {d5}. Tus torres y tu caballo van a por él.', 'Whoever takes, they are left with a weak pawn on {c6} or {d5}. Your rooks and knight go after it.')
P('salto', 2, 'El otro plan: caballo a {e5} y a por el rey', 'The other plan: knight to {e5} and at the king', 'XM Re8 O-O', [
  ['Ne5', 'El caballo manda desde el centro.', 'The knight rules from the centre.'],
  ['f4', 'Lo sostienes: nadie lo echa.', 'You support it: nobody kicks it.'],
  ['Rf3', 'La torre se une al ataque.', 'The rook joins the attack.'],
  ['Rh3', 'Y mira a {h7}.', 'And eyes {h7}.'],
], 'Es más arriesgado que las minorías, pero gana partidas deprisa. Lo verás en la partida de Narayanan.', 'Riskier than the minority attack, but it wins quickly. You will see it in Narayanan’s game.')
P('b7', 1, 'Su alfil salió: a por {b7}', 'Their bishop left: go for {b7}', 'SY Bf5 Nf3 e6 Qb3 Bb4 Bb5', [
  ['O-O', 'Rey a salvo: se acabó la clavada de {c3}.', 'King safe: no more pin on {c3}.'],
  ['Rfc1', 'La torre, a la única columna abierta.', 'The rook takes the only open file.'],
  ['Ne5', 'Tercer atacante contra {c6}.', 'A third attacker on {c6}.'],
], 'En una posición simétrica gana quien llega antes: tú vas un turno por delante.', 'In a symmetrical position, whoever gets there first wins: you are one move ahead.')
P('aislado', 2, 'Contra un peón aislado', 'Against an isolated pawn', 'TA cxd4 Nxd4', [
  ['g3', 'El alfil irá a {g2}: apunta directo a {d5}.', 'The bishop goes to {g2}: it aims straight at {d5}.'],
  ['Bg2', 'Primer atacante.', 'First attacker.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Be3', 'Sostienes {d4}: mientras el caballo esté ahí, el peón no se mueve.', 'You support {d4}: while the knight sits there, the pawn cannot move.'],
], 'Bloquea, cambia piezas y ataca el peón: cuantas menos piezas, más débil es.', 'Block it, trade pieces and attack it: the fewer pieces, the weaker it gets.')
P('c5-kid', 2, 'Contra la India de Rey: {c5}', 'Against the King’s Indian: {c5}', 'KI e5 O-O Nc6 d5 Ne7 Ne1', [
  ['Nd3', 'El caballo apoya {c5} y mira a {e5}.', 'The knight backs {c5} and eyes {e5}.'],
  ['b4', 'Otro apoyo.', 'More support.'],
  ['c5', 'La ruptura: golpeas {d6}.', 'The break: you hit {d6}.'],
  ['Rb1', 'La torre se prepara para la columna que se abra.', 'The rook gets ready for whichever file opens.'],
], 'Es una carrera: él ataca a tu rey con {f5}. No te pares.', 'It is a race: they attack your king with {f5}. Do not stop.')

// ── Lo que no debes hacer ──
V('nxd5', 1, 'Comerse {d5} con el caballo «clavado»', 'Grabbing {d5} because the knight is “pinned”', 'X Nbd7', 'Nxd5', 'Nxd5 Bxd8 Bb4+', 'Le regalas la dama… y este jaque te quita la tuya. Pierdes una pieza.', 'You win the queen… and this check wins yours back. You end up a piece down.', 'e3', 'Cierra tu diagonal y sigue con tus pasos: {d5} no se escapa.', 'Shut your diagonal and carry on with your steps: {d5} is not going anywhere.')
V('albin-e3', 1, 'Atacar la cuña del Albin con {e3}', 'Hitting the Albin wedge with {e3}', 'AL d4', 'e3', 'Bb4+ Bd2 dxe3', 'Si te comes el alfil, {exf2+} y su peón corona con una torre de regalo.', 'If you take the bishop, {exf2+} and the pawn promotes, winning a rook on the way.', 'Nf3', 'Primero el caballo. Luego, {g3} y {Bg2}.', 'The knight first. Then {g3} and {Bg2}.')
V('englund', 1, 'Caer en la trampa del Englund', 'Falling for the Englund trap', 'EG Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2', 'Bc3', 'Bb4', 'Clava tu alfil: pierdes la pieza, y detrás viene mate en {c1}.', 'It pins your bishop: you lose the piece, with mate on {c1} to follow.', 'Nc3', 'El caballo tapa y ataca a la vez.', 'The knight blocks and attacks at once.')

// ── Partidas ──
const trap = { bad: true, ask: true }
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('D4LgbtHz', source('D4LgbtHz'),
  'd4 Nf6 c4 e6 Nc3 d5 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Re8 Nf3 Nbd7 Qc2 Nf8 O-O c6 h3 g6 Ne5 Ne6 Bh6 Ng7 g4 Nd7 f4 Nxe5 dxe5 Bc5 Rf3 Ne6 Na4 Bb4 a3 Ba5 Qf2 b5 b4 Bc7 Nc5 Nxc5 bxc5 Qe7 Rf1 f6 Qh4 Bd8 exf6 Qxc5 f5',
  'Narayanan', 'Aravindh', ['Sant Boi', 'Sant Boi'], 2023, '1-0', ['El Cambio, a por el rey: caballo a {e5}, {f4} y todos arriba.', 'The Exchange, straight at the king: knight to {e5}, {f4} and everyone forward.'], [
    [7, 'El Cambio, llegando por {Nf6}.', 'The Exchange, arriving from {Nf6}.'],
    [19, 'Los pasos de la guía, uno por uno.', 'The steps of the guide, one by one.', 'd3h7'],
    [23, 'Aquí no juega {b4}: elige el salto a {e5}.', 'No {b4} this time: he picks the {e5} jump.', 'e5f7'],
    [26, 'Quiere cambiar por {f5}. ¿Cómo se lo impides?', 'He wants to trade on {f5}. How do you stop him?', { ask: true }],
    [27, 'Con el peón: {f5} es tuya, y el ataque empieza.', 'With the pawn: {f5} is yours, and the attack begins.', 'g4f5'],
    [29, 'Sostiene el caballo, como en el plan.', 'He supports the knight, as in the plan.', 'f4e5'],
    [42, 'El alfil se retira. ¿Dónde molesta más tu caballo?', 'The bishop retreats. Where does your knight hurt most?', { ask: true }],
    [43, 'En {c5}: el defensor de {g7} tiene que cambiarse.', 'On {c5}: the defender of {g7} has to trade itself off.', 'c5e6'],
    [47, 'Todas las piezas contra {f7}.', 'Every piece against {f7}.'],
    [52, 'Come en {c5} y se olvida de su rey. ¿Cómo acabas?', 'He takes on {c5} and forgets his king. How do you finish?', trap],
    [53, 'Abre todas las líneas. Aravindh se rindió.', 'It opens every line. Aravindh resigned.', 'f5g6'],
  ])
J('YgXy3hvN', source('YgXy3hvN'),
  'd4 Nf6 c4 e6 Nf3 d5 Nc3 Nbd7 cxd5 exd5 Bg5 c6 Qc2 Be7 e3 O-O Bd3 Re8 O-O Nf8 Rab1 Ne4 Bxe7 Qxe7 b4 a6 a4 Bf5 Rfc1 Nd7 b5 axb5 axb5 Ra3 Bxe4 dxe4 Nd2 c5 Nd5 Qg5 dxc5 Ne5 Nf4 Nf3+ Nxf3 exf3 Qb2 Ra4 g3 Bxb1 Qxb1 h5 c6 bxc6 bxc6 Qe5 h4 Ra7 Qd3 g6 Qd4 Ra5 c7 Qf5 e4 Qg4 Kh2 g5 Nd5 Rxd5 Qxd5 gxh4 Rg1 h3 Qf5 Rc8 Rc1 Kg7 Rc3 Qxf5 exf5 Kf6 Kxh3 Kxf5 Kh4 Ke4 Kxh5 Kd4 Rc6 Kd3 Kg4 Ke2 Rc2+ Kd3 Rc6 Ke2 Kf4 Kxf2 Rc2+ Ke1 Kxf3 Kd1 Rc5 Kd2 Ke4 Ke2 g4',
  'Alexander Riazantsev', 'Alexander Morozevich', ['Moscú', 'Moscow'], 2013, '1-0', ['Partida relámpago con el ataque de minorías: de {b4} y {b5} sale un peón que casi corona.', 'A blitz game with the minority attack: {b4} and {b5} produce a pawn that nearly queens.'], [
    [21, 'La posición principal de la guía.', 'The guide’s main position.', 'b2b4'],
    [23, 'Salta a {e4}: cambia alfiles.', 'The jump to {e4}: he trades bishops.'],
    [25, 'El plan se pone en marcha.', 'The plan starts rolling.', 'b4b5'],
    [31, 'El choque contra {c6}.', 'The clash against {c6}.', 'b5c6'],
    [42, 'Sus piezas se acercan a tu rey. ¿Con qué lo proteges?', 'His pieces close in on your king. How do you protect it?', { ask: true }],
    [43, 'El caballo vuelve a casa: cuida {g2} y {d3}, y sigue con un peón de más.', 'The knight comes home: it guards {g2} and {d3}, and he is still a pawn up.', 'f4d3'],
    [47, 'Le ataca la torre. Las piezas negras están sueltas.', 'He hits the rook. Black’s pieces are loose.', 'b2a3'],
    [55, 'Del ataque de minorías queda esto: un peón pasado.', 'This is what the minority attack leaves: a passed pawn.', 'c6c7'],
    [63, 'A un paso de coronar.', 'One step from queening.', 'c7c8'],
    [71, 'Retoma, y {c7} sigue atando a su torre.', 'He takes back, and {c7} still ties down the rook.', 'd5g5'],
    [107, 'Este también corre, y {c7} ata a su torre. Morozevich se rindió.', 'This one runs too, and {c7} ties down the rook. Morozevich resigned.', 'g4g5'],
  ])
J('3enEsQEz', source('3enEsQEz'),
  'd4 d5 c4 c6 Nc3 Nf6 cxd5 cxd5 Bf4 Nc6 e3 a6 Bd3 g6 h3 Bf5 Nf3 Bxd3 Qxd3 Bg7 O-O O-O Rfc1 e6 Na4 Ne4 Nc5 Nxc5 Rxc5 Qd7 Rac1 Rfc8 a3 Bf8 R5c2 f6 Nd2 Bd6 Bxd6 Qxd6 Nb3 Rc7 Na5 Rac8 Nxb7 Rxb7 Qxa6 Rbc7 b4 Qd7 Qb6 Qe8 b5 Nxd4 Rxc7 Ne2+ Kh1 Nxc1 Rxc8 Qxc8 Qc6 Qd8 b6 Kf7 Qc7+ Ke8 Qa7 d4 b7',
  'Vladimir Kramnik', 'Levon Aronian', ['Estambul', 'Istanbul'], 2012, '1-0', ['La Eslava del Cambio tiene fama de tablas. Kramnik entra por la columna c y gana.', 'The Exchange Slav is said to be a draw. Kramnik gets in through the c-file and wins.'], [
    [9, 'La posición de la guía, por otro orden.', 'The guide’s position, by another order.', 'f4b8'],
    [13, 'Contra {a6}, el alfil a {d3}.', 'Against {a6}, the bishop goes to {d3}.', 'd3f5'],
    [23, 'La única columna abierta: la quiere él.', 'The only open file: he wants it.', 'c1c2'],
    [27, 'El caballo, a la casilla que nadie puede echar.', 'The knight, to a square where nobody can kick it.', 'c5b7'],
    [42, '¿Cómo presionas {b7} y {c6} a la vez?', 'How do you press {b7} and {c6} at once?', { ask: true }],
    [43, 'El caballo al borde, por una vez: ataca los dos.', 'The knight on the edge, for once: it hits both.', 'a5b7'],
    [44, 'Lo cree todo defendido. ¿Ves el golpe?', 'He thinks everything is guarded. Can you see the blow?', { ask: true }],
    [45, '¡Caballo por dos peones! Detrás cae {a6}.', 'A knight for two pawns! {a6} falls next.', 'd3a6'],
    [49, 'Y ahora corren los peones pasados.', 'And now the passed pawns run.', 'b4b5'],
    [55, 'El peón y la columna: todo llega a la vez.', 'The pawn and the file: everything arrives at once.', 'c7c8'],
    [69, 'El peón corona. Aronian se rindió.', 'The pawn will queen. Aronian resigned.', 'b7b8'],
  ])

save(
  {
    id: 'cambio', eco: 'D35', color: 'white', start: 'd4 d5 c4 e6 Nc3', starts: ['d4 d5 c4 c6 cxd5'], reachFrom: 1,
    name: ['Gambito de Dama: Cambio', 'Queen’s Gambit: Exchange'],
    lead: ['Peón a {c4}, cambio en {d5} y un plan que sirve casi siempre: tus peones de la izquierda van a romper los suyos.', 'Pawn to {c4}, a trade on {d5} and a plan that nearly always works: your queenside pawns go and break theirs.'],
    honest: ['Sólida y con planes claros, pero no gana sola. Y tras {c4} el rival puede elegir entre muchas defensas: hay más que estudiar que en el Londres.', 'Solid, with clear plans, but it does not win by itself. And after {c4} your rival can choose among many defences: there is more to study than in the London.'],
  },
  [['cambio', 'El Cambio', 'The Exchange'], ['terceras', 'Otras defensas con {e6}', 'Other {e6} defences'], ['eslava', 'La Eslava: {c6}', 'The Slav: {c6}'], ['aceptado', 'El Aceptado: toma en {c4}', 'Accepted: takes on {c4}'], ['raras', 'Contragolpes en la segunda', 'Counter-strikes on move two'], ['indias', 'Las indias: {Nf6}', 'The Indians: {Nf6}'], ['primeras', 'Otras primeras jugadas', 'Other first moves']],
)
