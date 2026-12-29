// Eslava (1.d4 d5 2.c4 c6), con negras. node scripts/guides/eslava.mjs
import { maker } from './maker.mjs'
import { early, knightC3, london, londonRare } from './sin-c4.mjs'
const k = maker([
  // Las que se apoyan en otra van antes que ella.
  ['MO', 'MB e3 e6 Bxc4 Bb4 O-O O-O'],
  ['MB', 'M a4 Bf5'],
  ['M', 'N Nc3 dxc4'],
  ['EC', 'EE Nc3 e6'],
  ['EE', 'N e3 Bf5'],
  ['N', 'S Nf3 Nf6'],
  ['XC', 'X Nc3 Nf6'],
  ['X', 'S cxd5 cxd5'],
  ['C', 'S Nc3 Nf6'],
  ['S', 'd4 d5 c4 c6'],
  ['LD', 'LC c3 Nc6 Nbd2 Bd6'],
  ['LC', 'L e3 e6 Nf3 c5'],
  ['L', 'd4 d5 Bf4 Nf6'],
  ['ZE', 'Z e3 Bf5'],
  ['Z', 'd4 d5 Nf3 Nf6'],
  ['NC', 'd4 d5 Nc3 Nf6'],
  ['E', 'd4 d5 e3 Nf6'],
])
const { S, P, V, J, save } = k
const bad = { mistake: 0 }

// ── 3.Cf3 y 4.Cc3 ──
S('principal', 1, 'caballos', 'La Eslava, de principio a fin', 'The Slav, from start to finish', '', [
  ['d4', 'Ocupa el centro.', 'They take the centre.'],
  ['d5', 'Tú también: le frenas {e4}.', 'So do you: you hold back {e4}.', 'd5e4'],
  ['c4', 'El gambito de dama: ataca tu peón.', 'The Queen’s Gambit: they hit your pawn.', 'c4d5'],
  ['c6', 'La Eslava: lo sostienes con este peón. Así tu alfil de {c8} no se queda encerrado.', 'The Slav: you support it with this pawn. That way your {c8} bishop is not shut in.', 'c6d5'],
  ['Nf3', 'Saca el caballo.', 'They bring the knight out.', 'f3e5'],
  ['Nf6', 'Tú también, y vigilas {e4}.', 'So do you, and you watch {e4}.', 'f6e4'],
  ['Nc3', 'Más presión sobre {d5}. Pero deja {c4} sin defensa.', 'More pressure on {d5}. But it leaves {c4} undefended.', 'c3d5'],
  ['dxc4', '¡Tómalo! Amenazas quedártelo con {b5}.', 'Take it! You threaten to keep it with {b5}.', 'b7b5'],
  ['a4', 'Impide {b5}. A cambio, la casilla {b4} queda libre para ti.', 'They stop {b5}. In return, the {b4} square is yours.', 'a4b5'],
  ['Bf5', 'La gran idea: el alfil sale antes de cerrar con {e6}. Y frena {e4}.', 'The big idea: the bishop gets out before you close with {e6}. And it holds back {e4}.', 'f5e4'],
  ['e3', 'Abre paso a su alfil: va a por {c4}.', 'They open the way for the bishop: it goes for {c4}.', 'f1c4'],
  ['e6', 'Ahora sí, con el alfil ya fuera.', 'Now you can, with the bishop already out.', 'f8b4'],
  ['Bxc4', 'Recupera el peón.', 'They win the pawn back.', 'c4e6'],
  ['Bb4', 'A la casilla que te dejó {a4}: su peón ya no puede echarte. Y presionas el caballo.', 'To the square {a4} gave you: that pawn can no longer chase you. And you press the knight.', 'b4c3'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['O-O', 'El tuyo también.', 'Yours too.'],
  ['Qe2', 'Prepara {e4}.', 'They prepare {e4}.', 'e3e4'],
  ['Nbd7', 'La última pieza menor. Apoya {e5} y {c5}.', 'The last minor piece. It supports {e5} and {c5}.', 'd7e5'],
  ['e4', 'Llega su centro, y echa a tu alfil.', 'Their centre arrives, and it kicks your bishop.', 'e4f5'],
  ['Bg6', 'Te apartas sin perder nada. Si adelanta {e5}, {Nd5} es una casa perfecta.', 'You step back and lose nothing. If they push {e5}, {Nd5} is a perfect home.', 'g6e4'],
])
S('mo-qb3', 2, 'caballos', 'La principal con la dama en {b3}', 'The main line with the queen on {b3}', 'MO', [
  ['Qb3', 'Ataca tu alfil de {b4}.', 'They hit your {b4} bishop.', 'b3b4'],
  ['Qe7', 'Lo defiendes con la dama.', 'The queen defends it.', 'e7b4'],
])
S('mo-nh4', 1, 'caballos', 'La principal y va a por tu alfil', 'The main line, chasing your bishop', 'MO', [
  ['Nh4', 'Quiere cambiar tu alfil.', 'They want to trade your bishop.', 'h4f5'],
  ['Nbd7', 'Deja que lo haga: tú sigues sacando piezas.', 'Let them: you keep developing.', 'd7e5'],
  ['Nxf5', 'Cambia.', 'They trade.'],
  ['exf5', 'Tu peón de {f5} ahora vigila {e4}.', 'Your {f5} pawn now watches {e4}.', 'f5e4'],
])
S('mo-bd2', 3, 'caballos', 'La principal con {Bd2}', 'The main line with {Bd2}', 'MO', [
  ['Bd2', 'Protege el caballo.', 'They protect the knight.', 'd2c3'],
  ['Nbd7', 'Tus pasos no cambian.', 'Your steps do not change.', 'd7e5'],
])
S('mb-qb3', 2, 'caballos', 'Ataca {b4} antes de enrocar', 'Hits {b4} before castling', 'MB e3 e6 Bxc4 Bb4', [
  ['Qb3', 'Ataca el alfil.', 'They hit the bishop.', 'b3b4'],
  ['a5', 'Lo sostienes con el peón: ahí se queda.', 'You support it with a pawn: it stays there.', 'a5b4'],
])
S('mb-bd2', 3, 'caballos', '{Bd2} antes de enrocar', '{Bd2} before castling', 'MB e3 e6 Bxc4 Bb4', [
  ['Bd2', 'Quita la presión sobre {c3}.', 'They ease the pressure on {c3}.', 'd2c3'],
  ['O-O', 'Rey a salvo. Todo sigue igual.', 'King safe. Nothing changes.'],
])
S('mb-e3-nh4', 2, 'caballos', '{a4}, {e3} y va a por tu alfil', '{a4}, {e3} and chases your bishop', 'MB e3 e6', [
  ['Nh4', 'Va a por tu alfil.', 'They go for your bishop.', 'h4f5'],
  ['Bg4', 'Te apartas atacando a la dama.', 'You step away and hit the queen.', 'g4d1'],
])
S('mb-e3-ne5', 3, 'caballos', '{a4}, {e3} y salta a {e5}', '{a4}, {e3} and jumps to {e5}', 'MB e3 e6', [
  ['Ne5', 'El caballo va a por {c4}.', 'The knight goes for {c4}.', 'e5c4'],
  ['Bb4', 'Tu casilla de siempre.', 'Your usual square.', 'b4c3'],
])
S('mb-ne5', 2, 'caballos', '{a4} y salta a {e5}', '{a4} and jumps to {e5}', 'MB', [
  ['Ne5', 'Recupera {c4} con el caballo.', 'They win {c4} back with the knight.', 'e5c4'],
  ['Nbd7', 'Le ofreces cambiarlo.', 'You offer to trade it.', 'd7e5'],
  ['Nxc4', 'Peón recuperado.', 'Pawn recovered.', 'c4e5'],
  ['Nb6', 'Ofreces otro cambio: si acepta, retomas y ganas una columna abierta.', 'You offer another trade: if they accept, you take back and get an open file.', 'b6c4'],
  ['Ne5', 'Lo evita.', 'They avoid it.', 'e5f7'],
  ['a5', 'Frenas su peón de {a4} y te aseguras la casilla {b4}.', 'You stop the {a4} pawn and make {b4} yours for good.', 'a5b4'],
])
S('mb-nh4', 2, 'caballos', '{a4} y va a por tu alfil', '{a4} and chases your bishop', 'MB', [
  ['Nh4', 'Ataca tu alfil.', 'They hit your bishop.', 'h4f5'],
  ['e6', 'No pierdas tiempo: que lo cambie.', 'Waste no time: let them trade.', 'e6f5'],
  ['Nxf5', 'Lo cambia.', 'They trade it.'],
  ['exf5', 'Tu peón vigila {e4}, y conservas el de {c4} por ahora.', 'Your pawn watches {e4}, and you keep {c4} for now.', 'f5e4'],
])
S('mb-bg5', 3, 'caballos', '{a4} y clava', '{a4} and the pin', 'MB', [
  ['Bg5', 'Va a por el defensor de {e4}.', 'They go after the guard of {e4}.', 'g5f6'],
  ['Ne4', 'Saltas y atacas el alfil.', 'You jump in and hit the bishop.', 'e4g5'],
])
S('mb-g3', 3, 'caballos', '{a4} y {g3}', '{a4} and {g3}', 'MB', [
  ['g3', 'Alfil a {g2}. Tardará en recuperar {c4}.', 'Bishop to {g2}. Winning {c4} back will take a while.', 'f1g2'],
  ['Na6', 'Camino de {b4}: allí ningún peón puede echarlo.', 'On the way to {b4}: no pawn can chase it from there.', 'a6b4'],
])
S('mb-bf4', 3, 'caballos', '{a4} y {Bf4}', '{a4} and {Bf4}', 'MB', [
  ['Bf4', 'Saca el alfil antes de {e3}.', 'The bishop comes out before {e3}.', 'f4e5'],
  ['e6', 'Tus pasos: luego {Bb4}.', 'Your steps: {Bb4} comes next.', 'f8b4'],
])
S('m-e3', 1, 'caballos', 'No frena {b5}: juega {e3}', 'Does not stop {b5}: plays {e3}', 'M', [
  ['e3', 'Quiere recuperar {c4}, pero no frena {b5}.', 'They want {c4} back, but they do not stop {b5}.', 'f1c4'],
  ['b5', 'Defiendes el peón de más.', 'You defend the extra pawn.', 'b5c4'],
  ['a4', 'Ataca la cadena.', 'They hit the chain.', 'a4b5'],
  ['b4', 'No cambies: avanza y echa a su caballo.', 'Do not trade: push and kick the knight.', 'b4c3'],
  ['Na2', 'El caballo se va al borde.', 'The knight goes to the edge.', 'a2b4'],
  ['e6', 'Devuelves el peón y abres paso a tu alfil: sostiene {b4}.', 'You give the pawn back and open the way for your bishop: it holds {b4}.', 'f8b4'],
  ['Bxc4', 'Lo recupera.', 'They win it back.', 'c4e6'],
  ['Be7', 'Y a enrocar. Su caballo de {a2} sigue mal colocado.', 'And you castle next. The {a2} knight is still badly placed.'],
])
S('m-e3-ne4', 2, 'caballos', '{e3} y lleva el caballo a {e4}: error', '{e3} and the knight goes to {e4}: a mistake', 'M e3 b5 a4 b4', [
  ['Ne4', 'Nadie lo defiende ahí.', 'Nobody defends it there.', 'e4f6'],
  ['Nxe4', 'Caballo gratis.', 'A free knight.', 'e4f2'],
], bad)
S('m-e3-nb1', 3, 'caballos', '{e3} y el caballo vuelve a casa', '{e3} and the knight goes home', 'M e3 b5 a4 b4', [
  ['Nb1', 'Vuelve atrás.', 'It goes back.', 'b1d2'],
  ['Ba6', 'Defiendes {c4} con el alfil.', 'The bishop defends {c4}.', 'a6c4'],
])
S('m-e3-be2', 3, 'caballos', '{e3} y luego {Be2}', '{e3} and then {Be2}', 'M e3 b5', [
  ['Be2', 'Se olvida del peón.', 'They forget about the pawn.', 'e2c4'],
  ['Bb7', 'Refuerzas {c6}: tu cadena aguanta.', 'You back up {c6}: your chain holds.', 'b7c6'],
])
S('m-e3-ne5', 3, 'caballos', '{e3} y salta a {e5}', '{e3} and jumps to {e5}', 'M e3 b5', [
  ['Ne5', 'Mira a {c6} y a {f7}.', 'It eyes {c6} and {f7}.', 'e5c6'],
  ['e6', 'Cierras el paso y sacas el alfil. El peón sigue siendo tuyo.', 'You shut the door and free the bishop. The pawn is still yours.', 'f8b4'],
])
S('m-e4', 1, 'caballos', 'Se lanza con {e4}', 'Goes all in with {e4}', 'M', [
  ['e4', 'Todo el centro a cambio de un peón. Es lo que más se juega aquí entre aficionados.', 'The whole centre for a pawn. Among club players it is the most common choice here.', 'e4e5'],
  ['b5', 'Te quedas el peón. Y {b4} viene detrás.', 'You keep the pawn. And {b4} comes next.', 'b5b4'],
  ['e5', 'Echa a tu caballo.', 'They kick your knight.', 'e5f6'],
  ['Nd5', 'En el centro, y defendido.', 'In the centre, and defended.', 'd5c3'],
  ['a4', 'Ataca la cadena.', 'They hit the chain.', 'a4b5'],
  ['e6', 'Refuerzas {d5} y no sueltas nada. El peón de más sigue en tus manos.', 'You back up {d5} and give nothing away. The extra pawn is still yours.', 'e6d5'],
])
S('m-e4-nxd5', 1, 'caballos', '{e4}, {e5} y cambia caballos: error', '{e4}, {e5} and trades knights: a mistake', 'M e4 b5 e5 Nd5', [
  ['Nxd5', 'Te ayuda a cerrar el centro.', 'It helps you to close the centre.'],
  ['cxd5', 'Un peón de más, y toda la cadena defendida.', 'A pawn up, and the whole chain is defended.', 'd5c4'],
], bad)
S('m-e4-e5-be2', 2, 'caballos', '{e4}, {e5} y {Be2}', '{e4}, {e5} and {Be2}', 'M e4 b5 e5 Nd5', [
  ['Be2', 'Va a enrocar.', 'They are about to castle.'],
  ['Bf5', 'Tu alfil sale, como siempre, antes de {e6}.', 'Your bishop comes out, as always, before {e6}.', 'f5e4'],
])
S('m-e4-a4', 2, 'caballos', '{e4} y ataca con {a4}', '{e4} and hits back with {a4}', 'M e4 b5', [
  ['a4', 'Ataca la cadena antes de tiempo.', 'They hit the chain too early.', 'a4b5'],
  ['b4', 'Echas al caballo que defendía {e4}.', 'You kick the knight that was guarding {e4}.', 'b4c3'],
  ['Na2', 'Se va al borde.', 'It goes to the edge.', 'a2b4'],
  ['Nxe4', 'Y te comes el centro.', 'And you eat the centre.', 'e4f2'],
])
S('m-e4-a4-nb1', 3, 'caballos', '{e4}, {a4} y el caballo a casa', '{e4}, {a4} and the knight goes home', 'M e4 b5 a4 b4', [
  ['Nb1', 'Se aparta por aquí.', 'It steps away here.', 'b1d2'],
  ['Nxe4', 'El mismo premio.', 'The same prize.', 'e4f2'],
])
S('m-e4-be2', 2, 'caballos', '{e4} y {Be2}', '{e4} and {Be2}', 'M e4 b5', [
  ['Be2', 'Saca pieza sin prisa.', 'They develop calmly.', 'e2c4'],
  ['e6', 'Defiendes {b5} y {d5}, y abres paso al alfil.', 'You defend {b5} and {d5}, and open the way for the bishop.', 'f8b4'],
])
S('m-e4-bg5', 3, 'caballos', '{e4} y {Bg5}', '{e4} and {Bg5}', 'M e4 b5', [
  ['Bg5', 'Va a por tu caballo.', 'They go for your knight.', 'g5f6'],
  ['h6', 'Pregúntale enseguida qué quiere hacer.', 'Ask the bishop at once.', 'h6g5'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['m-bg5', 'Bg5', 2, 'No frena {b5}: clava', 'Does not stop {b5}: pins', 'Va a por tu caballo y se olvida de {c4}.', 'They go for your knight and forget about {c4}.', 'g5f6'],
  ['m-bf4', 'Bf4', 2, 'No frena {b5}: {Bf4}', 'Does not stop {b5}: {Bf4}', 'Saca el alfil y se olvida de {c4}.', 'The bishop comes out and {c4} is forgotten.', 'f4c7'],
  ['m-g3', 'g3', 3, 'No frena {b5}: {g3}', 'Does not stop {b5}: {g3}', 'Prefiere la diagonal larga al peón.', 'They prefer the long diagonal to the pawn.', 'f1g2'],
  ['m-ne5', 'Ne5', 3, 'No frena {b5}: {Ne5}', 'Does not stop {b5}: {Ne5}', 'Va a por {c4} con el caballo.', 'The knight goes for {c4}.', 'e5c4'],
])
  S(id, d, 'caballos', es, en, 'M', [[mv, tes, ten, ar], ['b5', 'Si no juega {a4}, siempre lo mismo: te quedas el peón.', 'If they skip {a4}, always the same: you keep the pawn.', 'b5c4']])

// ── 4.e3 ──
S('e3', 1, 'e3', 'La tranquila: {e3}', 'The quiet one: {e3}', 'N', [
  ['e3', 'Defiende {c4}, pero encierra a su alfil de {c1}.', 'They defend {c4}, but shut in the {c1} bishop.', 'f1c4'],
  ['Bf5', 'El tuyo, en cambio, sale. Esa es la diferencia.', 'Yours gets out instead. That is the difference.', 'f5b1'],
  ['Nc3', 'Más presión sobre {d5}.', 'More pressure on {d5}.', 'c3d5'],
  ['e6', 'Ahora cierras, con el alfil fuera.', 'Now you close, with the bishop outside.', 'e6d5'],
  ['Nh4', 'Va a por tu alfil.', 'They go for your bishop.', 'h4f5'],
  ['Bg6', 'Deja que lo cambie aquí.', 'Let them trade it here.', 'g6b1'],
  ['Nxg6', 'Lo cambia.', 'They trade it.'],
  ['hxg6', 'Con el peón h: tu torre despierta sin moverse.', 'With the h-pawn: your rook wakes up without moving.', 'h8h2'],
])
S('e3-bd3', 1, 'e3', '{e3}, {Nc3} y ofrece el cambio en {d3}', '{e3}, {Nc3} and offers a trade on {d3}', 'EC', [
  ['Bd3', 'Quiere cambiar alfiles.', 'They want to trade bishops.', 'd3f5'],
  ['Bxd3', 'Cambias: el suyo era el bueno.', 'You trade: theirs was the good one.', 'd3c4'],
  'Qxd3',
  ['Nbd7', 'Posición tranquila y sin problemas.', 'A calm position with no worries.', 'd7e5'],
])
S('e3-be2', 1, 'e3', '{e3}, {Nc3} y {Be2}', '{e3}, {Nc3} and {Be2}', 'EC', [
  ['Be2', 'Va a enrocar.', 'They are about to castle.', 'e2c4'],
  ['Nbd7', 'Sacas la otra pieza. {Bd6} y enroque después.', 'You develop. {Bd6} and castling come next.', 'd7e5'],
])
S('e3-nh4-be2', 3, 'e3', '{e3}, {Nh4} y no cambia', '{e3}, {Nh4} and no trade', 'EC Nh4 Bg6', [
  ['Be2', 'Deja el cambio para luego.', 'They leave the trade for later.', 'e2h5'],
  ['Nbd7', 'Sigues con tus pasos.', 'You go on with your steps.', 'd7e5'],
])
S('e3-cxd5', 2, 'e3', '{e3}, {Nc3} y cambia en {d5}', '{e3}, {Nc3} and trades on {d5}', 'EC', [
  ['cxd5', 'Cambia peones.', 'They trade pawns.'],
  ['cxd5', 'Con el peón c: tu caballo tendrá {c6}.', 'With the c-pawn: your knight will have {c6}.', 'b8c6'],
])
S('e3-qb3', 2, 'e3', '{e3}, {Nc3} y ataca {b7}', '{e3}, {Nc3} and hits {b7}', 'EC', [
  ['Qb3', 'Ataca el peón que dejó tu alfil.', 'They hit the pawn your bishop left behind.', 'b3b7'],
  ['Qb6', 'Lo defiendes y ofreces el cambio de damas.', 'You defend it and offer a queen trade.', 'b6b3'],
])
S('e3-a3', 2, 'e3', '{e3}, {Nc3} y {a3}', '{e3}, {Nc3} and {a3}', 'EC', [
  ['a3', 'Un turno tranquilo.', 'A quiet move.', 'a3b4'],
  ['Nbd7', 'Tus pasos.', 'Your steps.', 'd7e5'],
])
S('e3-bd2', 3, 'e3', '{e3}, {Nc3} y {Bd2}', '{e3}, {Nc3} and {Bd2}', 'EC', [
  ['Bd2', 'Muy modesto.', 'Very modest.'],
  ['Nbd7', 'Sacas pieza y preparas {Bd6}.', 'You develop and prepare {Bd6}.', 'd7e5'],
])
S('e3-c5', 3, 'e3', '{e3}, {Nc3} y avanza a {c5}', '{e3}, {Nc3} and pushes to {c5}', 'EC', [
  ['c5', 'Gana sitio y suelta {d5}.', 'They gain space and let go of {d5}.', 'c5b6'],
  ['Nbd7', 'Preparas {e5}: con {d5} tranquilo, el centro es tuyo.', 'You prepare {e5}: with {d5} safe, the centre is yours.', 'e6e5'],
])
S('e3-bd3-pronto', 2, 'e3', '{e3} y {Bd3} enseguida', '{e3} and {Bd3} at once', 'EE', [
  ['Bd3', 'Ofrece el cambio.', 'They offer the trade.', 'd3f5'],
  ['Bxd3', 'Cambias.', 'You trade.', 'd3c4'],
  'Qxd3',
  ['e6', 'Y tus pasos: caballo a {d7}, alfil fuera y enroque.', 'And your steps: knight to {d7}, bishop out and castling.', 'e6d5'],
])
S('e3-cxd5-qb3', 1, 'e3', '{e3}, cambia y ataca {b7}', '{e3}, trades and hits {b7}', 'EE', [
  ['cxd5', 'Cambia peones.', 'They trade pawns.'],
  ['cxd5', 'Con el peón c.', 'With the c-pawn.', 'b8c6'],
  ['Qb3', 'La prueba de fuego: ataca {b7}.', 'The real test: they hit {b7}.', 'b3b7'],
  ['Qc7', 'La dama lo defiende. {Nc6} viene después.', 'The queen defends it. {Nc6} comes next.', 'c7b7'],
])
S('e3-cxd5-nc3', 2, 'e3', '{e3}, cambia, {Nc3} y ataca {b7}', '{e3}, trades, {Nc3} and hits {b7}', 'EE cxd5 cxd5', [
  ['Nc3', 'Presiona {d5}.', 'They press {d5}.', 'c3d5'],
  ['e6', 'Lo refuerzas.', 'You back it up.', 'e6d5'],
  ['Qb3', 'Y ahora {b7}.', 'And now {b7}.', 'b3b7'],
  ['Qc7', 'La misma defensa.', 'The same defence.', 'c7b7'],
])
S('e3-qb3-pronto', 2, 'e3', '{e3} y la dama a {b3}', '{e3} and the queen to {b3}', 'EE', [
  ['Qb3', 'A por {b7}.', 'Going for {b7}.', 'b3b7'],
  ['Qb6', 'Defiendes y ofreces el cambio.', 'You defend and offer the trade.', 'b6b3'],
])
S('e3-nh4-pronto', 3, 'e3', '{e3} y {Nh4} enseguida', '{e3} and {Nh4} at once', 'EE', [
  ['Nh4', 'A por tu alfil.', 'Going for your bishop.', 'h4f5'],
  ['Be6', 'Lo salvas y atacas {c4}. Su caballo está en el borde.', 'You save it and eye {c4}. The knight is on the edge.', 'e6d5'],
])
S('e3-be2-pronto', 2, 'e3', '{e3} y {Be2} enseguida', '{e3} and {Be2} at once', 'EE', [
  ['Be2', 'Va a enrocar.', 'They are about to castle.', 'e2c4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'e6d5'],
])
S('e3-nbd2', 3, 'e3', '{e3} y {Nbd2}', '{e3} and {Nbd2}', 'EE', [
  ['Nbd2', 'Defiende {c4} con el caballo.', 'The knight defends {c4}.', 'd2c4'],
  ['e6', 'Tus pasos.', 'Your steps.', 'e6d5'],
])

// ── Otras cuartas con 3.Cf3 ──
S('n-cxd5', 1, 'cambio', 'El Cambio después de {Nf3}', 'The Exchange after {Nf3}', 'N', [
  ['cxd5', 'Cambia: la posición queda igual para los dos.', 'They trade: the position is the same for both.'],
  ['cxd5', 'Con el peón c: tu caballo gana {c6}.', 'With the c-pawn: your knight gets {c6}.', 'b8c6'],
  ['Nc3', 'Saca pieza.', 'They develop.', 'c3d5'],
  ['Nc6', 'Tú también.', 'So do you.', 'c6d4'],
  ['Bf4', 'El alfil fuera.', 'The bishop is out.', 'f4c7'],
  ['Bf5', 'Y el tuyo.', 'And yours.', 'f5b1'],
  ['e3', 'Abre paso al otro.', 'They open the way for the other one.', 'f1b5'],
  ['e6', 'Lo mismo. Ahora {Bd6} y enroque.', 'The same. Next, {Bd6} and castling.', 'f8d6'],
  ['Bd3', 'Ofrece el cambio.', 'They offer the trade.', 'd3f5'],
  ['Bxd3', 'Cambias, y todo tranquilo.', 'You trade, and all is calm.'],
])
S('n-x-qb3', 2, 'cambio', 'El Cambio y ataca {b7}', 'The Exchange, hitting {b7}', 'N cxd5 cxd5 Nc3 Nc6 Bf4 Bf5 e3 e6', [
  ['Qb3', 'Ataca {b7}.', 'They hit {b7}.', 'b3b7'],
  ['Bb4', 'Le cortas el paso a su dama. {b7} queda a salvo.', 'You block the queen’s path. {b7} is safe.', 'b4c3'],
])
S('n-x-bb5', 2, 'cambio', 'El Cambio y clava en {b5}', 'The Exchange and the {b5} pin', 'N cxd5 cxd5 Nc3 Nc6 Bf4 Bf5 e3 e6', [
  ['Bb5', 'Clava tu caballo y amenaza {Ne5}.', 'They pin your knight and threaten {Ne5}.', 'b5c6'],
  ['Nd7', 'Cuidas {e5} y sostienes {c6} por si acaso.', 'You guard {e5} and back up {c6} just in case.', 'd7e5'],
])
S('n-x-e3', 2, 'cambio', 'El Cambio con {e3}', 'The Exchange with {e3}', 'N cxd5 cxd5 Nc3 Nc6', [
  ['e3', 'Encierra a su alfil.', 'They shut in the bishop.', 'f1b5'],
  ['Bf5', 'El tuyo sale.', 'Yours gets out.', 'f5b1'],
])
S('n-x-bg5', 1, 'cambio', 'El Cambio y {Bg5}', 'The Exchange and {Bg5}', 'N cxd5 cxd5 Nc3 Nc6', [
  ['Bg5', 'Va a por tu caballo, que defiende {d5}.', 'They go for your knight, which defends {d5}.', 'g5f6'],
  ['Ne4', 'Saltas y atacas el alfil.', 'You jump in and hit the bishop.', 'e4g5'],
])
S('n-x-g3', 3, 'cambio', 'El Cambio con {g3}', 'The Exchange with {g3}', 'N cxd5 cxd5 Nc3 Nc6', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Bf5', 'Tus pasos.', 'Your steps.', 'f5b1'],
])
S('n-qc2', 2, 'otras4', 'Defiende {c4} con la dama', 'Defends {c4} with the queen', 'N', [
  ['Qc2', 'La dama defiende {c4}.', 'The queen defends {c4}.', 'c2c4'],
  ['dxc4', 'Tomas: la dama tendrá que moverse otra vez.', 'You take: the queen has to move again.', 'b7b5'],
  ['Qxc4', 'Recupera el peón.', 'They win the pawn back.', 'c4c6'],
  ['Bf5', 'Tu alfil sale y vigila {e4}.', 'Your bishop gets out and watches {e4}.', 'f5e4'],
])
S('n-qc2-e3', 3, 'otras4', 'Dama a {c2} y no recupera el peón', 'Queen to {c2} without taking back', 'N Qc2 dxc4', [
  ['e3', 'Quiere tomar con el alfil.', 'They want to take with the bishop.', 'f1c4'],
  ['b5', 'Pues lo defiendes.', 'So you defend it.', 'b5c4'],
])
S('n-qb3', 2, 'otras4', 'Defiende {c4} desde {b3}', 'Defends {c4} from {b3}', 'N', [
  ['Qb3', 'Defiende {c4} y mira a {b7}.', 'They defend {c4} and eye {b7}.', 'b3b7'],
  ['dxc4', 'La misma idea: la dama se mueve otra vez.', 'The same idea: the queen moves again.', 'b7b5'],
  'Qxc4',
  ['Bf5', 'Y tu alfil sale.', 'And your bishop gets out.', 'f5e4'],
])
S('n-nbd2', 2, 'otras4', 'Defiende {c4} con el caballo', 'Defends {c4} with the knight', 'N', [
  ['Nbd2', 'Defiende {c4}, pero no presiona {d5}.', 'They defend {c4}, but do not press {d5}.', 'd2c4'],
  ['Bf5', 'Tu alfil sale tranquilo.', 'Your bishop gets out in peace.', 'f5b1'],
])
S('n-g3', 1, 'otras4', 'La diagonal larga: {g3}', 'The long diagonal: {g3}', 'N', [
  ['g3', 'Alfil a {g2}. Pero deja {c4} sin defensa.', 'Bishop to {g2}. But {c4} is left undefended.', 'f1g2'],
  ['dxc4', 'Tomas.', 'You take.', 'b7b5'],
  ['Bg2', 'Sigue a lo suyo.', 'They carry on.'],
  ['b5', 'Y te lo quedas.', 'And you keep it.', 'b5c4'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['n-bg5', 'Bg5', 1, 'Saca el alfil a {g5}', 'Brings the bishop to {g5}', 'Mira a tu caballo y deja {c4} sin defensa.', 'It eyes your knight and leaves {c4} undefended.', 'g5f6'],
  ['n-bf4', 'Bf4', 1, 'Saca el alfil a {f4}', 'Brings the bishop to {f4}', 'Un Londres mezclado con {c4}. Pero el peón se queda solo.', 'A London mixed with {c4}. But the pawn is on its own.', 'f4c7'],
])
  S(id, d, 'otras4', es, en, 'N', [
    [mv, tes, ten, ar],
    ['dxc4', 'Regla fácil: si nadie defiende {c4}, tómalo.', 'An easy rule: if nobody defends {c4}, take it.', 'b7b5'],
    ['e3', 'Va a por él.', 'They go for it.', 'f1c4'],
    ['b5', 'Y tú lo defiendes.', 'And you defend it.', 'b5c4'],
  ])
S('n-c5', 2, 'otras4', 'Caballo a {f3} y avanza a {c5}', 'Knight to {f3} and pushes to {c5}', 'N', [
  ['c5', 'Gana sitio y suelta {d5}.', 'They gain space and let go of {d5}.', 'c5b6'],
  ['Bf5', 'Tu alfil sale. Luego atacas la punta con {b6}.', 'Your bishop gets out. Next you hit the tip with {b6}.', 'b7b6'],
])
S('n-a3', 3, 'otras4', 'Caballo a {f3} y {a3}', 'Knight to {f3} and {a3}', 'N', [
  ['a3', 'Un turno tranquilo que no defiende {c4}.', 'A quiet move that does not defend {c4}.', 'a3b4'],
  ['dxc4', 'Pues tómalo.', 'So take it.', 'b7b5'],
])
S('n-b3', 3, 'otras4', 'Caballo a {f3} y {b3}', 'Knight to {f3} and {b3}', 'N', [
  ['b3', 'Defiende {c4} con el peón.', 'A pawn defends {c4}.', 'b3c4'],
  ['Bf5', 'Tus pasos: alfil fuera y luego {e6}.', 'Your steps: bishop out, then {e6}.', 'f5b1'],
])

// ── 3.cxd5 ──
S('cambio', 1, 'cambio', 'El Cambio: {cxd5}', 'The Exchange: {cxd5}', 'S', [
  ['cxd5', 'Resuelve el centro enseguida. Muy tranquilo.', 'They settle the centre at once. Very calm.'],
  ['cxd5', 'Con el peón, no con la dama. Tu caballo ya tiene {c6}.', 'With the pawn, not the queen. Your knight now has {c6}.', 'b8c6'],
  ['Nc3', 'Saca pieza.', 'They develop.', 'c3d5'],
  ['Nf6', 'Defiendes {d5}.', 'You defend {d5}.', 'f6d5'],
  ['Bf4', 'El alfil sale antes de {e3}.', 'The bishop comes out before {e3}.', 'f4c7'],
  ['Nc6', 'Presionas {d4}.', 'You press {d4}.', 'c6d4'],
  ['e3', 'Lo defiende.', 'They defend it.', 'e3d4'],
  ['Bf5', 'Los dos alfiles buenos, fuera. Igualdad.', 'Both good bishops are out. Equality.', 'f5b1'],
  ['Nf3', 'La última pieza.', 'The last piece.', 'f3e5'],
  ['e6', 'Y ahora {Bd6} y enroque.', 'And now {Bd6} and castling.', 'f8d6'],
])
S('x-bf4-bd3', 2, 'cambio', 'El Cambio, {Bf4} y {Bd3}', 'The Exchange, {Bf4} and {Bd3}', 'XC Bf4 Nc6 e3 Bf5', [
  ['Bd3', 'Ofrece el cambio.', 'They offer the trade.', 'd3f5'],
  ['Bxd3', 'Cambias sin miedo.', 'You trade without fear.'],
])
S('x-bf4-nf3', 2, 'cambio', 'El Cambio, {Bf4} y {Nf3}', 'The Exchange, {Bf4} and {Nf3}', 'XC Bf4 Nc6', [
  ['Nf3', 'Otro orden.', 'Another order.', 'f3e5'],
  ['Bf5', 'Lo mismo.', 'The same.', 'f5b1'],
])
S('x-nf3', 1, 'cambio', 'El Cambio con los dos caballos', 'The Exchange with both knights', 'XC', [
  ['Nf3', 'Los dos caballos fuera.', 'Both knights are out.', 'f3e5'],
  ['Nc6', 'Los tuyos también.', 'Yours too.', 'c6d4'],
  'Bf4',
  ['Bf5', 'Y el alfil antes de {e6}, como siempre.', 'And the bishop before {e6}, as always.', 'f5b1'],
])
S('x-bg5', 1, 'cambio', 'El Cambio y va a por tu caballo', 'The Exchange, going for your knight', 'XC', [
  ['Bg5', 'Si cambia en {f6}, {d5} pierde a su defensor.', 'If they trade on {f6}, {d5} loses its defender.', 'g5f6'],
  ['Ne4', 'Sales de ahí atacando el alfil.', 'You get out of there and hit the bishop.', 'e4g5'],
  ['Nxe4', 'Cambia.', 'They trade.'],
  ['dxe4', 'Tu peón se planta en {e4}, y tu dama ya mira a {d4}.', 'Your pawn lands on {e4}, and your queen now eyes {d4}.', 'd8d4'],
])
S('x-bg5-bf4', 2, 'cambio', 'El Cambio, {Bg5} y vuelve a {f4}', 'The Exchange, {Bg5} and back to {f4}', 'XC Bg5 Ne4', [
  ['Bf4', 'El alfil se aparta.', 'The bishop steps away.', 'f4c7'],
  ['Nc6', 'Sacas pieza y miras a {d4}.', 'You develop and eye {d4}.', 'c6d4'],
])
S('x-bg5-bh4', 2, 'cambio', 'El Cambio, {Bg5} y se queda en {h4}', 'The Exchange, {Bg5} and back to {h4}', 'XC Bg5 Ne4', [
  ['Bh4', 'Sigue mirando a {e7}.', 'It keeps eyeing {e7}.', 'h4e7'],
  ['Nc6', 'Lo mismo: presionas {d4}.', 'The same: you press {d4}.', 'c6d4'],
])
S('x-e3', 1, 'cambio', 'El Cambio y se encierra con {e3}', 'The Exchange, shut in with {e3}', 'XC', [
  ['e3', 'Su alfil de {c1} se queda dentro.', 'The {c1} bishop stays inside.', 'f1b5'],
  ['Nc6', 'Tus pasos.', 'Your steps.', 'c6d4'],
  'Nf3',
  ['Bf5', 'Tu alfil sí sale.', 'Your bishop does get out.', 'f5b1'],
])
S('x-e3-bd3', 2, 'cambio', 'El Cambio, {e3} y {Bd3}', 'The Exchange, {e3} and {Bd3}', 'XC e3 Nc6', [
  ['Bd3', 'Te quita {f5}.', 'It takes {f5} away.', 'd3f5'],
  ['Bg4', 'Pues sales por aquí, atacando a la dama.', 'So you get out here, hitting the queen.', 'g4d1'],
])
S('x-e4', 2, 'cambio', 'El Cambio, {Nc3} y {e4}', 'The Exchange, {Nc3} and {e4}', 'XC', [
  ['e4', 'Ofrece un peón.', 'They offer a pawn.', 'e4d5'],
  ['dxe4', 'Tómalo: tu caballo lo defiende.', 'Take it: your knight defends it.', 'e4d3'],
])
for (const [id, mv, d, es, en, tes, ten, ar, r, res, ren, rar] of [
  ['x-qb3', 'Qb3', 3, 'El Cambio, {Nc3} y dama a {b3}', 'The Exchange, {Nc3} and queen to {b3}', 'Ataca {d5} y {b7}.', 'They hit {d5} and {b7}.', 'b3d5', 'e6', 'Refuerzas {d5}. {b7} no corre peligro: lo cubre tu alfil.', 'You back up {d5}. {b7} is safe: your bishop covers it.', 'e6d5'],
  ['x-g3', 'g3', 3, 'El Cambio, {Nc3} y {g3}', 'The Exchange, {Nc3} and {g3}', 'Alfil a {g2}, contra {d5}.', 'Bishop to {g2}, against {d5}.', 'f1g2', 'Nc6', 'Tus pasos.', 'Your steps.', 'c6d4'],
  ['x-f3', 'f3', 3, 'El Cambio, {Nc3} y {f3}', 'The Exchange, {Nc3} and {f3}', 'Quiere avanzar {e4}.', 'They want to push {e4}.', 'f3e4', 'Nc6', 'Atacas {d4}. Con el peón en {f3}, su caballo no puede defenderlo desde ahí.', 'You hit {d4}. With a pawn on {f3}, the knight cannot defend it from there.', 'c6d4'],
])
  S(id, d, 'cambio', es, en, 'XC', [[mv, tes, ten, ar], [r, res, ren, rar]])
S('x-nf3-pronto', 1, 'cambio', 'El Cambio y {Nf3} primero', 'The Exchange with {Nf3} first', 'X', [
  ['Nf3', 'Este caballo primero.', 'This knight first.', 'f3e5'],
  ['Nf6', 'Tú también.', 'So do you.', 'f6e4'],
])
S('x-bf4-pronto', 2, 'cambio', 'El Cambio y {Bf4} primero', 'The Exchange with {Bf4} first', 'X', [
  ['Bf4', 'El alfil primero.', 'The bishop first.', 'f4c7'],
  ['Nc6', 'Presionas {d4}.', 'You press {d4}.', 'c6d4'],
  'e3',
  ['Nf6', 'Y el otro caballo.', 'And the other knight.', 'f6e4'],
])
S('x-e3-pronto', 2, 'cambio', 'El Cambio y {e3} primero', 'The Exchange with {e3} first', 'X', [
  ['e3', 'Muy tranquilo.', 'Very quiet.', 'f1b5'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
])
S('x-qa4', 3, 'cambio', 'El Cambio y jaque en {a4}', 'The Exchange and a check on {a4}', 'X', [
  ['Qa4+', 'Un jaque que no molesta.', 'A harmless check.', 'a4e8'],
  ['Nc6', 'Lo tapas sacando pieza.', 'You block it while developing.', 'c6d4'],
])
S('x-qb3-pronto', 3, 'cambio', 'El Cambio y la dama a {b3} primero', 'The Exchange with the queen to {b3} first', 'X', [
  ['Qb3', 'Ataca {d5} con la dama sola.', 'The queen alone hits {d5}.', 'b3d5'],
  ['Nc6', 'Si come en {d5}, tu dama se la lleva gratis. Y miras a {d4}.', 'If she takes on {d5}, your queen wins her for free. And you eye {d4}.', 'c6d4'],
])
S('x-e4-pronto', 2, 'cambio', 'El Cambio y regala {e4}', 'The Exchange, giving {e4} away', 'X', [
  ['e4', 'Un peón a cambio de rapidez.', 'A pawn for quick play.', 'e4d5'],
  ['dxe4', 'Tómalo.', 'Take it.', 'e4d3'],
])

// ── 3.Cc3 ──
S('c-nf3', 1, 'cc3', 'Primero {Nc3} y luego {Nf3}', '{Nc3} first, then {Nf3}', 'S', [
  ['Nc3', 'Lo más jugado entre aficionados. Presiona {d5}.', 'The most common choice among club players. It presses {d5}.', 'c3d5'],
  ['Nf6', 'Lo defiendes.', 'You defend it.', 'f6d5'],
  ['Nf3', 'Los dos caballos: es la línea principal.', 'Both knights: it is the main line.', 'f3e5'],
  ['dxc4', 'Y tomas, igual que siempre.', 'And you take, same as always.', 'b7b5'],
])
S('c-bg5', 1, 'cc3', 'Caballo a {c3} y {Bg5}', 'Knight to {c3} and {Bg5}', 'C', [
  ['Bg5', 'Una de cada cuatro veces. Se olvida de {c4}.', 'One time in four. It forgets about {c4}.', 'g5f6'],
  ['dxc4', '¡Tómalo! Su alfil ya no puede ayudar por la otra ala.', 'Take it! That bishop can no longer help on the other side.', 'b7b5'],
  ['e4', 'Ocupa el centro y va a por {c4}.', 'They take the centre and go for {c4}.', 'f1c4'],
  ['b5', 'Te lo quedas. Y {b4} viene detrás.', 'You keep it. And {b4} comes next.', 'b5b4'],
  ['e5', 'Parece ganar tu caballo clavado…', 'It seems to win your pinned knight…', 'e5f6'],
  ['h6', '…pero atacas al que clava. No pierdes nada.', '…but you hit the pinning piece. You lose nothing.', 'h6g5'],
])
S('c-bg5-e3', 1, 'cc3', 'Caballo a {c3}, {Bg5} y {e3}', 'Knight to {c3}, {Bg5} and {e3}', 'C Bg5 dxc4', [
  ['e3', 'Va a por el peón.', 'They go for the pawn.', 'f1c4'],
  ['b5', 'Lo defiendes: peón de más.', 'You defend it: a pawn up.', 'b5c4'],
])
S('c-bg5-bxf6', 1, 'cc3', '{Bg5} y cambia en {f6}: error', '{Bg5} and trades on {f6}: a mistake', 'C Bg5 dxc4', [
  ['Bxf6', 'Te da su alfil y ni siquiera recupera el peón.', 'They give you the bishop and do not even get the pawn back.'],
  ['exf6', 'Con el peón e: tus dos alfiles tienen camino libre.', 'With the e-pawn: both your bishops have open roads.', 'f8b4'],
  ['e3', 'Va a por {c4}.', 'They go for {c4}.', 'f1c4'],
  ['b5', 'Y se queda contigo.', 'And it stays with you.', 'b5c4'],
], bad)
S('c-bf4', 1, 'cc3', 'Caballo a {c3} y {Bf4}', 'Knight to {c3} and {Bf4}', 'C', [
  ['Bf4', 'El alfil sale y {c4} se queda solo.', 'The bishop leaves and {c4} is alone.', 'f4c7'],
  ['dxc4', 'La regla fácil: nadie lo defiende, tómalo.', 'The easy rule: nobody defends it, take it.', 'b7b5'],
  ['e3', 'Va a por él.', 'They go for it.', 'f1c4'],
  ['b5', 'Lo defiendes.', 'You defend it.', 'b5c4'],
])
S('c-bf4-e4', 2, 'cc3', 'Caballo a {c3}, {Bf4} y {e4}', 'Knight to {c3}, {Bf4} and {e4}', 'C Bf4 dxc4', [
  ['e4', 'Ocupa el centro.', 'They take the centre.', 'f1c4'],
  ['b5', 'Te quedas el peón, y {b4} amenaza su centro.', 'You keep the pawn, and {b4} will hit the centre.', 'b5b4'],
])
S('c-e3', 1, 'cc3', 'Caballo a {c3} y {e3}', 'Knight to {c3} and {e3}', 'C', [
  ['e3', 'Defiende {c4}.', 'They defend {c4}.', 'f1c4'],
  ['Bf5', 'No hay peón que ganar: sacas el alfil.', 'There is no pawn to win: the bishop comes out.', 'f5b1'],
  'Nf3',
  ['e6', 'Y ya estás en la tranquila.', 'And you are in the quiet line.', 'e6d5'],
])
S('c-e3-bd3', 2, 'cc3', 'Caballo a {c3}, {e3} y {Bd3}', 'Knight to {c3}, {e3} and {Bd3}', 'C e3 Bf5', [
  ['Bd3', 'Ofrece el cambio.', 'They offer the trade.', 'd3f5'],
  ['Bxd3', 'Cambias.', 'You trade.', 'd3c4'],
  'Qxd3',
  ['e6', 'Tus pasos.', 'Your steps.', 'e6d5'],
])
S('c-e3-cxd5', 2, 'cc3', 'Caballo a {c3}, {e3} y cambia', 'Knight to {c3}, {e3} and trades', 'C e3 Bf5', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['cxd5', 'Con el peón c. Si luego {Qb3}, defiendes {b7} con {Qc7} o {Qc8}.', 'With the c-pawn. If {Qb3} comes, defend {b7} with {Qc7} or {Qc8}.', 'b8c6'],
])
S('c-e3-f3', 3, 'cc3', 'Caballo a {c3}, {e3} y {f3}', 'Knight to {c3}, {e3} and {f3}', 'C e3 Bf5', [
  ['f3', 'Prepara {e4}.', 'They prepare {e4}.', 'f3e4'],
  ['e6', 'Refuerzas {d5} antes de que llegue.', 'You back up {d5} before it comes.', 'e6d5'],
])
S('c-e3-qb3', 2, 'cc3', 'Caballo a {c3}, {e3} y dama a {b3}', 'Knight to {c3}, {e3} and queen to {b3}', 'C e3 Bf5', [
  ['Qb3', 'A por {b7}.', 'Going for {b7}.', 'b3b7'],
  ['Qb6', 'Defiendes y ofreces el cambio.', 'You defend and offer the trade.', 'b6b3'],
])
S('c-cxd5', 1, 'cambio', 'Caballo a {c3} y cambia en {d5}', 'Knight to {c3} and trades on {d5}', 'C', [
  ['cxd5', 'Es el Cambio, por otro camino.', 'It is the Exchange, by another road.'],
  ['cxd5', 'Con el peón c, como siempre.', 'With the c-pawn, as always.', 'b8c6'],
])
S('c-a3', 2, 'cc3', 'Caballo a {c3} y {a3}', 'Knight to {c3} and {a3}', 'C', [
  ['a3', 'No defiende {c4}.', 'It does not defend {c4}.', 'a3b4'],
  ['dxc4', 'Pues tómalo. Luego, {b5}.', 'So take it. Then, {b5}.', 'b7b5'],
])
S('c-g3', 3, 'cc3', 'Caballo a {c3} y {g3}', 'Knight to {c3} and {g3}', 'C', [
  ['g3', 'No defiende {c4}.', 'It does not defend {c4}.', 'f1g2'],
  ['dxc4', 'Tomas.', 'You take.', 'b7b5'],
])
S('c-qb3', 3, 'cc3', 'Caballo a {c3} y dama a {b3}', 'Knight to {c3} and queen to {b3}', 'C', [
  ['Qb3', 'Defiende {c4} y presiona {d5}.', 'They defend {c4} and press {d5}.', 'b3b7'],
  ['dxc4', 'La dama tendrá que moverse otra vez.', 'The queen will have to move again.', 'b7b5'],
  'Qxc4',
  ['Bf5', 'Y tu alfil sale.', 'And your bishop gets out.', 'f5e4'],
])
S('c-c5', 2, 'cc3', 'Caballo a {c3} y avanza a {c5}', 'Knight to {c3} and pushes to {c5}', 'C', [
  ['c5', 'Suelta {d5}.', 'They let go of {d5}.', 'c5b6'],
  ['e5', '¡Golpe! {d5} aguanta bien, así que abres el centro.', 'Strike! With {d5} under little pressure, you open the centre.', 'e5d4'],
  ['dxe5', 'Toma y ataca tu caballo.', 'They take and hit your knight.', 'e5f6'],
  ['Ng4', 'Atacas {e5}, y {c5} también está suelto.', 'You hit {e5}, and {c5} is loose too.', 'g4e5'],
])
S('c-e4', 2, 'cc3', 'Caballo a {c3} y {e4}', 'Knight to {c3} and {e4}', 'C', [
  ['e4', 'Ofrece un peón para atacar.', 'They offer a pawn to attack.', 'e4d5'],
  ['dxe4', 'Tómalo.', 'Take it.', 'e4d3'],
  ['f3', 'Ofrece otro para abrir líneas.', 'They offer another to open lines.', 'f3e4'],
  ['e6', 'Sin prisa: abres paso a {Bb4}.', 'No rush: you make way for {Bb4}.', 'f8b4'],
])
S('c-f3', 3, 'cc3', 'Caballo a {c3} y {f3}: error', 'Knight to {c3} and {f3}: a mistake', 'C', [
  ['f3', 'Prepara {e4}, pero deja {c4} solo y debilita a su rey.', 'They prepare {e4}, but {c4} is alone and their king gets weaker.', 'f3e4'],
  ['dxc4', 'Tomas. Luego, {b5}.', 'You take. Then, {b5}.', 'b7b5'],
], bad)

// ── Otras terceras ──
S('s-e3', 1, 'terceras', 'Defiende {c4} con {e3} enseguida', 'Defends {c4} with {e3} at once', 'S', [
  ['e3', 'Defiende {c4} y encierra a su alfil.', 'They defend {c4} and shut in the bishop.', 'f1c4'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
  ['Nf3', 'Los suyos.', 'Theirs.', 'f3e5'],
  ['Bf5', 'El alfil, fuera.', 'The bishop gets out.', 'f5b1'],
])
S('s-e3-nc3', 2, 'terceras', '{e3} enseguida y {Nc3}', '{e3} at once and {Nc3}', 'S e3 Nf6', [
  ['Nc3', 'Presiona {d5}.', 'They press {d5}.', 'c3d5'],
  ['Bf5', 'El alfil, fuera.', 'The bishop gets out.', 'f5b1'],
])
S('s-e3-bd3', 2, 'terceras', '{e3} y {Bd3}', '{e3} and {Bd3}', 'S e3 Nf6', [
  ['Bd3', 'Te quita {f5}.', 'It takes {f5} away.', 'd3f5'],
  ['e5', '¡Entonces golpea! Si {dxe5}, tomas en {c4} y le atacas el alfil.', 'Then strike! If {dxe5}, you take on {c4} and hit the bishop.', 'e5d4'],
])
S('s-e3-cxd5', 2, 'terceras', '{e3} y cambia en {d5}', '{e3} and trades on {d5}', 'S e3 Nf6', [
  ['cxd5', 'Cambia.', 'They trade.'],
  ['cxd5', 'Con el peón c.', 'With the c-pawn.', 'b8c6'],
])
S('s-e3-a3', 3, 'terceras', '{e3} y {a3}', '{e3} and {a3}', 'S e3 Nf6', [
  ['a3', 'Un turno tranquilo.', 'A quiet move.', 'a3b4'],
  ['Bf5', 'Tu alfil sale.', 'Your bishop gets out.', 'f5b1'],
])
S('s-e3-c5', 2, 'terceras', '{e3} y avanza a {c5}', '{e3} and pushes to {c5}', 'S e3 Nf6', [
  ['c5', 'Gana sitio.', 'They gain space.', 'c5b6'],
  ['e5', 'Deja de atacar tu centro: ábrelo.', 'They stop hitting your centre: open it.', 'e5d4'],
  ['dxe5', 'Toma y ataca tu caballo.', 'They take and hit your knight.', 'e5f6'],
  ['Ne4', 'Saltas y vas a por {c5}, y también a por {f2}.', 'You jump and go for {c5}, and for {f2} too.', 'e4c5'],
])
S('s-c5', 1, 'terceras', 'Avanza a {c5} en la tercera', 'Pushes to {c5} on move three', 'S', [
  ['c5', 'Gana sitio, pero deja de atacar tu centro.', 'They gain space, but stop hitting your centre.', 'c5b6'],
  ['e5', '¡Golpe! Con {d5} a salvo, abres el centro.', 'Strike! With {d5} safe, you open the centre.', 'e5d4'],
  ['dxe5', 'Toma.', 'They take.'],
  ['Bxc5', 'Recuperas el peón y ya apuntas a {f2}.', 'You win the pawn back and already aim at {f2}.', 'c5f2'],
])
S('s-c5-e3', 2, 'terceras', '{c5} y lo sostiene con {e3}', '{c5}, backed up with {e3}', 'S c5 e5', [
  ['e3', 'Defiende {d4}.', 'They defend {d4}.', 'e3d4'],
  ['e4', 'Avanzas: su alfil de {c1} queda enterrado.', 'You push: the {c1} bishop is buried.', 'e4d3'],
])
S('s-c5-nc3', 2, 'terceras', '{c5} y no defiende {d4}: error', '{c5} without defending {d4}: a mistake', 'S c5 e5', [
  ['Nc3', 'Se olvida de {d4}.', 'They forget about {d4}.', 'c3d5'],
  ['exd4', 'Tomas.', 'You take.', 'd4c3'],
  'Qxd4',
  ['Nd7', 'Y ahora {c5} se cae: tu caballo y tu alfil van a por él.', 'And now {c5} falls: your knight and bishop go for it.', 'd7c5'],
], bad)
S('s-c5-nf3', 3, 'terceras', '{c5} y ataca {e5} con el caballo: error', '{c5} and hits {e5} with the knight: a mistake', 'S c5 e5', [
  ['Nf3', 'Ataca {e5}…', 'They hit {e5}…', 'f3e5'],
  ['e4', '…y tú avanzas echándolo.', '…and you push, kicking the knight.', 'e4f3'],
], bad)
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['s-bf4', 'Bf4', 1, 'Un Londres con {c4}', 'A London with {c4}', 'El alfil sale y {c4} se queda solo.', 'The bishop leaves and {c4} is alone.', 'f4b8'],
])
  S(id, d, 'terceras', es, en, 'S', [
    [mv, tes, ten, ar],
    ['dxc4', 'La misma regla: tómalo.', 'The same rule: take it.', 'b7b5'],
    ['e3', 'Quiere recuperarlo.', 'They want it back.', 'f1c4'],
    ['b5', 'Y no puede.', 'And they cannot.', 'b5c4'],
  ])
S('s-bg5', 2, 'terceras', 'Alfil a {g5} en la tercera: caen piezas', 'Bishop to {g5} on move three: pieces fall', 'S', [
  ['Bg5', 'El alfil sale y {c4} se queda sin defensa.', 'The bishop leaves and {c4} is undefended.', 'g5e7'],
  ['dxc4', 'La misma regla: tómalo.', 'The same rule: take it.', 'b7b5'],
  ['e3', 'Quiere recuperarlo. Pero mira su alfil de {g5}: está solo.', 'They want it back. But look at the {g5} bishop: it is alone.', 'f1c4'],
  ['Qa5+', '¡Jaque y ataque al alfil a la vez! Te lo llevas.', 'Check and an attack on the bishop at once! You win it.', 'a5g5'],
], { mistake: 2 })
S('s-bf4-e4', 3, 'terceras', 'Un Londres con {c4} y {e4}', 'A London with {c4} and {e4}', 'S Bf4 dxc4', [
  ['e4', 'Ocupa el centro.', 'They take the centre.', 'f1c4'],
  ['b5', 'Te quedas el peón.', 'You keep the pawn.', 'b5c4'],
])
S('s-e4', 1, 'terceras', 'Regala {e4} en la tercera', 'Gives {e4} away on move three', 'S', [
  ['e4', 'Un peón por un ataque rápido.', 'A pawn for a quick attack.', 'e4d5'],
  ['dxe4', 'Tómalo.', 'Take it.', 'e4d3'],
  ['Nc3', 'Ataca {e4}.', 'They hit {e4}.', 'c3e4'],
  ['Nf6', 'Lo defiendes sacando pieza.', 'You defend it while developing.', 'f6e4'],
])
S('s-e4-f3', 2, 'terceras', '{e4} y {f3}', '{e4} and {f3}', 'S e4 dxe4', [
  ['f3', 'Abre la puerta de su propio rey.', 'They open the door to their own king.', 'f3e4'],
  ['e5', '¡No tomes: golpea! Tu dama y tu alfil entran por el centro abierto.', 'Do not take: strike! Your queen and bishop get into the open centre.', 'e5d4'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['s-g3', 'g3', 2, '{g3} en la tercera', '{g3} on move three', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['s-a3', 'a3', 3, '{a3} en la tercera', '{a3} on move three', 'Un turno tranquilo.', 'A quiet move.', 'a3b4'],
  ['s-b3', 'b3', 2, 'Defiende {c4} con {b3}', 'Defends {c4} with {b3}', 'Defiende {c4} con el peón.', 'A pawn defends {c4}.', 'b3c4'],
  ['s-qc2', 'Qc2', 3, 'Dama a {c2} en la tercera', 'Queen to {c2} on move three', 'La dama defiende {c4}.', 'The queen defends {c4}.', 'c2c4'],
  ['s-qb3', 'Qb3', 3, 'Dama a {b3} en la tercera', 'Queen to {b3} on move three', 'Defiende {c4} y mira a {b7}.', 'They defend {c4} and eye {b7}.', 'b3b7'],
  ['s-qa4', 'Qa4', 3, 'Dama a {a4} en la tercera', 'Queen to {a4} on move three', 'Mira a {c6}, sin hacer daño.', 'It eyes {c6}, but does no harm.', 'a4c6'],
])
  S(id, d, 'terceras', es, en, 'S', [[mv, tes, ten, ar], ['Nf6', 'Siempre los mismos pasos: caballo, y luego el alfil fuera.', 'Always the same steps: knight, and then the bishop gets out.', 'f6e4']])

// ── El Londres ──
london(k)
S('lon-c4', 2, 'londres', 'Alfil a {f4} y luego {c4}', 'Bishop to {f4}, then {c4}', 'L', [
  ['c4', 'Vuelve al gambito de dama, con {c4} sin defensa.', 'Back to the Queen’s Gambit, with {c4} undefended.', 'c4d5'],
  ['dxc4', 'La regla de siempre: tómalo.', 'The usual rule: take it.', 'b7b5'],
])
londonRare(k)

// ── Sin c4 ni Af4 ──
S('z-c4', 1, 'sinc4', 'Primero {Nf3} y {c4} después', '{Nf3} first, {c4} later', '', [
  'd4',
  'd5',
  ['Nf3', 'Todavía no enseña su plan.', 'They are not showing the plan yet.', 'f3e5'],
  ['Nf6', 'Tú, igual.', 'Neither are you.', 'f6e4'],
  ['c4', 'Ahora sí: gambito de dama.', 'Here it is: the Queen’s Gambit.', 'c4d5'],
  ['c6', 'Y la Eslava, por otro camino.', 'And the Slav, by another road.', 'c6d5'],
])
S('z-bf4', 1, 'sinc4', 'Primero {Nf3} y luego {Bf4}', '{Nf3} first, then {Bf4}', 'Z', [
  ['Bf4', 'El Londres por el otro orden.', 'The London by the other order.', 'f4c7'],
  ['e6', 'Los pasos contra el Londres: {c5}, {Nc6} y {Bd6}.', 'Your steps against the London: {c5}, {Nc6} and {Bd6}.', 'f8d6'],
  'e3',
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('colle', 1, 'sinc4', 'El sistema Colle', 'The Colle System', 'Z', [
  ['e3', 'El Colle: deja su alfil dentro.', 'The Colle: the bishop stays inside.', 'e3d4'],
  ['Bf5', 'El tuyo sale. Y le quitas {Bd3}, su mejor casilla.', 'Yours gets out. And you spoil {Bd3}, their best square.', 'f5d3'],
  ['Bd3', 'Ofrece el cambio.', 'They offer the trade.', 'd3f5'],
  ['e6', 'Que cambie él: tu peón irá a {f5} y vigilará {e4}.', 'Let them trade: your pawn goes to {f5} and watches {e4}.', 'e6f5'],
  ['Bxf5', 'Cambia.', 'They trade.'],
  ['exf5', '{e4}, su golpe soñado, ya no llega.', '{e4}, their dream strike, will not come.', 'f5e4'],
])
S('colle-oo', 2, 'sinc4', 'El Colle enroca pronto', 'The Colle castles early', 'ZE Bd3 e6', [
  ['O-O', 'Primero el rey.', 'The king first.'],
  ['Bd6', 'Vigilas {e5} y preparas el enroque.', 'You watch {e5} and get ready to castle.', 'd6e5'],
])
S('colle-c4', 1, 'sinc4', '{Nf3}, {e3} y {c4}', '{Nf3}, {e3} and {c4}', 'ZE', [
  ['c4', 'Gambito de dama tranquilo.', 'A quiet Queen’s Gambit.', 'c4d5'],
  ['c6', 'Y la Eslava, con tu alfil ya fuera.', 'And the Slav, with your bishop already out.', 'c6d5'],
])
S('colle-be2', 3, 'sinc4', '{Nf3}, {e3} y {Be2}, sin {c4}', '{Nf3}, {e3} and {Be2}, without {c4}', 'ZE', [
  ['Be2', 'Muy tranquilo.', 'Very quiet.'],
  ['e6', 'Tus pasos.', 'Your steps.', 'f8d6'],
])
S('colle-nc3', 3, 'sinc4', '{Nf3}, {e3} y {Nc3}', '{Nf3}, {e3} and {Nc3}', 'ZE', [
  ['Nc3', 'Tapa su peón c.', 'It blocks the c-pawn.', 'c3d5'],
  ['e6', 'Tus pasos.', 'Your steps.', 'f8d6'],
])
S('colle-nh4', 3, 'sinc4', '{Nf3}, {e3} y {Nh4}', '{Nf3}, {e3} and {Nh4}', 'ZE', [
  ['Nh4', 'Va a por tu alfil.', 'They go for your bishop.', 'h4f5'],
  ['Bd7', 'Lo salvas. Su caballo tendrá que volver.', 'You save it. The knight will have to go back.'],
])
S('z-nc3', 1, 'sinc4', '{Nf3} y {Nc3}, sin {c4}', '{Nf3} and {Nc3}, without {c4}', 'Z', [
  ['Nc3', 'Los caballos antes que el peón c.', 'Knights before the c-pawn.', 'c3e4'],
  ['Bf5', 'Tu alfil sale y frena {e4}.', 'Your bishop gets out and holds back {e4}.', 'f5e4'],
  ['Bf4', 'El suyo también.', 'So does theirs.', 'f4c7'],
  ['e6', 'Ahora cierras. {Bd6} viene después.', 'Now you close. {Bd6} comes next.', 'f8d6'],
])
S('z-nc3-bg5', 2, 'sinc4', '{Nf3}, {Nc3} y {Bg5}', '{Nf3}, {Nc3} and {Bg5}', 'Z Nc3 Bf5', [
  ['Bg5', 'Va a por tu caballo.', 'They go for your knight.', 'g5f6'],
  ['Nbd7', 'Si lo cambia, retomas con el otro.', 'If they trade it, you take back with the other one.', 'd7f6'],
])
S('z-nc3-e3', 2, 'sinc4', '{Nf3}, {Nc3} y {e3}', '{Nf3}, {Nc3} and {e3}', 'Z Nc3 Bf5', [
  ['e3', 'Encierra a su alfil.', 'They shut in the bishop.', 'e3d4'],
  ['e6', 'Tú cierras con el tuyo fuera.', 'You close with yours outside.', 'f8d6'],
])
S('z-nc3-nh4', 3, 'sinc4', '{Nf3}, {Nc3} y {Nh4}', '{Nf3}, {Nc3} and {Nh4}', 'Z Nc3 Bf5', [
  ['Nh4', 'Va a por tu alfil.', 'They go for your bishop.', 'h4f5'],
  ['Bd7', 'Lo salvas y sigues.', 'You save it and carry on.'],
])
S('z-bg5', 1, 'sinc4', '{Nf3} y {Bg5}, sin {c4}', '{Nf3} and {Bg5}, without {c4}', 'Z', [
  ['Bg5', 'Va a por tu caballo muy pronto.', 'They go for your knight very early.', 'g5f6'],
  ['Ne4', 'Le das la vuelta: ahora atacas tú.', 'You turn the tables: now you attack.', 'e4g5'],
  ['Bh4', 'El alfil retrocede.', 'The bishop steps back.', 'h4e7'],
  ['c5', 'Y golpeas {d4}.', 'And you hit {d4}.', 'c5d4'],
])
S('z-bg5-bf4', 2, 'sinc4', '{Nf3}, {Bg5} y vuelve a {f4}', '{Nf3}, {Bg5} and back to {f4}', 'Z Bg5 Ne4', [
  ['Bf4', 'Se aparta por aquí.', 'It steps away here.', 'f4c7'],
  ['Bf5', 'Tu alfil sale y sostiene {e4}.', 'Your bishop gets out and backs up {e4}.', 'f5e4'],
])
S('z-g3', 2, 'sinc4', '{Nf3} y {g3}, sin {c4}', '{Nf3} and {g3}, without {c4}', 'Z', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Bf5', 'Tus pasos.', 'Your steps.', 'f5e4'],
  'Bg2',
  ['e6', 'Si llega {c4}, contestas {c6}.', 'If {c4} comes, you answer {c6}.', 'f8d6'],
])
for (const [id, mv, es, en, tes, ten, ar] of [
  ['z-c3', 'c3', '{Nf3} y {c3}', '{Nf3} and {c3}', 'Muy sólido, sin prisa.', 'Very solid, no hurry.', 'c3d4'],
  ['z-h3', 'h3', '{Nf3} y {h3}', '{Nf3} and {h3}', 'Evita {Bg4}.', 'They stop {Bg4}.', 'h3g4'],
  ['z-nbd2', 'Nbd2', '{Nf3} y {Nbd2}', '{Nf3} and {Nbd2}', 'Prepara {e4}.', 'They prepare {e4}.', 'd2e4'],
])
  S(id, 3, 'sinc4', es, en, 'Z', [[mv, tes, ten, ar], ['Bf5', 'Tu alfil sale antes de {e6}, y frena {e4}.', 'Your bishop gets out before {e6}, and holds back {e4}.', 'f5e4']])
S('e3-nf3', 1, 'sinc4', 'Empieza con {e3}', 'Starts with {e3}', '', [
  'd4',
  'd5',
  ['e3', 'Tranquilo: encierra a su alfil de {c1}.', 'Quiet: it shuts in the {c1} bishop.', 'e3d4'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
  ['Nf3', 'Hacia el Colle.', 'Towards the Colle.', 'f3e5'],
  ['Bf5', 'Alfil fuera, y luego {e6}.', 'Bishop out, and then {e6}.', 'f5d3'],
])
S('e3-bd3-sinc4', 1, 'sinc4', '{e3} y {Bd3}, sin {c4}', '{e3} and {Bd3}, without {c4}', 'E', [
  ['Bd3', 'Te quita {f5} y mira a {h7}.', 'It takes {f5} away and eyes {h7}.', 'd3h7'],
  ['c5', 'Entonces golpeas en el centro.', 'Then you strike in the centre.', 'c5d4'],
  ['c3', 'Sostiene {d4}.', 'They support {d4}.', 'c3d4'],
  ['Nc6', 'Más presión.', 'More pressure.', 'c6d4'],
])
S('e3-c4', 1, 'sinc4', '{e3} y {c4}', '{e3} and {c4}', 'E', [
  ['c4', 'Gambito de dama tranquilo.', 'A quiet Queen’s Gambit.', 'c4d5'],
  ['c6', 'La Eslava. {Bf5} viene enseguida.', 'The Slav. {Bf5} comes right after.', 'c6d5'],
])
S('e3-f4', 2, 'sinc4', 'El Muro de Piedra: {e3} y {f4}', 'The Stonewall: {e3} and {f4}', 'E', [
  ['f4', 'El Muro de Piedra: agarra {e5}, pero regala {e4}.', 'The Stonewall: they grab {e5} but give up {e4}.', 'f4e5'],
  ['Bf5', 'Tu alfil mira a {e4}, que ya es tuya.', 'Your bishop eyes {e4}, which is now yours.', 'f5e4'],
])
S('e3-f3', 3, 'sinc4', '{e3} y {f3}: error', '{e3} and {f3}: a mistake', 'E', [
  ['f3', 'Debilita a su rey y le quita casa al caballo.', 'It weakens the king and takes the knight’s home.', 'f3e4'],
  ['c5', 'Golpeas el centro.', 'You hit the centre.', 'c5d4'],
], bad)
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['e3-nc3', 'Nc3', 2, '{e3} y {Nc3}', '{e3} and {Nc3}', 'Tapa su peón c.', 'It blocks the c-pawn.', 'c3d5'],
  ['e3-c3', 'c3', 3, '{e3} y {c3}', '{e3} and {c3}', 'Su pirámide, sin alfil fuera.', 'The pyramid, with the bishop inside.', 'c3d4'],
  ['e3-h3', 'h3', 3, '{e3} y {h3}', '{e3} and {h3}', 'Un turno sin plan.', 'A move without a plan.', 'h3g4'],
])
  S(id, d, 'sinc4', es, en, 'E', [[mv, tes, ten, ar], ['Bf5', 'El alfil sale primero, y luego {e6}.', 'The bishop gets out first, and then {e6}.', 'f5e4']])
S('nc3-nf3', 2, 'sinc4', 'Caballo a {c3} en la segunda', 'Knight to {c3} on move two', '', [
  'd4',
  'd5',
  ['Nc3', 'Quiere avanzar {e4}.', 'They want to push {e4}.', 'c3e4'],
  ['Nf6', 'Se lo impides.', 'You stop it.', 'f6e4'],
  ['Nf3', 'Los dos caballos.', 'Both knights.', 'f3e5'],
  ['Bf5', 'Y otro guardián de {e4}.', 'And another guard on {e4}.', 'f5e4'],
])
knightC3(k)
S('nc3-e3', 3, 'sinc4', 'Caballo a {c3} y {e3}, sin {c4}', 'Knight to {c3} and {e3}, without {c4}', 'NC', [
  ['e3', 'Se encierra solo.', 'They shut themselves in.', 'e3d4'],
  ['Bf5', 'Tu alfil sale.', 'Your bishop gets out.', 'f5e4'],
])
early(k)
S('d-c3', 3, 'sinc4', '{c3} en la segunda', '{c3} on move two', '', [
  'd4',
  'd5',
  ['c3', 'Sin prisa.', 'No hurry.', 'c3d4'],
  ['Nf6', 'Tus pasos.', 'Your steps.', 'f6e4'],
])

// ── Planes ──
P('clava-e5', 1, 'La principal: clava y golpea', 'The main line: pin and strike', 'MO Qe2 Nbd7 e4 Bg6', [
  ['Bh5', 'Tu alfil clava el caballo a su dama.', 'Your bishop pins the knight to the queen.'],
  ['Re8', 'La torre, detrás del golpe.', 'The rook gets behind the strike.'],
  ['e5', 'El golpe: atacas {d4}, y su defensor está clavado.', 'The strike: you hit {d4}, and its defender is pinned.'],
], 'Él tiene el centro; tú, lo atacas. Cada cambio de piezas te quita trabajo.', 'They have the centre; you attack it. Every trade makes your life easier.')
P('cambio-igual', 1, 'El Cambio: jugar sin miedo', 'The Exchange: play without fear', 'XC Bf4 Nc6 e3 Bf5 Nf3 e6', [
  ['Bd6', 'Ofreces cambiar su mejor alfil.', 'You offer to trade the best bishop.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Rc8', 'La columna abierta es para tu torre.', 'The open file is for your rook.'],
  ['Na5', 'El caballo busca {c4}, una casa sin peones que la ataquen… si no llega {b3}.', 'The knight looks for {c4}, a fine home… unless {b3} comes.'],
], 'Todo es simétrico. Gana quien use mejor la columna c.', 'Everything is symmetrical. Whoever uses the c-file better wins.')
P('columna-h', 2, 'Cuando cambia tu alfil en {g6}', 'When they trade your bishop on {g6}', 'EC Nh4 Bg6 Nxg6 hxg6', [
  ['Nbd7', 'La última pieza menor de este lado.', 'The last minor piece on this side.'],
  ['Bd6', 'El alfil mira hacia su rey, igual que tu torre.', 'The bishop looks towards their king, just like your rook.'],
  ['Qc7', 'Alfil y dama en la misma diagonal.', 'Bishop and queen on the same diagonal.'],
  ['e5', 'Y el golpe en el centro, con tres piezas detrás.', 'And the strike in the centre, with three pieces behind it.'],
], 'Él tiene los dos alfiles; tú, la columna h. No tengas prisa por enrocar en corto.', 'They have both bishops; you have the h-file. Do not rush to castle short.')
P('peon-de-mas', 1, 'Te quedaste el peón: consolida', 'You kept the pawn: consolidate', 'C Bg5 dxc4 e3 b5', [
  ['Bb7', 'Refuerzas {c6}, la base de la cadena.', 'You back up {c6}, the base of the chain.'],
  ['Nbd7', 'Sacas pieza y defiendes a la otra.', 'You develop and defend the other knight.'],
  ['e6', 'Abres paso al alfil.', 'You make way for the bishop.'],
  ['Be7', 'Y a enrocar.', 'And castling comes next.'],
], 'Tienes un peón de más. Cambia piezas, no peones, y llega al final.', 'You are a pawn up. Trade pieces, not pawns, and head for the endgame.')
P('londres-e5', 2, 'Contra el Londres: {e5}', 'Against the London: {e5}', 'LD Bxd6 Qxd6 Bd3 O-O', [
  ['e5', 'Tu golpe, apoyado por dama y caballo.', 'Your strike, backed by queen and knight.'],
  ['Bg4', 'Tu alfil sale y clava.', 'Your bishop comes out with a pin.'],
  ['Rfe8', 'La torre detrás del peón.', 'The rook behind the pawn.'],
  ['Rad8', 'Y la otra, al centro.', 'And the other one, to the centre.'],
], 'Cuando cambia alfiles en {d6}, {e5} llega solo.', 'When they trade bishops on {d6}, {e5} comes by itself.')

// ── Lo que no debes hacer ──
V('bf5-pronto', 1, 'Sacar el alfil antes que el caballo', 'Bringing the bishop before the knight', 'S Nf3', 'Bf5', 'cxd5 cxd5 Qb3', 'Ataca {b7} y {d5} a la vez, y tu alfil ya no los cuida.', 'They hit {b7} and {d5} at once, and your bishop no longer helps.', 'Nf6', 'Primero el caballo, que defiende {d5}. El alfil, un turno después.', 'First the knight, which defends {d5}. The bishop, one move later.')
V('b5-con-a4', 1, 'Defender {c4} cuando ya hay un peón en {a4}', 'Defending {c4} when a pawn is already on {a4}', 'M a4', 'b5', 'axb5 cxb5 Nxb5', 'Tu cadena se rompe y su caballo entra.', 'Your chain breaks and the knight gets in.', 'Bf5', 'Deja que recupere el peón: tú has sacado el alfil.', 'Let them have the pawn back: you got the bishop out.')
V('qxd5', 1, 'Retomar en {d5} con la dama', 'Taking back on {d5} with the queen', 'S cxd5', 'Qxd5', 'Nc3', 'Ataca tu dama y prepara {e4}: el centro es suyo.', 'They hit your queen and prepare {e4}: the centre is theirs.', 'cxd5', 'Con el peón sigues en el centro y tu caballo gana {c6}.', 'With the pawn you keep the centre, and your knight gets {c6}.')
V('fxg6', 2, 'Retomar en {g6} con el peón f', 'Taking back on {g6} with the f-pawn', 'EC Nh4 Bg6 Nxg6', 'fxg6', 'Bd3', '{e6} y las casillas junto a tu rey quedan débiles.', '{e6} and the squares next to your king become weak.', 'hxg6', 'Con el peón h: tu rey sigue tapado y tu torre juega.', 'With the h-pawn: your king stays covered and your rook plays.')
V('b7', 1, 'Olvidarte de {b7}', 'Forgetting about {b7}', 'EE cxd5 cxd5 Qb3', 'Nbd7', 'Qxb7', 'Se come el peón que cuidaba tu alfil.', 'They take the pawn your bishop used to guard.', 'Qc7', 'La dama lo defiende. Con el alfil fuera, mira siempre {b7}.', 'The queen defends it. With the bishop out, always check {b7}.')

// ── Partidas ──
const trap = { bad: true, ask: true }
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('l6aRasDt', source('l6aRasDt'),
  'd4 Nf6 Nf3 d5 c4 c6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2 Nbd7 e4 Bg6 Bd3 h6 h3 a5 Bf4 Qe7 Rfd1 Bh5 g4 Bg6 Bg3 Bh7 Rac1 Rac8 Na2 Rfd8 Nxb4 Qxb4 Rc4 Qb6 g5 hxg5 Nxg5 Bg6 e5 Bh5 f3 Nd5 Qf2 Nf8 Kh2 Qb3 Ne4 Qxd1 Be2 Qb3 Bh4 Qe3 Qf1 Nf4 Bd1 Rxd4 Bf2 Rxd1 Qxd1 Qd3 Nd2 Rd8 Be1 Qxc4',
  'Pentala Harikrishna', 'Jeffery Xiong', ['En línea', 'Online'], 2021, '0-1', ['La línea principal entera. Xiong aguanta el ataque y castiga un despiste.', 'The whole main line. Xiong holds the attack and punishes a slip.'], [
    [8, 'Toma en {c4}, por otro orden de jugadas.', 'He takes on {c4}, by another move order.', 'b7b5'],
    [10, 'El alfil, fuera antes de {e6}.', 'The bishop is out before {e6}.', 'f5e4'],
    [14, '{Bb4}, la casilla que dejó {a4}.', '{Bb4}, the square {a4} left behind.', 'b4c3'],
    [20, 'Hasta aquí, la guía.', 'So far, the guide.', 'g6e4'],
    [24, 'El peón sostiene el alfil de {b4}.', 'The pawn supports the {b4} bishop.', 'a5b4'],
    [29, 'Avanza contra tu alfil. ¿Adónde va?', 'They push at your bishop. Where does it go?', { ask: true }],
    [30, 'Atrás, y sigue atacando {e4}.', 'Back, still hitting {e4}.', 'g6e4'],
    [47, 'El peón de {e5} ataca tu caballo. ¿Adónde va?', 'The {e5} pawn hits your knight. Where does it go?', { ask: true }],
    [48, 'Al centro: la mejor casilla de la Eslava.', 'To the centre: the best square in the Slav.', 'd5f4'],
    [53, 'Se olvida de algo en {d1}. ¿Lo ves?', 'He forgets something on {d1}. Do you see it?', trap],
    [54, 'La torre estaba sola: cae.', 'The rook was on its own: it falls.', 'd1a4'],
    [70, 'Y cae la otra. Harikrishna se rindió.', 'And the other one falls. Harikrishna resigned.'],
  ])
J('8y03Kwcv', source('8y03Kwcv'),
  'd4 Nf6 c4 c6 Nf3 d5 e3 Bf5 Nc3 e6 Nh4 Bg6 Nxg6 hxg6 g3 Nbd7 cxd5 exd5 Bg2 Be7 O-O O-O f3 c5 Kh1 Re8 g4 cxd4 exd4 Bd6 g5 Nh5 f4 Nb6 a4 a5 Qg4 Bb4 f5 Bxc3 bxc3 Rc8 Qf3 Kh7 Bh3 Re4 Ra2 Rh4 Rg2 Qc7 Bd2 Nc4 Be1 Rf4 Qd3 Rxf1+ Qxf1 Ne3 fxg6+ fxg6 Qf3 Nxg2 Bxg2 Re8 Bd2 Qd7 Kg1 Qxa4 Bf1 Qa1 Qxd5 Qd1 Qg2 Rf8 Be3 Qe1 Bf2 Qxc3 Qe4 Qd2 Qh4 Rf4',
  'Alexander Grischuk', 'Vladislav Artemiev', ['En línea', 'Online'], 2019, '0-1', ['Partida relámpago con {e3}. La columna h abierta da mucho juego.', 'A blitz game with {e3}. The open h-file gives a lot of play.'], [
    [8, 'Contra {e3}, el alfil a {f5}.', 'Against {e3}, the bishop goes to {f5}.', 'f5b1'],
    [13, 'Cambia tu alfil. ¿Con qué peón retomas?', 'They trade your bishop. Which pawn takes back?', { ask: true }],
    [14, 'Con el de h: la torre despierta.', 'With the h-pawn: the rook wakes up.', 'h8h2'],
    [24, 'El golpe {c5} contra {d4}.', 'The {c5} strike against {d4}.', 'c5d4'],
    [46, 'La torre entra en {e4} y va hacia {h4}.', 'The rook gets in on {e4} and heads for {h4}.', 'e4h4'],
    [51, 'El alfil se queda corto en {d2}. ¿Qué casilla pide tu caballo?', 'The bishop goes to {d2}. Which square is your knight asking for?', trap],
    [52, 'El caballo se clava en {c4}.', 'The knight settles on {c4}.', 'c4d2'],
    [53, 'Error. ¿Qué torre entra?', 'A mistake. Which rook breaks in?', trap],
    [54, 'Ataca la dama, y detrás está la torre de {f1}.', 'It hits the queen, and the {f1} rook is right behind her.', 'f4f3'],
    [58, 'Horquilla: el caballo ataca dama y torre.', 'A fork: the knight hits queen and rook.', 'e3f1'],
    [82, 'Torre y dama contra la dama de {h4}. Grischuk se rindió.', 'The rook hits the queen on {h4}. Grischuk resigned.', 'f4h4'],
  ])
J('U6VTqEOu', source('U6VTqEOu'),
  'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e4 b5 Be2 a6 O-O Bg4 a4 Nbd7 axb5 axb5 Rxa8 Qxa8 e5 Bxf3 Bxf3 Nd5 e6 fxe6 Qe2 e5 dxe5 e6 Be4 Nc5 Qh5+ Kd7 Bg5 Be7 Bxe7 Kxe7 Bxd5 exd5 f4 Qa7 Qh4+ Kf7 f5 Nd3+ Kh1 Rf8 Qxh7 Nf2+ Rxf2 Qa1+',
  'David Paravyan', 'Peter Svidler', ['Moscú', 'Moscow'], 2019, '0-1', ['Rápida del Mundial. Blancas atacan con {e4}, Svidler se queda el peón y da mate.', 'World Rapid. White attacks with {e4}; Svidler keeps the pawn and gives mate.'], [
    [9, 'Se lanza con {e4}. ¿Qué haces?', 'White goes for {e4}. What do you do?', { ask: true }],
    [10, 'Quedarte el peón.', 'You keep the pawn.', 'b5c4'],
    [12, 'La guía juega {e6}; {a6} busca lo mismo.', 'The guide plays {e6}; {a6} has the same idea.', 'a6b5'],
    [23, '{e5} ataca tu caballo. ¿Adónde va?', '{e5} hits your knight. Where does it go?', { ask: true }],
    [24, 'Al centro, defendido por {c6}.', 'To the centre, defended by {c6}.', 'd5c3'],
    [28, 'Devuelve un peón para que su dama no entre por {e6}.', 'He gives a pawn back so the queen cannot break in on {e6}.', 'e5d4'],
    [34, 'El rey se queda en el centro, pero nadie llega hasta él.', 'The king stays in the centre, but nobody can reach it.'],
    [44, 'Todo tapado. Y en la izquierda, cuatro peones contra uno.', 'Everything is covered. And on the left, four pawns against one.'],
    [46, 'El caballo salta y destapa un jaque de la dama.', 'The knight jumps in and uncovers a check from the queen.', 'a7g1'],
    [49, 'Come en {h7}, al lado de tu rey. Pero mueves tú.', 'White takes on {h7}, next to your king. But it is your move.', trap],
    [50, 'Jaque: la torre tiene que tomar y deja la primera fila.', 'Check: the rook must take and leaves the first rank.', 'f2h1'],
    [52, 'Dama a {a1}: el mate ya no se para. Paravyan se rindió.', 'Queen to {a1}: mate can no longer be stopped. Paravyan resigned.', 'a1h1'],
  ])

save(
  {
    id: 'eslava', eco: 'D10', color: 'black', start: 'S', reachFrom: 1, starts: ['Z c4 c6'],
    name: ['Eslava', 'Slav Defense'],
    lead: ['Contra {d4}: {d5} y {c6}. Un muro firme, pero con el alfil fuera. Y si nadie defiende {c4}, te lo comes.', 'Against {d4}: {d5} and {c6}. A firm wall, but with the bishop outside. And if nobody defends {c4}, you eat it.'],
    honest: ['Es sólida y fácil de entender. A cambio, él suele tener algo más de espacio y tú ganas poco a poco, no con trampas.', 'It is solid and easy to understand. In return, they usually have a bit more space, and you win slowly, not with traps.'],
  },
  [['caballos', 'Los dos caballos: {Nf3} y {Nc3}', 'Both knights: {Nf3} and {Nc3}'], ['cc3', 'Caballo a {c3} enseguida', 'Knight to {c3} at once'], ['e3', 'La tranquila: {e3}', 'The quiet one: {e3}'], ['cambio', 'El Cambio: {cxd5}', 'The Exchange: {cxd5}'], ['otras4', 'Caballo a {f3} y otras cuartas', 'Knight to {f3} and other fourth moves'], ['terceras', 'Otras terceras jugadas', 'Other third moves'], ['londres', 'El Londres: {Bf4}', 'The London: {Bf4}'], ['sinc4', 'No juega {c4}', 'Never plays {c4}']],
)
