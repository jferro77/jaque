// Caro-Kann (1.e4 c6), con negras. node scripts/guides/caro.mjs
import { maker } from './maker.mjs'
const { S, P, V, J, save } = maker([
  // Las que se apoyan en otra van antes que ella.
  ['AT', 'AN Bd3 Bxd3 Qxd3 c5'],
  ['AB', 'AN Be2 c5'],
  ['AN', 'A Nf3 e6'],
  ['AD', 'A Bd3 Bxd3 Qxd3 e6'],
  ['A', 'D e5 Bf5'],
  ['XC', 'XB c3 Nf6'],
  ['XB', 'X Bd3 Nc6'],
  ['XN', 'X Nf3 Nc6'],
  ['PN', 'P Nc3 e6 Nf3 Be7'],
  ['P', 'X c4 Nf6'],
  ['X', 'D exd5 cxd5'],
  ['CH', 'CG h4 h6'],
  ['CG', 'C Ng3 Bg6'],
  ['CJ', 'C Ng5 e6'],
  ['C', 'D Nc3 dxe4 Nxe4 Bf5'],
  ['D', 'e4 c6 d4 d5'],
  ['NE', 'N e5 Bg4'],
  ['NX', 'N exd5 cxd5'],
  ['N', 'e4 c6 Nf3 d5'],
  ['T', 'e4 c6 Nc3 d5 Nf3 Bg4'],
  ['B', 'e4 c6 Bc4 d5 exd5 cxd5'],
])
const bad = { mistake: 0 }

// ── El Avance: 3.e5 ──
S('principal', 1, 'avance', 'La Caro-Kann, de principio a fin', 'The Caro-Kann, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['c6', 'Parece tímida, pero prepara {d5} con un peón detrás.', 'It looks shy, but it prepares {d5} with a pawn behind it.', 'c6d5'],
  ['d4', 'Dos peones en el centro.', 'Two pawns in the centre.'],
  ['d5', 'Atacas {e4}. Si cambia, retomas con el peón c.', 'You hit {e4}. If they trade, you take back with the c-pawn.', 'd5e4'],
  ['e5', 'El Avance: gana sitio y quita {f6} a tu caballo.', 'The Advance: they gain space and take {f6} from your knight.', 'e5f6'],
  ['Bf5', 'La gran idea: el alfil sale antes de cerrar con {e6}.', 'The big idea: the bishop gets out before {e6} shuts the door.', 'f5c2'],
  ['Nf3', 'Lo natural.', 'The natural move.', 'f3d4'],
  ['e6', 'Ahora sí: cierras el centro con el alfil ya fuera.', 'Now it is time: you close the centre with the bishop already out.', 'e6d5'],
  ['Bd3', 'Quiere cambiar alfiles.', 'They want to trade bishops.', 'd3f5'],
  ['Bxd3', 'Cambia encantado: ese era su mejor alfil.', 'Trade happily: that was their best bishop.'],
  ['Qxd3', 'Retoma con la dama.', 'The queen takes back.', 'd3b5'],
  ['c5', 'El golpe de la Caro: atacas {d4}, la base de sus peones.', 'The Caro strike: you hit {d4}, the base of their pawns.', 'c5d4'],
  ['c3', 'Lo sostiene.', 'They support it.', 'c3d4'],
  ['Nc6', 'Otro atacante contra {d4}.', 'One more attacker against {d4}.', 'c6d4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nge7', 'Este caballo no va a {f6}: por {e7} llegará a {f5}, y también atacará {d4}.', 'This knight does not go to {f6}: through {e7} it reaches {f5}, and hits {d4} too.', 'e7f5'],
])
S('at-oo', 1, 'avance', 'El Avance: cambia alfiles y enroca', 'The Advance: trades bishops and castles', 'AT', [
  ['O-O', 'Deja {d4} para luego.', 'They leave {d4} for later.'],
  ['Nc6', 'Dos atacantes contra {d4}.', 'Two attackers against {d4}.', 'c6d4'],
])
S('at-cxd3', 2, 'avance', 'El Avance: retoma en {d3} con el peón', 'The Advance: takes back on {d3} with the pawn', 'AN Bd3 Bxd3', [
  ['cxd3', 'Dobla sus propios peones.', 'They double their own pawns.', 'd3e4'],
  ['c5', 'El mismo golpe contra {d4}.', 'The same strike against {d4}.', 'c5d4'],
])
S('an-be2', 1, 'avance', 'El Avance tranquilo: {Be2}', 'The quiet Advance: {Be2}', 'AN', [
  ['Be2', 'Prepara el enroque sin cambiar alfiles.', 'They get ready to castle without trading bishops.'],
  ['c5', 'No esperes: a por {d4}.', 'Do not wait: go for {d4}.', 'c5d4'],
  ['Be3', 'Defiende {d4} con el alfil.', 'The bishop defends {d4}.', 'e3d4'],
  ['Nd7', 'Este caballo apoya {c5} y mira a {e5}.', 'This knight backs up {c5} and eyes {e5}.', 'd7e5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Ne7', 'Camino de {c6} o {g6}, y luego enrocas.', 'On its way to {c6} or {g6}, and then you castle.', 'e7c6'],
])
S('ab-oo', 1, 'avance', 'El Avance tranquilo: enroca', 'The quiet Advance: castles', 'AB', [
  ['O-O', 'Primero el rey.', 'The king first.'],
  ['Nc6', 'Más presión sobre {d4}.', 'More pressure on {d4}.', 'c6d4'],
])
S('ab-c3', 1, 'avance', 'El Avance tranquilo: {c3}', 'The quiet Advance: {c3}', 'AB', [
  ['c3', 'Sostiene {d4} con otro peón.', 'Another pawn holds {d4}.', 'c3d4'],
  ['Nc6', 'La misma presión. Luego, {Qb6}.', 'The same pressure. Next comes {Qb6}.', 'c6d4'],
])
S('an-nc3', 1, 'avance', 'El Avance con {Nf3} y {Nc3}', 'The Advance with {Nf3} and {Nc3}', 'AN', [
  ['Nc3', 'Sale el otro caballo, pero ya no podrá jugar {c3}.', 'The other knight comes out, but now {c3} is not possible.', 'c3b5'],
  ['c5', 'Por eso {c5} molesta aún más.', 'That is why {c5} hurts even more.', 'c5d4'],
  ['dxc5', 'Come y suelta el centro.', 'They take and let go of the centre.'],
  ['Bxc5', 'Recuperas el peón sacando el alfil, que mira a {f2}.', 'You win the pawn back and bring out the bishop, which eyes {f2}.', 'c5f2'],
])
S('an-nc3-bb5', 2, 'avance', 'El Avance con {Nc3} y jaque', 'The Advance with {Nc3} and a check', 'AN Nc3 c5', [
  ['Bb5+', 'Un jaque para frenarte.', 'A check to slow you down.', 'b5e8'],
  ['Nc6', 'Tapas sacando pieza.', 'You block and develop.', 'c6d4'],
])
S('an-c3', 2, 'avance', 'El Avance: refuerza con {c3} pronto', 'The Advance: an early {c3}', 'AN', [
  ['c3', 'Sostiene {d4} antes de que ataques.', 'They support {d4} before you attack it.', 'c3d4'],
  ['c5', 'Atacas igual.', 'You attack it all the same.', 'c5d4'],
  'Be2',
  ['Nc6', 'La posición que ya conoces.', 'The position you already know.', 'c6d4'],
])
S('an-c3-bd3', 2, 'avance', 'El Avance: {c3} y luego {Bd3}', 'The Advance: {c3} and then {Bd3}', 'AN c3 c5', [
  ['Bd3', 'Ofrece el cambio más tarde.', 'They offer the trade later.', 'd3f5'],
  ['Bxd3', 'Cambias igual.', 'You trade all the same.'],
  'Qxd3',
  ['Nc6', 'Y presionas {d4}.', 'And you press on {d4}.', 'c6d4'],
])
S('an-c4', 2, 'avance', 'El Avance y rompe con {c4}', 'The Advance, breaking with {c4}', 'AN', [
  ['c4', 'Abre el centro.', 'They open the centre.', 'c4d5'],
  ['dxc4', 'Tomas: {d5} queda libre para tus caballos.', 'You take: {d5} is free for your knights.'],
  ['Bxc4', 'Recupera.', 'They take back.', 'c4e6'],
  ['Ne7', 'Camino de {d5}. Su peón de {d4} ya no tiene otro peón que lo defienda.', 'Heading for {d5}. The {d4} pawn has no other pawn left to defend it.', 'e7d5'],
])
S('an-h3', 3, 'avance', 'El Avance y pierde un turno con {h3}', 'The Advance, losing a move with {h3}', 'AN', [
  ['h3', 'Prepara {g4}, sin prisa.', 'They prepare {g4}, in no hurry.', 'g2g4'],
  ['c5', 'Aprovechas el turno.', 'You make use of the free move.', 'c5d4'],
  'c3',
  ['Nc6', 'Como siempre.', 'As always.', 'c6d4'],
])
S('an-bg5', 3, 'avance', 'El Avance y saca el alfil a {g5}', 'The Advance with the bishop to {g5}', 'AN', [
  ['Bg5', 'Ataca tu dama y deja sola {b2}.', 'They hit your queen and leave {b2} alone.', 'g5d8'],
  ['Qb6', 'Te apartas atacando {b2}.', 'You step aside and hit {b2}.', 'b6b2'],
  ['b3', 'Lo defiende.', 'They defend it.'],
  ['c5', 'Y golpeas {d4}.', 'And you hit {d4}.', 'c5d4'],
])
S('an-nh4', 1, 'avance', 'Ataca tu alfil y pierde el caballo: error', 'Hits your bishop and loses the knight: a mistake', 'AN', [
  ['Nh4', 'Va a por tu alfil sin mirar atrás.', 'They go for your bishop without looking back.', 'h4f5'],
  ['Qxh4', 'Con {e6}, tu dama ve {h4}. Caballo gratis.', 'After {e6}, your queen sees {h4}. A free knight.', 'h4d4'],
], bad)
S('ad', 1, 'avance', 'El Avance y cambia alfiles enseguida', 'The Advance, trading bishops at once', 'A', [
  ['Bd3', 'Ofrece el cambio ya.', 'They offer the trade right away.', 'd3f5'],
  ['Bxd3', 'Cambias: era su mejor alfil.', 'You trade: that was their best bishop.'],
  ['Qxd3', 'La dama retoma.', 'The queen takes back.', 'd3b5'],
  ['e6', 'Cierras el centro. Lo siguiente, {c5}.', 'You close the centre. {c5} comes next.', 'e6d5'],
  'Nf3',
  ['c5', 'El golpe de siempre.', 'The usual strike.', 'c5d4'],
  ['c4', 'Ataca {d5} y abre todo.', 'They hit {d5} and open everything.', 'c4d5'],
  ['cxd4', 'Comes primero. Si él come en {d5}, retomas con la dama.', 'You take first. If they take on {d5}, you take back with the queen.', 'd8d5'],
])
S('ad-f4', 2, 'avance', 'El Avance, cambia y juega {f4}', 'The Advance, trades and plays {f4}', 'AD', [
  ['f4', 'Otro peón para sostener {e5}, pero su alfil de {c1} se queda dentro.', 'One more pawn to hold {e5}, but the {c1} bishop is stuck inside.', 'f4e5'],
  ['c5', 'A por {d4}, como siempre.', 'Go for {d4}, as always.', 'c5d4'],
  'c3',
  ['Nc6', 'Más presión.', 'More pressure.', 'c6d4'],
])
S('ad-c3', 2, 'avance', 'El Avance, cambia y juega {c3}', 'The Advance, trades and plays {c3}', 'AD', [
  ['c3', 'Refuerza {d4}.', 'They back up {d4}.', 'c3d4'],
  ['c5', 'Lo atacas igual.', 'You attack it all the same.', 'c5d4'],
  'Ne2',
  ['Nc6', 'Dos atacantes.', 'Two attackers.', 'c6d4'],
])
S('ad-ne2', 2, 'avance', 'El Avance, cambia y saca {Ne2}', 'The Advance, trades and plays {Ne2}', 'AD', [
  ['Ne2', 'Deja libre el peón f.', 'It leaves the f-pawn free.', 'e2f4'],
  ['c5', 'El golpe no cambia.', 'The strike does not change.', 'c5d4'],
])
S('ad-nc3', 3, 'avance', 'El Avance, cambia y saca {Nc3}', 'The Advance, trades and plays {Nc3}', 'AD', [
  ['Nc3', 'Tapa su peón c.', 'It blocks the c-pawn.', 'c3b5'],
  ['c5', 'Perfecto para ti: no podrá jugar {c3}.', 'Perfect for you: {c3} is not possible.', 'c5d4'],
])
S('ad-cxd3', 3, 'avance', 'El Avance y retoma enseguida con el peón', 'The Advance, taking back at once with the pawn', 'A Bd3 Bxd3', [
  ['cxd3', 'Un peón doblado, y la dama en casa.', 'A doubled pawn, and the queen stays home.', 'd3e4'],
  ['e6', 'Tus pasos no cambian.', 'Your steps do not change.', 'c6c5'],
])
S('a-f4', 1, 'avance', 'El Avance con {f4}', 'The Advance with {f4}', 'A', [
  ['f4', 'Una muralla de peones, pero sin piezas fuera.', 'A wall of pawns, but no pieces out.', 'f4e5'],
  ['e6', 'Tus pasos de siempre.', 'Your usual steps.', 'c6c5'],
  ['Nf3', 'Saca el caballo.', 'The knight comes out.', 'f3d4'],
  ['c5', 'A la base: {d4}.', 'At the base: {d4}.', 'c5d4'],
  'c3',
  ['Nc6', 'La misma presión.', 'The same pressure.', 'c6d4'],
])
S('a-f4-g4', 2, 'avance', 'Avanza {f4} y {g4}: error', 'Pushes {f4} and {g4}: a mistake', 'A f4 e6', [
  ['g4', 'Echa a tu alfil y destapa a su rey.', 'They kick your bishop and uncover their king.', 'g4f5'],
  ['Qh4+', '¡Jaque! Su rey no puede quedarse en casa.', 'Check! Their king cannot stay home.', 'h4e1'],
], bad)
S('a-f4-bd3', 3, 'avance', 'El Avance con {f4} y {Bd3}', 'The Advance with {f4} and {Bd3}', 'A f4 e6', [
  ['Bd3', 'Ofrece el cambio.', 'They offer the trade.', 'd3f5'],
  ['Bxd3', 'Cambias.', 'You trade.'],
  'Qxd3',
  ['c5', 'Y golpeas.', 'And you strike.', 'c5d4'],
])
S('a-h4', 1, 'avance', 'El Avance agresivo: {h4}', 'The aggressive Advance: {h4}', 'A', [
  ['h4', 'Una trampa: si juegas {e6}, {g4} y {h5} encierran a tu alfil.', 'A trap: if you play {e6}, {g4} and {h5} lock up your bishop.', 'g2g4'],
  ['h5', 'La respuesta: frenas {g4}.', 'The answer: you stop {g4}.', 'h5g4'],
  ['c4', 'Entonces golpea en el centro.', 'So they strike in the centre.', 'c4d5'],
  ['e6', 'Sostienes {d5}.', 'You hold {d5}.', 'e6d5'],
  ['Nc3', 'Más presión.', 'More pressure.', 'c3d5'],
  ['Ne7', 'El caballo defiende {d5} y tu alfil.', 'The knight guards {d5} and your bishop.', 'e7d5'],
])
S('a-h4-bd3', 2, 'avance', 'El Avance con {h4} y {Bd3}', 'The Advance with {h4} and {Bd3}', 'A h4 h5', [
  ['Bd3', 'Cambia alfiles.', 'They trade bishops.', 'd3f5'],
  ['Bxd3', 'Aceptas.', 'You accept.'],
  ['Qxd3', 'Retoma.', 'They take back.', 'd3b5'],
  ['e6', 'Tus pasos.', 'Your steps.', 'c6c5'],
  'Nf3',
  ['c5', 'Y el golpe.', 'And the strike.', 'c5d4'],
])
S('a-h4-nf3', 3, 'avance', 'El Avance con {h4} y {Nf3}', 'The Advance with {h4} and {Nf3}', 'A h4 h5', [
  ['Nf3', 'Mira a {g5}.', 'It eyes {g5}.', 'f3g5'],
  ['e6', 'Ahora {e6} ya no tiene peligro.', 'Now {e6} is no longer dangerous.', 'c6c5'],
])
S('a-nc3', 1, 'avance', 'El Avance al ataque: {Nc3} y {g4}', 'The attacking Advance: {Nc3} and {g4}', 'A', [
  ['Nc3', 'Prepara un ataque con sus peones.', 'They prepare a pawn attack.', 'c3b5'],
  ['e6', 'Tus pasos.', 'Your steps.', 'c6c5'],
  ['g4', 'Persigue a tu alfil.', 'They chase your bishop.', 'g4f5'],
  ['Bg6', 'Un paso atrás.', 'One step back.', 'g6c2'],
  ['Nge2', 'Quiere saltar a {f4}.', 'They want to jump to {f4}.', 'e2f4'],
  ['c5', 'Golpea en el centro: es la mejor respuesta a un ataque por el lado.', 'Strike in the centre: it is the best answer to a flank attack.', 'c5d4'],
  ['h4', 'Amenaza atrapar a tu alfil con {h5}.', 'They threaten to trap your bishop with {h5}.', 'h4h5'],
  ['h5', 'Lo paras.', 'You stop it.', 'h5g4'],
  ['Nf4', 'Ataca {g6} y {h5}.', 'They hit {g6} and {h5}.', 'f4g6'],
  ['Bh7', 'Tu alfil sigue vivo, y su centro está a punto de caer.', 'Your bishop lives on, and their centre is about to fall.', 'h7c2'],
])
S('a-nc3-g4-nf4', 3, 'avance', '{Nc3}, {g4} y salta a {f4}', '{Nc3}, {g4} and a jump to {f4}', 'A Nc3 e6 g4 Bg6 Nge2 c5', [
  ['Nf4', 'Va a por tu alfil.', 'They go for your bishop.', 'f4g6'],
  ['Nc6', 'Tú, a por {d4}.', 'You go for {d4}.', 'c6d4'],
])
S('a-nc3-g4-h4', 2, 'avance', '{Nc3}, {g4} y {h4}', '{Nc3}, {g4} and {h4}', 'A Nc3 e6 g4 Bg6', [
  ['h4', 'Amenaza {h5}.', 'They threaten {h5}.', 'h4h5'],
  ['h5', 'Siempre igual: frenas el peón.', 'Always the same: you stop the pawn.', 'h5g4'],
])
S('a-nc3-bd3', 2, 'avance', 'El Avance con {Nc3} y {Bd3}', 'The Advance with {Nc3} and {Bd3}', 'A Nc3 e6', [
  ['Bd3', 'Cambia alfiles.', 'They trade bishops.', 'd3f5'],
  ['Bxd3', 'Aceptas.', 'You accept.'],
  'Qxd3',
  ['c5', 'Golpe a {d4}.', 'A strike at {d4}.', 'c5d4'],
])
S('a-nc3-be3', 3, 'avance', 'El Avance con {Nc3} y {Be3}', 'The Advance with {Nc3} and {Be3}', 'A Nc3 e6', [
  ['Be3', 'Se adelanta a {c5}.', 'They get ready for {c5}.', 'e3d4'],
  ['Nd7', 'Lo preparas con el caballo.', 'You prepare it with the knight.', 'd7e5'],
])
S('a-c3', 1, 'avance', 'El Avance con {c3}', 'The Advance with {c3}', 'A', [
  ['c3', 'Lo más prudente.', 'The cautious choice.', 'c3d4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'c6c5'],
  'Bd3',
  ['Bxd3', 'Cambias.', 'You trade.'],
  'Qxd3',
  ['c5', 'Y golpeas {d4}.', 'And you hit {d4}.', 'c5d4'],
])
S('a-c3-be3', 3, 'avance', 'El Avance con {c3} y {Be3}', 'The Advance with {c3} and {Be3}', 'A c3 e6', [
  ['Be3', 'Más defensas para {d4}.', 'More defenders for {d4}.', 'e3d4'],
  ['Nd7', 'Preparas {c5} con calma.', 'You prepare {c5} calmly.', 'd7c5'],
])
S('a-g4', 1, 'avance', 'El Avance y {g4} enseguida', 'The Advance and {g4} at once', 'A', [
  ['g4', 'Echa a tu alfil.', 'They kick your bishop.', 'g4f5'],
  ['Be4', 'No huyas todavía: atacas la torre de {h1}.', 'Do not run yet: you hit the {h1} rook.', 'e4h1'],
  ['f3', 'Lo tapa, y su rey se queda sin abrigo.', 'They block it, and their king loses its cover.', 'f3e4'],
  ['Bg6', 'Ahora sí. Sus peones están muy adelantados.', 'Now you go. Their pawns are far too advanced.', 'g6c2'],
])
S('a-g4-nf3', 3, 'avance', '{g4} y tapa con el caballo', '{g4}, blocking with the knight', 'A g4 Be4', [
  ['Nf3', 'Protege la torre.', 'It protects the rook.', 'f3d4'],
  ['e6', 'Cierras y sigues con {c5}.', 'You close up and go on with {c5}.', 'c6c5'],
])
S('a-c4', 2, 'avance', 'El Avance y {c4}', 'The Advance and {c4}', 'A', [
  ['c4', 'Golpea {d5}.', 'They hit {d5}.', 'c4d5'],
  ['e6', 'Lo sostienes.', 'You support it.', 'e6d5'],
  ['Nc3', 'Más presión.', 'More pressure.', 'c3d5'],
  ['Ne7', 'Otro defensor, listo para {f5}.', 'One more defender, ready for {f5}.', 'e7d5'],
])
S('a-be2', 3, 'avance', 'El Avance con {Be2} antes que el caballo', 'The Advance with {Be2} before the knight', 'A', [
  ['Be2', 'Tranquilo.', 'Quiet.'],
  ['e6', 'Tus pasos.', 'Your steps.', 'c6c5'],
])
S('a-be3', 3, 'avance', 'El Avance con {Be3} pronto', 'The Advance with an early {Be3}', 'A', [
  ['Be3', 'Vigila {c5}.', 'It watches {c5}.', 'e3d4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'e6d5'],
  'Nf3',
  ['Nd7', 'Con {c5} vigilada, primero el caballo.', 'With {c5} under watch, the knight goes first.', 'd7c5'],
])
S('a-qf3', 2, 'avance', 'Ataca tu alfil con la dama: error', 'Hits your bishop with the queen: a mistake', 'A', [
  ['Qf3', 'Parece activa, pero suelta {c2}.', 'It looks active, but it lets go of {c2}.', 'f3f5'],
  ['Bxc2', 'Un peón gratis, y el alfil sale cuando quiera.', 'A free pawn, and the bishop can leave whenever it likes.', 'c2b1'],
], bad)

// ── El Cambio: 3.exd5 ──
S('cambio', 1, 'cambio', 'El Cambio: {exd5}', 'The Exchange: {exd5}', 'D', [
  ['exd5', 'Resuelve el centro enseguida.', 'They settle the centre at once.'],
  ['cxd5', 'Con el peón c: tienes más peones en el centro.', 'With the c-pawn: you have more pawns in the centre.', 'd5e4'],
  ['Bd3', 'Quita {f5} a tu alfil.', 'They take {f5} away from your bishop.', 'd3f5'],
  ['Nc6', 'Atacas {d4}.', 'You hit {d4}.', 'c6d4'],
  ['c3', 'Lo defiende.', 'They defend it.', 'c3d4'],
  ['Nf6', 'El otro caballo, mirando a {e4}.', 'The other knight, eyeing {e4}.', 'f6e4'],
  ['Bf4', 'Saca el alfil.', 'The bishop comes out.', 'f4c7'],
  ['Bg4', 'El tuyo sale antes de {e6}, como siempre en la Caro.', 'Yours comes out before {e6}, as always in the Caro.', 'g4d1'],
  ['Qb3', 'Ataca {b7}, que tu alfil dejó solo.', 'They hit {b7}, which your bishop left alone.', 'b3b7'],
  ['Qd7', 'Lo defiendes sin perder nada.', 'You defend it and lose nothing.', 'd7b7'],
  'Nd2',
  ['e6', 'Y ahora sí, el alfil de {f8} y enroque.', 'And now, the {f8} bishop and castling.', 'e6d5'],
])
S('xc-h3', 1, 'cambio', 'El Cambio y evita la clavada con {h3}', 'The Exchange, stopping the pin with {h3}', 'XC', [
  ['h3', 'Quita {g4} a tu alfil.', 'They take {g4} away from your bishop.', 'h3g4'],
  ['e5', '¡Entonces, al centro! Ha perdido un turno.', 'Then hit the centre! They lost a move.', 'e5d4'],
  ['dxe5', 'Toma.', 'They take.'],
  ['Nxe5', 'Tus piezas salen todas, y atacas su alfil.', 'All your pieces come out, and you hit the bishop.', 'e5d3'],
])
S('xc-nf3', 1, 'cambio', 'El Cambio con {Nf3}', 'The Exchange with {Nf3}', 'XC', [
  ['Nf3', 'Lo natural.', 'The natural move.', 'f3e5'],
  ['Bg4', 'Clavas el caballo que defiende {d4}.', 'You pin the knight that defends {d4}.', 'g4f3'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['e6', 'Tus pasos.', 'Your steps.', 'e6d5'],
  ['Bf4', 'Mira a {d6}.', 'It eyes {d6}.', 'f4d6'],
  ['Bd6', 'Se lo cambias.', 'You offer to trade it.', 'd6f4'],
])
S('xc-nf3-h3', 2, 'cambio', 'El Cambio con {Nf3} y {h3}', 'The Exchange with {Nf3} and {h3}', 'XC Nf3 Bg4', [
  ['h3', 'Pregunta a tu alfil.', 'They question your bishop.', 'h3g4'],
  ['Bh5', 'Mantienes la clavada.', 'You keep the pin.', 'h5f3'],
])
S('xc-bg5', 2, 'cambio', 'El Cambio con {Bg5}', 'The Exchange with {Bg5}', 'XC', [
  ['Bg5', 'Ataca tu caballo.', 'They hit your knight.', 'g5f6'],
  ['Bg4', 'Y tú su dama. Si tapa con {f3}, su rey queda más abierto.', 'And you hit the queen. If they block with {f3}, their king is more exposed.', 'g4d1'],
])
S('xc-qc2', 3, 'cambio', 'El Cambio con la dama en {c2}', 'The Exchange with the queen on {c2}', 'XC', [
  ['Qc2', 'Vigila {f5}, a través de su alfil.', 'It watches {f5}, behind the bishop.'],
  ['Bg4', 'Sales por la otra casilla.', 'You come out on the other square.', 'g4e2'],
])
S('xb-nf3', 1, 'cambio', 'El Cambio: caballo a {f3} sin {c3}', 'The Exchange: knight to {f3} without {c3}', 'XB', [
  ['Nf3', 'Defiende {d4} con el caballo.', 'The knight defends {d4}.', 'f3d4'],
  ['Nf6', 'Los mismos pasos.', 'The same steps.', 'f6e4'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['Bg4', 'Clavas al defensor de {d4}.', 'You pin the defender of {d4}.', 'g4f3'],
], { also: { 'XB Nf3': ['Bg4'] } })
S('xb-be3', 3, 'cambio', 'El Cambio con {Be3}', 'The Exchange with {Be3}', 'XB', [
  ['Be3', 'Defiende {d4} con el alfil.', 'The bishop defends {d4}.', 'e3d4'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6g4'],
])
S('xb-olvido', 2, 'cambio', 'El Cambio y olvida {d4}: error', 'The Exchange, forgetting {d4}: a mistake', 'X Nc3 Nc6', [
  ['Bd3', 'Su alfil corta a la dama: {d4} se queda sin defensa.', 'The bishop cuts off the queen: {d4} has no defender.', 'd3h7'],
  ['Nxd4', 'Peón gratis. Mira siempre quién defiende {d4}.', 'A free pawn. Always check who defends {d4}.', 'd4c2'],
], bad)
S('xn-bb5', 1, 'cambio', 'El Cambio con {Nf3} y {Bb5}', 'The Exchange with {Nf3} and {Bb5}', 'X', [
  ['Nf3', 'Saca pieza.', 'They develop.', 'f3d4'],
  ['Nc6', 'Atacas {d4}.', 'You hit {d4}.', 'c6d4'],
  ['Bb5', 'Clava tu caballo.', 'They pin your knight.', 'b5c6'],
  ['e6', 'Tranquilo: abres paso a tu alfil para enrocar.', 'Stay calm: you open the way for your bishop and castle soon.', 'f8d6'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['Bd6', 'Mira a {h2} y deja listo el enroque.', 'It eyes {h2} and gets you ready to castle.', 'd6h2'],
])
S('xn-bd3', 1, 'cambio', 'El Cambio con {Nf3} y {Bd3}', 'The Exchange with {Nf3} and {Bd3}', 'XN', [
  ['Bd3', 'La posición de antes, por otro orden.', 'The earlier position, in another order.', 'd3f5'],
  ['Nf6', 'Los mismos pasos: luego, {Bg4}.', 'The same steps: {Bg4} comes next.', 'f6g4'],
])
S('xn-nc3', 1, 'cambio', 'El Cambio con los dos caballos', 'The Exchange with both knights', 'XN', [
  ['Nc3', 'Ataca {d5}.', 'They hit {d5}.', 'c3d5'],
  ['Bg4', 'Clavas al que defiende {d4}.', 'You pin the defender of {d4}.', 'g4f3'],
  ['h3', 'Te pregunta.', 'They question you.', 'h3g4'],
  ['Bxf3', 'Cambias, y {d4} pierde a su defensor.', 'You trade, and {d4} loses its defender.'],
])
S('xn-nc3-be2', 2, 'cambio', 'El Cambio con dos caballos y {Be2}', 'The Exchange with both knights and {Be2}', 'XN Nc3 Bg4', [
  ['Be2', 'Quita la clavada.', 'They break the pin.', 'e2f3'],
  ['e6', 'Tus pasos: alfil y enroque.', 'Your steps: bishop and castling.', 'f8d6'],
])
S('xn-nc3-bb5', 2, 'cambio', 'El Cambio con dos caballos y {Bb5}', 'The Exchange with both knights and {Bb5}', 'XN Nc3 Bg4', [
  ['Bb5', 'Él también clava.', 'They pin too.', 'b5c6'],
  ['e6', 'Sigues con tu plan.', 'You go on with your plan.', 'f8d6'],
])
S('xn-nc3-be3', 2, 'cambio', 'El Cambio con dos caballos y {Be3}', 'The Exchange with both knights and {Be3}', 'XN Nc3 Bg4', [
  ['Be3', 'Refuerza {d4}.', 'They back up {d4}.', 'e3d4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'f8d6'],
])
S('xn-c3', 2, 'cambio', 'El Cambio con {Nf3} y {c3}', 'The Exchange with {Nf3} and {c3}', 'XN', [
  ['c3', 'Refuerza {d4}.', 'They back up {d4}.', 'c3d4'],
  ['Nf6', 'Los mismos pasos.', 'The same steps.', 'f6e4'],
])
S('xn-c4', 2, 'cambio', 'El Cambio con {Nf3} y {c4}', 'The Exchange with {Nf3} and {c4}', 'XN', [
  ['c4', 'Se convierte en el Panov: ataca {d5}.', 'It turns into the Panov: they hit {d5}.', 'c4d5'],
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6d5'],
])
S('xn-bf4', 3, 'cambio', 'El Cambio con {Nf3} y {Bf4}', 'The Exchange with {Nf3} and {Bf4}', 'XN', [
  ['Bf4', 'El alfil, fuera.', 'The bishop is out.', 'f4c7'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
])
S('xn-be2', 3, 'cambio', 'El Cambio con {Nf3} y {Be2}', 'The Exchange with {Nf3} and {Be2}', 'XN', [
  ['Be2', 'Deja libre {f5}.', 'They leave {f5} free.'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
  'O-O',
  ['Bf5', 'La casilla que él no vigiló.', 'The square they did not watch.', 'f5c2'],
])
S('xn-h3', 3, 'cambio', 'El Cambio con {Nf3} y {h3} enseguida', 'The Exchange with {Nf3} and {h3} at once', 'XN', [
  ['h3', 'Quita {g4}, pero no {f5}.', 'It takes {g4}, but not {f5}.', 'h3g4'],
  ['Bf5', 'Sales por ahí.', 'That is where you go.', 'f5c2'],
])
S('x-nc3', 1, 'cambio', 'El Cambio con {Nc3}', 'The Exchange with {Nc3}', 'X', [
  ['Nc3', 'Ataca {d5}.', 'They hit {d5}.', 'c3d5'],
  ['Nc6', 'Tú, {d4}.', 'You hit {d4}.', 'c6d4'],
  ['Bb5', 'Clava.', 'They pin.', 'b5c6'],
  ['Nf6', 'Defiendes {d5} y sigues.', 'You defend {d5} and carry on.', 'f6d5'],
  'Nf3',
  ['e6', 'Alfil y enroque.', 'Bishop and castling next.', 'f8d6'],
])
S('x-nc3-bf4', 2, 'cambio', 'El Cambio con {Nc3} y {Bf4}', 'The Exchange with {Nc3} and {Bf4}', 'X Nc3 Nc6', [
  ['Bf4', 'Alfil y caballo miran a {c7}.', 'Bishop and knight have {c7} in mind.', 'f4c7'],
  ['a6', 'Quitas {b5} al caballo. Sin eso, no hay amenaza.', 'You take {b5} from the knight. Without it, there is no threat.', 'a6b5'],
])
S('x-nc3-be3', 3, 'cambio', 'El Cambio con {Nc3} y {Be3}', 'The Exchange with {Nc3} and {Be3}', 'X Nc3 Nc6', [
  ['Be3', 'Defiende {d4}.', 'They defend {d4}.', 'e3d4'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6g4'],
])
S('x-bb5', 2, 'cambio', 'El Cambio con jaque en {b5}', 'The Exchange with a check on {b5}', 'X', [
  ['Bb5+', 'Un jaque sin veneno.', 'A harmless check.', 'b5e8'],
  ['Nc6', 'Tapas sacando pieza.', 'You block and develop.', 'c6d4'],
])
S('x-bf4', 2, 'cambio', 'El Cambio con {Bf4}', 'The Exchange with {Bf4}', 'X', [
  ['Bf4', 'El alfil primero.', 'The bishop first.', 'f4c7'],
  ['Nc6', 'Atacas {d4}.', 'You hit {d4}.', 'c6d4'],
  'c3',
  ['Nf6', 'Los mismos pasos.', 'The same steps.', 'f6e4'],
])
S('x-c3', 1, 'cambio', 'El Cambio con {c3}', 'The Exchange with {c3}', 'X', [
  ['c3', 'Defiende {d4} por adelantado.', 'They defend {d4} in advance.', 'c3d4'],
  ['Nc6', 'Tus pasos no cambian.', 'Your steps do not change.', 'c6d4'],
  'Bf4',
  ['Nf6', 'Caballo fuera. Luego, tu alfil antes de {e6}.', 'Knight out. Next, your bishop before {e6}.', 'f6e4'],
])

// ── El Panov: 4.c4 ──
S('panov', 1, 'panov', 'El Panov: {c4}', 'The Panov: {c4}', 'X', [
  ['c4', 'El Panov: quiere piezas activas y ataque.', 'The Panov: they want active pieces and an attack.', 'c4d5'],
  ['Nf6', 'Defiendes {d5} con el caballo.', 'The knight defends {d5}.', 'f6d5'],
  ['Nc3', 'Más presión.', 'More pressure.', 'c3d5'],
  ['e6', 'Aquí sí: un muro en {d5}. Tu alfil saldrá por {b7}.', 'Here it is right: a wall on {d5}. Your bishop will come out on {b7}.', 'e6d5'],
  ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
  ['Be7', 'Alfil y enroque.', 'Bishop and castling next.', 'e7f6'],
  ['cxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Con el caballo: su peón de {d4} se queda sin compañeros a los lados.', 'With the knight: the {d4} pawn has no neighbours left.', 'd5c3'],
  ['Bd3', 'Apunta a {h7}.', 'It aims at {h7}.', 'd3h7'],
  ['Nc6', 'Atacas {d4}.', 'You hit {d4}.', 'c6d4'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['O-O', 'Tú también. El plan: caballo firme en {d5} y cambiar piezas.', 'So do you. The plan: a firm knight on {d5}, and trade pieces.'],
])
S('pn-c5', 2, 'panov', 'El Panov y avanza a {c5}', 'The Panov, pushing to {c5}', 'PN', [
  ['c5', 'Gana sitio, pero suelta {d5}.', 'They gain space but let go of {d5}.', 'c5b6'],
  ['O-O', 'Primero el rey. Luego {b6} contra la punta.', 'The king first. Then {b6} against the tip.', 'b7b6'],
])
S('pn-bg5', 2, 'panov', 'El Panov con {Bg5}', 'The Panov with {Bg5}', 'PN', [
  ['Bg5', 'Mira a tu caballo.', 'It eyes your knight.', 'g5f6'],
  ['O-O', 'Tu alfil ya lo protege: enrocas.', 'Your bishop already protects it: castle.'],
])
S('p-cxd5-nf3', 3, 'panov', 'El Panov: cambia antes de sacar {Nf3}', 'The Panov: trades before {Nf3}', 'P Nc3 e6', [
  ['cxd5', 'Cambia ya.', 'They trade now.'],
  ['Nxd5', 'Con el caballo, igual.', 'With the knight, just the same.', 'd5c3'],
  'Nf3',
  ['Be7', 'Y tus pasos.', 'And your steps.', 'e7f6'],
])
S('p-bg5-e6', 3, 'panov', 'El Panov con {Nc3} y {Bg5}', 'The Panov with {Nc3} and {Bg5}', 'P Nc3 e6', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
])
S('p-c5-e6', 3, 'panov', 'El Panov con {Nc3} y {c5}', 'The Panov with {Nc3} and {c5}', 'P Nc3 e6', [
  ['c5', 'Cierra ese lado.', 'They close that side.', 'c5b6'],
  ['Be7', 'Enroque primero, {b6} después.', 'Castle first, {b6} later.', 'b7b6'],
])
S('p-cxd5', 1, 'panov', 'El Panov y cambia enseguida', 'The Panov, trading at once', 'P', [
  ['cxd5', 'Cambia sin esperar.', 'They trade without waiting.'],
  ['Nxd5', 'Con el caballo: buena casilla en el centro.', 'With the knight: a good square in the centre.', 'd5c3'],
  ['Nc3', 'Te lo discute.', 'They challenge it.', 'c3d5'],
  ['Nc6', 'Atacas {d4} y sacas pieza.', 'You hit {d4} and develop.', 'c6d4'],
  'Nf3',
  ['e6', 'Alfil y enroque.', 'Bishop and castling next.', 'e6d5'],
])
S('p-cxd5-nf3b', 3, 'panov', 'El Panov, cambia y saca {Nf3}', 'The Panov, trades and plays {Nf3}', 'P cxd5 Nxd5', [
  ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
  ['e6', 'Apoyas tu caballo.', 'You support your knight.', 'e6d5'],
])
S('p-nf3', 2, 'panov', 'El Panov con {Nf3} primero', 'The Panov with {Nf3} first', 'P', [
  ['Nf3', 'Otro orden.', 'Another order.', 'f3e5'],
  ['e6', 'El mismo muro.', 'The same wall.', 'e6d5'],
])
S('p-c5', 2, 'panov', 'El Panov y {c5} enseguida', 'The Panov and an early {c5}', 'P', [
  ['c5', 'Deja de atacar {d5}.', 'They stop hitting {d5}.', 'c5b6'],
  ['e5', '¡Al centro! {d5} ya no corre peligro.', 'Into the centre! {d5} is no longer in danger.', 'e5d4'],
])
S('p-bg5', 3, 'panov', 'El Panov y {Bg5} sin {Nc3}', 'The Panov and {Bg5} without {Nc3}', 'P', [
  ['Bg5', 'Mira a tu caballo y olvida {c4}.', 'It eyes your knight and forgets {c4}.', 'g5f6'],
  ['dxc4', 'Tomas. Cuando recupere, su peón de {d4} se queda sin compañeros a los lados.', 'You take. When they win it back, their {d4} pawn is left with no friends beside it.'],
])

// ── La Clásica: 3.Cc3 y 3.Cd2 ──
S('clasica', 1, 'clasica', 'La Clásica: {Nc3}', 'The Classical: {Nc3}', 'D', [
  ['Nc3', 'Defiende {e4}.', 'They defend {e4}.', 'c3e4'],
  ['dxe4', 'Cambias: abres el centro para tus piezas.', 'You trade: you open the centre for your pieces.', 'e4d3'],
  ['Nxe4', 'Recupera.', 'They take back.', 'e4g5'],
  ['Bf5', 'Sacas el alfil atacando el caballo. Así tampoco te juegan el Alien, que necesita {Nf6}.', 'The bishop comes out hitting the knight. It also avoids the Alien, which needs {Nf6}.', 'f5e4'],
  ['Ng3', 'Ataca tu alfil.', 'They hit your bishop.', 'g3f5'],
  ['Bg6', 'Sigue en la diagonal.', 'It stays on the diagonal.', 'g6c2'],
  ['h4', 'Amenaza encerrarlo con {h5}.', 'They threaten to trap it with {h5}.', 'h4h5'],
  ['h6', 'Le abres una puerta en {h7}.', 'You open a door on {h7}.', 'g6h7'],
  ['Nf3', 'Apunta a {e5}.', 'It heads for {e5}.', 'f3e5'],
  ['Nd7', 'Le quitas {e5}.', 'You take {e5} away.', 'd7e5'],
  ['h5', 'Gana sitio.', 'They gain space.', 'h5g6'],
  ['Bh7', 'Por la puerta.', 'Through the door.', 'h7c2'],
  ['Bd3', 'Cambia alfiles.', 'They trade bishops.', 'd3h7'],
  ['Bxd3', 'Aceptas: un atacante menos.', 'You accept: one attacker fewer.'],
  ['Qxd3', 'Retoma.', 'They take back.'],
  ['e6', 'Un muro sólido.', 'A solid wall.', 'e6d5'],
  ['Bd2', 'Prepara el enroque largo.', 'They get ready to castle long.'],
  ['Ngf6', 'El otro caballo.', 'The other knight.', 'f6e4'],
  ['O-O-O', 'Enroca en largo.', 'They castle long.'],
  ['Be7', 'Y enrocas. El golpe que viene es {c5}.', 'And you castle. The strike to come is {c5}.', 'c6c5'],
])
S('ch-h5', 1, 'clasica', 'La Clásica y corre con {h5}', 'The Classical, rushing {h5}', 'CH', [
  ['h5', 'Sin sacar el caballo.', 'Without bringing out the knight.', 'h5g6'],
  ['Bh7', 'Por la puerta que abriste.', 'Through the door you opened.', 'h7c2'],
  'Nf3',
  ['Nd7', 'La misma posición de la Clásica.', 'The same Classical position.', 'd7e5'],
])
S('ch-h5-bd3', 2, 'clasica', 'La Clásica: {h5} y suelta {d4}', 'The Classical: {h5} and lets go of {d4}', 'CH h5 Bh7', [
  ['Bd3', 'Sin caballo en {f3}, su alfil tapa al único defensor de {d4}.', 'With no knight on {f3}, the bishop blocks the only defender of {d4}.', 'd3h7'],
  ['Qxd4', 'Peón de más. Si él cambia en {h7}, retomas con la torre.', 'A pawn up. If they trade on {h7}, you take back with the rook.', 'h8h7'],
])
S('cg-nf3', 1, 'clasica', 'La Clásica con {Nf3}', 'The Classical with {Nf3}', 'CG', [
  ['Nf3', 'Quiere {Ne5}.', 'They want {Ne5}.', 'f3e5'],
  ['Nd7', 'No se lo permites.', 'You do not let them.', 'd7e5'],
  ['h4', 'Ahora sí amenaza {h5}.', 'Now {h5} is a threat.', 'h4h5'],
  ['h6', 'La puerta de {h7}.', 'The {h7} door.', 'g6h7'],
  'h5',
  ['Bh7', 'A salvo.', 'Safe.', 'h7c2'],
  'Bd3',
  ['Bxd3', 'Cambias.', 'You trade.'],
  'Qxd3',
  ['e6', 'La posición de la Clásica.', 'The Classical position.', 'e6d5'],
])
S('cg-nf3-bd3', 1, 'clasica', 'La Clásica con {Nf3} y {Bd3}', 'The Classical with {Nf3} and {Bd3}', 'CG Nf3 Nd7', [
  ['Bd3', 'Ofrece el cambio.', 'They offer the trade.', 'd3g6'],
  ['e6', 'No hay prisa: que cambie él.', 'No hurry: let them trade.', 'e6d5'],
  'O-O',
  ['Ngf6', 'Desarrollas. Luego {Be7} y enroque.', 'You develop. Then {Be7} and castling.', 'f6d5'],
])
S('cg-nf3-bc4', 2, 'clasica', 'La Clásica con {Nf3} y {Bc4}', 'The Classical with {Nf3} and {Bc4}', 'CG Nf3 Nd7', [
  ['Bc4', 'Mira a {f7}.', 'It eyes {f7}.', 'c4f7'],
  ['e6', 'Cierras esa diagonal.', 'You shut that diagonal.', 'e6d5'],
  'O-O',
  ['Ngf6', 'Tus pasos.', 'Your steps.', 'f6d5'],
])
S('cg-bc4', 2, 'clasica', 'La Clásica con {Bc4}', 'The Classical with {Bc4}', 'CG', [
  ['Bc4', 'Apunta a {f7}.', 'It aims at {f7}.', 'c4f7'],
  ['e6', 'Le cierras el paso.', 'You shut the way.', 'e6d5'],
  ['N1e2', 'Va a {f4}, contra tu alfil.', 'It goes to {f4}, against your bishop.', 'e2f4'],
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6d5'],
  ['Nf4', 'Ataca {g6} y mira a {e6}.', 'They hit {g6} and eye {e6}.', 'f4g6'],
  ['Bd6', 'Si toma en {g6}, tu torre de {h8} despierta.', 'If they take on {g6}, your {h8} rook wakes up.', 'd6f4'],
])
S('cg-bc4-nf3', 2, 'clasica', 'La Clásica con {Bc4} y {Nf3}', 'The Classical with {Bc4} and {Nf3}', 'CG Bc4 e6', [
  ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6d5'],
])
S('cg-bd3', 1, 'clasica', 'La Clásica y regala {d4}: error', 'The Classical, giving {d4} away: a mistake', 'CG', [
  ['Bd3', 'Tapa a su dama: nadie defiende {d4}.', 'It blocks the queen: nobody defends {d4}.', 'd3g6'],
  ['Qxd4', 'Peón gratis.', 'A free pawn.', 'd4d3'],
], bad)
S('cg-f4', 3, 'clasica', 'La Clásica con {f4}', 'The Classical with {f4}', 'CG', [
  ['f4', 'Quiere {f5} para echar a tu alfil.', 'They want {f5} to kick your bishop.', 'f4f5'],
  ['e6', 'Vigilas {f5}.', 'You watch {f5}.', 'e6f5'],
  'Nf3',
  ['Nd7', 'Y le quitas {e5}.', 'And you take {e5} away.', 'd7e5'],
])
S('cj', 1, 'clasica', 'La Clásica y salta a {g5}', 'The Classical with a jump to {g5}', 'C', [
  ['Ng5', 'Mira a {f7}.', 'It eyes {f7}.', 'g5f7'],
  ['e6', 'Tranquilo: su caballo no hace nada solo. Lo echarás con {h6}.', 'Stay calm: the knight does nothing alone. You will kick it with {h6}.', 'h7h6'],
  'N1f3',
  ['h6', 'Lo echas.', 'You kick it.', 'h6g5'],
  ['Nh3', 'Vuelve por el borde.', 'It goes back by the edge.', 'h3f4'],
  ['Nd7', 'Desarrollas. Él ha gastado cuatro jugadas con ese caballo.', 'You develop. They spent four moves on that knight.', 'd7e5'],
])
S('cj-nxf7', 1, 'clasica', 'Sacrifica en {f7}: error', 'Sacrifices on {f7}: a mistake', 'CJ N1f3 h6', [
  ['Nxf7', 'Da el caballo por un peón y ataca tu dama.', 'They give the knight for a pawn and hit your queen.', 'f7d8'],
  ['Kxf7', 'Lo tomas.', 'You take it.'],
  ['Ne5+', 'Un jaque.', 'A check.', 'e5f7'],
  ['Ke8', 'Rey a casa. Te quedas con un caballo por un peón.', 'King back home. You are up a knight for a pawn.'],
], bad)
S('cj-nxf7-ya', 2, 'clasica', 'Sacrifica en {f7} enseguida: error', 'Sacrifices on {f7} at once: a mistake', 'CJ', [
  ['Nxf7', 'Sin nada más cerca.', 'With nothing else nearby.', 'f7d8'],
  ['Kxf7', 'Caballo de más: tu rey no corre peligro.', 'You are a knight up: your king is in no danger.'],
], bad)
S('cj-g4', 3, 'clasica', 'Salta a {g5} y juega {g4}', 'Jumps to {g5} and plays {g4}', 'CJ', [
  ['g4', 'Echa a tu alfil.', 'They kick your bishop.', 'g4f5'],
  ['Bg6', 'Te apartas.', 'You step aside.', 'g6c2'],
])
S('cj-bd3', 2, 'clasica', 'Salta a {g5} y cambia alfiles', 'Jumps to {g5} and trades bishops', 'CJ', [
  ['Bd3', 'Cambia al defensor.', 'They trade the defender.', 'd3f5'],
  ['Bxd3', 'Aceptas.', 'You accept.'],
  'Qxd3',
  ['h6', 'Y echas al caballo.', 'And you kick the knight.', 'h6g5'],
])
S('c-bd3', 1, 'clasica', 'Defiende con {Bd3} y pierde {d4}', 'Defends with {Bd3} and loses {d4}', 'C', [
  ['Bd3', 'Defiende el caballo, pero suelta {d4}.', 'It defends the knight but lets go of {d4}.', 'd3e4'],
  ['Qxd4', 'Te lo comes.', 'You take it.', 'd4e4'],
  ['Nf3', 'Ataca tu dama.', 'They hit your queen.', 'f3d4'],
  ['Qd8', 'A casa, con un peón de más.', 'Back home, a pawn up.', 'd8d3'],
])
S('c-f3', 2, 'clasica', 'La Clásica y defiende con {f3}', 'The Classical, defending with {f3}', 'C', [
  ['f3', 'Debilita a su rey.', 'They weaken their king.', 'f3e4'],
  ['Nf6', 'Presionas el caballo.', 'You press on the knight.', 'f6e4'],
  ['Nxf6+', 'Cambia con jaque.', 'They trade with check.'],
  ['exf6', 'Con el peón e: tu alfil de {f8} ya puede salir.', 'With the e-pawn: your {f8} bishop can come out.', 'f8d6'],
])
S('c-f3-ng3', 3, 'clasica', 'La Clásica: {f3} y se retira', 'The Classical: {f3} and a retreat', 'C f3 Nf6', [
  ['Ng3', 'Ataca tu alfil.', 'They hit your bishop.', 'g3f5'],
  ['Bg6', 'Como siempre, un paso atrás.', 'As always, one step back.', 'g6c2'],
])
S('c-nc3', 2, 'clasica', 'La Clásica y vuelve a {c3}', 'The Classical, going back to {c3}', 'C', [
  ['Nc3', 'Pierde un turno.', 'They lose a move.', 'c3d5'],
  ['e6', 'Cierras con el alfil ya fuera.', 'You close up with the bishop already out.', 'e6d5'],
  'Nf3',
  ['Nf6', 'Una Caro perfecta.', 'A perfect Caro.', 'f6e4'],
])
S('c-nc5', 3, 'clasica', 'La Clásica y salta a {c5}', 'The Classical with a jump to {c5}', 'C', [
  ['Nc5', 'Ataca {b7}.', 'They hit {b7}.', 'c5b7'],
  ['b6', 'Lo echas.', 'You kick it.', 'b6c5'],
  ['Nb3', 'Se aparta.', 'It steps aside.', 'b3d4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'c6c5'],
])
S('c-nc5-nd3', 3, 'clasica', 'La Clásica: a {c5} y a {d3}', 'The Classical: to {c5} and to {d3}', 'C Nc5 b6', [
  ['Nd3', 'Mira a {e5}.', 'It eyes {e5}.', 'd3e5'],
  ['e6', 'Tus pasos. Su caballo ha dado muchas vueltas.', 'Your steps. That knight has wandered a lot.', 'c6c5'],
])
S('d-nc3-f3', 2, 'clasica', 'Regala un peón con {f3}', 'Gives a pawn away with {f3}', 'D Nc3 dxe4', [
  ['f3', 'Un gambito: ofrece un peón para atacar.', 'A gambit: a pawn in exchange for an attack.', 'f3e4'],
  ['exf3', 'Acepta.', 'Accept it.'],
  'Nxf3',
  ['Bf5', 'Alfil fuera, {e6} y enroque. El peón de más es tuyo.', 'Bishop out, {e6} and castling. The extra pawn is yours.', 'f5c2'],
])
S('d-nc3-bc4', 2, 'clasica', 'No recupera y juega {Bc4}', 'Does not take back and plays {Bc4}', 'D Nc3 dxe4', [
  ['Bc4', 'Mira a {f7} y deja {e4} para luego.', 'It eyes {f7} and leaves {e4} for later.', 'c4f7'],
  ['Nf6', 'Defiendes tu peón de {e4}.', 'You defend your {e4} pawn.', 'f6e4'],
  ['f3', 'Ofrece un gambito.', 'They offer a gambit.', 'f3e4'],
  ['b5', 'Ganas tiempo atacando al alfil.', 'You gain time by hitting the bishop.', 'b5c4'],
])
S('d-nd2', 1, 'clasica', 'La Clásica con {Nd2}', 'The Classical with {Nd2}', 'D', [
  ['Nd2', 'Lo mismo, dejando libre {c3}.', 'The same, leaving {c3} free.', 'd2e4'],
  ['dxe4', 'Cambias igual.', 'You trade all the same.', 'e4d3'],
  ['Nxe4', 'Recupera.', 'They take back.', 'e4g5'],
  ['Bf5', 'La misma posición de la Clásica.', 'The same Classical position.', 'f5e4'],
])

// ── Otras terceras jugadas ──
S('fantasia', 1, 'terceras', 'La Fantasía: {f3}', 'The Fantasy: {f3}', 'D', [
  ['f3', 'Defiende {e4} con otro peón, y su rey se queda sin abrigo.', 'Another pawn defends {e4}, and their king loses its cover.', 'f3e4'],
  ['e6', 'Sólido: sostienes {d5}.', 'Solid: you hold {d5}.', 'e6d5'],
  ['Nc3', 'Más apoyo.', 'More support.', 'c3d5'],
  ['Bb4', 'Clavas el caballo que defiende {e4}.', 'You pin the knight that defends {e4}.', 'b4c3'],
  ['e5', 'Avanza.', 'They push.', 'e5f6'],
  ['c5', 'Y golpeas {d4}: tu alfil lo hace más fuerte.', 'And you hit {d4}: your bishop makes it stronger.', 'c5d4'],
])
S('f3-e5', 2, 'terceras', 'La Fantasía y avanza', 'The Fantasy, pushing on', 'D f3 e6', [
  ['e5', 'Un Avance con un peón raro en {f3}.', 'An Advance with an odd pawn on {f3}.', 'e5f6'],
  ['c5', 'A por {d4}: su caballo ya no puede salir a {f3} para defenderlo.', 'Go for {d4}: the knight can no longer come to {f3} to defend it.', 'c5d4'],
])
S('f3-exd5', 3, 'terceras', 'La Fantasía y cambia', 'The Fantasy, trading', 'D f3 e6', [
  ['exd5', 'Cambia.', 'They trade.'],
  ['exd5', 'Con el peón e: tu alfil de {c8} queda libre.', 'With the e-pawn: your {c8} bishop is free.', 'd5e4'],
])
S('f3-be3', 3, 'terceras', 'La Fantasía con {Be3}', 'The Fantasy with {Be3}', 'D f3 e6', [
  ['Be3', 'Desarrolla.', 'They develop.', 'e3d4'],
  ['dxe4', 'Tomas: si retoma, {Qh4+} molesta a su rey.', 'You take: if they take back, {Qh4+} bothers their king.', 'd8h4'],
])
S('d-bd3', 1, 'terceras', 'Defiende {e4} con {Bd3}', 'Defends {e4} with {Bd3}', 'D', [
  ['Bd3', 'Defiende con el alfil.', 'The bishop defends.', 'd3e4'],
  ['dxe4', 'Cambias.', 'You trade.'],
  ['Bxe4', 'Retoma.', 'They take back.', 'e4h7'],
  ['Nf6', 'Atacas el alfil: ganas un turno.', 'You hit the bishop: you gain a move.', 'f6e4'],
])
S('d-nf3', 2, 'terceras', 'Deja {e4} con {Nf3}', 'Leaves {e4} with {Nf3}', 'D', [
  ['Nf3', 'Regala {e4}.', 'They give {e4} away.', 'f3e5'],
  ['dxe4', 'Peón, y atacas el caballo.', 'A pawn, and you hit the knight.', 'e4f3'],
  ['Ng5', 'Va a por el peón.', 'They go for the pawn.', 'g5e4'],
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6e4'],
])
S('d-nf3-ne5', 3, 'terceras', 'Deja {e4} y salta a {e5}', 'Leaves {e4} and jumps to {e5}', 'D Nf3 dxe4', [
  ['Ne5', 'Mira a {f7}.', 'It eyes {f7}.', 'e5f7'],
  ['Nf6', 'Defiendes {e4} y sacas pieza.', 'You defend {e4} and develop.', 'f6e4'],
])
S('d-nf3-nfd2', 3, 'terceras', 'Deja {e4} y vuelve a {d2}: error', 'Leaves {e4} and goes back to {d2}: a mistake', 'D Nf3 dxe4', [
  ['Nfd2', 'Tapa a su dama.', 'It blocks the queen.', 'd2e4'],
  ['Qxd4', 'Dos peones de más.', 'You are two pawns up.', 'd4e4'],
], bad)
S('d-be3', 3, 'terceras', 'Regala {e4} con {Be3}', 'Gives {e4} away with {Be3}', 'D', [
  ['Be3', 'No defiende {e4}.', 'It does not defend {e4}.', 'e3d4'],
  ['dxe4', 'Peón gratis.', 'A free pawn.', 'e4d3'],
  'Nc3',
  ['Nf6', 'Lo defiendes: sigue siendo tuyo.', 'You defend it: it is still yours.', 'f6e4'],
])

// ── 2.Cf3 ──
S('nx-d4', 1, 'nf3', 'Segunda jugada {Nf3} y cambia', 'Second move {Nf3}, then trades', '', [
  'e4',
  'c6',
  ['Nf3', 'Muy común: saca el caballo antes que el peón d.', 'Very common: the knight comes before the d-pawn.', 'f3e5'],
  ['d5', 'Tu jugada, juegue lo que juegue.', 'Your move, whatever they play.', 'd5e4'],
  ['exd5', 'Cambia.', 'They trade.'],
  ['cxd5', 'Con el peón c, como siempre.', 'With the c-pawn, as always.', 'd5e4'],
  ['d4', 'La variante del Cambio, por otro camino.', 'The Exchange Variation, by another road.', 'f3e5'],
  ['Nc6', 'Tus pasos: {Nc6}, {Nf6} y el alfil.', 'Your steps: {Nc6}, {Nf6} and the bishop.', 'c6d4'],
])
S('nx-bb5', 1, 'nf3', '{Nf3}, cambia y da jaque', '{Nf3}, trades and checks', 'NX', [
  ['Bb5+', 'Un jaque.', 'A check.', 'b5e8'],
  ['Nc6', 'Tapas sacando pieza.', 'You block and develop.', 'c6e5'],
  'O-O',
  ['e6', 'Alfil y enroque. Él todavía no tiene centro.', 'Bishop and castling. They still have no centre.', 'e6d5'],
])
S('nx-bb5-d4', 2, 'nf3', '{Nf3}, jaque y {d4}', '{Nf3}, a check and {d4}', 'NX Bb5+ Nc6', [
  ['d4', 'Ocupa el centro.', 'They take the centre.'],
  ['e6', 'Los mismos pasos.', 'The same steps.', 'f8d6'],
])
S('nx-bb5-ne5', 2, 'nf3', '{Nf3}, jaque y {Ne5}', '{Nf3}, a check and {Ne5}', 'NX Bb5+ Nc6', [
  ['Ne5', 'Dos atacantes contra {c6}.', 'Two attackers against {c6}.', 'e5c6'],
  ['Bd7', 'Quitas la clavada y defiendes.', 'You break the pin and defend.', 'd7c6'],
])
S('nx-bb5-bxc6', 2, 'nf3', '{Nf3}, jaque y cambia', '{Nf3}, a check and a trade', 'NX Bb5+ Nc6', [
  ['Bxc6+', 'Te da el alfil.', 'They give you the bishop.'],
  ['bxc6', 'Un centro enorme y los dos alfiles.', 'A huge centre and both bishops.', 'c6c5'],
])
S('nx-bb5-nd4', 3, 'nf3', '{Nf3}, jaque y {Nd4}: error', '{Nf3}, a check and {Nd4}: a mistake', 'NX Bb5+ Nc6', [
  ['Nd4', 'Ataca {c6}, pero deja solo a su alfil.', 'They hit {c6} but leave the bishop alone.', 'd4c6'],
  ['Qb6', 'Atacas el alfil y el caballo a la vez.', 'You hit the bishop and the knight at once.', 'b6b5'],
], bad)
S('nx-nc3', 1, 'nf3', '{Nf3}, cambia y {Nc3}', '{Nf3}, trades and plays {Nc3}', 'NX', [
  ['Nc3', 'Ataca {d5}.', 'They hit {d5}.', 'c3d5'],
  ['Nc6', 'Tus pasos.', 'Your steps.', 'c6d4'],
  ['Bb5', 'Clava.', 'They pin.', 'b5c6'],
  ['e6', 'Alfil y enroque.', 'Bishop and castling next.', 'e6d5'],
])
S('nx-ne5', 3, 'nf3', '{Nf3}, cambia y salta a {e5}', '{Nf3}, trades and jumps to {e5}', 'NX', [
  ['Ne5', 'Demasiado pronto.', 'Too early.', 'e5f7'],
  ['Nc6', 'Le ofreces el cambio.', 'You offer the trade.', 'c6e5'],
])
S('nx-c4', 3, 'nf3', '{Nf3}, cambia y {c4}', '{Nf3}, trades and plays {c4}', 'NX', [
  ['c4', 'Golpea {d5}.', 'They hit {d5}.', 'c4d5'],
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6d5'],
])
S('ne-d4', 1, 'nf3', '{Nf3} y avanza a {e5}', '{Nf3} and pushes to {e5}', 'N', [
  ['e5', 'Un Avance con el caballo ya fuera.', 'An Advance with the knight already out.', 'e5f6'],
  ['Bg4', 'Aquí el alfil clava el caballo.', 'Here the bishop pins the knight.', 'g4f3'],
  ['d4', 'Sostiene {e5}.', 'They support {e5}.', 'd4e5'],
  ['e6', 'Cierras con el alfil fuera.', 'You close up with the bishop out.', 'c6c5'],
  ['Be2', 'Quita la clavada.', 'They break the pin.', 'e2f3'],
  ['c5', 'El golpe de siempre contra {d4}.', 'The usual strike against {d4}.', 'c5d4'],
])
S('ne-h3', 1, 'nf3', '{Nf3}, avanza y echa a tu alfil', '{Nf3}, pushes and kicks your bishop', 'NE d4 e6', [
  ['h3', 'Te pregunta.', 'They question you.', 'h3g4'],
  ['Bxf3', 'Cambias: {d4} pierde un defensor.', 'You trade: {d4} loses a defender.'],
  'Qxf3',
  ['c5', 'Y lo atacas.', 'And you attack it.', 'c5d4'],
])
S('ne-c3', 2, 'nf3', '{Nf3}, avanza y {c3}', '{Nf3}, pushes and plays {c3}', 'NE d4 e6', [
  ['c3', 'Refuerza {d4}.', 'They back up {d4}.', 'c3d4'],
  ['c5', 'Lo atacas igual.', 'You attack it all the same.', 'c5d4'],
])
S('ne-bf4', 3, 'nf3', '{Nf3}, avanza y {Bf4}: error', '{Nf3}, pushes and plays {Bf4}: a mistake', 'NE d4 e6', [
  ['Bf4', 'Deja solas {b2} y {d4}.', 'They leave {b2} and {d4} alone.', 'f4e5'],
  ['Bxf3', 'Quitas al defensor de {d4}…', 'You remove the defender of {d4}…'],
  'Qxf3',
  ['Qb6', '…y atacas {b2} y {d4} a la vez.', '…and hit {b2} and {d4} at once.', 'b6b2'],
], bad)
S('ne-be2', 2, 'nf3', '{Nf3}, avanza y {Be2}', '{Nf3}, pushes and plays {Be2}', 'NE', [
  ['Be2', 'Quita la clavada antes de {d4}.', 'They break the pin before {d4}.', 'e2f3'],
  ['e6', 'Tus pasos.', 'Your steps.', 'c6c5'],
  'd4',
  ['c5', 'Y el golpe.', 'And the strike.', 'c5d4'],
])
S('ne-h3-ya', 2, 'nf3', '{Nf3}, avanza y {h3} enseguida', '{Nf3}, pushes and plays {h3} at once', 'NE', [
  ['h3', 'Te pregunta pronto.', 'They question you early.', 'h3g4'],
  ['Bxf3', 'Cambias.', 'You trade.'],
  'Qxf3',
  ['e6', 'Peones en casillas claras y tu alfil malo, fuera. Luego {c5}.', 'Pawns on light squares, and your bad bishop is gone. {c5} comes next.', 'c6c5'],
])
S('n-d3', 1, 'nf3', '{Nf3} y {d3}', '{Nf3} and {d3}', 'N', [
  ['d3', 'Defiende {e4} con calma.', 'A calm defence of {e4}.', 'd3e4'],
  ['dxe4', 'Cambias.', 'You trade.', 'e4f3'],
  ['dxe4', 'Retoma.', 'They take back.'],
  ['Qxd1+', 'Damas fuera, y su rey no podrá enrocar.', 'Queens off, and their king cannot castle.'],
  'Kxd1',
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
])
S('n-d3-ng5', 2, 'nf3', '{Nf3}, {d3} y salta a {g5}', '{Nf3}, {d3} and a jump to {g5}', 'N d3 dxe4', [
  ['Ng5', 'Quiere recuperar con el caballo.', 'They want to take back with the knight.', 'g5e4'],
  ['exd3', 'Come: peón de más.', 'Take: a pawn up.'],
  'Bxd3',
  ['Nd7', 'Con {f7} vigilada, vas a {f6} y cierras con {e6}.', 'Keep an eye on {f7}: go to {f6} and close up with {e6}.', 'd7f6'],
])
S('n-bc4', 1, 'nf3', '{Nf3} y regala el alfil: error', '{Nf3} and gives the bishop away: a mistake', 'N', [
  ['Bc4', 'Una casilla atacada por tu peón.', 'A square your pawn attacks.', 'c4d5'],
  ['dxc4', 'Alfil gratis. Pasa más de lo que crees.', 'A free bishop. It happens more often than you think.', 'c4d3'],
], bad)
S('n-c3', 2, 'nf3', '{Nf3} y olvida {e4}: error', '{Nf3} and forgets {e4}: a mistake', 'N', [
  ['c3', 'No defiende {e4}.', 'It does not defend {e4}.', 'c3d4'],
  ['dxe4', 'Peón, y atacas el caballo.', 'A pawn, and you hit the knight.', 'e4f3'],
], bad)
S('n-ng5', 3, 'nf3', '{Nf3} y salta a {g5}: error', '{Nf3} and jumps to {g5}: a mistake', 'N', [
  ['Ng5', 'Sueña con {f7}.', 'They dream of {f7}.', 'g5f7'],
  ['h6', 'Lo echas, y después cae {e4}.', 'You kick it, and {e4} falls next.', 'h6g5'],
], bad)

// ── 2.Cc3 ──
S('t-h3', 1, 'nc3', 'Los Dos Caballos: {Nc3} y {Nf3}', 'The Two Knights: {Nc3} and {Nf3}', '', [
  'e4',
  'c6',
  ['Nc3', 'Defiende {e4} por adelantado.', 'They defend {e4} in advance.', 'c3e4'],
  ['d5', 'Tu jugada.', 'Your move.', 'd5e4'],
  ['Nf3', 'Los dos caballos fuera. Ojo: si juegas {Bf5}, tu alfil acaba perseguido.', 'Both knights out. Careful: if you play {Bf5}, your bishop gets chased.', 'f3e5'],
  ['Bg4', 'Por eso aquí va a {g4}: clavas el caballo.', 'That is why it goes to {g4} here: you pin the knight.', 'g4f3'],
  ['h3', 'Te pregunta.', 'They question you.', 'h3g4'],
  ['Bxf3', 'Cambias.', 'You trade.'],
  ['Qxf3', 'Retoma.', 'They take back.', 'f3f7'],
  ['e6', 'Todo en casillas claras: muy sólido.', 'Everything on light squares: very solid.', 'e6d5'],
  ['d3', 'Refuerza {e4}.', 'They back up {e4}.', 'd3e4'],
  ['Nf6', 'Más presión sobre {e4}. Luego {Be7} y enroque.', 'More pressure on {e4}. Then {Be7} and castling.', 'f6e4'],
])
S('t-exd5', 1, 'nc3', 'Los Dos Caballos y cambia', 'The Two Knights, trading', 'T', [
  ['exd5', 'Cambia.', 'They trade.'],
  ['cxd5', 'Con el peón c.', 'With the c-pawn.', 'd5e4'],
  ['d4', 'La variante del Cambio.', 'The Exchange Variation.'],
  ['Nc6', 'Tus pasos.', 'Your steps.', 'c6d4'],
])
S('t-exd5-be2', 2, 'nc3', 'Los Dos Caballos, cambia y {Be2}', 'The Two Knights, trades and plays {Be2}', 'T exd5 cxd5', [
  ['Be2', 'Quita la clavada.', 'They break the pin.', 'e2f3'],
  ['e6', 'Alfil y enroque.', 'Bishop and castling next.', 'e6d5'],
])
S('t-exd5-bb5', 3, 'nc3', 'Los Dos Caballos, cambia y da jaque', 'The Two Knights, trades and checks', 'T exd5 cxd5', [
  ['Bb5+', 'Un jaque.', 'A check.', 'b5e8'],
  ['Nc6', 'Tapas sacando pieza.', 'You block and develop.', 'c6e5'],
])
S('t-be2', 2, 'nc3', 'Los Dos Caballos con {Be2}', 'The Two Knights with {Be2}', 'T', [
  ['Be2', 'Tranquilo.', 'Quiet.', 'e2f3'],
  ['e6', 'Tus pasos.', 'Your steps.', 'e6d5'],
])
S('t-d4', 1, 'nc3', 'Los Dos Caballos con {d4}', 'The Two Knights with {d4}', 'T', [
  ['d4', 'Ocupa el centro.', 'They take the centre.'],
  ['e6', 'Sostienes {d5} con el alfil ya fuera.', 'You hold {d5} with the bishop already out.', 'e6d5'],
])
S('t-e5', 2, 'nc3', 'Los Dos Caballos y avanza', 'The Two Knights, pushing on', 'T', [
  ['e5', 'Gana sitio.', 'They gain space.', 'e5f6'],
  ['e6', 'Tu Caro de siempre. Luego, {c5}.', 'Your usual Caro. {c5} comes next.', 'c6c5'],
])
S('nc3-exd5', 1, 'nc3', '{Nc3} y cambia', '{Nc3} and trades', 'e4 c6 Nc3 d5', [
  ['exd5', 'Cambia.', 'They trade.'],
  ['cxd5', 'Con el peón c.', 'With the c-pawn.', 'd5e4'],
  'd4',
  ['Nc6', 'La variante del Cambio: tus pasos.', 'The Exchange Variation: your steps.', 'c6d4'],
])
S('nc3-exd5-bb5', 2, 'nc3', '{Nc3}, cambia y da jaque', '{Nc3}, trades and checks', 'e4 c6 Nc3 d5 exd5 cxd5', [
  ['Bb5+', 'Un jaque.', 'A check.', 'b5e8'],
  ['Nc6', 'Tapas sacando pieza.', 'You block and develop.', 'c6e5'],
])
S('nc3-d4', 1, 'nc3', '{Nc3} y {d4}', '{Nc3} and {d4}', 'e4 c6 Nc3 d5', [
  ['d4', 'La Clásica, por otro camino.', 'The Classical, by another road.'],
  ['dxe4', 'Cambias, como siempre.', 'You trade, as always.', 'e4d3'],
  'Nxe4',
  ['Bf5', 'Y el alfil sale atacando.', 'And the bishop comes out with an attack.', 'f5e4'],
])
S('nc3-e5', 2, 'nc3', '{Nc3} y avanza', '{Nc3} and pushes on', 'e4 c6 Nc3 d5', [
  ['e5', 'Su caballo se queda sin sitio.', 'Their knight runs out of space.', 'e5f6'],
  ['d4', 'Lo echas.', 'You kick it.', 'd4c3'],
  ['Ne4', 'Salta al centro, pero sin apoyo.', 'It jumps to the centre, with no support.', 'e4d6'],
  ['Qd5', 'Atacas el caballo y {e5} a la vez.', 'You hit the knight and {e5} at once.', 'd5e4'],
])

// ── Otras segundas jugadas ──
S('b-bb3', 1, 'otras', 'Saca el alfil a {c4}', 'Brings the bishop to {c4}', '', [
  'e4',
  'c6',
  ['Bc4', 'Como en la Italiana, pero aquí choca con tu plan.', 'As in the Italian, but here it runs into your plan.', 'c4f7'],
  ['d5', 'Tu jugada, y encima ganas un turno: atacas el alfil.', 'Your move, and you gain a tempo: you hit the bishop.', 'd5c4'],
  ['exd5', 'Cambia.', 'They trade.'],
  ['cxd5', 'Sigues atacando el alfil.', 'You are still hitting the bishop.', 'd5c4'],
  ['Bb3', 'Se aparta.', 'It steps aside.', 'b3d5'],
  ['Nc6', 'Tienes el centro y sacas piezas.', 'You have the centre, and your pieces come out.', 'c6d4'],
  'd4',
  ['Nf6', 'Los mismos pasos de siempre.', 'The same steps as always.', 'f6e4'],
])
S('b-bb3-nf3', 1, 'otras', '{Bc4}, se aparta y {Nf3}', '{Bc4}, steps aside and plays {Nf3}', 'B Bb3 Nc6', [
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3e5'],
  ['Nf6', 'Tú también. {e5} será tuya.', 'So do you. {e5} will be yours.', 'e7e5'],
])
S('b-bb3-qf3', 2, 'otras', '{Bc4}, se aparta y {Qf3}: error', '{Bc4}, steps aside and plays {Qf3}: a mistake', 'B Bb3 Nc6', [
  ['Qf3', 'Dama y alfil contra {d5}.', 'Queen and bishop against {d5}.', 'f3d5'],
  ['Nf6', 'Lo defiendes. Si come en {d5}, {Nd4} ataca la dama y {c2}.', 'You defend it. If they take on {d5}, {Nd4} hits the queen and {c2}.', 'c6d4'],
], bad)
S('b-bb3-nc3', 2, 'otras', '{Bc4}, se aparta y {Nc3}', '{Bc4}, steps aside and plays {Nc3}', 'B Bb3 Nc6', [
  ['Nc3', 'Ataca {d5}.', 'They hit {d5}.', 'c3d5'],
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6d5'],
])
S('b-bb3-d3', 2, 'otras', '{Bc4}, se aparta y {d3}', '{Bc4}, steps aside and plays {d3}', 'B Bb3 Nc6', [
  ['d3', 'Te deja el centro.', 'They leave you the centre.', 'd3e4'],
  ['Nf6', 'Preparas {e5}.', 'You prepare {e5}.', 'e7e5'],
])
S('b-bb3-c3', 3, 'otras', '{Bc4}, se aparta y {c3}', '{Bc4}, steps aside and plays {c3}', 'B Bb3 Nc6', [
  ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
])
S('b-bb3-a3', 3, 'otras', '{Bc4}, se aparta y {a3}: error', '{Bc4}, steps aside and plays {a3}: a mistake', 'B Bb3 Nc6', [
  ['a3', 'Guarda una casa para su alfil y pierde un turno.', 'A home for the bishop, at the cost of a move.', 'b3a2'],
  ['e5', 'Todo el centro para ti.', 'The whole centre is yours.', 'e5d4'],
], bad)
S('b-bb5', 1, 'otras', '{Bc4} y da jaque en {b5}', '{Bc4} and a check on {b5}', 'B', [
  ['Bb5+', 'Mueve el mismo alfil otra vez.', 'They move the same bishop again.', 'b5e8'],
  ['Nc6', 'Tapas sacando pieza.', 'You block and develop.', 'c6e5'],
  'Nf3',
  ['e6', 'Alfil y enroque.', 'Bishop and castling next.', 'e6d5'],
])
S('b-bb5-d4', 2, 'otras', '{Bc4}, jaque y {d4}', '{Bc4}, a check and {d4}', 'B Bb5+ Nc6', [
  ['d4', 'Ocupa el centro.', 'They take the centre.'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
])
S('b-bb5-nc3', 2, 'otras', '{Bc4}, jaque y {Nc3}', '{Bc4}, a check and {Nc3}', 'B Bb5+ Nc6', [
  ['Nc3', 'Ataca {d5}.', 'They hit {d5}.', 'c3d5'],
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6d5'],
])
S('b-bb5-bxc6', 2, 'otras', '{Bc4}, jaque y cambia', '{Bc4}, a check and a trade', 'B Bb5+ Nc6', [
  ['Bxc6+', 'Te da el alfil.', 'They give you the bishop.'],
  ['bxc6', 'Centro fuerte y los dos alfiles.', 'A strong centre and both bishops.', 'c6c5'],
])
S('b-bb5-d3', 3, 'otras', '{Bc4}, jaque y {d3}: error', '{Bc4}, a check and {d3}: a mistake', 'B Bb5+ Nc6', [
  ['d3', 'Corta la huida de su alfil.', 'They cut off the bishop’s retreat.', 'd3e4'],
  ['Qa5+', 'Jaque, y atacas el alfil.', 'Check, and you hit the bishop.', 'a5b5'],
  ['Nc3', 'Defiende las dos cosas…', 'It covers both…', 'c3b5'],
  ['d4', '…y ahora el caballo, clavado, no puede irse.', '…and now the pinned knight cannot leave.', 'd4c3'],
], bad)
S('b-bb5-qf3', 3, 'otras', '{Bc4}, jaque y {Qf3}: error', '{Bc4}, a check and {Qf3}: a mistake', 'B Bb5+ Nc6', [
  ['Qf3', 'La dama sale demasiado pronto.', 'The queen comes out too early.', 'f3d5'],
  ['e5', 'El centro entero para ti, y su dama acabará perseguida.', 'The whole centre is yours, and the queen will be chased.', 'e5d4'],
], bad)
S('bc4-bb3', 2, 'otras', '{Bc4} y se aparta sin cambiar', '{Bc4} and steps aside without trading', 'e4 c6 Bc4 d5', [
  ['Bb3', 'Deja {e4} sin defensa.', 'They leave {e4} undefended.', 'b3d5'],
  ['dxe4', 'Peón gratis.', 'A free pawn.', 'e4d3'],
  ['Nc3', 'Va a por él.', 'They go for it.', 'c3e4'],
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6e4'],
])
S('bc4-d3', 1, 'otras', '{Bc4} y no mueve el alfil: error', '{Bc4} and leaves the bishop there: a mistake', 'e4 c6 Bc4 d5', [
  ['d3', 'No vio la amenaza.', 'They missed the threat.', 'd3e4'],
  ['dxc4', 'Alfil gratis.', 'A free bishop.', 'c4d3'],
], bad)
S('f4-e5', 1, 'otras', 'Segunda jugada {f4}', 'Second move {f4}', '', [
  'e4',
  'c6',
  ['f4', 'Quiere un centro grande.', 'They want a big centre.', 'f4e5'],
  ['d5', 'Tu jugada.', 'Your move.', 'd5e4'],
  ['e5', 'Avanza.', 'They push.', 'e5f6'],
  ['Bf5', 'Alfil fuera antes de {e6}.', 'Bishop out before {e6}.', 'f5c2'],
  'Nf3',
  ['e6', 'Cierras.', 'You close up.', 'c6c5'],
  'd4',
  ['c5', 'El Avance de siempre: a por {d4}.', 'The usual Advance: go for {d4}.', 'c5d4'],
])
S('f4-exd5', 2, 'otras', '{f4} y cambia', '{f4} and trades', 'e4 c6 f4 d5', [
  ['exd5', 'Cambia: su peón de {f4} ya no hace nada.', 'They trade: the {f4} pawn no longer does anything.'],
  ['cxd5', 'Con el peón c.', 'With the c-pawn.', 'd5e4'],
  'Nf3',
  ['Nc6', 'Tus pasos.', 'Your steps.', 'c6d4'],
])
S('f4-exd5-d4', 3, 'otras', '{f4}, cambia y {d4}', '{f4}, trades and plays {d4}', 'e4 c6 f4 d5 exd5 cxd5', [
  ['d4', 'Ocupa el centro.', 'They take the centre.'],
  ['Nc6', 'Atacas {d4}.', 'You hit {d4}.', 'c6d4'],
  'Nf3',
  ['Nf6', 'La casilla {e4} es tuya para siempre.', 'The {e4} square is yours for good.', 'f6e4'],
])
S('f4-nf3', 2, 'otras', '{f4} y olvida {e4}', '{f4} and forgets {e4}', 'e4 c6 f4 d5', [
  ['Nf3', 'No defiende {e4}.', 'It does not defend {e4}.', 'f3e5'],
  ['dxe4', 'Peón, y atacas el caballo.', 'A pawn, and you hit the knight.', 'e4f3'],
  'Ng5',
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6e4'],
])
S('f4-nc3', 3, 'otras', '{f4} y {Nc3}', '{f4} and {Nc3}', 'e4 c6 f4 d5', [
  ['Nc3', 'Defiende {e4}.', 'They defend {e4}.', 'c3e4'],
  ['dxe4', 'Cambias.', 'You trade.', 'e4d3'],
  'Nxe4',
  ['Nf6', 'Le ofreces cambiar. {f4} solo debilita a su rey.', 'You offer a trade. {f4} only weakens their king.', 'f6e4'],
], { also: { 'e4 c6 f4 d5 Nc3 dxe4 Nxe4': ['Bf5'] } })
S('d3-nd2', 1, 'otras', 'Segunda jugada {d3}', 'Second move {d3}', '', [
  'e4',
  'c6',
  ['d3', 'Sin prisa: no quiere abrir el centro.', 'No hurry: they do not want to open the centre.', 'd3e4'],
  ['d5', 'Tu jugada.', 'Your move.', 'd5e4'],
  ['Nd2', 'Defiende {e4}.', 'They defend {e4}.', 'd2e4'],
  ['e5', 'Te deja el centro: ocúpalo.', 'They leave you the centre: take it.', 'e5d4'],
  'Ngf3',
  ['Bd6', 'Defiendes {e5}.', 'You defend {e5}.', 'd6e5'],
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
  'Bg2',
  ['O-O', 'Rey a salvo y buen centro.', 'King safe and a good centre.'],
])
S('d3-exd5', 1, 'otras', '{d3} y cambia', '{d3} and trades', 'e4 c6 d3 d5', [
  ['exd5', 'Cambia.', 'They trade.'],
  ['cxd5', 'Con el peón c: el centro es tuyo.', 'With the c-pawn: the centre is yours.', 'd5e4'],
  'Nf3',
  ['Nc6', 'Preparas {e5}.', 'You prepare {e5}.', 'e7e5'],
])
S('d3-exd5-nc3', 3, 'otras', '{d3}, cambia y {Nc3}', '{d3}, trades and plays {Nc3}', 'e4 c6 d3 d5 exd5 cxd5', [
  ['Nc3', 'Ataca {d5}.', 'They hit {d5}.', 'c3d5'],
  ['d4', 'Lo echas y ganas sitio.', 'You kick it and gain space.', 'd4c3'],
])
S('d3-e5', 2, 'otras', '{d3} y avanza', '{d3} and pushes on', 'e4 c6 d3 d5', [
  ['e5', 'Un Avance flojo: {d3} no apoya {e5}.', 'A weak Advance: {d3} does not support {e5}.', 'e5f6'],
  ['Bf5', 'Tus pasos.', 'Your steps.', 'e7e6'],
])
S('d3-nc3', 2, 'otras', '{d3} y {Nc3}', '{d3} and {Nc3}', 'e4 c6 d3 d5', [
  ['Nc3', 'Defiende {e4}.', 'They defend {e4}.', 'c3e4'],
  ['e5', 'Ocupas el centro.', 'You take the centre.', 'e5d4'],
])
S('d3-f3', 3, 'otras', '{d3} y {f3}', '{d3} and {f3}', 'e4 c6 d3 d5', [
  ['f3', 'Muy pasivo, y su caballo pierde {f3}.', 'Very passive, and the knight loses {f3}.', 'f3e4'],
  ['e5', 'Todo el centro para ti.', 'The whole centre is yours.', 'e5d4'],
])
S('c4-exd5', 1, 'otras', 'Segunda jugada {c4}', 'Second move {c4}', '', [
  'e4',
  'c6',
  ['c4', 'Quiere frenar {d5}.', 'They want to hold back {d5}.', 'c4d5'],
  ['d5', 'No puede: la juegas igual.', 'They cannot: you play it anyway.', 'd5e4'],
  ['exd5', 'Cambia.', 'They trade.'],
  ['cxd5', 'Retomas.', 'You take back.', 'd5c4'],
  ['cxd5', 'Gana un peón… por un rato.', 'They win a pawn… for a while.', 'd5c6'],
  ['Nf6', 'No corras: lo recuperas con el caballo, no con la dama.', 'No rush: win it back with the knight, not the queen.', 'f6d5'],
  ['Nc3', 'Lo defiende.', 'They defend it.', 'c3d5'],
  ['Nxd5', 'Recuperado.', 'Won back.', 'd5c3'],
  'Nf3',
  ['Nc6', 'Desarrollo cómodo.', 'Comfortable development.', 'c6d4'],
])
S('c4-d4', 1, 'otras', '{c4} y {d4}', '{c4} and {d4}', 'e4 c6 c4 d5 exd5 cxd5', [
  ['d4', 'Es el Panov, por otro camino.', 'It is the Panov, by another road.'],
  ['Nf6', 'Defiendes {d5}.', 'You defend {d5}.', 'f6d5'],
])
S('c4-bb5', 2, 'otras', '{c4}, se queda el peón y da jaque', '{c4}, keeps the pawn and checks', 'e4 c6 c4 d5 cxd5 cxd5 exd5 Nf6', [
  ['Bb5+', 'Quiere quedarse con el peón.', 'They want to keep the pawn.', 'b5e8'],
  ['Bd7', 'Le ofreces cambiar. {d5} caerá más tarde.', 'You offer a trade. You go after {d5} later.', 'd7b5'],
])
S('c4-e5', 3, 'otras', '{c4}, cambia y avanza', '{c4}, trades and pushes on', 'e4 c6 c4 d5 cxd5 cxd5', [
  ['e5', 'Avanza.', 'They push.', 'e5f6'],
  ['Nc6', 'Atacas {e5}.', 'You hit {e5}.', 'c6e5'],
  'd4',
  ['Bf5', 'Tu alfil fuera, como siempre.', 'Your bishop is out, as always.', 'f5b1'],
])
S('c4-e5-ya', 3, 'otras', '{c4} y avanza sin cambiar', '{c4} and pushes without trading', 'e4 c6 c4 d5', [
  ['e5', 'Pierde el control de {d4}.', 'They lose control of {d4}.', 'e5f6'],
  ['d4', 'Un peón enorme en el centro.', 'A huge pawn in the centre.', 'd4d3'],
])
S('c4-nc3', 3, 'otras', '{c4} y {Nc3}: error', '{c4} and {Nc3}: a mistake', 'e4 c6 c4 d5', [
  ['Nc3', 'Defiende, pero su caballo estorba.', 'It defends, but the knight is in the way.', 'c3d5'],
  ['d4', 'Lo echas y te quedas el centro.', 'You kick it and keep the centre.', 'd4c3'],
], bad)
S('e5-d4', 1, 'otras', 'Avanza en la segunda: {e5}', 'Pushes on move two: {e5}', '', [
  'e4',
  'c6',
  ['e5', 'Se adelanta.', 'They hurry.', 'e5d6'],
  ['d5', 'Tu jugada.', 'Your move.', 'd5c4'],
  'd4',
  ['Bf5', 'La variante del Avance.', 'The Advance Variation.', 'f5c2'],
])
S('e5-exd6', 1, 'otras', '{e5} y toma al paso', '{e5} and takes en passant', 'e4 c6 e5 d5', [
  ['exd6', 'Come al paso.', 'They take en passant.', 'd6e7'],
  ['exd6', 'Abres paso a tu alfil. {d5} vendrá después.', 'You open the way for your bishop. {d5} comes later.', 'd6d5'],
  'd4',
  ['Nf6', 'Todo sale solo: {Be7} y enroque.', 'Everything flows: {Be7} and castling.', 'f6e4'],
])
S('qf3-bb5', 2, 'otras', 'Saca la dama a {f3}', 'Brings the queen to {f3}', '', [
  'e4',
  'c6',
  ['Qf3', 'Sueña con un mate rápido en {f7}.', 'They dream of a quick mate on {f7}.', 'f3f7'],
  ['d5', 'Tu jugada: abre paso a tu alfil.', 'Your move: it opens the way for your bishop.', 'd5e4'],
  'exd5',
  ['cxd5', 'Retomas.', 'You take back.', 'd5e4'],
  ['Bb5+', 'Un jaque.', 'A check.', 'b5e8'],
  ['Nc6', 'Tapas. Desde aquí saltará a {d4}.', 'You block. From here it jumps to {d4}.', 'c6d4'],
])
S('qf3-nc3', 2, 'otras', '{Qf3}, cambia y {Nc3}', '{Qf3}, trades and plays {Nc3}', 'e4 c6 Qf3 d5 exd5 cxd5', [
  ['Nc3', 'Dos atacantes contra {d5}.', 'Two attackers against {d5}.', 'c3d5'],
  ['Nf6', 'Lo defiendes, y su dama estorba a su caballo.', 'You defend it, and the queen is in the knight’s way.', 'f6d5'],
])
S('qf3-c4', 3, 'otras', '{Qf3}, cambia y {c4}', '{Qf3}, trades and plays {c4}', 'e4 c6 Qf3 d5 exd5 cxd5', [
  ['c4', 'Golpea {d5}.', 'They hit {d5}.', 'c4d5'],
  ['d4', 'Pasas de largo: un peón muy molesto.', 'You push past: a very annoying pawn.', 'd4d3'],
])
S('qf3-e5', 3, 'otras', '{Qf3} y avanza', '{Qf3} and pushes on', 'e4 c6 Qf3 d5', [
  ['e5', 'Su dama mira a {f7}.', 'The queen eyes {f7}.', 'f3f7'],
  ['c5', 'Ocupas el centro. {Nc6} atacará {e5}.', 'You take the centre. {Nc6} will hit {e5}.', 'b8c6'],
])
S('c3-exd5', 2, 'otras', 'Segunda jugada {c3}', 'Second move {c3}', '', [
  'e4',
  'c6',
  ['c3', 'Quiere {d4}.', 'They want {d4}.', 'c3d4'],
  ['d5', 'Tú primero.', 'You go first.', 'd5e4'],
  ['exd5', 'Cambia.', 'They trade.'],
  ['cxd5', 'Retomas.', 'You take back.', 'd5e4'],
  'd4',
  ['Nc6', 'La variante del Cambio.', 'The Exchange Variation.', 'c6d4'],
])
S('c3-e5', 3, 'otras', '{c3} y avanza', '{c3} and pushes on', 'e4 c6 c3 d5', [
  ['e5', 'Avanza.', 'They push.', 'e5f6'],
  ['Bf5', 'La variante del Avance: tus pasos.', 'The Advance Variation: your steps.', 'f5b1'],
])
S('qh5', 3, 'otras', 'Busca el mate rápido con {Qh5}', 'Goes for a quick mate with {Qh5}', '', [
  'e4',
  'c6',
  ['Qh5', 'Mira a {f7}.', 'It eyes {f7}.', 'h5f7'],
  ['Nf6', 'Sacas pieza y la echas.', 'You develop and kick it.', 'f6h5'],
  ['Qe5', 'Sigue paseando.', 'It keeps wandering.', 'e5f6'],
  ['d6', 'Otra vez a correr.', 'On the run again.', 'd6e5'],
])

// ── Planes ──
P('ataca-d4', 1, 'El Avance: todos contra {d4}', 'The Advance: everyone against {d4}', 'AT c3 Nc6 O-O Nge7', [
  ['Nf5', 'El caballo llega a su mejor casilla.', 'The knight reaches its best square.'],
  ['Qb6', 'La dama también mira a {d4}, y a {b2}.', 'The queen eyes {d4} too, and {b2}.'],
  ['Rc8', 'La torre, a la columna que se abrirá.', 'The rook takes the file that will open.'],
  ['Be7', 'Y listo para enrocar.', 'And you are ready to castle.'],
], '{c5}, {Nc6}, {Nf5} y {Qb6}: si {d4} cae, todo su centro cae detrás.', '{c5}, {Nc6}, {Nf5} and {Qb6}: if {d4} falls, the whole centre falls with it.')
P('minoria', 1, 'El Cambio: ataca con dos peones', 'The Exchange: attack with two pawns', 'XC Nf3 Bg4 O-O e6 Bf4 Bd6', [
  ['O-O', 'Primero, el rey.', 'The king first.'],
  ['Rb8', 'La torre apoya al peón b.', 'The rook backs the b-pawn.'],
  ['b5', 'Empieza la marcha.', 'The march begins.'],
  ['b4', 'Golpeas {c3}.', 'You hit {c3}.'],
], 'Cuando cambien en {c3}, le quedará un peón débil. Ese es tu objetivo.', 'When pawns come off on {c3}, a weak pawn stays behind. That is your target.')
P('rompe-c5', 2, 'La Clásica: el golpe {c5}', 'The Classical: the {c5} strike', 'CH Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6 Bd2 Ngf6 O-O-O Be7', [
  ['O-O', 'Enrocas en corto. Tu muro aguanta.', 'You castle short. Your wall holds.'],
  ['c5', 'Abres la columna hacia su rey.', 'You open the file towards their king.'],
  ['Qb6', 'La dama se suma.', 'The queen joins in.'],
  ['Rac8', 'Y la torre, frente al rey.', 'And the rook lines up with the king.'],
], 'Él ataca por un lado y tú por el otro. Sin alfil en {d3}, su ataque tarda más.', 'They attack on one side and you on the other. Without a bishop on {d3}, theirs is slower.')
P('bloqueo', 2, 'El Panov: frena el peón solo', 'The Panov: stop the lonely pawn', 'PN cxd5 Nxd5 Bd3 Nc6 O-O O-O', [
  ['Ncb4', 'Molestas a su alfil. El otro caballo sigue en {d5}.', 'You bother the bishop. The other knight stays on {d5}.'],
  ['b6', 'Una salida para tu alfil.', 'A way out for your bishop.'],
  ['Bb7', 'Mira a {d5} desde lejos.', 'It eyes {d5} from afar.'],
  ['Rc8', 'La torre, a la columna abierta.', 'The rook takes the open file.'],
], 'Su peón de {d4} está solo. Cámbiale piezas: en el final será un problema para él.', 'The {d4} pawn is alone. Trade pieces: in the endgame it will be a problem.')

// ── Lo que no debes hacer ──
V('h4-e6', 1, 'Jugar {e6} contra {h4}', 'Playing {e6} against {h4}', 'A h4', 'e6', 'g4 Bg6 h5', 'Tu alfil se queda sin casillas.', 'Your bishop runs out of squares.', 'h5', 'Primero frenas {g4}. Luego, {e6}.', 'First you stop {g4}. Then {e6}.')
V('clasica-h4', 1, 'Olvidar la puerta de {h7}', 'Forgetting the {h7} door', 'CG h4', 'e6', 'h5', 'Tu alfil ya no tiene adónde ir sin perder algo.', 'Your bishop has nowhere to go without losing something.', 'h6', 'Con {h6}, tu alfil siempre tiene {h7}.', 'With {h6}, your bishop always has {h7}.')
V('olvida-b7', 1, 'Olvidar {b7} al sacar el alfil', 'Forgetting {b7} after moving the bishop', 'XC Bf4 Bg4 Qb3', 'e6', 'Qxb7', 'Peón perdido, y tu caballo de {c6} se queda colgando.', 'A pawn is gone, and your {c6} knight hangs.', 'Qd7', 'La dama defiende {b7} y {c6}.', 'The queen guards {b7} and {c6}.')
V('retomar-dama', 2, 'Retomar en {d5} con la dama', 'Taking back on {d5} with the queen', 'N exd5', 'Qxd5', 'Nc3', 'Ataca tu dama y gana un turno.', 'They hit your queen and gain a move.', 'cxd5', 'Para eso jugaste {c6}: para retomar con el peón.', 'That is why you played {c6}: to take back with the pawn.')

// ── Partidas ──
const trap = { bad: true, ask: true }
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('KYLCr6XX', source('KYLCr6XX'),
  'e4 c6 d4 d5 e5 Bf5 Nc3 e6 g4 Bg6 Nge2 c5 Be3 Nc6 dxc5 Nxe5 Nf4 Ne7 Qe2 N7c6 O-O-O Be7 Nfxd5 exd5 f4 d4 h4 Nd3+ cxd3 h5 f5 Bh7 Bd2 dxc3 Bxc3 O-O d4 a5 a3 Re8 Qc4 Bxh4 Bd3 hxg4 Kb1 Qg5 Ka1 Rad8 Bb1 Ne7 Bxa5 Bxf5 Bxd8 Rxd8 Rhf1 g6 Qb3 Be6 Qxb7 Qd5 Qxd5 Nxd5 Rh1 Bf2 c6 Rc8 Rc1 g3 Be4 Nf6 Bg2 Bd5',
  'Alexéi Shírov', 'Viswanathan Anand', ['Wijk aan Zee', 'Wijk aan Zee'], 2003, '0-1', ['El Avance más salvaje: Shírov ataca con todo y Anand contesta en el centro.', 'The wildest Advance: Shirov throws everything at him, and Anand answers in the centre.'], [
    [10, 'El alfil se aparta, como en la guía.', 'The bishop steps back, as in the guide.', 'g6c2'],
    [12, 'El golpe {c5}, sin esperar.', 'The {c5} strike, with no delay.', 'c5d4'],
    [16, 'Recupera el peón y mira a {g4}.', 'He wins the pawn back and eyes {g4}.', 'e5g4'],
    [23, 'Shírov da un caballo para abrir el centro. ¿Lo tomas?', 'Shirov gives up a knight to open the centre. Do you take it?', trap],
    [24, 'Claro. Ahora tiene que demostrar el ataque.', 'Of course. Now he has to prove his attack.', 'd5c4'],
    [25, 'Ataca tu caballo de {e5}. ¿Y ahora?', 'They hit your {e5} knight. Now what?', trap],
    [26, 'Un ataque se contesta con otro: el peón amenaza a dos piezas.', 'Answer an attack with an attack: the pawn threatens two pieces.', 'd4e3'],
    [28, 'El caballo se va dando jaque.', 'The knight leaves with a check.', 'd3c1'],
    [33, 'El alfil se aparta y deja solo al caballo.', 'The bishop steps aside and leaves the knight alone.', { ask: true }],
    [34, 'Anand cobra la pieza.', 'Anand collects the piece.', 'c3b2'],
    [36, 'Tras los cambios, un caballo por dos peones y el rey a salvo.', 'After the trades: a knight for two pawns, and the king is safe.'],
    [51, 'Come el peón y ataca la torre, pero se olvida de {f5}.', 'He takes the pawn and hits the rook, but forgets {f5}.', trap],
    [52, 'Alfil contra alfil: el ataque blanco se acaba.', 'Bishop against bishop: the white attack is over.', 'f5b1'],
    [72, 'Alfil, caballo y un peón a dos pasos de coronar. Shírov se rindió.', 'Bishop, knight and a pawn two steps from queening. Shirov resigned.', 'd5g2'],
  ])
J('mgcxD2q6', source('mgcxD2q6'),
  'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6 Bd2 Ngf6 O-O-O Qc7 Qe2 O-O-O Ne5 Nb6 Ba5 Rd5 Bxb6 axb6 Kb1 b5 c3 Rd8 f4 Nd5 Qf3 Bd6 Ne4 Rhe8 g3 Kb8 Rhe1 f6 Nd3 Bf8 Nec5 Bxc5 Nxc5 Qf7 Qg4 Nc7 Qf3 Rd5 g4 Red8 Nd3 Na6 a3 Qd7 Kc1 Qd6 Qe3 Re8 f5 Nc7 Nf4 exf5 Qf2 Rxe1 Rxe1 fxg4 Nxd5 Nxd5 Re4 g3 Qf3 f5 Qxf5 g2 Rg4 Ne3 Qf3 Nxg4 Qxg2 Qf4+ Kb1 Qf5+ Ka1 Qxh5 Qg3+ Kc8 Qd6 Qf7 Qg3 Nf6 Qh3+ Qd7 Qg3 h5 Qf4 Qd5 Qg3 g5 Qf2 Qe6 Qd2',
  'Vugar Gashimov', 'Anatoli Kárpov', ['Moscú', 'Moscow'], 2009, '0-1', ['La Clásica jugada por uno de sus grandes maestros, en partida relámpago.', 'The Classical played by one of its great masters, in a blitz game.'], [
    [12, 'La puerta de {h7}, como en la guía.', 'The {h7} door, as in the guide.', 'g6h7'],
    [22, 'La posición de la guía. Kárpov cambia de plan: dama a {c7} y enroque largo.', 'The guide’s position. Karpov picks another plan: queen to {c7} and castling long.', 'd8c7'],
    [26, 'Su rey se va lejos de los peones blancos.', 'The king goes far from the white pawns.'],
    [30, 'La torre ataca el alfil.', 'The rook hits the bishop.', 'd5a5'],
    [69, 'El caballo ataca tu torre. ¿Qué haces?', 'The knight hits your rook. What do you do?', { ask: true }],
    [70, 'Peón, y se abre la columna e: tu torre ataca la dama.', 'A pawn, and the e-file opens: your rook hits the queen.', 'e8e3'],
    [73, 'Torres cambiadas. ¿Qué cae ahora?', 'Rooks are traded. What falls now?', { ask: true }],
    [74, 'Un peón que ya no se para.', 'A pawn that will not stop.', 'g4g3'],
    [81, 'La dama come. ¿Y tu peón?', 'The queen takes. What about your pawn?', { ask: true }],
    [82, 'A una casilla de coronar.', 'One square from queening.', 'g2g1'],
    [83, 'La torre frena al peón, pero cae en una trampa.', 'The rook stops the pawn but walks into a trap.', trap],
    [84, 'El caballo ataca a la dama y a la torre a la vez.', 'The knight hits the queen and the rook at once.', 'e3g4'],
    [109, 'Un caballo y un peón de más. Gana Kárpov.', 'A knight and a pawn up. Karpov wins.', 'f6e4'],
  ])
J('JVE47Iea', source('JVE47Iea'),
  'e4 c6 Nf3 d5 Nc3 Bg4 h3 Bxf3 Qxf3 e6 d3 Nd7 a3 Ngf6 g3 h5 Be2 Bd6 O-O h4 g4 d4 Nb1 Qc7 c3 c5 Nd2 Ne5 Qh1 Ng6 cxd4 cxd4 Nc4 Bf4 e5 Nh7 Bf3 O-O Bxb7 Rab8 Be4 Ng5 b4 Bxc1 Rfxc1 Nf4 Kf1 f6 Na5 Qf7 Nc6 Rbc8 Ke1 fxe5 Nxe5 Qf6 Rxc8 Rxc8 Nd7 Qd8 Nc5 Rxc5 bxc5 Qa5+ Kd1 Ngxh3 Qe1 Qxc5 Qd2 Qd6 Rb1 Qxa3 Qc2 Qc3 Qa2 Kf7 Rc1 Qb4 Rc4 Qb6 Rc6 Qb8 Rc4 Kf6 Rxd4 Qb6 Qa1 Nxf2+ Ke1 e5 g5+ Kxg5 Rd5 Qe3+',
  'Richard Rapport', 'Gukesh Dommaraju', ['Bakú', 'Baku'], 2022, '0-1', ['Los Dos Caballos en partida rápida. Dos caballos negros ganan a una torre y un alfil.', 'The Two Knights in a rapid game. Two black knights beat rook and bishop.'], [
    [6, 'Segunda jugada {Nf3} y el alfil sale a {g4}, como en la guía.', 'Second move {Nf3}, and the bishop goes to {g4}, as in the guide.', 'g4f3'],
    [8, 'Cambia el alfil por el caballo.', 'He trades bishop for knight.'],
    [10, 'Todo en casillas claras.', 'Everything on light squares.', 'e6d5'],
    [22, 'Gana sitio y echa al caballo.', 'He gains space and kicks the knight.', 'd4c3'],
    [31, 'Ha comido en {d4}. ¿Con qué retomas?', 'They took on {d4}. How do you take back?', { ask: true }],
    [32, 'Con el peón: sigue firme en el centro.', 'With the pawn: it stays firm in the centre.', 'd4e3'],
    [77, 'La torre se acerca y te ataca la dama. ¿Dónde la pones?', 'The rook comes closer and hits your queen. Where does it go?', { ask: true }],
    [78, 'A salvo y mirando a {e1}, junto a su rey.', 'Safe, and eyeing {e1}, next to the king.', 'b4e1'],
    [88, 'El caballo entra con jaque.', 'The knight breaks in with check.', 'f2e4'],
    [94, 'Dama y dos caballos alrededor del rey. Rapport se rindió.', 'Queen and two knights around the king. Rapport resigned.', 'e3e1'],
  ])

save(
  {
    id: 'caro', eco: 'B10', color: 'black', start: 'e4 c6', reachFrom: 1,
    name: ['Caro-Kann', 'Caro-Kann Defense'],
    lead: ['Contra {e4}: {c6} y {d5}. Sacas el alfil antes de {e6} y luego golpeas con {c5}.', 'Against {e4}: {c6} and {d5}. The bishop comes out before {e6}, and then you strike with {c5}.'],
    honest: ['Muy sólida: pocas trampas en tu contra. A cambio, él tiene más sitio al principio y tú ganas despacio.', 'Very solid: few traps against you. In return, they have more space at first, and you win slowly.'],
  },
  [['avance', 'El Avance: {e5}', 'The Advance: {e5}'], ['cambio', 'El Cambio: {exd5}', 'The Exchange: {exd5}'], ['nf3', 'Segunda jugada {Nf3}', 'Second move {Nf3}'], ['clasica', 'La Clásica: {Nc3} o {Nd2}', 'The Classical: {Nc3} or {Nd2}'], ['panov', 'El Panov: {c4}', 'The Panov: {c4}'], ['nc3', 'Segunda jugada {Nc3}', 'Second move {Nc3}'], ['terceras', 'Otras terceras jugadas', 'Other third moves'], ['otras', 'Otras segundas jugadas', 'Other second moves']],
)
