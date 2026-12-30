// Lo que juega el rival tras 1.d4 Cf6 cuando no pone el peón en c4: Londres, Torre, e3, 2.Cc3, 2.Ag5 y las raras. Es igual con la India de Rey y
// con la Grünfeld (…g6 y …Ag7), así que las líneas y sus textos están una sola vez. 2.Cc3 d5 son posiciones del Rehusado: se juega lo mismo que en qgd.mjs.
const bad = { mistake: 0 }

/** Abreviaturas que usan estas líneas: van en `maker` detrás de las de cada guía. Las que se apoyan en otra, antes que ella. */
export const NO_C4 = [
  ['LL', 'LN e3 O-O'],
  ['LN', 'N Bf4 Bg7'],
  ['E3', 'N e3 Bg7'],
  ['N', 'd4 Nf6 Nf3 g6'],
  ['LG', 'LB e3 Bg7'],
  ['LB', 'd4 Nf6 Bf4 g6'],
  ['V', 'd4 Nf6 Nc3 d5'],
  ['T', 'd4 Nf6 Bg5 e6'],
  ['P', 'd4 Nf6 e3 g6'],
  ['D', 'd4 Nf6'],
]
export const NO_C4_GROUPS = [
  ['londres', 'El Londres: alfil a {f4}', 'The London: bishop to {f4}'],
  ['tranquilas', 'Sin {c4}: juega tranquilo', 'No {c4}: they play quietly'],
  ['cc3', 'Sin {c4}: caballo a {c3}', 'No {c4}: knight to {c3}'],
  ['ag5', 'Sin {c4}: alfil a {g5}', 'No {c4}: bishop to {g5}'],
  ['raras', 'Sin {c4}: segundas jugadas raras', 'No {c4}: rare second moves'],
]

/** `grunfeld`: contra 3.g3 sin c4 se juega …d5; en la India de Rey, …d6. */
export function notC4({ S }, { grunfeld = false } = {}) {
  // ── El Londres ──
  S('londres', 1, 'londres', 'El Londres, el más jugado', 'The London, the most common one', 'D', [
    ['Bf4', 'El Londres: el alfil sale y no juega {c4}. Lo verás muchísimo.', 'The London: the bishop comes out and there is no {c4}. You will see it a lot.', 'f4c7'],
    ['g6', 'Tu plan no cambia: alfil a {g7}.', 'Your plan does not change: bishop to {g7}.', 'f8g7'],
    ['e3', 'Su pirámide de peones.', 'Their pawn pyramid.', 'e3d4'],
    ['Bg7', 'En la gran diagonal.', 'On the long diagonal.'],
    ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
    ['O-O', 'Rey a salvo.', 'King safe.'],
    ['Be2', 'Prepara su enroque.', 'Getting ready to castle.'],
    ['d6', 'Le quitas {e5} al caballo.', 'You take {e5} away from the knight.', 'd6e5'],
    ['h3', 'Un hueco para su alfil en {h2}.', 'A hole for the bishop on {h2}.', 'f4h2'],
    ['c5', 'El golpe contra el Londres: peón y alfil contra {d4}.', 'The strike against the London: pawn and bishop against {d4}.', 'c5d4'],
    ['O-O', 'Enroca.', 'They castle.'],
    ['Nc6', 'Un atacante más contra {d4}.', 'One more attacker against {d4}.', 'c6d4'],
  ])
  S('lon-be2-oo', 2, 'londres', 'El Londres con {Be2} y enroque', 'The London with {Be2} and castling', 'LL Be2 d6', [
    ['O-O', 'No gasta un turno en {h3}.', 'No time spent on {h3}.'],
    ['c5', 'El mismo golpe.', 'The same strike.', 'c5d4'],
  ])
  S('lon-bd3', 1, 'londres', 'El Londres con {Bd3} y {c3}', 'The London with {Bd3} and {c3}', 'LL', [
    ['Bd3', 'Apunta a tu rey, pero {g6} le cierra el paso.', 'It aims at your king, but {g6} shuts the door.', 'd3g6'],
    ['d6', 'Vigilas {e5}.', 'You watch {e5}.', 'd6e5'],
    ['c3', 'Sostiene {d4}.', 'They support {d4}.', 'c3d4'],
    ['c5', 'Golpeas igual.', 'You strike all the same.', 'c5d4'],
    'O-O',
    ['Nc6', 'Y otro atacante.', 'And another attacker.', 'c6d4'],
  ])
  S('lon-bd3-nbd2', 1, 'londres', 'El Londres con {Bd3} y {Nbd2}', 'The London with {Bd3} and {Nbd2}', 'LL Bd3 d6', [
    ['Nbd2', 'Prepara {e4}.', 'They prepare {e4}.', 'd2e4'],
    ['c5', 'Golpeas {d4}: su caballo de {d2} tapa a la dama, que ya no lo cuida.', 'You hit {d4}: the {d2} knight blocks the queen, so it no longer helps.', 'c5d4'],
    'c3',
    ['Nc6', 'Aprietas más.', 'You press harder.', 'c6d4'],
  ])
  S('lon-bd3-oo', 1, 'londres', 'El Londres con {Bd3} y enroque', 'The London with {Bd3} and castling', 'LL Bd3 d6', [
    ['O-O', 'Enroca.', 'They castle.'],
    ['c5', 'El golpe de siempre.', 'The usual strike.', 'c5d4'],
  ])
  S('lon-bd3-h3', 2, 'londres', 'El Londres con {Bd3} y {h3}', 'The London with {Bd3} and {h3}', 'LL Bd3 d6', [
    ['h3', 'Guarda su alfil.', 'They look after the bishop.', 'f4h2'],
    ['c5', 'Y tú, a {d4}.', 'And you go for {d4}.', 'c5d4'],
  ])
  S('lon-bd3-c4', 3, 'londres', 'El Londres con {Bd3} y {c4} tarde', 'The London with {Bd3} and a late {c4}', 'LL Bd3 d6', [
    ['c4', 'Ahora sí pone el peón en {c4}.', 'Now the pawn does go to {c4}.', 'c4d5'],
    ['c5', 'Con el alfil en {f4}, tu golpe sigue siendo {c5}.', 'With the bishop on {f4}, your strike is still {c5}.', 'c5d4'],
  ])
  S('lon-nbd2', 1, 'londres', 'El Londres con {Nbd2} y {c3}', 'The London with {Nbd2} and {c3}', 'LL', [
    ['Nbd2', 'Apoya {e4}.', 'They support {e4}.', 'd2e4'],
    ['d6', 'Lo mismo.', 'The same.', 'd6e5'],
    ['c3', 'La pirámide completa.', 'The full pyramid.', 'c3d4'],
    ['c5', 'Golpe a la punta.', 'A strike at the tip.', 'c5d4'],
  ])
  S('lon-nbd2-bd3', 2, 'londres', 'El Londres con {Nbd2} y {Bd3}', 'The London with {Nbd2} and {Bd3}', 'LL Nbd2 d6', [
    ['Bd3', 'Otro orden.', 'Another order.', 'd3e4'],
    ['c5', 'Tú, igual.', 'You do the same.', 'c5d4'],
  ])
  S('lon-c3', 1, 'londres', 'El Londres con {c3}, y toma en {c5}', 'The London with {c3}, taking on {c5}', 'LL', [
    ['c3', 'Refuerza {d4} antes de que golpees.', 'They back up {d4} before you strike.', 'c3d4'],
    ['d6', 'Lo mismo.', 'The same.', 'd6e5'],
    'Bd3',
    ['c5', 'Golpeas.', 'You strike.', 'c5d4'],
    ['dxc5', 'Toma.', 'They take.', 'c5d6'],
    ['dxc5', 'Retomas: su pirámide ha perdido la punta y el centro queda abierto.', 'You take back: the pyramid has lost its tip and the centre is open.'],
  ])
  S('lon-c3-nbd2', 2, 'londres', 'El Londres con {c3} y {Nbd2}', 'The London with {c3} and {Nbd2}', 'LL c3 d6', [
    ['Nbd2', 'La misma casa de siempre.', 'The usual set-up.', 'd2e4'],
    ['c5', 'El mismo golpe.', 'The same strike.', 'c5d4'],
  ])
  S('lon-c3-be2', 2, 'londres', 'El Londres con {c3} y {Be2}', 'The London with {c3} and {Be2}', 'LL c3 d6', [
    ['Be2', 'Tranquilo.', 'Quiet.'],
    ['c5', 'Golpe a {d4}.', 'A strike at {d4}.', 'c5d4'],
  ])
  S('lon-c3-h3', 3, 'londres', 'El Londres con {c3} y {h3}', 'The London with {c3} and {h3}', 'LL c3 d6', [
    ['h3', 'Sin prisa.', 'In no hurry.', 'f4h2'],
    ['c5', 'Tú sí.', 'You are.', 'c5d4'],
  ])
  S('lon-h3', 2, 'londres', 'El Londres con {h3} pronto', 'The London with an early {h3}', 'LL', [
    ['h3', 'Casa para el alfil.', 'A home for the bishop.', 'f4h2'],
    ['d6', 'Primero {d6}; luego, {c5}.', 'First {d6}, then {c5}.', 'c7c5'],
  ])
  S('lon-c4', 2, 'londres', 'El Londres con {c4}', 'The London with {c4}', 'LL', [
    ['c4', 'Se arrepiente y ocupa más centro.', 'They change their mind and take more centre.', 'c4d5'],
    ['d6', 'Vigilas {e5}.', 'You watch {e5}.', 'd6e5'],
    'Nc3',
    ['c5', 'Con alfil en {f4}, golpea con {c5}.', 'With a bishop on {f4}, strike with {c5}.', 'c5d4'],
  ])
  S('lon-bc4', 3, 'londres', 'El Londres con {Bc4}', 'The London with {Bc4}', 'LL', [
    ['Bc4', 'Mira a {f7}, que tu torre y tu rey defienden.', 'It eyes {f7}, which your rook and king defend.', 'c4f7'],
    ['d6', 'Tus pasos.', 'Your steps.', 'd6e5'],
  ])
  S('lon-nc3', 2, 'londres', 'El Londres con {Nc3} tarde', 'The London with a late {Nc3}', 'LL', [
    ['Nc3', 'Quiere {e4}.', 'They want {e4}.', 'c3e4'],
    ['d5', 'La regla: sin {c4} y con caballo en {c3}, pon {d5} y no hay {e4}.', 'The rule: no {c4} and a knight on {c3}, so play {d5} and {e4} is off.', 'd5e4'],
    'Be2',
    ['c5', 'Y golpeas: su caballo tapa al peón c.', 'And you strike: the knight blocks the c-pawn.', 'c5d4'],
  ])
  S('ln-nc3', 2, 'londres', '{Bf4} y {Nc3} antes de {e3}', '{Bf4} and {Nc3} before {e3}', 'LN', [
    ['Nc3', 'Va a por {e4}.', 'They go for {e4}.', 'c3e4'],
    ['d5', 'Se lo impides.', 'You stop it.', 'd5e4'],
    'e3',
    ['O-O', 'Rey a salvo.', 'King safe.'],
    'Bd3',
    ['c5', 'Y el golpe.', 'And the strike.', 'c5d4'],
  ])
  S('ln-nc3-nb5', 3, 'londres', '{Bf4}, {Nc3} y salta a {b5}', '{Bf4}, {Nc3} and a jump to {b5}', 'LN Nc3 d5', [
    ['Nb5', 'Alfil y caballo contra {c7}.', 'Bishop and knight against {c7}.', 'b5c7'],
    ['Na6', 'Lo defiendes y no pasa nada: luego {c6} echará al caballo.', 'You defend it and all is well: {c6} will kick the knight next.', 'a6c7'],
  ])
  S('ln-c3', 2, 'londres', 'El Londres con {c3} antes de {e3}', 'The London with {c3} before {e3}', 'LN', [
    ['c3', 'Otro orden.', 'Another order.', 'c3d4'],
    ['O-O', 'Enrocas.', 'You castle.'],
    'Nbd2',
    ['d6', 'Y frenas {e5}.', 'And you hold back {e5}.', 'd6e5'],
  ])
  S('ln-h3', 3, 'londres', 'El Londres con {h3} antes de {e3}', 'The London with {h3} before {e3}', 'LN', [
    ['h3', 'Muy prudente.', 'Very cautious.', 'f4h2'],
    ['O-O', 'Enrocas.', 'You castle.'],
  ])
  S('ln-nbd2', 3, 'londres', 'El Londres con {Nbd2} antes de {e3}', 'The London with {Nbd2} before {e3}', 'LN', [
    ['Nbd2', 'Prepara {e4}.', 'They prepare {e4}.', 'd2e4'],
    ['O-O', 'Enrocas. {d6} viene después.', 'You castle. {d6} comes next.', 'd7d6'],
  ])
  S('lg-bd3', 1, 'londres', 'El Londres: alfil a {d3} antes que el caballo', 'The London: bishop to {d3} before the knight', 'LG', [
    ['Bd3', 'Ya apunta a {g6}.', 'It already aims at {g6}.', 'd3g6'],
    ['O-O', 'No temas: {g6} aguanta.', 'Do not worry: {g6} holds.'],
    'Nf3',
    ['d6', 'Los mismos pasos.', 'The same steps.', 'd6e5'],
  ])
  S('lg-bd3-c3', 2, 'londres', 'El Londres: {Bd3} y {c3}', 'The London: {Bd3} and {c3}', 'LG Bd3 O-O', [
    ['c3', 'La pirámide.', 'The pyramid.', 'c3d4'],
    ['d6', 'Y luego {c5}.', 'And then {c5}.', 'c7c5'],
  ])
  S('lg-be2', 3, 'londres', 'El Londres: {Be2} antes que el caballo', 'The London: {Be2} before the knight', 'LG', [
    ['Be2', 'Modesto.', 'Modest.'],
    ['O-O', 'Enrocas.', 'You castle.'],
  ])
  S('lg-c3', 1, 'londres', 'El Londres: {c3} antes que el caballo', 'The London: {c3} before the knight', 'LG', [
    ['c3', 'La pirámide, sin prisa.', 'The pyramid, in no hurry.', 'c3d4'],
    ['O-O', 'Enrocas.', 'You castle.'],
    'Nf3',
    ['d6', 'Tus pasos.', 'Your steps.', 'd6e5'],
  ])
  S('lg-c3-bd3', 3, 'londres', 'El Londres: {c3} y {Bd3}', 'The London: {c3} and {Bd3}', 'LG c3 O-O', [
    ['Bd3', 'Otro orden más.', 'Yet another order.', 'd3g6'],
    ['d6', 'Tú, igual.', 'You do the same.', 'd6e5'],
  ])
  S('lg-h3', 2, 'londres', 'El Londres: {h3} antes que el caballo', 'The London: {h3} before the knight', 'LG', [
    ['h3', 'Protege su alfil de {Nh5}.', 'It keeps the bishop safe from {Nh5}.', 'f4h2'],
    ['O-O', 'Enrocas.', 'You castle.'],
  ])
  S('lg-nd2', 2, 'londres', 'El Londres: {Nd2} antes que el otro caballo', 'The London: {Nd2} before the other knight', 'LG', [
    ['Nd2', 'Apoya {e4}.', 'They support {e4}.', 'd2e4'],
    ['O-O', 'Enrocas. {d6} viene enseguida.', 'You castle. {d6} comes right after.', 'd7d6'],
  ])
  S('lg-nc3', 1, 'londres', '{Bf4}, {e3} y {Nc3}', '{Bf4}, {e3} and {Nc3}', 'LG', [
    ['Nc3', 'Quiere {e4}.', 'They want {e4}.', 'c3e4'],
    ['d5', 'La regla: caballo en {c3} sin {c4}, tú {d5}.', 'The rule: knight on {c3} and no {c4}, you play {d5}.', 'd5e4'],
    'Nf3',
    ['O-O', 'Rey a salvo. Después, {c5}.', 'King safe. {c5} comes next.', 'c7c5'],
  ])
  S('lg-be5', 3, 'londres', 'El Londres: el alfil se mete en {e5}', 'The London: the bishop goes to {e5}', 'LG', [
    ['Be5', 'Se planta en el centro muy pronto.', 'It lands in the centre very early.', 'e5f6'],
    ['O-O', 'Ni caso. {d6} lo echará.', 'Ignore it. {d6} will kick it.', 'd7d6'],
  ])
  S('lb-nc3', 1, 'londres', '{Bf4} y {Nc3}: cuidado con {Nb5}', '{Bf4} and {Nc3}: beware {Nb5}', 'LB', [
    ['Nc3', 'Un Londres agresivo: quiere {e4}, o saltar a {b5}.', 'An aggressive London: they want {e4}, or a jump to {b5}.', 'c3b5'],
    ['d5', 'Paras {e4}.', 'You stop {e4}.', 'd5e4'],
    'e3',
    ['Bg7', 'Sigues con lo tuyo.', 'You carry on.'],
    ['Nb5', 'Ataca {c7} con dos piezas.', 'They hit {c7} with two pieces.', 'b5c7'],
    ['Na6', 'La defensa: el caballo cubre {c7}.', 'The defence: your knight covers {c7}.', 'a6c7'],
    'c3',
    ['O-O', 'Rey a salvo. Luego {c6} echa al caballo.', 'King safe. Then {c6} kicks the knight.', 'c7c6'],
  ])
  S('lb-nc3-bd3', 3, 'londres', '{Bf4}, {Nc3} y {Bd3}', '{Bf4}, {Nc3} and {Bd3}', 'LB Nc3 d5 e3 Bg7', [
    ['Bd3', 'Desarrolla mirando a {g6}.', 'They develop, eyeing {g6}.', 'd3g6'],
    ['O-O', 'Enrocas.', 'You castle.'],
  ])
  S('lb-nc3-nb5', 2, 'londres', '{Bf4}, {Nc3} y {Nb5} enseguida', '{Bf4}, {Nc3} and {Nb5} at once', 'LB Nc3 d5', [
    ['Nb5', 'Va directo a {c7}.', 'Straight for {c7}.', 'b5c7'],
    ['Na6', 'La misma defensa.', 'The same defence.', 'a6c7'],
  ])
  S('lb-nc3-nf3', 2, 'londres', '{Bf4}, {Nc3} y {Nf3}', '{Bf4}, {Nc3} and {Nf3}', 'LB Nc3 d5', [
    ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
    ['Bg7', 'Tus pasos.', 'Your steps.'],
  ])
  S('lb-nc3-qd2', 2, 'londres', '{Bf4}, {Nc3} y {Qd2}', '{Bf4}, {Nc3} and {Qd2}', 'LB Nc3 d5', [
    ['Qd2', 'Prepara {Bh6} y el enroque largo.', 'They prepare {Bh6} and long castling.', 'f4h6'],
    ['Bg7', 'Tranquilo: cambiar los alfiles no basta para hacerte daño.', 'Stay calm: trading bishops is not enough to hurt you.'],
  ])
  S('lb-nc3-f3', 3, 'londres', '{Bf4}, {Nc3} y {f3}', '{Bf4}, {Nc3} and {f3}', 'LB Nc3 d5', [
    ['f3', 'Insiste en {e4}.', 'They insist on {e4}.', 'f3e4'],
    ['Bg7', 'Tranquilo: {d5} aguanta.', 'Stay calm: {d5} holds.'],
  ])
  S('lb-nc3-e4', 3, 'londres', '{Bf4}, {Nc3} y ofrece {e4}', '{Bf4}, {Nc3} and offers {e4}', 'LB Nc3 d5', [
    ['e4', 'Lo avanza aunque tú lo vigilas.', 'They push it even though you guard it.', 'e4d5'],
    ['dxe4', 'Tómalo.', 'Take it.', 'e4d3'],
  ])

  // ── Torre: 2.Cf3 g6 3.Ag5 ──
  S('torre', 1, 'ag5', 'El ataque Torre: {Nf3} y {Bg5}', 'The Torre Attack: {Nf3} and {Bg5}', 'D', [
    ['Nf3', 'Aún no enseña su plan.', 'They do not show their plan yet.', 'f3e5'],
    ['g6', 'Tú sí sabes el tuyo.', 'You already know yours.', 'f8g7'],
    ['Bg5', 'El ataque Torre: mira a tu caballo.', 'The Torre Attack: it eyes your knight.', 'g5f6'],
    ['Bg7', 'Defiendes a {f6} sacando pieza.', 'You defend {f6} while developing.', 'g7f6'],
    ['Nbd2', 'Prepara {e4}.', 'They prepare {e4}.', 'd2e4'],
    ['O-O', 'Rey a salvo.', 'King safe.'],
    'e3',
    ['d6', 'Preparas {e5}.', 'You prepare {e5}.', 'e7e5'],
    'Be2',
    ['Nbd7', 'Apoya {e5} y a tu caballo de {f6}.', 'It supports {e5} and your {f6} knight.', 'd7e5'],
    'O-O',
    ['e5', 'Tu golpe: con el alfil lejos de {f4}, {e5} se puede.', 'Your strike: with the bishop away from {f4}, {e5} is possible.', 'e5d4'],
  ])
  S('torre-e4', 2, 'ag5', 'La Torre con {e4}', 'The Torre with {e4}', 'N Bg5 Bg7 Nbd2 O-O', [
    ['e4', 'Ocupa el centro.', 'They take the centre.', 'e4e5'],
    ['d6', 'Frenas {e5}.', 'You stop {e5}.', 'd6e5'],
  ])
  S('torre-c3', 3, 'ag5', 'La Torre con {Nbd2} y {c3}', 'The Torre with {Nbd2} and {c3}', 'N Bg5 Bg7 Nbd2 O-O', [
    ['c3', 'Sostiene {d4}.', 'They support {d4}.', 'c3d4'],
    ['d6', 'Los mismos pasos.', 'The same steps.', 'e7e5'],
  ])
  S('torre-e3', 1, 'ag5', 'La Torre con {e3} y {Bd3}', 'The Torre with {e3} and {Bd3}', 'N Bg5 Bg7', [
    ['e3', 'La versión tranquila.', 'The quiet version.', 'e3d4'],
    ['O-O', 'Enrocas.', 'You castle.'],
    ['Bd3', 'Mira a {g6}.', 'It eyes {g6}.', 'd3g6'],
    ['d6', 'Preparas {Nbd7} y {e5}.', 'You prepare {Nbd7} and {e5}.', 'e7e5'],
  ])
  S('torre-e3-be2', 3, 'ag5', 'La Torre con {e3} y {Be2}', 'The Torre with {e3} and {Be2}', 'N Bg5 Bg7 e3 O-O', [
    ['Be2', 'Modesto.', 'Modest.'],
    ['d6', 'Tú, igual.', 'You do the same.', 'e7e5'],
  ])
  S('torre-e3-c3', 3, 'ag5', 'La Torre con {e3} y {c3}', 'The Torre with {e3} and {c3}', 'N Bg5 Bg7 e3 O-O', [
    ['c3', 'Todo cerrado.', 'Everything locked.', 'c3d4'],
    ['d6', 'Tú, a preparar {e5}.', 'You prepare {e5}.', 'e7e5'],
  ])
  S('torre-e3-nbd2', 2, 'ag5', 'La Torre con {e3} y {Nbd2}', 'The Torre with {e3} and {Nbd2}', 'N Bg5 Bg7 e3 O-O', [
    ['Nbd2', 'Otro orden.', 'Another order.', 'd2e4'],
    ['d6', 'Los mismos pasos.', 'The same steps.', 'e7e5'],
  ])
  S('torre-bxf6', 1, 'ag5', 'La Torre y cambia en {f6}', 'The Torre, trading on {f6}', 'N Bg5 Bg7', [
    ['Bxf6', 'Te da el alfil por el caballo.', 'They give the bishop for the knight.'],
    ['Bxf6', 'Retomas con el alfil: sigue en la gran diagonal.', 'You take back with the bishop: it stays on the long diagonal.', 'f6d4'],
    'e4',
    ['d6', 'Frenas {e5}. Tienes los dos alfiles.', 'You stop {e5}. You have both bishops.', 'd6e5'],
  ])
  S('torre-bxf6-e3', 3, 'ag5', 'La Torre, cambia y juega {e3}', 'The Torre, trading and {e3}', 'N Bg5 Bg7 Bxf6 Bxf6', [
    ['e3', 'Sostiene {d4}.', 'They support {d4}.', 'e3d4'],
    ['d6', 'Tus pasos: enroque y {e5}.', 'Your steps: castling and {e5}.', 'e7e5'],
  ])
  S('torre-bxf6-nc3', 3, 'ag5', 'La Torre, cambia y saca {Nc3}', 'The Torre, trading and {Nc3}', 'N Bg5 Bg7 Bxf6 Bxf6', [
    ['Nc3', 'Quiere {e4}.', 'They want {e4}.', 'c3e4'],
    ['d5', 'La regla de {Nc3}: tú {d5}.', 'The {Nc3} rule: you play {d5}.', 'd5e4'],
  ])
  S('torre-nc3', 2, 'ag5', '{Nf3}, {Bg5} y {Nc3}', '{Nf3}, {Bg5} and {Nc3}', 'N Bg5 Bg7', [
    ['Nc3', 'Quiere {e4}.', 'They want {e4}.', 'c3e4'],
    ['d5', 'Se lo impides.', 'You stop it.', 'd5e4'],
    'e3',
    ['O-O', 'Rey a salvo.', 'King safe.'],
  ])
  S('torre-c3-pronto', 3, 'ag5', 'La Torre con {c3} pronto', 'The Torre with an early {c3}', 'N Bg5 Bg7', [
    ['c3', 'Refuerza {d4}.', 'They back up {d4}.', 'c3d4'],
    ['O-O', 'Enrocas.', 'You castle.'],
  ])

  // ── 2.Ag5: Trompowsky ──
  S('trompo', 1, 'ag5', 'La Trompowsky: {Bg5} en la segunda', 'The Trompowsky: {Bg5} on move two', 'D', [
    ['Bg5', 'Quiere cambiar tu caballo y estropearte los peones.', 'They want to take your knight and spoil your pawns.', 'g5f6'],
    ['e6', 'La única vez que no juegas {g6} al principio: si cambia, retomas con la dama.', 'The one time you do not start with {g6}: if they trade, the queen takes back.', 'd8f6'],
    ['e4', 'Todo el centro.', 'The whole centre.', 'e4e5'],
    ['h6', 'Le preguntas al alfil.', 'You ask the bishop.', 'h6g5'],
    ['Bxf6', 'Cambia.', 'They trade.'],
    ['Qxf6', 'Tienes los dos alfiles y ninguna debilidad.', 'You have both bishops and no weaknesses.', 'f6d4'],
    'Nc3',
    ['d6', 'Paras {e5}, que atacaría a tu dama.', 'You stop {e5}, which would hit your queen.', 'd6e5'],
    'Qd2',
    ['Nd7', 'Sacas pieza y preparas {e5}.', 'You develop and prepare {e5}.', 'd7e5'],
  ])
  S('trompo-nf3', 2, 'ag5', 'La Trompowsky con {e4} y {Nf3}', 'The Trompowsky with {e4} and {Nf3}', 'T e4 h6 Bxf6 Qxf6', [
    ['Nf3', 'Prepara {e5}.', 'They prepare {e5}.', 'f3e5'],
    ['d6', 'Se lo impides.', 'You stop it.', 'd6e5'],
  ])
  S('trompo-bh4', 1, 'ag5', 'La Trompowsky: guarda el alfil y pierde {e4}', 'The Trompowsky: keeps the bishop and drops {e4}', 'T e4 h6', [
    ['Bh4', 'No quiere cambiar.', 'They do not want to trade.', 'h4f6'],
    ['g5', 'Rompes la clavada.', 'You break the pin.', 'g5h4'],
    'Bg3',
    ['Nxe4', 'Y el peón de {e4} es tuyo.', 'And the {e4} pawn is yours.', 'e4g3'],
  ], bad)
  S('trompo-e5', 3, 'ag5', 'La Trompowsky con {e5}: error', 'The Trompowsky with {e5}: a mistake', 'T e4 h6', [
    ['e5', 'Ataca tu caballo en vez de mover el alfil.', 'They hit your knight instead of moving the bishop.', 'e5f6'],
    ['hxg5', 'Te quedas con el alfil.', 'You take the bishop.'],
    'exf6',
    ['Qxf6', 'Recuperas: una pieza de más.', 'You take back: a piece up.', 'f6d4'],
  ], bad)
  S('trompo-e3', 1, 'ag5', 'La Trompowsky con {e3}', 'The Trompowsky with {e3}', 'T', [
    ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
    ['c5', 'Golpeas {d4}: con {e3}, su alfil está lejos de casa y {b2} queda solo.', 'You hit {d4}: after {e3} the bishop is far from home, and {b2} is left alone.', 'c5d4'],
    'Nf3',
    ['h6', 'Preguntas al alfil.', 'You ask the bishop.', 'h6g5'],
    'Bh4',
    ['cxd4', 'Cambias.', 'You trade.'],
    'exd4',
    ['Be7', 'Quitas la clavada y preparas el enroque.', 'You break the pin and get ready to castle.', 'e7f6'],
  ])
  S('trompo-e3-c3', 3, 'ag5', 'La Trompowsky con {e3} y {c3}', 'The Trompowsky with {e3} and {c3}', 'T e3 c5', [
    ['c3', 'Sostiene {d4}.', 'They support {d4}.', 'c3d4'],
    ['h6', 'Preguntas al alfil.', 'You ask the bishop.', 'h6g5'],
  ])
  S('trompo-bxf6', 1, 'ag5', 'La Trompowsky y cambia enseguida', 'The Trompowsky, trading at once', 'T', [
    ['Bxf6', 'Cambia ya.', 'They trade at once.'],
    ['Qxf6', 'Con la dama: tus peones siguen sanos y tienes los dos alfiles.', 'With the queen: healthy pawns and both bishops.', 'f6d4'],
    'e4',
    ['d6', 'Paras {e5}.', 'You stop {e5}.', 'd6e5'],
  ])
  S('trompo-bxf6-nf3', 2, 'ag5', 'La Trompowsky, cambia y {Nf3}', 'The Trompowsky, trading and {Nf3}', 'T Bxf6 Qxf6', [
    ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
    ['d6', 'Lo mismo: {e5} será para ti.', 'The same: {e5} will be yours.', 'd6e5'],
  ])
  S('trompo-bxf6-e3', 2, 'ag5', 'La Trompowsky, cambia y {e3}', 'The Trompowsky, trading and {e3}', 'T Bxf6 Qxf6', [
    ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
    ['d6', 'Preparas {e5}.', 'You prepare {e5}.', 'e6e5'],
  ])
  S('trompo-tnf3', 1, 'ag5', 'La Trompowsky con {Nf3}', 'The Trompowsky with {Nf3}', 'T', [
    ['Nf3', 'Saca pieza.', 'They develop.', 'f3e5'],
    ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
    'c3',
    ['h6', 'Preguntas al alfil.', 'You ask the bishop.', 'h6g5'],
  ])
  S('trompo-nc3', 2, 'ag5', 'La Trompowsky con {Nc3}', 'The Trompowsky with {Nc3}', 'T', [
    ['Nc3', 'Quiere {e4}.', 'They want {e4}.', 'c3e4'],
    ['d5', 'La regla: tú {d5}. Sigue como en el Rehusado.', 'The rule: you play {d5}. It goes on as in the Queen’s Gambit Declined.', 'd5e4'],
  ])
  S('trompo-c4', 3, 'ag5', 'La Trompowsky con {c4}', 'The Trompowsky with {c4}', 'T', [
    ['c4', 'Ahora sí, {c4}.', 'Now {c4} does come.', 'c4d5'],
    ['h6', 'Preguntas al alfil.', 'You ask the bishop.', 'h6g5'],
  ])

  // ── 2.Cc3: lo mismo que en el Rehusado ──
  S('nc3-bf4', 1, 'cc3', 'Caballo a {c3} y alfil a {f4}', 'Knight to {c3} and bishop to {f4}', 'D', [
    ['Nc3', 'Va a por {e4} en la próxima.', 'They want {e4} next move.', 'c3e4'],
    ['d5', 'La regla: caballo en {c3} sin {c4}, tú {d5}.', 'The rule: knight on {c3} and no {c4}, you play {d5}.', 'd5e4'],
    ['Bf4', 'Un Londres con prisa: apunta a {c7}.', 'A London in a hurry: it aims at {c7}.', 'f4c7'],
    ['a6', 'Sin {b5}, su ataque se queda sin gasolina.', 'Without {b5}, the attack runs out of fuel.', 'a6b5'],
    'e3',
    ['e6', 'Defiendes {d5} y sacas el alfil. Aquí juegas como en el Rehusado.', 'You defend {d5} and free the bishop. Here you play as in the Queen’s Gambit Declined.', 'f8d6'],
  ])
  S('nc3-bf4-nf3', 2, 'cc3', '{Nc3}, {Bf4} y {Nf3}', '{Nc3}, {Bf4} and {Nf3}', 'V Bf4 a6', [
    ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
    ['e6', 'Los mismos pasos.', 'The same steps.', 'f8d6'],
  ])
  S('nc3-e4', 1, 'cc3', '{Nc3} y un gambito con {e4}', '{Nc3} and a gambit with {e4}', 'V', [
    ['e4', 'Ofrece un peón para atacar.', 'They offer a pawn to attack.', 'e4d5'],
    ['dxe4', 'Tómalo.', 'Take it.', 'e4d3'],
    ['f3', 'Ofrece otro cambio para abrir líneas.', 'They offer another trade to open lines.', 'f3e4'],
    ['exf3', 'Acepta también.', 'Accept that too.'],
    ['Nxf3', 'Saca pieza a cambio.', 'They develop in return.', 'f3e5'],
    ['e6', 'Cierra puertas: alfil a {e7} y enroque. El peón de más es tuyo.', 'Shut the doors: bishop to {e7} and castling. The extra pawn is yours.', 'f8e7'],
  ])
  S('nc3-e4-qxf3', 2, 'cc3', 'El gambito con {e4} y la dama: error', 'The {e4} gambit with the queen: a mistake', 'V e4 dxe4 f3 exf3', [
    ['Qxf3', 'Abandona {d4}.', 'They abandon {d4}.', 'f3b7'],
    ['Qxd4', 'Dos peones de más.', 'You are two pawns up.', 'd4d1'],
  ], bad)
  S('nc3-e4-bg5', 3, 'cc3', 'El gambito con {e4} y clava', 'The {e4} gambit and a pin', 'V e4 dxe4', [
    ['Bg5', 'Quita al defensor de {e4}.', 'They go after the defender of {e4}.', 'g5f6'],
    ['Bf5', 'Otro defensor.', 'One more defender.', 'f5e4'],
  ])
  S('nc3-bg5', 1, 'cc3', 'Caballo a {c3} y {Bg5}', 'Knight to {c3} and {Bg5}', 'V', [
    ['Bg5', 'Va contra el caballo que frena {e4}.', 'They go for the knight that stops {e4}.', 'g5f6'],
    ['e6', 'Refuerzas {d5}.', 'You back up {d5}.', 'e6d5'],
    'e3',
    ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
    'Nf3',
    ['O-O', 'Rey a salvo. Luego {c5}.', 'King safe. Then {c5}.', 'c7c5'],
  ], { also: { 'V Bg5 e6 e3 Be7 Nf3': ['h6'] } }) // como las guías con …e6
  S('nc3-bg5-e4', 2, 'cc3', '{Nc3}, {Bg5} y {e4}', '{Nc3}, {Bg5} and {e4}', 'V Bg5 e6', [
    ['e4', 'Avanza.', 'They push.', 'e4d5'],
    ['dxe4', 'Tomas.', 'You take.', 'e4d3'],
    'Nxe4',
    ['Be7', 'Quitas la clavada. Sólido y sin problemas.', 'You break the pin. Solid, with no worries.', 'e7f6'],
  ])
  S('nc3-bg5-nf3', 3, 'cc3', '{Nc3}, {Bg5} y {Nf3}', '{Nc3}, {Bg5} and {Nf3}', 'V Bg5 e6', [
    ['Nf3', 'Natural.', 'Natural.', 'f3e5'],
    ['Be7', 'Los mismos pasos.', 'The same steps.', 'e7f6'],
  ])
  S('nc3-bg5-bxf6', 3, 'cc3', '{Nc3}, {Bg5} y cambia', '{Nc3}, {Bg5} and trades', 'V Bg5 e6', [
    ['Bxf6', 'Te da el alfil.', 'They give you the bishop.'],
    ['Qxf6', 'Retomas sacando la dama.', 'You take back and bring the queen.', 'f6d4'],
  ])
  S('nc3-nf3', 1, 'cc3', 'Los dos caballos', 'Both knights', 'V', [
    ['Nf3', 'Los caballos antes que el peón c.', 'Knights before the c-pawn.', 'f3e5'],
    ['e6', 'Defiendes {d5}.', 'You defend {d5}.', 'f8e7'],
    'Bg5',
    ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
  ])
  S('nc3-nf3-bf4', 2, 'cc3', 'Los dos caballos y {Bf4}', 'Both knights and {Bf4}', 'V Nf3 e6', [
    ['Bf4', 'Mira a {c7}, con {Nb5} en la cabeza.', 'It eyes {c7}, with {Nb5} in mind.', 'f4c7'],
    ['a6', 'Le quitas {b5}.', 'You take {b5} away.', 'a6b5'],
  ])
  S('nc3-nf3-e3', 2, 'cc3', 'Los dos caballos y {e3}', 'Both knights and {e3}', 'V Nf3 e6', [
    ['e3', 'Se encierra.', 'They shut themselves in.', 'e3d4'],
    ['c5', 'Golpeas {d4}: su peón c no puede ayudar.', 'You hit {d4}: the c-pawn cannot help.', 'c5d4'],
  ])
  S('nc3-e3', 3, 'cc3', 'Caballo a {c3} y {e3}', 'Knight to {c3} and {e3}', 'V', [
    ['e3', 'Se encierra solo.', 'They shut themselves in.', 'e3d4'],
    ['e6', 'Tus pasos. Luego, {c5}.', 'Your steps. Then {c5}.', 'c7c5'],
  ])
  S('nc3-f3', 3, 'cc3', 'Caballo a {c3} y {f3}', 'Knight to {c3} and {f3}', 'V', [
    ['f3', 'Prepara {e4}.', 'They prepare {e4}.', 'f3e4'],
    ['c5', 'Golpeas el centro primero.', 'You hit the centre first.', 'c5d4'],
  ])
  S('n-nc3-bf4', 1, 'cc3', '{Nf3} y {Nc3}, y luego {Bf4}', '{Nf3} and {Nc3}, then {Bf4}', 'N', [
    ['Nc3', 'Quiere {e4}.', 'They want {e4}.', 'c3e4'],
    ['d5', 'La regla: tú {d5}.', 'The rule: you play {d5}.', 'd5e4'],
    'Bf4',
    ['Bg7', 'Tu alfil, a su sitio.', 'Your bishop goes home.'],
  ])
  S('n-nc3-bg5', 2, 'cc3', '{Nf3} y {Nc3}, y luego {Bg5}', '{Nf3} and {Nc3}, then {Bg5}', 'N Nc3 d5', [
    ['Bg5', 'Contra tu caballo.', 'Against your knight.', 'g5f6'],
    ['Bg7', 'Lo defiendes.', 'You defend it.', 'g7f6'],
  ])
  S('n-nc3-e3', 2, 'cc3', '{Nf3} y {Nc3}, y luego {e3}', '{Nf3} and {Nc3}, then {e3}', 'N Nc3 d5', [
    ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
    ['Bg7', 'Tus pasos: enroque y {c5}.', 'Your steps: castling and {c5}.', 'c7c5'],
  ])
  S('n-nc3-g3', 3, 'cc3', '{Nf3} y {Nc3}, y luego {g3}', '{Nf3} and {Nc3}, then {g3}', 'N Nc3 d5', [
    ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
    ['Bg7', 'Los dos alfiles, frente a frente.', 'The two bishops, face to face.'],
  ])
  S('n-nc3-ne5', 3, 'cc3', '{Nf3}, {Nc3} y salta a {e5}', '{Nf3}, {Nc3} and a jump to {e5}', 'N Nc3 d5', [
    ['Ne5', 'Salta muy pronto.', 'A very early jump.', 'e5f7'],
    ['Bg7', 'Sin miedo: enrocas y luego lo echas o lo cambias.', 'No fear: castle, then kick it or trade it.'],
  ])

  // ── 2.e3 y 2.Cf3 con e3 ──
  S('e3-colle', 1, 'tranquilas', '{Nf3}, {e3} y {Bd3}, sin {c4}', '{Nf3}, {e3} and {Bd3}, without {c4}', 'N', [
    ['e3', 'Encierra a su alfil de {c1}.', 'It shuts in the {c1} bishop.', 'e3d4'],
    ['Bg7', 'Tu alfil, en la gran diagonal.', 'Your bishop, on the long diagonal.'],
    ['Bd3', 'Mira a {g6}.', 'It eyes {g6}.', 'd3g6'],
    ['O-O', 'Rey a salvo.', 'King safe.'],
    'O-O',
    ['d6', 'Contra los que juegan tranquilo: {Nbd7} y {e5}.', 'Against quiet players: {Nbd7} and {e5}.', 'e7e5'],
    ['Nbd2', 'Prepara {e4}.', 'They prepare {e4}.', 'd2e4'],
    ['Nbd7', 'Apoyas {e5}.', 'You support {e5}.', 'd7e5'],
    'e4',
    ['e5', 'Tu peón también llega al centro.', 'Your pawn reaches the centre too.', 'e5d4'],
  ])
  S('e3-colle-c4', 2, 'tranquilas', '{Nf3}, {e3}, {Bd3} y {c4} tarde', '{Nf3}, {e3}, {Bd3} and a late {c4}', 'E3 Bd3 O-O O-O d6', [
    ['c4', 'Gana sitio.', 'They gain space.', 'c4d5'],
    ['Nbd7', 'El mismo plan.', 'The same plan.', 'd7e5'],
    'Nc3',
    ['e5', 'Y el mismo golpe.', 'And the same strike.', 'e5d4'],
  ])
  S('e3-colle-c3', 2, 'tranquilas', '{Nf3}, {e3}, {Bd3} y {c3}', '{Nf3}, {e3}, {Bd3} and {c3}', 'E3 Bd3 O-O O-O d6', [
    ['c3', 'Muro en {d4}.', 'A wall on {d4}.', 'c3d4'],
    ['Nbd7', 'Preparas {e5}.', 'You prepare {e5}.', 'd7e5'],
  ])
  S('e3-colle-b3', 3, 'tranquilas', '{Nf3}, {e3}, {Bd3} y {b3}', '{Nf3}, {e3}, {Bd3} and {b3}', 'E3 Bd3 O-O O-O d6', [
    ['b3', 'Su otro alfil irá a {b2}, frente al tuyo.', 'The other bishop goes to {b2}, facing yours.', 'c1b2'],
    ['Nbd7', 'Con {e5} se la cierras.', 'With {e5} you shut that diagonal.', 'd7e5'],
  ])
  S('e3-colle-nbd2', 2, 'tranquilas', '{Nf3}, {e3} y {Nbd2} sin enrocar', '{Nf3}, {e3} and {Nbd2} without castling', 'E3 Bd3 O-O', [
    ['Nbd2', 'Va a por {e4}.', 'They go for {e4}.', 'd2e4'],
    ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
  ])
  S('e3-colle-b3-pronto', 3, 'tranquilas', '{Nf3}, {e3} y {b3} sin enrocar', '{Nf3}, {e3} and {b3} without castling', 'E3 Bd3 O-O', [
    ['b3', 'Prepara {Bb2}.', 'They prepare {Bb2}.', 'c1b2'],
    ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
  ])
  S('e3-colle-c3-pronto', 3, 'tranquilas', '{Nf3}, {e3} y {c3} sin enrocar', '{Nf3}, {e3} and {c3} without castling', 'E3 Bd3 O-O', [
    ['c3', 'Muro.', 'A wall.', 'c3d4'],
    ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
  ])
  S('e3-colle-nc3', 3, 'tranquilas', '{Nf3}, {e3}, {Bd3} y {Nc3}', '{Nf3}, {e3}, {Bd3} and {Nc3}', 'E3 Bd3 O-O', [
    ['Nc3', 'Quiere {e4}.', 'They want {e4}.', 'c3e4'],
    ['d5', 'La regla de {Nc3}.', 'The {Nc3} rule.', 'd5e4'],
  ])
  S('e3-be2', 1, 'tranquilas', '{Nf3}, {e3} y {Be2}', '{Nf3}, {e3} and {Be2}', 'E3', [
    ['Be2', 'Más modesto.', 'More modest.'],
    ['O-O', 'Enrocas.', 'You castle.'],
    'O-O',
    ['d6', 'El mismo plan.', 'The same plan.', 'e7e5'],
    'Nbd2',
    ['Nbd7', 'Y {e5} viene.', 'And {e5} is coming.', 'd7e5'],
  ])
  S('e3-nc3', 2, 'tranquilas', '{Nf3}, {e3} y {Nc3}', '{Nf3}, {e3} and {Nc3}', 'E3', [
    ['Nc3', 'Quiere {e4}.', 'They want {e4}.', 'c3e4'],
    ['d5', 'La regla de {Nc3}: tú {d5}.', 'The {Nc3} rule: you play {d5}.', 'd5e4'],
  ])
  S('e3-nbd2', 3, 'tranquilas', '{Nf3}, {e3} y {Nbd2}', '{Nf3}, {e3} and {Nbd2}', 'E3', [
    ['Nbd2', 'Prepara {e4}.', 'They prepare {e4}.', 'd2e4'],
    ['O-O', 'Enrocas.', 'You castle.'],
  ])
  S('e3-b3', 2, 'tranquilas', '{Nf3}, {e3} y {b3}', '{Nf3}, {e3} and {b3}', 'E3', [
    ['b3', 'Quiere {Bb2}.', 'They want {Bb2}.', 'c1b2'],
    ['O-O', 'Enrocas.', 'You castle.'],
    'Bb2',
    ['d6', 'Y prepararás {e5}, que le cierra la diagonal.', 'Next you prepare {e5}, which shuts that diagonal.', 'e7e5'],
  ])
  S('e3-c3', 3, 'tranquilas', '{Nf3}, {e3} y {c3}', '{Nf3}, {e3} and {c3}', 'E3', [
    ['c3', 'Muro.', 'A wall.', 'c3d4'],
    ['O-O', 'Enrocas.', 'You castle.'],
  ])
  S('p-bd3-f4', 1, 'tranquilas', 'El Muro de Piedra: {e3}, {Bd3} y {f4}', 'The Stonewall: {e3}, {Bd3} and {f4}', 'D', [
    ['e3', 'Muy modesto: su alfil de {c1} se queda encerrado.', 'Very modest: the {c1} bishop is shut in.', 'e3d4'],
    ['g6', 'Tu plan de siempre.', 'Your usual plan.', 'f8g7'],
    ['Bd3', 'Mira a {g6}.', 'It eyes {g6}.', 'd3g6'],
    ['Bg7', 'El alfil, a su casa.', 'The bishop goes home.'],
    ['f4', 'El Muro de Piedra: quiere {Nf3}, {Ne5} y atacar a tu rey.', 'The Stonewall: they want {Nf3}, {Ne5} and an attack on your king.', 'f4e5'],
    ['d6', 'Le quitas {e5}: su ataque se queda sin caballo.', 'You take {e5} away: the attack loses its knight.', 'd6e5'],
    'Nf3',
    ['O-O', 'Rey a salvo. Luego {c5}.', 'King safe. Then {c5}.', 'c7c5'],
  ])
  S('p-bd3-nd2', 2, 'tranquilas', '{e3}, {Bd3} y {Nd2}', '{e3}, {Bd3} and {Nd2}', 'P Bd3 Bg7', [
    ['Nd2', 'Prepara {e4}.', 'They prepare {e4}.', 'd2e4'],
    ['O-O', 'Enrocas.', 'You castle.'],
  ])
  S('p-bd3-c3', 3, 'tranquilas', '{e3}, {Bd3} y {c3}', '{e3}, {Bd3} and {c3}', 'P Bd3 Bg7', [
    ['c3', 'Muro.', 'A wall.', 'c3d4'],
    ['O-O', 'Enrocas.', 'You castle.'],
  ])
  S('p-bd3-c4', 3, 'tranquilas', '{e3}, {Bd3} y {c4}', '{e3}, {Bd3} and {c4}', 'P Bd3 Bg7', [
    ['c4', 'Ahora sí, {c4}.', 'Now {c4} does come.', 'c4d5'],
    ['O-O', 'Enrocas.', 'You castle.'],
  ])
  S('p-bd3-ne2', 3, 'tranquilas', '{e3}, {Bd3} y {Ne2}', '{e3}, {Bd3} and {Ne2}', 'P Bd3 Bg7', [
    ['Ne2', 'Guarda {f4} para el peón f.', 'It keeps the f-pawn free.', 'e2f4'],
    ['O-O', 'Enrocas.', 'You castle.'],
  ])
  S('p-f4', 2, 'tranquilas', '{e3} y {f4}', '{e3} and {f4}', 'P', [
    ['f4', 'El Muro de Piedra, sin alfil.', 'The Stonewall, without the bishop yet.', 'f4e5'],
    ['Bg7', 'Tus pasos.', 'Your steps.'],
    'Nf3',
    ['O-O', 'Enrocas.', 'You castle.'],
    'Bd3',
    ['d6', 'Le quitas {e5}.', 'You take {e5} away.', 'd6e5'],
  ])
  S('p-nc3', 3, 'tranquilas', '{e3} y {Nc3}', '{e3} and {Nc3}', 'P', [
    ['Nc3', 'Quiere {e4}.', 'They want {e4}.', 'c3e4'],
    ['d5', 'La regla de {Nc3}.', 'The {Nc3} rule.', 'd5e4'],
  ])
  S('p-c3', 3, 'tranquilas', '{e3} y {c3}', '{e3} and {c3}', 'P', [
    ['c3', 'Todo cerrado.', 'Everything locked.', 'c3d4'],
    ['Bg7', 'Tus pasos.', 'Your steps.'],
  ])
  S('p-h3', 3, 'tranquilas', '{e3} y {h3}', '{e3} and {h3}', 'P', [
    ['h3', 'Un turno para ti.', 'A free move for you.', 'h3g4'],
    ['Bg7', 'Tus pasos.', 'Your steps.'],
  ])
  S('n-g3', 1, 'tranquilas', '{Nf3} y {g3}, sin {c4}', '{Nf3} and {g3}, without {c4}', 'N', [
    ['g3', 'Su alfil irá a {g2}, frente al tuyo.', 'The bishop goes to {g2}, facing yours.', 'f1g2'],
    ['Bg7', 'El tuyo, a {g7}.', 'Yours goes to {g7}.'],
    'Bg2',
    ['O-O', 'Enrocas.', 'You castle.'],
    'O-O',
    ...(grunfeld
      ? [['d5', 'Tu golpe: ocupas el centro y le frenas {e4}.', 'Your strike: you take the centre and stop {e4}.', 'd5e4']]
      : [
          ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
          ['c4', 'Ahora sí, {c4}: es la India de Rey con {g3}.', 'Now {c4} does come: it is the King’s Indian with {g3}.', 'c4d5'],
          ['Nc6', 'Presionas {d4}.', 'You press {d4}.', 'c6d4'],
        ]),
  ])
  S('n-c3', 3, 'tranquilas', '{Nf3} y {c3}', '{Nf3} and {c3}', 'N', [
    ['c3', 'Muro en {d4}.', 'A wall on {d4}.', 'c3d4'],
    ['Bg7', 'Tus pasos.', 'Your steps.'],
  ])
  S('n-nbd2', 3, 'tranquilas', '{Nf3} y {Nbd2}', '{Nf3} and {Nbd2}', 'N', [
    ['Nbd2', 'Prepara {e4}.', 'They prepare {e4}.', 'd2e4'],
    ['Bg7', 'Tus pasos.', 'Your steps.'],
    'e4',
    ['d6', 'Frenas {e5}.', 'You stop {e5}.', 'd6e5'],
  ])
  S('n-b3', 3, 'tranquilas', '{Nf3} y {b3}, sin {c4}', '{Nf3} and {b3}, without {c4}', 'N', [
    ['b3', 'Quiere {Bb2}.', 'They want {Bb2}.', 'c1b2'],
    ['Bg7', 'Tus pasos.', 'Your steps.'],
    'Bb2',
    ['O-O', 'Enrocas.', 'You castle.'],
  ])
  S('n-h3', 3, 'tranquilas', '{Nf3} y {h3}, sin {c4}', '{Nf3} and {h3}, without {c4}', 'N', [
    ['h3', 'Un turno para ti.', 'A free move for you.', 'h3g4'],
    ['Bg7', 'Tus pasos.', 'Your steps.'],
  ])

  // ── Segundas jugadas raras ──
  S('r-c3', 2, 'raras', '{c3} en la segunda', '{c3} on move two', 'D', [
    ['c3', 'Un muro en {d4}. Suele venir {Bf4}.', 'A wall on {d4}. {Bf4} usually follows.', 'c3d4'],
    ['g6', 'Tu plan de siempre.', 'Your usual plan.', 'f8g7'],
    'Bf4',
    ['Bg7', 'Como en el Londres.', 'As in the London.'],
  ])
  S('r-f3', 2, 'raras', '{f3} en la segunda', '{f3} on move two', 'D', [
    ['f3', 'Quiere {e4} con apoyo.', 'They want {e4} with support.', 'f3e4'],
    ['d5', 'Se lo impides, y {f3} estorba a su caballo.', 'You stop it, and {f3} is in the knight’s way.', 'd5e4'],
  ])
  S('r-d5', 2, 'raras', 'Avanza a {d5}', 'Pushes to {d5}', 'D', [
    ['d5', 'Gana sitio, pero abre la diagonal de tu futuro alfil.', 'They gain space, but open your future bishop’s diagonal.', 'd5e6'],
    ['g6', 'Justo lo que querías.', 'Just what you wanted.', 'f8g7'],
    'c4',
    ['Bg7', 'Tu alfil manda hasta {b2}.', 'Your bishop rules all the way to {b2}.'],
  ])
  S('r-g3', 3, 'raras', '{g3} en la segunda', '{g3} on move two', 'D', [
    ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
    ['g6', 'Lo mismo que tú.', 'You do the same.', 'f8g7'],
    'Bg2',
    ['Bg7', 'Frente a frente.', 'Face to face.'],
  ])
  S('r-f4', 3, 'raras', '{f4} en la segunda', '{f4} on move two', 'D', [
    ['f4', 'Deja un agujero en {e4}.', 'It leaves a hole on {e4}.', 'f4e5'],
    ['d5', 'Tu caballo podrá saltar a {e4}.', 'Your knight can jump to {e4}.', 'f6e4'],
  ])
  S('r-e4', 1, 'raras', 'Regala {e4}: error', 'Gives {e4} away: a mistake', 'D', [
    ['e4', 'Olvida que tu caballo lo ataca.', 'They forget your knight attacks it.', 'e4e5'],
    ['Nxe4', 'Peón gratis.', 'A free pawn.', 'e4f2'],
  ], bad)
  S('r-h3', 3, 'raras', '{h3} en la segunda', '{h3} on move two', 'D', [
    ['h3', 'Un turno para ti.', 'A free move for you.', 'h3g4'],
    ['g6', 'Tu plan de siempre.', 'Your usual plan.', 'f8g7'],
  ])
  S('r-nd2', 3, 'raras', '{Nd2} en la segunda', '{Nd2} on move two', 'D', [
    ['Nd2', 'Apoya {e4} y tapa a su alfil.', 'It supports {e4} and blocks the bishop.', 'd2e4'],
    ['g6', 'Tu plan de siempre.', 'Your usual plan.', 'f8g7'],
  ])
}
