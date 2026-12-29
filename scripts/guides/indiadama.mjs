// India de Dama (1.d4 Cf6 2.c4 e6 3.Cf3 b6), con negras. node scripts/guides/indiadama.mjs
import { maker } from './maker.mjs'
import { GROUPS, notC4, thirdMoves } from './sin-c4-e6.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['GB', 'GA b3 Bb4+ Bd2 Be7'],
  ['GA', 'Q g3 Ba6'],
  ['CB', 'CA Bg5 Bb7'],
  ['CA', 'Q Nc3 Bb4'],
  ['AD', 'Q a3 Bb7 Nc3 d5'],
  ['ED', 'Q e3 Bb7 Bd3 d5'],
  ['Q', 'E Nf3 b6'],
  ['N', 'E Nc3 Bb4'],
  ['Z', 'D Nf3 e6 g3 b6'],
  ['E', 'D c4 e6'],
  ['D', 'd4 Nf6'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }
const NIMZO = ['Sigue en «Nimzoindia».', 'It goes on in “Nimzo-Indian Defense”.']

// ── 4.g3 ──
S('principal', 1, 'g3', 'La India de Dama, de principio a fin', 'The Queen’s Indian, from start to finish', '', [
  ['d4', 'Ocupa el centro.', 'They take the centre.'],
  ['Nf6', 'Frenas {e4} con una pieza.', 'You hold back {e4} with a piece.', 'f6e4'],
  ['c4', 'Gana espacio.', 'They gain space.', 'c4d5'],
  ['e6', 'Abres paso a tu alfil.', 'You open the way for your bishop.', 'f8b4'],
  ['Nf3', 'Así no puedes clavar un caballo en {c3}.', 'This way there is no knight to pin on {c3}.', 'f3e5'],
  ['b6', 'La India de Dama: tu otro alfil sale por este lado y mira a {e4} o a {c4}. También vale {Bb4+}.', 'The Queen’s Indian: your other bishop comes out here, eyeing {e4} or {c4}. {Bb4+} is fine too.', 'c8b7'],
  ['g3', 'Alfil a {g2}, en la misma diagonal que el tuyo.', 'Bishop to {g2}, on the same diagonal as yours.', 'f1g2'],
  ['Ba6', 'Su alfil se va a {g2} y {c4} queda solo: lo atacas.', 'Their bishop goes to {g2} and leaves {c4} alone: you hit it.', 'a6c4'],
  ['b3', 'Lo defiende con un peón.', 'They defend it with a pawn.', 'b3c4'],
  ['Bb4+', 'Un jaque con truco: su alfil tendrá que ir a {d2}.', 'A check with a point: their bishop has to go to {d2}.', 'b4e1'],
  ['Bd2', 'Tapa.', 'They block.', 'd2b4'],
  ['Be7', 'Vuelves. En {d2} su alfil estorba: ese era el truco.', 'You go back. On {d2} their bishop is in the way: that was the point.'],
  'Bg2',
  ['c6', 'Preparas {d5} con apoyo.', 'You prepare {d5} with support.', 'd7d5'],
  ['Bc3', 'Busca una casilla mejor: otro turno gastado.', 'It looks for a better square: another move spent.', 'c3d4'],
  ['d5', 'Tu centro ya aguanta todo.', 'Your centre now holds everything.', 'd5c4'],
  ['Ne5', 'Salta al centro.', 'They jump to the centre.', 'e5c6'],
  ['Nfd7', 'Le ofreces cambiarlo.', 'You offer to trade it.', 'd7e5'],
  'Nxd7',
  ['Nxd7', 'Un caballo menos y una pieza más en juego.', 'One knight fewer, and one more piece in play.'],
  'Nd2',
  ['O-O', 'Rey a salvo. Luego {Rc8} y {c5}.', 'King safe. {Rc8} and {c5} come next.', 'c6c5'],
], { also: { 'E Nf3': ['Bb4+', 'd5'] } })
S('g-oo', 2, 'g3', 'La principal, con enroque rápido', 'The main line, castling quickly', 'GB Bg2 c6', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['d5', 'Tu mismo centro.', 'The same centre.', 'd5c4'],
])
S('g-nc3', 3, 'g3', 'La principal, con {Bg2} y {Nc3}', 'The main line, with {Bg2} and {Nc3}', 'GB Bg2 c6', [
  ['Nc3', 'Más presión sobre {d5}.', 'More pressure on {d5}.', 'c3d5'],
  ['d5', 'Avanzas igual.', 'You push all the same.', 'd5c4'],
])
S('g-nc3-cxd5', 3, 'g3', 'La principal, con {Nc3} y cambio en {d5}', 'The main line, with {Nc3} and a trade on {d5}', 'GB', [
  ['Nc3', 'Apunta a {e4}.', 'They aim for {e4}.', 'c3e4'],
  ['d5', 'Se lo impides.', 'You stop it.', 'd5e4'],
  'cxd5',
  ['exd5', 'Retomas con el peón, y tu alfil de {a6} tiene la diagonal abierta.', 'You take back with the pawn, and your {a6} bishop has an open diagonal.', 'a6e2'],
])
S('g-b3-nbd2', 2, 'g3', '{g3}, {b3} y tapa con {Nbd2}', '{g3}, {b3} and a block with {Nbd2}', 'GA b3 Bb4+', [
  ['Nbd2', 'Tapa con el caballo y deja solas las casillas de detrás.', 'The knight blocks and leaves the squares behind it alone.'],
  ['Bc3', 'Atacas su torre y molestas a todo su flanco.', 'You hit the rook and bother the whole flank.', 'c3a1'],
])
S('g-bg2', 1, 'g3', '{g3} y olvida el peón de {c4}', '{g3} and the {c4} pawn is forgotten', 'GA', [
  ['Bg2', 'Sigue con su plan y no mira {c4}.', 'They go on with the plan and miss {c4}.'],
  ['Bxc4', 'Un peón. Vigila luego {Ne5}: su alfil mira a tu torre.', 'A pawn. Then watch out for {Ne5}: their bishop eyes your rook.', 'c4e2'],
])
S('g-nc3-ne5', 2, 'g3', '{g3}, {Nc3} y deja {c4}', '{g3}, {Nc3} and {c4} is left alone', 'GA', [
  ['Nc3', 'Tampoco defiende {c4}.', 'This does not defend {c4} either.', 'c3e4'],
  ['Bxc4', 'Tomas.', 'You take.', 'c4e2'],
  ['Ne5', 'Ataca tu alfil.', 'They hit your bishop.', 'e5c4'],
  ['Ba6', 'Lo guardas, con el peón en el bolsillo.', 'You tuck it away, with the pawn in your pocket.', 'a6e2'],
])
S('g-nc3-e4', 3, 'g3', '{g3}, {Nc3} y {e4}', '{g3}, {Nc3} and {e4}', 'GA Nc3 Bxc4', [
  ['e4', 'Todo el centro a cambio del peón.', 'The whole centre for the pawn.', 'f1c4'],
  ['Bxf1', 'Cambias, y ya no podrá enrocar corto.', 'You trade, and short castling is gone.'],
])
S('g-qa4', 1, 'g3', '{g3} y defiende con {Qa4}', '{g3} and a defence with {Qa4}', 'GA', [
  ['Qa4', 'La dama defiende {c4} y mira a tu alfil.', 'The queen defends {c4} and eyes your bishop.', 'a4a6'],
  ['c5', 'Golpeas {d4}, que ha perdido a su dama.', 'You hit {d4}, now without its queen.', 'c5d4'],
  'Bg2',
  ['Bb7', 'Te pones frente a su alfil.', 'You face their bishop.', 'b7f3'],
  'dxc5',
  ['bxc5', 'Con el peón b: más peones hacia el centro.', 'With the b-pawn: more pawns towards the centre.', 'c5d4'],
  'O-O',
  ['Be7', 'Preparas el enroque.', 'You get ready to castle.'],
  'Nc3',
  ['O-O', 'Rey a salvo. {d6} y {Nbd7} completan el dibujo.', 'King safe. {d6} and {Nbd7} complete the picture.', 'd7d6'],
])
S('g-qc2', 2, 'g3', '{g3} y defiende con {Qc2}', '{g3} and a defence with {Qc2}', 'GA', [
  ['Qc2', 'Defiende {c4} y apoya {e4}.', 'It defends {c4} and supports {e4}.', 'c2c4'],
  ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
  ['d5', 'Ofrece un peón a cambio de espacio.', 'They offer a pawn for space.', 'd5e6'],
  ['exd5', 'Aceptas.', 'You accept.'],
  'cxd5',
  ['Bb7', 'Vas a por {d5}.', 'You go after {d5}.', 'b7d5'],
])
S('g-qb3', 3, 'g3', '{g3} y defiende con {Qb3}', '{g3} and a defence with {Qb3}', 'GA', [
  ['Qb3', 'Defiende {c4}.', 'It defends {c4}.', 'b3c4'],
  ['Nc6', 'Camino de {a5}: atacarás dama y peón.', 'Heading for {a5}, to hit queen and pawn.', 'c6a5'],
])
S('g-nbd2', 1, 'g3', '{g3} y defiende con {Nbd2}', '{g3} and a defence with {Nbd2}', 'GA', [
  ['Nbd2', 'El caballo defiende {c4}, pero ya no va a {c3}.', 'The knight defends {c4}, but it is not going to {c3}.', 'd2c4'],
  ['Bb7', 'Trabajo hecho: vuelves a la gran diagonal.', 'Job done: you go back to the long diagonal.', 'b7f3'],
  'Bg2',
  ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
  ['e4', 'Agarra el centro.', 'They grab the centre.', 'e4e5'],
  ['cxd4', 'Cambias, y su peón de {e4} necesitará defensa.', 'You trade, and the {e4} pawn will need care.', 'b7e4'],
])
S('g-nbd2-oo', 2, 'g3', '{g3}, {Nbd2} y enroque', '{g3}, {Nbd2} and castling', 'GA Nbd2 Bb7 Bg2 c5', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['cxd4', 'Cambias en el centro.', 'You trade in the centre.'],
])
S('g-nbd2-dxc5', 3, 'g3', '{g3}, {Nbd2} y toma en {c5}', '{g3}, {Nbd2} and takes on {c5}', 'GA Nbd2 Bb7 Bg2 c5', [
  ['dxc5', 'Suelta el centro.', 'They let go of the centre.'],
  ['Bxc5', 'Retomas y desarrollas.', 'You take back and develop.', 'c5f2'],
])
S('g-e3', 2, 'g3', '{g3} y defiende con {e3}', '{g3} and a defence with {e3}', 'GA', [
  ['e3', 'Defiende {c4} con el alfil, pero {g3} y {e3} dejan agujeros.', 'The bishop defends {c4}, but {g3} and {e3} leave holes.', 'f1c4'],
  ['d5', 'Otro atacante de {c4}.', 'One more attacker of {c4}.', 'd5c4'],
])
S('g-e4', 2, 'g3', '{g3} y regala {e4}: error', '{g3} and {e4} given away: a mistake', 'GA', [
  ['e4', 'Defiende {c4} con el alfil y olvida {e4}.', 'The bishop defends {c4}, but {e4} is forgotten.', 'f1c4'],
  ['Nxe4', 'Peón gratis en el centro.', 'A free pawn in the centre.', 'e4f2'],
], bad)
S('g-d5', 3, 'g3', '{g3} y avanza a {d5}', '{g3} and the {d5} push', 'GA', [
  ['d5', 'Gana espacio y olvida {c4}.', 'They gain space and forget {c4}.', 'd5e6'],
  ['Bxc4', 'Tomas, y también atacas {d5}.', 'You take, and you hit {d5} too.', 'c4d5'],
])
S('g-bg5', 3, 'g3', '{g3} y clava con {Bg5}', '{g3} and a pin with {Bg5}', 'GA', [
  ['Bg5', 'Clava tu caballo y no mira {c4}.', 'They pin your knight and miss {c4}.', 'g5f6'],
  ['Bxc4', 'Peón gratis.', 'A free pawn.', 'c4e2'],
])

// ── 4.Cc3 ──
S('c-bg5', 1, 'nc3', 'Lo más habitual: {Nc3}', 'The usual move: {Nc3}', 'Q', [
  ['Nc3', 'Prepara {e4}. Es lo que más verás.', 'They prepare {e4}. You will see this the most.', 'c3e4'],
  ['Bb4', 'Ahora sí hay a quién clavar: es una Nimzoindia con {b6}.', 'Now there is someone to pin: a Nimzo-Indian with {b6}.', 'b4c3'],
  ['Bg5', 'Clava él también.', 'They pin too.', 'g5f6'],
  ['Bb7', 'Tus dos alfiles vigilan {e4}.', 'Both your bishops watch {e4}.', 'b7e4'],
  'e3',
  ['h6', 'Preguntas al alfil.', 'You question the bishop.', 'h6g5'],
  ['Bh4', 'Mantiene la clavada.', 'They keep the pin.', 'h4f6'],
  ['g5', 'Lo echas. Puedes, porque aún no has enrocado por ese lado.', 'You kick it. You can, as you have not castled on that side.', 'g5h4'],
  'Bg3',
  ['Ne4', 'Saltas sobre {c3}, que está clavado.', 'You jump at {c3}, which is pinned.', 'e4c3'],
  ['Qc2', 'Defiende {c3} y ataca tu caballo.', 'It defends {c3} and hits your knight.', 'c2e4'],
  ['Bxc3+', 'Cambias: peones doblados.', 'You trade: doubled pawns.'],
  'bxc3',
  ['d6', 'Sostienes el centro. Luego {Nd7} y {f5}.', 'You hold the centre. {Nd7} and {f5} come next.', 'f7f5'],
])
S('c-bg5-rc1', 3, 'nc3', '{Nc3}, {Bg5} y {Rc1}', '{Nc3}, {Bg5} and {Rc1}', 'CB e3 h6 Bh4 g5 Bg3 Ne4', [
  ['Rc1', 'La torre defiende {c3}.', 'The rook defends {c3}.', 'c1c3'],
  ['Bxc3+', 'La misma idea.', 'The same idea.'],
  'bxc3',
  ['d6', 'Y el mismo centro.', 'And the same centre.', 'f7f5'],
])
S('c-bg5-bxf6', 2, 'nc3', '{Nc3}, {Bg5} y cambia tras {h6}', '{Nc3}, {Bg5} and a trade after {h6}', 'CB e3 h6', [
  ['Bxf6', 'Cambia su alfil.', 'They trade the bishop.'],
  ['Bxc3+', 'Primero esto, con jaque.', 'This first, with check.'],
  'bxc3',
  ['Qxf6', 'Y ahora retomas. Le quedan los peones doblados.', 'And now you take back. They are left with doubled pawns.', 'f6f3'],
])
S('c-bg5-qc2', 2, 'nc3', '{Nc3}, {Bg5} y {Qc2}', '{Nc3}, {Bg5} and {Qc2}', 'CB', [
  ['Qc2', 'Apoya {e4}.', 'It supports {e4}.', 'c2e4'],
  ['h6', 'La pregunta de siempre.', 'The usual question.', 'h6g5'],
])
S('c-bg5-now', 2, 'nc3', '{Nc3}, {Bg5} y cambia enseguida', '{Nc3}, {Bg5} and an instant trade', 'CB', [
  ['Bxf6', 'Cambia sin que le preguntes.', 'They trade without being asked.'],
  ['Qxf6', 'Tu dama sale y mira a {f3} y {d4}.', 'Your queen comes out, eyeing {f3} and {d4}.', 'f6d4'],
])
S('c-bg5-a3', 2, 'nc3', '{Nc3}, {Bg5} y {a3}', '{Nc3}, {Bg5} and {a3}', 'CB', [
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3+', 'Cambias y le doblas los peones.', 'You trade and double the pawns.'],
  'bxc3',
  ['h6', 'Ahora preguntas tú.', 'Now you ask the question.', 'h6g5'],
])
S('c-e3', 1, 'nc3', '{Nc3} y {e3}', '{Nc3} and {e3}', 'CA', [
  ['e3', 'Tranquilo.', 'Quiet.', 'f1d3'],
  ['Bb7', 'Alfil a la gran diagonal: vigila {e4}.', 'Bishop on the long diagonal: it watches {e4}.', 'b7e4'],
  'Bd3',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['d5', 'Ocupas el centro. Luego, {c5}.', 'You take the centre. {c5} comes next.', 'd5c4'],
])
S('c-e3-bd2', 2, 'nc3', '{Nc3}, {e3} y {Bd2}', '{Nc3}, {e3} and {Bd2}', 'CA e3 Bb7', [
  ['Bd2', 'Quita la clavada.', 'They break the pin.', 'd2c3'],
  ['O-O', 'Enrocas sin prisa.', 'You castle, no rush.'],
])
S('c-e3-qc2', 3, 'nc3', '{Nc3}, {e3} y {Qc2}', '{Nc3}, {e3} and {Qc2}', 'CA e3 Bb7', [
  ['Qc2', 'Defiende {c3}.', 'It defends {c3}.', 'c2c3'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('c-e3-a3', 2, 'nc3', '{Nc3}, {e3} y {a3}', '{Nc3}, {e3} and {a3}', 'CA e3 Bb7', [
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3+', 'Le doblas los peones.', 'You double the pawns.'],
])
S('c-qc2', 2, 'nc3', '{Nc3} y {Qc2}', '{Nc3} and {Qc2}', 'CA', [
  ['Qc2', 'Así retomaría con la dama.', 'This way the queen would take back.', 'c2c3'],
  ['Bb7', 'Vigilas {e4}.', 'You watch {e4}.', 'b7e4'],
  'a3',
  ['Bxc3+', 'Cambias al guardián de {e4}.', 'You trade off the guard of {e4}.'],
  'Qxc3',
  ['O-O', 'Vas por delante en piezas.', 'You have more pieces out.'],
])
S('c-qb3', 2, 'nc3', '{Nc3} y {Qb3}', '{Nc3} and {Qb3}', 'CA', [
  ['Qb3', 'Ataca tu alfil.', 'They hit your bishop.', 'b3b4'],
  ['c5', 'Lo defiendes y golpeas {d4}.', 'You defend it and hit {d4}.', 'c5d4'],
])
S('c-bd2', 1, 'nc3', '{Nc3} y {Bd2}', '{Nc3} and {Bd2}', 'CA', [
  ['Bd2', 'Muy habitual: quita la clavada.', 'Very common: they break the pin.', 'd2c3'],
  ['Bb7', 'Sigues vigilando {e4}.', 'You keep watching {e4}.', 'b7e4'],
  'e3',
  ['O-O', 'Rey a salvo. {d5} o {c5} vienen después.', 'King safe. {d5} or {c5} comes next.', 'd7d5'],
])
S('c-bd2-a3', 2, 'nc3', '{Nc3}, {Bd2} y {a3}', '{Nc3}, {Bd2} and {a3}', 'CA Bd2 Bb7', [
  ['a3', 'Te pide que decidas.', 'They ask you to decide.', 'a3b4'],
  ['Bxc3', 'Cambias.', 'You trade.'],
  'Bxc3',
  ['Ne4', 'Y {e4} es tuya: atacas {c3}.', 'And {e4} is yours: you hit {c3}.', 'e4c3'],
])
S('c-a3', 1, 'nc3', '{Nc3} y {a3}', '{Nc3} and {a3}', 'CA', [
  ['a3', 'Pregunta enseguida.', 'They ask at once.', 'a3b4'],
  ['Bxc3+', 'Tomas: peones doblados.', 'You take: doubled pawns.'],
  'bxc3',
  ['Bb7', 'El alfil a su sitio.', 'The bishop goes where it belongs.', 'b7e4'],
  'e3',
  ['O-O', 'Rey a salvo. Luego {d6} y {c5}, contra {c4}.', 'King safe. {d6} and {c5} come next, against {c4}.', 'c7c5'],
])
S('c-a3-bg5', 3, 'nc3', '{Nc3}, {a3} y luego {Bg5}', '{Nc3}, {a3} and then {Bg5}', 'CA a3 Bxc3+ bxc3 Bb7', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['h6', 'Preguntas.', 'You ask.', 'h6g5'],
])
S('c-g3', 2, 'nc3', '{Nc3} y {g3}', '{Nc3} and {g3}', 'CA', [
  ['g3', 'Quiere la gran diagonal.', 'They want the long diagonal.', 'f1g2'],
  ['Bb7', 'Llegas antes.', 'You get there first.', 'b7f3'],
  'Bg2',
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('c-bf4', 3, 'nc3', '{Nc3} y {Bf4}', '{Nc3} and {Bf4}', 'CA', [
  ['Bf4', 'Mira a {c7} y olvida {c3}.', 'It eyes {c7} and forgets {c3}.', 'f4c7'],
  ['Bb7', 'Cada vez más ojos sobre {e4}.', 'More and more eyes on {e4}.', 'b7e4'],
  'e3',
  ['O-O', 'Enrocas y después {d5}.', 'You castle, then {d5}.', 'd7d5'],
])
S('c-d5', 3, 'nc3', '{Nc3} y avanza a {d5}', '{Nc3} and the {d5} push', 'CA', [
  ['d5', 'Tapa tu diagonal antes de tiempo.', 'They block your diagonal too soon.', 'd5e6'],
  ['exd5', 'Cambias, y su peón queda flojo.', 'You trade, and the pawn is left weak.'],
])
S('c-e4', 1, 'nc3', '{Nc3} y {e4} sin mirar: error', '{Nc3} and a blind {e4}: a mistake', 'CA', [
  ['e4', 'Su caballo de {c3} está clavado: no defiende nada.', 'The {c3} knight is pinned: it defends nothing.', 'e4e5'],
  ['Nxe4', 'Peón gratis, y atacas {c3} otra vez.', 'A free pawn, and you hit {c3} again.', 'e4c3'],
], bad)

S('c-e3-be2', 1, 'nc3', '{Nc3}, {e3} y {Be2}', '{Nc3}, {e3} and {Be2}', 'CA e3 Bb7', [
  ['Be2', 'Desarrolla sin mirar a tu rey.', 'They develop without eyeing your king.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['d5', 'Y tu parte del centro. Luego, {c5}.', 'And your share of the centre. {c5} comes next.', 'd5c4'],
])
S('c-e3-qb3', 3, 'nc3', '{Nc3}, {e3} y {Qb3}', '{Nc3}, {e3} and {Qb3}', 'CA e3 Bb7', [
  ['Qb3', 'Ataca tu alfil.', 'They hit your bishop.', 'b3b4'],
  ['c5', 'Lo defiendes y golpeas {d4}.', 'You defend it and hit {d4}.', 'c5d4'],
])
S('b-e3-be2', 3, 'bg5', '{Bg5} y {Be2}', '{Bg5} and {Be2}', 'Q Bg5 Bb7 e3 Be7', [
  ['Be2', 'Prepara el enroque.', 'They get ready to castle.'],
  ['h6', 'Pregunta igual.', 'Ask the question all the same.', 'h6g5'],
])
S('b-nc3-e4', 3, 'bg5', '{Bg5}, {Nc3} y {e4}: error', '{Bg5}, {Nc3} and {e4}: a mistake', 'Q Bg5 Bb7 Nc3 Be7', [
  ['e4', 'Lo defiende uno, lo atacan dos.', 'One piece defends it, two attack it.', 'e4e5'],
  ['Nxe4', 'Peón gratis. Si toma tu alfil de {e7}, tú tomas en {c3} atacando su dama.', 'A free pawn. If they take your {e7} bishop, you take on {c3} and hit the queen.', 'e4c3'],
], bad)
S('e3-nbd2', 2, 'e3', '{e3} y {Nbd2}', '{e3} and {Nbd2}', 'Q e3 Bb7', [
  ['Nbd2', 'Apoya {e4}.', 'It supports {e4}.', 'd2e4'],
  ['d5', 'La frenas.', 'You stop it.', 'd5e4'],
])
S('e3-nc3-be2', 2, 'e3', '{e3}, {Nc3} y {Be2}', '{e3}, {Nc3} and {Be2}', 'Q e3 Bb7 Nc3 d5', [
  ['Be2', 'Prepara el enroque.', 'They get ready to castle.'],
  ['Bd6', 'Tus pasos: alfil aquí y enroque.', 'Your steps: bishop here, then castling.', 'd6h2'],
])
S('a-bf4-pronto', 3, 'a3', '{a3} y {Bf4}', '{a3} and {Bf4}', 'Q a3 Bb7', [
  ['Bf4', 'Alfil fuera.', 'The bishop is out.', 'f4c7'],
  ['d5', 'Tu peón al centro.', 'Your pawn joins the centre.', 'd5c4'],
])
S('o-bf4-nc3-pronto', 2, 'otras4', '{Bf4} y {Nc3} antes de {e3}', '{Bf4} and {Nc3} before {e3}', 'Q Bf4 Bb7', [
  ['Nc3', 'Prepara {e4}.', 'They prepare {e4}.', 'c3e4'],
  ['Be7', 'Preparas el enroque.', 'You get ready to castle.'],
  'e3',
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('o-bf4-nc3-be2', 3, 'otras4', '{Bf4}, {Nc3} y {Be2} contra {b6}', '{Bf4}, {Nc3} and {Be2} against {b6}', 'Q Bf4 Bb7 e3 Be7 Nc3 O-O', [
  ['Be2', 'Prepara el enroque.', 'They get ready to castle.'],
  ['d5', 'Tu parte del centro.', 'Your share of the centre.', 'd5c4'],
])

// ── 4.Ag5 ──
S('b-e3', 1, 'bg5', 'Clava pronto: {Bg5}', 'An early pin: {Bg5}', 'Q', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Bb7', 'Tu alfil, a la gran diagonal.', 'Your bishop takes the long diagonal.', 'b7e4'],
  'e3',
  ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
  'Nc3',
  ['h6', 'Preguntas al alfil: o se va, o cambia.', 'You question the bishop: it leaves or it trades.', 'h6g5'],
])
S('b-e3-bd3', 2, 'bg5', '{Bg5} y {Bd3}', '{Bg5} and {Bd3}', 'Q Bg5 Bb7 e3 Be7', [
  ['Bd3', 'Mira a {h7}.', 'It eyes {h7}.', 'd3h7'],
  ['h6', 'La misma pregunta.', 'The same question.', 'h6g5'],
])
S('b-nc3', 1, 'bg5', '{Bg5} y {Nc3} contra {b6}', '{Bg5} and {Nc3} against {b6}', 'Q Bg5 Bb7', [
  ['Nc3', 'Prepara {e4}.', 'They prepare {e4}.', 'c3e4'],
  ['Be7', 'Fuera la clavada: {e4} vuelve a estar vigilada.', 'No more pin: {e4} is guarded again.', 'f6e4'],
  'e3',
  ['h6', 'Preguntas al alfil.', 'You question the bishop.', 'h6g5'],
  'Bh4',
  ['O-O', 'Rey a salvo. Luego, {d6} o {d5}.', 'King safe. {d6} or {d5} comes next.', 'd7d5'],
])
S('b-nc3-bxf6', 3, 'bg5', '{Bg5}, {Nc3} y cambia', '{Bg5}, {Nc3} and a trade', 'Q Bg5 Bb7 Nc3 Be7', [
  ['Bxf6', 'Cambia.', 'They trade.'],
  ['Bxf6', 'Tienes los dos alfiles, y los dos miran al centro.', 'You have both bishops, and both eye the centre.', 'f6d4'],
])
S('b-bxf6', 2, 'bg5', '{Bg5} y cambia en {f6}', '{Bg5} and a trade on {f6}', 'Q Bg5 Bb7', [
  ['Bxf6', 'Te da el alfil.', 'They give up the bishop.'],
  ['Qxf6', 'Dama fuera y dos alfiles.', 'Queen out, and you have both bishops.', 'f6d4'],
])
S('b-nbd2', 3, 'bg5', '{Bg5} y {Nbd2}', '{Bg5} and {Nbd2}', 'Q Bg5 Bb7', [
  ['Nbd2', 'Apoya {e4}.', 'It supports {e4}.', 'd2e4'],
  ['Be7', 'Quitas la clavada y enrocas después.', 'You break the pin and castle next.', 'e7f6'],
])

// ── 4.e3 ──
S('e3-principal', 1, 'e3', 'La tranquila: {e3} con {Nf3}', 'The quiet one: {e3} with {Nf3}', 'Q', [
  ['e3', 'Defiende {c4} y encierra su alfil de {c1}.', 'They defend {c4} and shut in the {c1} bishop.', 'f1c4'],
  ['Bb7', 'Alfil fuera.', 'The bishop is out.', 'b7e4'],
  ['Bd3', 'Quiere {e4}.', 'They want {e4}.', 'd3e4'],
  ['d5', 'Lo frenas con un peón.', 'You stop it with a pawn.', 'd5e4'],
  'O-O',
  ['Bd6', 'Tus dos alfiles miran a su rey.', 'Both bishops look towards the king.', 'd6h2'],
  'Nc3',
  ['O-O', 'Rey a salvo. Luego {Nbd7} y {Ne4}.', 'King safe. {Nbd7} and {Ne4} come next.', 'f6e4'],
])
S('e3-b3', 2, 'e3', '{e3} y {b3}', '{e3} and {b3}', 'ED O-O Bd6', [
  ['b3', 'Su otro alfil irá a {b2}.', 'The other bishop is heading for {b2}.', 'c1b2'],
  ['O-O', 'Enrocas. {Ne4} viene después.', 'You castle. {Ne4} comes next.', 'f6e4'],
])
S('e3-oo-cxd5', 3, 'e3', '{e3}, enroque y cambio en {d5}', '{e3}, castling and a trade on {d5}', 'ED O-O Bd6', [
  ['cxd5', 'Aclara el centro.', 'They clear the centre.'],
  ['exd5', 'Tu peón sigue mandando en {e4}.', 'Your pawn still rules {e4}.', 'd5e4'],
])
S('e3-cxd5', 2, 'e3', '{e3} y cambia pronto en {d5}', '{e3} and an early trade on {d5}', 'ED', [
  ['cxd5', 'Cambia pronto.', 'They trade early.'],
  ['exd5', 'Con el peón, para vigilar {e4}.', 'With the pawn, to watch {e4}.', 'd5e4'],
])
S('e3-bd3-nc3', 2, 'e3', '{e3}, {Bd3} y {Nc3}', '{e3}, {Bd3} and {Nc3}', 'ED', [
  ['Nc3', 'Más presión sobre {d5}.', 'More pressure on {d5}.', 'c3d5'],
  ['Bd6', 'Y enroque. No cambia nada.', 'And castling. Nothing changes.', 'd6h2'],
])
S('e3-nc3', 1, 'e3', '{e3} y {Nc3} contra {b6}', '{e3} and {Nc3} against {b6}', 'Q e3 Bb7', [
  ['Nc3', 'Prepara {e4}.', 'They prepare {e4}.', 'c3e4'],
  ['d5', 'Frenas {e4}.', 'You stop {e4}.', 'd5e4'],
  'cxd5',
  ['exd5', 'Retomas con el peón. Luego {Bd6} y enroque.', 'You take back with the pawn. {Bd6} and castling come next.', 'f8d6'],
])
S('e3-be2', 2, 'e3', '{e3} y {Be2}', '{e3} and {Be2}', 'Q e3 Bb7', [
  ['Be2', 'Tímido.', 'Timid.'],
  ['d5', 'Tu peón al centro.', 'Your pawn joins the centre.', 'd5c4'],
  'O-O',
  ['Bd6', 'Los mismos pasos.', 'The same steps.', 'd6h2'],
])
S('e3-a3', 3, 'e3', '{e3} y {a3}', '{e3} and {a3}', 'Q e3 Bb7', [
  ['a3', 'Te quita {b4}.', 'They take {b4} away.', 'a3b4'],
  ['d5', 'No lo necesitas: al centro.', 'You do not need it: take the centre.', 'd5c4'],
])

// ── 4.a3 ──
S('a-qc2', 1, 'a3', 'Te quita {Bb4}: {a3} con {Nf3}', 'It stops {Bb4}: {a3} with {Nf3}', 'Q', [
  ['a3', 'Quiere {Nc3} sin que lo claves.', 'They want {Nc3} without the pin.', 'a3b4'],
  ['Bb7', 'Vigilas {e4}.', 'You watch {e4}.', 'b7e4'],
  ['Nc3', 'Ahora amenaza {d5}, que encerraría tu alfil.', 'Now {d5} is a threat: it would shut your bishop in.', 'd4d5'],
  ['d5', 'Llegas tú primero.', 'You get there first.', 'd5c4'],
  ['cxd5', 'Cambia.', 'They trade.'],
  ['Nxd5', 'Con el caballo: así tu alfil conserva la diagonal.', 'With the knight: your bishop keeps its diagonal.', 'd5c3'],
  ['Qc2', 'Prepara {e4}.', 'They prepare {e4}.', 'c2e4'],
  ['Nxc3', 'Cambias antes de que te echen.', 'You trade before you are kicked.'],
  'bxc3',
  ['Be7', 'Preparas el enroque.', 'You get ready to castle.'],
  ['e4', 'Un centro grande.', 'A big centre.', 'e4e5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bd3',
  ['c5', 'Y lo golpeas. Ese centro será tu objetivo.', 'And you strike. That centre will be your target.', 'c5d4'],
])
S('a-e4', 2, 'a3', '{a3}, {Nc3} y {e4} enseguida', '{a3}, {Nc3} and {e4} at once', 'AD cxd5 Nxd5', [
  ['e4', 'Ataca tu caballo, pero {e4} queda solo.', 'They hit your knight, but {e4} is left alone.', 'e4d5'],
  ['Nxc3', 'Cambias.', 'You trade.'],
  'bxc3',
  ['Bxe4', 'Y te llevas el peón.', 'And you take the pawn.', 'e4f3'],
])
S('a-e3', 1, 'a3', '{a3}, cambio en {d5} y {e3}', '{a3}, a trade on {d5} and {e3}', 'AD cxd5 Nxd5', [
  ['e3', 'Tranquilo.', 'Quiet.', 'f1d3'],
  ['Nxc3', 'Cambias un par de caballos.', 'You trade a pair of knights.'],
  'bxc3',
  ['Be7', 'Enroque y {c5}: tu plan.', 'Castling and {c5}: your plan.', 'c7c5'],
])
S('a-bd2', 3, 'a3', '{a3}, cambio en {d5} y {Bd2}', '{a3}, a trade on {d5} and {Bd2}', 'AD cxd5 Nxd5', [
  ['Bd2', 'Retomará con el alfil.', 'The bishop will take back.', 'd2c3'],
  ['Nxc3', 'Cambias igual.', 'You trade all the same.'],
  'Bxc3',
  ['Be7', 'Y enroque.', 'And castling.'],
])
S('a-nxd5', 2, 'a3', '{a3} y cambia caballos en {d5}', '{a3} and a knight trade on {d5}', 'AD cxd5 Nxd5', [
  ['Nxd5', 'Cambia caballos.', 'They trade knights.'],
  ['Qxd5', 'Con la dama: nadie puede atacarla deprisa.', 'With the queen: nobody can hit her quickly.', 'd5d4'],
])
S('a-bg5', 1, 'a3', '{a3}, {Nc3} y {Bg5}', '{a3}, {Nc3} and {Bg5}', 'AD', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
])
S('a-d5-e3', 2, 'a3', '{a3}, {Nc3} y {e3}', '{a3}, {Nc3} and {e3}', 'AD', [
  ['e3', 'Tranquilo.', 'Quiet.', 'f1d3'],
  ['Be7', 'Enroque y luego {c5}.', 'Castling, then {c5}.', 'c7c5'],
])
S('a-bf4', 3, 'a3', '{a3}, {Nc3} y {Bf4}', '{a3}, {Nc3} and {Bf4}', 'AD', [
  ['Bf4', 'Alfil fuera de sus peones.', 'The bishop goes outside the pawns.', 'f4c7'],
  ['Bd6', 'Le ofreces un cambio.', 'You offer a trade.', 'd6f4'],
])
S('a-otras', 2, 'a3', '{a3} y {e3} sin caballo', '{a3} and {e3}, no knight yet', 'Q a3 Bb7', [
  ['e3', 'Sin prisa.', 'No rush.', 'f1d3'],
  ['d5', 'Tu peón al centro.', 'Your pawn joins the centre.', 'd5c4'],
])
S('a-g3', 3, 'a3', '{a3} y {g3}', '{a3} and {g3}', 'Q a3 Bb7', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Be7', 'Enroque y {d5}.', 'Castling and {d5}.', 'd7d5'],
])
S('a-b-bg5', 3, 'a3', '{a3} y {Bg5}', '{a3} and {Bg5}', 'Q a3 Bb7', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
])

// ── 4.Af4 y otras ──
S('o-bf4', 1, 'otras4', 'Un Londres con {c4}: {Bf4} contra {b6}', 'A London with {c4}: {Bf4} against {b6}', 'Q', [
  ['Bf4', 'El alfil, por fuera de sus peones.', 'The bishop goes outside the pawns.', 'f4c7'],
  ['Bb7', 'El tuyo, a la gran diagonal.', 'Yours takes the long diagonal.', 'b7e4'],
  'e3',
  ['Be7', 'Enroque a la vista.', 'Castling is next.'],
  ['h3', 'Casa para su alfil.', 'A home for the bishop.', 'f4h2'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Nc3',
  ['d5', 'Tu parte del centro. Luego, {c5}.', 'Your share of the centre. {c5} comes next.', 'd5c4'],
])
S('o-bf4-nc3', 2, 'otras4', '{Bf4} y {Nc3} contra {b6}', '{Bf4} and {Nc3} against {b6}', 'Q Bf4 Bb7 e3 Be7', [
  ['Nc3', 'Prepara {e4}.', 'They prepare {e4}.', 'c3e4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bd3',
  ['Nh5', 'Vas a por su alfil de {f4}.', 'You go after the {f4} bishop.', 'h5f4'],
])
S('o-bf4-bd3', 3, 'otras4', '{Bf4} y {Bd3} contra {b6}', '{Bf4} and {Bd3} against {b6}', 'Q Bf4 Bb7 e3 Be7', [
  ['Bd3', 'Mira a {h7}.', 'It eyes {h7}.', 'd3h7'],
  ['O-O', 'Enrocas: {h6} o {Nh5} vienen después.', 'You castle: {h6} or {Nh5} comes next.', 'f6h5'],
])
S('o-b3', 3, 'otras4', 'Otro alfil a la larga: {b3}', 'Another long-diagonal bishop: {b3}', 'Q', [
  ['b3', 'Alfil a {b2}.', 'Bishop to {b2}.', 'c1b2'],
  ['Bb7', 'Tu plan no cambia.', 'Your plan does not change.', 'b7e4'],
])
S('o-nbd2', 3, 'otras4', '{Nbd2} contra {b6}', '{Nbd2} against {b6}', 'Q', [
  ['Nbd2', 'Prepara {e4}.', 'They prepare {e4}.', 'd2e4'],
  ['Bb7', 'La vigilas.', 'You guard it.', 'b7e4'],
])
S('o-d5', 3, 'otras4', 'Avanza a {d5} contra {b6}', 'The {d5} push against {b6}', 'Q', [
  ['d5', 'Quiere cerrar tu diagonal.', 'They want to close your diagonal.', 'd5e6'],
  ['Bb7', 'Atacas ese peón.', 'You hit that pawn.', 'b7d5'],
])
S('o-e4', 2, 'otras4', 'Regala {e4} tras {Nf3}: error', 'Gives {e4} away after {Nf3}: a mistake', 'Q', [
  ['e4', 'Nadie defiende {e4}.', 'Nobody guards {e4}.', 'e4e5'],
  ['Nxe4', 'Peón gratis. {Bb7} lo apoyará.', 'A free pawn. {Bb7} will back it up.', 'c8b7'],
], bad)

// ── 3.Cc3: la Nimzoindia, en corto ──
S('n-e3', 1, 'nimzo', 'Con {Nc3}, la Nimzoindia: {e3}', 'With {Nc3}, the Nimzo-Indian: {e3}', 'E', [
  ['Nc3', 'Más de la mitad saca este caballo: amenaza {e4}.', 'More than half bring this knight out: {e4} is a threat.', 'c3e4'],
  ['Bb4', `Lo clavas: es la Nimzoindia, la pareja de esta apertura. ${NIMZO[0]}`, `You pin it: the Nimzo-Indian, this opening’s partner. ${NIMZO[1]}`, 'b4c3'],
  ['e3', 'Tranquilo.', 'Quiet.', 'f1d3'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bd3',
  ['d5', 'Un golpe…', 'One strike…', 'd5c4'],
  'Nf3',
  ['c5', '…y otro.', '…and another.', 'c5d4'],
])
S('n-bg5', 1, 'nimzo', 'Nimzoindia con {Bg5}', 'Nimzo-Indian with {Bg5}', 'N', [
  ['Bg5', 'Clava él también.', 'They pin too.', 'g5f6'],
  ['h6', 'Preguntas al alfil.', 'You question the bishop.', 'h6g5'],
  'Bh4',
  ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
])
S('n-nf3', 1, 'nimzo', 'Nimzoindia con {Nf3}', 'Nimzo-Indian with {Nf3}', 'N', [
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3e5'],
  ['c5', 'Golpeas {d4} con {c3} clavado. {b6} también vale: es tu India de Dama.', 'You hit {d4} with {c3} pinned. {b6} is fine too: that is your Queen’s Indian.', 'c5d4'],
])
S('n-bd2', 1, 'nimzo', 'Nimzoindia con {Bd2}', 'Nimzo-Indian with {Bd2}', 'N', [
  ['Bd2', 'Quita la clavada.', 'They break the pin.', 'd2c3'],
  ['O-O', 'Enrocas sin prisa por cambiar.', 'You castle, in no hurry to trade.'],
])
S('n-qc2', 1, 'nimzo', 'Nimzoindia con {Qc2}', 'Nimzo-Indian with {Qc2}', 'N', [
  ['Qc2', 'Evita los peones doblados.', 'They avoid doubled pawns.', 'c2c3'],
  ['O-O', 'Enrocas y esperas {a3}.', 'You castle and wait for {a3}.'],
  'a3',
  ['Bxc3+', 'Cambias.', 'You trade.'],
  'Qxc3',
  ['b6', 'Tu alfil a {b7}: aquí las dos aperturas se juntan.', 'Bishop to {b7}: this is where your two openings meet.', 'c8b7'],
])
S('n-a3', 1, 'nimzo', 'Nimzoindia con {a3}', 'Nimzo-Indian with {a3}', 'N', [
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3+', 'Cambias: peones doblados.', 'You trade: doubled pawns.'],
  'bxc3',
  ['c5', 'Fijas {c4}, tu objetivo.', 'You fix {c4}, your target.', 'c5d4'],
])
S('n-f3', 2, 'nimzo', 'Nimzoindia con {f3}', 'Nimzo-Indian with {f3}', 'N', [
  ['f3', 'Prepara {e4}.', 'They prepare {e4}.', 'f3e4'],
  ['d5', 'Se lo impides.', 'You stop it.', 'd5e4'],
])
S('n-qb3', 2, 'nimzo', 'Nimzoindia con {Qb3}', 'Nimzo-Indian with {Qb3}', 'N', [
  ['Qb3', 'Ataca tu alfil.', 'They hit your bishop.', 'b3b4'],
  ['c5', 'Lo defiendes y golpeas {d4}.', 'You defend it and hit {d4}.', 'c5d4'],
])
S('n-bf4', 2, 'nimzo', 'Nimzoindia con {Bf4}', 'Nimzo-Indian with {Bf4}', 'N', [
  ['Bf4', 'Mira a {c7}.', 'It eyes {c7}.', 'f4c7'],
  ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
])
S('n-g3', 3, 'nimzo', 'Nimzoindia con {g3}', 'Nimzo-Indian with {g3}', 'N', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['O-O', 'Rey a salvo. {d5} viene después.', 'King safe. {d5} comes next.', 'd7d5'],
])
S('n-e4', 1, 'nimzo', 'Nimzoindia con {e4}: error', 'Nimzo-Indian with {e4}: a mistake', 'N', [
  ['e4', 'Olvida que su caballo está clavado.', 'They forget that the knight is pinned.', 'e4e5'],
  ['Nxe4', 'Peón gratis.', 'A free pawn.', 'e4c3'],
], bad)

// ── 2.Cf3 y {g3} ──
S('z-c4', 1, 'nf3', 'Primero {Nf3} y luego {g3}', '{Nf3} first, then {g3}', 'D Nf3 e6', [
  ['g3', 'Alfil a {g2}, sin {c4} todavía.', 'Bishop to {g2}, no {c4} yet.', 'f1g2'],
  ['b6', 'Tu alfil, a la misma diagonal.', 'Your bishop takes the same diagonal.', 'c8b7'],
  'Bg2',
  ['Bb7', 'Cara a cara.', 'Face to face.', 'b7f3'],
  'O-O',
  ['Be7', 'Preparas el enroque.', 'You get ready to castle.'],
  'c4',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nc3', 'Prepara {e4}.', 'They prepare {e4}.', 'c3e4'],
  ['Ne4', 'La ocupas tú. Ofreces cambiar caballos.', 'You take the square, offering a knight trade.', 'e4c3'],
], { also: { 'D Nf3 e6 g3': ['d5', 'c5'] } })
S('z-nc3', 2, 'nf3', '{g3} sin {c4}: caballo a {c3}', '{g3} without {c4}: knight to {c3}', 'Z Bg2 Bb7 O-O Be7', [
  ['Nc3', 'Quiere {e4}.', 'They want {e4}.', 'c3e4'],
  ['O-O', 'Enrocas. {d5} frenará {e4}.', 'You castle. {d5} will stop {e4}.', 'd7d5'],
])
S('z-bg5', 3, 'nf3', '{g3} sin {c4}: alfil a {g5}', '{g3} without {c4}: bishop to {g5}', 'Z Bg2 Bb7 O-O Be7', [
  ['Bg5', 'Mira a tu caballo.', 'It eyes your knight.', 'g5f6'],
  ['O-O', 'Ya no hay clavada: enrocas.', 'There is no pin any more: you castle.'],
])
S('z-c4-trans', 1, 'nf3', '{Nf3} y {c4}: la misma apertura', '{Nf3} and {c4}: the same opening', 'D Nf3 e6', [
  ['c4', 'Otro orden, la misma posición.', 'Another order, the same position.', 'c4d5'],
  ['b6', 'Tu India de Dama.', 'Your Queen’s Indian.', 'c8b7'],
], { also: { 'D Nf3 e6 c4': ['Bb4+', 'd5'] } })

thirdMoves(api)
notC4(api)

// ── Planes ──
P('plan-centro', 1, 'La principal: tu centro y {c5}', 'The main line: your centre and {c5}', 'GB Bg2 c6 Bc3 d5', [
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nbd7', 'La última pieza menor sale de casa.', 'The last minor piece leaves home.'],
  ['Rc8', 'Detrás de tus peones de la columna c.', 'Behind your c-pawn.'],
  ['c5', 'Abres el centro cuando todo está listo.', 'You open the centre once everything is ready.'],
], 'Primero un muro ({c6} y {d5}) y todas las piezas fuera. {c5} llega al final.', 'First a wall ({c6} and {d5}) with every piece out. {c5} comes last.')
P('plan-e4', 1, 'Contra {e3}: tu caballo en {e4}', 'Against {e3}: your knight on {e4}', 'ED O-O Bd6 Nc3 O-O', [
  ['Nbd7', 'El otro caballo apoya.', 'The other knight lends support.'],
  ['Ne4', 'Salta al mejor puesto del tablero.', 'It jumps to the best post on the board.'],
  ['f5', 'Lo clavas ahí con un peón.', 'A pawn nails it there.'],
  ['Qf6', 'La dama, hacia su rey.', 'The queen turns towards the king.'],
], 'Desde {b7}, tu alfil apoya {e4} por detrás. Casi todo gira en torno a esa casilla.', 'From {b7}, your bishop supports {e4} from behind. Nearly everything is about that square.')
P('plan-rey', 2, 'Contra {Bg5}: peones al ataque', 'Against {Bg5}: pawns on the attack', 'CB e3 h6 Bh4 g5 Bg3 Ne4 Qc2 Bxc3+ bxc3 d6', [
  ['Nd7', 'Otra pieza fuera.', 'Another piece out.'],
  ['f5', 'Sostienes {e4}.', 'You hold {e4}.'],
  ['Qf6', 'La dama lo apoya todo.', 'The queen backs everything.'],
  ['O-O-O', 'Enroque largo: tus peones de ese lado quedan libres para avanzar.', 'You castle long: the kingside pawns are free to run.'],
], 'Has movido {g5} y {h6}: tu rey vive mejor al otro lado.', 'You have pushed {g5} and {h6}: your king is better off on the other side.')
P('plan-c5', 2, 'Contra {a3}: golpea su centro', 'Against {a3}: hit the centre', 'AD cxd5 Nxd5 Qc2 Nxc3 bxc3 Be7 e4 O-O Bd3 c5', [
  ['cxd4', 'Abres la columna c.', 'You open the c-file.'],
  ['Nc6', 'Atacante de {d4}.', 'An attacker of {d4}.'],
  ['Rc8', 'La torre, a la columna abierta.', 'The rook takes the open file.'],
  ['Na5', 'Hacia {c4}, una casilla sin dueño.', 'Heading for {c4}, a square nobody owns.'],
], 'Un centro grande también hay que defenderlo. No dejes que descanse.', 'A big centre has to be defended too. Give it no rest.')

// ── Lo que no debes hacer ──
V('qa4-c4', 1, 'Comer {c4} cuando está defendido', 'Taking {c4} when it is defended', 'GA Qa4', 'Bxc4', 'Qxc4', 'Pierdes el alfil por un peón: la dama lo defendía.', 'You lose the bishop for a pawn: the queen was defending it.', 'c5', 'Golpea {d4}, que se ha quedado sin dama.', 'It hits {d4}, now without its queen.')
V('a3-be7', 1, 'Retirar el alfil cuando pregunta {a3}', 'Retreating when {a3} asks', 'CA a3', 'Be7', 'e4', 'Ha ganado {e4}, la casilla por la que peleabas.', 'They have won {e4}, the square you were fighting for.', 'Bxc3+', 'Cambia al guardián de {e4} y le dobla los peones.', 'It trades off the guard of {e4} and doubles the pawns.')
V('a3-d5', 1, 'Dejar que juegue {d5}', 'Letting them play {d5}', 'Q a3 Bb7 Nc3', 'Be7', 'd5', 'Tu alfil de {b7} choca con ese peón y se queda mirando la pared.', 'Your {b7} bishop runs into that pawn and stares at a wall.', 'd5', 'Ocupas tú la casilla.', 'You take the square yourself.')
V('qb3-alfil', 2, 'Dejar el alfil de {b4} sin defensa', 'Leaving the {b4} bishop undefended', 'CA Qb3', 'O-O', 'Qxb4', 'Te comen el alfil.', 'They take the bishop.', 'c5', 'Defiende el alfil y golpea {d4}.', 'It defends the bishop and hits {d4}.')
// ── Partidas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
const trap = { ask: true, bad: true }
J('9knh66m7', source('9knh66m7'),
  'd4 Nf6 c4 e6 Nc3 Bb4 Nf3 b6 e3 Bb7 Bd3 O-O Qc2 c5 Bd2 cxd4 Nxd4 Nc6 Nxc6 Bxc6 e4 Qb8 h3 Bc5 O-O Qe5 Rae1 Rac8 Kh1 Qh5 Be3 Bxe3 Rxe3 Ng4 Qd1 Nf6 e5 Qg5 Ne4 Nxe4 Bxe4 Rfd8 f4 Qe7 f5 exf5 Bxf5 Qg5 Qe2 Bxg2+ Qxg2 Qxe3 Bxh7+ Kxh7',
  'Levon Aronian', 'Magnus Carlsen', ['Moscú (Rusia), relámpago', 'Moscow (Russia), blitz'], 2010, '0-1', ['Con {Nc3}. El alfil de la gran diagonal decide la partida.', 'With {Nc3}. The long-diagonal bishop decides the game.'], [
    [8, 'Por otro orden, la posición de la guía: {b6} con {c3} clavado.', 'By another order, the position from the guide: {b6} with {c3} pinned.', 'b4c3'],
    [10, 'Los dos alfiles vigilan {e4}.', 'Both bishops watch {e4}.', 'b7e4'],
    [14, 'Golpea el centro desde el flanco.', 'He hits the centre from the side.', 'c5d4'],
    [20, 'Cambia caballos, y su alfil sigue en la diagonal.', 'Knights come off, and his bishop stays on the diagonal.', 'c6e4'],
    [26, 'La dama se planta en medio, camino del rey.', 'The queen lands in the middle, on the way to the king.', 'e5h2'],
    [36, 'Su alfil de {c6} espera detrás de todo.', 'His {c6} bishop waits behind it all.', 'c6e4'],
    [49, 'Defiende la torre, pero se ha dejado algo. ¿Lo ves?', 'They defend the rook, but something slipped. Do you see it?', trap],
    [50, 'Jaque: si toma el rey, cae el alfil de {f5}. Si toma la dama, cae la torre.', 'Check: if the king takes, the {f5} bishop falls. If the queen takes, the rook falls.', 'g2h1'],
    [52, 'Cayó la torre.', 'The rook fell.', 'e3h3'],
    [54, 'Torre de más. Aronian se rindió.', 'A rook up. Aronian resigned.'],
  ])
J('40qUCzab', source('40qUCzab'),
  'd4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7 Bg2 O-O O-O d5 Nc3 c6 Bf4 Nbd7 cxd5 exd5 Ne1 Re8 Nd3 Nf8 Bg5 Ne6 Bxf6 Bxf6 e3 Nc5 dxc5 Bxc3 Rc1 Qf6 Qc2 d4 cxb6 axb6 Rfd1 Rad8 exd4 Bxd4 Nf4 g5 Nh5 Qh6 Bf3 c5 g4 f5 Ng3 fxg4 Nf5 Qf6 Be4 h5 b4 Kf8 a3 h4 Re1 Rxe4 Qxe4 Bd3 Qe6 Qxe6 Rxe6 Bxf5 Rxb6 g3 hxg3 hxg3 bxc5 Bh3',
  'Gukesh Dommaraju', 'Ding Liren', ['Wijk aan Zee (Países Bajos)', 'Wijk aan Zee (Netherlands)'], 2023, '0-1', ['La principal con {g3}. Sus dos alfiles acaban mandando en todo el tablero.', 'The main line with {g3}. His two bishops end up ruling the whole board.'], [
    [8, 'Ataca {c4}, como en la guía.', 'He hits {c4}, as in the guide.', 'a6c4'],
    [12, 'El truco: jaque y vuelta, y su alfil se queda en {d2}.', 'The trick: check and back, and their bishop stays on {d2}.'],
    [18, 'El muro: {c6} y {d5}.', 'The wall: {c6} and {d5}.', 'd5c4'],
    [36, 'Defiende su alfil y mira al rey.', 'He defends his bishop and looks at the king.', 'f6f2'],
    [44, 'Alfil en el centro: apunta a {f2}.', 'A bishop in the centre: it aims at {f2}.', 'd4f2'],
    [53, 'El caballo se va y deja {g4}. ¿Qué haces?', 'The knight leaves {g4} behind. What do you do?', { ask: true }],
    [54, 'Peón de más, y su rey pierde el escudo.', 'A pawn up, and the king loses its shield.', 'g4f3'],
    [63, 'Pone la torre detrás del alfil. ¿Ves el golpe?', 'The rook goes behind the bishop. Do you see the blow?', trap],
    [64, 'Torre por alfil… de momento.', 'A rook for a bishop… for now.'],
    [66, 'Y el otro alfil ataca la dama, con la torre detrás de ella.', 'And the other bishop hits the queen.', 'd3e4'],
    [70, 'Dos alfiles por una torre.', 'Two bishops for a rook.', 'f5c2'],
    [76, 'Los peones y los alfiles encierran al rey. Gukesh se rindió.', 'The pawns and bishops box the king in. Gukesh resigned.', 'd4f2'],
  ])
J('UE8Dpf7X', source('UE8Dpf7X'),
  'd4 Nf6 c4 e6 Nf3 b6 e3 Bb7 Bd3 d5 b3 c5 O-O cxd4 exd4 Be7 Nbd2 O-O Bb2 Nc6 Qe2 Re8 Rad1 Bf8 Rfe1 g6 Bb1 Bg7 Ne5 Rc8 Ndf3 Nd7 Ng4 h5 Ne3 Ne7 h3 Nf6 Ne5 Nf5 Nf1 Nd6 Ne3 Nf5 Nf1 Ne4 Bxe4 dxe4 Ne3 Qc7 Nxf5 exf5 Bc1 Qe7 Qe3 Qd8 Qg3 h4 Qf4 Re6 c5 b5 a4 bxa4 Nc4 axb3 Nd6 Bd5 Nxc8 Qxc8 Qxh4 a5 Bb2 a4 Ra1 Ra6 Qf4 Bf6 Ra3 Kg7 Rea1 Qc6 Qb8 e3 f3 Qe6 Qb5 e2 Re1 Qe3+ Kh2 Re6 Qxa4 Bh4 Qb4 Qf2 Raa1 Bg3+ Kh1 Bxf3 d5+ Kh7 Rg1 Re4 Qb7 Bxg2+ Rxg2 e1=Q+ Rg1 Qf3#',
  'Vladimir Kramnik', 'Garry Kasparov', ['Moscú (Rusia), relámpago', 'Moscow (Russia), blitz'], 2001, '0-1', ['Contra {e3}. El caballo llega a {e4} y un peón corona con mate.', 'Against {e3}. The knight reaches {e4}, and a pawn queens on the way to mate.'], [
    [8, 'Alfil a la gran diagonal.', 'Bishop to the long diagonal.', 'b7e4'],
    [10, 'Frena {e4} con un peón.', 'He stops {e4} with a pawn.', 'd5e4'],
    [46, 'El salto a {e4}, la idea de la guía.', 'The jump to {e4}, the idea from the guide.', 'e4f2'],
    [48, 'Lo cambian, y nace un peón que dará guerra.', 'They trade it, and a dangerous pawn is born.', 'e4e3'],
    [68, 'Alfil al centro: vale tanto como una torre.', 'A bishop in the centre, worth as much as a rook.', 'd5b3'],
    [72, 'Con torre por alfil de menos, los peones corren.', 'A rook for a bishop down, his pawns start running.', 'a5a4'],
    [84, 'El peón de {e4} se mueve por fin.', 'The {e4} pawn moves at last.', 'e3e2'],
    [87, 'La dama se distrae. ¿Qué haces?', 'The queen gets distracted. What do you do?', trap],
    [88, 'Un paso más.', 'One more step.', 'e2e1'],
    [97, 'Olvida a su rey. ¿Cómo sigue el ataque?', 'They forget the king. How does the attack go on?', trap],
    [98, 'Alfil y dama, encima del rey.', 'Bishop and queen, right on top of the king.', 'g3h2'],
    [106, 'Rompe la última defensa.', 'He breaks the last defence.', 'g2h1'],
    [110, 'Nueva dama y mate.', 'A new queen, and mate.', 'f3h1'],
  ])

save({
  id: 'indiadama', name: ['India de Dama', 'Queen’s Indian Defense'], eco: 'E12', color: 'black', start: 'Q',
  lead: ['Contra {Nf3}: {b6} y tu alfil sale por el flanco, a mirar {c4} o {e4}. Hace pareja con la Nimzoindia.', 'Against {Nf3}: {b6}, and your bishop comes out on the flank to eye {c4} or {e4}. It pairs up with the Nimzo-Indian.'],
  honest: ['Muy sólida, aunque cedes algo de espacio. La verás poco: muchos juegan antes {Nc3}, así que aprende también la Nimzoindia. Sus cifras salen de pocas partidas.', 'Very solid, though you give up some space. You will rarely get it: many play {Nc3} first, so learn the Nimzo-Indian too. Its numbers come from few games.'],
}, [
  ['g3', 'La principal: {g3}', 'The main line: {g3}'],
  ['nc3', 'La más habitual: {Nc3}', 'The most common: {Nc3}'],
  ['bg5', 'Clava pronto: {Bg5}', 'An early pin: {Bg5}'],
  ['e3', 'La tranquila: {e3}', 'The quiet one: {e3}'],
  ['a3', 'Evita la clavada: {a3}', 'Stopping the pin: {a3}'],
  ['otras4', 'Otras cuartas jugadas', 'Other fourth moves'],
  ['nimzo', 'Si juega {Nc3}: la Nimzoindia', 'If they play {Nc3}: the Nimzo-Indian'],
  ['nf3', 'Primero {Nf3}, sin {c4}', '{Nf3} first, no {c4}'],
  ...GROUPS,
])
