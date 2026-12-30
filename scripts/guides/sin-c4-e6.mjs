// Lo que pasa con 1.d4 Cf6 y …e6 (Nimzoindia e India de Dama) si el rival no juega 2.c4, y las terceras jugadas raras: igual en las dos guías.
// Usa las abreviaturas D (1.d4 Cf6) y E (1.d4 Cf6 2.c4 e6) de cada guía. Donde se llega a un Rehusado se juega lo mismo que `qgd` y se enlaza.
const bad = { mistake: 0 }
export const QGD = ['Sigue en «Gambito de Dama Rehusado».', 'It goes on in “Queen’s Gambit Declined”.']

export const GROUPS = [
  ['terceras', 'Otras terceras jugadas', 'Other third moves'],
  ['londres', 'El Londres: {Bf4}, sin {c4}', 'The London: {Bf4}, without {c4}'],
  ['sinc4', 'No juega {c4}', 'They skip {c4}'],
]

/** 3.g3, 3.e3, 3.a3, 3.Ag5… */
export function thirdMoves({ S }) {
  S('e-g3', 1, 'terceras', 'La Catalana: {g3}', 'The Catalan: {g3}', 'E', [
    ['g3', 'Alfil a {g2}, contra tu flanco de dama.', 'Bishop to {g2}, against your queenside.', 'f1g2'],
    ['d5', 'Le cierras la diagonal con un peón bien defendido.', 'You close its diagonal with a well-defended pawn.', 'd5c4'],
    ['Bg2', 'Presiona {d5}.', 'They press on {d5}.', 'g2d5'],
    ['Be7', 'Preparas el enroque.', 'You get ready to castle.'],
    'Nf3',
    ['O-O', 'Rey a salvo.', 'King safe.'],
    'O-O',
    ['dxc4', 'Ahora sí: tardará en recuperar el peón.', 'Now you take: winning the pawn back costs them time.'],
    ['Qc2', 'Va a por el peón.', 'They go after the pawn.', 'c2c4'],
    ['a6', 'Preparas {b5}.', 'You prepare {b5}.', 'b7b5'],
    'Qxc4',
    ['b5', 'Ganas un turno atacando la dama.', 'You gain a move by hitting the queen.', 'b5c4'],
    'Qc2',
    ['Bb7', 'Tu alfil se planta frente al suyo.', 'Your bishop stands up to theirs.', 'b7f3'],
  ])
  S('e-g3-cxd5', 3, 'terceras', '{g3} y cambia en {d5}', '{g3} and a trade on {d5}', 'E g3 d5', [
    ['cxd5', 'Cambia pronto.', 'They trade early.'],
    ['exd5', 'Retomas y abres paso a tu alfil de {c8}.', 'You take back and free your {c8} bishop.', 'c8g4'],
  ])
  S('e-g3-nc3', 3, 'terceras', '{g3} y {Nc3}', '{g3} and {Nc3}', 'E g3 d5', [
    ['Nc3', 'Más presión sobre {d5}.', 'More pressure on {d5}.', 'c3d5'],
    ['Be7', `Enrocas enseguida. ${QGD[0]}`, `You castle next. ${QGD[1]}`],
  ])
  S('e-e3', 1, 'terceras', 'La tranquila: {e3}', 'The quiet one: {e3}', 'E', [
    ['e3', 'Defiende {c4} sin enseñar su plan.', 'They defend {c4} without showing the plan.', 'f1c4'],
    ['d5', 'Sin caballo en {c3} no hay nada que clavar: ocupas el centro.', 'With no knight on {c3} there is nothing to pin: you take the centre.', 'd5c4'],
    'Nc3',
    ['Be7', `Y enroque. ${QGD[0]}`, `And castling. ${QGD[1]}`],
  ])
  S('e-e3-nf3', 2, 'terceras', '{e3} y luego {Nf3}', '{e3} and then {Nf3}', 'E e3 d5', [
    ['Nf3', 'Desarrolla.', 'They develop.', 'f3e5'],
    ['Be7', `Lo mismo: enroque y luego {c5}. ${QGD[0]}`, `The same: castle, then {c5}. ${QGD[1]}`],
  ])
  S('e-e3-cxd5', 3, 'terceras', '{e3} y cambia en {d5}', '{e3} and a trade on {d5}', 'E e3 d5', [
    ['cxd5', 'Cambia.', 'They trade.'],
    ['exd5', 'Tu alfil de {c8} ya tiene salida.', 'Your {c8} bishop has a way out.', 'c8g4'],
  ])
  S('e-a3', 1, 'terceras', 'Te quita {Bb4}: {a3}', 'It stops {Bb4}: {a3}', 'E', [
    ['a3', 'Gasta un turno para que no claves.', 'They spend a move to stop the pin.', 'a3b4'],
    ['d5', 'Pues aprovechas ese turno en el centro.', 'So you use that move in the centre.', 'd5c4'],
    'Nc3',
    ['Be7', `El alfil va aquí, y enrocas. ${QGD[0]}`, `The bishop goes here, and you castle. ${QGD[1]}`],
  ])
  S('e-a3-c5', 2, 'terceras', '{a3} y avanza a {c5}', '{a3} and the {c5} push', 'E a3 d5', [
    ['c5', 'Gana espacio, pero suelta la presión.', 'They gain space but release the pressure.', 'c5b6'],
    ['b6', 'Atacas la punta de su cadena.', 'You hit the tip of the chain.', 'b6c5'],
  ])
  S('e-a3-cxd5', 3, 'terceras', '{a3} y cambia en {d5}', '{a3} and a trade on {d5}', 'E a3 d5', [
    ['cxd5', 'Cambia.', 'They trade.'],
    ['exd5', 'Tu alfil de {c8} queda libre.', 'Your {c8} bishop is free.', 'c8g4'],
  ])
  S('e-a3-e3', 3, 'terceras', '{a3} y {e3}', '{a3} and {e3}', 'E a3 d5', [
    ['e3', 'Muy tranquilo.', 'Very quiet.', 'f1d3'],
    ['Be7', 'Enroque y {c5}.', 'Castle, then {c5}.'],
  ])
  S('e-bg5', 1, 'terceras', 'Clava él primero: {Bg5}', 'They pin first: {Bg5}', 'E', [
    ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
    ['Bb4+', 'Contestas con jaque: si pone el caballo en {c3}, es tu Nimzoindia.', 'You answer with check: if the knight goes to {c3}, it is your Nimzo-Indian.', 'b4e1'],
    ['Nc3', 'Tapa con el caballo.', 'The knight blocks.', 'c3b1'],
    ['h6', 'Preguntas al alfil antes de seguir.', 'You question the bishop before going on.', 'h6g5'],
  ])
  S('e-bg5-nd2', 2, 'terceras', '{Bg5} y tapa con {Nd2}', '{Bg5} and a block with {Nd2}', 'E Bg5 Bb4+', [
    ['Nd2', 'Tapa sin dejarse doblar peones.', 'They block without allowing doubled pawns.', 'd2f3'],
    ['h6', 'La misma pregunta al alfil.', 'The same question to the bishop.', 'h6g5'],
  ])
  S('e-bf4', 2, 'terceras', 'Un Londres con {c4}: {Bf4}', 'A London with {c4}: {Bf4}', 'E', [
    ['Bf4', 'Saca el alfil por fuera de sus peones.', 'The bishop comes out before the pawns close.', 'f4c7'],
    ['Bb4+', 'Jaque: tiene que tapar.', 'Check: they have to block.', 'b4e1'],
    'Nd2',
    ['c5', 'Golpeas {d4}, que ha perdido el apoyo de la dama.', 'You hit {d4}, which has lost the queen’s support.', 'c5d4'],
  ])
  S('e-e4', 1, 'terceras', 'Regala {e4}: error', 'Gives {e4} away: a mistake', 'E', [
    ['e4', 'Quiere todo el centro, pero nadie defiende {e4}.', 'They want the whole centre, but nobody guards {e4}.', 'e4e5'],
    ['Nxe4', 'Un peón gratis. Vuelve cuando te ataquen.', 'A free pawn. Go back when you are hit.', 'e4c3'],
  ], bad)
  S('e-f3', 3, 'terceras', 'Prepara {e4} con {f3}', 'Prepares {e4} with {f3}', 'E', [
    ['f3', 'Quiere {e4}, a costa de su caballo de {g1}.', 'They want {e4}, at the cost of the {g1} knight.', 'f3e4'],
    ['d5', 'Se lo impides.', 'You stop it.', 'd5e4'],
  ])
  S('e-d5', 3, 'terceras', 'Avanza a {d5}', 'Pushes to {d5}', 'E', [
    ['d5', 'Gana espacio demasiado pronto.', 'They grab space too early.', 'd5e6'],
    ['exd5', 'Cambias.', 'You trade.'],
    'cxd5',
    ['Bb4+', 'Jaque, y enrocas enseguida: su peón de {d5} queda lejos de casa.', 'Check, and you castle next: the {d5} pawn is far from home.', 'b4e1'],
  ])
}

/** Sin 2.c4: 2.Af4, 2.Cf3 (menos 3.c4 y 3.g3), 2.Cc3, 2.e3, 2.Ag5 y un par de errores. */
export function notC4({ S }) {
  // ── 2.Af4 ──
  S('l-principal', 1, 'londres', 'Contra el Londres', 'Against the London', 'D', [
    ['Bf4', 'El Londres: muy popular. No juega {c4}, así que golpeas tú.', 'The London: very popular. No {c4}, so you do the striking.', 'f4c7'],
    ['e6', 'Abres paso a tu alfil.', 'You open the way for your bishop.', 'f8d6'],
    ['e3', 'Su pirámide de peones.', 'Their pawn pyramid.', 'e3d4'],
    ['c5', 'El golpe contra {d4}.', 'The strike against {d4}.', 'c5d4'],
    ['c3', 'Lo sostiene.', 'They support it.', 'c3d4'],
    ['Nc6', 'Otro atacante.', 'One more attacker.', 'c6d4'],
    ['Nf3', 'Otro defensor.', 'One more defender.', 'f3d4'],
    ['d5', 'Ahora sí, tu peón al centro.', 'Now your pawn joins the centre.', 'd5e4'],
    'Nbd2',
    ['Bd6', 'Enfrentas su mejor alfil.', 'You face their best bishop.', 'd6f4'],
    ['Bg3', 'Se aparta.', 'They step back.', 'g3d6'],
    ['O-O', 'Rey a salvo.', 'King safe.'],
    'Bd3',
    ['Qe7', `Preparas {e5}. ${QGD[0]}`, `You prepare {e5}. ${QGD[1]}`, 'e6e5'],
  ])
  S('l-nd2', 2, 'londres', 'El Londres con {Nd2} y {Ngf3}', 'The London with {Nd2} and {Ngf3}', 'D Bf4 e6 e3 c5 c3 Nc6', [
    ['Nd2', 'El otro caballo primero.', 'The other knight first.', 'd2f3'],
    ['d5', 'Igual: tu peón al centro.', 'The same: your pawn joins the centre.', 'd5e4'],
    'Ngf3',
    ['Bd6', 'Le ofreces cambiar su mejor alfil.', 'You offer to trade their best bishop.', 'd6f4'],
  ])
  S('l-bd3', 2, 'londres', 'El Londres con {c3} y {Bd3}', 'The London with {c3} and {Bd3}', 'D Bf4 e6 e3 c5 c3 Nc6', [
    ['Bd3', 'Mira a {h7}.', 'It eyes {h7}.', 'd3h7'],
    ['d5', 'Tu centro no cambia.', 'Your centre stays the same.', 'd5e4'],
  ])
  S('l-e3-nf3', 1, 'londres', 'El Londres con {Nf3} antes de {c3}', 'The London with {Nf3} before {c3}', 'D Bf4 e6 e3 c5', [
    ['Nf3', 'Otro orden.', 'Another order.', 'f3d4'],
    ['Nc6', 'Más presión en {d4}.', 'More pressure on {d4}.', 'c6d4'],
    'c3',
    ['d5', 'La misma posición de siempre.', 'The same position as always.', 'd5e4'],
  ])
  S('l-e3-nf3-bd3', 3, 'londres', 'El Londres con {Nf3} y {Bd3}', 'The London with {Nf3} and {Bd3}', 'D Bf4 e6 e3 c5 Nf3 Nc6', [
    ['Bd3', 'Desarrolla.', 'They develop.', 'd3h7'],
    ['d5', 'Tu peón al centro.', 'Your pawn joins the centre.', 'd5e4'],
  ])
  S('l-e3-nc3', 2, 'londres', 'El Londres con {Nc3}', 'The London with {Nc3}', 'D Bf4 e6 e3 c5', [
    ['Nc3', 'Mira a {b5}, y de ahí a {c7}.', 'It eyes {b5}, and {c7} from there.', 'c3b5'],
    ['a6', 'Le quitas {b5}.', 'You take {b5} away.', 'a6b5'],
    'Nf3',
    ['d5', 'Y tu centro de siempre.', 'And your usual centre.', 'd5e4'],
  ])
  S('l-e3-bd3', 2, 'londres', 'El Londres con {Bd3} enseguida', 'The London with {Bd3} at once', 'D Bf4 e6 e3 c5', [
    ['Bd3', 'Los dos alfiles fuera.', 'Both bishops are out.', 'd3h7'],
    ['Nc6', 'Atacas {d4}.', 'You hit {d4}.', 'c6d4'],
  ])
  S('l-e3-dxc5', 2, 'londres', 'El Londres y toma en {c5}', 'The London, taking on {c5}', 'D Bf4 e6 e3 c5', [
    ['dxc5', 'Regala el centro.', 'They give up the centre.', 'c5b6'],
    ['Bxc5', 'Retomas sacando el alfil.', 'You take back and develop the bishop.', 'c5e3'],
  ])
  S('l-e3-d5', 2, 'londres', 'El Londres y avanza a {d5}: error', 'The London and the {d5} push: a mistake', 'D Bf4 e6 e3 c5', [
    ['d5', 'Parece ganar espacio.', 'It looks like it gains space.', 'd5e6'],
    ['Nxd5', 'Peón gratis: si {Qxd5}, tu peón de {e6} toma la dama.', 'A free pawn: on {Qxd5}, your {e6} pawn takes the queen.', 'd5f4'],
  ], bad)
  S('l-nf3', 1, 'londres', '{Bf4} y {Nf3} antes de {e3}', '{Bf4} and {Nf3} before {e3}', 'D Bf4 e6', [
    ['Nf3', 'Todavía sin {e3}.', 'No {e3} yet.', 'f3e5'],
    ['c5', 'Golpeas igual.', 'You strike all the same.', 'c5d4'],
    'e3',
    ['Nc6', 'Y todo vuelve a lo mismo.', 'And it all comes back to the same.', 'c6d4'],
  ])
  S('l-nf3-c3', 2, 'londres', '{Bf4}, {Nf3} y {c3}', '{Bf4}, {Nf3} and {c3}', 'D Bf4 e6 Nf3 c5', [
    ['c3', 'Sostiene {d4}.', 'They support {d4}.', 'c3d4'],
    ['Nc6', 'Lo atacas otra vez.', 'You hit it again.', 'c6d4'],
    'e3',
    ['d5', 'Tu centro de siempre.', 'Your usual centre.', 'd5e4'],
  ])
  S('l-nf3-dxc5', 3, 'londres', '{Bf4}, {Nf3} y toma en {c5}', '{Bf4}, {Nf3} and takes on {c5}', 'D Bf4 e6 Nf3 c5', [
    ['dxc5', 'Suelta el centro.', 'They let go of the centre.', 'c5b6'],
    ['Bxc5', 'Retomas y desarrollas.', 'You take back and develop.', 'c5f2'],
  ])
  S('l-nc3', 1, 'londres', '{Bf4} y {Nc3}', '{Bf4} and {Nc3}', 'D Bf4 e6', [
    ['Nc3', 'Quiere {e4}, o {Nb5} contra {c7}.', 'They want {e4}, or {Nb5} against {c7}.', 'c3b5'],
    ['d5', 'Frenas {e4}.', 'You stop {e4}.', 'd5e4'],
    'e3',
    ['a6', 'Y le quitas {b5}: {c7} está segura.', 'And you take {b5} away: {c7} is safe.', 'a6b5'],
  ])
  S('l-nc3-nb5', 2, 'londres', '{Bf4}, {Nc3} y salta a {b5}', '{Bf4}, {Nc3} and the {b5} jump', 'D Bf4 e6 Nc3 d5', [
    ['Nb5', 'Ataca {c7} dos veces.', 'They hit {c7} twice.', 'b5c7'],
    ['Na6', 'Lo defiendes, y ese caballo de {b5} tendrá que volver.', 'You defend it, and that {b5} knight will have to go back.', 'a6c7'],
  ])
  S('l-c4', 2, 'londres', '{Bf4} y luego {c4}', '{Bf4} and then {c4}', 'D Bf4 e6', [
    ['c4', 'Vuelve a jugar {c4}, con el alfil fuera.', 'They play {c4} after all, with the bishop out.', 'c4d5'],
    ['Bb4+', 'Tu jaque: si tapa con {Nc3}, es una Nimzoindia.', 'Your check: if they block with {Nc3}, it is a Nimzo-Indian.', 'b4e1'],
  ])
  S('l-h3', 3, 'londres', '{Bf4} y {h3}', '{Bf4} and {h3}', 'D Bf4 e6', [
    ['h3', 'Casa para su alfil.', 'A home for the bishop.', 'f4h2'],
    ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
  ])

  // ── 2.Cf3 ──
  S('s-colle', 1, 'sinc4', '{Nf3} y {e3}: el Colle', '{Nf3} and {e3}: the Colle', 'D', [
    ['Nf3', 'Todavía no enseña su plan.', 'They are not showing the plan yet.', 'f3e5'],
    ['e6', 'Abres paso a tu alfil.', 'You open the way for your bishop.', 'e6d5'],
    ['e3', 'Tranquilo: deja dentro su alfil de {c1}.', 'Quiet: the {c1} bishop stays inside.', 'e3d4'],
    ['c5', 'Sin {c4}, golpeas tú.', 'Without {c4}, you strike.', 'c5d4'],
    ['Bd3', 'Prepara {e4}.', 'They prepare {e4}.', 'd3e4'],
    ['d5', 'Frenas {e4}.', 'You stop {e4}.', 'd5e4'],
    'O-O',
    ['Nc6', 'Más presión en {d4}.', 'More pressure on {d4}.', 'c6d4'],
    'c3',
    ['Bd6', 'Cuidas {e5} y miras a {h2}.', 'You guard {e5} and eye {h2}.', 'd6h2'],
    'Nbd2',
    ['O-O', `Listo para {e4}. ${QGD[0]}`, `Ready for {e4}. ${QGD[1]}`],
  ])
  S('s-colle-c3', 2, 'sinc4', '{Nf3}, {e3} y {c3}', '{Nf3}, {e3} and {c3}', 'D Nf3 e6 e3 c5', [
    ['c3', 'Sostiene {d4}.', 'They support {d4}.', 'c3d4'],
    ['d5', 'Ocupas tu parte del centro.', 'You take your share of the centre.', 'd5e4'],
  ])
  S('s-colle-b3', 2, 'sinc4', '{Nf3}, {e3} y {b3}', '{Nf3}, {e3} and {b3}', 'D Nf3 e6 e3 c5', [
    ['b3', 'Alfil a {b2}.', 'Bishop to {b2}.', 'c1b2'],
    ['d5', 'Los mismos pasos: luego {Nc6} y {Bd6}.', 'The same steps: {Nc6} and {Bd6} come next.', 'd5e4'],
  ])
  S('s-colle-c4', 2, 'sinc4', '{Nf3}, {e3} y {c4} tarde', '{Nf3}, {e3} and a late {c4}', 'D Nf3 e6 e3 c5', [
    ['c4', 'Ahora pelea él también.', 'Now they fight back.', 'c4d5'],
    ['d5', 'Todos los peones se tocan, y estás bien.', 'All the pawns clash, and you are fine.', 'd5c4'],
  ])
  S('s-colle-be2', 3, 'sinc4', 'El Colle con {Be2}', 'The Colle with {Be2}', 'D Nf3 e6 e3 c5', [
    ['Be2', 'Muy tímido.', 'Very timid.'],
    ['d5', 'El centro, para ti también.', 'You take your share of the centre.', 'd5e4'],
  ])
  S('s-bf4', 1, 'sinc4', '{Nf3} y luego {Bf4}', '{Nf3} and then {Bf4}', 'D Nf3 e6', [
    ['Bf4', 'El Londres por otro orden.', 'The London by another order.', 'f4c7'],
    ['c5', 'Tus pasos no cambian.', 'Your steps do not change.', 'c5d4'],
    'e3',
    ['Nc6', 'Atacas {d4}.', 'You hit {d4}.', 'c6d4'],
    'c3',
    ['d5', 'Tu peón al centro.', 'Your pawn joins the centre.', 'd5e4'],
    'Nbd2',
    ['Bd6', 'Frente a su alfil.', 'Facing the bishop.', 'd6f4'],
  ])
  S('s-bg5', 1, 'sinc4', '{Nf3} y clava: la Torre', '{Nf3} and a pin: the Torre', 'D Nf3 e6', [
    ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
    ['c5', 'Golpeas {d4} sin miedo a la clavada.', 'You hit {d4}, not worried by the pin.', 'c5d4'],
    'e3',
    ['h6', 'Preguntas al alfil.', 'You question the bishop.', 'h6g5'],
    'Bh4',
    ['cxd4', 'Cambias.', 'You trade.'],
    'exd4',
    ['Be7', 'Fuera la clavada. Luego enroque, {b6} y {Bb7}.', 'The pin is gone. Then castling, {b6} and {Bb7}.', 'e7f6'],
  ])
  S('s-bg5-bxf6', 3, 'sinc4', '{Nf3}, clava y cambia en {f6}', '{Nf3}, pins and trades on {f6}', 'D Nf3 e6 Bg5 c5', [
    ['Bxf6', 'Te da el alfil por el caballo.', 'They give the bishop for the knight.'],
    ['Qxf6', 'Retomas mirando a {d4}.', 'You take back, eyeing {d4}.', 'f6d4'],
  ])
  S('s-bg5-c3', 3, 'sinc4', '{Nf3}, clava y {c3}', '{Nf3}, pins and {c3}', 'D Nf3 e6 Bg5 c5', [
    ['c3', 'Sostiene {d4}.', 'They support {d4}.', 'c3d4'],
    ['h6', 'Pregunta al alfil: o se va, o cambia.', 'Question the bishop: it leaves or it trades.', 'h6g5'],
  ])
  S('s-nc3', 1, 'sinc4', '{Nf3} y {Nc3}', '{Nf3} and {Nc3}', 'D Nf3 e6', [
    ['Nc3', 'Los caballos antes que el peón c.', 'Knights before the c-pawn.', 'c3e4'],
    ['d5', 'Frenas {e4}.', 'You stop {e4}.', 'd5e4'],
    'Bg5',
    ['Be7', `Quitas la clavada. ${QGD[0]}`, `You break the pin. ${QGD[1]}`, 'e7f6'],
  ])
  S('s-nbd2', 3, 'sinc4', '{Nf3} y {Nbd2}', '{Nf3} and {Nbd2}', 'D Nf3 e6', [
    ['Nbd2', 'Prepara {e4}.', 'They prepare {e4}.', 'd2e4'],
    ['c5', 'Golpeas {d4} antes.', 'You hit {d4} first.', 'c5d4'],
  ])
  S('s-c3', 3, 'sinc4', '{Nf3} y {c3}', '{Nf3} and {c3}', 'D Nf3 e6', [
    ['c3', 'Sólido y lento.', 'Solid and slow.', 'c3d4'],
    ['c5', 'El golpe.', 'The strike.', 'c5d4'],
  ])
  S('s-h3', 3, 'sinc4', '{Nf3} y {h3}', '{Nf3} and {h3}', 'D Nf3 e6', [
    ['h3', 'Un turno lento.', 'A slow move.', 'h3g4'],
    ['c5', 'Pues golpeas.', 'So you strike.', 'c5d4'],
  ])

  // ── 2.Cc3 ──
  S('k-bf4', 1, 'sinc4', 'Caballo a {c3} y alfil a {f4}', 'Knight to {c3} and bishop to {f4}', 'D', [
    ['Nc3', 'Quiere {e4}.', 'They want {e4}.', 'c3e4'],
    ['d5', 'Aquí, primero {d5}: se lo impides.', 'Here {d5} comes first: you stop it.', 'd5e4'],
    ['Bf4', 'Apunta a {c7}, con {Nb5} en la cabeza.', 'It aims at {c7}, with {Nb5} in mind.', 'f4c7'],
    ['a6', 'La jugada clave: sin {b5}, no hay ataque.', 'The key move: without {b5}, there is no attack.', 'a6b5'],
    'e3',
    ['e6', `Y tus pasos. ${QGD[0]}`, `And your steps. ${QGD[1]}`, 'f8d6'],
  ])
  S('k-e4', 1, 'sinc4', 'Caballo a {c3} y gambito con {e4}', 'Knight to {c3} and the {e4} gambit', 'D Nc3 d5', [
    ['e4', 'Ofrece un peón para atacar.', 'They offer a pawn to attack.', 'e4d5'],
    ['dxe4', 'Tómalo.', 'Take it.', 'e4d3'],
    ['f3', 'Ofrece otro cambio para abrir líneas.', 'They offer another trade to open lines.', 'f3e4'],
    ['exf3', 'Acepta también.', 'Accept that too.'],
    'Nxf3',
    ['e6', `Cierra puertas: alfil a {e7} y enroque. ${QGD[0]}`, `Shut the doors: bishop to {e7} and castling. ${QGD[1]}`, 'f8e7'],
  ])
  S('k-e4-bg5', 3, 'sinc4', 'El gambito con {e4} y la clavada', 'The {e4} gambit and the pin', 'D Nc3 d5 e4 dxe4', [
    ['Bg5', 'Quita al defensor de {e4}.', 'They go after the defender of {e4}.', 'g5f6'],
    ['Bf5', 'Otro defensor.', 'One more defender.', 'f5e4'],
  ])
  S('k-bg5', 1, 'sinc4', 'Caballo a {c3} y clava', 'Knight to {c3} and a pin', 'D Nc3 d5', [
    ['Bg5', 'Clava al que frena {e4}.', 'They pin the piece that stops {e4}.', 'g5f6'],
    ['e6', 'Refuerzas {d5}.', 'You back up {d5}.', 'e6d5'],
    ['e4', 'Avanza.', 'They push.', 'e4d5'],
    ['dxe4', 'Tomas.', 'You take.', 'e4d3'],
    'Nxe4',
    ['Be7', 'Quitas la clavada. Sólido y sin problemas.', 'You break the pin. Solid, with no worries.', 'e7f6'],
  ])
  S('k-bg5-nf3', 2, 'sinc4', 'Caballo a {c3}, clava y {Nf3}', 'Knight to {c3}, a pin and {Nf3}', 'D Nc3 d5 Bg5 e6', [
    ['Nf3', 'Desarrolla.', 'They develop.', 'f3e5'],
    ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
    'e3',
    ['h6', 'Preguntas al alfil.', 'You question the bishop.', 'h6g5'],
    'Bh4',
    ['O-O', 'Rey a salvo. Luego, {c5}.', 'King safe. {c5} comes next.', 'c7c5'],
  ], { also: { 'D Nc3 d5 Bg5 e6 Nf3 Be7 e3': ['O-O'] } }) // enrocar ya también vale: es lo que enseñan las guías con …g6
  S('k-bg5-e3', 3, 'sinc4', 'Caballo a {c3}, clava y {e3}', 'Knight to {c3}, a pin and {e3}', 'D Nc3 d5 Bg5 e6', [
    ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
    ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
  ])
  S('k-nf3', 1, 'sinc4', 'Caballo a {c3} y {Nf3}', 'Knight to {c3} and {Nf3}', 'D Nc3 d5', [
    ['Nf3', 'Los dos caballos.', 'Both knights.', 'f3e5'],
    ['e6', `Tus pasos: {Be7}, enroque y {c5}. ${QGD[0]}`, `Your steps: {Be7}, castling and {c5}. ${QGD[1]}`, 'f8e7'],
  ])
  S('k-e3', 3, 'sinc4', 'Caballo a {c3} y {e3}', 'Knight to {c3} and {e3}', 'D Nc3 d5', [
    ['e3', 'Se encierra solo.', 'They shut themselves in.', 'e3d4'],
    ['e6', 'Tus pasos.', 'Your steps.', 'c7c5'],
  ])
  S('k-f3', 3, 'sinc4', 'Caballo a {c3} y {f3}', 'Knight to {c3} and {f3}', 'D Nc3 d5', [
    ['f3', 'Prepara {e4}.', 'They prepare {e4}.', 'f3e4'],
    ['c5', 'Golpeas el centro primero.', 'You hit the centre first.', 'c5d4'],
  ])

  // ── 2.e3 ──
  S('p-nf3', 1, 'sinc4', 'Empieza con {e3}', 'Starts with {e3}', 'D', [
    ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
    ['e6', 'Abres paso a tu alfil.', 'You open the way for your bishop.', 'e6d5'],
    ['Nf3', 'Hacia el Colle.', 'Towards the Colle.', 'f3e5'],
    ['c5', 'El golpe de siempre.', 'The usual strike.', 'c5d4'],
  ])
  S('p-bd3', 1, 'sinc4', '{e3} y {Bd3}', '{e3} and {Bd3}', 'D e3 e6', [
    ['Bd3', 'Prepara {e4} y mira a {h7}.', 'They prepare {e4} and eye {h7}.', 'd3h7'],
    ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
    'c3',
    ['d5', 'Y frenas {e4}.', 'And you stop {e4}.', 'd5e4'],
  ])
  S('p-c4', 2, 'sinc4', '{e3} y luego {c4}', '{e3} and then {c4}', 'D e3 e6', [
    ['c4', 'Un gambito de dama tranquilo.', 'A quiet Queen’s Gambit.', 'c4d5'],
    ['d5', `Tu peón, al centro. ${QGD[0]}`, `Your pawn joins the centre. ${QGD[1]}`, 'd5c4'],
  ])
  S('p-nc3', 3, 'sinc4', '{e3} y {Nc3}', '{e3} and {Nc3}', 'D e3 e6', [
    ['Nc3', 'Prepara {e4}.', 'They prepare {e4}.', 'c3e4'],
    ['d5', 'Lo frenas.', 'You stop it.', 'd5e4'],
  ])
  S('p-f4', 2, 'sinc4', '{e3} y {f4}: el Muro de Piedra', '{e3} and {f4}: the Stonewall', 'D e3 e6', [
    ['f4', 'Agarra {e5}, pero regala {e4}.', 'They grab {e5} but give up {e4}.', 'f4e5'],
    ['c5', 'Golpeas. Tu caballo ya sueña con {e4}.', 'You strike. Your knight already dreams of {e4}.', 'f6e4'],
  ])
  S('p-c3', 3, 'sinc4', '{e3} y {c3}', '{e3} and {c3}', 'D e3 e6', [
    ['c3', 'Una pirámide sin piezas.', 'A pyramid with no pieces out.', 'c3d4'],
    ['c5', 'Golpéala.', 'Hit it.', 'c5d4'],
  ])

  // ── 2.Ag5 ──
  S('t-e4', 1, 'sinc4', 'La Trompowsky: {Bg5}', 'The Trompowsky: {Bg5}', 'D', [
    ['Bg5', 'Va a por tu caballo desde el principio.', 'They go for your knight from the start.', 'g5f6'],
    ['e6', 'Si cambia, retomas con la dama.', 'If they trade, your queen takes back.', 'd8f6'],
    ['e4', 'Todo el centro.', 'The whole centre.', 'e4e5'],
    ['h6', 'Le obligas a decidir ya.', 'You make them decide now.', 'h6g5'],
    ['Bxf6', 'Cambia.', 'They trade.'],
    ['Qxf6', 'Tienes los dos alfiles; él, más centro.', 'You have both bishops; they have more centre.', 'f6d4'],
    'Nc3',
    ['d6', 'Frenas {e5}.', 'You stop {e5}.', 'd6e5'],
    'Qd2',
    ['Nd7', 'Otro vigilante para {e5}.', 'One more guard for {e5}.', 'd7e5'],
    'O-O-O',
    ['a6', 'Quitas {b5} a su caballo. Tranquilo: no tienes debilidades.', 'You take {b5} from the knight. No rush: you have no weaknesses.', 'a6b5'],
  ])
  S('t-e4-bh4', 1, 'sinc4', '{Bg5}, {e4} y se retira: error', '{Bg5}, {e4} and a retreat: a mistake', 'D Bg5 e6 e4 h6', [
    ['Bh4', 'Quiere mantener la clavada.', 'They want to keep the pin.', 'h4f6'],
    ['g5', 'La rompes atacando el alfil.', 'You break it by hitting the bishop.', 'g5h4'],
    'Bg3',
    ['Nxe4', 'Y {e4} cae.', 'And {e4} falls.', 'e4g3'],
  ], bad)
  S('t-e4-e5', 2, 'sinc4', '{Bg5}, {e4} y avanza a {e5}: error', '{Bg5}, {e4} and the {e5} push: a mistake', 'D Bg5 e6 e4 h6', [
    ['e5', 'Ataca el caballo sin salvar el alfil.', 'They hit the knight without saving the bishop.', 'e5f6'],
    ['hxg5', 'Tomas el alfil.', 'You take the bishop.'],
    'exf6',
    ['Qxf6', 'Pieza por pieza, y un peón de más.', 'A piece for a piece, and you are a pawn up.', 'f6d4'],
  ], bad)
  S('t-e3', 1, 'sinc4', '{Bg5} y {e3}', '{Bg5} and {e3}', 'D Bg5 e6', [
    ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
    ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
  ])
  S('t-bxf6', 1, 'sinc4', '{Bg5} y cambia enseguida', '{Bg5} and an instant trade', 'D Bg5 e6', [
    ['Bxf6', 'Te da el alfil por el caballo.', 'They give the bishop for the knight.'],
    ['Qxf6', 'Retomas con la dama. Tu pareja de alfiles valdrá más tarde.', 'Your queen takes back. Your two bishops will count later.', 'f6d4'],
  ])
  S('t-nf3', 2, 'sinc4', '{Bg5} y {Nf3}', '{Bg5} and {Nf3}', 'D Bg5 e6', [
    ['Nf3', 'La Torre por otro orden.', 'The Torre by another order.', 'f3e5'],
    ['c5', 'La misma respuesta.', 'The same answer.', 'c5d4'],
  ])
  S('t-nc3', 2, 'sinc4', '{Bg5} y {Nc3}', '{Bg5} and {Nc3}', 'D Bg5 e6', [
    ['Nc3', 'Prepara {e4}.', 'They prepare {e4}.', 'c3e4'],
    ['d5', 'Lo frenas.', 'You stop it.', 'd5e4'],
  ])
  S('t-c4', 3, 'sinc4', '{Bg5} y {c4}', '{Bg5} and {c4}', 'D Bg5 e6', [
    ['c4', 'Ahora sí juega {c4}.', 'Now {c4} comes after all.', 'c4d5'],
    ['Bb4+', 'Tu jaque de siempre.', 'Your usual check.', 'b4e1'],
  ])

  // ── Errores ──
  S('r-e4', 1, 'sinc4', 'Regala {e4} en la segunda: error', 'Gives {e4} away on move two: a mistake', 'D', [
    ['e4', 'Un gambito sin mucha base.', 'A gambit without much behind it.', 'e4e5'],
    ['Nxe4', 'Peón gratis. Cuando ataquen al caballo, vuelve a {f6}.', 'A free pawn. When they hit the knight, go back to {f6}.', 'e4f6'],
  ], bad)
}
