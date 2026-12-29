// Contra las antisicilianas (1.e4 c5 y no 2.Cf3 ni 2.Cc3), con negras. Vale igual para las cuatro Sicilianas del curso.
// node scripts/guides/antisiciliana.mjs
import { maker } from './maker.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['BK', 'BN Bb5+ Nc6'],
  ['BN', 'B Nf3 d5 exd5 exd5'],
  ['BC', 'B Nc3 a6'],
  ['BD', 'B d3 d5'],
  ['BQ', 'B Qf3 Nc6'],
  ['B', 'e4 c5 Bc4 e6'],
  ['AN', 'AC d6 Nf3 Nc6'],
  ['AC', 'A d4 cxd4 cxd4'],
  ['A', 'C e5 Nd5'],
  ['C', 'e4 c5 c3 Nf6'],
  ['FE', 'F e5 Nc6'],
  ['FX', 'F exd5 Nf6'],
  ['F', 'e4 c5 f4 d5'],
  ['DQ', 'D Qxd4 Nc6'],
  ['D', 'e4 c5 d4 cxd4'],
  ['T', 'e4 c5 d3 Nc6'],
  ['W', 'e4 c5 b4 cxb4'],
  ['H', 'e4 c5 Qh5 Nf6'],
  ['G', 'e4 c5 g3 d5'],
  ['S', 'e4 c5'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── 2.Bc4: lo que más se ve ──
S('principal', 1, 'bc4', 'El alfil a {c4}, de principio a fin', 'The bishop to {c4}, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['c5', 'La Siciliana: peleas por {d4} sin copiar su jugada.', 'The Sicilian: you fight for {d4} without copying their move.', 'c5d4'],
  ['Bc4', 'Mira a {f7}. Es lo que más verás en vez de {Nf3}.', 'It eyes {f7}. After {Nf3}, this is what you will see most.', 'c4f7'],
  ['e6', 'Cierras su diagonal y preparas {d5}, que atacará al alfil.', 'You close its diagonal and prepare {d5}, which will hit the bishop.', 'd7d5'],
  ['Nf3', 'Saca el caballo.', 'They bring out the knight.', 'f3d4'],
  ['d5', 'El golpe: atacas el alfil y {e4} a la vez.', 'The strike: you hit the bishop and {e4} at once.', 'd5c4'],
  ['exd5', 'Cambia.', 'They trade.', 'd5e6'],
  ['exd5', 'Retomas y vuelves a atacar el alfil. Tu otro alfil ya puede salir.', 'You take back and hit the bishop again. Your other bishop can come out now.', 'd5c4'],
  ['Bb5+', 'Lo salva dando jaque.', 'They save it with a check.', 'b5e8'],
  ['Nc6', 'Tapas sacando una pieza.', 'You block with a new piece.', 'c6d4'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['Bd6', 'Tu alfil sale mirando a {h2}, al lado de su rey.', 'Your bishop comes out looking at {h2}, next to their king.', 'd6h2'],
  ['Re1+', 'Jaque por la columna abierta.', 'A check down the open file.', 'e1e8'],
  ['Ne7', 'Tapas. Ahora puedes enrocar: igualado y con todo a punto de salir.', 'You block. Now you can castle: level game, and your pieces are ready.'],
])
S('bk-bxc6', 2, 'bc4', '{Bc4}, jaque y cambia en {c6}', '{Bc4}, check and trades on {c6}', 'BK', [
  ['Bxc6+', 'Te da su alfil por el caballo.', 'They give the bishop for the knight.', 'c6e8'],
  ['bxc6', 'Tu peón refuerza {d5} y te quedas con los dos alfiles.', 'Your pawn backs up {d5}, and you keep both bishops.', 'c6d5'],
])
S('bk-d4', 2, 'bc4', '{Bc4}, jaque y {d4}', '{Bc4}, check and {d4}', 'BK', [
  ['d4', 'Abre el centro.', 'They open the centre.', 'd4c5'],
  ['cxd4', 'Tomas y sigues sacando piezas.', 'You take and keep developing.'],
])
S('bk-qe2', 2, 'bc4', '{Bc4}, jaque y otro jaque con la dama', '{Bc4}, check and a queen check', 'BK', [
  ['Qe2+', 'Quiere cambiar damas o molestar.', 'They want to trade queens or annoy you.', 'e2e8'],
  ['Be7', 'Tapas sacando el alfil. Su dama estorba a sus piezas.', 'You block with the bishop. Their queen is in the way of their pieces.'],
])
S('bk-ne5', 2, 'bc4', '{Bc4}, jaque y salta a {e5}', '{Bc4}, check and a jump to {e5}', 'BK', [
  ['Ne5', 'Ataca dos veces tu caballo de {c6}.', 'They hit your {c6} knight twice.', 'e5c6'],
  ['Ne7', 'Lo defiendes con el otro caballo y preparas el enroque.', 'The other knight defends it, and castling comes closer.', 'e7c6'],
])
S('bn-qe2', 2, 'bc4', '{Bc4}, cambia y jaque con la dama', '{Bc4}, trades and a queen check', 'BN', [
  ['Qe2+', 'Jaque para salvar el alfil.', 'A check to save the bishop.', 'e2e8'],
  ['Be7', 'Tapas. El alfil de {c4} sigue atacado.', 'You block. The {c4} bishop is still under attack.', 'd5c4'],
  ['Bb5+', 'Lo salva con otro jaque.', 'They save it with another check.', 'b5e8'],
  ['Nc6', 'Tapas sacando pieza. Todo en orden.', 'You block with a new piece. All is well.'],
])
S('bn-bb3', 2, 'bc4', '{Bc4}, cambia y se va a {b3}', '{Bc4}, trades and retreats to {b3}', 'BN', [
  ['Bb3', 'Se aparta y sigue mirando a {d5}.', 'It steps back and still eyes {d5}.', 'b3d5'],
  ['Nf6', 'Defiendes {d5} sacando el caballo.', 'You defend {d5} with a new piece.', 'f6d5'],
  'O-O',
  ['Be7', 'Y enroque. Tienes más espacio en el centro.', 'Then castle. You have more space in the centre.'],
])
S('bn-be2', 2, 'bc4', '{Bc4}, cambia y se va a {e2}', '{Bc4}, trades and retreats to {e2}', 'BN', [
  ['Be2', 'Ha movido dos veces el alfil para quedar casi en casa.', 'Two bishop moves, and it is almost back home.'],
  ['Nf6', 'Sacas el caballo sin prisa.', 'You calmly develop the knight.', 'f6d5'],
  'd4',
  ['Be7', 'Enroca en la siguiente. Estás igualado con negras: buena apertura.', 'Castle next. Level game with Black: a good opening.'],
])
S('bnf-bb5', 2, 'bc4', '{Bc4}, {Nf3} y jaque sin cambiar', '{Bc4}, {Nf3} and check without trading', 'B Nf3 d5', [
  ['Bb5+', 'Jaque antes de cambiar.', 'A check before trading.', 'b5e8'],
  ['Bd7', 'Tapas ofreciendo el cambio. {d5} sigue atacando {e4}.', 'You block and offer a trade. {d5} still hits {e4}.', 'd7b5'],
])
S('bnf-bb3', 2, 'bc4', '{Bc4}, {Nf3} y {Bb3}: error', '{Bc4}, {Nf3} and {Bb3}: a mistake', 'B Nf3 d5', [
  ['Bb3', 'Salva el alfil y olvida el peón.', 'They save the bishop and forget the pawn.', 'b3d5'],
  ['dxe4', 'Peón gratis, y ahora atacas el caballo.', 'A free pawn, and now you hit the knight.', 'e4f3'],
], bad)
S('bnf-bd3', 3, 'bc4', '{Bc4}, {Nf3} y {Bd3}', '{Bc4}, {Nf3} and {Bd3}', 'B Nf3 d5', [
  ['Bd3', 'Defiende {e4}, pero encierra a su peón d.', 'It defends {e4} but blocks the d-pawn.', 'd3e4'],
  ['dxe4', 'Cambias.', 'You trade.', 'e4d3'],
  'Bxe4',
  ['Nf6', 'Sacas pieza atacando el alfil otra vez.', 'You develop and hit the bishop again.', 'f6e4'],
])
S('bc-a4', 1, 'bc4', '{Bc4}, {Nc3} y frena con {a4}', '{Bc4}, {Nc3} and holds with {a4}', 'B', [
  ['Nc3', 'Vigila {d5}: ahora {d5} costaría un peón.', 'It watches {d5}: playing {d5} now would cost a pawn.', 'c3d5'],
  ['a6', 'Preparas {b5} para echar al alfil.', 'You prepare {b5} to kick the bishop.', 'b7b5'],
  ['a4', 'No te deja.', 'They stop it.', 'a4b5'],
  ['Nf6', 'Cambias de plan: ayudas a {d5}.', 'You switch plans: the knight supports {d5}.', 'f6d5'],
  'd3',
  ['d5', 'Ahora sí. Atacas el alfil y abres el centro.', 'Now it works. You hit the bishop and open the centre.', 'd5c4'],
])
S('bc-a3', 1, 'bc4', '{Bc4}, {Nc3} y {a3}', '{Bc4}, {Nc3} and {a3}', 'BC', [
  ['a3', 'Guarda {a2} para el alfil.', 'They keep {a2} for the bishop.', 'c4a2'],
  ['b5', 'Ganas espacio atacándolo.', 'You gain space by hitting it.', 'b5c4'],
  'Ba2',
  ['Bb7', 'Tu alfil mira a {e4}. Has jugado con ganancia de tiempo.', 'Your bishop eyes {e4}. You developed with tempo.', 'b7e4'],
])
S('bc-nf3-bb3', 1, 'bc4', '{Bc4}, {Nc3}, {Nf3} y alfil encerrado', '{Bc4}, {Nc3}, {Nf3} and a trapped bishop', 'BC', [
  ['Nf3', 'Una jugada natural… que olvida el alfil.', 'A natural move… that forgets about the bishop.', 'f3d4'],
  ['b5', 'Lo atacas.', 'You hit it.', 'b5c4'],
  ['Bb3', 'Error: aquí no tiene salida.', 'A mistake: there is no way out from here.', 'b3e6'],
  ['c4', '¡Encerrado! Entre tus peones y los suyos no puede moverse: ganas una pieza.', 'Trapped! Between your pawns and theirs it cannot move: you win a piece.', 'c4b3'],
], { mistake: 2 })
S('bc-nf3-be2', 2, 'bc4', '{Bc4}, {Nc3}, {Nf3} y vuelve a {e2}', '{Bc4}, {Nc3}, {Nf3} and back to {e2}', 'BC Nf3 b5', [
  ['Be2', 'La casilla buena.', 'The right square.'],
  ['Bb7', 'Presionas {e4}. Tu flanco de dama ya está en marcha.', 'You press {e4}. Your queenside is already rolling.', 'b7e4'],
])
S('bc-nf3-bd3', 2, 'bc4', '{Bc4}, {Nc3}, {Nf3} y {Bd3}', '{Bc4}, {Nc3}, {Nf3} and {Bd3}', 'BC Nf3 b5', [
  ['Bd3', 'Defiende {e4}, pero tapa a su peón d.', 'It defends {e4} but blocks its d-pawn.', 'd3e4'],
  ['Bb7', 'La misma jugada: miras a {e4}.', 'The same move: you eye {e4}.', 'b7e4'],
])
S('bc-nge2', 3, 'bc4', '{Bc4}, {Nc3} y {Nge2}: error', '{Bc4}, {Nc3} and {Nge2}: a mistake', 'BC', [
  ['Nge2', 'Su propio caballo le tapa la vuelta al alfil.', 'Their own knight blocks the bishop’s way back.'],
  ['b5', 'Lo atacas. Vaya a {b3} o a {d3}, {c4} lo encierra.', 'You hit it. On {b3} or {d3}, {c4} traps it.', 'b5c4'],
], bad)
S('bc-d3', 2, 'bc4', '{Bc4}, {Nc3} y {d3}', '{Bc4}, {Nc3} and {d3}', 'BC', [
  ['d3', 'Ahora {c4} ya no encerrará al alfil.', 'Now {c4} will no longer trap the bishop.', 'd3c4'],
  ['b5', 'Aun así ganas espacio.', 'You still gain space.', 'b5c4'],
  'Bb3',
  ['Bb7', 'Alfil a la diagonal larga. Luego, {Nf6} y {Be7}.', 'Bishop on the long diagonal. {Nf6} and {Be7} come next.', 'b7e4'],
])
S('bc-qf3', 3, 'bc4', '{Bc4}, {Nc3} y la dama a {f3}', '{Bc4}, {Nc3} and the queen to {f3}', 'BC', [
  ['Qf3', 'Sueña con el mate en {f7}. Tu peón de {e6} lo impide.', 'They dream of mate on {f7}. Your {e6} pawn stops it.', 'f3f7'],
  ['b5', 'Echas al alfil. {Nc6} será la siguiente.', 'You kick the bishop. {Nc6} comes next.', 'b5c4'],
])
S('bc-d4', 3, 'bc4', '{Bc4}, {Nc3} y abre con {d4}', '{Bc4}, {Nc3} and opens with {d4}', 'BC', [
  ['d4', 'Abre el centro.', 'They open the centre.', 'd4c5'],
  ['cxd4', 'Tomas.', 'You take.'],
  'Qxd4',
  ['b5', 'Ganas un turno con el alfil. Luego {Nc6} ganará otro con la dama.', 'You gain a move on the bishop. {Nc6} will gain another on the queen.', 'b5c4'],
])
S('bd-bb3', 1, 'bc4', '{Bc4}, {d3}, cambia y {Bb3}', '{Bc4}, {d3}, trades and {Bb3}', 'B', [
  ['d3', 'Juega tranquilo.', 'They play it quiet.', 'd3e4'],
  ['d5', 'No esperas: el golpe de siempre.', 'No waiting: the usual strike.', 'd5c4'],
  ['exd5', 'Cambia.', 'They trade.', 'd5e6'],
  ['exd5', 'Otra vez el alfil atacado.', 'The bishop is hit again.', 'd5c4'],
  'Bb3',
  ['Nf6', 'Defiendes {d5} sacando pieza. Luego, {Be7} y enroque.', 'You defend {d5} with a new piece. {Be7} and castling come next.', 'f6d5'],
])
S('bd-bb5x', 2, 'bc4', '{Bc4}, {d3}, cambia y jaque', '{Bc4}, {d3}, trades and check', 'BD exd5 exd5', [
  ['Bb5+', 'Jaque para salvar el alfil.', 'A check to save the bishop.', 'b5e8'],
  ['Nc6', 'Tapas sacando pieza, como siempre.', 'You block with a new piece, as usual.'],
])
S('bd-bb3n', 3, 'bc4', '{Bc4}, {d3} y {Bb3} sin cambiar', '{Bc4}, {d3} and {Bb3} without trading', 'BD', [
  ['Bb3', 'Mantiene la tensión.', 'They keep the tension.', 'b3d5'],
  ['Nf6', 'Refuerzas {d5} y atacas {e4}.', 'You back up {d5} and hit {e4}.', 'f6e4'],
])
S('bd-bb5', 3, 'bc4', '{Bc4}, {d3} y jaque sin cambiar', '{Bc4}, {d3} and check without trading', 'BD', [
  ['Bb5+', 'Jaque.', 'Check.', 'b5e8'],
  ['Bd7', 'Le ofreces el cambio.', 'You offer the trade.', 'd7b5'],
])
S('b-d4', 2, 'bc4', '{Bc4} y luego {d4}', '{Bc4} and then {d4}', 'B', [
  ['d4', 'Abre el centro, pero deja el alfil a tiro.', 'They open the centre but leave the bishop within reach.', 'd4c5'],
  ['d5', 'Le contestas igual, y atacando el alfil.', 'You answer in kind, and hit the bishop.', 'd5c4'],
  'exd5',
  ['exd5', 'Sigue atacado.', 'It is still hit.', 'd5c4'],
  'Bb5+',
  ['Nc6', 'Tapas. Tus piezas salen solas.', 'You block. Your pieces come out by themselves.'],
])
S('b-c3', 2, 'bc4', '{Bc4} y luego {c3}', '{Bc4} and then {c3}', 'B', [
  ['c3', 'Quiere {d4}.', 'They want {d4}.', 'c3d4'],
  ['d5', 'Te adelantas.', 'You get there first.', 'd5c4'],
  'exd5',
  ['exd5', 'Alfil atacado, centro tuyo.', 'The bishop is hit, the centre is yours.', 'd5c4'],
  'Bb5+',
  ['Nc6', 'Tapas y sigues.', 'You block and carry on.'],
])
S('b-qf3-c3', 2, 'bc4', '{Bc4} y la dama a {f3}: horquilla', '{Bc4} and the queen to {f3}: a fork', 'B', [
  ['Qf3', 'Busca el mate en {f7}, pero {e6} tapa al alfil.', 'They look for mate on {f7}, but {e6} blocks the bishop.', 'f3f7'],
  ['Nc6', 'Sacas el caballo: amenaza saltar a {e5} o a {d4}.', 'Out comes the knight: it threatens to jump to {e5} or {d4}.', 'c6e5'],
  ['c3', 'Tapa {d4} y olvida {e5}.', 'They cover {d4} and forget {e5}.', 'c3d4'],
  ['Ne5', 'Atacas dama y alfil a la vez: cambiarás el caballo por su alfil.', 'You hit queen and bishop at once: you will win the bishop for the knight.', 'e5c4'],
])
S('b-qf3-ne2', 2, 'bc4', '{Bc4}, {Qf3} y {Ne2}', '{Bc4}, {Qf3} and {Ne2}', 'BQ', [
  ['Ne2', 'Cubre {d4}.', 'They cover {d4}.', 'e2d4'],
  ['Ne5', 'La otra casilla: dama y alfil otra vez.', 'The other square: queen and bishop again.', 'e5f3'],
])
S('b-qf3-nh3', 3, 'bc4', '{Bc4}, {Qf3} y {Nh3}: error', '{Bc4}, {Qf3} and {Nh3}: a mistake', 'BQ', [
  ['Nh3', 'Caballo al borde y nadie cubre {d4}.', 'Knight on the rim, and nobody covers {d4}.', 'h3g5'],
  ['Nf6', 'Sacas otra pieza. {Nd4} ya viene, contra la dama y contra {c2}.', 'Another piece out. {Nd4} is coming, against the queen and {c2}.', 'c6d4'],
], bad)
S('b-qf3-d3', 3, 'bc4', '{Bc4}, {Qf3} y {d3}', '{Bc4}, {Qf3} and {d3}', 'BQ', [
  ['d3', 'Si ahora vas a {e5}, la dama se aparta y no ganas nada.', 'If you go to {e5} now, the queen steps aside and you win nothing.', 'd3c4'],
  ['Nf6', 'Desarrollas. Luego, {d5}.', 'You develop. {d5} comes next.', 'd7d5'],
])
S('b-qh5', 1, 'bc4', '{Bc4} y la dama a {h5}: error', '{Bc4} and the queen to {h5}: a mistake', 'B', [
  ['Qh5', 'Va a por el mate del pastor. Ya lo has tapado con {e6}.', 'They go for Scholar’s Mate. {e6} has already stopped it.', 'h5f7'],
  ['Nf6', 'Sacas pieza atacando la dama.', 'You develop and hit the queen.', 'f6h5'],
  'Qf3',
  ['Nc6', 'Otra pieza fuera, y {Ne5} amenaza dama y alfil.', 'Another piece out, and {Ne5} threatens queen and bishop.', 'c6e5'],
], bad)
S('b-a3', 2, 'bc4', '{Bc4} y luego {a3}', '{Bc4} and then {a3}', 'B', [
  ['a3', 'Una jugada lenta.', 'A slow move.', 'c4a2'],
  ['d5', 'Aprovechas: el centro es tuyo.', 'You make the most of it: the centre is yours.', 'd5c4'],
])
S('b-a4', 3, 'bc4', '{Bc4} y luego {a4}', '{Bc4} and then {a4}', 'B', [
  ['a4', 'Frena {b5}, que aún no pensabas jugar.', 'They stop {b5}, which you were not going to play yet.', 'a4b5'],
  ['d5', 'El golpe de siempre.', 'The usual strike.', 'd5c4'],
])
S('b-qe2', 3, 'bc4', '{Bc4} y luego {Qe2}', '{Bc4} and then {Qe2}', 'B', [
  ['Qe2', 'Defiende {e4} y frena un poco {d5}.', 'It defends {e4} and slows {d5} down a little.', 'e2e4'],
  ['Nc6', 'Sacas pieza mirando a {d4}. Luego, {Nf6} y {d5}.', 'You develop, looking at {d4}. {Nf6} and {d5} come next.', 'c6d4'],
])
S('b-e5', 2, 'bc4', '{Bc4} y avanza a {e5}', '{Bc4} and pushes to {e5}', 'B', [
  ['e5', 'Quiere que no salga tu caballo.', 'They want to keep your knight in.', 'e5f6'],
  ['d5', 'Atacas el alfil igual.', 'You hit the bishop all the same.', 'd5c4'],
  ['exd6', 'Toma al paso.', 'They take en passant.', 'd6c7'],
  ['Bxd6', 'Retomas sacando el alfil. Vas por delante.', 'You take back with a new piece. You are ahead in development.', 'd6h2'],
])
S('b-e5-bb5', 3, 'bc4', '{Bc4}, {e5} y jaque', '{Bc4}, {e5} and check', 'B e5 d5', [
  ['Bb5+', 'Jaque para salvar el alfil.', 'A check to save the bishop.', 'b5e8'],
  ['Bd7', 'Cambias tu alfil malo, el que estaba encerrado.', 'You offer to trade your bad bishop, the locked-in one.', 'd7b5'],
])
S('b-f4', 3, 'bc4', '{Bc4} y luego {f4}', '{Bc4} and then {f4}', 'B', [
  ['f4', 'Quiere atacar por el flanco de rey.', 'They want to attack on the kingside.', 'f4f5'],
  ['d5', 'Contra un ataque por el lado, golpea en el centro.', 'Against an attack on the wing, strike in the centre.', 'd5c4'],
])

// ── 2.c3: la Alapin ──
S('c3-bb5', 1, 'c3', 'La Alapin: {c3} y clavada en {b5}', 'The Alapin: {c3} and a pin from {b5}', 'S', [
  ['c3', 'Prepara {d4} con otro peón detrás.', 'They prepare {d4} with another pawn behind it.', 'c3d4'],
  ['Nf6', 'Atacas {e4}: el peón de {c3} quita su sitio al caballo que lo defendería. {d5} también es buena.', 'You hit {e4}: the {c3} pawn takes the square of the knight that would defend it. {d5} is good too.', 'f6e4'],
  ['e5', 'Avanza y ataca tu caballo.', 'They push and hit your knight.', 'e5f6'],
  ['Nd5', 'Buena casilla: {c4} lo echará, pero le debilita {d4}.', 'A good square: {c4} can kick it, but that weakens {d4}.', 'd5c3'],
  ['d4', 'Ocupa el centro.', 'They take the centre.', 'd4c5'],
  ['cxd4', 'Cambias.', 'You trade.', 'd4c3'],
  ['cxd4', 'Retoma.', 'They take back.', 'd4e5'],
  ['d6', 'Atacas la punta de su centro.', 'You hit the tip of their centre.', 'd6e5'],
  ['Nf3', 'La defiende.', 'They defend it.', 'f3e5'],
  ['Nc6', 'Otro atacante contra {e5} y {d4}.', 'One more attacker against {e5} and {d4}.', 'c6e5'],
  ['Bc4', 'Ataca tu caballo.', 'They hit your knight.', 'c4d5'],
  ['Nb6', 'Te vas atacando tú al alfil.', 'You leave, hitting the bishop.', 'b6c4'],
  ['Bb5', 'Clava tu otro caballo.', 'They pin your other knight.', 'b5c6'],
  ['dxe5', 'Cambias en el centro.', 'You trade in the centre.', 'e5d4'],
  ['Nxe5', 'Ataca dos veces {c6}.', 'They hit {c6} twice.', 'e5c6'],
  ['Bd7', 'Quitas la clavada. Su peón de {d4} se queda solo: ese será tu objetivo.', 'You break the pin. Their {d4} pawn is on its own: that is your target.', 'd7c6'],
], { also: { 'e4 c5 c3': ['d5'] } })
S('c3-bb3', 2, 'c3', 'Alapin: el alfil se va a {b3}', 'Alapin: the bishop goes to {b3}', 'AN Bc4 Nb6', [
  ['Bb3', 'Conserva el alfil y mira a {f7}.', 'They keep the bishop and look at {f7}.', 'b3f7'],
  ['dxe5', 'Cambias: si retoma con el peón, puedes cambiar damas.', 'You trade: if the pawn takes back, you can swap queens.', 'e5d4'],
])
S('c3-exd6', 1, 'c3', 'Alapin: cambia en {d6}', 'Alapin: trades on {d6}', 'AN', [
  ['exd6', 'Deshace la tensión.', 'They release the tension.', 'd6e7'],
  ['Qxd6', 'Con la dama. Su peón de {d4} se queda solo.', 'With the queen. Their {d4} pawn is left alone.', 'd6d5'],
])
S('c3-nc3', 2, 'c3', 'Alapin: ofrece el cambio con {Nc3}', 'Alapin: offers a trade with {Nc3}', 'AN', [
  ['Nc3', 'Ataca tu caballo.', 'They hit your knight.', 'c3d5'],
  ['dxe5', 'Primero, el peón que te molestaba.', 'First, the pawn that was bothering you.', 'e5d4'],
])
S('c3-bc4-antes', 2, 'c3', 'Alapin: {Bc4} antes que {Nf3}', 'Alapin: {Bc4} before {Nf3}', 'AC d6', [
  ['Bc4', 'Ataca tu caballo.', 'They hit your knight.', 'c4d5'],
  ['Nb6', 'La misma jugada: te vas atacando el alfil.', 'The same move: you leave, hitting the bishop.', 'b6c4'],
])
S('c3-d4-nf3', 1, 'c3', 'Alapin: {d4} y no retoma', 'Alapin: {d4} without taking back', 'A d4 cxd4', [
  ['Nf3', 'Deja el peón para luego.', 'They leave the pawn for later.', 'f3d4'],
  ['Nc6', 'Lo defiendes y presionas {e5}.', 'You defend it and press {e5}.', 'c6d4'],
  'Bc4',
  ['Nb6', 'Fuera del ataque, y atacas tú.', 'Out of the attack, and now you attack.', 'b6c4'],
  'Bb3',
  ['d5', 'Avanzas dos pasos. Si toma al paso, retomas con la dama.', 'Two steps forward. If they take en passant, the queen takes back.', 'd5c4'],
])
S('c3-d4-qxd4', 1, 'c3', 'Alapin: retoma con la dama', 'Alapin: takes back with the queen', 'A d4 cxd4', [
  ['Qxd4', 'Ataca tu caballo con la dama.', 'The queen hits your knight.', 'd4d5'],
  ['e6', 'Lo defiendes.', 'You defend it.', 'e6d5'],
  'Nf3',
  ['Nc6', 'Atacas la dama y ganas un turno.', 'You hit the queen and gain a move.', 'c6d4'],
])
S('c3-d4-bc4', 2, 'c3', 'Alapin: {d4} y {Bc4}', 'Alapin: {d4} and {Bc4}', 'A d4 cxd4', [
  ['Bc4', 'Ataca tu caballo y deja el peón.', 'They hit your knight and leave the pawn.', 'c4d5'],
  ['Nb6', 'Lo de siempre: atacas el alfil.', 'As always: you hit the bishop.', 'b6c4'],
])
S('c3-nf3', 1, 'c3', 'Alapin: {Nf3} y {Bc4}', 'Alapin: {Nf3} and {Bc4}', 'A', [
  ['Nf3', 'Desarrolla antes de {d4}.', 'They develop before {d4}.', 'f3d4'],
  ['Nc6', 'Atacas {e5}.', 'You hit {e5}.', 'c6e5'],
  ['Bc4', 'Ataca tu caballo.', 'They hit your knight.', 'c4d5'],
  ['Nb6', 'Te vas atacando el alfil.', 'You leave, hitting the bishop.', 'b6c4'],
  ['Bb3', 'Se guarda.', 'It hides.', 'b3f7'],
  ['c4', 'Lo echas de la diagonal y frenas {d4}.', 'You kick it off the diagonal and hold {d4} back.', 'c4b3'],
  ['Bc2', 'Se aparta.', 'It steps aside.', 'c2h7'],
  ['d6', 'Ahora, a por {e5}.', 'Now you go for {e5}.', 'd6e5'],
  'exd6',
  ['Qxd6', 'Tu dama queda activa.', 'Your queen gets active.', 'd6d5'],
  'O-O',
  ['Bg4', 'Clavas su caballo. Puedes enrocar largo y atacar.', 'You pin the knight. You can castle long and attack.', 'g4f3'],
])
S('c3-nf3-d4', 2, 'c3', 'Alapin: {Nf3} y luego {d4}', 'Alapin: {Nf3} and then {d4}', 'A Nf3 Nc6', [
  ['d4', 'Llega a lo mismo por otro camino.', 'The same position by another road.', 'd4c5'],
  ['cxd4', 'Cambias, y luego {d6}.', 'You trade, and then {d6}.'],
])
S('c3-bc4', 2, 'c3', 'Alapin: {Bc4} enseguida', 'Alapin: {Bc4} at once', 'A', [
  ['Bc4', 'Ataca tu caballo ya.', 'They hit your knight at once.', 'c4d5'],
  ['Nb6', 'Lo atacas tú.', 'You hit back.', 'b6c4'],
  'Bb3',
  ['c4', 'La misma idea: lo echas y frenas {d4}.', 'The same idea: you kick it and hold {d4} back.', 'c4b3'],
  'Bc2',
  ['Nc6', 'Y ahora atacas {e5}.', 'And now you hit {e5}.', 'c6e5'],
])
S('c3-c4', 2, 'c3', 'Alapin: echa el caballo con {c4}', 'Alapin: kicks the knight with {c4}', 'A', [
  ['c4', 'Mueve otra vez el mismo peón.', 'They move the same pawn again.', 'c4d5'],
  ['Nc7', 'Te vas. Has ganado la casilla {d4} para siempre.', 'You leave. No white pawn can guard {d4} any more.', 'b8c6'],
  'd4',
  ['cxd4', 'Cambias.', 'You trade.'],
  'Qxd4',
  ['Nc6', 'Y ganas un turno atacando la dama.', 'And you gain a move by hitting the queen.', 'c6d4'],
])
S('c3-g3', 3, 'c3', 'Alapin: {g3}', 'Alapin: {g3}', 'A', [
  ['g3', 'Prepara el alfil a {g2} contra tu caballo.', 'They prepare a bishop on {g2} against your knight.', 'f1g2'],
  ['d6', 'Atacas {e5} antes de que esté listo.', 'You hit {e5} before they are ready.', 'd6e5'],
])
S('c3-d4', 1, 'c3', 'Alapin: {d4} y regala {e4}', 'Alapin: {d4}, giving away {e4}', 'C', [
  ['d4', 'Con prisa: nadie defiende {e4}.', 'Too hasty: nobody defends {e4}.', 'd4c5'],
  ['Nxe4', 'Peón de más, sin truco.', 'A clean extra pawn.', 'e4f2'],
], bad)
S('c3-nf3-e4', 2, 'c3', 'Alapin: {Nf3} y regala {e4}', 'Alapin: {Nf3}, giving away {e4}', 'C', [
  ['Nf3', 'No ha visto que {e4} está atacado.', 'They have not seen that {e4} is attacked.', 'f3d4'],
  ['Nxe4', 'Tómalo. Si {Qa4}, el caballo vuelve a {f6}.', 'Take it. If {Qa4}, the knight goes back to {f6}.', 'e4f6'],
], bad)
S('c3-d3', 1, 'c3', 'Alapin: defiende con {d3}', 'Alapin: defends with {d3}', 'C', [
  ['d3', 'Tranquilo: ya no hará {d4} de una vez.', 'Quiet: {d4} will now take two moves.', 'd3e4'],
  ['Nc6', 'Desarrollas.', 'You develop.', 'c6d4'],
  'Nf3',
  ['d5', 'Te llevas el centro.', 'You take the centre.', 'd5e4'],
])
S('c3-bd3', 3, 'c3', 'Alapin: defiende con {Bd3}', 'Alapin: defends with {Bd3}', 'C', [
  ['Bd3', 'Defiende, pero tapa a su peón d.', 'It defends but blocks its d-pawn.', 'd3e4'],
  ['Nc6', 'Desarrollas. Luego, {d5}.', 'You develop. {d5} comes next.', 'd7d5'],
])
S('c3-qc2', 3, 'c3', 'Alapin: defiende con {Qc2}', 'Alapin: defends with {Qc2}', 'C', [
  ['Qc2', 'La dama hace de guardaespaldas.', 'The queen plays bodyguard.', 'c2e4'],
  ['Nc6', 'Desarrollas y miras a {d4}.', 'You develop and look at {d4}.', 'c6d4'],
])
S('c3-f3', 3, 'c3', 'Alapin: defiende con {f3}', 'Alapin: defends with {f3}', 'C', [
  ['f3', 'Le quita a su caballo la mejor casilla.', 'It takes the best square from their own knight.', 'f3e4'],
  ['e5', 'Frenas {d4}: el centro es tuyo.', 'You stop {d4}: the centre is yours.', 'e5d4'],
])
S('c3-bc4-bxf7', 2, 'c3', 'Alapin: {Bc4} y sacrificio en {f7}', 'Alapin: {Bc4} and a sacrifice on {f7}', 'C', [
  ['Bc4', 'Olvida {e4}.', 'They forget {e4}.', 'c4f7'],
  ['Nxe4', 'Tomas. El sacrificio que viene no asusta.', 'You take. The sacrifice that follows is nothing to fear.', 'e4f2'],
  'Bxf7+',
  ['Kxf7', 'Tomas.', 'You take.'],
  'Qh5+',
  ['Kg8', 'Te escondes.', 'You step back.'],
  'Qd5+',
  ['e6', 'Tapas atacando la dama.', 'You block and hit the queen.', 'e6d5'],
  'Qxe4',
  ['d5', 'La echas. Te quedan los dos alfiles y todo el centro.', 'You kick it. You have both bishops and the whole centre.', 'd5e4'],
], bad)
S('c3-bc4-qh5', 3, 'c3', 'Alapin: {Bc4} y la dama a {h5}', 'Alapin: {Bc4} and the queen to {h5}', 'C Bc4 Nxe4', [
  ['Qh5', 'Amenaza mate en {f7}.', 'They threaten mate on {f7}.', 'h5f7'],
  ['e6', 'Lo paras. Sigues con el peón de más.', 'You stop it. You are still a pawn up.'],
])

// ── 2.d4 ──
S('d4-qd1', 1, 'd4', '{d4}, retoma la dama y vuelve a casa', '{d4}, the queen takes and goes home', 'S', [
  ['d4', 'Abre el centro ya.', 'They open the centre at once.', 'd4c5'],
  ['cxd4', 'Cambias un peón de lado por uno central.', 'You trade a side pawn for a central one.'],
  ['Qxd4', 'Retoma con la dama, demasiado pronto.', 'The queen takes back, too early.', 'd4g7'],
  ['Nc6', 'Sacas pieza y la atacas: ganas un turno.', 'You develop and hit it: you gain a move.', 'c6d4'],
  ['Qd1', 'Vuelve a casa.', 'It goes home.'],
  ['Nf6', 'Dos piezas fuera contra ninguna. Atacas {e4}.', 'Two pieces out against none. You hit {e4}.', 'f6e4'],
  'Nc3',
  ['e6', 'Preparas {d5} y abres paso al alfil.', 'You prepare {d5} and open the way for the bishop.', 'd7d5'],
  'Nf3',
  ['Bb4', 'Clavas al defensor de {e4}. Luego, enroque y {d5}.', 'You pin the defender of {e4}. Castling and {d5} come next.', 'b4c3'],
])
S('d4-qe3', 1, 'd4', '{d4} y la dama a {e3}', '{d4} and the queen to {e3}', 'DQ', [
  ['Qe3', 'Estorba a su propio alfil.', 'It blocks its own bishop.', 'e3e4'],
  ['Nf6', 'Atacas {e4}. {Ng4} o {d5} le molestarán.', 'You hit {e4}. {Ng4} or {d5} will bother them.', 'f6e4'],
  'Nc3',
  ['e6', 'La misma colocación: prepara {d5}.', 'The same set-up: it prepares {d5}.', 'd7d5'],
])
S('d4-qa4', 1, 'd4', '{d4} y la dama a {a4}', '{d4} and the queen to {a4}', 'DQ', [
  ['Qa4', 'Mira a tu rey desde lejos.', 'It looks towards your king from afar.', 'a4c6'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  'Nc3',
  ['e6', 'Alfil libre. Luego, {Bb4} o {d5}.', 'Your bishop is free. {Bb4} or {d5} comes next.', 'f8b4'],
])
S('d4-qd3', 2, 'd4', '{d4} y la dama a {d3}', '{d4} and the queen to {d3}', 'DQ', [
  ['Qd3', 'Defiende {e4} y tapa su alfil.', 'It defends {e4} and blocks the bishop.', 'd3e4'],
  ['Nf6', 'Más presión a {e4}.', 'More pressure on {e4}.', 'f6e4'],
  'Nc3',
  ['e6', 'Los mismos pasos. {Nb4} y {d5} están en el aire.', 'The same steps. {Nb4} and {d5} are in the air.', 'd7d5'],
])
S('d4-qd2', 2, 'd4', '{d4} y la dama a {d2}', '{d4} and the queen to {d2}', 'DQ', [
  ['Qd2', 'Encierra a su alfil de {c1}.', 'It shuts in the {c1} bishop.'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  'Nc3',
  ['e6', 'Y a por {d5}.', 'And {d5} comes next.', 'd7d5'],
])
S('d4-qc4', 3, 'd4', '{d4} y la dama a {c4}', '{d4} and the queen to {c4}', 'DQ', [
  ['Qc4', 'La dama sigue en medio de tus piezas.', 'The queen stays among your pieces.', 'c4c6'],
  ['e6', 'Preparas {d5}, que la atacará.', 'You prepare {d5}, which will hit it.', 'd7d5'],
])
S('d4-qc3', 3, 'd4', '{d4} y la dama a {c3}', '{d4} and the queen to {c3}', 'DQ', [
  ['Qc3', 'Ocupa la casilla de su caballo.', 'It takes its own knight’s square.', 'c3g7'],
  ['Nf6', 'Atacas {e4}. Si abres con {e6}, vigila {Bb4}: clava la dama.', 'You hit {e4}. Later, after {e6}, look for {Bb4}: it pins the queen.', 'f6e4'],
])
S('d4-qd5', 3, 'd4', '{d4} y la dama a {d5}', '{d4} and the queen to {d5}', 'DQ', [
  ['Qd5', 'La dama en medio del tablero.', 'The queen in the middle of the board.', 'd5f7'],
  ['Nf6', 'La vuelves a atacar.', 'You hit it again.', 'f6d5'],
])
S('d4-c3', 1, 'd4', 'El gambito Smith-Morra: {c3}', 'The Smith-Morra Gambit: {c3}', 'D', [
  ['c3', 'El Smith-Morra: te ofrece un peón.', 'The Smith-Morra: they offer you a pawn.', 'c3d4'],
  ['Nf6', 'La misma jugada que contra la Alapin. Sigue en «Contra el Smith-Morra».', 'The same move as against the Alapin. It goes on in “Against the Smith-Morra”.', 'f6e4'],
], { also: { 'e4 c5 d4 cxd4 c3': ['dxc3'] } })
S('d4-bc4', 2, 'd4', '{d4} y no retoma: {Bc4}', '{d4} without taking back: {Bc4}', 'D', [
  ['Bc4', 'Mira a {f7} y deja el peón.', 'It eyes {f7} and leaves the pawn.', 'c4f7'],
  ['Nc6', 'Defiendes el peón.', 'You defend the pawn.', 'c6d4'],
  'Nf3',
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
])
S('d4-e5', 2, 'd4', '{d4} y avanza a {e5}: error', '{d4} and pushes to {e5}: a mistake', 'D', [
  ['e5', 'Avanza sin defender el peón.', 'They push without defending the pawn.', 'e5f6'],
  ['Qa5+', 'Jaque y peón: la dama ataca al rey y a {e5} a la vez.', 'Check and a pawn: the queen hits the king and {e5} at once.', 'a5e5'],
], bad)
S('d4-f4', 3, 'd4', '{d4} y luego {f4}', '{d4} and then {f4}', 'D', [
  ['f4', 'Muchos peones y ninguna pieza.', 'Many pawns and no pieces.', 'f4e5'],
  ['d5', 'Golpeas en el centro.', 'You strike in the centre.', 'd5e4'],
])
S('d4-c4', 3, 'd4', '{d4} y luego {c4}', '{d4} and then {c4}', 'D', [
  ['c4', 'Quiere un centro grande, pero ha perdido {d4}.', 'They want a big centre but have lost {d4}.', 'c4d5'],
  ['Nc6', 'Defiendes tu peón de {d4}.', 'You defend your {d4} pawn.', 'c6d4'],
])
S('d4-bd3', 3, 'd4', '{d4} y luego {Bd3}', '{d4} and then {Bd3}', 'D', [
  ['Bd3', 'Bloquea la columna d.', 'It blocks the d-file.', 'd3e4'],
  ['Nc6', 'Tu peón queda bien defendido.', 'Your pawn is well defended.', 'c6d4'],
])

// ── 2.f4: el Grand Prix ──
S('f4-bb5', 1, 'f4', '{f4}: cambia y jaque', '{f4}: trades and check', 'S', [
  ['f4', 'El Grand Prix: quiere {Nf3} y atacar a tu rey.', 'The Grand Prix: they want {Nf3} and an attack on your king.', 'f4f5'],
  ['d5', 'Golpeas en el centro antes de que se prepare.', 'You strike in the centre before they are ready.', 'd5e4'],
  ['exd5', 'Toma.', 'They take.', 'd5e6'],
  ['Nf6', 'No corres con la dama: el peón lo recuperas con el caballo.', 'No need to rush the queen out: the knight wins the pawn back.', 'f6d5'],
  ['Bb5+', 'Jaque para conservar el peón.', 'A check to keep the pawn.', 'b5e8'],
  ['Bd7', 'Tapas ofreciendo el cambio.', 'You block and offer the trade.', 'd7b5'],
  ['Bxd7+', 'Cambia.', 'They trade.', 'd7e8'],
  ['Qxd7', 'Tu dama ya ataca {d5}.', 'Your queen already hits {d5}.', 'd7d5'],
  ['c4', 'Se agarra al peón.', 'They cling to the pawn.', 'c4d5'],
  ['e6', 'Lo ofreces para abrir líneas: su rey sigue en medio.', 'You offer it to open lines: their king is still in the middle.', 'e6d5'],
])
S('f4-bb5-bc4', 3, 'f4', '{f4}: jaque y vuelve a {c4}', '{f4}: check and back to {c4}', 'FX Bb5+ Bd7', [
  ['Bc4', 'Defiende {d5} con el alfil.', 'The bishop defends {d5}.', 'c4d5'],
  ['b5', 'Lo echas, y el peón de {d5} cae.', 'You kick it, and the {d5} pawn falls.', 'b5c4'],
])
S('f4-nc3', 1, 'f4', '{f4}: cambia y {Nc3}', '{f4}: trades and {Nc3}', 'FX', [
  ['Nc3', 'Defiende el peón.', 'They defend the pawn.', 'c3d5'],
  ['Nxd5', 'Peón recuperado. Su {f4} solo le debilita.', 'You have the pawn back. {f4} only weakens them.', 'd5c3'],
])
S('f4-nf3', 1, 'f4', '{f4}: cambia y {Nf3}', '{f4}: trades and {Nf3}', 'FX', [
  ['Nf3', 'Deja el peón y saca piezas.', 'They leave the pawn and develop.', 'f3e5'],
  ['Nxd5', 'Lo recuperas y atacas {f4}.', 'You win it back and hit {f4}.', 'd5f4'],
])
S('f4-c4', 2, 'f4', '{f4}: cambia y defiende con {c4}', '{f4}: trades and defends with {c4}', 'FX', [
  ['c4', 'Quiere quedarse el peón.', 'They want to keep the pawn.', 'c4d5'],
  ['e6', 'Lo ofreces del todo.', 'You offer it outright.', 'e6d5'],
  ['dxe6', 'Lo acepta.', 'They accept.', 'e6f7'],
  ['Bxe6', 'Un peón menos, pero sacas piezas más rápido y {d4} es tuya.', 'A pawn down, but you develop faster and {d4} is yours.', 'e6c4'],
])
S('f4-e5-be2', 1, 'f4', '{f4}: avanza a {e5}', '{f4}: pushes to {e5}', 'F', [
  ['e5', 'Cierra el centro.', 'They close the centre.', 'e5d6'],
  ['Nc6', 'Sacas el caballo y vigilas {d4}.', 'You develop and watch {d4}.', 'c6d4'],
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3d4'],
  ['Bg4', 'Sacas el alfil antes de cerrarle el paso con {e6}, y clavas.', 'The bishop comes out before {e6} shuts it in, and it pins.', 'g4f3'],
  'Be2',
  ['e6', 'Refuerzas el centro.', 'You back up the centre.', 'e6d5'],
  'O-O',
  ['Nh6', 'Camino de {f5}, la casilla ideal contra {f4}.', 'Heading for {f5}, the ideal square against {f4}.', 'h6f5'],
])
S('f4-e5-bb5g', 2, 'f4', '{f4}, {e5} y clava con {Bb5}', '{f4}, {e5} and pins with {Bb5}', 'FE Nf3 Bg4', [
  ['Bb5', 'Clava tu caballo.', 'They pin your knight.', 'b5c6'],
  ['Qb6', 'Lo defiendes atacando el alfil.', 'You defend it by hitting the bishop.', 'b6b5'],
])
S('f4-e5-bb5', 2, 'f4', '{f4}, {e5} y {Bb5} antes', '{f4}, {e5} and an early {Bb5}', 'FE', [
  ['Bb5', 'Clava antes de sacar el caballo.', 'They pin before developing the knight.', 'b5c6'],
  ['Bd7', 'Quitas la clavada.', 'You break the pin.', 'd7c6'],
])
S('f4-e5-d4', 2, 'f4', '{f4}, {e5} y {d4}: error', '{f4}, {e5} and {d4}: a mistake', 'FE', [
  ['d4', 'Lo defiende solo la dama.', 'Only the queen defends it.', 'd4c5'],
  ['Nxd4', 'Peón de más: si la dama toma, tu peón la captura.', 'A pawn up: if the queen takes, your pawn captures it.', 'd4c2'],
], bad)
S('f4-nc3-antes', 2, 'f4', '{f4} y defiende con {Nc3}', '{f4} and defends with {Nc3}', 'F', [
  ['Nc3', 'Defiende {e4}.', 'They defend {e4}.', 'c3e4'],
  ['dxe4', 'Cambias.', 'You trade.'],
  'Nxe4',
  ['Nf6', 'Atacas el caballo sacando el tuyo.', 'You hit the knight with your own.', 'f6e4'],
])
S('f4-d3', 3, 'f4', '{f4} y defiende con {d3}', '{f4} and defends with {d3}', 'F', [
  ['d3', 'Defiende {e4}.', 'They defend {e4}.', 'd3e4'],
  ['dxe4', 'Cambias.', 'You trade.', 'e4d3'],
  'dxe4',
  ['Qxd1+', 'Sin damas no hay ataque, y su rey ya no enroca.', 'No queens, no attack, and their king can no longer castle.'],
  'Kxd1',
  ['Nc6', 'Desarrollas tranquilo.', 'You calmly develop.', 'c6d4'],
])
S('f4-bb5-antes', 3, 'f4', '{f4} y jaque enseguida', '{f4} and check at once', 'F', [
  ['Bb5+', 'Jaque antes de decidir.', 'A check before deciding.', 'b5e8'],
  ['Bd7', 'Tapas. {e4} sigue atacado.', 'You block. {e4} is still under attack.', 'd5e4'],
])

// ── Tranquilas y raras ──
S('d3-nf3', 1, 'otras', 'La tranquila: {d3}', 'The quiet one: {d3}', 'S', [
  ['d3', 'No quiere abrir el juego.', 'They do not want to open the game.', 'd3e4'],
  ['Nc6', 'Desarrollas y vigilas {d4}.', 'You develop and watch {d4}.', 'c6d4'],
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3d4'],
  ['e6', 'Preparas {d5}.', 'You prepare {d5}.', 'd7d5'],
  ['g3', 'Prepara el alfil en {g2}.', 'They prepare the bishop on {g2}.', 'f1g2'],
  ['d5', 'Ya que no lo toma él, el centro es tuyo.', 'They have not taken the centre, so it is yours.', 'd5e4'],
  'Nbd2',
  ['Nf6', 'Presionas {e4}. Luego, {Be7} y enroque.', 'You press {e4}. {Be7} and castling come next.', 'f6e4'],
])
S('d3-f4', 1, 'otras', '{d3} y luego {f4}', '{d3} and then {f4}', 'T', [
  ['f4', 'Prepara un ataque lento.', 'They prepare a slow attack.', 'f4f5'],
  ['d5', 'Contestas en el centro.', 'You answer in the centre.', 'd5e4'],
])
S('d3-g3', 2, 'otras', '{d3} y luego {g3}', '{d3} and then {g3}', 'T', [
  ['g3', 'Alfil a {g2}, sin prisa.', 'Bishop to {g2}, no hurry.', 'f1g2'],
  ['e6', 'Los mismos pasos: {d5}, {Nf6} y {Be7}.', 'The same steps: {d5}, {Nf6} and {Be7}.', 'd7d5'],
])
S('d3-be3', 2, 'otras', '{d3} y luego {Be3}', '{d3} and then {Be3}', 'T', [
  ['Be3', 'Mira a {c5}.', 'It eyes {c5}.', 'e3c5'],
  ['e6', 'Defiendes {c5} y preparas {d5}.', 'You defend {c5} and prepare {d5}.', 'f8c5'],
])
S('d3-c3', 2, 'otras', '{d3} y luego {c3}', '{d3} and then {c3}', 'T', [
  ['c3', 'Todavía piensa en {d4}.', 'They still have {d4} in mind.', 'c3d4'],
  ['d5', 'Te adelantas en el centro.', 'You get to the centre first.', 'd5e4'],
])
S('d3-nc3', 2, 'otras', '{d3} y luego {Nc3}', '{d3} and then {Nc3}', 'T', [
  ['Nc3', 'Vigila {d5}.', 'It watches {d5}.', 'c3d5'],
  ['e6', 'Preparas {d5} de todos modos.', 'You prepare {d5} anyway.', 'd7d5'],
])
S('d3-be2', 3, 'otras', '{d3} y luego {Be2}', '{d3} and then {Be2}', 'T', [
  ['Be2', 'Muy modesto.', 'Very modest.'],
  ['e6', 'Y {d5} en la siguiente.', 'And {d5} on the next move.', 'd7d5'],
])
S('d3-c4', 3, 'otras', '{d3} y luego {c4}', '{d3} and then {c4}', 'T', [
  ['c4', 'Cierra el juego y suelta {d4}.', 'They close the game and let go of {d4}.', 'c4d5'],
  ['e5', 'Te quedas {d4} para tu caballo.', 'You keep {d4} for your knight.', 'c6d4'],
])
S('c4-nc3', 1, 'otras', 'Cierra con {c4}', 'Closes with {c4}', 'S', [
  ['c4', 'Frena {d5}, pero ningún peón podrá ya defender {d4}.', 'It stops {d5}, but no pawn can guard {d4} any more.', 'c4d5'],
  ['Nc6', 'Directo hacia {d4}.', 'Straight towards {d4}.', 'c6d4'],
  ['Nc3', 'Desarrolla.', 'They develop.', 'c3d5'],
  ['e5', 'Cierras el centro: {d4} es una casa para tu caballo.', 'You close the centre: {d4} is a home for your knight.', 'c6d4'],
  'Nf3',
  ['d6', 'Defiendes {e5}. Luego, {Be7}, {Nf6} y enroque.', 'You defend {e5}. {Be7}, {Nf6} and castling come next.', 'd6e5'],
])
S('c4-nf3', 1, 'otras', '{c4} y luego {Nf3}', '{c4} and then {Nf3}', 'S c4 Nc6', [
  ['Nf3', 'Quizá quiera {d4}.', 'They may want {d4}.', 'f3d4'],
  ['e5', 'No le dejas.', 'You do not allow it.', 'e5d4'],
])
S('c4-d3', 2, 'otras', '{c4} y luego {d3}', '{c4} and then {d3}', 'S c4 Nc6', [
  ['d3', 'Todo cerrado.', 'Everything closed.', 'd3e4'],
  ['e5', 'Igual: {d4} para ti.', 'The same: {d4} for you.', 'c6d4'],
])
S('b4-nf3', 1, 'otras', 'El gambito del Ala: {b4}', 'The Wing Gambit: {b4}', 'S', [
  ['b4', 'Te da un peón para llevarse el tuyo del centro.', 'They give a pawn to lure yours away from the centre.', 'b4c5'],
  ['cxb4', 'Tomas.', 'You take.', 'b4a3'],
  ['a3', 'Quiere abrir la columna a.', 'They want to open the a-file.', 'a3b4'],
  ['d5', 'No tomas otra vez: mejor golpeas el centro.', 'You do not take again: better to strike in the centre.', 'd5e4'],
  'exd5',
  ['Qxd5', 'Dama centralizada, y no hay {Nc3} que la eche: tu peón de {b4} vigila.', 'A central queen, and {Nc3} cannot kick it: your {b4} pawn stands guard.', 'b4c3'],
  'Nf3',
  ['e5', 'Peón de más y centro. Muy bien.', 'A pawn up, with the centre. Very good.', 'e5d4'],
])
S('b4-axb4', 2, 'otras', 'Gambito del Ala: la torre cae', 'Wing Gambit: the rook falls', 'W a3 d5 exd5 Qxd5', [
  ['axb4', 'Recupera el peón y abre la diagonal de su torre.', 'They win the pawn back and open the diagonal to their rook.', 'a1a7'],
  ['Qe5+', 'Jaque y torre: la dama ataca al rey y a {a1}.', 'Check and rook: the queen hits the king and {a1}.', 'e5a1'],
], bad)
S('b4-a3-e5', 2, 'otras', 'Gambito del Ala: avanza a {e5}', 'Wing Gambit: pushes to {e5}', 'W a3 d5', [
  ['e5', 'Evita el cambio.', 'They avoid the trade.', 'e5d6'],
  ['Nc6', 'Atacas {e5} con el peón de más.', 'You hit {e5} with your extra pawn in hand.', 'c6e5'],
])
S('b4-a3-axb4', 3, 'otras', 'Gambito del Ala: toma en {b4}', 'Wing Gambit: takes on {b4}', 'W a3 d5', [
  ['axb4', 'Recupera uno.', 'They win one back.', 'a1a7'],
  ['dxe4', 'Y tú tomas otro.', 'And you take another.'],
])
S('b4-d4', 2, 'otras', 'Gambito del Ala: {d4}', 'Wing Gambit: {d4}', 'W', [
  ['d4', 'Ocupa el centro con dos peones.', 'They take the centre with two pawns.', 'd4d5'],
  ['d5', 'Le plantas cara.', 'You stand up to it.', 'd5e4'],
  'e5',
  ['Nc6', 'Desarrollas. Luego, el alfil a {f5}. Peón de más.', 'You develop. The bishop goes to {f5} next. A pawn up.', 'c8f5'],
])
S('b4-bb2', 3, 'otras', 'Gambito del Ala: {Bb2}', 'Wing Gambit: {Bb2}', 'W', [
  ['Bb2', 'Alfil a la diagonal larga.', 'Bishop on the long diagonal.', 'b2g7'],
  ['d5', 'La misma respuesta.', 'The same answer.', 'd5e4'],
])
S('b4-nf3w', 3, 'otras', 'Gambito del Ala: {Nf3}', 'Wing Gambit: {Nf3}', 'W', [
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3d4'],
  ['d5', 'Siempre {d5}.', 'Always {d5}.', 'd5e4'],
])
S('e5-nf3', 1, 'otras', 'Avanza a {e5}', 'Pushes to {e5}', 'S', [
  ['e5', 'Avanza solo, sin ayuda.', 'The pawn advances with no help.', 'e5f6'],
  ['Nc6', 'Lo atacas.', 'You hit it.', 'c6e5'],
  ['Nf3', 'Lo defiende.', 'They defend it.', 'f3e5'],
  ['d6', 'Lo atacas otra vez.', 'You hit it again.', 'd6e5'],
  'exd6',
  ['Qxd6', 'Te quedas con más centro y piezas libres.', 'You have more centre and free pieces.', 'd6d4'],
])
S('e5-bb5', 2, 'otras', '{e5} y clava con {Bb5}', '{e5} and pins with {Bb5}', 'S e5 Nc6 Nf3 d6', [
  ['Bb5', 'Clava al que ataca {e5}.', 'They pin the piece that hits {e5}.', 'b5c6'],
  ['Bd7', 'Quitas la clavada.', 'You break the pin.', 'd7c6'],
])
S('e5-f4', 2, 'otras', '{e5} y lo defiende con {f4}', '{e5} and defends it with {f4}', 'S e5 Nc6', [
  ['f4', 'Lo defiende con otro peón.', 'Another pawn defends it.', 'f4e5'],
  ['d6', 'Lo atacas igual.', 'You hit it anyway.', 'd6e5'],
  'Nf3',
  ['dxe5', 'Cambias y su centro desaparece.', 'You trade, and their centre is gone.'],
])
S('e5-d4', 2, 'otras', '{e5} y {d4}: error', '{e5} and {d4}: a mistake', 'S e5 Nc6', [
  ['d4', 'Defiende un peón con otro que tampoco aguanta.', 'One weak pawn defending another.', 'd4c5'],
  ['cxd4', 'Tomas, y {e5} se queda solo.', 'You take, and {e5} is left alone.', 'c6e5'],
], bad)
S('e5-bb5n', 3, 'otras', '{e5} y {Bb5}: error', '{e5} and {Bb5}: a mistake', 'S e5 Nc6', [
  ['Bb5', 'Ataca el caballo y olvida el peón.', 'They hit the knight and forget the pawn.', 'b5c6'],
  ['Nxe5', 'Peón gratis.', 'A free pawn.', 'e5c4'],
], bad)
S('a3-nf3', 1, 'otras', 'Prepara {b4} con {a3}', 'Prepares {b4} with {a3}', 'S', [
  ['a3', 'Prepara {b4}.', 'They prepare {b4}.', 'b2b4'],
  ['Nc6', 'Vigilas {b4} y {d4}.', 'You watch {b4} and {d4}.', 'c6d4'],
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3d4'],
  ['e6', 'La colocación de siempre: {d5} viene después.', 'The usual set-up: {d5} comes next.', 'd7d5'],
])
S('a3-b4', 2, 'otras', '{a3} y {b4}', '{a3} and {b4}', 'S a3 Nc6', [
  ['b4', 'Te ofrece un peón de lado.', 'They offer a side pawn.', 'b4c5'],
  ['e6', 'No hace falta tomarlo: defiendes {c5} y sigues.', 'No need to take it: you defend {c5} and carry on.', 'f8c5'],
])
S('a3-c3', 3, 'otras', '{a3} y {c3}', '{a3} and {c3}', 'S a3 Nc6', [
  ['c3', 'Dos jugadas de peón: va lento.', 'Two pawn moves: slow.', 'c3d4'],
  ['d5', 'Golpeas ya.', 'You strike at once.', 'd5e4'],
])
S('b3-nf3', 1, 'otras', 'El alfil a {b2}: {b3}', 'The bishop to {b2}: {b3}', 'S', [
  ['b3', 'Prepara el alfil en {b2}.', 'They prepare the bishop on {b2}.', 'c1b2'],
  ['Nc6', 'Desarrollas.', 'You develop.', 'c6d4'],
  ['Bb2', 'Mira a tu flanco de rey.', 'It looks at your kingside.', 'b2g7'],
  ['e5', 'Le cierras la diagonal con un peón bien defendido.', 'You close the diagonal with a well-defended pawn.', 'e5d4'],
  'Nf3',
  ['d6', 'Aseguras {e5}. Su alfil choca con una pared.', 'You secure {e5}. Their bishop runs into a wall.', 'd6e5'],
])
S('b3-bb5', 3, 'otras', '{b3} y luego {Bb5}', '{b3} and then {Bb5}', 'S b3 Nc6', [
  ['Bb5', 'Quiere cambiar en {c6}.', 'They want to trade on {c6}.', 'b5c6'],
  ['Nd4', 'Esquivas el cambio atacando el alfil.', 'You dodge the trade and hit the bishop.', 'd4b5'],
])
S('g3-nf3', 1, 'otras', 'El alfil a {g2}: {g3}', 'The bishop to {g2}: {g3}', 'S', [
  ['g3', 'Prepara el alfil en {g2} demasiado pronto.', 'They prepare the bishop on {g2} too soon.', 'f1g2'],
  ['d5', 'Aprovechas que {e4} aún no está defendido.', 'You use the moment: {e4} is not defended yet.', 'd5e4'],
  ['exd5', 'Cambia.', 'They trade.', 'd5e6'],
  ['Qxd5', 'Tu dama ataca la torre de {h1}.', 'Your queen hits the {h1} rook.', 'd5h1'],
  ['Nf3', 'Tapa.', 'They block.', 'f3e5'],
  ['Bg4', 'Clavas: molestas otra vez.', 'You pin: one more annoyance.', 'g4f3'],
])
S('g3-qf3', 2, 'otras', '{g3} y tapa con la dama', '{g3} and blocks with the queen', 'G exd5 Qxd5', [
  ['Qf3', 'Ofrece el cambio de damas.', 'They offer a queen trade.', 'f3d5'],
  ['Qxf3', 'Lo aceptas.', 'You accept.', 'f3h1'],
])
S('g3-bg2', 2, 'otras', '{g3} y {Bg2}', '{g3} and {Bg2}', 'G', [
  ['Bg2', 'Defiende con retraso.', 'They defend, a little late.', 'g2e4'],
  ['dxe4', 'Tomas. Si retoma, {Nf6} ataca el alfil.', 'You take. If the bishop takes back, {Nf6} hits it.', 'g8f6'],
])
S('g3-e5', 3, 'otras', '{g3} y avanza', '{g3} and pushes', 'G', [
  ['e5', 'Cierra.', 'They close things.', 'e5d6'],
  ['Nc6', 'Atacas {e5}.', 'You hit {e5}.', 'c6e5'],
])
S('bb5-trampa', 2, 'otras', 'El alfil a {b5}: encerrado', 'The bishop to {b5}: trapped', 'S', [
  ['Bb5', 'Un alfil sin nada que atacar.', 'A bishop with nothing to hit.', 'b5d7'],
  ['a6', 'Le preguntas adónde va.', 'You ask where it is going.', 'a6b5'],
  ['Ba4', 'Error: se mete en un callejón.', 'A mistake: it walks into a dead end.', 'a4d7'],
  ['b5', 'Lo empujas.', 'You push it.', 'b5a4'],
  'Bb3',
  ['c4', '¡Encerrado! Ganas una pieza por un peón.', 'Trapped! You win a piece for a pawn.', 'c4b3'],
], { mistake: 2 })
S('bb5-be2', 3, 'otras', '{Bb5} y vuelve a {e2}', '{Bb5} and back to {e2}', 'S Bb5 a6', [
  ['Be2', 'Vuelve: ha perdido un turno.', 'It goes back: a move lost.'],
  ['Nc6', 'Desarrollas con ventaja de tiempo.', 'You develop with time in hand.', 'c6d4'],
])
S('bb5-bc4', 3, 'otras', '{Bb5} y se va a {c4}', '{Bb5} and over to {c4}', 'S Bb5 a6', [
  ['Bc4', 'Llega a {c4} con un turno menos.', 'It reaches {c4} a move behind.', 'c4f7'],
  ['e6', 'Y ahora {b5} o {d5} lo echarán.', 'And now {b5} or {d5} will kick it.', 'd7d5'],
])

// ── La dama sale pronto ──
S('qf3-bc4', 1, 'dama', 'La dama a {f3}', 'The queen to {f3}', 'S', [
  ['Qf3', 'Quiere {Bc4} y mate en {f7}.', 'They want {Bc4} and mate on {f7}.', 'f3f7'],
  ['Nc6', 'Sacas pieza mirando a {d4} y {e5}, donde la atacarás.', 'You develop, looking at {d4} and {e5}, where you can hit it.', 'c6e5'],
  ['Bc4', 'Amenaza mate.', 'They threaten mate.', 'c4f7'],
  ['e6', 'Se acabó la amenaza. {Ne5} viene después, contra dama y alfil.', 'No more threat. {Ne5} is next, against queen and bishop.', 'c6e5'],
])
S('qf3-c3', 3, 'dama', 'La dama a {f3} y luego {c3}', 'The queen to {f3} and then {c3}', 'S Qf3 Nc6', [
  ['c3', 'Cubre {d4}.', 'They cover {d4}.', 'c3d4'],
  ['Nf6', 'Sacas otra pieza y tapas la columna f.', 'Another piece out, and you block the f-file.', 'f6e4'],
])
S('qh5-qe3', 1, 'dama', 'La dama a {h5} y come en {c5}', 'The queen to {h5}, taking on {c5}', 'S', [
  ['Qh5', 'Ataca {c5} y mira a {f7}.', 'They hit {c5} and look at {f7}.', 'h5c5'],
  ['Nf6', 'La atacas. Si come en {c5}, tú comes en {e4}.', 'You hit it. If they take {c5}, you take {e4}.', 'f6h5'],
  ['Qxc5', 'Come.', 'They take.', 'c5c8'],
  ['Nxe4', 'Comes tú, y atacas otra vez la dama.', 'You take too, and hit the queen again.', 'e4c5'],
  ['Qe3', 'Ataca tu caballo.', 'They hit your knight.', 'e3e4'],
  ['d5', 'Lo defiendes. Tienes el centro y él solo ha movido la dama.', 'You defend it. You have the centre; they have only moved the queen.', 'd5e4'],
])
S('qh5-qd4', 3, 'dama', '{Qh5}, come en {c5} y {Qd4}', '{Qh5}, takes on {c5} and {Qd4}', 'H Qxc5 Nxe4', [
  ['Qd4', 'Ataca tu caballo.', 'They hit your knight.', 'd4e4'],
  ['d5', 'Lo defiendes. {Nc6} ganará otro turno.', 'You defend it. {Nc6} will gain another move.', 'b8c6'],
])
S('qh5-qe5', 2, 'dama', '{Qh5} y luego {Qe5}', '{Qh5} and then {Qe5}', 'H', [
  ['Qe5', 'Ataca {c5} y defiende {e4}.', 'They hit {c5} and defend {e4}.', 'e5c5'],
  ['d6', 'La echas y defiendes {c5}.', 'You kick it and defend {c5}.', 'd6e5'],
])
S('qh5-qh4', 2, 'dama', '{Qh5} y luego {Qh4}', '{Qh5} and then {Qh4}', 'H', [
  ['Qh4', 'Se queda cerca.', 'It stays close.', 'h4f6'],
  ['Nc6', 'Desarrollas. {Nd4} ya mira a {c2}.', 'You develop. {Nd4} is coming, against {c2}.', 'c6d4'],
])

// ── ¿Y ahora qué? ──
P('plan-bc4', 1, 'Tras {Bc4} y {d5}: enroca y mira a {h2}', 'After {Bc4} and {d5}: castle and look at {h2}', 'BK O-O Bd6 Re1+ Ne7', [
  ['O-O', 'Tu rey, a salvo.', 'Your king is safe.'],
  ['Bg4', 'Clavas el caballo que defiende {h2}.', 'You pin the knight that defends {h2}.'],
  ['Qc7', 'Dama y alfil en la misma diagonal.', 'Queen and bishop on the same diagonal.'],
], 'Tu peón de {d5} está solo, pero te da espacio: con piezas en el tablero vas bien.', 'Your {d5} pawn is alone, but it gives you space: with pieces on the board you are fine.')
P('plan-c3', 1, 'Contra la Alapin: a por el peón de {d4}', 'Against the Alapin: go for the {d4} pawn', 'AN Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7', [
  ['e6', 'Bloqueas: el peón de {d4} ya no puede avanzar gratis.', 'You block: the {d4} pawn can no longer advance for free.'],
  ['Be7', 'Alfil fuera.', 'Bishop out.'],
  ['O-O', 'Enroque.', 'Castle.'],
  ['Rc8', 'La torre, a la columna abierta.', 'The rook takes the open file.'],
], 'Cambia piezas: cuantas menos quedan, más débil es ese peón.', 'Trade pieces: the fewer there are, the weaker that pawn becomes.')
P('plan-f4', 2, 'Contra {f4}: juega por el centro', 'Against {f4}: play in the centre', 'FX Nf3 Nxd5', [
  ['Nc6', 'Vigilas {d4}.', 'You watch {d4}.'],
  ['g6', 'Haces sitio al alfil.', 'You make room for the bishop.'],
  ['Bg7', 'Apunta a {d4} y {b2}.', 'It points at {d4} and {b2}.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
], '{f4} ya no ataca nada: solo deja agujeros cerca de su rey.', '{f4} no longer attacks anything: it only leaves holes near their king.')
P('plan-d3', 2, 'Contra {d3}: espacio en el flanco de dama', 'Against {d3}: space on the queenside', 'T Nf3 e6 g3 d5 Nbd2 Nf6', [
  ['Be7', 'Desarrollas.', 'You develop.'],
  ['O-O', 'Enroque.', 'Castle.'],
  ['b5', 'Avanzas donde él no tiene piezas.', 'You advance where they have no pieces.'],
  ['a5', 'Sigues ganando sitio.', 'You keep gaining room.'],
], 'Él atacará a tu rey con {e5} y {h4}; tú abre líneas en el otro lado cuanto antes.', 'They will attack your king with {e5} and {h4}; open lines on the other side as soon as you can.')
P('plan-qd1', 2, 'La dama salió y volvió: abre el centro', 'The queen came out and went back: open the centre', 'DQ Qd1 Nf6 Nc3 e6 Nf3 Bb4', [
  ['O-O', 'Tú ya puedes enrocar; él no.', 'You can castle already; they cannot.'],
  ['d5', 'Con más piezas fuera, te conviene abrir.', 'With more pieces out, opening the game suits you.'],
], 'Ve deprisa: tu ventaja es de tiempo y se gasta si esperas.', 'Be quick: your edge is time, and it fades if you wait.')

// ── Lo que no debes hacer ──
V('ne4', 1, 'Saltar a {e4} con el caballo', 'Jumping to {e4} with the knight', 'C e5', 'Ne4', 'd3', 'El caballo se queda sin casillas: {d3} lo ataca y no hay buena salida.', 'The knight runs out of squares: {d3} hits it and there is no good way out.', 'Nd5', 'En el centro, y con {b6} como salida.', 'In the centre, with {b6} as a way out.')
V('d5-pronto', 1, 'Jugar {d5} cuando está {Nc3}', 'Playing {d5} when {Nc3} is there', 'B Nc3', 'd5', 'exd5 exd5 Nxd5', 'Alfil y caballo atacan {d5}: pierdes un peón.', 'Bishop and knight both hit {d5}: you lose a pawn.', 'a6', 'Primero {a6}: {b5} o {d5} vendrán en su momento.', 'First {a6}: {b5} or {d5} will come at the right time.')
V('e5-dama', 2, 'Atacar la dama con un peón colgado', 'Hitting the queen with a loose pawn', 'D Qxd4', 'e5', 'Qxe5+', 'Nadie defiende {e5}: lo come con jaque.', 'Nobody defends {e5}: they take it with check.', 'Nc6', 'El caballo la ataca sin perder nada.', 'The knight hits it and loses nothing.')
V('g6-qh5', 2, 'Echar la dama con {g6}', 'Kicking the queen with {g6}', 'S Qh5', 'g6', 'Qxc5', 'También atacaba {c5}: te lo quita.', 'It was hitting {c5} too: you lose the pawn.', 'Nf6', 'Si come en {c5}, tú comes en {e4}.', 'If they take on {c5}, you take on {e4}.')
V('nf6-exd5', 2, 'No retomar en {d5}', 'Not taking back on {d5}', 'B Nf3 d5 exd5', 'Nf6', 'dxe6 Bxe6 Bxe6 fxe6', 'Aquí no es un gambito: te quedas con un peón menos y el rey abierto.', 'This is no gambit: you end up a pawn down with an open king.', 'exd5', 'Retomas y el alfil sigue atacado.', 'You take back, and the bishop is still hit.')

// ── Partidas comentadas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('e6SxR8jE', source('e6SxR8jE'),
  'e4 c5 c3 Nf6 e5 Nd5 Nf3 Nc6 Bc4 Nb6 Bb3 c4 Bc2 d6 exd6 Qxd6 O-O Bg4 h3 Bh5 Re1 O-O-O Be4 e6 b3 f5 Bc2 g6 bxc4 e5 d4 exd4 Bg5 Bg7 Bxd8 Rxd8 Qd3 Qf4 Qd2 Qxd2 Nbxd2 dxc3 Nb3 Bxf3 gxf3 Nb4 Re2 Nxc4 Rc1 b5 Na1 Bh6 Rb1 a5 Kg2 Nd2 Rbe1 Bf4 Re7 Rd7 Re8+ Kc7 Ra8 a4 Re6 Kb7 Rae8 Bd6 Bd1 Nd5 Re1 Nf4+ Kh1 Bc5 Be2 Nxe2 R1xe2 b4 R2e5 Rc7',
  'Gawain Jones', 'Viswanathan Anand', ['Wijk aan Zee (Países Bajos)', 'Wijk aan Zee (Netherlands)'], 2018, '0-1',
  ['Contra la Alapin, un excampeón del mundo juega justo lo que has aprendido.', 'Against the Alapin, a former world champion plays exactly what you have learned.'], [
    [4, 'La respuesta de esta guía: atacar {e4}.', 'This guide’s answer: hit {e4}.', 'f6e4'],
    [12, '{c4}: echa al alfil y frena {d4}.', '{c4}: it kicks the bishop and holds {d4} back.', 'c4b3'],
    [18, 'Clava el caballo. Hasta aquí, tu línea.', 'He pins the knight. Up to here, your line.', 'g4f3'],
    [22, 'Enroque largo: su torre ya mira a la columna d.', 'Castling long: his rook already looks down the d-file.', 'd8d6'],
    [31, 'Las blancas abren el centro con el rey de Anand enfrente… y es un error. ¿Qué harías?', 'White opens the centre facing Anand’s king… and it is a mistake. What would you do?', { bad: true, ask: true }],
    [32, 'Toma. Le da igual perder la torre de {d8} por el alfil.', 'He takes. He does not mind losing the {d8} rook for the bishop.', 'd4c3'],
    [36, 'Ha dado torre por alfil, pero sus peones y piezas dominan.', 'He gave a rook for a bishop, but his pawns and pieces rule.', 'b6c4'],
    [41, 'Le queda un peón muy avanzado. ¿Cómo sigues?', 'He has a far-advanced pawn. How do you go on?', { ask: true }],
    [42, 'Otro peón adelante: {c3} será una espina hasta el final.', 'Another pawn forward: {c3} will be a thorn to the end.', 'c3d2'],
    [80, 'Las blancas se rinden: no pueden con el alfil, el caballo y los peones.', 'White resigns: the bishop, the knight and the pawns are too much.', 'c5f2'],
  ])
J('f3LCTmPV', source('f3LCTmPV'),
  'e4 c5 Nc3 a6 Bc4 e6 a4 Nc6 f4 Nf6 e5 d5 Bf1 Nd7 Nf3 f6 exf6 Nxf6 d3 Bd6 Qe2 O-O Bd2 e5 fxe5 Nxe5 O-O-O Neg4 Bg5 h6 Bxf6 Nxf6 Kb1 b5 Qd2 bxa4 Nxa4 Bd7 Nc3 Rb8 Re1 Qa5 Nd1 Rb4 c3 Ra4',
  'Dragan Popadic', 'Nikola Sedlak', ['Vrnjačka Banja (Serbia y Montenegro)', 'Vrnjačka Banja (Serbia and Montenegro)'], 2005, '0-1',
  ['Contra {Bc4}: cierra con {e6}, golpea con {d5} y ataca. En 23 jugadas.', 'Against {Bc4}: close with {e6}, strike with {d5} and attack. In 23 moves.'], [
    [6, 'La colocación de la guía: {e6} y {a6}, aquí por otro orden.', 'This guide’s set-up: {e6} and {a6}, here by another order.', 'e6d5'],
    [12, 'El golpe {d5} ataca el alfil.', 'The {d5} strike hits the bishop.', 'd5c4'],
    [13, 'El alfil vuelve a su casa: varias jugadas perdidas.', 'The bishop goes back home: several moves lost.'],
    [16, 'Abre el centro, que le conviene a quien va por delante.', 'He opens the centre, which suits the side that is ahead.', 'f6e5'],
    [21, 'Otra jugada sin desarrollar. Las negras enrocan y van más rápido.', 'Another non-developing move. Black castles and is faster.', { bad: true }],
    [30, 'Pregunta al alfil.', 'He questions the bishop.', 'h6g5'],
    [34, 'Los reyes, en lados opuestos: a por el suyo con los peones.', 'Kings on opposite sides: the pawns go after the white one.', 'b5a4'],
    [43, 'Las blancas se defienden mal. Busca la entrada de la torre.', 'White defends badly. Find the way in for the rook.', { bad: true, ask: true }],
    [44, 'La torre entra y prepara el golpe por la columna a.', 'The rook gets in and prepares to hit down the a-file.', 'b4b2'],
    [45, 'Ataca la torre… y es el último error. ¿Qué jugó Sedlak?', 'White hits the rook… the last mistake. What did Sedlak play?', { bad: true, ask: true }],
    [46, 'La torre va a {a4} y amenaza {Ra1}. El rey está solo: las blancas se rinden.', 'The rook goes to {a4}, threatening {Ra1}. The king is alone: White resigns.', 'a4a1'],
  ])
J('CXekI4rp', source('CXekI4rp'),
  'e4 c5 f4 d5 e5 Nc6 Nf3 Bg4 h3 Bxf3 Qxf3 e6 c3 g5 Bb5 gxf4 O-O Bh6 d3 Qh4 Bxf4 Bxf4 Qxf4 Qxf4 Rxf4 Ne7 d4 O-O Bxc6 bxc6 dxc5 Ng6 Rg4 Kh8 Rg5 h6 Rh5 Kh7 g3 f6 exf6 Rxf6 Nd2 Rg8 Rf1 Nf4 Rh4 Rxg3+ Kh1 e5 c4 Rd3 Nf3 Ng6 Ng5+ Kg7 Ne6+ Rxe6 cxd5 cxd5 Ra4 a6 Rb4 Nf4 Rb6 Rxh3+ Kg1 Rg3+ Kh1 Reg6 Rxg6+ Kxg6 c6 Kf5 a4 a5 Rc1 Rg8 Rc5 d4',
  'Herbert Gohlke', 'Matthias Wahls', ['Berlín (Alemania)', 'Berlin (Germany)'], 1994, '0-1',
  ['Contra el Grand Prix: quien quería atacar acaba con el rey solo.', 'Against the Grand Prix: the side that wanted to attack ends up with a lonely king.'], [
    [4, 'El golpe en el centro contra {f4}.', 'The strike in the centre against {f4}.', 'd5e4'],
    [8, 'Hasta aquí, tu línea: el alfil sale antes de {e6}.', 'Up to here, your line: the bishop comes out before {e6}.', 'g4f3'],
    [16, 'El peón de {f4} ha caído: su ataque se queda sin base.', 'The {f4} pawn has fallen: the attack has lost its base.'],
    [24, 'Sin damas ya no hay ataque.', 'No queens, no attack.', 'f4e5'],
    [36, 'Ataca la torre, que se aleja sola.', 'He hits the rook, and it wanders off alone.', 'h6g5'],
    [44, 'Torre frente a su rey. Solo la tapa el caballo, y puede saltar.', 'The rook faces the king. Only the knight is in the way, and it can jump.', 'g6f4'],
    [45, 'La torre sale a {f1} y deja pasar un golpe. ¿Lo ves?', 'The rook goes to {f1} and allows a shot. Can you see it?', { bad: true, ask: true }],
    [46, 'El caballo ataca la torre de {h5}, y el peón de {g3} no puede tomarlo: está clavado.', 'The knight hits the {h5} rook, and the {g3} pawn cannot take it: it is pinned.', 'f4h5'],
    [47, 'La torre se salva. ¿Y ahora?', 'The rook gets away. And now?', { ask: true }],
    [48, 'Peón y jaque.', 'A pawn, and check.', 'g3g1'],
    [58, 'Se come el caballo que lo atacaba.', 'He removes the knight that was attacking him.', 'e6e5'],
    [66, 'Otro peón con jaque.', 'Another pawn with check.', 'h3h1'],
    [80, 'Los peones negros avanzan y el rey blanco no puede salir. Las blancas se rinden.', 'The black pawns advance and the white king cannot get out. White resigns.', 'd4d3'],
  ])

save({
  id: 'antisiciliana', name: ['Contra las antisicilianas', 'Against the Anti-Sicilians'], eco: 'B20', color: 'black', start: 'e4 c5 Bc4',
  starts: ['e4 c5 c3', 'D Qxd4', 'D Bc4', 'D e5', 'e4 c5 f4', 'e4 c5 d3', 'e4 c5 c4', 'e4 c5 b4', 'e4 c5 e5', 'e4 c5 Qf3', 'e4 c5 a3', 'e4 c5 Qh5', 'e4 c5 b3', 'e4 c5 g3', 'e4 c5 Bb5'].map((s) => s.replace(/^D/, 'e4 c5 d4 cxd4')),
  met: true, reachFrom: 2,
  lead: ['Qué hacer cuando no juega {Nf3} y {d4}. Una sola guía para las cuatro Sicilianas.', 'What to do when they avoid {Nf3} and {d4}. One guide for all four Sicilians.'],
  honest: ['Entre aficionados es lo normal: más de 4 de cada 10 no juegan ni {Nf3} ni {Nc3}. Bien contestadas, ninguna te da problemas, pero hay que saber cuál es cuál.', 'Among club players this is the norm: more than 4 in 10 play neither {Nf3} nor {Nc3}. Answered well, none of these gives you trouble, but you need to tell them apart.'],
}, [
  ['bc4', 'El alfil a {c4}', 'The bishop to {c4}'],
  ['c3', 'La Alapin: {c3}', 'The Alapin: {c3}'],
  ['d4', 'Abre ya: {d4}', 'Opens at once: {d4}'],
  ['f4', 'El Grand Prix: {f4}', 'The Grand Prix: {f4}'],
  ['otras', 'Tranquilas y raras', 'Quiet and rare moves'],
  ['dama', 'Sale la dama', 'The queen comes out'],
])
