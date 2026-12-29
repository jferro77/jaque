// Lo que comparten las guías de 1.d4 y 2.c4 con blancas (Cambio y Catalana): todo lo que el rival juega para no entrar en ellas.
// Cada función recibe el constructor de la guía. Con `full` (el Cambio) salen todas las líneas; sin él, las que de verdad se ven.
// Abreviaturas que necesita cada guía: A, AE, NX, N, BF, AD, AL, CH, C5, I, BE, BG, EG y BN (ver cambio.mjs).
const bad = { mistake: 0 }
const parts = ({ S }, full) => ({ S, F: full ? S : () => {} })

/** 2…dxc4: el Gambito de Dama Aceptado. */
export function aceptado(k, full) {
  const { S, F } = parts(k, full)
  S('qga', 1, 'aceptado', 'Toma en {c4}: el Gambito Aceptado', 'Takes on {c4}: the Queen’s Gambit Accepted', 'd4 d5 c4', [
    ['dxc4', 'Se lo come. No es un regalo: lo recuperarás.', 'They grab it. It is no gift: you will win it back.', 'c4d3'],
    ['Nf3', 'Primero impides {e5}.', 'First you stop {e5}.', 'f3e5'],
    ['Nf6', 'Saca el caballo.', 'They bring the knight out.', 'f6e4'],
    ['e3', 'Abres paso al alfil: va a por {c4}.', 'You open the way for the bishop: it goes for {c4}.', 'f1c4'],
    ['e6', 'Abre paso al suyo.', 'They open the way for theirs.', 'f8c5'],
    ['Bxc4', 'Peón recuperado, y con el alfil fuera.', 'Pawn won back, with the bishop out.', 'c4e6'],
    ['c5', 'Golpea tu centro.', 'They hit your centre.', 'c5d4'],
    ['O-O', 'Rey a salvo.', 'King safe.'],
    ['a6', 'Quiere {b5}, con ataque a tu alfil.', 'They want {b5}, hitting your bishop.', 'b7b5'],
    ['a4', 'No le dejas.', 'You do not allow it.', 'a4b5'],
  ])
  S('qga-cxd4', 2, 'aceptado', 'Aceptado: cambia en {d4}', 'Accepted: trades on {d4}', 'AE c5 O-O', [
    ['cxd4', 'Te deja un peón solo en {d4}.', 'They leave you a lone pawn on {d4}.', 'f8e7'],
    ['exd4', 'Solo, pero manda: {e5} es tuya y tu alfil de {c1} respira.', 'Alone, but strong: {e5} is yours and your {c1} bishop can breathe.', 'd4e5'],
  ])
  S('qga-nc6-c5', 2, 'aceptado', 'Aceptado: {c5} y {Nc6}', 'Accepted: {c5} and {Nc6}', 'AE c5 O-O', [
    ['Nc6', 'Más presión sobre {d4}.', 'More pressure on {d4}.', 'c6d4'],
    ['Qe2', 'Dejas {d1} para la torre: defenderá {d4}.', 'You leave {d1} to the rook: it will guard {d4}.', 'f1d1'],
  ])
  F('qga-be7', 1, 'aceptado', 'Aceptado: sin {c5}, {Be7}', 'Accepted: no {c5}, just {Be7}', 'AE', [
    ['Be7', 'Va a enrocar.', 'They are about to castle.'],
    ['O-O', 'Tú también.', 'So are you.'],
    ['O-O', 'Rey a salvo.', 'King safe.'],
    ['Qe2', 'Preparas {e4}: el centro entero para ti.', 'You prepare {e4}: the whole centre for you.', 'e3e4'],
  ])
  S('qga-bb4', 1, 'aceptado', 'Aceptado: jaque en {b4}', 'Accepted: a check on {b4}', 'AE', [
    ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
    ['Nc3', 'Lo tapas sacando pieza.', 'You block it while developing.', 'c3e4'],
  ])
  S('qga-e-nc6', 2, 'aceptado', 'Aceptado: {e6} y {Nc6}', 'Accepted: {e6} and {Nc6}', 'AE', [
    ['Nc6', 'Tapa su propio peón c: ya no podrá golpearte con {c5}.', 'It blocks the c-pawn: no {c5} strike any more.', 'c6d4'],
    ['Nc3', 'Sacas pieza. {e4} llegará solo.', 'You develop. {e4} will come by itself.', 'e3e4'],
  ])
  F('qga-e-a6', 2, 'aceptado', 'Aceptado: {e6} y {a6}', 'Accepted: {e6} and {a6}', 'AE', [
    ['a6', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
    ['O-O', 'Rey a salvo. Si {b5}, tu alfil vuelve a {d3} y mira a {h7}.', 'King safe. After {b5}, your bishop drops back to {d3} and eyes {h7}.'],
  ])
  S('qga-bg4', 1, 'aceptado', 'Aceptado: {Nf6} y clava', 'Accepted: {Nf6} and a pin', 'A Nf6 e3', [
    ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
    ['Bxc4', 'Recuperas el peón y miras a {f7}.', 'You win the pawn back and eye {f7}.', 'c4f7'],
    ['e6', 'Cierra esa diagonal.', 'They close that diagonal.', 'e6d5'],
    ['Nc3', 'Sacas pieza. Luego, {h3}: ¿cambia o se va?', 'You develop. Then {h3}: trade or leave?', 'h2h3'],
  ])
  S('qga-nf6-b5', 1, 'aceptado', 'Aceptado: defiende el peón con {b5}', 'Accepted: holds the pawn with {b5}', 'A Nf6 e3', [
    ['b5', 'Quiere quedarse el peón.', 'They want to keep the pawn.', 'b5c4'],
    ['a4', 'Golpeas la cadena enseguida.', 'You hit the chain at once.', 'a4b5'],
    'c6',
    ['axb5', 'Cambias.', 'You trade.', 'a1a7'],
    'cxb5',
    ['b3', 'Y otro golpe: la cadena se rompe y el peón vuelve.', 'And another blow: the chain breaks and the pawn comes back.', 'b3c4'],
  ])
  F('qga-nf6-nc6', 2, 'aceptado', 'Aceptado: {Nf6} y {Nc6}', 'Accepted: {Nf6} and {Nc6}', 'A Nf6 e3', [
    ['Nc6', 'Saca el otro caballo.', 'Out comes the other knight.', 'c6d4'],
    ['Bxc4', 'Recuperas el peón.', 'You win the pawn back.', 'c4f7'],
  ])
  F('qga-nf6-g6', 2, 'aceptado', 'Aceptado: {Nf6} y {g6}', 'Accepted: {Nf6} and {g6}', 'A Nf6 e3', [
    ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
    ['Bxc4', 'Recuperas el peón.', 'You win the pawn back.', 'c4f7'],
  ])
  F('qga-nf6-c5', 2, 'aceptado', 'Aceptado: {Nf6} y {c5}', 'Accepted: {Nf6} and {c5}', 'A Nf6 e3', [
    ['c5', 'Golpea tu centro.', 'They hit your centre.', 'c5d4'],
    ['Bxc4', 'Recuperas el peón. Con {e6} vuelves a la línea principal.', 'You win the pawn back. After {e6} you are in the main line again.', 'c4f7'],
  ])
  F('qga-nf6-bf5', 2, 'aceptado', 'Aceptado: {Nf6} y {Bf5}', 'Accepted: {Nf6} and {Bf5}', 'A Nf6 e3', [
    ['Bf5', 'Alfil fuera.', 'Bishop out.', 'f5e4'],
    ['Bxc4', 'Recuperas el peón. Y {b7} se ha quedado solo: mira {Qb3}.', 'You win the pawn back. And {b7} is left alone: keep {Qb3} in mind.', 'c4f7'],
  ])
  F('qga-nf6-a6', 3, 'aceptado', 'Aceptado: {Nf6} y {a6}', 'Accepted: {Nf6} and {a6}', 'A Nf6 e3', [
    ['a6', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
    ['Bxc4', 'Recuperas el peón.', 'You win the pawn back.', 'c4f7'],
  ])
  S('qga-e6', 1, 'aceptado', 'Aceptado: {e6} primero', 'Accepted: {e6} first', 'A', [
    ['e6', 'Otro orden.', 'Another order.', 'f8b4'],
    ['e3', 'El mismo paso.', 'The same step.', 'f1c4'],
    'Nf6',
    ['Bxc4', 'Y la misma posición.', 'And the same position.', 'c4e6'],
  ])
  F('qga-e6-b5', 2, 'aceptado', 'Aceptado: {e6} y {b5}', 'Accepted: {e6} and {b5}', 'A e6 e3', [
    ['b5', 'Defiende el peón.', 'They hold the pawn.', 'b5c4'],
    ['a4', 'La receta: golpear la cadena.', 'The recipe: hit the chain.', 'a4b5'],
  ])
  F('qga-e6-c5', 2, 'aceptado', 'Aceptado: {e6} y {c5}', 'Accepted: {e6} and {c5}', 'A e6 e3', [
    ['c5', 'Golpea antes de sacar piezas.', 'They strike before developing.', 'c5d4'],
    ['Bxc4', 'Recuperas el peón.', 'You win the pawn back.', 'c4e6'],
  ])
  S('qga-nc6', 1, 'aceptado', 'Aceptado: {Nc6}, y lo echas', 'Accepted: {Nc6}, and you kick it', 'A', [
    ['Nc6', 'Mira a {d4}.', 'It eyes {d4}.', 'c6d4'],
    ['d5', 'Échalo: no tiene buena casilla.', 'Kick it: it has no good square.', 'd5c6'],
    ['Nb8', 'Vuelve a casa.', 'It goes home.'],
    ['e4', 'El centro entero, y {c4} caerá después.', 'The whole centre, and {c4} will fall later.', 'f1c4'],
  ])
  S('qga-nc6-nb4', 1, 'aceptado', 'Aceptado: el caballo salta a {b4}: error', 'Accepted: the knight jumps to {b4}: a mistake', 'A Nc6 d5', [
    ['Nb4', 'Busca {d3} y {c2}…', 'It looks at {d3} and {c2}…', 'b4d3'],
    ['Qa4+', '…pero este jaque ataca rey y caballo a la vez.', '…but this check hits king and knight at once.', 'a4b4'],
    'c6',
    ['Qxb4', 'Caballo gratis.', 'A free knight.', 'b4b7'],
  ], bad)
  F('qga-nc6-na5', 2, 'aceptado', 'Aceptado: el caballo se va a {a5}: error', 'Accepted: the knight goes to {a5}: a mistake', 'A Nc6 d5', [
    ['Na5', 'Defiende {c4} desde el borde.', 'It guards {c4} from the edge.', 'a5c4'],
    ['Qa4+', 'Jaque, y el caballo del borde se queda sin defensa.', 'Check, and the knight on the edge has no defender.', 'a4a5'],
  ], bad)
  S('qga-a-bg4', 1, 'aceptado', 'Aceptado: clava antes de tiempo', 'Accepted: pins too early', 'A', [
    ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
    ['Ne5', 'Saltas y atacas el alfil. Y también {c4}.', 'You jump and hit the bishop. And {c4} too.', 'e5g4'],
    ['Bh5', 'Se aparta.', 'It steps back.'],
    ['Nc3', 'Sacas pieza: {c4} y {f7} siguen atacados.', 'You develop: {c4} and {f7} are still under attack.', 'e5c4'],
  ])
  F('qga-a-bg4-bf5', 2, 'aceptado', 'Aceptado: clava y vuelve a {f5}', 'Accepted: pins, then back to {f5}', 'A Bg4 Ne5', [
    ['Bf5', 'Impide {e4}.', 'It stops {e4}.', 'f5e4'],
    ['Nc3', 'Sacas pieza y vuelves a prepararlo.', 'You develop and prepare it again.', 'c3e4'],
  ])
  F('qga-a-bg4-be6', 2, 'aceptado', 'Aceptado: clava y vuelve a {e6}', 'Accepted: pins, then back to {e6}', 'A Bg4 Ne5', [
    ['Be6', 'Defiende {c4}.', 'It guards {c4}.', 'e6c4'],
    ['e4', 'Todo el centro es tuyo.', 'The whole centre is yours.', 'f1c4'],
  ])
  S('qga-a-b5', 1, 'aceptado', 'Aceptado: {b5} enseguida', 'Accepted: {b5} at once', 'A', [
    ['b5', 'Defiende el peón.', 'They hold the pawn.', 'b5c4'],
    ['a4', 'La receta: golpear la cadena.', 'The recipe: hit the chain.', 'a4b5'],
    ['c6', 'La sostiene.', 'They support it.', 'c6b5'],
    ['e3', 'Tu alfil también apunta. Luego {axb5} y {b3}.', 'Your bishop joins in. Then {axb5} and {b3}.', 'f1c4'],
  ])
  S('qga-a-b5-a6', 1, 'aceptado', 'Aceptado: sostiene {b5} con {a6}: error', 'Accepted: supports {b5} with {a6}: a mistake', 'A b5 a4', [
    ['a6', 'Parece natural, pero ese peón está clavado a su torre.', 'It looks natural, but that pawn is tied to the rook.', 'a6b5'],
    ['axb5', 'Tomas: si {axb5}, tu torre se come la de {a8}.', 'Take: after {axb5}, your rook grabs the one on {a8}.'],
  ], bad)
  F('qga-a-b5-b4', 2, 'aceptado', 'Aceptado: {b5} y avanza a {b4}: error', 'Accepted: {b5} and pushes to {b4}: a mistake', 'A b5 a4', [
    ['b4', 'Abandona {c4}.', 'They abandon {c4}.', 'b4c3'],
    ['e4', 'Centro entero, y {c4} es tuyo.', 'The whole centre, and {c4} is yours.', 'f1c4'],
  ], bad)
  F('qga-a-b5-bxa4', 3, 'aceptado', 'Aceptado: {b5} y toma en {a4}: error', 'Accepted: {b5} and takes on {a4}: a mistake', 'A b5 a4', [
    ['bxa4', 'Rompe su propia cadena.', 'They break their own chain.'],
    ['e4', 'Centro entero, y {c4} es tuyo.', 'The whole centre, and {c4} is yours.', 'f1c4'],
  ], bad)
  S('qga-a-bf5', 2, 'aceptado', 'Aceptado: {Bf5}', 'Accepted: {Bf5}', 'A', [
    ['Bf5', 'Frena {e4}.', 'They hold back {e4}.', 'f5e4'],
    ['e3', 'A por {c4}, como siempre.', 'Going for {c4}, as always.', 'f1c4'],
    'e6',
    ['Bxc4', 'Recuperado. Y {b7} se ha quedado solo.', 'Won back. And {b7} is left alone.', 'c4e6'],
  ])
  F('qga-a-c5', 2, 'aceptado', 'Aceptado: {c5} enseguida', 'Accepted: {c5} at once', 'A', [
    ['c5', 'Golpea ya.', 'They strike already.', 'c5d4'],
    ['e3', 'Sostienes {d4} y vas a por {c4}.', 'You support {d4} and go for {c4}.', 'f1c4'],
    'cxd4',
    ['Bxc4', 'Sin prisa por {d4}: si {dxe3}, {Bxf7+} y cae su dama.', 'No rush about {d4}: after {dxe3}, {Bxf7+} and the queen falls.', 'c4f7'],
  ])
  F('qga-a-c6', 2, 'aceptado', 'Aceptado: {c6}', 'Accepted: {c6}', 'A', [
    ['c6', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
    ['e3', 'A por {c4}, como siempre.', 'Going for {c4}, as always.', 'f1c4'],
    'b5',
    ['a4', 'Y la receta contra la cadena.', 'And the recipe against the chain.', 'a4b5'],
  ])
  F('qga-a-a6', 2, 'aceptado', 'Aceptado: {a6}', 'Accepted: {a6}', 'A', [
    ['a6', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
    ['e3', 'A por {c4}, como siempre.', 'Going for {c4}, as always.', 'f1c4'],
    'b5',
    ['a4', 'Y la receta contra la cadena.', 'And the recipe against the chain.', 'a4b5'],
  ])
  F('qga-a-be6', 2, 'aceptado', 'Aceptado: {Be6}: error', 'Accepted: {Be6}: a mistake', 'A', [
    ['Be6', 'Defiende {c4}, pero encierra a su otro alfil.', 'It guards {c4}, but shuts in the other bishop.', 'e6c4'],
    ['e4', 'El centro entero. Ese alfil será un blanco.', 'The whole centre. That bishop will be a target.', 'd4d5'],
  ], bad)
  F('qga-a-g6', 3, 'aceptado', 'Aceptado: {g6}: error', 'Accepted: {g6}: a mistake', 'A', [
    ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
    ['e4', 'Centro entero, y {c4} es tuyo.', 'The whole centre, and {c4} is yours.', 'f1c4'],
  ], bad)
}

/** Lo raro tras 1.d4 d5 2.c4: 2…Cf6, 2…Af5, 2…e5 (Albin), 2…Cc6 (Chigorin) y 2…c5. */
export function contragolpes(k, full) {
  const { S, F } = parts(k, full)
  S('mar', 1, 'raras', '{Nf6} en la segunda', '{Nf6} on move two', 'd4 d5 c4', [
    ['Nf6', 'Natural, pero deja {d5} sin peón que lo sostenga.', 'Natural, but no pawn supports {d5}.', 'f6d5'],
    ['cxd5', 'Cámbialo ya.', 'Trade at once.'],
    ['Nxd5', 'Retoma con el caballo.', 'The knight takes back.', 'd5b4'],
    ['Nf3', 'Primero frenas {e5}. Luego {e4} lo echará.', 'First you stop {e5}. Then {e4} will kick it.', 'e2e4'],
    ['Nc6', 'Saca el otro caballo.', 'Out comes the other knight.', 'c6d4'],
    ['e4', 'Centro entero, y con ataque.', 'The whole centre, and with an attack.', 'e4d5'],
    'Nb6',
    ['d5', 'Y ahora el otro caballo.', 'And now the other knight.', 'd5c6'],
  ])
  S('mar-ndb4', 2, 'raras', '{Nf6}, {Nc6} y salta a {b4}: error', '{Nf6}, {Nc6} and a jump to {b4}: a mistake', 'NX Nc6 e4', [
    ['Ndb4', 'Se mete en la boca del lobo.', 'It walks into trouble.', 'b4c2'],
    ['d5', 'Atacas al otro: los dos caballos se estorban.', 'You hit the other one: the two knights get in each other’s way.', 'd5c6'],
  ], bad)
  F('mar-nc6-nf6', 2, 'raras', '{Nf6}, {Nc6} y vuelve a {f6}', '{Nf6}, {Nc6} and back to {f6}', 'NX Nc6 e4', [
    ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
    ['Nc3', 'Lo defiendes. {d5} viene después.', 'You defend it. {d5} comes next.', 'c3e4'],
  ])
  S('mar-bf5', 1, 'raras', '{Nf6}, toma y saca {Bf5}', '{Nf6}, takes and plays {Bf5}', 'NX', [
    ['Bf5', 'Frena {e4}.', 'They hold back {e4}.', 'f5e4'],
    ['Nbd2', 'Lo preparas otra vez: el caballo empuja {e4}.', 'You prepare it again: the knight backs {e4}.', 'd2e4'],
  ])
  S('mar-e6', 2, 'raras', '{Nf6}, toma y juega {e6}', '{Nf6}, takes and plays {e6}', 'NX', [
    ['e6', 'Tranquilo.', 'Quiet.', 'f8b4'],
    ['e4', 'Echas al caballo y te quedas el centro.', 'You kick the knight and own the centre.', 'e4d5'],
  ])
  F('mar-g6', 2, 'raras', '{Nf6}, toma y juega {g6}', '{Nf6}, takes and plays {g6}', 'NX', [
    ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
    ['e4', 'Echas al caballo y te quedas el centro.', 'You kick the knight and own the centre.', 'e4d5'],
  ])
  F('mar-c6', 3, 'raras', '{Nf6}, toma y juega {c6}', '{Nf6}, takes and plays {c6}', 'NX', [
    ['c6', 'Sostiene el caballo.', 'They support the knight.', 'c6d5'],
    ['e4', 'Echas al caballo y te quedas el centro.', 'You kick the knight and own the centre.', 'e4d5'],
  ])
  S('mar-bg4', 2, 'raras', '{Nf6}, toma y clava: error', '{Nf6}, takes and pins: a mistake', 'NX', [
    ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
    ['Ne5', 'Saltas: atacas el alfil y miras a {f7}.', 'You jump: you hit the bishop and eye {f7}.', 'e5g4'],
  ], bad)
  F('mar-nf6', 3, 'raras', '{Nf6}, toma y vuelve a {f6}', '{Nf6}, takes and goes back to {f6}', 'NX', [
    ['Nf6', 'Ha gastado tres turnos con el mismo caballo.', 'Three moves spent on the same knight.', 'f6e4'],
    ['Nc3', 'Preparas {e4}.', 'You prepare {e4}.', 'c3e4'],
  ])
  F('mar-nb6', 3, 'raras', '{Nf6}, toma y se va a {b6}', '{Nf6}, takes and goes to {b6}', 'NX', [
    ['Nb6', 'Se aparta antes de que lo eches.', 'It leaves before you kick it.', 'b6d5'],
    ['Nc3', 'Preparas {e4}.', 'You prepare {e4}.', 'c3e4'],
  ])
  S('mar-qxd5', 1, 'raras', '{Nf6} y toma con la dama', '{Nf6} and takes with the queen', 'N', [
    ['Qxd5', 'La dama sale demasiado pronto.', 'The queen comes out too early.', 'd5d4'],
    ['Nc3', 'Sacas pieza atacándola.', 'You develop and hit it.', 'c3d5'],
    ['Qd8', 'Vuelve: dos turnos perdidos.', 'It goes back: two moves lost.'],
    ['e4', 'Y tú, el centro entero.', 'And you take the whole centre.', 'e4e5'],
  ])
  S('mar-qa5', 1, 'raras', '{Nf6}, toma con la dama y va a {a5}', '{Nf6}, takes with the queen and goes to {a5}', 'N Qxd5 Nc3', [
    ['Qa5', 'Clava tu caballo.', 'They pin your knight.', 'a5c3'],
    ['Bd2', 'Deshaces la clavada, y ahora el caballo amenaza irse atacando.', 'You break the pin, and now the knight threatens to leave with an attack.', 'c3d5'],
  ])
  F('mar-c6-gambito', 3, 'raras', '{Nf6} y ofrece un peón con {c6}', '{Nf6} and offers a pawn with {c6}', 'N', [
    ['c6', 'Te ofrece un peón.', 'They offer you a pawn.', 'c6d5'],
    ['dxc6', 'Tómalo.', 'Take it.', 'c6b7'],
    'Nxc6',
    ['Nf3', 'Peón de más, y sin peligro.', 'A pawn up, and no danger.', 'f3e5'],
  ])

  S('bf5', 1, 'raras', '{Bf5} en la segunda: error', '{Bf5} on move two: a mistake', 'd4 d5 c4', [
    ['Bf5', 'Saca el alfil y se olvida de {d5}.', 'The bishop comes out and they forget about {d5}.', 'f5b1'],
    ['cxd5', 'Tomas.', 'You take.'],
    ['Qxd5', 'Retoma con la dama.', 'The queen takes back.', 'd5d4'],
    ['Nc3', 'Sacas pieza atacándola.', 'You develop and hit it.', 'c3d5'],
    'Qd8',
    ['e4', 'Y ahora el alfil también está atacado.', 'And now the bishop is hit too.', 'e4f5'],
    'Bg6',
    ['Qb3', 'A por {b7}, que ya nadie guarda.', 'Going for {b7}, which nobody guards now.', 'b3b7'],
  ], bad)
  S('bf5-qa5', 2, 'raras', '{Bf5}, y la dama a {a5}', '{Bf5}, and the queen to {a5}', 'BF Qxd5 Nc3', [
    ['Qa5', 'Clava tu caballo.', 'They pin your knight.', 'a5c3'],
    ['Bd2', 'Deshaces la clavada. {e4} atacará el alfil.', 'You break the pin. {e4} will hit the bishop.', 'e2e4'],
  ])
  S('bf5-bxb1', 1, 'raras', '{Bf5} y toma tu caballo', '{Bf5} and takes your knight', 'BF', [
    ['Bxb1', 'Cambia para poder tomar en {d5} con calma.', 'They trade so they can take on {d5} in peace.'],
    ['Qa4+', 'Jaque antes de retomar: te quedas con un peón de más.', 'Check before taking back: you stay a pawn up.', 'a4e8'],
    'c6',
    ['dxc6', 'Tomas con amenaza. El alfil de {b1} no se escapa.', 'You take with a threat. The {b1} bishop is going nowhere.', 'c6b7'],
  ])
  F('bf5-nf6', 2, 'raras', '{Bf5} y {Nf6}', '{Bf5} and {Nf6}', 'BF', [
    ['Nf6', 'Quiere retomar con el caballo.', 'They want to take back with the knight.', 'f6d5'],
    ['Nc3', 'Defiendes {d5}.', 'You guard {d5}.', 'c3d5'],
    'Nxd5',
    ['Qb3', 'Doble ataque: {d5} y {b7}.', 'A double attack: {d5} and {b7}.', 'b3b7'],
  ])
  F('bf5-e6', 3, 'raras', '{Bf5} y ofrece un peón con {e6}: error', '{Bf5} and offers a pawn with {e6}: a mistake', 'BF', [
    ['e6', 'Te ofrece un peón.', 'They offer you a pawn.', 'e6d5'],
    ['dxe6', 'Tómalo.', 'Take it.', 'e6f7'],
  ], bad)

  S('alb', 1, 'raras', 'El Albin: contesta con {e5}', 'The Albin: strikes back with {e5}', 'd4 d5 c4', [
    ['e5', 'El contragambito Albin: da un peón por un peón metido en {d4}.', 'The Albin Counter-Gambit: a pawn in return for a pawn deep on {d4}.', 'e5d4'],
    ['dxe5', 'Tómalo.', 'Take it.', 'e5f6'],
    ['d4', 'La cuña. Cuidado: ¡no la ataques con {e3}!', 'The wedge. Careful: do not hit it with {e3}!', 'd4e3'],
    ['Nf3', 'Sacas pieza y la atacas.', 'You develop and hit it.', 'f3d4'],
    ['Nc6', 'La defiende.', 'They defend it.', 'c6d4'],
    ['g3', 'Alfil a {g2}: apunta a {b7} y a su enroque largo.', 'Bishop to {g2}: it aims at {b7} and at queenside castling.', 'f1g2'],
    ['Bg4', 'Presiona tu caballo.', 'They press your knight.', 'g4f3'],
    ['Bg2', 'Defendido.', 'Defended.', 'g2f3'],
    ['Qd7', 'Quiere enrocar en largo.', 'They want to castle long.'],
    ['O-O', 'Rey a salvo, y con un peón de más.', 'King safe, and a pawn up.'],
    ['O-O-O', 'Los reyes, en lados distintos.', 'Kings on opposite sides.'],
    ['Qb3', 'Tu dama y tu alfil miran a {b7}: llegas antes.', 'Your queen and bishop look at {b7}: you get there first.', 'b3b7'],
  ])
  S('alb-be6', 2, 'raras', 'El Albin con {Be6}', 'The Albin with {Be6}', 'AD', [
    ['Be6', 'Ataca {c4}.', 'They hit {c4}.', 'e6c4'],
    ['Nbd2', 'Lo defiendes, y luego {Nb3} atacará {d4}.', 'You defend it, and then {Nb3} will hit {d4}.', 'd2c4'],
  ])
  F('alb-bf5', 2, 'raras', 'El Albin con {Bf5}', 'The Albin with {Bf5}', 'AD', [
    ['Bf5', 'Frena {e4}.', 'They hold back {e4}.', 'f5e4'],
    ['Bg2', 'Tus pasos: enroque y a por {b7}.', 'Your steps: castle, then go for {b7}.'],
  ])
  S('alb-bb4', 1, 'raras', 'El Albin con jaque en {b4}', 'The Albin with a check on {b4}', 'AD', [
    ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
    ['Nbd2', 'Lo tapas con el caballo. Luego, {a3}.', 'You block with the knight. Then {a3}.', 'a2a3'],
  ])
  F('alb-nge7', 2, 'raras', 'El Albin con {Nge7}', 'The Albin with {Nge7}', 'AD', [
    ['Nge7', 'Va a {g6}, contra {e5}.', 'It heads for {g6}, against {e5}.', 'e7g6'],
    ['Bg2', 'Tus pasos: enroque y a por {b7}.', 'Your steps: castle, then go for {b7}.'],
  ])
  F('alb-bc5', 3, 'raras', 'El Albin con {Bc5}', 'The Albin with {Bc5}', 'AD', [
    ['Bc5', 'Defiende la cuña.', 'It guards the wedge.', 'c5d4'],
    ['Bg2', 'Tus pasos: enroque y a por {b7}.', 'Your steps: castle, then go for {b7}.'],
  ])
  S('alb-c5', 1, 'raras', 'El Albin: sostiene la cuña con {c5}: error', 'The Albin: supports the wedge with {c5}: a mistake', 'AL d4 Nf3', [
    ['c5', 'Natural, pero sin {Nc6} la cuña está floja.', 'Natural, but without {Nc6} the wedge is weak.', 'c5d4'],
    ['e3', 'Ahora sí puedes: no tiene el jaque en {b4}.', 'Now you can: there is no check on {b4}.', 'e3d4'],
    'Nc6',
    ['exd4', 'La cuña desaparece, y tu peón de más se queda.', 'The wedge is gone, and your extra pawn stays.', 'd4c5'],
  ], bad)
  F('alb-bg4', 2, 'raras', 'El Albin: clava sin defender la cuña: error', 'The Albin: pins without guarding the wedge: a mistake', 'AL d4 Nf3', [
    ['Bg4', 'Se olvida de {d4}.', 'They forget about {d4}.', 'g4f3'],
    ['Qxd4', 'Dos peones de más.', 'Two pawns up.', 'd4d8'],
  ], bad)
  F('alb-bb4-pronto', 2, 'raras', 'El Albin: jaque en {b4} enseguida', 'The Albin: a check on {b4} at once', 'AL d4 Nf3', [
    ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
    ['Nbd2', 'Lo tapas con el caballo, y {d4} sigue atacado.', 'You block with the knight, and {d4} is still under attack.', 'f3d4'],
  ])
  F('alb-bc5-pronto', 3, 'raras', 'El Albin: {Bc5} enseguida', 'The Albin: {Bc5} at once', 'AL d4 Nf3', [
    ['Bc5', 'Defiende la cuña.', 'It guards the wedge.', 'c5d4'],
    ['g3', 'Los mismos pasos: alfil a {g2} y enroque.', 'The same steps: bishop to {g2} and castling.', 'f1g2'],
  ])
  S('alb-dxc4', 2, 'raras', 'El Albin: toma en {c4}', 'The Albin: takes on {c4}', 'AL', [
    ['dxc4', 'Deja la columna d abierta.', 'The d-file opens.'],
    ['Qxd8+', 'Cambias damas: su rey ya no enroca.', 'You trade queens: their king can no longer castle.'],
    'Kxd8',
    ['Nc3', 'Sacas piezas. {c4} caerá, y sigues con {e5}.', 'You develop. {c4} will fall, and {e5} is still yours.', 'c3d5'],
  ])
  F('alb-nc6', 2, 'raras', 'El Albin: {Nc6} en vez de avanzar: error', 'The Albin: {Nc6} instead of pushing: a mistake', 'AL', [
    ['Nc6', 'Va a por {e5}.', 'It goes for {e5}.', 'c6e5'],
    ['cxd5', 'Tomas otro, y atacas el caballo.', 'You take another one, and hit the knight.', 'd5c6'],
  ], bad)
  F('alb-be6-pronto', 3, 'raras', 'El Albin: {Be6} en vez de avanzar: error', 'The Albin: {Be6} instead of pushing: a mistake', 'AL', [
    ['Be6', 'Defiende {d5} con una pieza.', 'A piece guards {d5}.', 'e6d5'],
    ['cxd5', 'Dos peones de más, y con ataque al alfil.', 'Two pawns up, hitting the bishop.', 'd5e6'],
  ], bad)
  F('alb-bb4-ya', 3, 'raras', 'El Albin: jaque antes de avanzar: error', 'The Albin: a check before pushing: a mistake', 'AL', [
    ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
    ['Bd2', 'Ofreces el cambio: sigues con el peón de más.', 'You offer a trade: you are still a pawn up.', 'd2b4'],
  ], bad)

  S('chi', 1, 'raras', 'La Chigorin: {Nc6} en la segunda', 'The Chigorin: {Nc6} on move two', 'd4 d5 c4', [
    ['Nc6', 'Ataca {d4} con piezas.', 'They hit {d4} with pieces.', 'c6d4'],
    ['Nc3', 'Presionas {d5}.', 'You press {d5}.', 'c3d5'],
    ['dxc4', 'Toma.', 'They take.', 'c4d3'],
    ['Nf3', 'Defiendes {d4} y frenas {e5}.', 'You defend {d4} and stop {e5}.', 'f3d4'],
    ['Nf6', 'Saca el otro caballo.', 'Out comes the other knight.', 'f6e4'],
    ['e4', 'El centro entero, y tu alfil va a por {c4}.', 'The whole centre, and your bishop goes for {c4}.', 'f1c4'],
    ['Bg4', 'Clava para atacar {d4}.', 'They pin to hit {d4}.', 'g4f3'],
    ['Be3', 'Lo defiendes.', 'You defend it.', 'e3d4'],
    'e6',
    ['Bxc4', 'Peón recuperado, con mejor centro.', 'Pawn won back, with a better centre.', 'c4e6'],
  ])
  S('chi-bg4', 2, 'raras', 'La Chigorin: toma y clava', 'The Chigorin: takes and pins', 'CH dxc4 Nf3', [
    ['Bg4', 'Clava enseguida.', 'They pin at once.', 'g4f3'],
    ['d5', 'Echas al caballo de {c6}.', 'You kick the {c6} knight.', 'd5c6'],
  ])
  F('chi-e5', 2, 'raras', 'La Chigorin: toma y {e5}', 'The Chigorin: takes, then {e5}', 'CH dxc4 Nf3', [
    ['e5', 'Golpea el centro.', 'They hit the centre.', 'e5d4'],
    ['d5', 'Avanzas echando al caballo.', 'You push, kicking the knight.', 'd5c6'],
  ])
  F('chi-e6', 2, 'raras', 'La Chigorin: toma y {e6}', 'The Chigorin: takes, then {e6}', 'CH dxc4 Nf3', [
    ['e6', 'Tranquilo.', 'Quiet.', 'f8b4'],
    ['e4', 'El centro entero, y tu alfil va a por {c4}.', 'The whole centre, and your bishop goes for {c4}.', 'f1c4'],
  ])
  F('chi-a6', 3, 'raras', 'La Chigorin: toma y {a6}: error', 'The Chigorin: takes, then {a6}: a mistake', 'CH dxc4 Nf3', [
    ['a6', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
    ['d5', 'Avanzas echando al caballo.', 'You push, kicking the knight.', 'd5c6'],
  ], bad)
  F('chi-bf5', 3, 'raras', 'La Chigorin: toma y {Bf5}: error', 'The Chigorin: takes, then {Bf5}: a mistake', 'CH dxc4 Nf3', [
    ['Bf5', 'Frena {e4}.', 'They hold back {e4}.', 'f5e4'],
    ['d5', 'Avanzas echando al caballo.', 'You push, kicking the knight.', 'd5c6'],
    'Nb4',
    ['e4', 'Y ahora el alfil: todo son golpes.', 'And now the bishop: blow after blow.', 'e4f5'],
  ], bad)
  S('chi-nf6', 1, 'raras', 'La Chigorin con {Nf6}', 'The Chigorin with {Nf6}', 'CH', [
    ['Nf6', 'Defiende {d5}.', 'They defend {d5}.', 'f6d5'],
    ['Nf3', 'Sacas pieza y defiendes {d4}.', 'You develop and defend {d4}.', 'f3d4'],
    'e6',
    ['Bg5', 'Clavas al defensor. Su caballo tapa el peón c: no puede jugar {c5}.', 'You pin the defender. Their knight blocks the c-pawn: no {c5}.', 'g5f6'],
  ])
  F('chi-nf6-bf5', 2, 'raras', 'La Chigorin: {Nf6} y {Bf5}', 'The Chigorin: {Nf6} and {Bf5}', 'CH Nf6 Nf3', [
    ['Bf5', 'Alfil fuera.', 'Bishop out.', 'f5e4'],
    ['cxd5', 'Ahora sí, cambias.', 'Now you trade.', 'd5c6'],
    'Nxd5',
    ['Qb3', 'Doble ataque: {d5} y {b7}.', 'A double attack: {d5} and {b7}.', 'b3b7'],
  ])
  F('chi-nf6-bg4', 2, 'raras', 'La Chigorin: {Nf6} y clava', 'The Chigorin: {Nf6} and a pin', 'CH Nf6 Nf3', [
    ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
    ['cxd5', 'Ahora sí, cambias.', 'Now you trade.', 'd5c6'],
    'Nxd5',
    ['e4', 'Echas al caballo y te quedas el centro.', 'You kick the knight and own the centre.', 'e4d5'],
  ])
  S('chi-e6-solo', 2, 'raras', 'La Chigorin con {e6}', 'The Chigorin with {e6}', 'CH', [
    ['e6', 'Mezcla las dos ideas.', 'A mix of both ideas.', 'e6d5'],
    ['Nf3', 'Sacas pieza. Su caballo tapa el peón c.', 'You develop. Their knight blocks the c-pawn.', 'f3e5'],
  ])

  S('c5-sim', 1, 'raras', 'Te imita con {c5}', 'Copies you with {c5}', 'd4 d5 c4', [
    ['c5', 'Copia tu idea. Pero tú vas un turno por delante.', 'They copy your idea. But you are a move ahead.', 'c5d4'],
    ['cxd5', 'Tomas primero.', 'You take first.'],
    ['Qxd5', 'Retoma con la dama.', 'The queen takes back.', 'd5d4'],
    ['Nf3', 'Defiendes {d4}.', 'You defend {d4}.', 'f3d4'],
    ['cxd4', 'Cambia.', 'They trade.'],
    ['Nc3', '¡No retomes aún! Primero, la dama.', 'Do not take back yet! First, the queen.', 'c3d5'],
    ['Qa5', 'Se va.', 'It leaves.', 'a5c3'],
    ['Nxd4', 'Y ahora sí. Tus piezas ya están fuera, y las suyas no.', 'And now you do. Your pieces are out, and theirs are not.', 'd4b5'],
  ])
  F('c5-sim-qd8', 2, 'raras', 'Te imita con {c5} y vuelve a {d8}: error', 'Copies you with {c5} and goes back to {d8}: a mistake', 'C5 Qxd5 Nf3 cxd4 Nc3', [
    ['Qd8', 'Vuelve a casa.', 'It goes home.'],
    ['Qxd4', 'Retomas con la dama: vas muy por delante.', 'The queen takes back: you are far ahead in development.', 'd4d8'],
  ], bad)
  F('c5-sim-e6', 2, 'raras', 'Te imita con {c5}, y la dama espera', 'Copies you with {c5}, and the queen waits', 'C5 Qxd5 Nf3', [
    ['e6', 'Deja la dama en el centro.', 'The queen stays in the centre.', 'f8c5'],
    ['Nc3', 'La echas sacando pieza.', 'You kick it while developing.', 'c3d5'],
  ])
  F('c5-sim-nc6', 2, 'raras', 'Te imita con {c5} y {Nc6}', 'Copies you with {c5} and {Nc6}', 'C5 Qxd5 Nf3', [
    ['Nc6', 'Más presión sobre {d4}.', 'More pressure on {d4}.', 'c6d4'],
    ['Nc3', 'La echas sacando pieza.', 'You kick it while developing.', 'c3d5'],
  ])
  F('c5-sim-bg4', 3, 'raras', 'Te imita con {c5} y clava', 'Copies you with {c5} and pins', 'C5 Qxd5 Nf3', [
    ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
    ['Nc3', 'La echas sacando pieza.', 'You kick it while developing.', 'c3d5'],
  ])
  S('c5-cxd4', 1, 'raras', 'Te imita y toma en {d4}: error', 'Copies you and takes on {d4}: a mistake', 'C5', [
    ['cxd4', 'Toma antes de recuperar {d5}.', 'They take before winning {d5} back.'],
    ['Qxd4', 'Tu dama en el centro defiende {d5}: peón de más.', 'Your central queen defends {d5}: you are a pawn up.', 'd4d5'],
    ['e6', 'Quiere recuperarlo.', 'They want it back.', 'e6d5'],
    ['e4', 'Lo sostienes con otro peón.', 'You support it with another pawn.', 'e4d5'],
  ], bad)
  F('c5-cxd4-nf6', 2, 'raras', 'Te imita, toma en {d4} y {Nf6}', 'Copies you, takes on {d4} and {Nf6}', 'C5 cxd4 Qxd4', [
    ['Nf6', 'Ataca {d5}.', 'They hit {d5}.', 'f6d5'],
    ['Nc3', 'Lo defiendes. Peón de más.', 'You defend it. A pawn up.', 'c3d5'],
  ])
  S('c5-nf6', 2, 'raras', 'Te imita con {c5} y {Nf6}', 'Copies you with {c5} and {Nf6}', 'C5', [
    ['Nf6', 'Quiere retomar con el caballo.', 'They want to take back with the knight.', 'f6d5'],
    ['Nf3', 'Defiendes {d4}.', 'You defend {d4}.', 'f3d4'],
    'Nxd5',
    ['dxc5', 'Tomas gratis: para recuperarlo tendrá que gastar otro turno.', 'You take for free: winning it back will cost them another move.'],
  ])
  F('c5-nf6-cxd4', 3, 'raras', 'Te imita, {Nf6} y cambia en {d4}', 'Copies you, {Nf6} and trades on {d4}', 'C5 Nf6 Nf3', [
    ['cxd4', 'Cambia.', 'They trade.'],
    ['Nxd4', 'Retomas con el caballo.', 'The knight takes back.', 'd4b5'],
  ])
  F('c5-e6', 2, 'raras', 'Te imita con {c5} y {e6}', 'Copies you with {c5} and {e6}', 'C5', [
    ['e6', 'Quiere retomar con el peón.', 'They want to take back with the pawn.', 'e6d5'],
    ['Nc3', 'Es la Tarrasch por otro camino.', 'It is the Tarrasch by another road.', 'c3d5'],
  ])
}

/** 1…Cf6 2.c4: lo que no es …e6 ni …g6. */
export function indias(k, full) {
  const { S, F } = parts(k, full)
  S('i-d5', 1, 'indias', '{Nf6} y {d5}', '{Nf6} and {d5}', 'I', [
    ['d5', 'Es lo mismo que {d5} y luego {Nf6}.', 'It is the same as {d5} and then {Nf6}.', 'd5c4'],
    ['cxd5', 'Cámbialo ya: ningún peón lo sostiene.', 'Trade at once: no pawn supports it.'],
  ])
  S('i-d6', 1, 'indias', '{Nf6} y {d6}, con {e5}', '{Nf6} and {d6}, with {e5}', 'I', [
    ['d6', 'La India Antigua: prepara {e5}.', 'The Old Indian: they prepare {e5}.', 'e7e5'],
    ['Nc3', 'Sacas pieza y preparas {e4}.', 'You develop and prepare {e4}.', 'c3e4'],
    ['Nbd7', 'Apoya {e5}.', 'They support {e5}.', 'd7e5'],
    ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
    'e5',
    ['Nf3', 'Sostienes {d4}. Luego {Be2} y enroque.', 'You support {d4}. Then {Be2} and castling.', 'f3d4'],
  ])
  S('i-d6-g6', 1, 'indias', '{Nf6}, {d6} y {g6}', '{Nf6}, {d6} and {g6}', 'I d6 Nc3', [
    ['g6', 'Una India de Rey por otro camino.', 'A King’s Indian by another road.', 'f8g7'],
    full
      ? ['e4', 'El centro entero.', 'The whole centre.', 'e4e5']
      : ['g3', 'Alfil a {g2}, como contra toda India de Rey.', 'Bishop to {g2}, as against any King’s Indian.', 'f1g2'],
  ])
  F('i-d6-e5', 2, 'indias', '{Nf6}, {d6} y {e5} enseguida', '{Nf6}, {d6} and {e5} at once', 'I d6 Nc3', [
    ['e5', 'Golpea ya.', 'They strike already.', 'e5d4'],
    ['Nf3', 'Sostienes {d4} sacando pieza.', 'You support {d4} while developing.', 'f3e5'],
  ])
  F('i-d6-c6', 2, 'indias', '{Nf6}, {d6} y {c6}', '{Nf6}, {d6} and {c6}', 'I d6 Nc3', [
    ['c6', 'Muy tranquilo.', 'Very quiet.', 'c6d5'],
    ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
  ])
  F('i-d6-bf5', 2, 'indias', '{Nf6}, {d6} y {Bf5}', '{Nf6}, {d6} and {Bf5}', 'I d6 Nc3', [
    ['Bf5', 'Frena {e4}.', 'They hold back {e4}.', 'f5e4'],
    ['f3', 'Lo preparas igual, y el alfil quedará mal.', 'You prepare it anyway, and the bishop will be misplaced.', 'e2e4'],
  ])
  F('i-d6-e6', 3, 'indias', '{Nf6}, {d6} y {e6}', '{Nf6}, {d6} and {e6}', 'I d6 Nc3', [
    ['e6', 'Muy tranquilo.', 'Very quiet.', 'e6d5'],
    ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
  ])

  S('bud', 1, 'indias', 'El gambito Budapest', 'The Budapest Gambit', 'I', [
    ['e5', 'El gambito Budapest: da un peón y va a recuperarlo.', 'The Budapest Gambit: they give a pawn and plan to win it back.', 'e5d4'],
    ['dxe5', 'Tómalo.', 'Take it.', 'e5f6'],
    ['Ng4', 'Va a por {e5}, y mira a {f2}.', 'It goes for {e5}, and eyes {f2}.', 'g4e5'],
    ['e3', 'No te aferres al peón: cierras {f2} y sacas piezas.', 'Do not cling to the pawn: shut the door on {f2} and develop.', 'g1f3'],
    ['Nxe5', 'Lo recupera.', 'They win it back.', 'e5c4'],
    ['Nc3', 'Todo limpio: tú tienes más centro.', 'All clean: you have more of the centre.', 'c3d5'],
  ])
  S('bud-nc6', 1, 'indias', 'El Budapest y defiende con {Nc6}: error', 'The Budapest, defending with {Nc6}: a mistake', 'BG Ng4 e3', [
    ['Nc6', 'Otro atacante… y se olvida de algo.', 'One more attacker… and they forget something.', 'c6e5'],
    ['Qxg4', 'Tu {e3} abrió el paso a la dama: caballo gratis.', 'Your {e3} opened the road for the queen: a free knight.', 'g4g7'],
  ], bad)
  F('bud-bb4', 2, 'indias', 'El Budapest y jaque en {b4}', 'The Budapest and a check on {b4}', 'BG Ng4 e3', [
    ['Bb4+', 'Un jaque natural… pero deja {g4} solo.', 'A natural check… but {g4} is left alone.', 'b4e1'],
    ['Bd2', 'Tapas atacando el alfil. Y tu dama ya mira a {g4}.', 'You block and hit the bishop. And your queen already eyes {g4}.', 'd1g4'],
  ])
  S('bud-ne4', 2, 'indias', 'El Budapest con {Ne4}', 'The Budapest with {Ne4}', 'BG', [
    ['Ne4', 'Más raro: busca trampas con {Bb4+}.', 'Rarer: it sets traps with {Bb4+}.', 'e4f2'],
    ['a3', 'Le quitas {b4}, y se acabaron las trampas.', 'You take {b4} away, and the traps are over.', 'a3b4'],
    'Nc6',
    ['Nf3', 'Peón de más. Luego {Nbd2} o {Qc2} contra {e4}.', 'A pawn up. Then {Nbd2} or {Qc2} against {e4}.', 'f3e5'],
  ])

  S('ben-b5', 1, 'indias', 'El gambito Benko: {c5} y {b5}', 'The Benko Gambit: {c5} and {b5}', 'I', [
    ['c5', 'Golpea {d4} desde el lado.', 'They hit {d4} from the side.', 'c5d4'],
    ['d5', 'Avanza: ganas sitio.', 'Push: you gain space.', 'd5c6'],
    ['b5', 'El gambito Benko: da un peón por las columnas a y b.', 'The Benko Gambit: a pawn for the a- and b-files.', 'b5c4'],
    ['cxb5', 'Acéptalo.', 'Accept it.', 'b5a6'],
    ['a6', 'Quiere abrir líneas.', 'They want open lines.', 'a6b5'],
    ['bxa6', 'También. Peón de más.', 'This one too. A pawn up.'],
    'Bxa6',
    ['Nc3', 'Sacas pieza.', 'You develop.', 'c3e4'],
    'd6',
    ...(full
      ? [
          ['e4', 'El centro entero. Que te quite el enroque no importa.', 'The whole centre. Losing the right to castle does not matter.', 'e4e5'],
          'Bxf1',
          ['Kxf1', 'Lo harás a mano: {g3} y rey a {g2}.', 'You will castle by hand: {g3} and king to {g2}.', 'g2g3'],
          'g6',
          ['g3', 'Primer paso.', 'Step one.'],
        ]
      : [
          ['Nf3', 'Sin prisa.', 'No rush.', 'f3g5'],
          'g6',
          ['g3', 'Alfil a {g2} y enroque: así no te quita el enroque con un cambio en {f1}.', 'Bishop to {g2} and castling: that way a trade on {f1} cannot stop you castling.', 'f1g2'],
        ]),
  ])
  F('ben-b5-e6', 3, 'indias', 'El Benko y {e6}: el gambito Blumenfeld', 'The Benko and {e6}: the Blumenfeld Gambit', 'BE b5 cxb5', [
    ['e6', 'Ataca {d5}.', 'They hit {d5}.', 'e6d5'],
    ['Nc3', 'Lo defiendes.', 'You defend it.', 'c3d5'],
  ])
  F('ben-b5-g6', 3, 'indias', 'El Benko: no retoma en {a6}', 'The Benko: no recapture on {a6}', 'BE b5 cxb5 a6 bxa6', [
    ['g6', 'Primero el alfil.', 'The bishop first.', 'f8g7'],
    ['Nc3', 'Sacas pieza.', 'You develop.', 'c3e4'],
  ])
  S('ben-d6', 1, 'indias', 'La Benoni: {c5} y {d6}', 'The Benoni: {c5} and {d6}', 'BE', [
    ['d6', 'Frena a tu peón.', 'They stop your pawn.', 'd6e5'],
    ['Nc3', 'Preparas {e4}.', 'You prepare {e4}.', 'c3e4'],
    ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
    ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
  ])
  F('ben-d6-e5', 2, 'indias', 'La Benoni: {c5}, {d6} y cierra con {e5}', 'The Benoni: {c5}, {d6} and closes with {e5}', 'BE d6 Nc3', [
    ['e5', 'Cierra el centro.', 'They close the centre.', 'e5d4'],
    ['e4', 'Tú tienes más sitio en los dos lados.', 'You have more space on both sides.', 'e4f5'],
  ])
  F('ben-d6-e6', 2, 'indias', 'La Benoni: {c5}, {d6} y {e6}', 'The Benoni: {c5}, {d6} and {e6}', 'BE d6 Nc3', [
    ['e6', 'Ataca {d5}.', 'They hit {d5}.', 'e6d5'],
    ['e4', 'Lo sostienes.', 'You support it.', 'e4d5'],
  ])
  S('ben-g6', 2, 'indias', 'La Benoni: {c5} y {g6}', 'The Benoni: {c5} and {g6}', 'BE', [
    ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
    ['Nc3', 'Sacas pieza.', 'You develop.', 'c3e4'],
    'Bg7',
    ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
  ])
  F('ben-e5', 2, 'indias', 'La Benoni: {c5} y cierra con {e5}', 'The Benoni: {c5} and closes with {e5}', 'BE', [
    ['e5', 'Cierra el centro.', 'They close the centre.', 'e5d4'],
    ['Nc3', 'Sacas pieza.', 'You develop.', 'c3e4'],
    'd6',
    ['e4', 'Tú tienes más sitio en los dos lados.', 'You have more space on both sides.', 'e4f5'],
  ])

  S('i-c6', 2, 'indias', '{Nf6} y {c6}', '{Nf6} and {c6}', 'I', [
    ['c6', 'Prepara {d5}: será una Eslava.', 'They prepare {d5}: it will be a Slav.', 'd7d5'],
    ['Nc3', 'Sacas pieza.', 'You develop.', 'c3e4'],
    ...(full ? ['d5', ['cxd5', 'Y ya estás en la Eslava del Cambio.', 'And you are in the Exchange Slav.', 'd5c6']] : []),
  ])
  S('i-b6', 2, 'indias', '{Nf6} y {b6}', '{Nf6} and {b6}', 'I', [
    ['b6', 'Alfil a {b7}, para frenar {e4}.', 'Bishop to {b7}, to hold back {e4}.', 'c8b7'],
    ['Nc3', 'Preparas {e4}.', 'You prepare {e4}.', 'c3e4'],
    'Bb7',
    ['Qc2', 'Otro apoyo: {e4} llega igual.', 'One more helper: {e4} comes anyway.', 'c2e4'],
  ])
  F('i-nc6', 3, 'indias', '{Nf6} y {Nc6}', '{Nf6} and {Nc6}', 'I', [
    ['Nc6', 'Mira a {d4}.', 'It eyes {d4}.', 'c6d4'],
    ['Nf3', 'Lo defiendes.', 'You defend it.', 'f3d4'],
  ])
}

/** 1.d4 y el rival no juega ni 1…d5 ni 1…Cf6. */
export function primeras(k, full) {
  const { S, F } = parts(k, full)
  S('eg-qb4', 1, 'primeras', 'El gambito Englund y su trampa: error', 'The Englund Gambit and its trap: a mistake', '', [
    'd4',
    ['e5', 'El gambito Englund: te da un peón a cambio de una trampa.', 'The Englund Gambit: they give a pawn for a trap.', 'e5d4'],
    ['dxe5', 'Tómalo.', 'Take it.', 'e5f6'],
    ['Nc6', 'Lo ataca.', 'They attack it.', 'c6e5'],
    ['Nf3', 'Lo defiendes.', 'You defend it.', 'f3e5'],
    ['Qe7', 'Otro atacante… y prepara un jaque.', 'One more attacker, and a check is coming.', 'e7b4'],
    ['Bf4', 'Lo defiendes otra vez.', 'You defend it again.', 'f4e5'],
    ['Qb4+', 'Ataca rey, {b2} y {f4} a la vez.', 'They hit king, {b2} and {f4} at once.', 'b4b2'],
    ['Bd2', 'Tapas atacando la dama.', 'You block and hit the queen.', 'd2b4'],
    ['Qxb2', 'Se lleva el peón.', 'They grab the pawn.', 'b2a1'],
    ['Nc3', '¡La clave! Nunca {Bc3}. Ahora {Rb1} y {Nd5} persiguen a la dama.', 'The key! Never {Bc3}. Now {Rb1} and {Nd5} hunt the queen.', 'c3d5'],
  ], { mistake: 1 })
  S('eg-d6', 1, 'primeras', '{e5} y ofrece otro peón con {d6}', '{e5} and offers another pawn with {d6}', 'EG', [
    ['d6', 'Quiere abrir líneas.', 'They want open lines.', 'd6e5'],
    ['Nf3', 'Sacas pieza y defiendes.', 'You develop and defend.', 'f3e5'],
    'Nc6',
    ['exd6', 'Peón de más y nada que temer.', 'A pawn up and nothing to fear.', 'd6c7'],
  ])
  F('eg-d6-dxe5', 2, 'primeras', '{e5}, {d6} y recupera el peón: error', '{e5}, {d6} and takes the pawn back: a mistake', 'EG d6 Nf3', [
    ['dxe5', 'Cree que lo recupera.', 'They think they win it back.', 'e5d4'],
    ['Qxd8+', 'Cambias damas: su rey se queda en medio.', 'You trade queens: their king is stuck in the middle.', 'd8e8'],
    'Kxd8',
    ['Nxe5', 'Y el peón vuelve a ser tuyo, con {f7} atacado.', 'And the pawn is yours again, with {f7} hit.', 'e5f7'],
  ], bad)
  F('eg-d6-bg4', 2, 'primeras', '{e5}, {d6} y clava', '{e5}, {d6} and pins', 'EG d6 Nf3', [
    ['Bg4', 'Clava el caballo.', 'They pin the knight.', 'g4f3'],
    ['Bg5', 'Atacas la dama. Si {f6}, abre más a su rey.', 'You hit the queen. After {f6}, their king opens up more.', 'g5d8'],
  ])
  F('eg-nc6-bc5', 2, 'primeras', 'Englund con {Bc5}: error', 'Englund with {Bc5}: a mistake', 'EG Nc6 Nf3', [
    ['Bc5', 'Mira a {f2}.', 'It eyes {f2}.', 'c5f2'],
    ['Nc3', 'El peón sigue siendo tuyo y sacas piezas.', 'The pawn is still yours, and you develop.', 'c3d5'],
  ], bad)
  F('eg-nc6-d6', 2, 'primeras', 'Englund con {Nc6} y {d6}', 'Englund with {Nc6} and {d6}', 'EG Nc6 Nf3', [
    ['d6', 'Ofrece otro peón para abrir líneas.', 'They offer another pawn to open lines.', 'd6e5'],
    ['exd6', 'Peón de más y nada que temer.', 'A pawn up and nothing to fear.', 'd6c7'],
    'Bxd6',
    ['Nc3', 'Saca piezas y enroca pronto.', 'Bring your pieces out and castle soon.', 'c3d5'],
  ])
  F('eg-f6', 2, 'primeras', '{e5} y {f6}', '{e5} and {f6}', 'EG', [
    ['f6', 'Ofrece otro cambio.', 'They offer another trade.', 'f6e5'],
    ['Nf3', 'Sacas pieza.', 'You develop.', 'f3e5'],
    'fxe5',
    ['Nxe5', 'Peón de más, y su rey se ha quedado sin pared.', 'A pawn up, and their king has lost its wall.'],
  ])
  S('eg-bc5', 2, 'primeras', '{e5} y alfil a {c5}: error', '{e5} and bishop to {c5}: a mistake', 'EG', [
    ['Bc5', 'Mira a {f2}.', 'It eyes {f2}.', 'c5f2'],
    ['Nf3', 'Sacas pieza y guardas el peón.', 'You develop and keep the pawn.', 'f3e5'],
  ], bad)

  S('be-e5', 1, 'primeras', '{c5} en la primera y cierra con {e5}', '{c5} on move one, closing with {e5}', '', [
    'd4',
    ['c5', 'Golpea {d4} desde el lado.', 'They hit {d4} from the side.', 'c5d4'],
    ['d5', 'Avanza: ganas sitio.', 'Push: you gain space.', 'd5c6'],
    ['e5', 'Cierra, y su alfil de {f8} se queda sin vida.', 'They close, and the {f8} bishop has no future.', 'e5d4'],
    ['e4', 'Aquí es mejor que {c4}: tu alfil respira.', 'Better than {c4} here: your bishop can breathe.', 'e4f5'],
    'd6',
    ['Nc3', 'Sacas pieza.', 'You develop.', 'c3e4'],
  ])
  S('be-d6', 1, 'primeras', '{c5} en la primera y {d6}', '{c5} on move one and {d6}', 'BN', [
    ['d6', 'Frena a tu peón.', 'They stop your pawn.', 'd6e5'],
    ['e4', 'Dos peones en el centro.', 'Two pawns in the centre.', 'e4e5'],
    'Nf6',
    ['Nc3', 'Defiendes {e4}.', 'You defend {e4}.', 'c3e4'],
  ])
  S('be-e6', 2, 'primeras', '{c5} en la primera y {e6}', '{c5} on move one and {e6}', 'BN', [
    ['e6', 'Ataca {d5}.', 'They hit {d5}.', 'e6d5'],
    ['e4', 'Lo sostienes.', 'You support it.', 'e4d5'],
    ['exd5', 'Cambia.', 'They trade.'],
    ['exd5', 'Tu peón de {d5} les quita sitio.', 'Your {d5} pawn takes their space.', 'd5c6'],
  ])
  S('be-nf6', 2, 'primeras', '{c5} en la primera y {Nf6}', '{c5} on move one and {Nf6}', 'BN', [
    ['Nf6', 'Ataca {d5}.', 'They hit {d5}.', 'f6d5'],
    ['Nc3', 'Lo defiendes y preparas {e4}.', 'You defend it and prepare {e4}.', 'c3e4'],
  ])
  F('be-g6', 2, 'primeras', '{c5} en la primera y {g6}', '{c5} on move one and {g6}', 'BN', [
    ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
    ['e4', 'Dos peones en el centro.', 'Two pawns in the centre.', 'e4e5'],
  ])

  S('p-e6-c5', 1, 'primeras', '{e6} y golpea con {c5}', '{e6} and strikes with {c5}', '', [
    'd4',
    ['e6', 'No enseña su plan. Con {d5} o {Nf6} vuelves a lo tuyo.', 'They hide the plan. With {d5} or {Nf6} you are back on your path.', 'd7d5'],
    ['c4', 'Lo mismo de siempre.', 'The same as always.', 'c4d5'],
    ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
    ['d5', 'Avanza: ganas sitio.', 'Push: you gain space.', 'd5c6'],
    'exd5',
    ['cxd5', 'Tu peón de {d5} les quita sitio.', 'Your {d5} pawn takes their space.', 'd5c6'],
    'd6',
    ['Nc3', 'Sacas pieza y preparas {e4}.', 'You develop and prepare {e4}.', 'c3e4'],
  ])
  S('p-e6-b6', 1, 'primeras', '{e6} y {b6}', '{e6} and {b6}', 'd4 e6 c4', [
    ['b6', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
    ['e4', 'Sin {Nf6} no hay quien te frene: el centro entero.', 'With no {Nf6}, nobody stops you: the whole centre.', 'e4e5'],
    'Bb7',
    ['Nc3', 'Defiendes {e4}.', 'You defend {e4}.', 'c3e4'],
  ])
  S('p-e6-d6', 2, 'primeras', '{e6} y {d6}', '{e6} and {d6}', 'd4 e6 c4', [
    ['d6', 'Muy atrás.', 'Very passive.', 'd6e5'],
    ['Nc3', 'Sacas pieza y preparas {e4}.', 'You develop and prepare {e4}.', 'c3e4'],
  ])
  S('p-c6', 1, 'primeras', '{c6} desde la primera jugada', '{c6} on move one', '', [
    'd4',
    ['c6', 'Prepara {d5}: será una Eslava.', 'They prepare {d5}: it will be a Slav.', 'd7d5'],
    ['c4', 'Lo mismo de siempre.', 'The same as always.', 'c4d5'],
    ['d6', 'Aquí cambia de idea.', 'Here they change their mind.', 'd6e5'],
    ['Nc3', 'Sacas pieza y preparas {e4}.', 'You develop and prepare {e4}.', 'c3e4'],
  ])
  S('p-d6-e5', 1, 'primeras', '{d6} y avanza {e5}', '{d6} and pushes {e5}', '', [
    'd4',
    ['d6', 'Quiere {e5}.', 'They want {e5}.', 'e7e5'],
    ['c4', 'Lo mismo de siempre.', 'The same as always.', 'c4d5'],
    ['e5', 'Golpea ya.', 'They strike already.', 'e5d4'],
    ['Nf3', 'Sostienes {d4} sacando pieza.', 'You support {d4} while developing.', 'f3e5'],
    ['exd4', 'Cambia.', 'They trade.'],
    ['Nxd4', 'Tu caballo manda en el centro.', 'Your knight rules the centre.', 'd4f5'],
  ])
  S('p-d6-nf6', 2, 'primeras', '{d6} y {Nf6}', '{d6} and {Nf6}', 'd4 d6 c4', [
    ['Nf6', 'Frena {e4}.', 'They hold back {e4}.', 'f6e4'],
    ['Nc3', 'Sacas pieza y preparas {e4}.', 'You develop and prepare {e4}.', 'c3e4'],
  ])
  F('p-d6-nd7', 2, 'primeras', '{d6} y {Nd7}', '{d6} and {Nd7}', 'd4 d6 c4', [
    ['Nd7', 'Apoya {e5}.', 'They support {e5}.', 'd7e5'],
    ['Nc3', 'Sacas pieza y preparas {e4}.', 'You develop and prepare {e4}.', 'c3e4'],
  ])
  F('p-d6-bf5', 2, 'primeras', '{d6} y {Bf5}', '{d6} and {Bf5}', 'd4 d6 c4', [
    ['Bf5', 'Alfil fuera.', 'Bishop out.', 'f5e4'],
    ['Nc3', 'Sacas pieza y preparas {e4}.', 'You develop and prepare {e4}.', 'c3e4'],
  ])
  S('p-d6-g6', 2, 'primeras', '{d6} y {g6}', '{d6} and {g6}', 'd4 d6 c4', [
    ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
    ['Nc3', 'Sacas pieza y preparas {e4}.', 'You develop and prepare {e4}.', 'c3e4'],
  ])
  S('p-g6', 1, 'primeras', '{g6} desde la primera jugada', '{g6} on move one', '', [
    'd4',
    ['g6', 'Deja el centro para ti.', 'They leave the centre to you.', 'f8g7'],
    ['c4', 'Lo mismo de siempre.', 'The same as always.', 'c4d5'],
    'Bg7',
    ['Nc3', 'Sacas pieza y preparas {e4}.', 'You develop and prepare {e4}.', 'c3e4'],
    'd6',
    full
      ? ['e4', 'El centro entero.', 'The whole centre.', 'e4e5']
      : ['g3', 'Alfil a {g2}, como contra toda India de Rey.', 'Bishop to {g2}, as against any King’s Indian.', 'f1g2'],
  ])
  F('p-g6-c5', 2, 'primeras', '{g6} y golpea con {c5}', '{g6} and strikes with {c5}', 'd4 g6 c4 Bg7 Nc3', [
    ['c5', 'Dos atacantes contra {d4}.', 'Two attackers against {d4}.', 'c5d4'],
    ['d5', 'Avanza: ganas sitio.', 'Push: you gain space.', 'd5c6'],
  ])
  F('p-g6-d5', 2, 'primeras', '{g6} y {d5}', '{g6} and {d5}', 'd4 g6 c4', [
    ['d5', 'Golpea tu centro.', 'They hit your centre.', 'd5c4'],
    ['cxd5', 'Tomas.', 'You take.'],
    'Qxd5',
    ['Nc3', 'Sacas pieza atacándola.', 'You develop and hit it.', 'c3d5'],
  ])
  S('p-b6', 1, 'primeras', '{b6} desde la primera jugada', '{b6} on move one', '', [
    'd4',
    ['b6', 'Alfil a la diagonal larga.', 'Bishop to the long diagonal.', 'c8b7'],
    ['c4', 'Lo mismo de siempre.', 'The same as always.', 'c4d5'],
    'Bb7',
    ['Nc3', 'Sacas pieza y preparas {e4}.', 'You develop and prepare {e4}.', 'c3e4'],
    'e6',
    ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
    ['Bb4', 'Presiona el que defiende {e4}.', 'They press the defender of {e4}.', 'b4c3'],
    ['Bd3', 'Otro defensor.', 'One more defender.', 'd3e4'],
  ])
  S('p-nc6-e5', 2, 'primeras', '{Nc6} y avanza {e5}: error', '{Nc6} and pushes {e5}: a mistake', '', [
    'd4',
    ['Nc6', 'Ataca {d4}.', 'They hit {d4}.', 'c6d4'],
    ['Nf3', 'Aquí, primero el caballo: defiendes {d4} y frenas {e5}.', 'Here the knight comes first: you defend {d4} and stop {e5}.', 'f3d4'],
    ['e5', 'Avanza de golpe.', 'They push at once.', 'e5d4'],
    ['dxe5', 'Tomas.', 'You take.', 'e5f6'],
    ['Nxe5', 'Come sin mirar.', 'They take without looking.'],
    ['Nxe5', 'Un caballo gratis: nadie lo defendía.', 'A free knight: nobody was defending it.', 'e5f7'],
  ], { mistake: 3 })
  S('p-nc6-d5', 2, 'primeras', '{Nc6} y {d5}', '{Nc6} and {d5}', 'd4 Nc6 Nf3', [
    ['d5', 'Ocupa el centro, con el peón c tapado.', 'They take the centre, with the c-pawn blocked.', 'd5e4'],
    ['c4', 'Y ahora sí: tu golpe. Es la Chigorin por otro camino.', 'And now your strike. It is the Chigorin by another road.', 'c4d5'],
  ])
}
