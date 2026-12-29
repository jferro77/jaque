// Siciliana Dragón (1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 g6), con negras. node scripts/guides/dragon.mjs
import { maker } from './maker.mjs'
import { notOpenD6 } from './sin-abierta-d6.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['YC', 'YB O-O-O Rc8 Bb3 Ne5'],
  ['YB', 'Y Bc4 Bd7'],
  ['YO', 'Y O-O-O d5'],
  ['Y', 'E f3 O-O Qd2 Nc6'],
  ['E', 'D Be3 Bg7'],
  ['BO', 'B O-O O-O'],
  ['B', 'D Be2 Bg7'],
  ['CO', 'C O-O O-O'],
  ['C', 'D Bc4 Bg7'],
  ['G', 'D Bg5 Bg7'],
  ['D', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── El ataque yugoslavo: 6.Ae3 y 7.f3 ──
S('principal', 1, 'yugo', 'El Dragón, de principio a fin', 'The Dragon, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['c5', 'La Siciliana: peleas por {d4} con un peón de lado.', 'The Sicilian: you fight for {d4} with a side pawn.', 'c5d4'],
  ['Nf3', 'Prepara {d4}.', 'They prepare {d4}.', 'f3d4'],
  ['d6', 'Frenas {e5}: tu caballo podrá salir tranquilo a {f6}.', 'You stop {e5}: your knight can come to {f6} in peace.', 'd6e5'],
  ['d4', 'Abre el centro: es la Siciliana abierta.', 'They open the centre: this is the Open Sicilian.', 'd4c5'],
  ['cxd4', 'Cambias tu peón de lado por uno central.', 'You trade a side pawn for a central one.'],
  ['Nxd4', 'Retoma con el caballo.', 'The knight takes back.', 'd4b5'],
  ['Nf6', 'Atacas {e4}: le obligas a sacar el caballo.', 'You hit {e4}: they have to bring the knight out.', 'f6e4'],
  ['Nc3', 'Defiende {e4} y tapa a su peón c.', 'They defend {e4} and block the c-pawn.', 'c3e4'],
  ['g6', 'El Dragón: tu alfil irá a {g7}, la mejor casilla del tablero.', 'The Dragon: your bishop goes to {g7}, the best square on the board.', 'f8g7'],
  ['Be3', 'El ataque yugoslavo: quiere {Qd2}, enroque largo y peones contra tu rey.', 'The Yugoslav Attack: they want {Qd2}, long castling and pawns against your king.', 'e3h6'],
  ['Bg7', 'El alfil del Dragón. En cuanto tu caballo salte, mirará a {d4} y a {b2}.', 'The Dragon bishop. As soon as your knight jumps, it will eye {d4} and {b2}.'],
  ['f3', 'Te quita {g4} y sostiene {e4}.', 'They take {g4} away and hold {e4}.', 'f3g4'],
  ['O-O', 'Rey a salvo. El alfil de {g7} es su mejor guardián.', 'King safe. The {g7} bishop is its best guard.'],
  ['Qd2', 'Dama y alfil miran a {h6}: quieren cambiar tu alfil bueno.', 'Queen and bishop aim at {h6}: they want to trade your good bishop.', 'd2e3'],
  ['Nc6', 'El caballo se suma al centro. Aprietas {d4}.', 'The knight joins the centre. You press {d4}.', 'c6d4'],
  ['O-O-O', 'Es lo que más verás: 7 de cada 10.', 'What you will see most: 7 in 10.'],
  ['d5', '¡El golpe del Dragón! Abres el centro antes de que empiece su ataque.', 'The Dragon break! You open the centre before their attack begins.', 'd5e4'],
  ['exd5', 'Toma.', 'They take.', 'd5c6'],
  ['Nxd5', 'Retomas. Tu alfil respira por toda la diagonal.', 'You take back. Your bishop breathes along the whole diagonal.', 'd5e3'],
  ['Nxc6', 'Cambia caballos.', 'They trade knights.', 'c6d8'],
  ['bxc6', 'Con el peón b: defiendes {d5} y abres la columna b contra su rey.', 'With the b-pawn: you defend {d5} and open the b-file against their king.', 'c6d5'],
  ['Bd4', 'Ofrece cambiar tu alfil.', 'They offer to trade your bishop.', 'd4g7'],
  ['Bxd4', 'Cambias: su dama tendrá que venir al centro.', 'You trade: their queen has to come to the centre.', 'd4c3'],
  'Qxd4',
  ['Qb6', 'Ofreces damas. Si cambia, retomas con el peón a y tu torre despierta. Si no, tu dama mira a {b2}.', 'You offer queens. If they trade, your a-pawn takes back and your rook wakes up. If not, your queen eyes {b2}.', 'b6b2'],
])
S('yo-nxd5-qxd5', 1, 'yugo', 'Enroque largo y cambia en {d5}', 'Long castling and a trade on {d5}', 'YO exd5 Nxd5', [
  ['Nxd5', 'Cambia caballos en {d5}.', 'They trade knights on {d5}.', 'd5e7'],
  ['Qxd5', 'Retomas y atacas {a2}. Si cambia damas, tus torres y tu alfil ya están despiertos.', 'You take back and hit {a2}. If queens come off, your rooks and bishop are already awake.', 'd5a2'],
])
S('yo-pawn', 2, 'yugo', 'Enroque largo y se come el peón', 'Long castling and grabs the pawn', 'YO exd5 Nxd5 Nxc6 bxc6', [
  ['Nxd5', 'Va a por un peón.', 'They go for a pawn.', 'd5e7'],
  ['cxd5', 'Retomas.', 'You take back.'],
  ['Qxd5', 'Lo come, pero abre dos columnas hacia su rey.', 'They grab it, but open two files towards their king.', 'd5a8'],
  ['Qc7', 'No defiendas la torre: si {Qxa8}, {Bf5} amenaza mate en {c2}.', 'Do not defend the rook: on {Qxa8}, {Bf5} threatens mate on {c2}.', 'c7c2'],
])
S('yo-nxc6', 2, 'yugo', 'Enroque largo y cambia en {c6}', 'Long castling and trades on {c6}', 'YO', [
  ['Nxc6', 'Cambia antes de tomar.', 'They trade before taking.', 'c6d8'],
  ['bxc6', 'Con el peón b: refuerzas {d5}.', 'With the b-pawn: you support {d5}.', 'c6d5'],
])
S('yo-nxd5', 2, 'yugo', 'Enroque largo y toma con el caballo', 'Long castling and takes with the knight', 'YO', [
  ['Nxd5', 'Toma con el caballo.', 'The knight takes.', 'd5f6'],
  ['Nxd5', 'Cambias.', 'You trade.', 'd5e3'],
])
S('yo-e5', 2, 'yugo', 'Enroque largo y {e5}: pierde un peón', 'Long castling and {e5}: drops a pawn', 'YO', [
  ['e5', 'Quiere echar tu caballo.', 'They want to kick your knight.', 'e5f6'],
  ['Nxe5', 'Peón gratis.', 'A free pawn.', 'e5c4'],
], bad)
S('yo-kb1', 3, 'yugo', 'Enroque largo y {Kb1}', 'Long castling and {Kb1}', 'YO', [
  ['Kb1', 'Aparta el rey antes de nada.', 'The king steps aside first.'],
  ['Nxd4', 'Cambias para aclarar el centro.', 'You trade to clear the centre.', 'd4f3'],
])
S('yb-oo', 2, 'yugo', '{Bc4}, enroque largo y {Kb1}', '{Bc4}, long castling and {Kb1}', 'Y', [
  ['Bc4', 'Frena {d5} y apunta a tu rey.', 'It stops {d5} and aims at your king.', 'c4f7'],
  ['Bd7', 'Dejas {c8} para la torre.', 'You clear {c8} for the rook.', 'a8c8'],
  'O-O-O',
  ['Rc8', 'Torre frente a su rey: tu ataque va por la columna c.', 'Rook facing their king: your attack runs down the c-file.', 'c8c6'],
  'Bb3',
  ['Ne5', 'El caballo va a {c4}, junto a su dama y su alfil.', 'The knight heads for {c4}, next to their queen and bishop.', 'e5c4'],
  ['Kb1', 'Se esconde.', 'The king hides.'],
  ['Nc4', 'Atacas dama y alfil.', 'You hit queen and bishop.', 'c4d2'],
  'Bxc4',
  ['Rxc4', 'Retomas con la torre: la columna c es tuya.', 'The rook takes back: the c-file is yours.', 'c4c3'],
  ['g4', 'Llega con sus peones.', 'The pawns are coming.', 'g4g5'],
  ['b5', 'Y tú con los tuyos. Es una carrera: no te pares a defender.', 'And so are yours. It is a race: do not stop to defend.', 'b5b4'],
])
S('yb-h4', 2, 'yugo', '{Bc4}, enroque largo y {h4}', '{Bc4}, long castling and {h4}', 'YC', [
  ['h4', 'Quiere {h5} para abrir la columna h.', 'They want {h5} to open the h-file.', 'h4h5'],
  ['h5', 'Lo paras en seco. Recuérdalo: a {h4} se contesta {h5}.', 'You stop it cold. Remember: {h4} is met by {h5}.', 'h5g4'],
])
S('yb-h4-pronto', 3, 'yugo', '{Bc4}, {h4} y {Bg5}', '{Bc4}, {h4} and {Bg5}', 'YB', [
  ['h4', 'Ataca antes de enrocar.', 'They attack before castling.', 'h4h5'],
  ['h5', 'La misma respuesta.', 'The same answer.', 'h5g4'],
  'O-O-O',
  ['Rc8', 'Torre a su columna.', 'The rook takes its file.', 'c8c6'],
  'Bb3',
  ['Ne5', 'Hacia {c4}.', 'Heading for {c4}.', 'e5c4'],
  ['Bg5', 'Presiona tu caballo de {f6}.', 'They press your {f6} knight.', 'g5f6'],
  ['Rc5', 'La torre defiende por la quinta fila y sigue en la columna c.', 'The rook guards along the fifth rank and stays on the c-file.', 'c5c3'],
])
S('yb-g4', 3, 'yugo', '{Bc4}, enroque largo y {g4}', '{Bc4}, long castling and {g4}', 'YC', [
  ['g4', 'Peones contra tu rey.', 'Pawns against your king.', 'g4g5'],
  ['b5', 'Los tuyos contra el suyo.', 'Yours against theirs.', 'b5b4'],
])
S('yb-bh6', 3, 'yugo', '{Bc4}, enroque largo y {Bh6}', '{Bc4}, long castling and {Bh6}', 'YC', [
  ['Bh6', 'Quiere cambiar tu mejor alfil.', 'They want to trade your best bishop.', 'h6g7'],
  ['Bxh6', 'Tomas: su dama se va lejos del centro.', 'You take: their queen goes far from the centre.', 'h6d2'],
])
S('yb-bb3', 2, 'yugo', '{Be3}, {f3}, {Bc4} y {Bb3}', '{Be3}, {f3}, {Bc4} and {Bb3}', 'YB', [
  ['Bb3', 'Aparta el alfil.', 'The bishop steps back.', 'b3f7'],
  ['Nxd4', 'Cambias, y tu alfil irá a {c6}.', 'You trade, and your bishop goes to {c6}.', 'd4b3'],
])
S('yb-oo-corto', 2, 'yugo', '{Be3}, {f3}, {Bc4} y enroque corto', '{Be3}, {f3}, {Bc4} and short castling', 'YB', [
  ['O-O', 'Enroca corto: no habrá carrera.', 'They castle short: no race.'],
  ['Ne5', 'Atacas el alfil y miras a {c4}.', 'You hit the bishop and eye {c4}.', 'e5c4'],
])
S('y-g4', 2, 'yugo', '{Qd2} y luego {g4}', '{Qd2} and then {g4}', 'Y', [
  ['g4', 'Peones primero, y frena {d5}.', 'Pawns first, and it slows {d5} down.', 'g4g5'],
  ['Be6', 'Vuelves a preparar {d5}.', 'You prepare {d5} again.', 'e6d5'],
  'O-O-O',
  ['Nxd4', 'Cambias.', 'You trade.', 'd4f3'],
  'Bxd4',
  ['Qa5', 'La dama apunta a {a2}: si se despista, cae.', 'The queen aims at {a2}: one slip and it falls.', 'a5a2'],
  'a3',
  ['Rfc8', 'Torre contra su rey.', 'Rook against their king.', 'c8c3'],
  'h4',
  ['Rab8', 'Y la otra, detrás de {b5}.', 'And the other one, behind {b5}.', 'b7b5'],
])
S('y-g4-nxe6', 3, 'yugo', '{Qd2}, {g4} y toma tu alfil', '{Qd2}, {g4} and takes your bishop', 'Y g4 Be6', [
  ['Nxe6', 'Te cambia el alfil.', 'They take the bishop.', 'e6d8'],
  ['fxe6', 'Retomas: tu torre de {f8} mira a {f3}.', 'You take back: your {f8} rook looks at {f3}.', 'f6g4'],
])
S('y-nxc6', 2, 'yugo', '{Qd2} y cambia en {c6}', '{Qd2} and trades on {c6}', 'Y', [
  ['Nxc6', 'Cambia pronto.', 'An early trade.', 'c6d8'],
  ['bxc6', 'Con el peón b: columna abierta y {d5} preparado.', 'With the b-pawn: an open file, and {d5} is ready.', 'c6d5'],
])
S('y-h4', 2, 'yugo', '{Qd2} y {h4} sin enrocar', '{Qd2} and {h4} without castling', 'Y', [
  ['h4', 'A por tu rey sin esperar.', 'Straight for your king.', 'h4h5'],
  ['h5', 'La respuesta de siempre.', 'The usual answer.', 'h5g4'],
])
S('y-bh6', 3, 'yugo', '{Qd2} y {Bh6}', '{Qd2} and {Bh6}', 'Y', [
  ['Bh6', 'Suelta {d4} para cambiar alfiles.', 'They let go of {d4} to trade bishops.', 'h6g7'],
  ['Bxh6', 'Tomas. Con la dama en {h6}, {d4} queda débil.', 'You take. With the queen on {h6}, {d4} is weak.', 'h6d2'],
])
S('y-qd2-be2', 3, 'yugo', '{Qd2} y {Be2}', '{Qd2} and {Be2}', 'Y', [
  ['Be2', 'No frena {d5}.', 'It does not stop {d5}.'],
  ['d5', '¡Pues adelante!', 'Then go ahead!', 'd5e4'],
])
S('y-bb5', 3, 'yugo', '{Qd2} y {Bb5}', '{Qd2} and {Bb5}', 'Y', [
  ['Bb5', 'Presiona tu caballo.', 'They press your knight.', 'b5c6'],
  ['Nxd4', 'Cambias y el alfil se queda mirando al vacío.', 'You trade, and the bishop is left staring at nothing.', 'd4f3'],
])
S('y-nb3', 3, 'yugo', '{Qd2} y el caballo a {b3}', '{Qd2} and the knight to {b3}', 'Y', [
  ['Nb3', 'Evita cambios y pierde un turno.', 'They avoid trades and lose a move.', 'b3c5'],
  ['Be6', 'Desarrollas mirando a {c4} y {d5}.', 'You develop, eyeing {c4} and {d5}.', 'e6c4'],
])
S('e-f3-bc4', 1, 'yugo', '{f3} y {Bc4} antes de {Qd2}', '{f3} and {Bc4} before {Qd2}', 'E f3 O-O', [
  ['Bc4', 'Apunta a {f7} y frena {d5}.', 'It aims at {f7} and stops {d5}.', 'c4f7'],
  ['Nc6', 'Lo mismo de siempre.', 'The same as always.', 'c6d4'],
  'Qd2',
  ['Bd7', 'Y la torre, a {c8}.', 'And the rook goes to {c8}.', 'a8c8'],
])
S('e-f3-bc4-bb3', 3, 'yugo', '{f3}, {Bc4} y {Bb3}', '{f3}, {Bc4} and {Bb3}', 'E f3 O-O Bc4 Nc6', [
  ['Bb3', 'Se adelanta a {Ne5}.', 'They step away before {Ne5}.', 'b3f7'],
  ['Nxd4', 'Cambias.', 'You trade.', 'd4b3'],
])
S('e-f3-bc4-nxc6', 3, 'yugo', '{f3}, {Bc4} y cambia en {c6}', '{f3}, {Bc4} and trades on {c6}', 'E f3 O-O Bc4 Nc6', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6d8'],
  ['bxc6', 'Con el peón b: {d5} atacará al alfil.', 'With the b-pawn: {d5} will hit the bishop.', 'c6d5'],
])
S('e-f3-bc4-oo', 2, 'yugo', '{Be3}, {f3}, {Bc4} y enroca sin {Qd2}', '{Be3}, {f3}, {Bc4} and castles without {Qd2}', 'E f3 O-O Bc4 Nc6', [
  ['O-O', 'Con {f3} jugado, su rey queda en una diagonal abierta.', 'With {f3} played, their king sits on an open diagonal.'],
  ['Qb6', 'Atacas {b2} y aprietas {d4}: el caballo tapa a su rey.', 'You hit {b2} and press {d4}: the knight shields their king.', 'b6b2'],
])
S('e-f3-g4', 3, 'yugo', '{f3} y {g4} enseguida', '{f3} and {g4} at once', 'E f3 O-O', [
  ['g4', 'Tiene prisa.', 'They are in a hurry.', 'g4g5'],
  ['Nc6', 'Tú, piezas al centro.', 'You bring pieces to the centre.', 'c6d4'],
])
S('e-f3-be2', 2, 'yugo', '{Be3}, {f3} y {Be2}', '{Be3}, {f3} and {Be2}', 'E f3 O-O', [
  ['Be2', 'Mezcla dos planes.', 'They mix two plans.'],
  ['Nc6', 'Desarrollas. {d5} viene enseguida.', 'You develop. {d5} comes right after.', 'd6d5'],
])
S('e-f3-bd3', 3, 'yugo', '{f3} y {Bd3}', '{f3} and {Bd3}', 'E f3 O-O', [
  ['Bd3', 'Tapa a la dama.', 'It blocks the queen.', 'd3e4'],
  ['Nc6', 'Contra {d4}, que ahora solo cuida el alfil.', 'Against {d4}, now guarded only by the bishop.', 'c6d4'],
])
S('e-f3-bb5', 3, 'yugo', '{f3} y {Bb5}', '{f3} and {Bb5}', 'E f3 O-O', [
  ['Bb5', 'Un alfil sin objetivo.', 'A bishop with no target.', 'b5d7'],
  ['Nc6', 'Ni caso: desarrollas.', 'Ignore it and develop.', 'c6d4'],
])

// ── 6.Ae3 sin f3 ──
S('e-qd2', 1, 'sinf3', '{Be3} y {Qd2}: olvida {f3}', '{Be3} and {Qd2}: forgets {f3}', 'E', [
  ['Qd2', 'Se salta {f3}.', 'They skip {f3}.', 'd2e3'],
  ['Ng4', '¡Aprovéchalo! Atacas el alfil que quería ir a {h6}.', 'Use it! You hit the bishop that wanted to go to {h6}.', 'g4e3'],
  ['Bg5', 'Lo salva.', 'It gets away.', 'g5e7'],
  ['h6', 'Lo echas otra vez.', 'You kick it again.', 'h6g5'],
  'Bh4',
  ['Nc6', 'Desarrollas contra {d4}. Has ganado varios turnos.', 'You develop against {d4}. You have gained time.', 'c6d4'],
])
S('e-qd2-bf4', 2, 'sinf3', '{Qd2}, {Bg5} y {Bf4}: error', '{Qd2}, {Bg5} and {Bf4}: a mistake', 'E Qd2 Ng4 Bg5 h6', [
  ['Bf4', 'Alfil y caballo en la misma fila.', 'Bishop and knight on the same rank.', 'f4h6'],
  ['e5', 'Horquilla: un peón ataca a los dos.', 'A fork: one pawn hits both.', 'e5d4'],
], bad)
S('e-qd2-bb5', 3, 'sinf3', '{Qd2} y jaque en {b5}', '{Qd2} and a check on {b5}', 'E Qd2 Ng4', [
  ['Bb5+', 'Jaque antes de decidir.', 'A check before deciding.', 'b5e8'],
  ['Bd7', 'Tapas. El alfil de {e3} sigue atacado.', 'You block. The {e3} bishop is still hit.', 'd7b5'],
])
S('e-qd2-ooo', 2, 'sinf3', '{Qd2} y enroca largo', '{Qd2} and castles long', 'E Qd2 Ng4', [
  ['O-O-O', 'Deja que cambies.', 'They let you trade.'],
  ['Nxe3', 'Te llevas su alfil bueno. El tuyo de {g7} ya no tiene rival.', 'You take their good bishop. Yours on {g7} has no rival now.', 'e3d1'],
])
S('e-be2-oo', 1, 'sinf3', '{Be3}, {Be2} y enroque corto', '{Be3}, {Be2} and short castling', 'E', [
  ['Be2', 'Vigila {g4}: aquí no saltes.', 'It guards {g4}: no jump here.', 'e2g4'],
  ['Nc6', 'Desarrollas.', 'You develop.', 'c6d4'],
  'O-O',
  ['O-O', 'Reyes en el mismo lado: partida tranquila.', 'Kings on the same side: a quiet game.'],
  'h3',
  ['Bd7', 'Dejas {c8} para la torre.', 'You clear {c8} for the rook.', 'a8c8'],
])
S('e-be2-oo-f4', 2, 'sinf3', '{Be3}, {Be2}, enroque y {f4}', '{Be3}, {Be2}, castling and {f4}', 'E Be2 Nc6 O-O O-O', [
  ['f4', 'Quiere atacar, pero deja débil la diagonal de su rey.', 'They want to attack, but the diagonal to their king is weak.', 'f4f5'],
  ['Qb6', 'Atacas {b2} y aprietas {d4} con dama y caballo.', 'You hit {b2} and press {d4} with queen and knight.', 'b6b2'],
])
S('e-be2-oo-qd2', 2, 'sinf3', '{Be3}, {Be2}, enroque y {Qd2}', '{Be3}, {Be2}, castling and {Qd2}', 'E Be2 Nc6 O-O O-O', [
  ['Qd2', 'Prepara {Bh6}.', 'They prepare {Bh6}.', 'd2e3'],
  ['Ng4', 'Sin {f3}, vuelves a saltar.', 'With no {f3}, you jump again.', 'g4e3'],
])
S('e-be2-oo-f3', 2, 'sinf3', '{Be3}, {Be2}, enroque y {f3}', '{Be3}, {Be2}, castling and {f3}', 'E Be2 Nc6 O-O O-O', [
  ['f3', 'Se protege de {Ng4}, pero no frena el centro.', 'They stop {Ng4} but not the centre.', 'f3g4'],
  ['d5', '¡El golpe del Dragón! Aquí también funciona.', 'The Dragon break! It works here too.', 'd5e4'],
])
S('e-be2-oo-nxc6', 2, 'sinf3', '{Be3}, {Be2}, enroque y cambio', '{Be3}, {Be2}, castling and a trade', 'E Be2 Nc6 O-O O-O', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6d8'],
  ['bxc6', 'Con el peón b, como siempre.', 'With the b-pawn, as always.', 'c6d5'],
])
S('e-be2-oo-a3', 3, 'sinf3', '{Be3}, {Be2}, enroque y {a3}', '{Be3}, {Be2}, castling and {a3}', 'E Be2 Nc6 O-O O-O', [
  ['a3', 'Frena {b4} antes de tiempo.', 'They stop {b4} ahead of time.', 'a3b4'],
  ['Bd7', 'Dejas {c8} para la torre.', 'You clear {c8} for the rook.', 'a8c8'],
])
S('e-be2-qd2', 2, 'sinf3', '{Be3}, {Be2} y {Qd2}', '{Be3}, {Be2} and {Qd2}', 'E Be2 Nc6', [
  ['Qd2', 'Prepara el enroque largo.', 'They prepare to castle long.', 'd2e3'],
  ['Ng4', 'Saltas: si {Bxg4}, retomas con el alfil.', 'You jump: on {Bxg4}, your bishop takes back.', 'g4e3'],
  'Bxg4',
  ['Bxg4', 'Tienes los dos alfiles.', 'You have both bishops.', 'g4d1'],
])
S('e-be2-f3', 3, 'sinf3', '{Be3}, {Be2} y {f3}', '{Be3}, {Be2} and {f3}', 'E Be2 Nc6', [
  ['f3', 'Se protege de {Ng4}.', 'They stop {Ng4}.', 'f3g4'],
  ['O-O', 'Enrocas, y {d5} viene después.', 'You castle, and {d5} comes next.', 'd6d5'],
])
S('e-be2-nxc6', 3, 'sinf3', '{Be3}, {Be2} y cambia', '{Be3}, {Be2} and trades', 'E Be2 Nc6', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6d8'],
  ['bxc6', 'Con el peón b, como siempre.', 'With the b-pawn, as always.', 'c6d5'],
])
S('e-be2-h3', 3, 'sinf3', '{Be3}, {Be2} y {h3}', '{Be3}, {Be2} and {h3}', 'E Be2 Nc6', [
  ['h3', 'Evita {Ng4}.', 'They stop {Ng4}.', 'h3g4'],
  ['O-O', 'Rey a salvo y todo listo.', 'King safe and everything ready.'],
])
S('e-be2-nb3', 3, 'sinf3', '{Be3}, {Be2} y {Nb3}', '{Be3}, {Be2} and {Nb3}', 'E Be2 Nc6', [
  ['Nb3', 'Se aparta de tu alfil.', 'It steps out of your bishop’s way.', 'b3c5'],
  ['O-O', 'Enrocas. Luego, {Be6}.', 'You castle. {Be6} comes next.', 'c8e6'],
])
S('e-bc4', 1, 'sinf3', '{Be3} y {Bc4} sin {f3}', '{Be3} and {Bc4} without {f3}', 'E', [
  ['Bc4', 'Mira a {f7}, pero deja {g4} libre.', 'It eyes {f7} but leaves {g4} free.', 'c4f7'],
  ['Ng4', 'Atacas el alfil de {e3}.', 'You hit the {e3} bishop.', 'g4e3'],
  ['O-O', 'Deja que cambies.', 'They let you trade.'],
  ['Nxe3', 'Su mejor defensor de {d4} desaparece.', 'Their best guard of {d4} is gone.', 'e3d1'],
])
S('e-bc4-bb5', 2, 'sinf3', '{Bc4}, {Ng4} y jaque', '{Bc4}, {Ng4} and a check', 'E Bc4 Ng4', [
  ['Bb5+', 'Un jaque con trampa: si tapas en {d7}, pierdes el caballo de {g4}.', 'A check with a trap: if you block on {d7}, the {g4} knight falls.', 'b5e8'],
  ['Kf8', 'El rey se aparta y siguen atacados {e3} y {d4}. No necesitas enrocar.', 'The king steps aside, and {e3} and {d4} are still hit. You do not need to castle.', 'g4e3'],
])
S('e-bc4-qd2', 3, 'sinf3', '{Bc4}, {Ng4} y {Qd2}', '{Bc4}, {Ng4} and {Qd2}', 'E Bc4 Ng4', [
  ['Qd2', 'Defiende el alfil.', 'They defend the bishop.', 'd2e3'],
  ['Nxe3', 'Lo cambias de todas formas.', 'You trade it anyway.', 'e3c4'],
])
S('e-bd3', 2, 'sinf3', '{Be3} y {Bd3}', '{Be3} and {Bd3}', 'E', [
  ['Bd3', 'Defiende {e4} y deja {g4}.', 'It defends {e4} and leaves {g4}.', 'd3e4'],
  ['Ng4', 'La misma idea.', 'The same idea.', 'g4e3'],
  ['Bb5+', 'El jaque de siempre.', 'The usual check.', 'b5e8'],
  ['Kf8', 'Igual: el rey se aparta.', 'Same again: the king steps aside.', 'g4e3'],
])
S('e-bd3-oo', 3, 'sinf3', '{Be3}, {Bd3} y enroca', '{Be3}, {Bd3} and castles', 'E Bd3 Ng4', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['Nxe3', 'Cambias tu caballo por su mejor alfil.', 'You trade your knight for their best bishop.', 'e3d1'],
])
S('e-bb5', 2, 'sinf3', '{Be3} y jaque en {b5}', '{Be3} and a check on {b5}', 'E', [
  ['Bb5+', 'Jaque.', 'Check.', 'b5e8'],
  ['Bd7', 'Tapas y ofreces el cambio.', 'You block and offer a trade.', 'd7b5'],
])
S('e-h3', 3, 'sinf3', '{Be3} y {h3}', '{Be3} and {h3}', 'E', [
  ['h3', 'Evita {Ng4} de otra manera.', 'Another way to stop {Ng4}.', 'h3g4'],
  ['O-O', 'Enrocas. Luego, {Nc6}.', 'You castle. {Nc6} comes next.', 'b8c6'],
])
S('e-f4', 3, 'sinf3', '{Be3} y {f4}', '{Be3} and {f4}', 'E', [
  ['f4', 'Quiere {e5}.', 'They want {e5}.', 'f4e5'],
  ['O-O', 'Rey a salvo antes de que abra.', 'King safe before they open up.'],
])

// ── Otras sextas ──
S('b-clasica', 1, 'otras', '{Be2}: la clásica', '{Be2}: the Classical', 'D', [
  ['Be2', 'La forma tranquila: enroque corto.', 'The quiet way: short castling.'],
  ['Bg7', 'Alfil a su casilla.', 'Bishop to its square.'],
  'O-O',
  ['O-O', 'Enrocas.', 'You castle.'],
  'Be3',
  ['Nc6', 'Contra {d4}.', 'Against {d4}.', 'c6d4'],
  'Nb3',
  ['Be6', 'Miras a {c4}, la casilla de tus piezas.', 'You eye {c4}, the square for your pieces.', 'e6c4'],
  'f4',
  ['Qc8', 'Vigila {f5} y {g4}. Luego, {Rd8} y {d5}.', 'It watches {f5} and {g4}. {Rd8} and {d5} come next.', 'c8e6'],
])
S('b-f4', 2, 'otras', '{Be2}, enroque y {f4}', '{Be2}, castling and {f4}', 'BO', [
  ['f4', 'Avanza sin reforzar {d4}.', 'They push without backing up {d4}.', 'f4f5'],
  ['Nc6', 'Atacas {d4}: solo lo cuida su dama.', 'You hit {d4}: only the queen guards it.', 'c6d4'],
])
S('b-bg5', 2, 'otras', '{Be2}, enroque y {Bg5}', '{Be2}, castling and {Bg5}', 'BO', [
  ['Bg5', 'Presiona {f6}.', 'They press {f6}.', 'g5f6'],
  ['Nc6', 'Desarrollas contra {d4}.', 'You develop against {d4}.', 'c6d4'],
])
S('b-h3', 3, 'otras', '{Be2}, enroque y {h3}', '{Be2}, castling and {h3}', 'BO', [
  ['h3', 'Evita {Bg4} y {Ng4}.', 'They stop {Bg4} and {Ng4}.', 'h3g4'],
  ['Nc6', 'La jugada de siempre.', 'The usual move.', 'c6d4'],
])
S('b-f3', 3, 'otras', '{Be2}, enroque y {f3}', '{Be2}, castling and {f3}', 'BO', [
  ['f3', 'Abre la diagonal hacia su rey.', 'It opens the diagonal to their king.', 'f3e4'],
  ['Qb6', 'Atacas {d4} y {b2}. El caballo, además, tapa un jaque a su rey.', 'You hit {d4} and {b2}. The knight is also shielding the king.', 'b6b2'],
])
S('b-bg5-ya', 3, 'otras', '{Be2} y {Bg5}', '{Be2} and {Bg5}', 'B', [
  ['Bg5', 'Presiona tu caballo.', 'They press your knight.', 'g5f6'],
  ['O-O', 'Enroca y no te preocupes.', 'Castle and do not worry.'],
])
S('b-f3-ya', 3, 'otras', '{Be2} y {f3}', '{Be2} and {f3}', 'B', [
  ['f3', 'Refuerza {e4}, que nadie iba a tomar.', 'They back up {e4}, which was not in danger.', 'f3e4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('c-oo-be3', 1, 'otras', '{Bc4} y enroque', '{Bc4} and castling', 'D', [
  ['Bc4', 'El alfil mira a {f7}. Muy natural.', 'The bishop eyes {f7}. Very natural.', 'c4f7'],
  ['Bg7', 'Sigues con lo tuyo.', 'You carry on.'],
  'O-O',
  ['O-O', 'Enrocas.', 'You castle.'],
  'Be3',
  ['Nc6', 'Contra {d4}. {Na5} podrá molestar al alfil.', 'Against {d4}. {Na5} may bother the bishop.', 'c6d4'],
])
S('c-oo-f4', 1, 'otras', '{Bc4}, enroque y {f4}: error', '{Bc4}, castling and {f4}: a mistake', 'CO', [
  ['f4', 'Deja {d4} colgando de un hilo.', 'It leaves {d4} hanging by a thread.', 'f4f5'],
  ['Qb6', 'Clavas el caballo a su rey: {Nxe4} o {Nc6} lo rematan.', 'You pin the knight to the king: {Nxe4} or {Nc6} comes next.', 'b6d4'],
], bad)
S('c-oo-bg5', 2, 'otras', '{Bc4}, enroque y {Bg5}', '{Bc4}, castling and {Bg5}', 'CO', [
  ['Bg5', 'Presiona tu caballo.', 'They press your knight.', 'g5f6'],
  ['Nc6', 'Y tú, {d4}.', 'And you press {d4}.', 'c6d4'],
])
S('c-oo-h3', 2, 'otras', '{Bc4}, enroque y {h3}', '{Bc4}, castling and {h3}', 'CO', [
  ['h3', 'Evita {Bg4} y {Ng4}.', 'They stop {Bg4} and {Ng4}.', 'h3g4'],
  ['Nc6', 'Desarrollas.', 'You develop.', 'c6d4'],
])
S('c-oo-re1', 3, 'otras', '{Bc4}, enroque y {Re1}', '{Bc4}, castling and {Re1}', 'CO', [
  ['Re1', 'Sostiene {e4}.', 'They hold {e4}.', 'e1e4'],
  ['Nc6', 'Contra {d4}.', 'Against {d4}.', 'c6d4'],
])
S('c-oo-bb3', 3, 'otras', '{Bc4}, enroque y {Bb3}', '{Bc4}, castling and {Bb3}', 'CO', [
  ['Bb3', 'Aparta el alfil.', 'The bishop steps back.', 'b3f7'],
  ['Nc6', 'Desarrollas. {Na5} cambiará ese alfil.', 'You develop. {Na5} will trade that bishop.', 'c6a5'],
])
S('c-oo-f3', 3, 'otras', '{Bc4}, enroque y {f3}', '{Bc4}, castling and {f3}', 'CO', [
  ['f3', 'Refuerza {e4}.', 'They back up {e4}.', 'f3e4'],
  ['Nc6', 'La jugada de siempre.', 'The usual move.', 'c6d4'],
])
S('c-h3', 2, 'otras', '{Bc4} y {h3}', '{Bc4} and {h3}', 'C', [
  ['h3', 'Muy prudente.', 'Very careful.', 'h3g4'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Bb3',
  ['Nc6', 'Contra {d4}.', 'Against {d4}.', 'c6d4'],
  'O-O',
  ['Na5', 'Cambias ese alfil: es su mejor atacante.', 'You trade that bishop: it is their best attacker.', 'a5b3'],
])
S('c-bg5', 2, 'otras', '{Bc4} y {Bg5}', '{Bc4} and {Bg5}', 'C', [
  ['Bg5', 'Dos alfiles apuntando a tu rey.', 'Two bishops aimed at your king.', 'g5f6'],
  ['O-O', 'Bien protegido no pasa nada.', 'Well guarded, nothing happens.'],
])
S('c-bb3', 3, 'otras', '{Bc4} y {Bb3}', '{Bc4} and {Bb3}', 'C', [
  ['Bb3', 'Se aparta antes de tiempo.', 'It steps back early.', 'b3f7'],
  ['O-O', 'Enrocas. Luego, {Nc6} y {Na5}.', 'You castle. {Nc6} and {Na5} come next.', 'b8c6'],
])
S('c-e5', 3, 'otras', '{Bc4} y {e5}', '{Bc4} and {e5}', 'C', [
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['dxe5', 'Peón de más, y atacas el caballo.', 'A pawn up, and you hit the knight.', 'e5d4'],
], bad)
S('g-qd2', 1, 'otras', '{Bg5} y {Qd2}', '{Bg5} and {Qd2}', 'D', [
  ['Bg5', 'Quiere molestar a tu caballo.', 'They want to bother your knight.', 'g5f6'],
  ['Bg7', 'Lo defiendes sacando pieza.', 'You defend it with a new piece.', 'g7f6'],
  'Qd2',
  ['Nc6', 'Contra {d4}.', 'Against {d4}.', 'c6d4'],
  'Nb3',
  ['O-O', 'Enrocas. Luego, {Be6} y {a5}.', 'You castle. {Be6} and {a5} come next.', 'c8e6'],
])
S('g-qd2-nxc6', 2, 'otras', '{Bg5}, {Qd2} y cambia', '{Bg5}, {Qd2} and trades', 'G Qd2 Nc6', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6d8'],
  ['bxc6', 'Con el peón b, como siempre.', 'With the b-pawn, as always.', 'c6d5'],
])
S('g-qd2-ooo', 2, 'otras', '{Bg5}, {Qd2} y enroque largo', '{Bg5}, {Qd2} and long castling', 'G Qd2 Nc6', [
  ['O-O-O', 'Enroca largo.', 'They castle long.'],
  ['Nxd4', 'Cambias y la dama queda en el centro.', 'You trade and the queen ends up in the centre.', 'd4e2'],
])
S('g-bc4', 1, 'otras', '{Bg5} y {Bc4}', '{Bg5} and {Bc4}', 'G', [
  ['Bc4', 'Desarrolla mirando a {f7}.', 'They develop, eyeing {f7}.', 'c4f7'],
  ['O-O', 'Enrocas: {f7} tiene dos guardianes.', 'You castle: {f7} has two guards.', 'f8f7'],
])
S('g-bd3', 2, 'otras', '{Bg5} y {Bd3}', '{Bg5} and {Bd3}', 'G', [
  ['Bd3', 'Tapa a la dama.', 'It blocks the queen.', 'd3e4'],
  ['O-O', 'Enrocas. {Nc6} atacará {d4}.', 'You castle. {Nc6} will hit {d4}.', 'b8c6'],
])
S('g-be2', 2, 'otras', '{Bg5} y {Be2}', '{Bg5} and {Be2}', 'G', [
  ['Be2', 'Tranquilo.', 'Quiet.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('g-bxf6', 2, 'otras', '{Bg5} y cambia en {f6}', '{Bg5} and trades on {f6}', 'G', [
  ['Bxf6', 'Te regala el par de alfiles.', 'They hand you the bishop pair.', 'f6g7'],
  ['Bxf6', 'Tu alfil del Dragón ya no tiene rival.', 'Your Dragon bishop has no rival now.', 'f6d4'],
])
S('g-bb5', 3, 'otras', '{Bg5} y jaque en {b5}', '{Bg5} and a check on {b5}', 'G', [
  ['Bb5+', 'Jaque.', 'Check.', 'b5e8'],
  ['Bd7', 'Tapas y ofreces el cambio.', 'You block and offer a trade.', 'd7b5'],
])
S('g-f3', 3, 'otras', '{Bg5} y {f3}', '{Bg5} and {f3}', 'G', [
  ['f3', 'Refuerza {e4}.', 'They back up {e4}.', 'f3e4'],
  ['Nc6', 'Contra {d4}.', 'Against {d4}.', 'c6d4'],
])
S('g-f4', 3, 'otras', '{Bg5} y {f4}', '{Bg5} and {f4}', 'G', [
  ['f4', 'Quiere {e5}.', 'They want {e5}.', 'f4e5'],
  ['O-O', 'Enrocas antes de que se abra.', 'You castle before it opens.'],
])
S('f3-be3', 1, 'otras', '{f3} primero', '{f3} first', 'D', [
  ['f3', 'El yugoslavo con otro orden.', 'The Yugoslav by another order.', 'f3e4'],
  ['Bg7', 'Tu jugada no cambia.', 'Your move does not change.'],
  'Be3',
  ['O-O', 'Enrocas.', 'You castle.'],
  'Qd2',
  ['Nc6', 'Y ya estás en la línea principal: prepara {d5}.', 'And you are in the main line: get {d5} ready.', 'd6d5'],
])
S('f3-bc4', 3, 'otras', '{f3} y {Bc4}', '{f3} and {Bc4}', 'D f3 Bg7', [
  ['Bc4', 'Apunta a {f7}.', 'It aims at {f7}.', 'c4f7'],
  ['O-O', 'Enrocas y luego {Nc6}.', 'You castle, then {Nc6}.', 'b8c6'],
])
S('f3-be2', 3, 'otras', '{f3} y {Be2}', '{f3} and {Be2}', 'D f3 Bg7', [
  ['Be2', 'Desarrolla con calma.', 'They develop calmly.'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('f3-bg5', 3, 'otras', '{f3} y {Bg5}', '{f3} and {Bg5}', 'D f3 Bg7', [
  ['Bg5', 'Va a {g5} y no a {e3}: {d4} queda menos cubierto.', 'It goes to {g5}, not {e3}: {d4} is less covered.', 'g5f6'],
  ['Nc6', 'Pues lo atacas.', 'So you hit it.', 'c6d4'],
])
S('bd3-oo', 1, 'otras', '{Nc3}, {Bd3} y enroca: pierde el caballo', '{Nc3}, {Bd3} and castles: the knight drops', 'D', [
  ['Bd3', 'Natural, pero tapa a la dama.', 'Natural, but it blocks the queen.', 'd3e4'],
  ['Nc6', 'Atacas un caballo que se ha quedado solo.', 'You hit a knight that is now alone.', 'c6d4'],
  ['O-O', 'No lo ve.', 'They miss it.'],
  ['Nxd4', 'Caballo gratis.', 'A free knight.', 'd4f3'],
], { mistake: 2 })
S('bd3-nxc6', 2, 'otras', '{Nc3}, {Bd3} y cambia en {c6}', '{Nc3}, {Bd3} and trades on {c6}', 'D Bd3 Nc6', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6d8'],
  ['bxc6', 'Con el peón b: tu centro crece.', 'With the b-pawn: your centre grows.', 'c6d5'],
])
S('bd3-be3', 2, 'otras', '{Nc3}, {Bd3} y {Be3}', '{Nc3}, {Bd3} and {Be3}', 'D Bd3 Nc6', [
  ['Be3', 'Defiende el caballo.', 'They defend the knight.', 'e3d4'],
  ['Bg7', 'Otra pieza contra {d4}.', 'Another piece against {d4}.'],
])
S('bd3-nf3', 3, 'otras', '{Nc3}, {Bd3} y el caballo vuelve', '{Nc3}, {Bd3} and the knight goes back', 'D Bd3 Nc6', [
  ['Nf3', 'Retrocede.', 'It retreats.', 'f3e5'],
  ['Bg7', 'Tu alfil se queda con la diagonal.', 'Your bishop owns the diagonal.'],
])
S('bd3-nb3', 3, 'otras', '{Bd3} y el caballo a {b3}', '{Bd3} and the knight to {b3}', 'D Bd3 Nc6', [
  ['Nb3', 'Evita el cambio.', 'They avoid the trade.', 'b3c5'],
  ['Bg7', 'Y enroque.', 'Then castle.'],
])
S('bb5-cambio', 1, 'otras', 'Jaque en {b5} y cambio', 'A check on {b5} and a trade', 'D', [
  ['Bb5+', 'Jaque.', 'Check.', 'b5e8'],
  ['Bd7', 'Tapas y ofreces el cambio.', 'You block and offer a trade.', 'd7b5'],
  'Bxd7+',
  ['Nbxd7', 'Con el caballo: irá a {c5} o a {b6}.', 'With the knight: it heads for {c5} or {b6}.', 'd7c5'],
  'O-O',
  ['Bg7', 'Y enroque. Sin su alfil, su ataque pesa menos.', 'Then castle. Without that bishop, their attack is lighter.'],
])
S('bb5-oo', 2, 'otras', 'Jaque en {b5} y enroca', 'A check on {b5} and castles', 'D Bb5+ Bd7', [
  ['O-O', 'No cambia.', 'They do not trade.'],
  ['Bg7', 'Desarrollas.', 'You develop.'],
])
S('bb5-bg5', 3, 'otras', 'Jaque en {b5} y {Bg5}', 'A check on {b5} and {Bg5}', 'D Bb5+ Bd7', [
  ['Bg5', 'Dos alfiles fuera.', 'Two bishops out.', 'g5f6'],
  ['Bg7', 'Defiendes {f6}.', 'You defend {f6}.', 'g7f6'],
])
S('bb5-bc4', 3, 'otras', '{Nc3}, jaque en {b5} y se va a {c4}', '{Nc3}, a check on {b5}, then off to {c4}', 'D Bb5+ Bd7', [
  ['Bc4', 'Dos turnos con la misma pieza.', 'Two moves with the same piece.', 'c4f7'],
  ['Bg7', 'Aprovecha: desarrolla.', 'Use it: develop.'],
])
S('f4-nxc6', 2, 'otras', '{f4}, cambio y {e5}', '{f4}, a trade and {e5}', 'D', [
  ['f4', 'Quiere {e5} enseguida.', 'They want {e5} at once.', 'f4e5'],
  ['Nc6', 'La casilla de siempre: vigilas {e5} y {d4}.', 'The usual square: you watch {e5} and {d4}.', 'c6e5'],
  'Nxc6',
  ['bxc6', 'Con el peón b: cuidas {d5}.', 'With the b-pawn: you guard {d5}.', 'c6d5'],
  'e5',
  ['Nd7', 'Te apartas atacando {e5}. No tomes en {e5}: cambiaría damas.', 'You step back and hit {e5}. Do not take on {e5}: queens would come off.', 'd7e5'],
  'exd6',
  ['exd6', 'Retomas. Tu alfil de {g7} tendrá la diagonal limpia.', 'You take back. Your bishop on {g7} will have a clear diagonal.', 'f8g7'],
], { also: { 'D f4': ['Nbd7'] } })
S('f4-nf3', 2, 'otras', '{f4} y el caballo vuelve', '{f4} and the knight goes back', 'D f4 Nc6', [
  ['Nf3', 'Apoya {e5}.', 'It supports {e5}.', 'f3e5'],
  ['Bg7', 'Alfil a la gran diagonal, listo para cuando avance {e5}.', 'Bishop to the long diagonal, ready for {e5}.'],
])
S('f4-be3', 3, 'otras', '{f4} y {Be3}', '{f4} and {Be3}', 'D f4 Nc6', [
  ['Be3', 'Defiende el caballo.', 'They defend the knight.', 'e3d4'],
  ['Bg7', 'Aprietas la diagonal.', 'You add pressure on the diagonal.'],
])
S('f4-bb5', 3, 'otras', '{f4} y {Bb5}', '{f4} and {Bb5}', 'D f4 Nc6', [
  ['Bb5', 'Clava tu caballo.', 'They pin your knight.', 'b5c6'],
  ['Bd7', 'Quitas la clavada.', 'You break the pin.', 'd7c6'],
])
S('f4-be2', 3, 'otras', '{f4} y {Be2}', '{f4} and {Be2}', 'D f4 Nc6', [
  ['Be2', 'Desarrolla y deja que cambies en {d4}.', 'They develop and let you trade on {d4}.'],
  ['Nxd4', 'Cambias, y la dama blanca tendrá que venir al centro.', 'You trade, and the white queen has to come to the centre.', 'd4e2'],
])
S('f4-nb3', 3, 'otras', '{f4} y el caballo a {b3}', '{f4} and the knight to {b3}', 'D f4 Nc6', [
  ['Nb3', 'Se aparta.', 'It steps aside.', 'b3c5'],
  ['Bg7', 'Y enroque.', 'Then castle.'],
])
S('g3', 2, 'otras', '{g3}: su alfil también a la diagonal', '{g3}: their bishop takes a diagonal too', 'D', [
  ['g3', 'Alfil a {g2}, para frenar {d5}.', 'Bishop to {g2}, to hold {d5} back.', 'f1g2'],
  ['Nc6', 'Atacas {d4} enseguida.', 'You hit {d4} at once.', 'c6d4'],
  'Nde2',
  ['Bg7', 'Tu alfil se queda sin nadie delante.', 'Your bishop has a clear view.'],
  'Bg2',
  ['O-O', 'Enrocas.', 'You castle.'],
  'O-O',
  ['Rb8', 'Preparas {b5} y {b4}: tu ataque va por la izquierda.', 'You prepare {b5} and {b4}: your attack is on the queenside.', 'b7b5'],
])
S('g3-bg2', 2, 'otras', '{g3} y {Bg2} sin mirar {d4}', '{g3} and {Bg2} without checking {d4}', 'D g3 Nc6', [
  ['Bg2', 'Deja que cambies.', 'They let you trade.', 'g2e4'],
  ['Nxd4', 'Sacas su dama al centro: {Bg7} la mirará.', 'You drag the queen out: {Bg7} will stare at it.', 'd4e2'],
])
S('g3-bb5', 3, 'otras', '{g3} y {Bb5}', '{g3} and {Bb5}', 'D g3 Nc6', [
  ['Bb5', 'Cambia de idea.', 'They change their mind.', 'b5c6'],
  ['Bd7', 'Quitas la clavada.', 'You break the pin.', 'd7c6'],
])
S('g3-nxc6', 3, 'otras', '{g3} y cambia en {c6}', '{g3} and trades on {c6}', 'D g3 Nc6', [
  ['Nxc6', 'Cambia.', 'They trade.', 'c6d8'],
  ['bxc6', 'Con el peón b, como siempre.', 'With the b-pawn, as always.', 'c6d5'],
])
S('h3-be3', 2, 'otras', '{h3} y {Be3}', '{h3} and {Be3}', 'D', [
  ['h3', 'Evita {Bg4} y {Ng4}.', 'They stop {Bg4} and {Ng4}.', 'h3g4'],
  ['Bg7', 'Sigues con lo tuyo.', 'You carry on.'],
  'Be3',
  ['O-O', 'Enrocas. Luego, {Nc6}.', 'You castle. {Nc6} comes next.', 'b8c6'],
])
S('h3-bc4', 3, 'otras', '{h3} y {Bc4}', '{h3} and {Bc4}', 'D h3 Bg7', [
  ['Bc4', 'Mira a {f7}.', 'It eyes {f7}.', 'c4f7'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('bf4', 2, 'otras', '{Bf4}: una horquilla', '{Bf4}: a fork', 'D', [
  ['Bf4', 'Alfil y caballo en la misma fila.', 'Bishop and knight on the same rank.', 'f4d6'],
  ['e5', 'Los atacas a los dos con un peón.', 'You hit both with a pawn.', 'e5f4'],
])

// ── No entra en la línea principal ──
notOpenD6(api, ['g6', 'Y ya estás en el Dragón.', 'And you are in the Dragon.', 'f8g7'])

// ── ¿Y ahora qué? ──
P('plan-d5', 1, 'Tras el golpe {d5}: piezas al centro', 'After the {d5} break: pieces to the centre', 'YO exd5 Nxd5 Nxc6 bxc6 Bd4 Bxd4 Qxd4 Qb6', [
  ['Be6', 'Apuntas a {a2}.', 'You aim at {a2}.'],
  ['Rfd8', 'Torre contra la suya en la columna d.', 'Rook against theirs on the d-file.'],
  ['Rab8', 'La otra, en la columna que se abrió.', 'The other one, on the file that opened.'],
], 'Tu peón de {c6} es feo, pero sostiene {d5}, y las dos columnas abiertas son para ti.', 'Your {c6} pawn is ugly, but it holds {d5}, and the two open files are yours.')
P('plan-carrera', 2, 'La carrera: tus peones contra su rey', 'The race: your pawns against their king', 'YC Kb1 Nc4 Bxc4 Rxc4 g4 b5', [
  ['b4', 'Echas al caballo que protege a su rey.', 'You kick the knight that guards their king.'],
  ['Qa5', 'Contra {a2}.', 'Against {a2}.'],
  ['Rfc8', 'Todo por la columna c.', 'Everything down the c-file.'],
], 'Mira siempre {Rxc3}: dar una torre por ese caballo suele dejar a su rey desnudo.', 'Always look at {Rxc3}: a rook for that knight often strips their king bare.')
P('plan-tranquilo', 1, 'Si enroca corto: la casilla {c4}', 'If they castle short: the {c4} square', 'BO Be3 Nc6 Nb3 Be6', [
  ['Rc8', 'Torre a la columna abierta.', 'Rook to the open file.'],
  ['Na5', 'El caballo, camino de {c4}.', 'The knight heads for {c4}.'],
  ['Nc4', 'Atacas {b2} y el alfil de {e3}.', 'You hit {b2} and the {e3} bishop.'],
], 'Aquí no hay prisa ni ataques locos: aprieta {c4} y {b2}, y espera el momento de {d5}.', 'No rush and no wild attacks here: press {c4} and {b2}, and wait for the right time for {d5}.')
P('plan-parar', 2, 'Si lanza {h4}: para y sigue', 'If they throw {h4}: stop it and go on', 'Y h4 h5', [
  ['Bd7', 'Dejas {c8} libre.', 'You clear {c8}.'],
  ['Rc8', 'Torre a tu columna.', 'Rook to your file.'],
  ['Ne5', 'El caballo, hacia {c4}.', 'The knight, towards {c4}.'],
  ['Qa5', 'Y la dama se suma.', 'And the queen joins in.'],
], 'Una sola jugada para defender, y todas las demás para atacar.', 'One move to defend, and all the others to attack.')

// ── Lo que no debes hacer ──
V('ng4-pronto', 1, 'Saltar a {g4} antes de {Bg7}', 'Jumping to {g4} before {Bg7}', 'D Be3', 'Ng4', 'Bb5+', 'El jaque lo estropea: si tapas en {d7}, la dama se come tu caballo de {g4}.', 'The check ruins it: if you block on {d7}, the queen takes your {g4} knight.', 'Bg7', 'Primero el alfil. Después, y solo si no juega {f3}, el salto.', 'Bishop first. Then, and only if they skip {f3}, the jump.')
V('ng4-f3', 1, 'Saltar a {g4} con {f3} jugado', 'Jumping to {g4} after {f3}', 'E f3', 'Ng4', 'fxg4', 'El peón de {f3} está justo para eso.', 'The {f3} pawn is there for exactly that.', 'O-O', 'Enroca y prepara {Nc6} y {d5}.', 'Castle and prepare {Nc6} and {d5}.')
V('lento', 2, 'Jugar despacio tras el enroque largo', 'Playing slowly after long castling', 'Y O-O-O', 'Bd7', 'g4', 'Sus peones llegan antes que tú, y {d5} ya no funciona igual.', 'Their pawns get there first, and {d5} no longer works as well.', 'd5', 'Sin un alfil en {c4}, {d5} se puede: ¡juégalo ya!', 'With no bishop on {c4}, {d5} is possible: play it now!')
V('nxe4', 2, 'Tomar {e4} soñando con la horquilla', 'Taking on {e4}, dreaming of the fork', 'D Bc4', 'Nxe4', 'Nxe4', 'Tras {d5}, su alfil da jaque en {b5} y te quedas sin pieza.', 'After {d5}, the bishop gives check on {b5} and you are a piece down.', 'Bg7', 'Con {g6} y {d6} jugados, ese truco no sale. Desarrolla.', 'With {g6} and {d6} played, that trick fails. Develop.')

// ── Partidas comentadas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('KY4gftmp', source('KY4gftmp'),
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 O-O-O d5 exd5 Nxd5 Nxc6 bxc6 Bd4 Nxc3 Qxc3 Bh6+ Be3 Bxe3+ Qxe3 Qb6 Qxe7 Be6 Qa3 Rad8 Bd3 Rd5 b3 Rfd8 Rhe1 a5 Qb2 Qc5 Kb1 Rd4 Qc1 a4 Be4 f5 Rxd4 Rxd4 Bd3 axb3 cxb3 Qxc1+ Kxc1 Bxb3 Bb1 Bf7 Re7 Ra4 Re2 Kg7 Kb2 Rb4+ Kc2 Rc4+ Kd3 Ra4 Rb2 Kf6 Kc3 Rc4+ Kb3 c5 a4 Rc1+ Ka3 Rc3+ Rb3 Rxb3+',
  'Fabiano Caruana', 'Wojciech Moranda', ['PRO League, partida rápida por internet', 'PRO League, rapid game online'], 2019, '0-1',
  ['El golpe {d5} contra uno de los mejores del mundo.', 'The {d5} break against one of the best in the world.'], [
    [10, 'El Dragón.', 'The Dragon.', 'f8g7'],
    [18, 'La jugada de la guía.', 'The move from this guide.', 'd5e4'],
    [25, 'Dama y alfil apuntan a {g7}. Hay una salida elegante: ¿cuál?', 'Queen and bishop point at {g7}. There is an elegant way out: which one?', { arrow: 'd4g7', ask: true }],
    [26, 'El alfil se va con jaque. Nadie lo atrapa.', 'The bishop leaves with check. Nobody traps it.', 'h6c1'],
    [30, 'Ofrece damas o un peón: quiere columnas abiertas.', 'He offers queens or a pawn: he wants open files.', 'b6e3'],
    [38, 'Dos torres en la columna d. El peón de menos no se nota.', 'Two rooks on the d-file. The missing pawn hardly matters.', 'd5d3'],
    [46, 'El peón a llega para romper la defensa del rey.', 'The a-pawn arrives to break the king’s cover.', 'a4b3'],
    [56, 'Peón recuperado, y el rey blanco se ha quedado sin casa.', 'The pawn is back, and the white king has lost its home.'],
    [75, 'Las blancas avanzan el peón y dejan solo a su rey. Busca el remate.', 'White pushes the pawn and leaves the king alone. Find the finish.', { bad: true, ask: true }],
    [76, '¡Jaque a la descubierta! El alfil de {f7} también apunta al rey.', 'A discovered check! The {f7} bishop is also aiming at the king.', 'f7b3'],
    [80, 'Se lleva la torre con jaque. Las blancas se rinden.', 'He takes the rook with check. White resigns.', 'b3a3'],
  ])
J('HSJKsqHS', source('HSJKsqHS'),
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be2 Bg7 O-O O-O Be3 Nc6 Nb3 a6 f4 b5 Bf3 Bb7 e5 dxe5 fxe5 Nd7 e6 fxe6 Bg4 Rxf1+ Qxf1 Nce5 Bxe6+ Kh8 Rd1 Qc7 Qf4 Rf8 Qg3 Nf6 Nc5 Nh5 Qe1 Bxg2 Kxg2 Nf3 Qh1 Nf4+ Kf2 Nd4',
  'Peter Svidler', 'Magnus Carlsen', ['Niza, partida a ciegas', 'Nice, blindfold game'], 2010, '0-1',
  ['Contra {Be2}. Los dos juegan sin ver el tablero, y Carlsen termina a lo grande.', 'Against {Be2}. Both play without seeing the board, and Carlsen finishes in style.'], [
    [12, 'El alfil del Dragón, en su sitio.', 'The Dragon bishop, in its place.'],
    [20, 'Carlsen gana espacio en el flanco de dama.', 'Carlsen gains space on the queenside.', 'b5b4'],
    [22, 'Alfil contra alfil en la diagonal larga.', 'Bishop against bishop on the long diagonal.', 'b7c6'],
    [26, 'Se aparta: {e5} queda en el punto de mira.', 'He steps aside: {e5} is in his sights.', 'd7e5'],
    [32, 'El caballo se planta en {e5}, y atrás esperan los dos alfiles.', 'The knight lands on {e5}, with both bishops waiting behind.', 'e5g4'],
    [38, 'La última torre negra entra por la columna abierta.', 'The last black rook joins in on the open file.', 'f8f4'],
    [43, 'La dama se retira y ya no cuida {g2}. ¿Lo ves?', 'The queen steps back and no longer guards {g2}. Do you see it?', { bad: true, ask: true }],
    [44, '¡Sacrificio! Si el rey toma, se queda sin defensas.', 'A sacrifice! If the king takes, its cover is gone.', 'g2d5'],
    [45, 'Lo toma. ¿Y ahora?', 'He takes. What now?', { ask: true }],
    [46, 'Otro golpe: el caballo ataca a la dama, y la torre de {f8} lo protege.', 'Another blow: the knight hits the queen, and the {f8} rook protects it.', 'f3e1'],
    [50, 'Las blancas se rinden: demasiadas piezas alrededor del rey.', 'White resigns: too many pieces around the king.', 'd4e6'],
  ])
J('nDslRNNz', source('nDslRNNz'),
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5 Kb1 a6 h4 h5 Bg5 Re8 g4 hxg4 f4 Nc4 Qe2 Na3+ bxa3 Rxc3 e5 Qc8 Rhe1 Rxb3+ Nxb3 Bc6 exf6 exf6 Qc4 fxg5 hxg5 Rxe1 Rxe1 Qf5 Qb4 Qd5 Rg1 Qf3 Nd4 Qf2 Rd1 Be4 Qxd6 g3 Qc5 Bxc2+ Qxc2 Bxd4',
  'Vasif Durarbeyli', 'Mikheil Mchedlishvili', ['Konya (Turquía)', 'Konya (Turkey)'], 2012, '0-1',
  ['La carrera completa del yugoslavo: peones, sacrificios y mucho valor.', 'The full Yugoslav race: pawns, sacrifices and plenty of nerve.'], [
    [22, 'La posición de la guía: torre en {c8} y caballo hacia {c4}.', 'The position from this guide: rook on {c8}, knight heading for {c4}.', 'e5c4'],
    [26, 'A {h4} se contesta {h5}.', '{h4} is met by {h5}.', 'h5g4'],
    [32, 'El caballo llega a {c4} atacando la dama.', 'The knight reaches {c4}, hitting the queen.', 'c4d2'],
    [33, 'La dama se aparta a una mala casilla. ¿Cómo abres a su rey?', 'The queen goes to a bad square. How do you open up the king?', { bad: true, ask: true }],
    [34, '¡Un caballo entero! Si lo toma, desaparece el peón de {b2}.', 'A whole knight! If White takes it, the {b2} pawn is gone.', 'a3b1'],
    [36, 'La torre entra en {c3}.', 'The rook breaks in on {c3}.', 'c3b3'],
    [40, 'Ahora, torre por alfil: el rey pierde otro guardián.', 'Now a rook for a bishop: the king loses another guard.', 'b3b1'],
    [50, 'Ha recuperado casi todo y su dama entra en juego.', 'Most of it is back, and the queen joins in.', 'f5c2'],
    [57, 'Las blancas defienden {d4}. ¿Qué alfil se une al ataque?', 'White defends {d4}. Which bishop joins the attack?', { ask: true }],
    [58, 'Contra {c2}, el último guardián del rey.', 'Against {c2}, the king’s last guard.', 'e4c2'],
    [62, 'Cae {c2} con jaque.', '{c2} falls with check.', 'c2b1'],
    [64, 'Y el alfil del Dragón pone el punto final.', 'And the Dragon bishop has the last word.'],
  ])

save({
  id: 'dragon', name: ['Siciliana Dragón', 'Sicilian Dragon'], eco: 'B70', color: 'black', start: 'D',
  lead: ['Tu alfil en {g7} manda en la diagonal más larga. Si el rival ataca a tu rey, tú atacas al suyo por el otro lado.', 'Your bishop on {g7} rules the longest diagonal. If they attack your king, you attack theirs on the other side.'],
  honest: ['Es de las más arriesgadas: no das nada, pero en la línea dura las blancas llegan antes si saben el camino. Pide memoria. A cambio, muchos aficionados se pierden.', 'One of the riskiest: you give nothing away, but in the sharp line White gets there first if they know the way. It takes memory. In return, many club players get lost.'],
}, [
  ['yugo', 'La más peligrosa: {Be3} y {f3}', 'The most dangerous: {Be3} and {f3}'],
  ['sinf3', '{Be3} sin {f3}', '{Be3} without {f3}'],
  ['otras', 'Otras sextas jugadas', 'Other sixth moves'],
  ['quinta', 'Abre, pero sin {Nc3}', 'They open, but without {Nc3}'],
  ['noabre', 'No entra en la abierta', 'They avoid the Open Sicilian'],
  ['cerrada', 'Con {Nc3} y sin abrir', 'With {Nc3}, without opening'],
])
