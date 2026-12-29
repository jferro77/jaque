// Siciliana Taimanov (1.e4 c5 2.Cf3 e6 3.d4 cxd4 4.Cxd4 Cc6), con negras. node scripts/guides/taimanov.mjs
import { maker } from './maker.mjs'
import { notOpenE6 } from './sin-abierta-e6.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['QO', 'Q Qd2 Nf6 O-O-O Bb4'],
  ['Q', 'N Be3 Qc7'],
  ['EO', 'N Be2 Qc7 O-O Nf6'],
  ['XN', 'X Nc3 d5'],
  ['X', 'T Nxc6 bxc6'],
  ['N', 'T Nc3 a6'],
  ['B', 'T Nb5 d6'],
  ['EN', 'E Nc3 Bb4'],
  ['E', 'T Be3 Nf6'],
  ['C', 'T c4 Nf6'],
  ['T', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6'],
  ['O', 'e4 c5 Nf3 e6 Nc3 Nc6'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── 5.Cc3 a6 ──
S('principal', 1, 'nc3', 'La Taimanov, de principio a fin', 'The Taimanov, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['c5', 'La Siciliana: peleas por {d4} con un peón de lado.', 'The Sicilian: you fight for {d4} with a side pawn.', 'c5d4'],
  ['Nf3', 'Prepara {d4}.', 'They prepare {d4}.', 'f3d4'],
  ['e6', 'Abres paso al alfil y guardas {d5} para más tarde.', 'You open the way for the bishop and keep {d5} for later.', 'd7d5'],
  ['d4', 'Abre el centro: es la Siciliana abierta.', 'They open the centre: this is the Open Sicilian.', 'd4c5'],
  ['cxd4', 'Cambias tu peón de lado por uno central.', 'You trade a side pawn for a central one.'],
  ['Nxd4', 'Retoma con el caballo.', 'The knight takes back.', 'd4b5'],
  ['Nc6', 'La Taimanov: sacas el caballo y ya molestas al suyo.', 'The Taimanov: your knight comes out and bothers theirs at once.', 'c6d4'],
  ['Nc3', 'Defiende {e4}. Es lo más jugado.', 'They defend {e4}. The most played move.', 'c3e4'],
  ['a6', 'Cierras {b5} a sus piezas y preparas {b5} tú.', 'You close {b5} to their pieces and prepare {b5} yourself.', 'b7b5'],
  ['Be3', 'Refuerza {d4}.', 'They back up {d4}.', 'e3d4'],
  ['Qc7', 'La casilla de tu dama: vigila {e5} y la columna c.', 'Your queen’s square: it watches {e5} and the c-file.', 'c7e5'],
  ['Qd2', 'Prepara el enroque largo.', 'They prepare to castle long.', 'd2e3'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  ['O-O-O', 'Reyes en lados opuestos: toca correr.', 'Kings on opposite sides: a race begins.'],
  ['Bb4', 'Clavas al defensor de {e4}.', 'You pin the defender of {e4}.', 'b4c3'],
  ['f3', 'Lo refuerza.', 'They back it up.', 'f3e4'],
  ['Ne5', 'El caballo busca {c4}, junto a su rey.', 'The knight eyes {c4}, next to their king.', 'e5c4'],
  ['Nb3', 'Se aparta.', 'It steps aside.', 'b3c5'],
  ['b5', 'Tus peones avanzan y sujetan {c4} para el caballo.', 'Your pawns advance and support {c4} for the knight.', 'b5c4'],
])
S('qo-bd3', 2, 'nc3', '{Be3}, {Qd2}, enroque largo y {Bd3}', '{Be3}, {Qd2}, long castling and {Bd3}', 'QO f3 Ne5', [
  ['Bd3', 'Tapa {c4} y defiende {e4}.', 'It covers {c4} and defends {e4}.', 'd3e4'],
  ['b5', 'Avanzas igual. Luego, {Bb7}.', 'You advance all the same. {Bb7} comes next.', 'c8b7'],
])
S('q-f4', 2, 'nc3', '{Be3} y luego {f4}', '{Be3} and then {f4}', 'Q', [
  ['f4', 'Quiere {e5} y espacio.', 'They want {e5} and space.', 'f4e5'],
  ['b5', 'Ganas sitio en el otro lado.', 'You gain room on the other side.', 'c8b7'],
  'Nxc6',
  ['Qxc6', 'Con la dama: ataca {e4}, y {Bb7} la ayudará.', 'With the queen: it hits {e4}, and {Bb7} will help.', 'c6e4'],
])
S('q-qd2-f4', 3, 'nc3', '{Be3}, {Qd2} y {f4}', '{Be3}, {Qd2} and {f4}', 'Q Qd2 Nf6', [
  ['f4', 'Avanza antes de enrocar.', 'They push before castling.', 'f4e5'],
  ['Bb4', 'Contra {e4}, que ahora ningún peón defiende.', 'Against {e4}, which no pawn can defend now.', 'b4c3'],
])
S('q-qd2-f3', 2, 'nc3', '{Be3}, {Qd2} y {f3}', '{Be3}, {Qd2} and {f3}', 'Q Qd2 Nf6', [
  ['f3', 'Sujeta {e4}.', 'They hold {e4}.', 'f3e4'],
  ['Bb4', 'Clavas y preparas {d5}.', 'You pin and prepare {d5}.', 'd7d5'],
])
S('q-be2', 1, 'nc3', '{Be3} y luego {Be2}', '{Be3} and then {Be2}', 'Q', [
  ['Be2', 'Quiere enrocar corto.', 'They want to castle short.'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  'O-O',
  ['Bb4', 'Atacas al defensor de {e4}.', 'You hit the defender of {e4}.', 'b4c3'],
  ['f3', 'Refuerza {e4}.', 'They back up {e4}.', 'f3e4'],
  ['O-O', 'Rey a salvo. Ahora, {d5}.', 'King safe. Now {d5}.', 'd7d5'],
])
S('q-be2-nxc6', 2, 'nc3', '{Be3}, {Be2}, enroque y cambio', '{Be3}, {Be2}, castling and a trade', 'Q Be2 Nf6 O-O Bb4', [
  ['Nxc6', 'Cambia para quitarte el caballo.', 'They trade off your knight.', 'c6e5'],
  ['bxc6', 'Con el peón b: apoya {d5}.', 'With the b-pawn: it supports {d5}.', 'c6d5'],
])
S('q-be2-na4', 3, 'nc3', '{Be3}, {Be2}, enroque y {Na4}', '{Be3}, {Be2}, castling and {Na4}', 'Q Be2 Nf6 O-O Bb4', [
  ['Na4', 'Va a {b6} y olvida {e4}.', 'It heads for {b6} and forgets {e4}.', 'a4b6'],
  ['Be7', 'Te guardas el alfil. Si {Nxc6}, retomas con el peón b.', 'You keep the bishop. On {Nxc6}, the b-pawn takes back.', 'b7c6'],
])
S('q-bd3', 1, 'nc3', '{Be3} y luego {Bd3}', '{Be3} and then {Bd3}', 'Q', [
  ['Bd3', 'Defiende {e4}.', 'They defend {e4}.', 'd3e4'],
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
  'O-O',
  ['Ne5', 'Atacas el alfil. {Neg4} también está en el aire.', 'You hit the bishop. {Neg4} is in the air too.', 'e5d3'],
])
S('q-a3', 2, 'nc3', '{Be3} y luego {a3}', '{Be3} and then {a3}', 'Q', [
  ['a3', 'Te quita {Bb4}.', 'They take {Bb4} away.', 'b2b4'],
  ['Nf6', 'Desarrollas. Luego, {Be7} y {b5}.', 'You develop. {Be7} and {b5} come next.', 'f6e4'],
])
S('q-bc4', 3, 'nc3', '{Be3} y luego {Bc4}', '{Be3} and then {Bc4}', 'Q', [
  ['Bc4', 'Se pone a tiro de {b5}.', 'It steps into {b5}.', 'c4e6'],
  ['b5', 'Lo echas ganando espacio.', 'You kick it and gain space.', 'b5c4'],
])
S('q-nxc6', 2, 'nc3', '{Be3} y cambia en {c6}', '{Be3} and trades on {c6}', 'Q', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6b8'],
  ['bxc6', 'Con el peón b: más centro.', 'With the b-pawn: more centre.', 'c6d5'],
])
S('eo-be3', 1, 'nc3', '{Be2} y enroque', '{Be2} and castling', 'N', [
  ['Be2', 'Tranquilo y sólido.', 'Quiet and solid.'],
  ['Qc7', 'La dama, a su casilla.', 'The queen takes its square.', 'c7e5'],
  'O-O',
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  ['Be3', 'Refuerza {d4}.', 'They back up {d4}.', 'e3d4'],
  ['Bb4', 'Atacas al defensor de {e4}.', 'You hit the defender of {e4}.', 'b4c3'],
])
S('eo-kh1', 2, 'nc3', '{Be2}, enroque y {Kh1}', '{Be2}, castling and {Kh1}', 'EO', [
  ['Kh1', 'Aparta el rey y deja {d4} sin refuerzo.', 'The king steps aside and {d4} gets no support.'],
  ['Nxd4', 'Cambias, y tu alfil ganará un turno contra la dama.', 'You trade, and your bishop will gain a move on the queen.', 'f8c5'],
  'Qxd4',
  ['Bc5', 'Bien colocado y con ganancia de tiempo.', 'Well placed, and with tempo.', 'c5d4'],
])
S('eo-f4', 2, 'nc3', '{Be2}, enroque y {f4}: error', '{Be2}, castling and {f4}: a mistake', 'EO', [
  ['f4', 'Abre la diagonal de su rey.', 'It opens the diagonal to their king.', 'f4e5'],
  ['Nxd4', 'Tomas… y mira qué pasa si retoma.', 'You take… and see what happens if they take back.', 'd4e2'],
  'Qxd4',
  ['Bc5', '¡Dama clavada! Detrás está su rey en {g1}.', 'The queen is pinned! Their king on {g1} is behind it.', 'c5d4'],
], bad)
S('eo-nxc6', 2, 'nc3', '{Be2}, enroque y cambio', '{Be2}, castling and a trade', 'EO', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6b8'],
  ['bxc6', 'Con el peón b: apoya {d5}.', 'With the b-pawn: it supports {d5}.', 'c6d5'],
])
S('nx-bd3', 1, 'nc3', '{Nc3} y cambia en {c6}', '{Nc3} and trades on {c6}', 'N', [
  ['Nxc6', 'Cambia caballos.', 'They trade knights.', 'c6d8'],
  ['bxc6', 'Siempre con el peón b: hacia el centro.', 'Always with the b-pawn: towards the centre.', 'c6d5'],
  'Bd3',
  ['d5', 'Tu centro ya está hecho.', 'Your centre is built.', 'd5e4'],
  'O-O',
  ['Nf6', 'Presionas {e4}. Luego, {Be7} y enroque.', 'You press {e4}. {Be7} and castling come next.', 'f6e4'],
])
S('nx-e5', 2, 'nc3', '{Nc3}, cambia y {e5}', '{Nc3}, trades and {e5}', 'N Nxc6 bxc6', [
  ['e5', 'Le quita {f6} a tu caballo.', 'They take {f6} from your knight.', 'e5f6'],
  ['Qc7', 'Atacas el peón.', 'You hit the pawn.', 'c7e5'],
])
S('n-bd3', 1, 'nc3', '{Nc3} y {Bd3}: pierde el caballo', '{Nc3} and {Bd3}: the knight drops', 'N', [
  ['Bd3', 'Su alfil tapa a la dama.', 'The bishop blocks the queen.', 'd3e4'],
  ['Nxd4', 'Nadie lo defendía. Caballo gratis.', 'Nobody defended it. A free knight.', 'd4c2'],
], bad)
S('n-bc4', 1, 'nc3', '{Nc3} y {Bc4}', '{Nc3} and {Bc4}', 'N', [
  ['Bc4', 'Mira a {e6}.', 'It eyes {e6}.', 'c4e6'],
  ['Qc7', 'Atacas el alfil a través de tu caballo.', 'Your queen lines up with the bishop behind your knight.', 'c7e5'],
  'Bb3',
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
])
S('n-bc4-nxc6', 2, 'nc3', '{Nc3}, {Bc4} y cambia', '{Nc3}, {Bc4} and trades', 'N Bc4 Qc7', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6b8'],
  ['dxc6', 'Aquí, con el peón d: tu dama impide el cambio de damas y tu alfil se abre.', 'Here, with the d-pawn: the queens stay on and your bishop is freed.', 'e6e5'],
])
S('n-g3', 2, 'nc3', '{Nc3} y {g3}', '{Nc3} and {g3}', 'N', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Qc7', 'La dama, a su casilla.', 'The queen takes its square.', 'c7e5'],
  'Bg2',
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
])
S('n-f4', 2, 'nc3', '{Nc3} y {f4}', '{Nc3} and {f4}', 'N', [
  ['f4', 'Quiere {e5}.', 'They want {e5}.', 'f4e5'],
  ['Qc7', 'Vigilas {e5} y atacas {f4}.', 'You watch {e5} and hit {f4}.', 'c7f4'],
])
S('n-a3', 2, 'nc3', '{Nc3} y {a3}', '{Nc3} and {a3}', 'N', [
  ['a3', 'Evita {Bb4}.', 'They stop {Bb4}.', 'b2b4'],
  ['Qc7', 'La dama, a su casilla.', 'The queen takes its square.', 'c7e5'],
])
S('n-nf3', 3, 'nc3', '{Nc3} y el caballo vuelve', '{Nc3} and the knight goes back', 'N', [
  ['Nf3', 'Evita el cambio.', 'They avoid the trade.', 'f3e5'],
  ['Qc7', 'Vigilas {e5}.', 'You watch {e5}.', 'c7e5'],
])
S('n-nb3', 3, 'nc3', '{Nc3} y el caballo se va a {b3}', '{Nc3} and the knight goes to {b3}', 'N', [
  ['Nb3', 'Evita el cambio.', 'They avoid the trade.', 'b3c5'],
  ['Qc7', 'Lo de siempre.', 'The usual.', 'c7e5'],
])
S('n-bg5', 2, 'nc3', '{Nc3} y {Bg5}: regala el alfil', '{Nc3} and {Bg5}: gives the bishop away', 'N', [
  ['Bg5', 'No ve a tu dama.', 'They do not see your queen.', 'g5d8'],
  ['Qxg5', 'Alfil gratis: con {e6} jugado, tu dama vigila {g5}.', 'A free bishop: with {e6} played, your queen guards {g5}.', 'g5g2'],
], bad)

S('nx-exd5', 1, 'nc3', '{Nc3}, cambia en {c6} y en {d5}', '{Nc3}, trades on {c6} and on {d5}', 'N Nxc6 bxc6 Bd3 d5', [
  ['exd5', 'Sigue cambiando.', 'They keep trading.', 'd5e6'],
  ['cxd5', 'Con el peón c: tus peones del centro quedan juntos.', 'With the c-pawn: your central pawns stay together.', 'd5d4'],
])
S('nx-bc4', 2, 'nc3', '{Nc3}, cambia y {Bc4}', '{Nc3}, trades and {Bc4}', 'N Nxc6 bxc6', [
  ['Bc4', 'Intenta frenar {d5}.', 'They try to stop {d5}.', 'c4e6'],
  ['d5', 'No lo frena: atacas el alfil.', 'It does not stop it: you hit the bishop.', 'd5c4'],
])
S('nx-be3', 3, 'nc3', '{Nc3}, cambia y {Be3}', '{Nc3}, trades and {Be3}', 'N Nxc6 bxc6', [
  ['Be3', 'Desarrolla.', 'They develop.', 'e3c5'],
  ['d5', 'El centro.', 'The centre.', 'd5e4'],
])
S('nx-bf4', 3, 'nc3', '{Nc3}, cambia y {Bf4}', '{Nc3}, trades and {Bf4}', 'N Nxc6 bxc6', [
  ['Bf4', 'Mira a {b8}.', 'It eyes {b8}.', 'f4b8'],
  ['d5', 'El centro.', 'The centre.', 'd5e4'],
])
S('n-bf4', 3, 'nc3', '{Nc3} y {Bf4}', '{Nc3} and {Bf4}', 'N', [
  ['Bf4', 'Busca la casilla {d6}.', 'They aim for the {d6} square.', 'f4d6'],
  ['d6', 'La cierras. {e5} podrá atacar el alfil.', 'You close it. {e5} may hit the bishop.', 'e6e5'],
])
S('q-f3', 2, 'nc3', '{Be3} y luego {f3}', '{Be3} and then {f3}', 'Q', [
  ['f3', 'Refuerza {e4}.', 'They back up {e4}.', 'f3e4'],
  ['Nf6', 'Desarrollas. {Bb4} y {d5} vienen después.', 'You develop. {Bb4} and {d5} come next.', 'd7d5'],
])
S('cambio-exd5', 1, 'nxc6', 'Cambia en {c6}, {Bd3} y cambia en {d5}', 'Trades on {c6}, {Bd3} and trades on {d5}', 'X Bd3 d5', [
  ['exd5', 'Sigue cambiando.', 'They keep trading.', 'd5e6'],
  ['cxd5', 'Con el peón c: tus peones del centro quedan juntos.', 'With the c-pawn: your central pawns stay together.', 'd5d4'],
])
// ── 5.Cxc6 ──
S('cambio-bd3', 1, 'nxc6', 'Cambia en {c6} enseguida', 'Trades on {c6} at once', 'T', [
  ['Nxc6', 'Muy habitual entre aficionados, y te ayuda.', 'Very common among club players, and it helps you.', 'c6d8'],
  ['bxc6', 'Con el peón b, hacia el centro: ahora puedes hacer {d5}.', 'With the b-pawn, towards the centre: now you can play {d5}.', 'c6d5'],
  ['Bd3', 'Defiende {e4}.', 'They defend {e4}.', 'd3e4'],
  ['d5', 'Centro para ti.', 'The centre is yours.', 'd5e4'],
  'O-O',
  ['Nf6', 'Presionas {e4}.', 'You press {e4}.', 'f6e4'],
])
S('cambio-nc3-exd5', 1, 'nxc6', 'Cambia en {c6} y en {d5}', 'Trades on {c6} and on {d5}', 'X', [
  ['Nc3', 'Defiende {e4}.', 'They defend {e4}.', 'c3e4'],
  ['d5', 'Igual: ocupas el centro.', 'The same: you take the centre.', 'd5e4'],
  'exd5',
  ['cxd5', 'Retomas con el peón c. Tu centro es móvil y fuerte.', 'The c-pawn takes back. Your centre is mobile and strong.', 'd5d4'],
  'Bb5+',
  ['Bd7', 'Tapas ofreciendo el cambio.', 'You block and offer the trade.', 'd7b5'],
  'Qe2',
  ['Nf6', 'Desarrollas. {Be7} y enroque.', 'You develop. {Be7} and castling come next.', 'f6d5'],
])
S('cambio-nc3-exd5-bxd7', 2, 'nxc6', 'Cambia todo: {c6}, {d5} y {d7}', 'Trades everything: {c6}, {d5} and {d7}', 'XN exd5 cxd5 Bb5+ Bd7', [
  ['Bxd7+', 'Sigue cambiando.', 'They keep trading.', 'd7e8'],
  ['Qxd7', 'Retomas: tienes más centro y todo listo.', 'You take back: more centre, and everything is ready.', 'd7d5'],
])
S('cambio-nc3-bd3', 2, 'nxc6', 'Cambia en {c6}, {Nc3} y {Bd3}', 'Trades on {c6}, {Nc3} and {Bd3}', 'XN', [
  ['Bd3', 'Sostiene {e4}.', 'They hold {e4}.', 'd3e4'],
  ['Nf6', 'Lo atacas otra vez.', 'You hit it again.', 'f6e4'],
])
S('cambio-nc3-e5', 2, 'nxc6', 'Cambia en {c6}, {Nc3} y {e5}', 'Trades on {c6}, {Nc3} and {e5}', 'XN', [
  ['e5', 'Cierra el centro.', 'They close the centre.', 'e5d6'],
  ['Ne7', 'El caballo irá a {f5} o {g6}. Luego, {c5}.', 'The knight goes to {f5} or {g6}. {c5} comes next.', 'e7g6'],
])
S('cambio-nc3-be3', 3, 'nxc6', 'Cambia en {c6}, {Nc3} y {Be3}', 'Trades on {c6}, {Nc3} and {Be3}', 'XN', [
  ['Be3', 'Desarrolla.', 'They develop.', 'e3c5'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
])
S('cambio-nc3-bf4', 3, 'nxc6', 'Cambia en {c6}, {Nc3} y {Bf4}', 'Trades on {c6}, {Nc3} and {Bf4}', 'XN', [
  ['Bf4', 'Mira a {b8}.', 'It eyes {b8}.', 'f4b8'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
])
S('cambio-e5', 1, 'nxc6', 'Cambia en {c6} y {e5}: pierde el peón', 'Trades on {c6} and {e5}: the pawn falls', 'X', [
  ['e5', 'Avanza un peón sin defensa.', 'They push an undefended pawn.', 'e5d6'],
  ['Qa5+', 'Jaque y peón: el golpe típico de estas Sicilianas.', 'Check and pawn: the typical shot of these Sicilians.', 'a5e5'],
  'Nc3',
  ['Qxe5+', 'Un peón de más.', 'A pawn up.', 'e5c3'],
], bad)
S('cambio-bc4', 2, 'nxc6', 'Cambia en {c6} y {Bc4}', 'Trades on {c6} and {Bc4}', 'X', [
  ['Bc4', 'Se pone delante de {d5}.', 'It stands in the way of {d5}.', 'c4e6'],
  ['d5', 'Lo atacas.', 'You hit it.', 'd5c4'],
])
S('cambio-be3', 3, 'nxc6', 'Cambia en {c6} y {Be3}', 'Trades on {c6} and {Be3}', 'X', [
  ['Be3', 'Deja {e4} suelto.', 'They leave {e4} loose.', 'e3c5'],
  ['d5', 'El centro.', 'The centre.', 'd5e4'],
])
S('cambio-be2', 3, 'nxc6', 'Cambia en {c6} y {Be2}', 'Trades on {c6} and {Be2}', 'X', [
  ['Be2', 'Muy modesto.', 'Very modest.'],
  ['d5', 'El centro.', 'The centre.', 'd5e4'],
])
S('cambio-c4', 3, 'nxc6', 'Cambia en {c6} y {c4}', 'Trades on {c6} and {c4}', 'X', [
  ['c4', 'Frena {d5}.', 'It holds {d5} back.', 'c4d5'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  'Nc3',
  ['Bb4', 'Clavas al defensor.', 'You pin the defender.', 'b4c3'],
])

// ── Otras quintas ──
S('b-n1c3', 1, 'otras', 'Salta a {b5}: {N1c3}', 'Jumps to {b5}: {N1c3}', 'T', [
  ['Nb5', 'Amenaza jaque en {d6}.', 'They threaten a check on {d6}.', 'b5d6'],
  ['d6', 'Tapas {d6}. Ahora {a6} lo echará.', 'You cover {d6}. Now {a6} will kick it.', 'a7a6'],
  ['N1c3', 'El otro caballo lo apoya.', 'The other knight backs it up.', 'c3b5'],
  ['a6', 'Fuera.', 'Off you go.', 'a6b5'],
  ['Na3', 'Al borde.', 'To the rim.', 'a3c4'],
  ['b5', 'Le quitas {c4}: ese caballo se queda sin trabajo.', 'You take {c4} away: that knight is out of work.', 'b5c4'],
])
S('b-c4', 1, 'otras', 'Salta a {b5}: {c4}', 'Jumps to {b5}: {c4}', 'B', [
  ['c4', 'Toma espacio y frena {d5}.', 'They take space and hold {d5} back.', 'c4d5'],
  ['Nf6', 'Atacas {e4} antes de echar al caballo.', 'You hit {e4} before kicking the knight.', 'f6e4'],
  'N1c3',
  ['a6', 'Ahora sí.', 'Now it is time.', 'a6b5'],
  'Na3',
  ['Be7', 'Luego, enroque, {b6} y {Bb7}: el erizo.', 'Castling, {b6} and {Bb7} come next: the hedgehog.', 'b7b6'],
])
S('b-bf4', 1, 'otras', 'Salta a {b5}: {Bf4}', 'Jumps to {b5}: {Bf4}', 'B', [
  ['Bf4', 'Ataca {d6} dos veces.', 'They hit {d6} twice.', 'f4d6'],
  ['e5', 'Tapas atacando el alfil.', 'You block and hit the bishop.', 'e5f4'],
  'Be3',
  ['a6', 'Y ahora, el caballo.', 'And now, the knight.', 'a6b5'],
])
S('t-be3', 1, 'otras', '{Be3} y luego {Nc3}', '{Be3} and then {Nc3}', 'T', [
  ['Be3', 'Refuerza {d4} y deja {e4} solo.', 'They back up {d4} and leave {e4} alone.', 'e3d4'],
  ['Nf6', 'Lo atacas enseguida.', 'You hit it at once.', 'f6e4'],
  ['Nc3', 'Lo defiende.', 'They defend it.', 'c3e4'],
  ['Bb4', 'Clavas al defensor: {Nxe4} es una amenaza de verdad.', 'You pin the defender: {Nxe4} is a real threat.', 'b4c3'],
  'Bd3',
  ['d5', 'Golpeas {e4} otra vez.', 'You hit {e4} once more.', 'd5e4'],
])
S('en-be2', 2, 'otras', '{Be3}, {Nc3} y {Be2}: pierde {e4}', '{Be3}, {Nc3} and {Be2}: {e4} falls', 'EN', [
  ['Be2', 'No ha visto la amenaza.', 'They missed the threat.'],
  ['Nxe4', 'El caballo de {c3} está clavado: peón gratis.', 'The {c3} knight is pinned: a free pawn.', 'e4c3'],
], bad)
S('en-qd2', 2, 'otras', '{Be3}, {Nc3} y {Qd2}: pierde {e4}', '{Be3}, {Nc3} and {Qd2}: {e4} falls', 'EN', [
  ['Qd2', 'Apoya {c3}, pero no defiende {e4}.', 'They back up {c3} but do not defend {e4}.', 'd2c3'],
  ['Nxe4', 'Peón, y atacas la dama.', 'A pawn, and you hit the queen.', 'e4d2'],
], bad)
S('en-nxc6', 2, 'otras', '{Be3}, {Nc3} y cambia', '{Be3}, {Nc3} and trades', 'EN', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6d8'],
  ['bxc6', 'Con el peón b, y {e4} sigue atacado.', 'With the b-pawn, and {e4} is still hit.', 'f6e4'],
])
S('en-f3', 3, 'otras', '{Be3}, {Nc3} y {f3}', '{Be3}, {Nc3} and {f3}', 'EN', [
  ['f3', 'Refuerza {e4}.', 'They back up {e4}.', 'f3e4'],
  ['d5', 'Golpeas en el centro.', 'You strike in the centre.', 'd5e4'],
])
S('e-nxc6', 2, 'otras', '{Be3} sin {Nc3}, y cambia', '{Be3} without {Nc3}, and trades', 'E', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6d8'],
  ['bxc6', 'Con el peón b.', 'With the b-pawn.', 'c6d5'],
])
S('e-bd3', 3, 'otras', '{Be3} sin {Nc3}, y {Bd3}', '{Be3} without {Nc3}, and {Bd3}', 'E', [
  ['Bd3', 'Defiende {e4}.', 'They defend {e4}.', 'd3e4'],
  ['d5', 'Vuelves a atacarlo.', 'You hit it again.', 'd5e4'],
])
S('e-f3', 3, 'otras', '{Be3} sin {Nc3}, y {f3}', '{Be3} without {Nc3}, and {f3}', 'E', [
  ['f3', 'Refuerza {e4}.', 'They back up {e4}.', 'f3e4'],
  ['d5', 'Golpeas en el centro.', 'You strike in the centre.', 'd5e4'],
])
S('t-bc4', 1, 'otras', '{Bc4} y luego {Nc3}', '{Bc4} and then {Nc3}', 'T', [
  ['Bc4', 'Choca con {e6}.', 'It runs into {e6}.', 'c4e6'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  ['Nc3', 'Lo defiende.', 'They defend it.', 'c3e4'],
  ['Qc7', 'Miras a {c4} y a {e5}.', 'You eye {c4} and {e5}.', 'c7e5'],
])
S('t-bc4-e5', 2, 'otras', '{Bc4} y {e5}: pierde el peón', '{Bc4} and {e5}: the pawn falls', 'T Bc4 Nf6', [
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['Nxe5', 'Tomas, y atacas también el alfil.', 'You take, and hit the bishop too.', 'e5c4'],
], bad)
S('t-bc4-bg5', 2, 'otras', '{Bc4} y {Bg5}: pierde el alfil', '{Bc4} and {Bg5}: the bishop falls', 'T Bc4 Nf6', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Qa5+', 'Jaque y alfil: la dama ve también {g5}.', 'Check and bishop: the queen sees {g5} too.', 'a5g5'],
], bad)
S('t-bc4-nxc6', 2, 'otras', '{Bc4} y cambia en {c6}', '{Bc4} and trades on {c6}', 'T Bc4 Nf6', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6d8'],
  ['bxc6', 'Con el peón b. {d5} atacará el alfil.', 'With the b-pawn. {d5} will hit the bishop.', 'd7d5'],
])
S('t-c4', 2, 'otras', '{c4}: espacio', '{c4}: space', 'T', [
  ['c4', 'Frena {d5}.', 'It holds {d5} back.', 'c4d5'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  'Nc3',
  ['Bb4', 'Clavas al defensor. Contra {c4} hay que ir deprisa.', 'You pin the defender. Against {c4}, be quick.', 'b4c3'],
  'Nxc6',
  ['bxc6', 'Con el peón b. {e4} sigue atacado.', 'With the b-pawn. {e4} is still under attack.', 'f6e4'],
])
S('c-nc3-f3', 3, 'otras', '{c4}, {Nc3} y {f3}', '{c4}, {Nc3} and {f3}', 'C Nc3 Bb4', [
  ['f3', 'Refuerza {e4}.', 'They back up {e4}.', 'f3e4'],
  ['d5', 'Abres el centro: {f3} ha debilitado a su rey.', 'You open the centre: {f3} has weakened their king.', 'd5e4'],
])
S('c-nxc6', 3, 'otras', '{c4} y cambia en {c6}', '{c4} and trades on {c6}', 'C', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6d8'],
  ['bxc6', 'Con el peón b, y atacas {e4}.', 'With the b-pawn, and you hit {e4}.', 'f6e4'],
])
S('t-nf3', 2, 'otras', 'El caballo vuelve a {f3}', 'The knight goes back to {f3}', 'T', [
  ['Nf3', 'Una vuelta voluntaria.', 'A voluntary retreat.', 'f3e5'],
  ['Nf6', 'Vas por delante. Atacas {e4}.', 'You are ahead. You hit {e4}.', 'f6e4'],
  'Nc3',
  ['Bb4', 'Clavas al defensor de {e4}.', 'You pin the defender of {e4}.', 'b4c3'],
])
S('t-nb3', 3, 'otras', 'El caballo se va a {b3}', 'The knight goes to {b3}', 'T', [
  ['Nb3', 'Evita el cambio.', 'They avoid the trade.', 'b3c5'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
])
S('t-bb5', 2, 'otras', '{Bb5}: ataca tu caballo', '{Bb5}: hits your knight', 'T', [
  ['Bb5', 'Ataca tu caballo.', 'They hit your knight.', 'b5c6'],
  ['Qc7', 'Lo defiendes. {a6} lo echará.', 'You defend it. {a6} will kick the bishop.', 'a7a6'],
])
S('t-c3', 3, 'otras', '{c3}, muy prudente', '{c3}, very careful', 'T', [
  ['c3', 'Refuerza {d4} y deja {e4} solo.', 'They back up {d4} and leave {e4} alone.', 'c3d4'],
  ['Nf6', 'Lo atacas.', 'You hit it.', 'f6e4'],
])
S('t-be2', 3, 'otras', '{Be2}, sin mirar {d4}', '{Be2}, not looking at {d4}', 'T', [
  ['Be2', 'Desarrolla.', 'They develop.'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
])
S('t-g3', 3, 'otras', '{g3} enseguida', '{g3} at once', 'T', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
])
S('t-bg5', 2, 'otras', '{Bg5}: regala el alfil', '{Bg5}: gives the bishop away', 'T', [
  ['Bg5', 'Ataca tu dama… que también lo ataca a él.', 'They hit your queen… which hits back.', 'g5d8'],
  ['Qxg5', 'Alfil gratis.', 'A free bishop.', 'g5g2'],
], bad)
S('t-bf4', 3, 'otras', '{Bf4}: mira a {d6}', '{Bf4}: eyes {d6}', 'T', [
  ['Bf4', 'Busca {Nb5} y la casilla {d6}.', 'They aim for {Nb5} and the {d6} square.', 'd4b5'],
  ['d6', 'La cierras a tiempo.', 'You close it in time.', 'e6e5'],
])

// ── No entra en la abierta ──
S('trasp-d4', 1, 'noabre', '{d4} primero y {Nf3} después', '{d4} first and {Nf3} later', 'e4 c5 d4 cxd4', [
  ['Nf3', 'Llega a la abierta por otro camino.', 'The Open Sicilian by another road.', 'f3d4'],
  ['e6', 'Tu jugada de siempre.', 'Your usual move.', 'd7d5'],
  'Nxd4',
  ['Nc6', 'Y ya estás en la Taimanov.', 'And you are in the Taimanov.', 'c6d4'],
])
notOpenE6(api, 'Nc6')
S('o-nf3', 1, 'cerrada', '{Nc3} y {Nf3}: la abierta con otro orden', '{Nc3} and {Nf3}: the open by another order', 'e4 c5 Nc3 e6', [
  ['Nf3', 'Todavía puede jugar {d4}.', 'They can still play {d4}.', 'f3d4'],
  ['Nc6', 'La jugada de la Taimanov, también aquí.', 'The Taimanov move, here too.', 'c6d4'],
  'd4',
  ['cxd4', 'Tomas.', 'You take.'],
  'Nxd4',
  ['a6', 'La posición principal de la guía.', 'The main position of this guide.', 'b7b5'],
])
S('o-bc4', 1, 'cerrada', '{Nf3}, {Nc3} y {Bc4}', '{Nf3}, {Nc3} and {Bc4}', 'e4 c5 Nf3 e6', [
  ['Nc3', 'Un orden distinto.', 'A different order.', 'c3d5'],
  ['Nc6', 'Vigilas {d4}.', 'You watch {d4}.', 'c6d4'],
  ['Bc4', 'Choca con {e6}.', 'It runs into {e6}.', 'c4e6'],
  ['a6', 'Preparas {b5}, que gana espacio atacándolo.', 'You prepare {b5}, which gains space by hitting it.', 'b7b5'],
  'O-O',
  ['b5', 'Adelante.', 'Forward.', 'b5c4'],
])
S('o-bb5', 2, 'cerrada', '{Nf3}, {Nc3} y {Bb5}', '{Nf3}, {Nc3} and {Bb5}', 'O', [
  ['Bb5', 'Quiere cambiar en {c6} y estropear tus peones.', 'They want to trade on {c6} and spoil your pawns.', 'b5c6'],
  ['Nge7', 'Así retomarás con el caballo.', 'Now you can take back with the knight.', 'e7c6'],
])
S('o-d3', 2, 'cerrada', '{Nf3}, {Nc3} y {d3}', '{Nf3}, {Nc3} and {d3}', 'O', [
  ['d3', 'No abre.', 'They do not open.', 'd3e4'],
  ['d5', 'Pues el centro es tuyo.', 'Then the centre is yours.', 'd5e4'],
])
S('o-e5', 3, 'cerrada', '{Nf3}, {Nc3} y {e5}', '{Nf3}, {Nc3} and {e5}', 'O', [
  ['e5', 'Avanza.', 'They push.', 'e5d6'],
  ['d6', 'Lo cambias enseguida.', 'You trade it off at once.', 'd6e5'],
])
S('o-a3', 3, 'cerrada', '{Nf3}, {Nc3} y {a3}', '{Nf3}, {Nc3} and {a3}', 'O', [
  ['a3', 'Una jugada lenta.', 'A slow move.', 'b2b4'],
  ['d5', 'Aprovechas para ocupar el centro.', 'You use it to take the centre.', 'd5e4'],
])
S('o-be2', 3, 'cerrada', '{Nf3}, {Nc3} y {Be2}', '{Nf3}, {Nc3} and {Be2}', 'O', [
  ['Be2', 'Tranquilo.', 'Quiet.'],
  ['d5', 'Ocupas el centro.', 'You take the centre.', 'd5e4'],
])
S('o-g3', 3, 'cerrada', '{Nf3}, {Nc3} y {g3}', '{Nf3}, {Nc3} and {g3}', 'O', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['d5', 'Antes de que llegue.', 'Before it gets there.', 'd5e4'],
])

// ── ¿Y ahora qué? ──
P('plan-carrera', 1, 'Reyes en lados opuestos: abre líneas', 'Opposite castling: open lines', 'QO f3 Ne5 Nb3 b5', [
  ['Bb7', 'Alfil contra {e4}.', 'Bishop against {e4}.'],
  ['Rc8', 'La torre, frente a su rey.', 'The rook faces their king.'],
  ['Nc4', 'El caballo entra al lado del rey.', 'The knight lands next to the king.'],
  ['O-O', 'Enroca cuando ya mandas en el otro lado.', 'Castle once you rule the other side.'],
], 'Aquí cuentan los turnos: ataca antes que él y no pierdas jugadas.', 'Moves are what counts here: attack first and waste nothing.')
P('plan-centro', 1, 'Con peones en {c6} y {d5}: termina de salir', 'With pawns on {c6} and {d5}: finish developing', 'X Bd3 d5 O-O Nf6', [
  ['Be7', 'Alfil fuera.', 'Bishop out.'],
  ['O-O', 'Enroque.', 'Castle.'],
  ['c5', 'Ganas espacio.', 'You gain space.'],
  ['Bb7', 'Presionas la diagonal larga.', 'You press the long diagonal.'],
], 'Tus peones centrales mandan. La columna b es para tu torre.', 'Your central pawns rule. The b-file belongs to your rook.')
P('plan-corto', 2, 'Los dos enrocan corto: prepara {d5}', 'Both castle short: prepare {d5}', 'Q Be2 Nf6 O-O Bb4 f3 O-O', [
  ['d5', 'La ruptura de siempre.', 'The usual break.'],
  ['Rd8', 'La torre la apoya.', 'The rook supports it.'],
  ['Bd6', 'El alfil vuelve a mirar a {h2}.', 'The bishop turns towards {h2}.'],
], 'Con {d5} jugado sin perder nada, ya has igualado.', 'Once you get {d5} in without losing anything, you are equal.')

// ── Lo que no debes hacer ──
V('a6-nb5', 1, 'Echar el caballo de {b5} demasiado pronto', 'Kicking the {b5} knight too soon', 'T Nb5', 'a6', 'Nd6+', 'Entra en {d6} con jaque y pierdes tu mejor alfil.', 'It lands on {d6} with check, and you lose your best bishop.', 'd6', 'Primero cierras {d6}. Después, {a6}.', 'First you close {d6}. Then {a6}.')
V('b5-pronto', 2, 'Avanzar {b5} antes de {Qc7}', 'Pushing {b5} before {Qc7}', 'N Be3', 'b5', 'Nxc6 dxc6 Qxd8+', 'Con {b5} jugado ya no puedes retomar con el peón b.', 'With {b5} played, the b-pawn can no longer take back.', 'Qc7', 'La dama primero. {b5} tendrá su momento.', 'The queen first. {b5} will have its moment.')
V('bb4-pronto', 2, 'Clavar con {Bb4} antes de {Nf6}', 'Pinning with {Bb4} before {Nf6}', 'N Be3', 'Bb4', 'Nxc6 bxc6 Qd4', 'Su dama ataca {b4} y {g7} a la vez.', 'Their queen hits {b4} and {g7} at once.', 'Qc7', 'Dama y caballo primero. El alfil, después.', 'Queen and knight first. The bishop comes later.')

// ── Partidas comentadas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('nS4vOk6j', source('nS4vOk6j'),
  'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6 Qd2 Nf6 O-O-O Bb4 f3 Ne5 Nb3 b5 Kb1 Be7 Qf2 Bb7 Bb6 Qb8 Bd4 d6 g4 b4 Na4 Nxf3 Qxf3 Bxe4 Qh3 Bxh1 g5 Ne4 g6 f6 Qxe6 Ng5 Qe3 hxg6 Nb6 Ra7 Bd3 Rxh2 Bxg6+ Kf8 Nc5 Bc6 Ne6+ Nxe6 Qxe6 Be8 Bd3 Rc7 Re1 Qd8 Nd5 Bf7 Qe4 Rd7 Nf4 d5 Ng6+ Bxg6 Qxg6 Rh6 Qg2 Bd6 Rg1 Rh4 Qxd5 Be7 Qg2 Rdxd4 Qxg7+ Ke8 Qg6+ Kd7 Qf5+ Kc7 Qa5+ Kb8 Qxa6 Rd6 Qa4 Qb6 Re1 Rg4 b3 Rg1 Bf1 Rd8 a3 Bf8 Ka2 Qc5 axb4 Qxb4 Qa6 Rg5 Kb2 Ra5',
  'Vladimir Akopian', 'Anish Giri', ['Doha (Catar)', 'Doha (Qatar)'], 2014, '0-1',
  ['La línea principal de la guía, y un golpe en {f3} que lo cambia todo.', 'This guide’s main line, and a strike on {f3} that changes everything.'], [
    [16, 'Los reyes, en lados opuestos. El alfil ataca al defensor de {e4}.', 'Kings on opposite sides. The bishop hits the defender of {e4}.', 'b4c3'],
    [20, 'Hasta aquí, tu línea: {Ne5} y {b5}.', 'Up to here, your line: {Ne5} and {b5}.', 'e5c4'],
    [24, 'Alfil a la diagonal larga. Fíjate en {e4} y {h1}.', 'Bishop on the long diagonal. Watch {e4} and {h1}.', 'b7e4'],
    [31, 'El caballo se va y deja {e4} con un solo peón. ¿Qué jugó Giri?', 'The knight leaves, and only a pawn holds {e4}. What did Giri play?', { bad: true, ask: true }],
    [32, 'Entrega el caballo para abrir la diagonal.', 'He gives the knight to open the diagonal.', 'f3d4'],
    [33, 'La dama toma. ¿Cómo sigue?', 'The queen takes. What next?', { ask: true }],
    [34, 'Ataca la dama, y detrás está la torre de {h1}.', 'He hits the queen, and behind it is the {h1} rook.', 'e4f3'],
    [36, 'Torre y dos peones por un caballo, y las blancas ya van a remolque.', 'A rook and two pawns for a knight, and White has to chase the game.', 'h1e4'],
    [78, 'Elimina el alfil que sostenía el ataque blanco.', 'He removes the bishop that held White’s attack together.'],
    [92, 'El rey negro ya está a salvo. Ahora le toca sufrir al blanco.', 'The black king is safe. Now it is White’s turn to suffer.', 'g4g1'],
    [106, 'La torre ataca a la dama y prepara el mate. Las blancas se rinden.', 'The rook hits the queen and prepares mate. White resigns.', 'a5a6'],
  ])
J('VvsTJkwZ', source('VvsTJkwZ'),
  'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 a6 Nxc6 bxc6 Bd3 d5 O-O Nf6 e5 Nd7 Re1 c5 Na4 c4 Bf1 Bb7 b3 Bc6 Nc3 Bb4 Bd2 O-O bxc4 dxc4 Ne4 Bxd2 Nxd2 c3 Nc4 Bb5 Qd4 Bxc4 Qxc4 Qa5 Qd4 Rfd8 Re3 Rac8 a3 Rc5 Qb4 Nxe5 Qxa5 Rxa5 Rxc3 g5 g3 Rd2 h3 Kg7 Rb1 h5 Rb6 g4 hxg4 hxg4 Kg2 Nf3 Rc4 Nd4 Bd3 e5 Rb7 Rb5 Ra7 Rb6 Rxd4 exd4 Rd7 Rf6',
  'Awonder Liang', 'Magnus Carlsen', ['Torneo en línea, rápidas', 'Online event, rapid'], 2021, '0-1',
  ['El cambio en {c6} que tanto verás, castigado por el campeón del mundo.', 'The trade on {c6} you will see so often, punished by the world champion.'], [
    [12, 'Con el peón b, siempre.', 'With the b-pawn, always.', 'c6d5'],
    [14, '{d5}: el centro de la guía.', '{d5}: this guide’s centre.', 'd5e4'],
    [18, 'El caballo se aparta y mira a {e5} y {c5}.', 'The knight steps back, eyeing {e5} and {c5}.', 'd7e5'],
    [22, 'Gana espacio y encierra al alfil blanco.', 'He gains space and shuts the white bishop out.', 'c4d3'],
    [36, 'Un peón en {c3}: una espina en el campo blanco.', 'A pawn on {c3}: a thorn in White’s camp.', 'c3d2'],
    [42, 'Dama contra {e5}, el peón que se quedó solo.', 'Queen against {e5}, the pawn left alone.', 'a5e5'],
    [48, 'Tercer atacante. {e5} no aguanta.', 'A third attacker. {e5} cannot hold.', 'c5e5'],
    [50, 'Peón ganado, y el caballo salta al centro.', 'The pawn falls, and the knight jumps to the centre.', 'e5f3'],
    [66, 'El caballo llega junto al rey.', 'The knight lands next to the king.', 'f3g1'],
    [78, 'Dos torres contra torre y alfil, y {f2} cae. Las blancas se rinden.', 'Two rooks against rook and bishop, and {f2} is falling. White resigns.', 'f6f2'],
  ])
J('YizNBfUl', source('YizNBfUl'),
  'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 a6 Nxc6 bxc6 Bd3 Qc7 O-O Nf6 Qe2 d5 b3 Bb7 Bb2 Bd6 Kh1 Bf4 Rae1 O-O g3 Bh6 e5 Nd7 Nd1 c5 f4 Rfd8 Kg1 Qc6 Nf2 c4 bxc4 Nc5 cxd5 Rxd5 Ne4 Rad8 Nxc5 Rxc5 Qe4 Qxe4 Bxe4 Bxe4 Rxe4 Rxc2 Rd4 Rdc8 Rfd1 g5 Rd8+ Rxd8 Rxd8+ Kg7 f5 g4 Ba3 Be3+ Kf1 Rf2+ Ke1 Rxf5 Bf8+ Kg6 Bd6 h5 Ra8 Bg1 Rxa6 Bxh2 Ra3 h4 gxh4 g3 Ra8 Kh7',
  'Sergey Karjakin', 'Vassily Ivanchuk', ['Niza (Francia), a ciegas', 'Nice (France), blindfold'], 2010, '0-1',
  ['Jugada sin ver el tablero: centro fuerte, final activo y peones que corren.', 'Played without seeing the board: a strong centre, an active endgame and running pawns.'], [
    [12, 'Cambio en {c6} y peón b: la receta de siempre.', 'The trade on {c6} and the b-pawn: the usual recipe.', 'c6d5'],
    [18, 'Centro hecho.', 'The centre is built.', 'd5e4'],
    [30, 'El caballo se va atacando {e5}.', 'The knight leaves, hitting {e5}.', 'd7e5'],
    [38, 'Ofrece un peón para abrir líneas.', 'He offers a pawn to open lines.', 'c4d3'],
    [39, 'Las blancas toman. ¿Qué pieza entra ahora?', 'White takes. Which piece comes in now?', { ask: true }],
    [40, 'El caballo entra con fuerza, y el centro se abre.', 'The knight comes in strongly, and the centre opens.', 'c5d3'],
    [52, 'Torre en la segunda fila: la mejor pieza del final.', 'A rook on the second rank: the best piece in the endgame.', 'c2b2'],
    [63, 'El alfil se va a {a3}. Hay un jaque muy bueno.', 'The bishop goes to {a3}. There is a very good check.', { bad: true, ask: true }],
    [64, 'Jaque, y la torre entrará con otro.', 'Check, and the rook comes in with another.', 'e3g1'],
    [80, 'El peón ya está a dos pasos.', 'The pawn is two steps away.', 'g3g2'],
    [82, 'Se aparta del jaque y nadie para al peón. Las blancas se rinden.', 'He steps away from the checks and nobody stops the pawn. White resigns.', 'g3g2'],
  ])
save({
  id: 'taimanov', name: ['Siciliana Taimanov', 'Sicilian Taimanov'], eco: 'B46', color: 'black', start: 'T',
  lead: ['El caballo a {c6} y la dama a {c7}. Piezas activas desde el principio.', 'The knight to {c6} and the queen to {c7}. Active pieces from the start.'],
  honest: ['Más activa que la Kan, y también con más cálculo: si los reyes enrocan en lados opuestos, un turno decide. Y muchos no abrirán con {d4}: estudia esa parte.', 'More active than the Kan, and more calculation too: when kings castle on opposite sides, one move decides. And many will not open with {d4}: study that part.'],
}, [
  ['nc3', 'Lo normal: {Nc3}', 'The usual: {Nc3}'],
  ['nxc6', 'Cambia en {c6}', 'Trades on {c6}'],
  ['otras', 'Otras quintas jugadas', 'Other fifth moves'],
  ['noabre', 'No entra en la abierta', 'They avoid the Open Sicilian'],
  ['cerrada', 'Con {Nc3} y sin abrir', 'With {Nc3}, without opening'],
])
