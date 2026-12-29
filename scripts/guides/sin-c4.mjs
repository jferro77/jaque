// Lo que juega el rival tras 1.d4 d5 cuando no hay gambito de dama: el Londres, 2.Cc3, 2.e4 y 2.Ag5. Es igual con el Rehusado y con la Eslava,
// así que las líneas y sus textos están una sola vez. Usa las abreviaturas L (2.Af4 Cf6), LC, LD y NC (2.Cc3 Cf6) de cada guía.
const bad = { mistake: 0 }

/** El Londres, en todos sus órdenes. */
export function london({ S }) {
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
}

/** El Londres: dos jugadas raras. */
export function londonRare({ S }) {
  S('lon-h3-pronto', 3, 'londres', 'Alfil a {f4} y {h3}', 'Bishop to {f4} and {h3}', 'L', [
    ['h3', 'Guarda su alfil.', 'They keep the bishop safe.', 'f4h2'],
    ['e6', 'Tus pasos.', 'Your steps.', 'f8d6'],
  ])
  S('lon-f3', 3, 'londres', 'Alfil a {f4} y {f3}: error', 'Bishop to {f4} and {f3}: a mistake', 'L', [
    ['f3', 'Debilita a su rey.', 'It weakens the king.', 'f3e4'],
    ['e6', 'Tus pasos. {c5} dolerá más que nunca.', 'Your steps. {c5} will hurt more than ever.', 'c7c5'],
  ], bad)

  // ── Sin c4 ni Af4 ──
}

/** 2.Cc3 sin c4: con Af4, con Ag5 y el gambito con e4. */
export function knightC3({ S }) {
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
}

/** 3.f3, el gambito 2.e4 y 2.Ag5. */
export function early({ S }) {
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
}
