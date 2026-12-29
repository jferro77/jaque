// Siciliana Najdorf (1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 a6), con negras. node scripts/guides/najdorf.mjs
import { maker } from './maker.mjs'
import { notOpenD6 } from './sin-abierta-d6.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['EB', 'E Nb3 Be6'],
  ['EF', 'E Nf3 Be7'],
  ['E', 'N Be3 e5'],
  ['GF', 'G f4 Be7'],
  ['GC', 'G Bc4 Be7'],
  ['GD', 'G Bd3 Be7'],
  ['G', 'N Bg5 e6'],
  ['CB', 'C Bb3 b5'],
  ['CO', 'C O-O b5'],
  ['C', 'N Bc4 e6'],
  ['K', 'N Be2 e5'],
  ['N', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── 6.Ae3: el Ataque Inglés ──
S('principal', 1, 'ingles', 'La Najdorf, de principio a fin', 'The Najdorf, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['c5', 'La Siciliana: peleas por {d4} con un peón de lado.', 'The Sicilian: you fight for {d4} with a side pawn.', 'c5d4'],
  ['Nf3', 'Prepara {d4}.', 'They prepare {d4}.', 'f3d4'],
  ['d6', 'Frenas {e5}: tu caballo podrá salir tranquilo a {f6}.', 'You stop {e5}: your knight can come to {f6} in peace.', 'd6e5'],
  ['d4', 'Abre el centro: es la Siciliana abierta.', 'They open the centre: this is the Open Sicilian.', 'd4c5'],
  ['cxd4', 'Cambias tu peón de lado por uno central.', 'You trade a side pawn for a central one.'],
  ['Nxd4', 'Retoma con el caballo.', 'The knight takes back.', 'd4b5'],
  ['Nf6', 'Atacas {e4}: le obligas a sacar el caballo.', 'You hit {e4}: they have to bring the knight out.', 'f6e4'],
  ['Nc3', 'Defiende {e4} y tapa a su peón c.', 'They defend {e4} and block the c-pawn.', 'c3e4'],
  ['a6', 'La Najdorf. Parece poco, pero ya nadie salta ni da jaque en {b5}, y podrás jugar {e5}.', 'The Najdorf. It looks small, but nothing lands or checks on {b5} now, and you can play {e5}.', 'a6b5'],
  ['Be3', 'El Ataque Inglés: {f3}, {Qd2}, enroque largo y peones contra tu rey.', 'The English Attack: {f3}, {Qd2}, long castling and pawns against your king.', 'e3d4'],
  ['e5', '¡Tu jugada! Echas al caballo y ganas centro. Por eso jugaste {a6}: no puede ir a {b5}.', 'Your move! You kick the knight and gain the centre. That is why you played {a6}: it cannot go to {b5}.', 'e5d4'],
  ['Nb3', 'Se retira.', 'It steps back.', 'b3c5'],
  ['Be6', 'Cuidas {d5}, la casilla que has dejado débil.', 'You guard {d5}, the square you left weak.', 'e6d5'],
  ['f3', 'Sostiene {e4} y prepara {g4}.', 'They hold {e4} and prepare {g4}.', 'f3g4'],
  ['Be7', 'Casi listo para enrocar.', 'Almost ready to castle.'],
  'Qd2',
  ['O-O', 'Rey a salvo antes de la batalla.', 'King safe before the battle.'],
  ['O-O-O', 'Reyes en lados opuestos: empieza la carrera.', 'Kings on opposite sides: the race begins.'],
  ['Nbd7', 'Apoya al otro caballo y a {e5}.', 'It backs up the other knight and {e5}.', 'd7f6'],
  'g4',
  ['b5', 'Tus peones van a por su rey.', 'Your pawns go for their king.', 'b5b4'],
  ['g5', 'Echa tu caballo.', 'They kick your knight.', 'g5f6'],
  ['b4', '¡Contraataca! Él ataca un caballo y tú otro.', 'Hit back! They attack one knight and you attack another.', 'b4c3'],
  'Ne2',
  ['Ne8', 'Retiras el tuyo sin prisa.', 'You calmly retreat yours.'],
  'f4',
  ['a5', 'El siguiente: {a4} echará a su caballo de {b3}.', 'Next in line: {a4} will kick the {b3} knight.', 'a5a4'],
])
S('eb-qd2', 1, 'ingles', '{Be3} y {Qd2} antes de {f3}', '{Be3} and {Qd2} before {f3}', 'EB', [
  ['Qd2', 'Prepara el enroque largo.', 'They prepare to castle long.', 'd2e3'],
  ['Nbd7', 'Tranquilo: la misma colocación.', 'Stay calm: the same set-up.', 'd7f6'],
  'f3',
  ['Be7', 'Y enroque. Has llegado a la línea principal.', 'Then castle. You have reached the main line.'],
])
S('eb-be2', 2, 'ingles', '{Be3} y {Be2}: enroque corto', '{Be3} and {Be2}: short castling', 'EB', [
  ['Be2', 'Más tranquilo.', 'Quieter.'],
  ['Be7', 'Desarrollas.', 'You develop.'],
  'O-O',
  ['O-O', 'Sin carrera: luego {Nbd7} y {Rc8}.', 'No race: {Nbd7} and {Rc8} come next.', 'b8d7'],
])
S('eb-h3', 3, 'ingles', '{Be3} y {h3}', '{Be3} and {h3}', 'EB', [
  ['h3', 'Evita {Ng4}.', 'They stop {Ng4}.', 'h3g4'],
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('eb-bd3', 3, 'ingles', '{Be3}, {Nb3} y {Bd3}', '{Be3}, {Nb3} and {Bd3}', 'EB', [
  ['Bd3', 'Defiende {e4}, que no lo necesita.', 'It defends {e4}, which is fine already.', 'd3e4'],
  ['Be7', 'Tú, a enrocar.', 'You get ready to castle.'],
])
S('eb-bg5', 3, 'ingles', '{Be3} y luego {Bg5}', '{Be3} and then {Bg5}', 'EB', [
  ['Bg5', 'Dos turnos con el mismo alfil.', 'Two moves with the same bishop.', 'g5f6'],
  ['Be7', 'Defiendes {f6}.', 'You defend {f6}.', 'e7f6'],
])
S('ef-bc4', 1, 'ingles', '{Be3} y el caballo a {f3}', '{Be3} and the knight to {f3}', 'E', [
  ['Nf3', 'Vuelve a casa mirando a {e5}.', 'It goes home, eyeing {e5}.', 'f3e5'],
  ['Be7', 'Desarrollas.', 'You develop.'],
  'Bc4',
  ['O-O', 'Enrocas.', 'You castle.'],
  'O-O',
  ['Be6', 'Ofreces cambiar su mejor alfil.', 'You offer to trade their best bishop.', 'e6c4'],
])
S('ef-h3', 2, 'ingles', '{Be3}, {Nf3} y {h3}', '{Be3}, {Nf3} and {h3}', 'EF', [
  ['h3', 'Evita {Bg4} y {Ng4}.', 'They stop {Bg4} and {Ng4}.', 'h3g4'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('ef-be2', 2, 'ingles', '{Be3}, {Nf3} y {Be2}', '{Be3}, {Nf3} and {Be2}', 'EF', [
  ['Be2', 'Prepara el enroque.', 'They prepare to castle.'],
  ['O-O', 'Tú primero.', 'You go first.'],
])
S('ef-bg5', 3, 'ingles', '{Be3}, {Nf3} y {Bg5}', '{Be3}, {Nf3} and {Bg5}', 'EF', [
  ['Bg5', 'Quiere cambiar el caballo que cuida {d5}.', 'They want to trade the knight that guards {d5}.', 'g5f6'],
  ['Be6', 'Otro guardián para {d5}.', 'Another guard for {d5}.', 'e6d5'],
])
S('ef-a4', 3, 'ingles', '{Be3}, {Nf3} y {a4}', '{Be3}, {Nf3} and {a4}', 'EF', [
  ['a4', 'Frena {b5}.', 'They stop {b5}.', 'a4b5'],
  ['O-O', 'Enrocas y sigues con {Be6}.', 'You castle, then {Be6}.', 'c8e6'],
])
S('e-nf5', 1, 'ingles', '{Be3} y el caballo a {f5}: golpe en {d5}', '{Be3} and the knight to {f5}: strike with {d5}', 'E', [
  ['Nf5', 'Parece un buen puesto, pero se queda en el aire.', 'It looks like a good post, but it is left hanging.', 'f5g7'],
  ['d5', '¡Rompes! El caballo ya no tiene quien lo apoye.', 'Break! The knight has lost its support.', 'd5e4'],
  'exd5',
  ['Bxf5', 'Pieza ganada: el peón de {e4} ya no está.', 'A piece won: the {e4} pawn is gone.', 'f5c2'],
])
S('e-nf5-bg5', 2, 'ingles', '{Nf5}, {d5} y {Bg5}', '{Nf5}, {d5} and {Bg5}', 'E Nf5 d5', [
  ['Bg5', 'Intenta complicarlo.', 'They try to complicate.', 'g5f6'],
  ['d4', 'Avanzas atacando el otro caballo.', 'You push and hit the other knight.', 'd4c3'],
])
S('e-nde2', 3, 'ingles', '{Be3} y el caballo a {e2}', '{Be3} and the knight to {e2}', 'E', [
  ['Nde2', 'Se retira hacia dentro.', 'It drops back.', 'e2g3'],
  ['Be6', 'Cuidas {d5}.', 'You guard {d5}.', 'e6d5'],
])
S('f3-principal', 1, 'ingles', '{f3} primero', '{f3} first', 'N', [
  ['f3', 'El mismo plan con otro orden.', 'The same plan by another order.', 'f3e4'],
  ['e5', 'Y tu misma respuesta.', 'And your same answer.', 'e5d4'],
  'Nb3',
  ['Be6', 'Cuidas {d5}.', 'You guard {d5}.', 'e6d5'],
  'Be3',
  ['Be7', 'Es la línea principal: enroque, {Nbd7} y {b5}.', 'It is the main line: castle, {Nbd7} and {b5}.', 'b7b5'],
])
S('f3-bg5', 3, 'ingles', '{f3} y {Bg5}', '{f3} and {Bg5}', 'N f3 e5 Nb3 Be6', [
  ['Bg5', 'Presiona {f6}.', 'They press {f6}.', 'g5f6'],
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('f3-be2', 3, 'ingles', '{f3} y {Be2}', '{f3} and {Be2}', 'N f3 e5 Nb3 Be6', [
  ['Be2', 'Desarrolla con calma.', 'They develop calmly.'],
  ['Be7', 'Y tú también.', 'And so do you.'],
])
S('f3-nde2', 3, 'ingles', '{Nc3}, {f3} y el caballo a {e2}', '{Nc3}, {f3} and the knight to {e2}', 'N f3 e5', [
  ['Nde2', 'Se tapa a sí mismo el alfil.', 'It blocks its own bishop.', 'e2g3'],
  ['Be7', 'Desarrollas.', 'You develop.'],
])
S('f3-nf5', 2, 'ingles', '{f3} y el caballo a {f5}', '{f3} and the knight to {f5}', 'N f3 e5', [
  ['Nf5', 'La misma casilla mala.', 'The same bad square.', 'f5g7'],
  ['d5', 'El mismo golpe.', 'The same strike.', 'd5e4'],
])

// ── 6.Ag5 ──
S('gf-qf3', 1, 'ag5', '{Bg5} y {f4}: la más afilada', '{Bg5} and {f4}: the sharpest', 'N', [
  ['Bg5', 'Presiona tu caballo. Es lo que más verás.', 'They press your knight. This is what you will see most.', 'g5f6'],
  ['e6', 'Aquí no {e5}: el caballo saltaría a {f5} y {d5} caería.', 'Not {e5} here: the knight would jump to {f5} and {d5} would fall.', 'e6d5'],
  ['f4', 'Quiere {e5} o {f5}.', 'They want {e5} or {f5}.', 'f4e5'],
  ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
  ['Qf3', 'Prepara el enroque largo.', 'They prepare to castle long.', 'f3e4'],
  ['Qc7', 'Dama a la columna c, y vigila {e5}.', 'Queen to the c-file, and it watches {e5}.', 'c7c3'],
  'O-O-O',
  ['Nbd7', 'Si toman en {f6}, retomas con caballo.', 'If they take on {f6}, a knight takes back.', 'd7f6'],
  'g4',
  ['b5', 'Tu ataque.', 'Your attack.', 'b5b4'],
  ['Bxf6', 'Cambia para ganar un turno con {g5}.', 'They trade to gain a move with {g5}.', 'f6e7'],
  ['Nxf6', 'Retomas con el caballo.', 'The knight takes back.', 'f6e4'],
  'g5',
  ['Nd7', 'De aquí irá a {c5}.', 'From here it goes to {c5}.', 'd7c5'],
  ['f5', 'Ofrece {g5} para abrirse camino.', 'They offer {g5} to break through.', 'f5e6'],
  ['O-O', 'No lo tomes: enroca. Luego, {Nc5} y {b4}.', 'Do not take it: castle. Then {Nc5} and {b4}.', 'd7c5'],
])
S('gf-bd3-tarde', 2, 'ag5', '{Bg5}, {f4}, enroque largo y {Bd3}', '{Bg5}, {f4}, long castling and {Bd3}', 'GF Qf3 Qc7 O-O-O Nbd7', [
  ['Bd3', 'Todas sus piezas en juego.', 'All their pieces are out.', 'd3e4'],
  ['b5', 'No esperes: tus peones salen ya.', 'Do not wait: your pawns go now.', 'b5b4'],
])
S('gf-e5', 2, 'ag5', '{Bg5}, {f4} y {e5}', '{Bg5}, {f4} and {e5}', 'GF', [
  ['e5', 'Demasiado pronto.', 'Too early.', 'e5f6'],
  ['dxe5', 'Tomas y atacas el caballo.', 'You take and hit the knight.', 'e5d4'],
])
S('gf-bd3', 2, 'ag5', '{Bg5}, {f4} y {Bd3}', '{Bg5}, {f4} and {Bd3}', 'GF', [
  ['Bd3', 'Desarrolla y tapa a su dama.', 'They develop but block the queen.', 'd3e4'],
  ['h6', 'Preguntas al alfil.', 'You question the bishop.', 'h6g5'],
  ['Bh4', 'Se queda en la diagonal.', 'It stays on the diagonal.', 'h4f6'],
  ['Nxe4', '¡Truco! Descubres tu alfil contra el suyo de {h4}.', 'A trick! You uncover your bishop against theirs on {h4}.', 'e7h4'],
])
S('gf-bd3-bxf6', 3, 'ag5', '{Bg5}, {f4}, {Bd3} y cambia', '{Bg5}, {f4}, {Bd3} and trades', 'GF Bd3 h6', [
  ['Bxf6', 'Cambia.', 'They trade.', 'f6e7'],
  ['Bxf6', 'Tu alfil mira a un caballo que nadie defiende.', 'Your bishop eyes a knight that nobody defends.', 'f6d4'],
])
S('gf-qd2', 2, 'ag5', '{Bg5}, {f4} y {Qd2}', '{Bg5}, {f4} and {Qd2}', 'GF', [
  ['Qd2', 'Enroque largo a la vista.', 'Long castling is coming.'],
  ['Nbd7', 'La colocación de siempre.', 'The usual set-up.', 'd7f6'],
])
S('gf-be2', 3, 'ag5', '{Bg5}, {f4} y {Be2}', '{Bg5}, {f4} and {Be2}', 'GF', [
  ['Be2', 'Tranquilo.', 'Quiet.'],
  ['Qc7', 'Dama a su columna.', 'Queen to its file.', 'c7c3'],
])
S('gc-oo', 1, 'ag5', '{Bg5} y {Bc4}', '{Bg5} and {Bc4}', 'G', [
  ['Bc4', 'Mira a {e6} y a {f7}.', 'It eyes {e6} and {f7}.', 'c4e6'],
  ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
  'O-O',
  ['O-O', 'Y ahora {b5} atacará al alfil.', 'And now {b5} will hit the bishop.', 'b7b5'],
])
S('gc-bb3', 3, 'ag5', '{Bg5}, {Bc4} y {Bb3}', '{Bg5}, {Bc4} and {Bb3}', 'GC', [
  ['Bb3', 'Se aparta de {b5}.', 'It steps away from {b5}.', 'b3e6'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('gc-qf3', 2, 'ag5', '{Bg5}, {Bc4} y {Qf3}', '{Bg5}, {Bc4} and {Qf3}', 'GC', [
  ['Qf3', 'Suma la dama contra {f7}.', 'The queen joins in against {f7}.', 'f3f6'],
  ['O-O', 'Bien defendido.', 'Well defended.'],
])
S('gc-qd2', 2, 'ag5', '{Bg5}, {Bc4} y {Qd2}', '{Bg5}, {Bc4} and {Qd2}', 'GC', [
  ['Qd2', 'Prepara el enroque largo.', 'They prepare to castle long.', 'd2g5'],
  ['O-O', 'Enrocas. {b5} viene después.', 'You castle. {b5} comes next.', 'b7b5'],
])
S('gc-f4', 3, 'ag5', '{Bg5}, {Bc4} y {f4}', '{Bg5}, {Bc4} and {f4}', 'GC', [
  ['f4', 'Muchos peones, poco desarrollo.', 'Many pawns, little development.', 'f4e5'],
  ['b5', 'Atacas el alfil y ganas un turno.', 'You hit the bishop and gain a move.', 'b5c4'],
])
S('gc-bxf6', 3, 'ag5', '{Bg5}, {Bc4} y cambia', '{Bg5}, {Bc4} and trades', 'GC', [
  ['Bxf6', 'Te da el par de alfiles.', 'They give you the bishop pair.', 'f6e7'],
  ['Bxf6', 'Con el alfil: mira a {d4}.', 'With the bishop: it eyes {d4}.', 'f6d4'],
])
S('gd-oo', 1, 'ag5', '{Bg5}, {Bd3} y enroca: un truco', '{Bg5}, {Bd3} and castles: a trick', 'G', [
  ['Bd3', 'Tapa a la dama: {d4} se queda sin defensa.', 'It blocks the queen: {d4} loses its guard.', 'd3e4'],
  ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
  ['O-O', 'No ve lo que viene.', 'They miss what is coming.'],
  ['Nxe4', '¡Peón! Si {Bxe7}, tomas antes el caballo de {c3}, que ataca la dama.', 'A pawn! On {Bxe7}, first take the {c3} knight, hitting the queen.', 'e4c3'],
])
S('gd-qf3', 2, 'ag5', '{Bg5}, {Bd3} y {Qf3}', '{Bg5}, {Bd3} and {Qf3}', 'GD', [
  ['Qf3', 'Defiende {e4}.', 'They defend {e4}.', 'f3e4'],
  ['Nbd7', 'Hacia {e5}: horquilla a dama y alfil.', 'Heading for {e5}: a fork on queen and bishop.', 'd7e5'],
])
S('gd-qd2', 2, 'ag5', '{Bg5}, {Bd3} y {Qd2}', '{Bg5}, {Bd3} and {Qd2}', 'GD', [
  ['Qd2', 'Apoya el alfil.', 'They back up the bishop.', 'd2g5'],
  ['O-O', 'Enrocas. Luego, {Nc6}.', 'You castle. {Nc6} comes next.', 'b8c6'],
])
S('gd-f4', 3, 'ag5', '{Bg5}, {Bd3} y {f4}', '{Bg5}, {Bd3} and {f4}', 'GD', [
  ['f4', 'Ya conoces esta posición.', 'You know this position already.', 'f4e5'],
  ['h6', 'Lo mismo: preguntas al alfil.', 'The same: you question the bishop.', 'h6g5'],
])
S('g-be2', 1, 'ag5', '{Bg5} y {Be2}', '{Bg5} and {Be2}', 'G', [
  ['Be2', 'Sin prisa.', 'No hurry.'],
  ['Be7', 'Tú igual.', 'Same for you.', 'e7f6'],
  'O-O',
  ['O-O', 'Luego, {Nc6} y {Qc7}.', '{Nc6} and {Qc7} come next.', 'b8c6'],
])
S('g-be2-qd2', 3, 'ag5', '{Bg5}, {Be2} y {Qd2}', '{Bg5}, {Be2} and {Qd2}', 'G Be2 Be7', [
  ['Qd2', 'Decide su enroque más tarde.', 'They choose their castling side later.', 'd2g5'],
  ['O-O', 'Tú enrocas ya.', 'You castle now.'],
])
S('g-be2-f4', 3, 'ag5', '{Bg5}, {Be2} y {f4}', '{Bg5}, {Be2} and {f4}', 'G Be2 Be7', [
  ['f4', 'Quiere {e5}.', 'They want {e5}.', 'f4e5'],
  ['Qc7', 'La dama vigila {e5}.', 'The queen watches {e5}.', 'c7c3'],
])
S('g-qd2', 1, 'ag5', '{Bg5}, {Qd2} y enroque largo', '{Bg5}, {Qd2} and long castling', 'G', [
  ['Qd2', 'Va a enrocar largo.', 'They will castle long.', 'd2g5'],
  ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
  'O-O-O',
  ['b5', 'Su rey está ahí: adelante.', 'Their king is there: go for it.', 'b5b4'],
])
S('g-qf3', 2, 'ag5', '{Bg5} y {Qf3}', '{Bg5} and {Qf3}', 'G', [
  ['Qf3', 'Amenaza romper tus peones en {f6}.', 'They threaten to wreck your pawns on {f6}.', 'f3f6'],
  ['Nbd7', 'Apoyas {f6}.', 'You back up {f6}.', 'd7f6'],
  'O-O-O',
  ['Qc7', 'Dama contra su rey.', 'Queen against their king.', 'c7c3'],
  'Qg3',
  ['b5', 'La de siempre.', 'The usual one.', 'b5b4'],
])
S('g-qf3-bc4', 3, 'ag5', '{Bg5}, {Qf3} y {Bc4}', '{Bg5}, {Qf3} and {Bc4}', 'G Qf3 Nbd7', [
  ['Bc4', 'Dama y alfil al alcance de un salto.', 'Queen and bishop within one jump.', 'c4e6'],
  ['Ne5', 'Horquilla.', 'A fork.', 'e5f3'],
])
S('g-bxf6', 2, 'ag5', '{Bg5} y cambia en {f6}', '{Bg5} and trades on {f6}', 'G', [
  ['Bxf6', 'Cambia enseguida.', 'They trade at once.', 'f6d8'],
  ['Qxf6', 'Con la dama: no estropeas tus peones y miras a {d4}.', 'With the queen: your pawns stay healthy and you eye {d4}.', 'f6d4'],
])
S('g-e5', 2, 'ag5', '{Bg5} y {e5}', '{Bg5} and {e5}', 'G', [
  ['e5', 'Ataca el caballo clavado.', 'They hit the pinned knight.', 'e5f6'],
  ['dxe5', 'Tomas y atacas el suyo.', 'You take and hit theirs.', 'e5d4'],
])
S('g-a4', 3, 'ag5', '{Bg5} y {a4}', '{Bg5} and {a4}', 'G', [
  ['a4', 'Frena {b5}.', 'They stop {b5}.', 'a4b5'],
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('g-f3', 3, 'ag5', '{Bg5} y {f3}', '{Bg5} and {f3}', 'G', [
  ['f3', 'Muy modesto.', 'Very modest.', 'f3e4'],
  ['Be7', 'Quitas la clavada. Enroca pronto.', 'Break the pin and castle soon.', 'e7f6'],
])
S('g-nf3', 3, 'ag5', '{Bg5} y el caballo vuelve', '{Bg5} and the knight goes back', 'G', [
  ['Nf3', 'Retrocede sin que nadie lo eche.', 'It retreats without being kicked.', 'f3e5'],
  ['Be7', 'Un turno de regalo.', 'A free move.', 'e7f6'],
])

// ── 6.Ac4 ──
S('cb-oo', 1, 'ac4', '{Bc4}: el alfil contra {e6}', '{Bc4}: the bishop against {e6}', 'N', [
  ['Bc4', 'Apunta a {f7}.', 'It aims at {f7}.', 'c4f7'],
  ['e6', 'Le cierras la diagonal. No tomes {e4}: {Qh5} es muy fuerte.', 'You shut the diagonal. Do not take {e4}: {Qh5} is very strong.', 'e6d5'],
  'Bb3',
  ['b5', 'Ganas espacio, y tu otro alfil irá a {b7}.', 'You gain space, and your other bishop goes to {b7}.', 'b5b4'],
  'O-O',
  ['Be7', 'Primero, el rey. {b4} vendrá después.', 'King first. {b4} comes later.'],
  'Qf3',
  ['Qc7', 'Dama a la columna c. Ya puedes enrocar.', 'Queen to the c-file. Now you can castle.', 'c7c3'],
  'Qg3',
  ['O-O', 'No temas: {g7} aguanta.', 'No fear: {g7} holds.'],
  ['Bh6', 'Amenaza mate en {g7}.', 'They threaten mate on {g7}.', 'g3g7'],
  ['Ne8', 'Lo defiendes, y su alfil tendrá que irse.', 'You defend it, and their bishop will have to leave.', 'e8g7'],
])
S('cb-bg5', 2, 'ac4', '{Bc4}, {Bb3} y {Bg5}', '{Bc4}, {Bb3} and {Bg5}', 'CB', [
  ['Bg5', 'Presiona {f6}.', 'They press {f6}.', 'g5f6'],
  ['Be7', 'Quitas la clavada.', 'You break the pin.', 'e7f6'],
])
S('cb-be3', 2, 'ac4', '{Bc4}, {Bb3} y {Be3}', '{Bc4}, {Bb3} and {Be3}', 'CB', [
  ['Be3', 'Apoya {d4}.', 'They back up {d4}.', 'e3d4'],
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('cb-a3', 3, 'ac4', '{Bc4}, {Bb3} y {a3}', '{Bc4}, {Bb3} and {a3}', 'CB', [
  ['a3', 'Frena {b4}.', 'They stop {b4}.', 'a3b4'],
  ['Be7', 'Desarrollas.', 'You develop.'],
])
S('cb-a4', 3, 'ac4', '{Bc4}, {Bb3} y {a4}', '{Bc4}, {Bb3} and {a4}', 'CB', [
  ['a4', 'Ataca tu peón.', 'They hit your pawn.', 'a4b5'],
  ['b4', 'Avanza atacando el caballo.', 'Push on and hit the knight.', 'b4c3'],
])
S('cb-f4', 3, 'ac4', '{Bc4}, {Bb3} y {f4}', '{Bc4}, {Bb3} and {f4}', 'CB', [
  ['f4', 'Quiere {f5} contra {e6}.', 'They want {f5} against {e6}.', 'f4f5'],
  ['Bb7', 'Contra {e4}, que ya no tiene peón que lo cuide.', 'Against {e4}, which no pawn can guard now.', 'b7e4'],
])
S('co-bb3', 1, 'ac4', '{Bc4} y enroca', '{Bc4} and castles', 'C', [
  ['O-O', 'Lo más natural.', 'The most natural move.'],
  ['b5', 'Atacas el alfil y ganas un turno.', 'You hit the bishop and gain a move.', 'b5c4'],
  'Bb3',
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('co-bd3', 2, 'ac4', '{Bc4}, enroque y {Bd3}', '{Bc4}, castling and {Bd3}', 'CO', [
  ['Bd3', 'Defiende {e4}.', 'They defend {e4}.', 'd3e4'],
  ['Bb7', 'Lo atacas otra vez.', 'You hit it again.', 'b7e4'],
])
S('co-be2', 3, 'ac4', '{Bc4}, enroque y {Be2}', '{Bc4}, castling and {Be2}', 'CO', [
  ['Be2', 'Dos turnos para acabar en {e2}.', 'Two moves to end up on {e2}.'],
  ['Bb7', 'Contra {e4}.', 'Against {e4}.', 'b7e4'],
])
S('co-bxe6', 2, 'ac4', '{Bc4}, enroque y sacrificio en {e6}', '{Bc4}, castling and a sacrifice on {e6}', 'CO', [
  ['Bxe6', 'Da un alfil por dos peones.', 'A bishop for two pawns.', 'e6c8'],
  ['fxe6', 'Tómalo y defiéndete con calma: vas pieza arriba.', 'Take it and defend calmly: you are a piece up.'],
])
S('co-bxb5', 2, 'ac4', '{Bc4}, enroque y sacrificio en {b5}', '{Bc4}, castling and a sacrifice on {b5}', 'CO', [
  ['Bxb5+', 'Da un alfil por dos peones.', 'A bishop for two pawns.', 'b5e8'],
  ['axb5', 'Tómalo: tienes tiempo para defenderte.', 'Take it: you have time to defend.'],
])
S('c-be3', 2, 'ac4', '{Bc4} y {Be3}', '{Bc4} and {Be3}', 'C', [
  ['Be3', 'Apoya {d4}.', 'They back up {d4}.', 'e3d4'],
  ['b5', 'Echas al alfil.', 'You kick the bishop.', 'b5c4'],
  'Bb3',
  ['Be7', 'Desarrollas.', 'You develop.'],
])
S('c-be3-bd3', 3, 'ac4', '{Bc4}, {Be3} y {Bd3}', '{Bc4}, {Be3} and {Bd3}', 'C Be3 b5', [
  ['Bd3', 'Defiende {e4}.', 'They defend {e4}.', 'd3e4'],
  ['Bb7', 'Contra {e4}.', 'Against {e4}.', 'b7e4'],
])
S('c-be3-be2', 3, 'ac4', '{Bc4}, {Be3} y {Be2}', '{Bc4}, {Be3} and {Be2}', 'C Be3 b5', [
  ['Be2', 'Suelta {e4}.', 'They let go of {e4}.'],
  ['Bb7', 'Contra {e4}.', 'Against {e4}.', 'b7e4'],
])
S('c-bxe6', 2, 'ac4', '{Bc4} y sacrificio en {e6}: no funciona', '{Bc4} and a sacrifice on {e6}: it fails', 'C', [
  ['Bxe6', 'Un alfil por dos peones.', 'A bishop for two pawns.', 'e6f7'],
  ['fxe6', 'Tómalo sin miedo.', 'Take it without fear.', 'e6d5'],
], bad)
S('c-a3', 2, 'ac4', '{Bc4} y {a3}', '{Bc4} and {a3}', 'C', [
  ['a3', 'Guarda {a2} para el alfil.', 'They keep {a2} for the bishop.', 'c4a2'],
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('c-a4', 2, 'ac4', '{Bc4} y {a4}', '{Bc4} and {a4}', 'C', [
  ['a4', 'Frena {b5}.', 'They stop {b5}.', 'a4b5'],
  ['Be7', 'Tú, a enrocar.', 'You get ready to castle.'],
])
S('c-qf3', 3, 'ac4', '{Bc4} y {Qf3}', '{Bc4} and {Qf3}', 'C', [
  ['Qf3', 'Dama y alfil contra {f7}.', 'Queen and bishop against {f7}.', 'f3f6'],
  ['Be7', 'La diagonal está cerrada: desarrolla.', 'The diagonal is shut: develop.'],
])
S('c-f4', 3, 'ac4', '{Bc4} y {f4}', '{Bc4} and {f4}', 'C', [
  ['f4', 'Quiere {f5}.', 'They want {f5}.', 'f4f5'],
  ['b5', 'Primero, el alfil.', 'The bishop first.', 'b5c4'],
])
S('c-f3', 3, 'ac4', '{Bc4} y {f3}', '{Bc4} and {f3}', 'C', [
  ['f3', 'Sostiene {e4}.', 'They hold {e4}.', 'f3e4'],
  ['b5', 'Ganas un turno.', 'You gain a move.', 'b5c4'],
])
S('c-bd3', 3, 'ac4', '{Bc4} y luego {Bd3}', '{Bc4} and then {Bd3}', 'C', [
  ['Bd3', 'Dos turnos con el alfil.', 'Two moves with the bishop.', 'd3e4'],
  ['Be7', 'Aprovecha: desarrolla.', 'Use it: develop.'],
])
S('c-qe2', 3, 'ac4', '{Bc4} y {Qe2}', '{Bc4} and {Qe2}', 'C', [
  ['Qe2', 'Defiende {e4} y {c4}.', 'They defend {e4} and {c4}.', 'e2e4'],
  ['b5', 'Echas al alfil.', 'You kick the bishop.', 'b5c4'],
])

// ── 6.Ae2 ──
S('k-principal', 1, 'ae2', '{Be2}: la clásica', '{Be2}: the Classical', 'N', [
  ['Be2', 'Tranquila: enroque corto.', 'Quiet: short castling.'],
  ['e5', 'Tu jugada de siempre.', 'Your usual move.', 'e5d4'],
  'Nb3',
  ['Be7', 'Desarrollas.', 'You develop.'],
  'O-O',
  ['O-O', 'Enrocas.', 'You castle.'],
  'Be3',
  ['Be6', 'Cuidas {d5}.', 'You guard {d5}.', 'e6d5'],
  'Qd2',
  ['Nbd7', 'Irá a {b6} o a {c5}.', 'It will go to {b6} or {c5}.', 'd7b6'],
  ['a4', 'Frena {b5}.', 'They stop {b5}.', 'a4b5'],
  ['Rc8', 'Presión por la columna c.', 'Pressure down the c-file.', 'c8c3'],
])
S('k-be3', 2, 'ae2', '{Be2} y {Be3}', '{Be2} and {Be3}', 'K Nb3 Be7', [
  ['Be3', 'Retrasa el enroque.', 'They delay castling.', 'e3b6'],
  ['Be6', 'Cuidas {d5}.', 'You guard {d5}.', 'e6d5'],
])
S('k-bg5', 3, 'ae2', '{Be2}, {Nb3} y {Bg5}', '{Be2}, {Nb3} and {Bg5}', 'K Nb3 Be7', [
  ['Bg5', 'Quiere cambiar el guardián de {d5}.', 'They want to trade the guard of {d5}.', 'g5f6'],
  ['O-O', 'Enrocas y luego {Be6}.', 'You castle, then {Be6}.', 'c8e6'],
])
S('k-f4', 3, 'ae2', '{Be2}, {Nb3} y {f4}', '{Be2}, {Nb3} and {f4}', 'K Nb3 Be7', [
  ['f4', 'Ataca {e5}.', 'They hit {e5}.', 'f4e5'],
  ['O-O', 'Rey a salvo primero.', 'King safe first.'],
])
S('k-f3', 3, 'ae2', '{Be2}, {Nb3} y {f3}', '{Be2}, {Nb3} and {f3}', 'K Nb3 Be7', [
  ['f3', 'Sostiene {e4}.', 'They hold {e4}.', 'f3e4'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('k-nf3', 1, 'ae2', '{Be2} y el caballo a {f3}', '{Be2} and the knight to {f3}', 'K', [
  ['Nf3', 'Vuelve mirando a {e5}.', 'It goes back, eyeing {e5}.', 'f3e5'],
  ['Be7', 'Desarrollas.', 'You develop.'],
  'O-O',
  ['O-O', 'Luego, {Be6} y {Nbd7}.', '{Be6} and {Nbd7} come next.', 'c8e6'],
])
S('k-nf3-bg5', 3, 'ae2', '{Be2}, {Nf3} y {Bg5}', '{Be2}, {Nf3} and {Bg5}', 'K Nf3 Be7', [
  ['Bg5', 'Quiere cambiar tu caballo.', 'They want to trade your knight.', 'g5f6'],
  ['Be6', 'Otro guardián para {d5}.', 'Another guard for {d5}.', 'e6d5'],
])
S('k-nf5', 2, 'ae2', '{Be2} y el caballo a {f5}', '{Be2} and the knight to {f5}', 'K', [
  ['Nf5', 'Otra vez la casilla mala.', 'The bad square again.', 'f5g7'],
  ['d5', '¡Rompe!', 'Break!', 'd5e4'],
  'exd5',
  ['Bxf5', 'Pieza ganada.', 'A piece won.', 'f5c2'],
])
S('k-nf5-bg5', 3, 'ae2', '{Be2}, {Nf5}, {d5} y {Bg5}', '{Be2}, {Nf5}, {d5} and {Bg5}', 'K Nf5 d5', [
  ['Bg5', 'Complica.', 'They complicate.', 'g5f6'],
  ['d4', 'Atacas el otro caballo.', 'You hit the other knight.', 'd4c3'],
])
S('k-nf5-ng3', 3, 'ae2', '{Be2}, {Nf5}, {d5} y {Ng3}', '{Be2}, {Nf5}, {d5} and {Ng3}', 'K Nf5 d5', [
  ['Ng3', 'Se salva.', 'It gets away.', 'g3e4'],
  ['d4', 'Ganas centro echando al otro.', 'You gain the centre and kick the other one.', 'd4c3'],
])

// ── Otras sextas ──
S('bd3-nb3', 1, 'otras', '{Bd3} y el caballo a {b3}', '{Bd3} and the knight to {b3}', 'N', [
  ['Bd3', 'Muy natural entre aficionados.', 'Very natural at club level.', 'd3e4'],
  ['e5', 'Atacas un caballo que ha perdido a su defensora.', 'You hit a knight that has lost its guard.', 'e5d4'],
  'Nb3',
  ['Be7', 'Y enroque. Su alfil choca con su propio peón.', 'Then castle. Their bishop bumps into its own pawn.'],
])
S('bd3-nf5', 2, 'otras', '{Bd3} y el caballo a {f5}', '{Bd3} and the knight to {f5}', 'N Bd3 e5', [
  ['Nf5', 'Aquí lo defiende el peón.', 'Here the pawn defends it.', 'f5g7'],
  ['Bxf5', 'Cámbialo. Después, prepara {d5}.', 'Trade it. Then prepare {d5}.', 'd6d5'],
])
S('bd3-nf3', 2, 'otras', '{Bd3} y el caballo a {f3}', '{Bd3} and the knight to {f3}', 'N Bd3 e5', [
  ['Nf3', 'Vuelve a casa.', 'It goes home.', 'f3e5'],
  ['Be7', 'Desarrollas.', 'You develop.'],
])
S('bd3-nde2', 2, 'otras', '{Bd3} y el caballo a {e2}', '{Bd3} and the knight to {e2}', 'N Bd3 e5', [
  ['Nde2', 'Se retira hacia dentro.', 'It drops back.', 'e2g3'],
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('a4-nf3', 1, 'otras', '{a4}: frena {b5}', '{a4}: stops {b5}', 'N', [
  ['a4', 'Te quita {b5}.', 'They take {b5} away from you.', 'a4b5'],
  ['e5', 'Pero no {e5}.', 'But not {e5}.', 'e5d4'],
  'Nf3',
  ['Be7', 'Desarrollas.', 'You develop.'],
  'Bc4',
  ['O-O', 'Enrocas.', 'You castle.'],
  'O-O',
  ['Be6', 'Ofreces cambiar su mejor alfil.', 'You offer to trade their best bishop.', 'e6c4'],
])
S('a4-nb3', 2, 'otras', '{a4} y el caballo a {b3}', '{a4} and the knight to {b3}', 'N a4 e5', [
  ['Nb3', 'Se aparta.', 'It steps aside.', 'b3c5'],
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('a4-nde2', 3, 'otras', '{a4} y el caballo a {e2}', '{a4} and the knight to {e2}', 'N a4 e5', [
  ['Nde2', 'Se retira hacia dentro.', 'It drops back.', 'e2g3'],
  ['Be7', 'Desarrollas.', 'You develop.'],
])
S('h3-nde2', 2, 'otras', '{h3}: prepara {g4}', '{h3}: prepares {g4}', 'N', [
  ['h3', 'Quiere {g4} y {g5}.', 'They want {g4} and {g5}.', 'h3g4'],
  ['e5', 'Tu jugada de siempre.', 'Your usual move.', 'e5d4'],
  'Nde2',
  ['h5', 'Cortas {g4} de raíz.', 'You cut {g4} off.', 'h5g4'],
  'g3',
  ['Be7', 'Desarrollas.', 'You develop.'],
  'Bg2',
  ['Nbd7', 'Y luego {b5}.', '{b5} comes next.', 'b7b5'],
])
S('h3-nf3', 2, 'otras', '{h3} y el caballo a {f3}', '{h3} and the knight to {f3}', 'N h3 e5', [
  ['Nf3', 'Vuelve a casa.', 'It goes home.', 'f3e5'],
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('h3-nb3', 3, 'otras', '{h3} y el caballo a {b3}', '{h3} and the knight to {b3}', 'N h3 e5', [
  ['Nb3', 'Se aparta.', 'It steps aside.', 'b3c5'],
  ['Be7', 'Desarrollas.', 'You develop.'],
])
S('f4-a4', 2, 'otras', '{f4}: peones al ataque', '{f4}: pawns on the attack', 'N', [
  ['f4', 'Quiere {e5}.', 'They want {e5}.', 'f4e5'],
  ['e5', 'Llegas tú antes.', 'You get there first.', 'e5d4'],
  'Nf3',
  ['Nbd7', 'Sostienes {e5}. No tomes en {f4}: su alfil saldría gratis.', 'You hold {e5}. Do not take on {f4}: their bishop would come out for free.', 'd7e5'],
  'a4',
  ['Be7', 'Desarrollas.', 'You develop.'],
  'Bd3',
  ['O-O', 'Enrocas.', 'You castle.'],
  'O-O',
  ['exf4', 'Ahora sí: {e5} será la casilla de tu caballo.', 'Now it is right: {e5} becomes your knight’s square.', 'd7e5'],
])
S('f4-bc4', 3, 'otras', '{f4} y {Bc4}', '{f4} and {Bc4}', 'N f4 e5 Nf3 Nbd7', [
  ['Bc4', 'Contra {f7}.', 'Against {f7}.', 'c4f7'],
  ['b5', 'Echas al alfil.', 'You kick the bishop.', 'b5c4'],
])
S('f4-fxe5', 2, 'otras', '{f4} y toma en {e5} más tarde', '{f4} and takes on {e5} later', 'N f4 e5 Nf3 Nbd7', [
  ['fxe5', 'Cambia.', 'They trade.', 'e5d6'],
  ['dxe5', 'Tu alfil de {f8} gana la diagonal.', 'Your {f8} bishop gets its diagonal.', 'f8c5'],
])
S('f4-bd3', 3, 'otras', '{f4} y {Bd3}', '{f4} and {Bd3}', 'N f4 e5 Nf3 Nbd7', [
  ['Bd3', 'Defiende {e4}.', 'They defend {e4}.', 'd3e4'],
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('f4-nb3', 3, 'otras', '{f4} y el caballo a {b3}', '{f4} and the knight to {b3}', 'N f4 e5', [
  ['Nb3', 'Se aparta.', 'It steps aside.', 'b3c5'],
  ['Be7', 'Desarrollas.', 'You develop.'],
])
S('f4-fxe5-ya', 2, 'otras', '{f4} y toma en {e5}: pierde el caballo', '{f4} and takes on {e5}: the knight drops', 'N f4 e5', [
  ['fxe5', 'Toma en vez de salvar el caballo.', 'They take instead of saving the knight.', 'e5f6'],
  ['dxe5', 'Retomas y sigue atacado. Si se va, {Qxd1+} y su rey se queda en el centro.', 'You take back and it is still hit. If it leaves, {Qxd1+} keeps their king in the centre.', 'e5d4'],
])
S('g3-nde2', 2, 'otras', '{g3}: alfil a {g2}', '{g3}: bishop to {g2}', 'N', [
  ['g3', 'Quiere mandar en {d5} desde lejos.', 'They want to rule {d5} from afar.', 'f1g2'],
  ['e5', 'Ganas centro.', 'You gain the centre.', 'e5d4'],
  'Nde2',
  ['Be7', 'Desarrollas.', 'You develop.'],
  'Bg2',
  ['O-O', 'Enrocas.', 'You castle.'],
  'O-O',
  ['b5', 'Espacio en el lado de dama. {Bb7} mirará a {e4}.', 'Space on the queenside. {Bb7} will eye {e4}.', 'c8b7'],
])
S('g3-nb3', 3, 'otras', '{g3} y el caballo a {b3}', '{g3} and the knight to {b3}', 'N g3 e5', [
  ['Nb3', 'Se aparta.', 'It steps aside.', 'b3c5'],
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('g3-nf3', 3, 'otras', '{g3} y el caballo a {f3}', '{g3} and the knight to {f3}', 'N g3 e5', [
  ['Nf3', 'Vuelve a casa.', 'It goes home.', 'f3e5'],
  ['Be7', 'Desarrollas.', 'You develop.'],
])
S('a3-nb3', 2, 'otras', '{a3} y el caballo a {b3}', '{a3} and the knight to {b3}', 'N', [
  ['a3', 'Casi un turno perdido.', 'Almost a wasted move.', 'a3b4'],
  ['e5', 'Aprovecha.', 'Use it.', 'e5d4'],
  'Nb3',
  ['Be7', 'Y enroque.', 'Then castle.'],
])
S('a3-nf3', 3, 'otras', '{a3} y el caballo a {f3}', '{a3} and the knight to {f3}', 'N a3 e5', [
  ['Nf3', 'Vuelve a casa.', 'It goes home.', 'f3e5'],
  ['Be7', 'Desarrollas.', 'You develop.'],
])
S('bf4', 2, 'otras', '{Bf4}: una horquilla', '{Bf4}: a fork', 'N', [
  ['Bf4', 'Alfil y caballo en la misma fila.', 'Bishop and knight on the same rank.', 'f4d6'],
  ['e5', 'Los atacas a los dos con un peón.', 'You hit both with a pawn.', 'e5f4'],
])

// ── No entra en la línea principal ──
notOpenD6(api, ['a6', 'Y ya estás en la Najdorf.', 'And you are in the Najdorf.', 'a6b5'])

// ── ¿Y ahora qué? ──
P('plan-carrera', 1, 'La carrera: peones contra su rey', 'The race: pawns against their king', 'EB f3 Be7 Qd2 O-O O-O-O Nbd7 g4 b5 g5 b4 Ne2 Ne8 f4 a5', [
  ['a4', 'Echas al caballo de {b3}.', 'You kick the {b3} knight.'],
  ['Qa5', 'La dama entra por el hueco que dejó el peón.', 'The queen uses the square the pawn left.'],
  ['Rc8', 'Y la torre, contra {c2}.', 'And the rook aims at {c2}.'],
], 'En estas posiciones un peón vale menos que un turno. Abre líneas y no te pares.', 'In these positions a pawn is worth less than a move. Open lines and keep going.')
P('plan-tranquilo', 1, 'Si enroca corto: presión por la columna c', 'If they castle short: pressure on the c-file', 'K Nb3 Be7 O-O O-O Be3 Be6 Qd2 Nbd7', [
  ['Rc8', 'Torre a la columna abierta.', 'Rook to the open file.'],
  ['Nb6', 'Camino de {c4}, y cuidas {d5}.', 'On the way to {c4}, and you guard {d5}.'],
  ['Nc4', 'Un caballo fuerte en su campo.', 'A strong knight in their camp.'],
], 'Con {d5} bien vigilada, tu peón de {d6} no es débil. Y el día que puedas jugar {d5}, estarás mejor.', 'With {d5} well guarded, your {d6} pawn is not weak. And the day you can play {d5}, you will be better.')
P('plan-golpe', 2, 'El sacrificio en {c3}', 'The sacrifice on {c3}', 'GF Qf3 Qc7 O-O-O Nbd7 Bd3 b5', [
  ['Bb7', 'El alfil mira a {e4}.', 'The bishop eyes {e4}.'],
  ['Rc8', 'Torre detrás de la dama.', 'Rook behind the queen.'],
  ['b4', 'Echas al caballo que lo sostiene todo.', 'You kick the knight that holds it all together.'],
], 'Con dama, torre y alfil así, busca siempre {Rxc3}: una torre por el caballo suele valer {e4} y el ataque.', 'With queen, rook and bishop like this, always look for {Rxc3}: a rook for that knight is often worth {e4} and the attack.')

// ── Lo que no debes hacer ──
V('e5-bg5', 1, 'Contestar {e5} a {Bg5}', 'Answering {Bg5} with {e5}', 'N Bg5', 'e5', 'Nf5', 'Con el caballo de {f6} clavado, nadie echa al suyo ni cuida {d5}.', 'With the {f6} knight pinned, nobody kicks theirs or guards {d5}.', 'e6', 'Contra {Bg5} y {Bc4}, {e6}. Contra casi todo lo demás, {e5}.', 'Against {Bg5} and {Bc4}, {e6}. Against almost anything else, {e5}.')
V('nxe4-bg5', 1, 'Tomar {e4} con el caballo clavado', 'Taking on {e4} with the pinned knight', 'N Bg5', 'Nxe4', 'Nxe4', 'Un caballo por un peón: el de {c3} lo defendía.', 'A knight for a pawn: the {c3} knight was guarding it.', 'e6', 'Sigue con tu plan.', 'Stick to your plan.')
V('nxe4-bc4', 2, 'Tomar {e4} contra {Bc4}', 'Taking on {e4} against {Bc4}', 'N Bc4', 'Nxe4', 'Qh5', 'Amenaza mate en {f7} antes de recuperar nada.', 'They threaten mate on {f7} before taking anything back.', 'e6', 'Cierra la diagonal y no hay ataque.', 'Shut the diagonal and there is no attack.')
V('d5-pronto', 3, 'Jugar {d5} antes de tiempo', 'Playing {d5} too soon', 'E Nb3', 'd5', 'Nxd5', 'Aún no está bien apoyado: pierdes un peón.', 'It is not backed up yet: you lose a pawn.', 'Be6', 'Prepáralo con {Be6}. Solo sale de golpe si su caballo está en {f5}.', 'Prepare it with {Be6}. It works at once only if their knight is on {f5}.')
V('exf4', 3, 'Cambiar pronto en {f4}', 'Trading on {f4} too early', 'N f4 e5 Nf3', 'exf4', 'Bxf4', 'Le sacas el alfil gratis, y {d6} se queda solo.', 'You develop their bishop for free, and {d6} is left alone.', 'Nbd7', 'Sostén {e5} y espera a haber enrocado.', 'Hold {e5} and wait until you have castled.')

// ── Partidas comentadas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('9YxlFQPS', source('9YxlFQPS'),
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be7 f3 Be6 Qd2 O-O O-O-O Nbd7 g4 b5 g5 b4 gxf6 bxc3 Qxc3 Nxf6 Na5 Qe8 Nc6 Rc8 Nxe7+ Qxe7 Qa5 Rc6 h4 Rfc8 Rh2 h6 b3 d5 Kb1 dxe4 Qxe5 exf3 Bd4 Qd6 Rhd2 Qxe5 Bxe5 Bf5 Bc4 Ne4 Rd8+ Rxd8 Rxd8+ Kh7 Bf1 f6 Bb8 g5 Kb2 gxh4 Bd3 f2 Re8 Nd6 Re7+ Kg6',
  'Ivan Šarić', 'Ian Nepomniachtchi', ['Zagreb, partida rápida', 'Zagreb, rapid game'], 2023, '0-1',
  ['La línea principal de la guía, con el golpe {d5} en el momento justo.', 'The main line of this guide, with the {d5} break at just the right time.'], [
    [12, 'La jugada de la guía.', 'The move from this guide.', 'e5d4'],
    [22, 'Empieza la carrera.', 'The race begins.', 'b5b4'],
    [24, 'Caballo por caballo: nadie retrocede.', 'Knight for knight: nobody backs off.', 'b4c3'],
    [28, 'Cuentas iguales, y la columna c abierta contra el rey blanco.', 'Material is level, and the c-file is open against the white king.', 'f6e4'],
    [38, 'Torres dobladas en la columna c.', 'Rooks doubled on the c-file.', 'c6c2'],
    [41, 'Las blancas tapan con {b3}. ¿Cuál es el golpe?', 'White blocks with {b3}. What is the break?', { ask: true }],
    [42, '¡El sueño de la Najdorf! El centro se abre con todas las piezas negras listas.', 'The Najdorf dream! The centre opens with every black piece ready.', 'd5e4'],
    [46, 'El peón pasa de {d5} a {f3} comiendo todo.', 'The pawn runs from {d5} to {f3}, eating everything.', 'f3f2'],
    [54, 'Un caballo así vale por dos.', 'A knight like this is worth two.', 'e4d2'],
    [66, 'A una casilla de coronar.', 'One square from queening.', 'f2f1'],
    [70, 'Las blancas se rinden: el peón corona.', 'White resigns: the pawn will queen.', 'f2f1'],
  ])
J('MDcWerhZ', source('MDcWerhZ'),
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 h6 Bh4 Qc7 O-O-O Nbd7 Be2 Rb8 Qg3 Rg8 Rhf1 g5 fxg5 Ne5 Ndb5 axb5 gxf6 Rxg3 Bxg3 Bd7 fxe7 Kxe7 Bxb5 Bc6 Rf2 f6 Kb1 Qa5 Bxe5 dxe5 Bxc6 bxc6 Rfd2 Qb4 Rd7+ Ke8 b3 Qxc3 Rh7 Qb4 Rdd7 f5 Rc7 Qf8 exf5 e4 Rxc6 Qxf5 Rcc7 Qf1+ Kb2 Qf6+',
  'Tal Baron', 'Ian Nepomniachtchi', ['Skopie, Copa de Europa de clubes', 'Skopje, European Club Cup'], 2015, '0-1',
  ['Contra {Bg5} y {f4}. Las negras cambian un par de detalles, pero las ideas son las de la guía.', 'Against {Bg5} and {f4}. Black changes a couple of details, but the ideas are the ones in this guide.'], [
    [12, 'Contra {Bg5}, {e6}.', 'Against {Bg5}, {e6}.', 'e6d5'],
    [14, 'Fuera la clavada.', 'The pin is gone.', 'e7f6'],
    [20, 'Dama en {c7} y caballo en {d7}: la colocación de siempre.', 'Queen on {c7} and knight on {d7}: the usual set-up.', 'd7f6'],
    [26, 'En vez de esconderse, ataca por donde tiene la torre.', 'Instead of hiding, he attacks where his rook stands.', 'g5f4'],
    [28, 'La casilla soñada: {e5}.', 'The dream square: {e5}.', 'e5g4'],
    [29, 'Las blancas sacrifican un caballo contra la dama. ¿Te atreves?', 'White sacrifices a knight against the queen. Do you dare?', { ask: true }],
    [30, 'Lo toma. Una pieza es una pieza.', 'He takes. A piece is a piece.', 'b5b4'],
    [32, 'Y ahora cae la dama blanca.', 'And now the white queen falls.', 'g3g2'],
    [42, 'Dama contra torre y piezas: la dama ya mira a {a2}.', 'Queen against rook and pieces: the queen already eyes {a2}.', 'a5a2'],
    [52, 'Un caballo suelto, y la dama lo encuentra.', 'A loose knight, and the queen finds it.'],
    [61, 'Las dos torres blancas atacan. ¿Cuál es la mejor respuesta?', 'Both white rooks are attacking. What is the best answer?', { ask: true }],
    [62, 'Come y vigila todo a la vez.', 'It takes and guards everything at once.', 'f5h7'],
    [66, 'Las blancas se rinden.', 'White resigns.', 'f6b2'],
  ])
J('ucM39eXp', source('ucM39eXp'),
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 f3 e5 Nb3 Be6 Be3 Be7 Qd2 O-O O-O-O Nbd7 g4 b5 h4 Nb6 Qf2 Rb8 g5 Nfd7 f4 exf4 Bxf4 Rc8 Nd5 Nxd5 exd5 Bg4 Be2 Bxe2 Qxe2 Re8 Qf3 Qc7 Nd4 Nb6 Rhe1 Bf8 Rxe8 Rxe8 Nf5 Qc4 b3 Qb4 c3 Rc8 Rd3 Nxd5 Bd2 Nb6 Kb1 Qc5 Be3 Qc7 Qf4 Re8 h5 Re6 Kc2 Qc6 Bxb6 Qxb6 Rf3 Qb7 Ne3 Re4 Qg3 Re5 Qf4 Rxg5 h6 gxh6 Rf2 Qd7 Nf5 Qe6',
  'Fabiano Caruana', 'Maxime Vachier-Lagrave', ['Dortmund (Alemania)', 'Dortmund (Germany)'], 2016, '0-1',
  ['Uno de los mayores expertos en la Najdorf, contra el plan más de moda.', 'One of the greatest Najdorf experts against the most popular plan.'], [
    [12, 'También contra {f3}, {e5}.', 'Against {f3} too, {e5}.', 'e5d4'],
    [22, 'Reyes en lados opuestos: peones adelante.', 'Opposite sides: pawns forward.', 'b5b4'],
    [24, 'El caballo mira a {c4} y a {d5}.', 'The knight eyes {c4} and {d5}.', 'b6c4'],
    [30, 'Cambia para tener {e5}.', 'He trades to get {e5}.', 'd7e5'],
    [35, 'El alfil de {e6} está atacado. ¿Adónde va?', 'The {e6} bishop is under attack. Where to?', { ask: true }],
    [36, 'Se salva atacando una torre.', 'It escapes by hitting a rook.', 'g4d1'],
    [42, 'Dama a la columna del rey blanco.', 'Queen to the white king’s file.', 'c7c2'],
    [55, 'Las blancas dejan un peón. ¿Lo ves?', 'White leaves a pawn. Do you see it?', { ask: true }],
    [56, 'Se lo lleva, y el caballo ataca {c3} y {f4}.', 'He grabs it, and the knight hits {c3} and {f4}.', 'd5c3'],
    [62, 'Todo defendido y un peón de más.', 'Everything defended and a pawn up.', 'c7c3'],
    [77, 'Otro peón al alcance. ¿Cuál?', 'Another pawn within reach. Which one?', { ask: true }],
    [78, 'Dos peones de más: el resto es paciencia.', 'Two pawns up: the rest is patience.', 'g5f5'],
    [84, 'Las blancas no tienen con qué atacar y pierden el final.', 'White has nothing left to attack with and goes on to lose.', 'e6f5'],
  ])

save({
  id: 'najdorf', name: ['Siciliana Najdorf', 'Sicilian Najdorf'], eco: 'B90', color: 'black', start: 'N',
  lead: ['Con {a6} le quitas {b5} a sus piezas y preparas {e5}. Ganas centro, y luego atacas por el lado de dama.', 'With {a6} you take {b5} away from their pieces and prepare {e5}. You gain the centre, then attack on the queenside.'],
  honest: ['La favorita de muchos campeones y de las que más estudio piden: el rival tiene muchos planes. Si quieres algo más sencillo, empieza por la Kan.', 'A favourite of many champions, and one of the most demanding: the opponent has many plans. If you want something simpler, start with the Kan.'],
}, [
  ['ingles', 'El plan de moda: {Be3} o {f3}', 'The popular plan: {Be3} or {f3}'],
  ['ag5', '{Bg5}: la más agresiva', '{Bg5}: the most aggressive'],
  ['ac4', '{Bc4}: el alfil contra {f7}', '{Bc4}: the bishop against {f7}'],
  ['ae2', '{Be2}: la tranquila', '{Be2}: the quiet one'],
  ['otras', 'Otras sextas jugadas', 'Other sixth moves'],
  ['quinta', 'Abre, pero sin {Nc3}', 'They open, but without {Nc3}'],
  ['noabre', 'No entra en la abierta', 'They avoid the Open Sicilian'],
  ['cerrada', 'Con {Nc3} y sin abrir', 'With {Nc3}, without opening'],
])
