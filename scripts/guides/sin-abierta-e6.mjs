// Lo que pasa con 1.e4 c5 2.Cf3 e6 (Kan y Taimanov) si el rival no entra en la Siciliana abierta: igual en las dos guías.
// Las segundas jugadas raras (2.Ac4, 2.c3, 2.f4…) solo se nombran: siguen en la guía `antisiciliana`.
export const SEE = ['Sigue en «Contra las antisicilianas».', 'It goes on in “Against the Anti-Sicilians”.']
const bad = { mistake: 0 }

/** Segundas jugadas raras: las mismas en las cuatro Sicilianas. */
export function secondMoves({ S }) {
  const c5 = 'e4 c5'
  S('x-bc4', 1, 'noabre', 'El alfil enseguida: {Bc4}', 'The bishop at once: {Bc4}', c5, [
    ['Bc4', 'Lo más habitual cuando no juega {Nf3}.', 'The most common choice when they skip {Nf3}.', 'c4f7'],
    ['e6', `Le cierras la diagonal, y luego {d5}. ${SEE[0]}`, `You close its diagonal, and {d5} comes next. ${SEE[1]}`, 'd7d5'],
  ])
  S('x-c3', 1, 'noabre', 'La Alapin: {c3}', 'The Alapin: {c3}', c5, [
    ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
    ['Nf6', `Atacas {e4}. ${SEE[0]}`, `You hit {e4}. ${SEE[1]}`, 'f6e4'],
  ], { also: { 'e4 c5 c3': ['d5'] } })
  S('x-f4', 1, 'noabre', 'El Grand Prix: {f4}', 'The Grand Prix: {f4}', c5, [
    ['f4', 'Quiere atacar a tu rey.', 'They want to attack your king.', 'f4f5'],
    ['d5', `Golpeas en el centro. ${SEE[0]}`, `You strike in the centre. ${SEE[1]}`, 'd5e4'],
  ])
  S('x-morra', 1, 'noabre', 'El Smith-Morra: {d4} y {c3}', 'The Smith-Morra: {d4} and {c3}', c5, [
    ['d4', 'Abre el centro ya.', 'They open the centre at once.', 'd4c5'],
    ['cxd4', 'Tomas.', 'You take.'],
    ['c3', 'Te ofrece un peón.', 'They offer you a pawn.', 'c3d4'],
    ['Nf6', 'La misma jugada que contra la Alapin. Sigue en «Contra el Smith-Morra».', 'The same move as against the Alapin. It goes on in “Against the Smith-Morra”.', 'f6e4'],
  ], { also: { 'e4 c5 d4 cxd4 c3': ['dxc3'] } })
  S('x-qxd4', 1, 'noabre', 'Abre con {d4} y toma con la dama', 'Opens with {d4} and takes with the queen', c5 + ' d4 cxd4', [
    ['Qxd4', 'La dama sale muy pronto.', 'The queen comes out very early.', 'd4g7'],
    ['Nc6', `Ganas un turno. ${SEE[0]}`, `You gain a move. ${SEE[1]}`, 'c6d4'],
  ])
}

/** Grupos `cerrada` (con Cc3) y `noabre`. */
export function notOpenE6(api) {
  secondMoves(api)
  const { S } = api
  const c5 = 'e4 c5'
  const e6 = 'e4 c5 Nf3 e6'
  const nc3 = 'e4 c5 Nc3 e6'
  // Terceras jugadas tras 2.Cf3 e6
  S('y-bc4-bb5', 1, 'noabre', '{Nf3} y luego {Bc4}', '{Nf3} and then {Bc4}', e6, [
    ['Bc4', 'Muy frecuente, y choca con tu peón de {e6}.', 'Very common, and it runs into your {e6} pawn.', 'c4e6'],
    ['d5', 'Atacas alfil y peón a la vez.', 'You hit bishop and pawn at once.', 'd5c4'],
    'exd5',
    ['exd5', 'Sigues atacando el alfil.', 'You keep hitting the bishop.', 'd5c4'],
    'Bb5+',
    ['Nc6', `Tapas sacando pieza. ${SEE[0]}`, `You block with a new piece. ${SEE[1]}`, 'c6d4'],
  ])
  S('y-c3', 1, 'noabre', '{Nf3} y luego {c3}', '{Nf3} and then {c3}', e6, [
    ['c3', 'La Alapin con un turno de retraso.', 'The Alapin a move later.', 'c3d4'],
    ['Nf6', 'Lo mismo de siempre: atacas {e4}.', 'The same as always: you hit {e4}.', 'f6e4'],
    ['e5', 'Avanza.', 'They push.', 'e5f6'],
    ['Nd5', 'Buena casilla, y {e6} la sostiene.', 'A good square, and {e6} supports it.', 'e6d5'],
    'd4',
    ['cxd4', 'Cambias.', 'You trade.', 'd4c3'],
    'cxd4',
    ['d6', 'Atacas la punta de su centro.', 'You hit the tip of their centre.', 'd6e5'],
    'Bc4',
    ['Nc6', 'Presionas {d4} y {e5}. No hay prisa por mover el caballo.', 'You press {d4} and {e5}. No hurry to move the knight.', 'c6e5'],
    'O-O',
    ['Be7', 'Y enroque. Su peón de {d4} será tu objetivo.', 'Then castle. Their {d4} pawn will be your target.'],
  ])
  S('y-c3-nc3', 3, 'noabre', '{Nf3}, {c3} y cambia en {d5}', '{Nf3}, {c3} and offers a trade on {d5}', e6 + ' c3 Nf6 e5 Nd5 d4 cxd4 cxd4 d6', [
    ['Nc3', 'Ataca tu caballo.', 'They hit your knight.', 'c3d5'],
    ['Nxc3', 'Cambias.', 'You trade.', 'c3d1'],
    'bxc3',
    ['Qc7', 'Presionas {c3} y {e5} a la vez.', 'You press {c3} and {e5} at once.', 'c7c3'],
  ])
  S('y-c3-bc4', 3, 'noabre', '{Nf3}, {c3}, {e5} y {Bc4}', '{Nf3}, {c3}, {e5} and {Bc4}', e6 + ' c3 Nf6 e5 Nd5', [
    ['Bc4', 'Ataca tu caballo, que está defendido.', 'They hit your knight, which is defended.', 'c4d5'],
    ['d6', 'A por {e5}.', 'You go for {e5}.', 'd6e5'],
  ])
  S('y-c3-c4', 3, 'noabre', '{Nf3}, {c3}, {e5} y {c4}', '{Nf3}, {c3}, {e5} and {c4}', e6 + ' c3 Nf6 e5 Nd5', [
    ['c4', 'Echa a tu caballo y suelta {d4}.', 'They kick your knight and let go of {d4}.', 'c4d5'],
    ['Ne7', 'Irá a {f5} o a {g6}, contra {d4} o {e5}.', 'It heads for {f5} or {g6}, against {d4} or {e5}.', 'e7f5'],
  ])
  S('y-c3-d4', 2, 'noabre', '{Nf3}, {c3} y {d4}: regala {e4}', '{Nf3}, {c3} and {d4}: gives {e4} away', e6 + ' c3 Nf6', [
    ['d4', 'Nadie defiende {e4}.', 'Nobody defends {e4}.', 'd4c5'],
    ['Nxe4', 'Peón de más.', 'A pawn up.', 'e4f2'],
  ])
  S('y-c3-d3', 2, 'noabre', '{Nf3}, {c3} y {d3}', '{Nf3}, {c3} and {d3}', e6 + ' c3 Nf6', [
    ['d3', 'Defiende {e4} sin ambición.', 'They defend {e4} modestly.', 'd3e4'],
    ['Nc6', 'Desarrollas. Luego, {d5}.', 'You develop. {d5} comes next.', 'd7d5'],
  ])
  S('y-c3-bd3', 3, 'noabre', '{Nf3}, {c3} y {Bd3}', '{Nf3}, {c3} and {Bd3}', e6 + ' c3 Nf6', [
    ['Bd3', 'Defiende, pero tapa a su peón d.', 'It defends but blocks its d-pawn.', 'd3e4'],
    ['Nc6', 'Desarrollas. Luego, {d5}.', 'You develop. {d5} comes next.', 'd7d5'],
  ])
  S('y-c3-qc2', 3, 'noabre', '{Nf3}, {c3} y {Qc2}', '{Nf3}, {c3} and {Qc2}', e6 + ' c3 Nf6', [
    ['Qc2', 'Defiende con la dama.', 'The queen defends.', 'c2e4'],
    ['Nc6', 'Desarrollas. Luego, {d5}.', 'You develop. {d5} comes next.', 'd7d5'],
  ])
  S('y-c3-bc4e', 3, 'noabre', '{Nf3}, {c3} y {Bc4}: error', '{Nf3}, {c3} and {Bc4}: a mistake', e6 + ' c3 Nf6', [
    ['Bc4', 'Olvida {e4}.', 'They forget {e4}.', 'c4e6'],
    ['Nxe4', 'Tómalo.', 'Take it.', 'e4f2'],
  ], bad)
  S('y-d3', 1, 'noabre', '{Nf3} y luego {d3}', '{Nf3} and then {d3}', e6, [
    ['d3', 'Quiere {g3}, {Bg2} y atacar despacio.', 'They want {g3}, {Bg2} and a slow attack.', 'd3e4'],
    ['Nc6', 'Desarrollas.', 'You develop.', 'c6d4'],
    'g3',
    ['d5', 'El centro es tuyo.', 'The centre is yours.', 'd5e4'],
    'Nbd2',
    ['Nf6', 'Presionas {e4}.', 'You press {e4}.', 'f6e4'],
    'Bg2',
    ['Be7', 'Preparas el enroque.', 'You prepare to castle.'],
    'O-O',
    ['O-O', 'Ahora, a avanzar con {b5} en el flanco de dama.', 'Now go forward with {b5} on the queenside.', 'b7b5'],
  ])
  S('y-d3-be2', 2, 'noabre', '{Nf3}, {d3} y {Be2}', '{Nf3}, {d3} and {Be2}', e6 + ' d3 Nc6', [
    ['Be2', 'Tranquilo.', 'Quiet.'],
    ['d5', 'Ocupas el centro.', 'You take the centre.', 'd5e4'],
  ])
  S('y-d3-nc3', 3, 'noabre', '{Nf3}, {d3} y {Nc3}', '{Nf3}, {d3} and {Nc3}', e6 + ' d3 Nc6', [
    ['Nc3', 'Vigila {d5}.', 'It watches {d5}.', 'c3d5'],
    ['d5', 'Tu peón de {e6} lo sostiene.', 'Your {e6} pawn supports it.', 'd5e4'],
  ])
  S('y-c4', 2, 'noabre', '{Nf3} y luego {c4}', '{Nf3} and then {c4}', e6, [
    ['c4', 'Frena {d5}.', 'It holds {d5} back.', 'c4d5'],
    ['Nc6', 'Miras a {d4}, que ya no puede cuidar ningún peón suyo de lado.', 'You look at {d4}, which no side pawn can guard any more.', 'c6d4'],
    'd4',
    ['cxd4', 'Cambias.', 'You trade.'],
    'Nxd4',
    ['Nf6', 'Atacas {e4}. {Bb4} vendrá si juega {Nc3}.', 'You hit {e4}. {Bb4} comes if they play {Nc3}.', 'f6e4'],
  ])
  S('y-c4-nc3', 3, 'noabre', '{Nf3}, {c4} y {Nc3}', '{Nf3}, {c4} and {Nc3}', e6 + ' c4 Nc6', [
    ['Nc3', 'Desarrolla.', 'They develop.', 'c3d5'],
    ['Nf6', 'Presionas {e4}. Luego, {d5}.', 'You press {e4}. {d5} comes next.', 'f6e4'],
  ])
  S('y-c4-d3', 3, 'noabre', '{Nf3}, {c4} y {d3}', '{Nf3}, {c4} and {d3}', e6 + ' c4 Nc6', [
    ['d3', 'Todo cerrado.', 'Everything closed.', 'd3e4'],
    ['Nf6', 'Sacas pieza y preparas {d5}.', 'You develop and prepare {d5}.', 'd7d5'],
  ])
  S('y-e5', 2, 'noabre', '{Nf3} y avanza a {e5}', '{Nf3} and pushes to {e5}', e6, [
    ['e5', 'Quiere molestar a tu caballo.', 'They want to bother your knight.', 'e5f6'],
    ['Nc6', 'Lo atacas.', 'You hit it.', 'c6e5'],
    'd4',
    ['cxd4', 'Cambias.', 'You trade.'],
    ['Nxd4', 'Error: suelta {e5}.', 'A mistake: it lets go of {e5}.', 'd4c6'],
    ['Nxe5', 'Peón gratis.', 'A free pawn.', 'e5d3'],
  ], { mistake: 4 })
  S('y-e5-c3', 3, 'noabre', '{Nf3}, {e5} y {c3}', '{Nf3}, {e5} and {c3}', e6 + ' e5 Nc6', [
    ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
    ['d6', 'Atacas {e5} antes.', 'You hit {e5} first.', 'd6e5'],
  ])
  S('y-e5-bb5', 3, 'noabre', '{Nf3}, {e5} y {Bb5}', '{Nf3}, {e5} and {Bb5}', e6 + ' e5 Nc6', [
    ['Bb5', 'Ataca al caballo que mira a {e5}.', 'They hit the knight that eyes {e5}.', 'b5c6'],
    ['Nd4', 'Saltas al centro atacando el alfil.', 'You jump to the centre and hit the bishop.', 'd4b5'],
  ])
  S('y-bb5', 2, 'noabre', '{Nf3} y {Bb5}: alfil encerrado', '{Nf3} and {Bb5}: a trapped bishop', e6, [
    ['Bb5', 'Un alfil sin nada que atacar.', 'A bishop with nothing to hit.', 'b5d7'],
    ['a6', 'Le preguntas adónde va.', 'You ask where it is going.', 'a6b5'],
    ['Ba4', 'Error: se mete en un callejón.', 'A mistake: it walks into a dead end.', 'a4d7'],
    ['b5', 'Lo empujas.', 'You push it.', 'b5a4'],
    'Bb3',
    ['c4', '¡Encerrado! Ganas una pieza por un peón.', 'Trapped! You win a piece for a pawn.', 'c4b3'],
  ], { mistake: 2 })
  S('y-bb5-be2', 3, 'noabre', '{Nf3}, {Bb5} y vuelve a {e2}', '{Nf3}, {Bb5} and back to {e2}', e6 + ' Bb5 a6', [
    ['Be2', 'Vuelve: ha perdido un turno.', 'It goes back: a move lost.'],
    ['Nc6', 'Desarrollas con ventaja de tiempo.', 'You develop with time in hand.', 'c6d4'],
  ])
  S('y-bb5-bc4', 3, 'noabre', '{Nf3}, {Bb5} y se va a {c4}', '{Nf3}, {Bb5} and over to {c4}', e6 + ' Bb5 a6', [
    ['Bc4', 'Llega a {c4} con un turno menos.', 'It reaches {c4} a move behind.', 'c4e6'],
    ['d5', 'Y ahora lo echas.', 'And now you kick it.', 'd5c4'],
  ])
  S('y-be2', 2, 'noabre', '{Nf3} y luego {Be2}', '{Nf3} and then {Be2}', e6, [
    ['Be2', 'Muy tranquilo.', 'Very quiet.'],
    ['Nc6', 'Desarrollas.', 'You develop.', 'c6d4'],
    'O-O',
    ['d5', 'Te llevas el centro.', 'You take the centre.', 'd5e4'],
  ])
  S('y-b3', 3, 'noabre', '{Nf3} y luego {b3}', '{Nf3} and then {b3}', e6, [
    ['b3', 'Alfil a {b2}.', 'Bishop to {b2}.', 'c1b2'],
    ['Nc6', 'Desarrollas.', 'You develop.', 'c6d4'],
    'Bb2',
    ['Nf6', 'Atacas {e4}. Si avanza, {Nd5}.', 'You hit {e4}. If the pawn pushes, {Nd5}.', 'f6e4'],
  ])
  S('y-g3', 3, 'noabre', '{Nf3} y luego {g3}', '{Nf3} and then {g3}', e6, [
    ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
    ['Nc6', 'Desarrollas.', 'You develop.', 'c6d4'],
    'Bg2',
    ['d5', 'El centro, para ti.', 'The centre is yours.', 'd5e4'],
  ])
  S('y-b4', 3, 'noabre', '{Nf3} y {b4}: gambito', '{Nf3} and {b4}: a gambit', e6, [
    ['b4', 'Te da un peón de lado.', 'They give you a side pawn.', 'b4c5'],
    ['cxb4', 'Tomas.', 'You take.', 'b4a3'],
    'a3',
    ['d5', 'Golpeas en el centro, como siempre contra {b4}.', 'You strike in the centre, as always against {b4}.', 'd5e4'],
  ])
  S('y-ng5', 2, 'noabre', '{Nf3} y {Ng5}: regala el caballo', '{Nf3} and {Ng5}: gives the knight away', e6, [
    ['Ng5', 'Va a por {f7} sin mirar.', 'They go for {f7} without looking.', 'g5f7'],
    ['Qxg5', 'Con {e6} jugado, tu dama ve {g5}. Caballo gratis.', 'With {e6} played, your queen sees {g5}. A free knight.', 'g5d2'],
  ], bad)
  S('y-d4-qd1', 1, 'noabre', '{Nf3}, {d4} y toma con la dama', '{Nf3}, {d4} and takes with the queen', e6 + ' d4 cxd4', [
    ['Qxd4', 'Con la dama, no con el caballo.', 'With the queen, not the knight.', 'd4g7'],
    ['Nc6', 'Desarrollas atacándola.', 'You develop and hit it.', 'c6d4'],
    ['Qd1', 'Vuelve a casa.', 'It goes home.'],
    ['Nf6', 'Vas por delante. Atacas {e4}.', 'You are ahead. You hit {e4}.', 'f6e4'],
    'Nc3',
    ['Bb4', 'Clavas al defensor de {e4}.', 'You pin the defender of {e4}.', 'b4c3'],
  ])
  S('y-d4-qd1-e5', 2, 'noabre', '{Nf3}, {Qxd4}, {Qd1} y {e5}: error', '{Nf3}, {Qxd4}, {Qd1} and {e5}: a mistake', e6 + ' d4 cxd4 Qxd4 Nc6 Qd1 Nf6', [
    ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
    ['Nxe5', '¡Tómalo! Parece que pierdes una pieza…', 'Take it! It looks as if you lose a piece…', 'e5f3'],
    'Nxe5',
    ['Qa5+', '…pero el jaque la recupera: atacas al rey y a {e5}. Peón de más.', '…but the check wins it back: you hit the king and {e5}. A pawn up.', 'a5e5'],
  ], bad)
  S('y-d4-qd1-bd3', 3, 'noabre', '{Nf3}, {Qxd4}, {Qd1} y {Bd3}', '{Nf3}, {Qxd4}, {Qd1} and {Bd3}', e6 + ' d4 cxd4 Qxd4 Nc6 Qd1 Nf6', [
    ['Bd3', 'Defiende {e4}.', 'They defend {e4}.', 'd3e4'],
    ['d5', 'Vas por delante: abre.', 'You are ahead: open up.', 'd5e4'],
  ])
  S('y-d4-qe3', 2, 'noabre', '{Nf3}, {d4} y dama a {e3}', '{Nf3}, {d4} and queen to {e3}', e6 + ' d4 cxd4 Qxd4 Nc6', [
    ['Qe3', 'Tapa a su alfil.', 'It blocks its own bishop.', 'e3e4'],
    ['Nf6', 'Desarrollas. {Ng4} la volverá a atacar.', 'You develop. {Ng4} will hit it again.', 'f6g4'],
  ])
  S('y-d4-qd3', 2, 'noabre', '{Nf3}, {d4} y dama a {d3}', '{Nf3}, {d4} and queen to {d3}', e6 + ' d4 cxd4 Qxd4 Nc6', [
    ['Qd3', 'Defiende {e4}.', 'They defend {e4}.', 'd3e4'],
    ['Nf6', 'Presionas {e4}. Luego, {d5}.', 'You press {e4}. {d5} comes next.', 'f6e4'],
  ])
  S('y-d4-qa4', 3, 'noabre', '{Nf3}, {d4} y dama a {a4}', '{Nf3}, {d4} and queen to {a4}', e6 + ' d4 cxd4 Qxd4 Nc6', [
    ['Qa4', 'Mira a {c6}.', 'It eyes {c6}.', 'a4c6'],
    ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  ])
  S('y-d4-qc4', 3, 'noabre', '{Nf3}, {d4} y dama a {c4}', '{Nf3}, {d4} and queen to {c4}', e6 + ' d4 cxd4 Qxd4 Nc6', [
    ['Qc4', 'Sigue a la vista de tus piezas.', 'It stays in sight of your pieces.', 'c4c6'],
    ['Nf6', 'Desarrollas. {d5} la atacará.', 'You develop. {d5} will hit it.', 'd7d5'],
  ])
  S('y-d4-qc3', 2, 'noabre', '{Nf3}, {d4} y dama a {c3}: error', '{Nf3}, {d4} and queen to {c3}: a mistake', e6 + ' d4 cxd4 Qxd4 Nc6', [
    ['Qc3', 'En la misma diagonal que su rey.', 'On the same diagonal as their king.', 'c3g7'],
    ['Bb4', '¡Clavada! Ganas la dama por un alfil.', 'Pinned! You win the queen for a bishop.', 'b4c3'],
  ], bad)
  S('y-d4-c3', 2, 'noabre', '{Nf3}, {d4} y {c3}', '{Nf3}, {d4} and {c3}', e6 + ' d4 cxd4', [
    ['c3', 'Otra vez un gambito.', 'A gambit again.', 'c3d4'],
    ['Nf6', 'Y otra vez {e4}.', 'And {e4} again.', 'f6e4'],
    'e5',
    ['Nd5', 'Tu caballo, firme en el centro.', 'Your knight stands firm in the centre.', 'e6d5'],
  ])
  S('y-d4-bc4', 2, 'noabre', '{Nf3}, {d4} y {Bc4}', '{Nf3}, {d4} and {Bc4}', e6 + ' d4 cxd4', [
    ['Bc4', 'Deja el peón para luego.', 'They leave the pawn for later.', 'c4e6'],
    ['Nc6', 'Lo defiendes.', 'You defend it.', 'c6d4'],
    'Nxd4',
    ['Nf6', 'Atacas {e4} y preparas {d5} contra el alfil.', 'You hit {e4} and prepare {d5} against the bishop.', 'f6e4'],
  ])
  S('y-d4-bc4-oo', 3, 'noabre', '{Nf3}, {d4}, {Bc4} y enroca', '{Nf3}, {d4}, {Bc4} and castles', e6 + ' d4 cxd4 Bc4 Nc6', [
    ['O-O', 'Enroca sin el peón.', 'They castle a pawn down.'],
    ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  ])
  S('y-d4-bc4-c3', 3, 'noabre', '{Nf3}, {d4}, {Bc4} y {c3}', '{Nf3}, {d4}, {Bc4} and {c3}', e6 + ' d4 cxd4 Bc4 Nc6', [
    ['c3', 'Ofrece el peón.', 'They offer the pawn.', 'c3d4'],
    ['Nf6', 'La respuesta de siempre a {c3}.', 'Your usual answer to {c3}.', 'f6e4'],
  ])
  S('y-d4-bb5', 3, 'noabre', '{Nf3}, {d4} y {Bb5}: error', '{Nf3}, {d4} and {Bb5}: a mistake', e6 + ' d4 cxd4', [
    ['Bb5', 'Un alfil que nadie defiende.', 'A bishop nobody defends.', 'b5d7'],
    ['Qa5+', 'Jaque y alfil: la dama ataca los dos.', 'Check and bishop: the queen hits both.', 'a5b5'],
  ], bad)

  // La Cerrada: 2.Cc3
  S('cc-f4', 1, 'cerrada', 'La Cerrada con {f4}', 'The Closed Sicilian with {f4}', c5, [
    ['Nc3', 'Desarrolla. Aún puede abrir con {d4} o quedarse quieto.', 'They develop. They can still open with {d4} or stay quiet.', 'c3d5'],
    ['e6', 'Tu jugada de siempre: prepara {d5}.', 'Your usual move: it prepares {d5}.', 'd7d5'],
    ['f4', 'Quiere {Nf3} y atacar a tu rey.', 'They want {Nf3} and an attack on your king.', 'f4f5'],
    ['d5', 'En el centro, enseguida.', 'In the centre, at once.', 'd5e4'],
    'Nf3',
    ['Nf6', 'Presionas {e4}.', 'You press {e4}.', 'f6e4'],
    'e5',
    ['Nfd7', 'Te apartas. Luego, {Nc6} y contra su centro.', 'You step aside. {Nc6} comes next, against their centre.', 'b8c6'],
  ])
  S('cc-f4-exd5', 1, 'cerrada', 'La Cerrada con {f4} y cambio', 'The Closed Sicilian with {f4} and a trade', nc3 + ' f4 d5', [
    ['exd5', 'Cambia.', 'They trade.', 'd5e6'],
    ['exd5', 'Retomas y tu alfil de {c8} queda libre.', 'You take back, and your {c8} bishop is free.'],
    'Nf3',
    ['Nf6', 'Defiendes {d5}. Su peón de {f4} solo tapa a su alfil.', 'You defend {d5}. Their {f4} pawn only blocks their bishop.', 'f6d5'],
  ])
  S('cc-f4-exd5-d4', 2, 'cerrada', 'La Cerrada con {f4}, cambio y {d4}: error', 'The Closed Sicilian with {f4}, a trade and {d4}: a mistake', nc3 + ' f4 d5 exd5 exd5', [
    ['d4', 'Abre con el rey en medio.', 'They open up with the king in the middle.', 'd4c5'],
    ['cxd4', 'Tomas.', 'You take.'],
    'Qxd4',
    ['Nf6', 'Defiendes {d5}. {Nc6} ganará un turno, y {f4} le ha debilitado.', 'You defend {d5}. {Nc6} will gain a move, and {f4} has weakened them.', 'b8c6'],
  ], bad)
  S('cc-f4-e5', 2, 'cerrada', 'La Cerrada con {f4} y avanza', 'The Closed Sicilian with {f4} and a push', nc3 + ' f4 d5', [
    ['e5', 'Cierra el centro.', 'They close the centre.', 'e5d6'],
    ['Nc6', 'Miras a {d4}. {Nge7} y {Nf5} después.', 'You look at {d4}. {Nge7} and {Nf5} come later.', 'c6d4'],
  ])
  S('cc-f4-bb5', 2, 'cerrada', 'La Cerrada con {f4} y jaque', 'The Closed Sicilian with {f4} and a check', nc3 + ' f4 d5', [
    ['Bb5+', 'Jaque.', 'Check.', 'b5e8'],
    ['Bd7', 'Tapas y ofreces el cambio.', 'You block and offer a trade.', 'd7b5'],
  ])
  S('cc-f4-d3', 3, 'cerrada', 'La Cerrada con {f4} y {d3}', 'The Closed Sicilian with {f4} and {d3}', nc3 + ' f4 d5', [
    ['d3', 'Sostiene {e4}.', 'They hold {e4}.', 'd3e4'],
    ['Nf6', 'Sigues apretando.', 'You keep the pressure on.', 'f6e4'],
  ])
  S('cc-g3', 1, 'cerrada', 'La Cerrada con {g3}', 'The Closed Sicilian with {g3}', nc3, [
    ['g3', 'Alfil a {g2}, la forma clásica.', 'Bishop to {g2}, the classic way.', 'f1g2'],
    ['d5', 'Antes de que el alfil llegue.', 'Before the bishop gets there.', 'd5e4'],
    'exd5',
    ['exd5', 'Retomas.', 'You take back.', 'd5e4'],
    'Bg2',
    ['Nf6', 'Defiendes {d5}.', 'You defend {d5}.', 'f6d5'],
    'd3',
    ['Be7', 'Preparas el enroque.', 'You prepare to castle.'],
    'Nge2',
    ['O-O', 'Rey a salvo. {d4} ganará espacio cuando convenga.', 'King safe. {d4} will gain space when it suits you.', 'd5d4'],
  ])
  S('cc-g3-bg2', 2, 'cerrada', 'La Cerrada con {g3} y {Bg2}', 'The Closed Sicilian with {g3} and {Bg2}', nc3 + ' g3 d5', [
    ['Bg2', 'No cambia: mantiene la tensión.', 'No trade: they keep the tension.', 'g2e4'],
    ['Nf6', 'Más presión a {e4}.', 'More pressure on {e4}.', 'f6e4'],
  ])
  S('cc-g3-d4', 3, 'cerrada', 'La Cerrada con {g3}, cambio y {d4}', 'The Closed Sicilian with {g3}, a trade and {d4}', nc3 + ' g3 d5 exd5 exd5', [
    ['d4', 'Abre de golpe.', 'They suddenly open up.', 'd4c5'],
    ['cxd4', 'Tomas.', 'You take.'],
    'Qxd4',
    ['Nf6', 'Defiendes {d5}. {Nc6} atacará la dama.', 'You defend {d5}. {Nc6} will hit the queen.', 'b8c6'],
  ])
  S('cc-bc4-a4', 1, 'cerrada', 'La Cerrada con {Bc4} y {a4}', 'The Closed Sicilian with {Bc4} and {a4}', nc3, [
    ['Bc4', 'Choca con {e6}.', 'It runs into {e6}.', 'c4e6'],
    ['a6', 'Preparas {b5}. Ahora {d5} costaría un peón.', 'You prepare {b5}. Playing {d5} now would cost a pawn.', 'b7b5'],
    'a4',
    ['Nf6', 'Cambias de plan: preparas {d5}.', 'You switch plans: you prepare {d5}.', 'd7d5'],
  ])
  S('cc-bc4-a3', 2, 'cerrada', 'La Cerrada con {Bc4} y {a3}', 'The Closed Sicilian with {Bc4} and {a3}', nc3 + ' Bc4 a6', [
    ['a3', 'Guarda {a2} para el alfil.', 'They keep {a2} for the bishop.', 'c4a2'],
    ['b5', 'Lo atacas ganando espacio.', 'You hit it and gain space.', 'b5c4'],
    'Ba2',
    ['Bb7', 'Tu alfil mira a {e4}.', 'Your bishop eyes {e4}.', 'b7e4'],
  ])
  S('cc-bc4-d3', 2, 'cerrada', 'La Cerrada con {Bc4} y {d3}', 'The Closed Sicilian with {Bc4} and {d3}', nc3 + ' Bc4 a6', [
    ['d3', 'Deja salida al alfil si juegas {c4}.', 'They have an answer if you play {c4}.', 'd3c4'],
    ['b5', 'Ganas espacio.', 'You gain space.', 'b5c4'],
    'Bb3',
    ['Bb7', 'Alfil a la diagonal larga.', 'Bishop on the long diagonal.', 'b7e4'],
  ])
  S('cc-bc4-d4', 3, 'cerrada', 'La Cerrada con {Bc4} y {d4}', 'The Closed Sicilian with {Bc4} and {d4}', nc3 + ' Bc4 a6', [
    ['d4', 'Abre el centro.', 'They open the centre.', 'd4c5'],
    ['cxd4', 'Tomas.', 'You take.'],
    'Qxd4',
    ['b5', 'Ganas un turno con el alfil, y {Nc6} ganará otro.', 'You gain a move on the bishop, and {Nc6} will gain another.', 'b5c4'],
  ])
  S('cc-d3', 2, 'cerrada', 'La Cerrada con {d3}', 'The Closed Sicilian with {d3}', nc3, [
    ['d3', 'Muy tranquilo.', 'Very quiet.', 'd3e4'],
    ['d5', 'Ocupas el centro.', 'You take the centre.', 'd5e4'],
    'Nf3',
    ['Nf6', 'Presionas {e4}.', 'You press {e4}.', 'f6e4'],
  ])
  S('cc-d3-exd5', 3, 'cerrada', 'La Cerrada con {d3} y cambio', 'The Closed Sicilian with {d3} and a trade', nc3 + ' d3 d5', [
    ['exd5', 'Cambia.', 'They trade.', 'd5e6'],
    ['exd5', 'Tienes más espacio y {d4} a la vista.', 'You have more space, with {d4} in view.', 'd5d4'],
  ])
  S('cc-d4', 2, 'cerrada', '{Nc3}, {d4} y toma con la dama', '{Nc3}, {d4} and takes with the queen', nc3, [
    ['d4', 'Abre sin haber sacado el otro caballo.', 'They open before the other knight is out.', 'd4c5'],
    ['cxd4', 'Tomas.', 'You take.'],
    'Qxd4',
    ['Nc6', 'Y ganas un turno.', 'And you gain a move.', 'c6d4'],
  ])
  S('cc-a3', 3, 'cerrada', 'La Cerrada con {a3}', 'The Closed Sicilian with {a3}', nc3, [
    ['a3', 'Una jugada de espera.', 'A waiting move.', 'b2b4'],
    ['Nc6', 'Desarrollas y piensas en {d5}.', 'You develop and think about {d5}.', 'd7d5'],
  ])
  S('cc-e5', 3, 'cerrada', '{Nc3} y avanza a {e5}', '{Nc3} and pushes to {e5}', nc3, [
    ['e5', 'Avanza sin apoyo.', 'They push without support.', 'e5f6'],
    ['Nc6', 'Lo atacas.', 'You hit it.', 'c6e5'],
  ])
  S('cc-bb5', 3, 'cerrada', '{Nc3} y luego {Bb5}', '{Nc3} and then {Bb5}', nc3, [
    ['Bb5', 'No ataca nada.', 'It hits nothing.', 'b5d7'],
    ['a6', 'Que se vaya.', 'Send it away.', 'a6b5'],
  ])
}
