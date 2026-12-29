// Siciliana Kan (1.e4 c5 2.Cf3 e6 3.d4 cxd4 4.Cxd4 a6), con negras. node scripts/guides/kan.mjs
import { maker } from './maker.mjs'
import { notOpenE6 } from './sin-abierta-e6.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['NE', 'N Be3 Nf6'],
  ['NB', 'N Bd3 Nc6'],
  ['NW', 'N Be2 Nf6'],
  ['N', 'K Nc3 Qc7'],
  ['DO', 'D O-O Qc7'],
  ['D', 'K Bd3 Nf6'],
  ['CB', 'C Nc3 Bb4'],
  ['C', 'K c4 Nf6'],
  ['A', 'K Bc4 Qc7'],
  ['E', 'K Be3 Nf6'],
  ['K', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6'],
  ['O', 'e4 c5 Nf3 e6 Nc3 a6'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── 5.Cc3 Dc7 ──
S('principal', 1, 'nc3', 'La Kan, de principio a fin', 'The Kan, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['c5', 'La Siciliana: peleas por {d4} con un peón de lado.', 'The Sicilian: you fight for {d4} with a side pawn.', 'c5d4'],
  ['Nf3', 'Prepara {d4}.', 'They prepare {d4}.', 'f3d4'],
  ['e6', 'Abres paso al alfil y guardas {d5} para más tarde.', 'You open the way for the bishop and keep {d5} for later.', 'd7d5'],
  ['d4', 'Abre el centro: es la Siciliana abierta.', 'They open the centre: this is the Open Sicilian.', 'd4c5'],
  ['cxd4', 'Cambias tu peón de lado por uno central.', 'You trade a side pawn for a central one.'],
  ['Nxd4', 'Retoma con el caballo.', 'The knight takes back.', 'd4b5'],
  ['a6', 'La Kan: ningún caballo ni alfil podrá ir a {b5}. Luego decides dónde va lo demás.', 'The Kan: no knight or bishop can come to {b5}. You decide later where the rest goes.', 'b7b5'],
  ['Nc3', 'Defiende {e4}. Es lo que más verás.', 'They defend {e4}. This is what you will see most.', 'c3e4'],
  ['Qc7', 'La casilla de tu dama: frena {e5} y mira a toda la columna c.', 'Your queen’s square: it stops {e5} and looks down the whole c-file.', 'c7c3'],
  ['Be3', 'Desarrolla.', 'They develop.', 'e3d4'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  ['f3', 'Lo refuerza.', 'They back it up.', 'f3e4'],
  ['Bb4', 'Clavas al caballo que defiende el centro.', 'You pin the knight that guards the centre.', 'b4c3'],
  ['Qd2', 'Apoya el caballo con la dama y prepara el enroque largo.', 'The queen backs up the knight, ready to castle long.', 'd2c3'],
  ['d5', 'El golpe que buscabas: abres el centro con su rey todavía en medio.', 'The break you wanted: you open the centre with their king still in the middle.', 'd5e4'],
])
S('ne-f3-bd2', 3, 'nc3', '{Nc3}, {Be3}, {f3} y {Bd2}', '{Nc3}, {Be3}, {f3} and {Bd2}', 'NE f3 Bb4', [
  ['Bd2', 'Mueve el alfil otra vez.', 'The bishop moves again.', 'd2c3'],
  ['O-O', 'Rey a salvo antes de abrir con {d5}.', 'King safe before you open with {d5}.', 'd7d5'],
])
S('ne-bd3', 1, 'nc3', '{Nc3}, {Be3} y {Bd3}', '{Nc3}, {Be3} and {Bd3}', 'NE', [
  ['Bd3', 'Defiende {e4} con el alfil.', 'The bishop defends {e4}.', 'd3e4'],
  ['Bb4', 'La misma idea: clavas el caballo.', 'The same idea: you pin the knight.', 'b4c3'],
  'O-O',
  ['Bxc3', 'Cambias para doblarle los peones.', 'You trade to double their pawns.', 'c3b2'],
])
S('ne-be2-f3', 1, 'nc3', '{Nc3}, {Be3}, {Be2} y {f3}', '{Nc3}, {Be3}, {Be2} and {f3}', 'NE', [
  ['Be2', 'Prepara el enroque.', 'They prepare to castle.'],
  ['Bb4', 'Clavas: {e4} se queda sin defensor.', 'You pin: {e4} loses its defender.', 'b4c3'],
  ['f3', 'Lo defiende con el peón.', 'A pawn defends it.', 'f3e4'],
  ['d5', 'Golpeas en el centro.', 'You strike in the centre.', 'd5e4'],
])
S('ne-be2-oo', 2, 'nc3', '{Nc3}, {Be3}, {Be2} y enroca', '{Nc3}, {Be3}, {Be2} and castles', 'NE Be2 Bb4', [
  ['O-O', 'Enroca y deja {e4} colgando.', 'They castle and leave {e4} hanging.'],
  ['Bxc3', 'Le doblas los peones, y {Nxe4} viene después.', 'You double their pawns, and {Nxe4} comes next.', 'f6e4'],
])
S('ne-be2-qd3', 2, 'nc3', '{Nc3}, {Be3}, {Be2} y {Qd3}: error', '{Nc3}, {Be3}, {Be2} and {Qd3}: a mistake', 'NE Be2 Bb4', [
  ['Qd3', 'Defiende {e4}… o eso parece.', 'It defends {e4}… or so it seems.', 'd3e4'],
  ['Nxe4', 'El caballo de {c3} está clavado, y si toma la dama, {Bxc3+} entra con jaque.', 'The {c3} knight is pinned, and if the queen takes, {Bxc3+} comes with check.', 'e4c3'],
], bad)
S('ne-qd2-f3', 2, 'nc3', '{Nc3}, {Be3}, {Qd2} y {Bd3}', '{Nc3}, {Be3}, {Qd2} and {Bd3}', 'NE', [
  ['Qd2', 'Prepara el enroque largo.', 'They prepare to castle long.', 'd2e3'],
  ['Bb4', 'Clavas y atacas {e4}.', 'You pin and hit {e4}.', 'b4c3'],
  'Bd3',
  ['d5', 'Abres antes de que enroque.', 'You open up before they castle.', 'd5e4'],
])
S('ne-qf3', 3, 'nc3', '{Nc3}, {Be3} y {Qf3}', '{Nc3}, {Be3} and {Qf3}', 'NE', [
  ['Qf3', 'La dama busca el flanco de rey.', 'The queen heads for the kingside.', 'f3g3'],
  ['Bb4', 'Tu jugada de siempre.', 'Your usual move.', 'b4c3'],
])
S('ne-a3', 2, 'nc3', '{Nc3}, {Be3} y {a3}', '{Nc3}, {Be3} and {a3}', 'NE', [
  ['a3', 'Te quita {Bb4}.', 'They take {Bb4} away.', 'b2b4'],
  ['b5', 'Pues avanzas: el alfil irá a {b7}, contra {e4}.', 'Then you advance: the bishop goes to {b7}, against {e4}.', 'c8b7'],
])
S('nb-nxc6', 1, 'nc3', '{Nc3}, {Bd3} y cambia en {c6}', '{Nc3}, {Bd3} and trades on {c6}', 'N', [
  ['Bd3', 'Defiende {e4}, pero tapa a la dama.', 'It defends {e4} but blocks the queen.', 'd3e4'],
  ['Nc6', 'Ahora sí: el alfil de {d3} ya no deja a la dama defender {d4}.', 'Now it is right: the {d3} bishop stops the queen from guarding {d4}.', 'c6d4'],
  ['Nxc6', 'Cambia.', 'They trade.', 'c6b8'],
  ['bxc6', 'Con el peón b: apoya {d5}, y tu torre tendrá la columna b.', 'With the b-pawn: it supports {d5}, and your rook gets the b-file.', 'c6d5'],
  'O-O',
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
  'Qe2',
  ['d5', 'Tu centro ya está hecho.', 'Your centre is built.', 'd5e4'],
])
S('nb-nxc6-f4', 2, 'nc3', '{Nc3}, {Bd3}, cambia y {f4}', '{Nc3}, {Bd3}, trades and {f4}', 'NB Nxc6 bxc6 O-O Nf6', [
  ['f4', 'Prepara {e5}.', 'They prepare {e5}.', 'f4e5'],
  ['d5', 'Te adelantas. Si {e5}, el caballo va a {d7} y luego {c5}.', 'You get there first. On {e5}, the knight goes to {d7}, and then {c5}.', 'f6d7'],
])
S('nb-be3', 1, 'nc3', '{Nc3}, {Bd3} y defiende con {Be3}', '{Nc3}, {Bd3} and defends with {Be3}', 'NB', [
  ['Be3', 'Defiende el caballo.', 'They defend the knight.', 'e3d4'],
  ['Nf6', 'Desarrollas. {b5} y {Bb7} vienen después.', 'You develop. {b5} and {Bb7} come next.', 'b7b5'],
])
S('nb-oo', 1, 'nc3', '{Nc3}, {Bd3} y enroca: pierde el caballo', '{Nc3}, {Bd3} and castles: the knight drops', 'NB', [
  ['O-O', 'Enroca sin mirar {d4}.', 'They castle without checking {d4}.'],
  ['Nxd4', 'Su alfil de {d3} tapa a la dama: nadie lo defendía.', 'The {d3} bishop blocks the queen: nobody defended it.', 'd4c2'],
], bad)
S('nb-nb3', 2, 'nc3', '{Nc3}, {Bd3} y se va a {b3}', '{Nc3}, {Bd3} and retreats to {b3}', 'NB', [
  ['Nb3', 'Evita el cambio.', 'They avoid the trade.', 'b3c5'],
  ['Nf6', 'Desarrollas con toda calma.', 'You calmly develop.', 'f6e4'],
])
S('nb-nf3', 2, 'nc3', '{Nc3}, {Bd3} y vuelve a {f3}', '{Nc3}, {Bd3} and back to {f3}', 'NB', [
  ['Nf3', 'Prepara {e5}.', 'They prepare {e5}.', 'f3e5'],
  ['Nf6', 'Si {e5}, el caballo salta a {g4} y {e5} cae.', 'On {e5}, the knight jumps to {g4} and {e5} is in trouble.', 'f6g4'],
])
S('nw-oo', 1, 'nc3', '{Nc3}, {Be2} y enroca', '{Nc3}, {Be2} and castles', 'N', [
  ['Be2', 'Tranquilo y sólido.', 'Quiet and solid.'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['Bb4', 'Atacas al defensor de {e4}.', 'You hit the defender of {e4}.', 'b4c3'],
  'Qd3',
  ['Nc6', 'Desarrollas contra {d4}.', 'You develop against {d4}.', 'c6d4'],
])
S('nw-bf3', 2, 'nc3', '{Nc3}, {Be2} y defiende con {Bf3}', '{Nc3}, {Be2} and defends with {Bf3}', 'NW', [
  ['Bf3', 'Defiende {e4}.', 'They defend {e4}.', 'f3e4'],
  ['Nc6', 'Desarrollas. {Ne5} podrá atacar ese alfil.', 'You develop. {Ne5} may hit that bishop.', 'c6e5'],
])
S('nw-be3', 2, 'nc3', '{Nc3}, {Be2} y {Be3}', '{Nc3}, {Be2} and {Be3}', 'NW', [
  ['Be3', 'Desarrolla.', 'They develop.', 'e3d4'],
  ['Bb4', 'La misma posición que ya conoces.', 'The same position you already know.', 'b4c3'],
])
S('n-g3', 1, 'nc3', '{Nc3} y alfil a {g2}', '{Nc3} and the bishop to {g2}', 'N', [
  ['g3', 'Alfil a la diagonal larga.', 'Bishop on the long diagonal.', 'f1g2'],
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
  ['Bg2', 'Refuerza {e4}.', 'They back up {e4}.', 'g2e4'],
  ['Be7', 'Contra este plan basta con enrocar.', 'Against this plan, just castle.'],
  'O-O',
  ['O-O', 'Luego, {d6}, {Nc6} y {b5}.', 'Then {d6}, {Nc6} and {b5}.', 'b7b5'],
])
S('n-g3-bf4', 2, 'nc3', '{Nc3}, {g3} y {Bf4}: error', '{Nc3}, {g3} and {Bf4}: a mistake', 'N g3 Nf6', [
  ['Bf4', 'Ataca tu dama… y se mete en una horquilla.', 'It hits your queen… and walks into a fork.', 'f4c7'],
  ['e5', 'Atacas alfil y caballo con un peón que tu dama defiende.', 'You hit bishop and knight with a pawn your queen defends.', 'e5f4'],
], bad)
S('n-bc4', 1, 'nc3', '{Nc3} y {Bc4}: regala el alfil', '{Nc3} and {Bc4}: gives the bishop away', 'N', [
  ['Bc4', 'La costumbre de mirar a {f7}.', 'The habit of eyeing {f7}.', 'c4e6'],
  ['Qxc4', 'Tu dama ya vigilaba {c4}. Alfil gratis.', 'Your queen was already watching {c4}. A free bishop.', 'c4d4'],
], bad)
S('n-f4', 2, 'nc3', '{Nc3} y luego {f4}', '{Nc3} and then {f4}', 'N', [
  ['f4', 'Quiere {e5}.', 'They want {e5}.', 'f4e5'],
  ['b5', 'Preparas {Bb7} y {b4}, contra {e4}.', 'You prepare {Bb7} and {b4}, against {e4}.', 'b5b4'],
  'Bd3',
  ['Bb7', 'Alfil contra {e4}.', 'Bishop against {e4}.', 'b7e4'],
])
S('n-a3', 2, 'nc3', '{Nc3} y luego {a3}', '{Nc3} and then {a3}', 'N', [
  ['a3', 'Evita {Bb4}.', 'They stop {Bb4}.', 'b2b4'],
  ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
])
S('n-bg5', 3, 'nc3', '{Nc3} y luego {Bg5}', '{Nc3} and then {Bg5}', 'N', [
  ['Bg5', 'Se adelanta a tu caballo.', 'They get in before your knight.', 'g5e7'],
  ['Bb4', 'Atacas {c3} dos veces.', 'You hit {c3} twice.', 'b4c3'],
])
S('n-qf3', 3, 'nc3', '{Nc3} y luego {Qf3}', '{Nc3} and then {Qf3}', 'N', [
  ['Qf3', 'La dama va a {g3}.', 'The queen heads for {g3}.', 'f3g3'],
  ['Nf6', 'Desarrollas y tapas la columna f.', 'You develop and block the f-file.', 'f6e4'],
])
S('n-nb3', 3, 'nc3', '{Nc3} y el caballo se va a {b3}', '{Nc3} and the knight goes to {b3}', 'N', [
  ['Nb3', 'Se aparta sin que nadie lo eche.', 'It steps back unprompted.', 'b3c5'],
  ['b5', 'Ganas espacio y preparas {Bb7}.', 'You gain space and prepare {Bb7}.', 'c8b7'],
])

// ── 5.Ad3 ──
S('d-erizo', 1, 'bd3', '{Bd3}: el erizo', '{Bd3}: the hedgehog', 'K', [
  ['Bd3', 'La más exigente: guarda {c4} para el peón.', 'The most testing: it keeps {c4} for the pawn.', 'c2c4'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['Qc7', 'Frenas {e5}.', 'You stop {e5}.', 'c7e5'],
  ['Qe2', 'Vuelve a preparar {e5}.', 'They prepare {e5} again.', 'e2e4'],
  ['d6', 'Lo frenas del todo. Tus peones de {a6}, {d6} y {e6} son el erizo.', 'You stop it for good. Your pawns on {a6}, {d6} and {e6} are the hedgehog.', 'd6e5'],
  ['c4', 'Ocupa espacio.', 'They take space.', 'c4d5'],
  ['g6', 'Haces sitio al alfil: en {g7} apunta a {d4}.', 'You make room for the bishop: on {g7} it aims at {d4}.', 'f8g7'],
  'Nc3',
  ['Bg7', 'Presionas la diagonal larga.', 'You press the long diagonal.'],
  'Be3',
  ['O-O', 'Tienes menos espacio, pero ninguna debilidad. Espera {b5} o {d5}.', 'You have less space but no weaknesses. Wait for {b5} or {d5}.', 'd6d5'],
])
S('d-f4', 2, 'bd3', '{Bd3}, enroque, {Qe2} y {f4}', '{Bd3}, castling, {Qe2} and {f4}', 'DO Qe2 d6', [
  ['f4', 'Quiere {e5} con más fuerza.', 'They want {e5} with more force.', 'f4e5'],
  ['Nbd7', 'Otro vigilante para {e5}.', 'One more guard for {e5}.', 'd7e5'],
])
S('d-c4', 1, 'bd3', '{Bd3}, enroque y {c4}', '{Bd3}, castling and {c4}', 'DO', [
  ['c4', 'Ocupa espacio.', 'They take space.', 'c4d5'],
  ['d6', 'Lo mismo: el erizo.', 'The same: the hedgehog.', 'd6e5'],
])
S('d-nc3', 2, 'bd3', '{Bd3}, enroque y {Nc3}', '{Bd3}, castling and {Nc3}', 'DO', [
  ['Nc3', 'Sin {c4}, tu juego es más fácil.', 'Without {c4}, your game is easier.', 'c3d5'],
  ['d6', 'Frenas {e5}. Luego, {b5} y {Bb7}.', 'You stop {e5}. {b5} and {Bb7} come next.', 'b7b5'],
])
S('d-kh1', 3, 'bd3', '{Bd3}, enroque y {Kh1}', '{Bd3}, castling and {Kh1}', 'DO', [
  ['Kh1', 'Prepara {f4}.', 'They prepare {f4}.', 'f2f4'],
  ['d6', 'Ya estás listo para {e5}.', 'You are ready for {e5}.', 'd6e5'],
])
S('d-c4-antes', 2, 'bd3', '{Bd3} y {c4} sin enrocar', '{Bd3} and {c4} without castling', 'D', [
  ['c4', 'Primero el espacio.', 'Space first.', 'c4d5'],
  ['Qc7', 'Frenas {e5} y miras a {c4}.', 'You stop {e5} and eye {c4}.', 'c7c4'],
])
S('d-nc3-antes', 2, 'bd3', '{Bd3} y {Nc3} sin enrocar', '{Bd3} and {Nc3} without castling', 'D', [
  ['Nc3', 'Desarrolla.', 'They develop.', 'c3d5'],
  ['Qc7', 'La dama, a su casilla.', 'The queen takes its square.', 'c7e5'],
  'O-O',
  ['d6', 'Y otra vez el erizo.', 'And the hedgehog again.', 'd6e5'],
])
S('d-e5', 1, 'bd3', '{Bd3} y {e5}: pierde el peón', '{Bd3} and {e5}: the pawn falls', 'D', [
  ['e5', 'Avanza antes de tiempo.', 'The push comes too soon.', 'e5f6'],
  ['Qa5+', 'Jaque y peón a la vez. ¡Acuérdate de este golpe!', 'Check and pawn at once. Remember this shot!', 'a5e5'],
  'Nc3',
  ['Qxe5+', 'Peón de más, y con jaque.', 'A pawn up, and with check.'],
], bad)

// ── 5.c4 ──
S('c-bd3', 1, 'c4', '{c4} y {Bd3}', '{c4} and {Bd3}', 'K', [
  ['c4', 'Quiere frenar {b5} y {d5}.', 'They want to hold back {b5} and {d5}.', 'c4d5'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  ['Nc3', 'Lo defiende.', 'They defend it.', 'c3e4'],
  ['Bb4', 'Clavas al defensor. Contra {c4} hay que ir deprisa.', 'You pin the defender. Against {c4}, be quick.', 'b4c3'],
  'Bd3',
  ['Nc6', 'Atacas {d4}: el alfil de {d3} tapa a la dama.', 'You hit {d4}: the {d3} bishop blocks the queen.', 'c6d4'],
  'Nxc6',
  ['dxc6', 'Aquí, con el peón d: abres paso a tu alfil. Luego, {e5}.', 'Here, with the d-pawn: you open the way for your bishop. {e5} comes next.', 'e6e5'],
])
S('c-bd2', 2, 'c4', '{c4} y quita la clavada', '{c4} and breaks the pin', 'CB', [
  ['Bd2', 'Quita la clavada.', 'They break the pin.', 'd2c3'],
  ['O-O', 'Enrocas. Si {e5}, {Bxc3} y el caballo salta a {e4}.', 'You castle. On {e5}, {Bxc3} and the knight jumps to {e4}.', 'b4c3'],
])
S('c-f3', 2, 'c4', '{c4} y refuerza con {f3}', '{c4} and backs up with {f3}', 'CB', [
  ['f3', 'Defiende {e4}.', 'They defend {e4}.', 'f3e4'],
  ['O-O', 'Rey a salvo, y {d5} abrirá el centro.', 'King safe, and {d5} will open the centre.', 'd7d5'],
])
S('c-qc2', 2, 'c4', '{c4} y defiende con {Qc2}', '{c4} and defends with {Qc2}', 'CB', [
  ['Qc2', 'La dama defiende {c3} y {e4}.', 'The queen defends {c3} and {e4}.', 'c2e4'],
  ['O-O', 'Enroca antes que él.', 'Castle before they do.'],
])
S('c-qd3', 3, 'c4', '{c4} y defiende con {Qd3}', '{c4} and defends with {Qd3}', 'CB', [
  ['Qd3', 'La dama defiende todo a la vez.', 'The queen defends everything at once.', 'd3e4'],
  ['O-O', 'Enrocas. Luego, {d6} o {d5}.', 'You castle. {d6} or {d5} comes next.', 'd7d5'],
])
S('c-e5', 1, 'c4', '{c4}, {Nc3} y {e5}', '{c4}, {Nc3} and {e5}', 'CB', [
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['Ne4', 'Adelante: atacas {c3} por segunda vez. En {d5} lo perderías.', 'Forward: you hit {c3} a second time. On {d5} you would lose it.', 'e4c3'],
  'Qg4',
  ['Nxc3', 'Tomas. Si {a3}, el alfil vuelve a {f8} y defiende {g7}.', 'You take. On {a3}, the bishop goes back to {f8} and defends {g7}.', 'b4f8'],
])
S('c-bd3-antes', 2, 'c4', '{c4} y {Bd3} antes del caballo', '{c4} and {Bd3} before the knight', 'C', [
  ['Bd3', 'Defiende {e4}.', 'They defend {e4}.', 'd3e4'],
  ['Qc7', 'Frenas {e5}. Luego, {d6} y el erizo.', 'You stop {e5}. {d6} and the hedgehog come next.', 'c7c4'],
])
S('c-e5-antes', 2, 'c4', '{c4} y {e5} enseguida: error', '{c4} and {e5} at once: a mistake', 'C', [
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['Qa5+', 'El mismo golpe: jaque y {e5}.', 'The same shot: check and {e5}.', 'a5e5'],
  'Nc3',
  ['Qxe5+', 'Peón de más.', 'A pawn up.'],
], bad)

// ── Otras quintas ──
S('a-bb3', 1, 'otras', '{Bc4} y se aparta a {b3}', '{Bc4} and steps back to {b3}', 'K', [
  ['Bc4', 'Mira a {e6}.', 'It eyes {e6}.', 'c4e6'],
  ['Qc7', 'La casilla de siempre, y aquí además atacas el alfil.', 'The usual square, and here it also hits the bishop.', 'c7c4'],
  ['Bb3', 'Se aparta.', 'It steps aside.', 'b3e6'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
])
S('a-qe2', 2, 'otras', '{Bc4} y lo defiende con la dama', '{Bc4} and defends it with the queen', 'A', [
  ['Qe2', 'Defiende el alfil.', 'They defend the bishop.', 'e2c4'],
  ['b5', 'Lo echas ganando espacio.', 'You kick it and gain space.', 'b5c4'],
  'Bb3',
  ['Bb7', 'Presionas {e4}.', 'You press {e4}.', 'b7e4'],
])
S('a-qd3', 3, 'otras', '{Bc4} y {Qd3}', '{Bc4} and {Qd3}', 'A', [
  ['Qd3', 'Defiende el alfil.', 'They defend the bishop.', 'd3c4'],
  ['b5', 'Igual: lo echas.', 'The same: you kick it.', 'b5c4'],
])
S('a-bd3', 2, 'otras', '{Bc4} y luego {Bd3}', '{Bc4} and then {Bd3}', 'A', [
  ['Bd3', 'Ha gastado dos turnos.', 'Two moves spent.', 'd3e4'],
  ['Nc6', 'Atacas {d4}, que la dama ya no ve.', 'You hit {d4}, which the queen no longer sees.', 'c6d4'],
])
S('a-nd2', 3, 'otras', '{Bc4} y {Nd2}', '{Bc4} and {Nd2}', 'A', [
  ['Nd2', 'Defiende el alfil con el caballo.', 'The knight defends the bishop.', 'd2c4'],
  ['b5', 'Lo echas.', 'You kick it.', 'b5c4'],
])
S('e-nc3', 1, 'otras', '{Be3} y luego {Nc3}', '{Be3} and then {Nc3}', 'K', [
  ['Be3', 'Deja {e4} sin defender.', 'They leave {e4} undefended.', 'e3d4'],
  ['Nf6', 'Lo atacas enseguida.', 'You hit it at once.', 'f6e4'],
  ['Nc3', 'Lo defiende.', 'They defend it.', 'c3e4'],
  ['Bb4', 'Y clavas al defensor.', 'And you pin the defender.', 'b4c3'],
])
S('e-bd3', 2, 'otras', '{Be3} y luego {Bd3}', '{Be3} and then {Bd3}', 'E', [
  ['Bd3', 'Lo defiende con el alfil.', 'The bishop defends it.', 'd3e4'],
  ['Qc7', 'Frenas {e5}.', 'You stop {e5}.', 'c7e5'],
])
S('e-nd2', 3, 'otras', '{Be3} y luego {Nd2}', '{Be3} and then {Nd2}', 'E', [
  ['Nd2', 'Defiende {e4} sin dejarse clavar.', 'They defend {e4} without allowing the pin.', 'd2e4'],
  ['Qc7', 'Dama a su casilla. Luego, {d6} y {b5}.', 'Queen to its square. {d6} and {b5} come next.', 'c7e5'],
])
S('k-be2', 1, 'otras', '{Be2} y luego {Nc3}', '{Be2} and then {Nc3}', 'K', [
  ['Be2', 'Desarrolla y olvida {e4}.', 'They develop and forget {e4}.'],
  ['Nf6', 'Se lo recuerdas.', 'You remind them.', 'f6e4'],
  ['Nc3', 'Lo defiende.', 'They defend it.', 'c3e4'],
  ['Bb4', 'Clavas y vuelves a atacar {e4}.', 'You pin and hit {e4} again.', 'b4c3'],
  'O-O',
  ['Qc7', 'Llegas a la misma posición de siempre.', 'You reach the usual position.', 'c7c3'],
])
S('k-be2-e5', 2, 'otras', '{Be2} y {e5}: pierde el peón', '{Be2} and {e5}: the pawn falls', 'K Be2 Nf6', [
  ['e5', 'Avanza antes de tiempo.', 'The push comes too soon.', 'e5f6'],
  ['Qa5+', 'Jaque y peón.', 'Check and pawn.', 'a5e5'],
  'Nc3',
  ['Qxe5', 'Peón de más.', 'A pawn up.', 'e5d4'],
], bad)
S('k-be2-bf3', 3, 'otras', '{Be2} y luego {Bf3}', '{Be2} and then {Bf3}', 'K Be2 Nf6', [
  ['Bf3', 'Defiende {e4}.', 'They defend {e4}.', 'f3e4'],
  ['Qc7', 'Frenas {e5}.', 'You stop {e5}.', 'c7e5'],
])
S('k-g3', 2, 'otras', '{g3} enseguida', '{g3} at once', 'K', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Qc7', 'Dama a su casilla, mirando a {c2}.', 'Queen to its square, eyeing {c2}.', 'c7c2'],
  'Bg2',
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  'O-O',
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('k-a3', 2, 'otras', '{a3} para evitar {Bb4}', '{a3} to stop {Bb4}', 'K', [
  ['a3', 'Se protege de una clavada que aún no existe.', 'They guard against a pin that is not there yet.', 'b2b4'],
  ['Nf6', 'Ganas tiempo contra {e4}.', 'You gain time against {e4}.', 'f6e4'],
  'Nc3',
  ['Qc7', 'Dama a su casilla. Luego, {b5}.', 'Queen to its square. {b5} comes next.', 'c7e5'],
])
S('k-nf3', 3, 'otras', 'El caballo vuelve a {f3}', 'The knight goes back to {f3}', 'K', [
  ['Nf3', 'Una vuelta voluntaria.', 'A voluntary retreat.', 'f3e5'],
  ['Qc7', 'Frenas {e5}.', 'You stop {e5}.', 'c7e5'],
])
S('k-c3', 3, 'otras', '{c3}, muy prudente', '{c3}, very careful', 'K', [
  ['c3', 'Refuerza {d4} y deja {e4} solo.', 'They back up {d4} and leave {e4} alone.', 'c3d4'],
  ['Nf6', 'Lo atacas.', 'You hit it.', 'f6e4'],
])
S('k-qd3', 3, 'otras', '{Qd3}, dama al centro', '{Qd3}, queen to the centre', 'K', [
  ['Qd3', 'Defiende {e4} con la dama.', 'The queen defends {e4}.', 'd3e4'],
  ['Nf6', 'Desarrollas. {Nc6} o {b5} seguirán.', 'You develop. {Nc6} or {b5} will follow.', 'b7b5'],
])
S('k-e5', 2, 'otras', '{e5} enseguida: pierde el peón', '{e5} at once: the pawn falls', 'K', [
  ['e5', 'Se queda sin defensa.', 'It is left undefended.', 'e5d6'],
  ['Qa5+', 'Jaque, y luego {Qxe5}.', 'Check, and then {Qxe5}.', 'a5e5'],
], bad)
S('k-bf4', 2, 'otras', '{Bf4}: dos golpes seguidos', '{Bf4}: two shots in a row', 'K', [
  ['Bf4', 'Alfil natural… en mal sitio.', 'A natural bishop move… to a bad square.', 'f4b8'],
  ['e5', 'Atacas alfil y caballo.', 'You hit bishop and knight.', 'e5f4'],
  ['Bxe5', 'Toma, creyendo que es gratis.', 'They take, thinking it is free.', 'e5b8'],
  ['Qa5+', 'Jaque… y el alfil no tiene defensa.', 'Check… and the bishop has no defence.', 'a5e5'],
  'Nc3',
  ['Qxe5', 'Una pieza de más.', 'A piece up.'],
], bad)

// ── No entra en la abierta ──
S('trasp-d4', 1, 'noabre', '{d4} primero y {Nf3} después', '{d4} first and {Nf3} later', 'e4 c5 d4 cxd4', [
  ['Nf3', 'Llega a la abierta por otro camino.', 'The Open Sicilian by another road.', 'f3d4'],
  ['e6', 'Tu jugada de siempre.', 'Your usual move.', 'd7d5'],
  'Nxd4',
  ['a6', 'Y ya estás en la Kan.', 'And you are in the Kan.', 'b7b5'],
])
notOpenE6(api, 'a6')
S('n-nf3', 1, 'cerrada', '{Nc3} y {Nf3}: la abierta con otro orden', '{Nc3} and {Nf3}: the open by another order', 'e4 c5 Nc3 e6', [
  ['Nf3', 'Todavía puede jugar {d4}.', 'They can still play {d4}.', 'f3d4'],
  ['a6', 'La jugada de la Kan, también aquí.', 'The Kan move, here too.', 'b7b5'],
  'd4',
  ['cxd4', 'Tomas.', 'You take.'],
  'Nxd4',
  ['Qc7', 'La posición principal de la guía.', 'The main position of this guide.', 'c7c3'],
])
S('o-d4', 1, 'cerrada', '{Nf3}, {Nc3} y luego {d4}', '{Nf3}, {Nc3} and then {d4}', 'e4 c5 Nf3 e6', [
  ['Nc3', 'Un orden distinto.', 'A different order.', 'c3d5'],
  ['a6', 'La jugada de la Kan.', 'The Kan move.', 'b7b5'],
  'd4',
  ['cxd4', 'Tomas.', 'You take.'],
  ['Qxd4', 'Con la dama.', 'With the queen.', 'd4g7'],
  ['Nc6', 'La atacas y ganas un turno.', 'You hit it and gain a move.', 'c6d4'],
])
S('o-bc4-bb3', 1, 'cerrada', '{Nf3}, {Nc3}, {Bc4} y alfil encerrado', '{Nf3}, {Nc3}, {Bc4} and a trapped bishop', 'O', [
  ['Bc4', 'Muy natural… y peligroso para él.', 'Very natural… and dangerous for them.', 'c4e6'],
  ['b5', 'Lo atacas.', 'You hit it.', 'b5c4'],
  ['Bb3', 'Error: no tendrá salida.', 'A mistake: there will be no way out.', 'b3e6'],
  ['c4', '¡Encerrado! Ganas una pieza.', 'Trapped! You win a piece.', 'c4b3'],
], { mistake: 2 })
S('o-bc4-be2', 1, 'cerrada', '{Nf3}, {Nc3}, {Bc4} y vuelve a {e2}', '{Nf3}, {Nc3}, {Bc4} and back to {e2}', 'O Bc4 b5', [
  ['Be2', 'La casilla buena.', 'The right square.'],
  ['Bb7', 'Ganaste espacio y presionas {e4}.', 'You have gained space and press {e4}.', 'b7e4'],
])
S('o-bc4-bd3', 2, 'cerrada', '{Nf3}, {Nc3}, {Bc4} y va a {d3}', '{Nf3}, {Nc3}, {Bc4} and over to {d3}', 'O Bc4 b5', [
  ['Bd3', 'Tapa a su peón d.', 'It blocks the d-pawn.', 'd3e4'],
  ['Bb7', 'Igual: contra {e4}.', 'The same: against {e4}.', 'b7e4'],
])
S('o-a3', 2, 'cerrada', '{Nf3}, {Nc3} y {a3}', '{Nf3}, {Nc3} and {a3}', 'O', [
  ['a3', 'Una jugada lenta.', 'A slow move.', 'b2b4'],
  ['d5', 'Aprovechas para ocupar el centro.', 'You use it to take the centre.', 'd5e4'],
])
S('o-be2', 2, 'cerrada', '{Nf3}, {Nc3} y {Be2}', '{Nf3}, {Nc3} and {Be2}', 'O', [
  ['Be2', 'Tranquilo.', 'Quiet.'],
  ['b5', 'Espacio y alfil a {b7}.', 'Space, and a bishop on {b7}.', 'c8b7'],
])
S('o-d3', 2, 'cerrada', '{Nf3}, {Nc3} y {d3}', '{Nf3}, {Nc3} and {d3}', 'O', [
  ['d3', 'No abre.', 'They do not open.', 'd3e4'],
  ['d5', 'Pues el centro es tuyo.', 'Then the centre is yours.', 'd5e4'],
])
S('o-a4', 3, 'cerrada', '{Nf3}, {Nc3} y {a4}', '{Nf3}, {Nc3} and {a4}', 'O', [
  ['a4', 'Frena {b5}.', 'They stop {b5}.', 'a4b5'],
  ['Nc6', 'Desarrollas: su casilla {b4} queda débil.', 'You develop: their {b4} square is now weak.', 'c6b4'],
])
S('o-g3', 3, 'cerrada', '{Nf3}, {Nc3} y {g3}', '{Nf3}, {Nc3} and {g3}', 'O', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['d5', 'Antes de que llegue.', 'Before it gets there.', 'd5e4'],
])
S('o-e5', 3, 'cerrada', '{Nf3}, {Nc3} y {e5}', '{Nf3}, {Nc3} and {e5}', 'O', [
  ['e5', 'Avanza.', 'They push.', 'e5d6'],
  ['Nc6', 'Lo atacas.', 'You hit it.', 'c6e5'],
])

// ── ¿Y ahora qué? ──
P('plan-centro', 1, 'Con peones en {c6} y {d5}: termina de salir', 'With pawns on {c6} and {d5}: finish developing', 'NB Nxc6 bxc6 O-O Nf6 Qe2 d5', [
  ['Be7', 'Alfil fuera.', 'Bishop out.'],
  ['O-O', 'Enroque.', 'Castle.'],
  ['Bb7', 'Detrás de tus peones, pero listo.', 'Behind your pawns, but ready.'],
  ['c5', 'Le abres la diagonal y ganas espacio.', 'You open its diagonal and gain space.'],
], 'Tus peones centrales mandan. La columna b es para tu torre.', 'Your central pawns rule. The b-file belongs to your rook.')
P('plan-erizo', 1, 'El erizo: espera y salta', 'The hedgehog: wait, then jump', 'DO Qe2 d6 c4 g6 Nc3 Bg7 Be3 O-O', [
  ['b6', 'Haces sitio al alfil.', 'You make room for the bishop.'],
  ['Bb7', 'Contra {e4}.', 'Against {e4}.'],
  ['Nbd7', 'Sin tapar al alfil. Puede ir a {c5} o {e5}.', 'It does not block the bishop. It can go to {c5} or {e5}.'],
  ['Rac8', 'Frente a su peón de {c4}.', 'Facing the {c4} pawn.'],
], 'No te muevas a lo loco: cuando juegues {b5} o {d5} con todo listo, tus piezas despiertan.', 'Do not rush: when you play {b5} or {d5} with everything ready, your pieces wake up.')
P('plan-c4', 2, 'Tras {c4} y el cambio en {c6}: a por {d4}', 'After {c4} and the trade on {c6}: aim at {d4}', 'CB Bd3 Nc6 Nxc6 dxc6', [
  ['e5', 'Fijas {d4} como agujero en su campo.', 'You fix {d4} as a hole in their camp.'],
  ['Be6', 'Miras a {c4}.', 'You eye {c4}.'],
  ['O-O', 'Enroque.', 'Castle.'],
  ['Bc5', 'El alfil mira a {d4} y {f2}.', 'The bishop eyes {d4} and {f2}.'],
], 'Su peón de {c4} deja {d4} sin guardián: lleva ahí una pieza.', 'The {c4} pawn leaves {d4} unguarded: bring a piece there.')
P('plan-d5', 2, 'Tras {Bb4} y {d5}: abre antes de que enroque', 'After {Bb4} and {d5}: open before they castle', 'NE f3 Bb4 Qd2 d5', [
  ['O-O', 'Tú sí puedes enrocar.', 'You can castle.'],
  ['Nc6', 'Otra pieza contra {d4}.', 'One more piece against {d4}.'],
  ['Rd8', 'La torre, a la columna que se abre.', 'The rook takes the file that opens.'],
], 'Con su rey en medio, cada línea abierta trabaja para ti.', 'With their king in the middle, every open line works for you.')

// ── Lo que no debes hacer ──
V('nf6-pronto', 1, 'Sacar el caballo antes que la dama', 'Bringing the knight out before the queen', 'K Nc3', 'Nf6', 'e5', 'Con {Nc3} en el tablero ya no tienes {Qa5+}: el caballo vuelve a casa.', 'With {Nc3} on the board {Qa5+} no longer works: the knight goes back home.', 'Qc7', 'La dama frena {e5}. Después, el caballo.', 'The queen stops {e5}. The knight comes next.')
V('e5-pronto', 2, 'Echar el caballo con {e5}', 'Kicking the knight with {e5}', 'K Nc3', 'e5', 'Nf5', 'El caballo entra en {f5} y tu casilla {d5} queda débil para siempre.', 'The knight lands on {f5}, and your {d5} square stays weak for good.', 'Qc7', 'El peón de {e6} está bien donde está.', 'The {e6} pawn is fine where it is.')
V('nd5', 1, 'Saltar a {d5} con un peón en {c4}', 'Jumping to {d5} with a pawn on {c4}', 'CB e5', 'Nd5', 'cxd5', 'El peón de {c4} se lo come.', 'The {c4} pawn takes it.', 'Ne4', 'Aquí se salta hacia delante, contra {c3}.', 'Here you jump forward, against {c3}.')
V('b5-c4', 2, 'Jugar {b5} contra {c4}', 'Playing {b5} against {c4}', 'K c4', 'b5', 'cxb5', 'Pierdes un peón: caballo y alfil atacan {b5}.', 'You lose a pawn: knight and bishop both hit {b5}.', 'Nf6', 'Contra {c4}, piezas rápidas: {Nf6} y {Bb4}.', 'Against {c4}, quick pieces: {Nf6} and {Bb4}.')

// ── Partidas comentadas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('cw2CJUf4', source('cw2CJUf4'),
  'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 c4 Nf6 Nc3 Bb4 Qd3 O-O e5 Ne8 Bf4 d6 Nc2 Bxc3+ Qxc3 dxe5 Bxe5 Nc6 Bf4 e5 Be3 Nf6 Bd3 Be6 O-O Rc8 Rfd1 Qe7 h3 Rfd8 Bb6 Rd7 a4 Nh5 Bf1 Nf4 b4 Nd4 Bxd4 exd4 Rxd4 Rxd4 Qxd4 Qg5 Rd1 Nxh3+ Kh2 Nxf2 Rd2 Ng4+ Kg1 h5 c5 h4 Ne1 Bd5 Be2 Re8 Nc2 Nf6 Bf1 h3 b5 axb5 axb5 Re4 Qd3 Rh4 Qe3 h2+ Kh1 Rf4 Bd3 g6 c6 bxc6 b6 Ng4 b7 Nxe3 b8=Q+ Kh7 Nxe3 Qg3 Qe8 Qe1+ Kxh2 Rh4#',
  'Sergey Karjakin', 'Ilia Smirin', ['Moscú (Rusia), rápidas', 'Moscow (Russia), rapid'], 2019, '0-1',
  ['Contra {c4}: {Bb4}, enroque y ataque al rey hasta el mate.', 'Against {c4}: {Bb4}, castling and an attack that ends in mate.'], [
    [8, 'La Kan.', 'The Kan.', 'b7b5'],
    [12, 'Clava al defensor de {e4}, como en la guía.', 'He pins the defender of {e4}, as in the guide.', 'b4c3'],
    [16, 'El caballo se aparta, y {d6} atacará el peón avanzado.', 'The knight steps back, and {d6} will hit the advanced pawn.', 'd7d6'],
    [26, 'Peón recuperado y centro ganado. Su caballo mira a {d4}.', 'The centre is his. His knight eyes {d4}.', 'c6d4'],
    [42, 'El caballo llega a {f4}, junto al rey blanco.', 'The knight reaches {f4}, next to the white king.', 'f4h3'],
    [51, 'Las blancas no ven la amenaza sobre su rey. Busca el golpe.', 'White misses the threat to the king. Find the shot.', { bad: true, ask: true }],
    [52, '¡Sacrificio con jaque! La dama de {g5} clava el peón de {g2}.', 'A sacrifice with check! The {g5} queen pins the {g2} pawn.', 'g5g2'],
    [54, 'Otro peón. La torre de {d1} está atacada.', 'Another pawn. The {d1} rook is under attack.', 'f2d1'],
    [92, 'Las blancas han coronado otra dama, pero mira a su rey.', 'White has made a new queen, but look at the king.', 'e1h1'],
    [93, 'Toma el peón… y hay mate en una.', 'White takes the pawn… and there is mate in one.', { bad: true, ask: true }],
    [94, '¡Mate!', 'Mate!', 'h4h2'],
  ])
J('PxxP5D7h', source('PxxP5D7h'),
  'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Qc7 O-O Nf6 Qe2 d6 f4 Nbd7 c4 Be7 Nc3 O-O Kh1 b6 Bd2 Re8 Rae1 Bb7 Nf3 e5 Nd5 Bxd5 cxd5 exf4 Bxf4 Bf8 Bg5 h6 Bxf6 Nxf6 Nd4 Nxd5 Bc4 Nf6 Rxf6 gxf6 Bd5 Rac8 Nf5 Re5 h3 Rce8 Rf1 Kh7 Qh5 Rxd5 exd5 Re5 Qh4 Qc5 Qxf6 Qxd5 Ng3 Bg7 Qxf7 Qxf7 Rxf7 Re1+ Kh2 Kg6 Rf3 Bxb2 Nf5 Be5+ g3 Re2+ Kg1 Rxa2 Ne7+ Kg7 h4 h5 Rf5 a5 Rxh5 a4',
  'Ivan Saric', 'Sergey Fedorchuk', ['Bastia (Francia)', 'Bastia (France)'], 2018, '0-1',
  ['El erizo en acción: esperar, saltar y ganar el final.', 'The hedgehog in action: wait, jump and win the endgame.'], [
    [14, '{d6}: el erizo de la guía.', '{d6}: the hedgehog from the guide.', 'd6e5'],
    [16, 'El caballo vigila {e5}.', 'The knight guards {e5}.', 'd7e5'],
    [26, 'Todo en su sitio. Ahora toca saltar.', 'Everything is in place. Time to jump.', 'b7e4'],
    [28, 'El salto: {e5}, contra {f4}.', 'The jump: {e5}, against {f4}.', 'e5f4'],
    [40, 'Gana el peón de {d5}.', 'He wins the {d5} pawn.', 'd5f4'],
    [54, 'Devuelve la torre por el alfil para quitar al mejor atacante.', 'He gives a rook for the bishop to remove the best attacker.', 'd5f5'],
    [64, 'Cambia damas: el ataque blanco ha terminado.', 'He trades queens: White’s attack is over.', 'f7h5'],
    [71, 'El caballo da vueltas. ¿Qué jaque prepara la entrada?', 'The knight wanders. Which check prepares the way in?', { bad: true, ask: true }],
    [72, 'Jaque, y la torre entrará en la segunda fila.', 'Check, and the rook will reach the second rank.', 'e1e2'],
    [84, 'El peón corre y nadie lo para. Las blancas se rinden.', 'The pawn runs and nobody can stop it. White resigns.', 'a4a3'],
  ])
J('lvB2J6VL', source('lvB2J6VL'),
  'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Nc3 Qc7 g3 Nf6 Bg2 Be7 O-O d6 a4 Nc6 Nb3 b6 f4 Bb7 Be3 O-O g4 Rfe8 g5 Nd7 Rf3 Nb4 Rh3 g6 Qd2 Bf8 Rf1 Rac8 Qf2 Bg7 Nd4 f5 gxf6 Nxf6 Qh4 Qe7 Rf2 Nh5 Qg4 Rc4 e5 Bxg2 Rxg2 dxe5 fxe5 Qd7 Rd2 Nc6 Ne4 Nxe5 Qd1 Qd5 Ng5 Qa8 b3 Rc3 Ndxe6 Bf6 Rd5 Bxg5 Nxg5 Qc8 Qd4 Qg4+ Rg3 Nxg3 Rxe5 Ne2+ Kh1 Nxd4 Rxe8+ Kg7 Bxd4+ Qxd4 Ne6+ Kf7',
  'Rubén Felgaer', 'Sergei Rublevsky', ['Moscú (Rusia)', 'Moscow (Russia)'], 2004, '0-1',
  ['Contra {g3}: aguanta el ataque de peones y contesta en el centro.', 'Against {g3}: hold off the pawn storm and hit back in the centre.'], [
    [14, 'La colocación de la guía contra {g3}.', 'This guide’s set-up against {g3}.'],
    [22, 'El alfil, a la diagonal larga. Las negras están listas.', 'The bishop heads for the long diagonal. Black is ready.'],
    [25, 'Las blancas lanzan sus peones.', 'White throws the pawns forward.', 'g4g5'],
    [30, 'El caballo salta a {b4}, contra {c2}.', 'The knight jumps to {b4}, against {c2}.', 'b4c2'],
    [40, 'Rompe el ataque en el momento justo.', 'He breaks the attack at the right moment.', 'f5e4'],
    [49, 'Las blancas avanzan demasiado.', 'White pushes too far.', { bad: true }],
    [52, 'El centro se abre, y ahora el rey débil es el blanco.', 'The centre opens, and now the weak king is the white one.', 'e5f4'],
    [73, 'La torre tapa el jaque. ¿Cómo aprovecha Rublevsky?', 'The rook blocks the check. How does Rublevsky use it?', { bad: true, ask: true }],
    [74, 'Toma la torre, y el caballo volverá a saltar con jaque.', 'He takes the rook; the knight will jump again with check.', 'g3e2'],
    [76, 'Horquilla: rey y dama.', 'A fork: king and queen.', 'e2d4'],
    [84, 'Tras los jaques, las blancas se quedan sin nada y se rinden.', 'After the checks White has nothing left and resigns.'],
  ])

save({
  id: 'kan', name: ['Siciliana Kan', 'Sicilian Kan'], eco: 'B41', color: 'black', start: 'K',
  lead: ['Un pequeño paso, {a6}, y la dama a {c7}. Flexible: eliges tu plan según lo que haga el rival.', 'One small step, {a6}, and the queen to {c7}. Flexible: you pick your plan by what they do.'],
  honest: ['No pierdes material, pero cedes espacio: si el rival acierta, juega más cómodo. Y muchos no abrirán con {d4}: estudia también esa parte.', 'You lose no material but give up space: if they play well, they are more comfortable. And many will not open with {d4}: study that part too.'],
}, [
  ['nc3', 'Lo normal: {Nc3}', 'The usual: {Nc3}'],
  ['bd3', 'La más exigente: {Bd3}', 'The most testing: {Bd3}'],
  ['c4', 'Con espacio: {c4}', 'Taking space: {c4}'],
  ['otras', 'Otras quintas jugadas', 'Other fifth moves'],
  ['noabre', 'No entra en la abierta', 'They avoid the Open Sicilian'],
  ['cerrada', 'Con {Nc3} y sin abrir', 'With {Nc3}, without opening'],
])
