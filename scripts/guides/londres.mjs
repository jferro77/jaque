// Sistema Londres (1.d4, 2.Cf3 y 3.Af4), con blancas. node scripts/guides/londres.mjs
import { maker } from './maker.mjs'
const { S, P, V, J, save } = maker([
  // Las que se apoyan en otra van antes que ella.
  ['ATK', 'SYS O-O Bd3'],
  ['SYS', 'EC Nc6 Nbd2 Bd6 Bg3'],
  ['EC', 'E c5 c3'],
  ['EB', 'E Bd6 Bg3'],
  ['EN', 'E Nc6 c4'],
  ['E', 'N e6 e3'],
  ['BF', 'N Bf5 e3 e6 c4'],
  ['NC', 'N Nc6 e3'],
  ['CC', 'N c5 e3'],
  ['FI', 'N g6 e3 Bg7 c4'],
  ['N', 'D Nf6 Bf4'],
  ['DC', 'D Nc6 Bf4'],
  ['DE', 'D e6 Bf4'],
  ['DB', 'D Bf5 Bf4 e6 e3'],
  ['DS', 'D c6 Bf4'],
  ['D', 'd4 d5 Nf3'],
  ['KI', 'G Bg7 e3 O-O Be2 d6 h3'],
  ['G', 'I g6 Bf4'],
  ['X', 'I e6 Bf4'],
  ['O', 'I d6 Bf4'],
  ['I', 'd4 Nf6 Nf3'],
  ['EG', 'd4 e5 dxe5'],
  ['BE', 'd4 c5 d5'],
])
const bad = { mistake: 0 }

// ── …d5, …Cf6 y …e6 ──
S('principal', 1, 'e6', 'El Londres, de principio a fin', 'The London, from start to finish', '', [
  ['d4', 'Ocupas el centro y abres paso al alfil.', 'You take the centre and open the way for the bishop.', 'c1f4'],
  ['d5', 'Él también.', 'So do they.'],
  ['Nf3', 'Sacas el caballo y cuidas {e5}: esa casilla será tuya.', 'You bring the knight and watch {e5}: that square will be yours.', 'f3e5'],
  ['Nf6', 'Hace lo mismo con {e4}.', 'They do the same with {e4}.', 'f6e4'],
  ['Bf4', 'El Londres: el alfil sale ANTES de jugar {e3}. Si no, se quedaría encerrado.', 'The London: the bishop comes out BEFORE {e3}. Otherwise it would be shut in.', 'f4e5'],
  ['e6', 'Abre paso a su alfil.', 'They open the way for their bishop.', 'f8d6'],
  ['e3', 'Ahora sí: sostienes {d4} y das salida al otro alfil.', 'Now you can: you support {d4} and free the other bishop.', 'f1d3'],
  ['c5', 'Golpea tu centro.', 'They hit your centre.', 'c5d4'],
  ['c3', 'Lo sostienes con otro peón. Tu pirámide: {c3}, {d4} y {e3}.', 'You back it with another pawn. Your pyramid: {c3}, {d4} and {e3}.', 'c3d4'],
  ['Nc6', 'Otro atacante contra {d4}.', 'One more attacker on {d4}.', 'c6d4'],
  ['Nbd2', 'El otro caballo: apoya al de {f3} y prepara {e4}.', 'The other knight: it backs up the {f3} knight and prepares {e4}.', 'd2f3'],
  ['Bd6', 'Quiere cambiar tu mejor alfil.', 'They want to trade your best bishop.', 'd6f4'],
  ['Bg3', 'No lo cambias tú: te apartas. Si toma él, abre la columna h para tu torre.', 'You do not trade: you step back. If they take, the h-file opens for your rook.', 'g3d6'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Bd3', 'Tu otro alfil apunta a {h7}, al lado de su rey.', 'Your other bishop aims at {h7}, next to their king.', 'd3h7'],
  ['Qe7', 'Prepara {e5}.', 'They prepare {e5}.', 'e6e5'],
  ['Ne5', 'Llegas antes: el salto del Londres. El caballo manda desde {e5}.', 'You get there first: the London jump. The knight rules from {e5}.', 'e5c6'],
  ['Nd7', 'Ataca tu caballo.', 'They hit your knight.', 'd7e5'],
  ['Ndf3', 'Lo sostienes con el otro. Si cambia, sigues teniendo una pieza en {e5}.', 'You back it with the other one. If they trade, you still have a piece on {e5}.', 'f3e5'],
], { also: { 'd4 d5': ['Bf4'] } })
S('qe7-nxe5', 1, 'e6', 'Come tu caballo en {e5}: error', 'Takes your knight on {e5}: a mistake', 'ATK Qe7 Ne5', [
  ['Nxe5', 'Parece natural, pero cae en una horquilla.', 'It looks natural, but it walks into a fork.'],
  ['dxe5', 'Tu peón ataca alfil y caballo a la vez.', 'Your pawn hits bishop and knight at once.', 'e5d6'],
  ['Bxe5', 'Salva lo que puede.', 'They save what they can.'],
  ['Bxe5', 'Pieza de más.', 'You are a piece up.', 'e5f6'],
], bad)
S('qe7-bxe5', 2, 'e6', 'Cambia su alfil en {e5}', 'Trades the bishop on {e5}', 'ATK Qe7 Ne5', [
  ['Bxe5', 'Cambia bien: así no hay horquilla.', 'The right way to trade: no fork this time.'],
  ['dxe5', 'Tu peón echa al caballo que cuidaba a su rey.', 'Your pawn kicks the knight that guarded their king.', 'e5f6'],
  'Nd7',
  ['f4', 'Sostienes la cuña. Su rey tiene menos defensores.', 'You support the wedge. Their king has fewer defenders.', 'f4e5'],
])
S('atk-b6', 1, 'e6', 'Prepara el otro alfil con {b6}', 'Prepares the other bishop with {b6}', 'ATK', [
  ['b6', 'Quiere poner el alfil en {b7}.', 'They want the bishop on {b7}.', 'c8b7'],
  ['Ne5', 'El salto. Detrás vienen {f4} y la dama.', 'The jump. {f4} and the queen come next.', 'e5c6'],
])
S('atk-re8', 1, 'e6', 'Prepara {e5} con la torre', 'Prepares {e5} with the rook', 'ATK', [
  ['Re8', 'Apoya {e5}.', 'They support {e5}.', 'e6e5'],
  ['Ne5', 'No le dejas: ocupas tú la casilla.', 'You do not allow it: you take the square yourself.', 'e5c6'],
])
S('atk-bxg3', 1, 'e6', 'Cambia en {g3} y saca la dama: error', 'Trades on {g3} and brings the queen: a mistake', 'ATK', [
  ['Bxg3', 'Te cambia el alfil.', 'They trade the bishop.'],
  ['hxg3', 'Con el peón h: tu torre ya mira a {h7}.', 'With the h-pawn: your rook now eyes {h7}.', 'h1h7'],
  ['Qd6', 'Prepara {e5}, pero su rey se queda solo.', 'They prepare {e5}, but the king is left alone.', 'd6g3'],
  ['Ne5', 'Le cierras el paso a su peón y abres el camino a tu dama.', 'You stop the pawn and open the road for your own queen.', 'd1h5'],
  ['Nxe5', 'Come, y permite el golpe.', 'They take, and allow the blow.'],
  ['Bxh7+', '¡Das el alfil para abrir la columna h!', 'You give the bishop to open the h-file!', 'h7g8'],
  'Nxh7',
  ['Qh5', 'Dama y torre van a {h7}: amenazas mate.', 'Queen and rook aim at {h7}: you threaten mate.', 'h5h7'],
], { mistake: 2 })
S('atk-h6', 2, 'e6', 'Se asusta y juega {h6}', 'Gets nervous and plays {h6}', 'ATK', [
  ['h6', 'Cuida {g5}, pero {h6} será un blanco.', 'They guard {g5}, but {h6} becomes a target.', 'h6g5'],
  ['Ne5', 'El plan de siempre.', 'The usual plan.', 'e5c6'],
])
S('atk-e5', 2, 'e6', 'Avanza {e5} sin prepararlo: error', 'Plays {e5} unprepared: a mistake', 'ATK', [
  ['e5', 'Avanza de golpe: otra horquilla para ti.', 'They push at once: another fork for you.', 'e5d4'],
  ['dxe5', 'Peón y horquilla: alfil y caballo atacados.', 'A pawn and a fork: bishop and knight are hit.', 'e5d6'],
  'Nxe5',
  ['Bxe5', 'Tomas con el alfil. El caballo de {f3} guarda la casilla.', 'You take with the bishop. The {f3} knight guards the square.', 'e5d6'],
], bad)
S('atk-c4', 2, 'e6', 'Cierra con {c4}', 'Closes with {c4}', 'ATK', [
  ['c4', 'Gana sitio, pero deja de atacar {d4}.', 'They gain space, but {d4} is no longer under attack.', 'c4d3'],
  ['Bc2', 'Sigues mirando a {h7}. Sin presión en {d4}, romperás con {e4}.', 'You still eye {h7}. With no pressure on {d4}, you will break with {e4}.', 'c2h7'],
])
S('sys-bxg3', 1, 'e6', 'Cambia en {g3} antes de enrocar', 'Trades on {g3} before castling', 'SYS', [
  ['Bxg3', 'Cambia enseguida.', 'They trade at once.'],
  ['hxg3', 'Siempre con el peón h: columna abierta. Si enroca ahí, mejor para ti.', 'Always with the h-pawn: an open file. If they castle there, all the better for you.', 'h1h7'],
  ['Qd6', 'Prepara {e5}.', 'They prepare {e5}.', 'e6e5'],
  ['Bb5', 'Clavas al caballo que apoya {e5}.', 'You pin the knight that supports {e5}.', 'b5c6'],
])
S('sys-qc7', 2, 'e6', 'Defiende el alfil con {Qc7}: error', 'Guards the bishop with {Qc7}: a mistake', 'SYS', [
  ['Qc7', 'Defiende el alfil, pero {c5} se queda corto de defensas.', 'It guards the bishop, but {c5} is short of defenders.', 'c7d6'],
  ['dxc5', 'Peón. Si {Bxc5}, tu alfil se come la dama.', 'A pawn. If {Bxc5}, your bishop takes the queen.', 'c5d6'],
], bad)
S('sys-qe7', 2, 'e6', 'Saca pronto la dama a {e7}', 'Brings the queen to {e7} early', 'SYS', [
  ['Qe7', 'Quiere {e5} ya.', 'They want {e5} now.', 'e6e5'],
  ['Ne5', 'Ocupas la casilla antes que su peón.', 'You take the square before the pawn does.', 'e5c6'],
])
S('sys-nh5', 3, 'e6', 'Va a por tu alfil con {Nh5}', 'Chases your bishop with {Nh5}', 'SYS', [
  ['Nh5', 'Quiere cambiar caballo por alfil.', 'They want to trade knight for bishop.', 'h5g3'],
  ['Bh4', 'Te apartas atacando a su dama.', 'You step away and hit the queen.', 'h4d8'],
])
S('ec-be7', 1, 'e6', 'Alfil a {e7}, más tranquilo', 'Bishop to {e7}, more quietly', 'EC Nc6 Nbd2', [
  ['Be7', 'No quiere cambiar alfiles.', 'They do not want to trade bishops.'],
  ['h3', 'Casa para tu alfil en {h2}: {Nh5} ya no molesta.', 'A home for your bishop on {h2}: {Nh5} no longer bothers you.', 'f4h2'],
  'O-O',
  ['Bd3', 'Los mismos pasos: alfil a {d3} y luego {Ne5}.', 'The same steps: bishop to {d3}, then {Ne5}.', 'd3h7'],
])
S('ec-cxd4', 1, 'e6', 'Cambia peones en {d4}', 'Trades pawns on {d4}', 'EC', [
  ['cxd4', 'Cambia en el centro.', 'They trade in the centre.'],
  ['exd4', 'Con el peón e: abres tu columna e y {e5} sigue siendo tuya.', 'With the e-pawn: your e-file opens and {e5} is still yours.', 'd4e5'],
  'Nc6',
  ['Nbd2', 'El sistema no cambia.', 'The system does not change.', 'd2f3'],
  'Bd6',
  ['Bg3', 'Tampoco esto: que cambie él.', 'Nor does this: let them trade.', 'g3d6'],
])
S('ec-qb6', 1, 'e6', 'Ataca {b2} con {Qb6}', 'Hits {b2} with {Qb6}', 'EC', [
  ['Qb6', 'Sin tu alfil en {c1}, {b2} está solo.', 'With your bishop gone from {c1}, {b2} is alone.', 'b6b2'],
  ['Qb3', 'Lo defiendes y ofreces cambiar damas.', 'You defend it and offer to trade queens.', 'b3b6'],
])
S('ec-nc6-qb6', 2, 'e6', 'Ataca {b2} un poco después', 'Hits {b2} a little later', 'EC Nc6 Nbd2', [
  ['Qb6', 'A por {b2}.', 'They go for {b2}.', 'b6b2'],
  ['Qb3', 'La misma respuesta: defiendes enfrentando damas.', 'The same answer: you defend by facing the queen.', 'b3b6'],
])
S('ec-c4', 1, 'e6', 'Cierra pronto con {c4}', 'Closes early with {c4}', 'EC', [
  ['c4', 'Gana sitio y suelta {d4}.', 'They gain space and let go of {d4}.', 'c4d3'],
  ['b3', 'Atacas la punta de su cadena.', 'You hit the tip of the chain.', 'b3c4'],
  'cxb3',
  ['axb3', 'Tu torre de {a1} ya tiene columna.', 'Your {a1} rook now has an open file.', 'a1a7'],
])
S('ec-bd6', 2, 'e6', 'Alfil a {d6} antes que el caballo', 'Bishop to {d6} before the knight', 'EC', [
  ['Bd6', 'Lo mismo, en otro orden.', 'The same thing in a different order.', 'd6f4'],
  ['Bg3', 'Y la misma respuesta.', 'And the same answer.', 'g3d6'],
])
S('e-bd6', 1, 'e6', 'Ofrece cambiar alfiles enseguida', 'Offers a bishop trade at once', 'E', [
  ['Bd6', 'Va contra tu mejor alfil.', 'They go after your best bishop.', 'd6f4'],
  ['Bg3', 'Te apartas: si quiere cambiar, que tome él.', 'You step back: if they want a trade, let them take.', 'g3d6'],
  'O-O',
  ['Bd3', 'Apuntas a {h7}.', 'You aim at {h7}.', 'd3h7'],
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['c3', 'La pirámide, como siempre.', 'The pyramid, as always.', 'c3d4'],
  'Nc6',
  ['Nbd2', 'Y llegas a la línea principal.', 'And you reach the main line.', 'd2f3'],
])
S('eb-bxg3', 1, 'e6', 'Cambia en {g3} y te abre la columna h', 'Trades on {g3} and opens your h-file', 'EB', [
  ['Bxg3', 'Cambia alfiles.', 'They trade bishops.'],
  ['hxg3', 'Con el peón h, nunca con el de f. Tu torre despierta sin moverse.', 'With the h-pawn, never the f-pawn. Your rook wakes up without moving.', 'h1h7'],
  ['O-O', 'Enroca justo donde apunta tu torre.', 'They castle right where your rook is aiming.'],
  ['Bd3', 'Alfil y torre contra {h7}.', 'Bishop and rook against {h7}.', 'd3h7'],
])
S('eb-c5', 2, 'e6', 'Cambia en {g3} y golpea con {c5}', 'Trades on {g3} and hits with {c5}', 'EB Bxg3 hxg3', [
  ['c5', 'Golpea el centro.', 'They hit the centre.', 'c5d4'],
  ['c3', 'Lo sostienes.', 'You support it.', 'c3d4'],
])
S('eb-nc6', 2, 'e6', 'Alfil a {d6} y caballo a {c6}', 'Bishop to {d6} and knight to {c6}', 'EB', [
  ['Nc6', 'El caballo tapa a su peón c.', 'The knight blocks its own c-pawn.', 'c6d4'],
  ['c4', 'Entonces golpeas tú con el tuyo.', 'So you strike with yours.', 'c4d5'],
])
S('eb-ne4', 3, 'e6', 'Salta a {e4}', 'Jumps to {e4}', 'EB', [
  ['Ne4', 'Ocupa el centro antes que tú.', 'They take the central post first.', 'e4g3'],
  ['Bd3', 'Sacas pieza atacando al caballo.', 'You develop and hit the knight.', 'd3e4'],
])
S('eb-oo-b6', 2, 'e6', 'Enroca y juega {b6}', 'Castles and plays {b6}', 'EB O-O Bd3', [
  ['b6', 'Alfil a {b7} a continuación.', 'The bishop goes to {b7} next.', 'c8b7'],
  ['Nbd2', 'Sigues con tus pasos. {c3} y {Ne5} vienen después.', 'You follow your steps. {c3} and {Ne5} come next.', 'd2f3'],
])
S('eb-oo-nc6', 3, 'e6', 'Enroca y saca {Nc6}', 'Castles and plays {Nc6}', 'EB O-O Bd3', [
  ['Nc6', 'Tapa su peón c.', 'It blocks the c-pawn.', 'c6d4'],
  ['Nbd2', 'Tu jugada de siempre: apoyas {e5} y {e4}.', 'Your usual move: you support {e5} and {e4}.', 'd2f3'],
])
S('e-be7', 1, 'e6', 'Alfil a {e7} y enroca', 'Bishop to {e7} and castles', 'E', [
  ['Be7', 'Tranquilo: solo quiere enrocar.', 'Quiet: they just want to castle.'],
  ['Bd3', 'Nadie te molesta: alfil a su mejor diagonal.', 'Nobody bothers you: bishop to its best diagonal.', 'd3h7'],
  'O-O',
  ['Nbd2', 'El segundo caballo.', 'The second knight.', 'd2f3'],
  ['c5', 'Golpea por fin.', 'They finally strike.', 'c5d4'],
  ['c3', 'Y tu pirámide aguanta.', 'And your pyramid holds.', 'c3d4'],
])
S('e-be7-b6', 2, 'e6', 'Alfil a {e7} y {b6}', 'Bishop to {e7} and {b6}', 'E Be7 Bd3 O-O Nbd2', [
  ['b6', 'Quiere {Bb7} o {Ba6}.', 'They want {Bb7} or {Ba6}.', 'c8a6'],
  ['c3', 'Completas la pirámide.', 'You complete the pyramid.', 'c3d4'],
])
S('e-be7-c5', 2, 'e6', 'Alfil a {e7} y {c5} enseguida', 'Bishop to {e7} and {c5} at once', 'E Be7 Bd3', [
  ['c5', 'Golpea antes de enrocar.', 'They strike before castling.', 'c5d4'],
  ['c3', 'La respuesta de siempre a {c5}.', 'The usual answer to {c5}.', 'c3d4'],
])
S('e-be7-nh5', 3, 'e6', 'Alfil a {e7} y persigue el tuyo', 'Bishop to {e7}, then chases yours', 'E Be7 Bd3', [
  ['Nh5', 'Va a por tu alfil.', 'They go after your bishop.', 'h5f4'],
  ['Be5', 'Lo pones en el centro. Si lo echa con {f6}, debilita a su rey.', 'You put it in the centre. If {f6} kicks it, their king gets weaker.', 'e5g7'],
])
S('e-nc6', 1, 'e6', 'Caballo a {c6}: tapa su peón', 'Knight to {c6}: it blocks the pawn', 'E', [
  ['Nc6', 'Error de plan: su peón c ya no puede golpear.', 'A planning slip: the c-pawn can no longer strike.', 'c6d4'],
  ['c4', 'Regla: si su caballo tapa al peón c, golpea tú con {c4}.', 'A rule: if the knight blocks the c-pawn, you strike with {c4}.', 'c4d5'],
  ['Bd6', 'Contra tu alfil.', 'Against your bishop.', 'd6f4'],
  ['Bg3', 'Te apartas, como siempre.', 'You step back, as always.', 'g3d6'],
])
S('en-dxc4', 1, 'e6', 'Caballo a {c6} y come en {c4}', 'Knight to {c6} and takes on {c4}', 'EN', [
  ['dxc4', 'Te regala el centro.', 'They hand you the centre.'],
  ['Bxc4', 'Recuperas el peón sacando pieza. Tu centro manda.', 'You win the pawn back while developing. Your centre rules.', 'c4e6'],
])
S('en-bb4', 2, 'e6', 'Caballo a {c6} y jaque en {b4}', 'Knight to {c6} and a check on {b4}', 'EN', [
  ['Bb4+', 'Da jaque sin apoyo.', 'A check with no follow-up.', 'b4e1'],
  ['Nbd2', 'Tapas sacando pieza. {a3} lo echará.', 'You block while developing. {a3} will kick it.', 'a2a3'],
])
S('en-be7', 2, 'e6', 'Caballo a {c6} y alfil a {e7}', 'Knight to {c6} and bishop to {e7}', 'EN', [
  ['Be7', 'Muy quieto: no golpea el centro.', 'Too quiet: they never hit the centre.'],
  ['Nc3', 'Otra pieza contra {d5}. Tienes más sitio.', 'One more piece against {d5}. You have more space.', 'c3d5'],
])
S('e-bb4', 2, 'e6', 'Un jaque en {b4}', 'A check on {b4}', 'E', [
  ['Bb4+', 'Un jaque que te ayuda.', 'A check that helps you.', 'b4e1'],
  ['c3', 'Tapas con la jugada que querías hacer.', 'You block with the move you wanted anyway.', 'c3b4'],
  ['Bd6', 'Se va a {d6}: ha perdido un turno.', 'It goes to {d6}: they lost a move.', 'd6f4'],
  ['Bg3', 'Y tú, lo de siempre.', 'And you do the usual.', 'g3d6'],
])
S('e-b6', 2, 'e6', 'Juega {b6}', 'Plays {b6}', 'E', [
  ['b6', 'Piensa en su otro alfil.', 'They think about the other bishop.', 'c8b7'],
  ['Bd3', 'Tú, a lo tuyo.', 'You carry on.', 'd3h7'],
])
S('e-h6', 3, 'e6', 'Juega {h6} por si acaso', 'Plays {h6} just in case', 'E', [
  ['h6', 'Un turno gastado con el peón del borde.', 'A move spent on an edge pawn.', 'h6g5'],
  ['Bd3', 'Tú sacas pieza.', 'You develop.', 'd3h7'],
])
S('e-a6', 3, 'e6', 'Juega {a6} por si acaso', 'Plays {a6} just in case', 'E', [
  ['a6', 'Evita un {Bb5} que no pensabas jugar.', 'They stop a {Bb5} you were not planning.', 'a6b5'],
  ['Bd3', 'El alfil va a su sitio.', 'The bishop goes to its place.', 'd3h7'],
])
S('e-nbd7', 3, 'e6', 'Caballo a {d7}', 'Knight to {d7}', 'E', [
  ['Nbd7', 'Deja libre a su peón c.', 'It keeps the c-pawn free.', 'd7e5'],
  ['Bd3', 'Los mismos pasos.', 'The same steps.', 'd3h7'],
])
S('e-ne4', 3, 'e6', 'Salta pronto a {e4}', 'Jumps to {e4} early', 'E', [
  ['Ne4', 'Mueve dos veces la misma pieza.', 'They move the same piece twice.'],
  ['Nbd2', 'Le preguntas sacando la tuya.', 'You challenge it with a new piece.', 'd2e4'],
])

// ── …Cc6 ──
S('nc-bg4', 1, 'nc6', 'Caballo a {c6} y clava con {Bg4}', 'Knight to {c6} and the {Bg4} pin', 'D', [
  ['Nc6', 'Presiona {d4}, pero tapa su peón c.', 'It presses {d4}, but it blocks the c-pawn.', 'c6d4'],
  ['Bf4', 'Cuidas {e5}: no le dejas avanzar.', 'You guard {e5}: no push for them.', 'f4e5'],
  'Nf6',
  ['e3', 'La misma pirámide.', 'The same pyramid.', 'e3d4'],
  ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['h3', 'Le preguntas: ¿cambias o te vas?', 'You ask: trade or leave?', 'h3g4'],
  ['Bh5', 'Mantiene la clavada.', 'They keep the pin.', 'h5f3'],
  ['Nbd2', 'Apoyas al compañero. {Bb5} o {g4} vienen después.', 'You back up its partner. {Bb5} or {g4} come next.', 'd2f3'],
])
S('nc-bg4-bxf3', 1, 'nc6', 'Clava y cambia en {f3}', 'Pins, then trades on {f3}', 'NC Bg4 h3', [
  ['Bxf3', 'Te da su alfil.', 'They give you the bishop.'],
  ['Qxf3', 'Retomas con la dama: tienes los dos alfiles.', 'You take back with the queen: you have both bishops.', 'f3d5'],
])
S('nc-bg4-bf5', 3, 'nc6', 'Clava y se arrepiente: error', 'Pins, then changes their mind: a mistake', 'NC Bg4 h3', [
  ['Bf5', 'Ha gastado un turno.', 'They wasted a move.'],
  ['Bb5', 'Clavas al caballo: {Ne5} viene detrás.', 'You pin the knight: {Ne5} is next.', 'b5c6'],
], bad)
S('nc-bf5', 1, 'nc6', 'Caballo a {c6} y alfil a {f5}', 'Knight to {c6} and bishop to {f5}', 'NC', [
  ['Bf5', 'Saca el alfil y deja {c6} sin apoyo.', 'The bishop comes out and leaves {c6} without support.', 'f5c2'],
  ['Bb5', 'Clavas al caballo.', 'You pin the knight.', 'b5c6'],
  ['e6', 'Natural.', 'Natural.', 'e6d5'],
  ['Ne5', 'Dos piezas contra {c6}.', 'Two pieces against {c6}.', 'e5c6'],
  ['Bd6', 'Cree que todo está defendido.', 'They think everything is defended.', 'd6e5'],
  ['Nxc6', 'Entras: tu caballo ataca a la dama.', 'You are in: your knight hits the queen.', 'c6d8'],
])
S('nc-bf5-a6', 2, 'nc6', 'Alfil a {f5} y echa al tuyo', 'Bishop to {f5} and kicks yours', 'NC Bf5 Bb5', [
  ['a6', 'Te pregunta.', 'They ask the question.', 'a6b5'],
  ['Bxc6+', 'Cambias: le quedan los peones rotos.', 'You trade: their pawns are broken.', 'c6e8'],
  'bxc6',
  ['O-O', 'Rey a salvo. Sus peones de la columna c no podrán moverse: ve a por ellos con {c4}.', 'King safe. The c-file pawns are stuck: go after them with {c4}.', 'c2c4'],
])
S('nc-bf5-bd7', 2, 'nc6', 'Alfil a {f5} y vuelve a {d7}', 'Bishop to {f5}, then back to {d7}', 'NC Bf5 Bb5', [
  ['Bd7', 'Defiende, pero pierde un turno.', 'It defends, but costs a move.', 'd7c6'],
  ['O-O', 'Rey a salvo, y vas por delante.', 'King safe, and you are ahead.'],
])
S('nc-a6', 2, 'nc6', 'Caballo a {c6} y {a6}', 'Knight to {c6} and {a6}', 'NC', [
  ['a6', 'Evita {Bb5}.', 'They stop {Bb5}.', 'a6b5'],
  ['c4', 'La regla: con su caballo en {c6}, golpea con {c4}.', 'The rule: with the knight on {c6}, strike with {c4}.', 'c4d5'],
])
S('nc-nh5', 2, 'nc6', 'Persigue tu alfil con {Nh5}', 'Chases your bishop with {Nh5}', 'NC', [
  ['Nh5', 'Quiere cambiar caballo por alfil.', 'They want to trade knight for bishop.', 'h5f4'],
  ['Bg3', 'Que cambie: abrirás la columna h.', 'Let them trade: the h-file will open.', 'h2g3'],
  ['Nxg3', 'Cambia.', 'They trade.'],
  ['hxg3', 'Tu torre ya mira a {h7}.', 'Your rook already eyes {h7}.', 'h1h7'],
])
S('nc-h6', 3, 'nc6', 'Caballo a {c6} y {h6}', 'Knight to {c6} and {h6}', 'NC', [
  ['h6', 'Un turno con el peón del borde.', 'A move with the edge pawn.', 'h6g5'],
  ['c4', 'Golpeas mientras espera.', 'You strike while they wait.', 'c4d5'],
])
S('nc-g6', 3, 'nc6', 'Caballo a {c6} y {g6}', 'Knight to {c6} and {g6}', 'NC', [
  ['g6', 'Dos planes que no casan: su peón c está tapado.', 'Two plans that do not fit: the c-pawn is blocked.', 'f8g7'],
  ['c4', 'Golpeas {d5}.', 'You hit {d5}.', 'c4d5'],
])
S('dc-bg4', 1, 'nc6', 'Clava antes de sacar el otro caballo', 'Pins before bringing the other knight', 'DC', [
  ['Bg4', 'Clava enseguida.', 'They pin at once.', 'g4f3'],
  ['e3', 'Primero abres paso a tu alfil.', 'First you open the way for your bishop.', 'e3d4'],
  ['e6', 'Natural.', 'Natural.', 'f8d6'],
  ['h3', 'La pregunta de siempre.', 'The usual question.', 'h3g4'],
  ['Bh5', 'Se queda.', 'It stays.', 'h5f3'],
  ['c4', 'Su peón c está tapado: golpeas tú.', 'Their c-pawn is blocked: you strike.', 'c4d5'],
])
S('dc-bg4-bxf3', 1, 'nc6', 'Clava y cambia enseguida', 'Pins and trades at once', 'DC Bg4 e3', [
  ['Bxf3', 'Cambia sin que se lo pidas.', 'They trade without being asked.'],
  ['Qxf3', 'Dos alfiles y {d5} atacado.', 'Two bishops, and {d5} is hit.', 'f3d5'],
])
S('dc-bf5', 1, 'nc6', 'Caballo a {c6} y alfil a {f5} pronto', 'Knight to {c6} and an early bishop to {f5}', 'DC', [
  ['Bf5', 'Los dos alfiles fuera.', 'Both bishops are out.', 'f5c2'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
  ['e6', 'La suya.', 'Theirs.', 'f8d6'],
  ['Bd3', 'Cambias su mejor alfil.', 'You trade their best bishop.', 'd3f5'],
  ['Bxd3', 'Acepta.', 'They accept.'],
  ['Qxd3', 'Retomas sacando la dama. {c4} vendrá después.', 'You take back and bring the queen. {c4} comes next.', 'c2c4'],
])
S('dc-bf5-nb4', 1, 'nc6', 'Alfil a {f5} y salta a {b4}', 'Bishop to {f5}, then a jump to {b4}', 'DC Bf5 e3', [
  ['Nb4', 'Alfil y caballo contra {c2}.', 'Bishop and knight against {c2}.', 'b4c2'],
  ['Na3', 'Lo defiendes sacando pieza.', 'You defend it while developing.', 'a3c2'],
  'e6',
  ['c3', 'Y ahora lo echas: ha perdido el tiempo.', 'And now you kick it: they wasted their time.', 'c3b4'],
])
S('dc-bf5-a6', 2, 'nc6', 'Alfil a {f5} pronto y {a6}', 'An early bishop to {f5} and {a6}', 'DC Bf5 e3', [
  ['a6', 'Evita {Bb5}.', 'They stop {Bb5}.', 'a6b5'],
  ['c4', 'Su peón c está tapado: golpeas tú.', 'Their c-pawn is blocked: you strike.', 'c4d5'],
])
S('dc-bf5-f6', 2, 'nc6', 'Alfil a {f5} pronto y {f6}: error', 'An early bishop to {f5} and {f6}: a mistake', 'DC Bf5 e3', [
  ['f6', 'Quiere {e5}, pero destapa a su rey.', 'They want {e5}, but expose the king.', 'f6e5'],
  ['c4', 'Golpeas antes de que avance.', 'You strike before they push.', 'c4d5'],
], bad)
S('dc-e6', 1, 'nc6', 'Caballo a {c6} y {e6}', 'Knight to {c6} and {e6}', 'DC', [
  ['e6', 'Encierra a su propio alfil.', 'It shuts in their own bishop.', 'f8d6'],
  ['e3', 'Tus pasos.', 'Your steps.', 'e3d4'],
  ['Bd6', 'Contra tu alfil.', 'Against your bishop.', 'd6f4'],
  ['Bg3', 'Te apartas.', 'You step back.', 'g3d6'],
  ['Bxg3', 'Cambia.', 'They trade.'],
  ['hxg3', 'Columna h abierta.', 'The h-file is open.', 'h1h7'],
])
S('dc-e6-bb4', 2, 'nc6', 'Caballo a {c6}, {e6} y jaque en {b4}', 'Knight to {c6}, {e6} and a check on {b4}', 'DC e6 e3', [
  ['Bb4+', 'Un jaque sin apoyo.', 'A check with nothing behind it.', 'b4e1'],
  ['c3', 'Tapas atacando.', 'You block with a threat.', 'c3b4'],
])
S('dc-f6', 1, 'nc6', 'Prepara {e5} con {f6}: error', 'Prepares {e5} with {f6}: a mistake', 'DC', [
  ['f6', 'Quiere {e5}, pero abre la diagonal de su rey.', 'They want {e5}, but it opens the diagonal to the king.', 'f6e5'],
  ['e3', 'Tranquilo: que avance.', 'Stay calm: let them push.', 'e3d4'],
  ['e5', 'Avanza.', 'They push.', 'e5f4'],
  ['dxe5', 'Tomas.', 'You take.', 'e5f6'],
  'fxe5',
  ['Nxe5', '¡Tómalo! Lo defienden menos piezas de las que parece.', 'Take it! Fewer pieces defend it than it seems.', 'e5c6'],
  'Nxe5',
  ['Bxe5', 'Peón de más, y su rey en medio.', 'A pawn up, with their king in the middle.', 'e5g7'],
], { mistake: 2 })
S('dc-f6-bg4', 2, 'nc6', '{f6} y clava con {Bg4}', '{f6} and the {Bg4} pin', 'DC f6 e3', [
  ['Bg4', 'Clava al que cuida {e5}.', 'They pin the piece that guards {e5}.', 'g4f3'],
  ['Be2', 'Quitas la clavada.', 'You break the pin.', 'e2f3'],
])
S('dc-f6-g5', 2, 'nc6', '{f6} y echa a tu alfil', '{f6} and kicks your bishop', 'DC f6 e3', [
  ['g5', 'Gana sitio y destapa a su rey.', 'They gain space and expose the king.', 'g5f4'],
  ['Bg3', 'Te apartas. Esos peones ya no vuelven atrás.', 'You step back. Those pawns can never go back.', 'g3c7'],
])
S('dc-f6-e6', 3, 'nc6', '{f6} y {e6}', '{f6} and {e6}', 'DC f6 e3', [
  ['e6', 'Todo tapado: alfil y caballo sin sitio.', 'Everything is blocked: bishop and knight have no room.', 'f8d6'],
  ['c4', 'Golpeas {d5}.', 'You hit {d5}.', 'c4d5'],
])
S('dc-a6', 3, 'nc6', 'Caballo a {c6} y {a6} pronto', 'Knight to {c6} and an early {a6}', 'DC', [
  ['a6', 'Evita {Bb5}.', 'They stop {Bb5}.', 'a6b5'],
  ['e3', 'Sigues con tus pasos.', 'You follow your steps.', 'e3d4'],
])

// ── Saca el alfil: …Af5, …Ag4, …c6 ──
S('bf-c6', 1, 'bf5', 'Alfil a {f5} y {c6}', 'Bishop to {f5} and {c6}', 'N', [
  ['Bf5', 'Te copia: saca el alfil antes de {e6}.', 'They copy you: the bishop comes out before {e6}.', 'f5c2'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
  ['e6', 'La suya.', 'Theirs.', 'e6d5'],
  ['c4', 'Su alfil ya no defiende {b7}: por eso golpeas aquí.', 'Their bishop no longer defends {b7}: that is why you strike here.', 'c4d5'],
  ['c6', 'Sostiene {d5}.', 'They support {d5}.', 'c6d5'],
  ['Nc3', 'Otra pieza contra {d5}.', 'One more piece against {d5}.', 'c3d5'],
  'Nbd7',
  ['Qb3', 'A por {b7}, que se ha quedado solo.', 'Going for {b7}, which was left alone.', 'b3b7'],
])
S('bf-c6-bd6', 2, 'bf5', 'Alfil a {f5}, {c6} y el otro a {d6}', 'Bishop to {f5}, {c6} and the other to {d6}', 'BF c6 Nc3', [
  ['Bd6', 'Contra tu alfil.', 'Against your bishop.', 'd6f4'],
  ['Bg3', 'Lo de siempre.', 'The usual.', 'g3d6'],
])
S('bf-bd6', 1, 'bf5', 'Alfil a {f5} y el otro a {d6}', 'Bishop to {f5} and the other to {d6}', 'BF', [
  ['Bd6', 'Contra tu alfil.', 'Against your bishop.', 'd6f4'],
  ['Bg3', 'Te apartas, como siempre.', 'You step back, as always.', 'g3d6'],
])
S('bf-dxc4', 2, 'bf5', 'Alfil a {f5} y come en {c4}', 'Bishop to {f5} and takes on {c4}', 'BF', [
  ['dxc4', 'Suelta el centro.', 'They let go of the centre.'],
  ['Bxc4', 'Lo recuperas sacando pieza.', 'You win it back while developing.', 'c4e6'],
])
S('bf-be7', 2, 'bf5', 'Alfil a {f5} y el otro a {e7}', 'Bishop to {f5} and the other to {e7}', 'BF', [
  ['Be7', 'Solo quiere enrocar.', 'They just want to castle.'],
  ['Qb3', 'La misma idea: {b7} está solo.', 'The same idea: {b7} is alone.', 'b3b7'],
])
S('bf-nc6', 2, 'bf5', 'Alfil a {f5} y caballo a {c6}', 'Bishop to {f5} and knight to {c6}', 'BF', [
  ['Nc6', 'Tapa su peón c.', 'It blocks the c-pawn.', 'c6d4'],
  ['Nc3', 'Más presión en {d5}.', 'More pressure on {d5}.', 'c3d5'],
])
S('bf-bb4', 2, 'bf5', 'Alfil a {f5} y jaque en {b4}', 'Bishop to {f5} and a check on {b4}', 'BF', [
  ['Bb4+', 'Un jaque.', 'A check.', 'b4e1'],
  ['Nbd2', 'Tapas sacando pieza.', 'You block while developing.', 'a2a3'],
])
S('bf-c5', 3, 'bf5', 'Alfil a {f5} y {c5}', 'Bishop to {f5} and {c5}', 'BF', [
  ['c5', 'Abre todo con el rey en medio.', 'They open everything with the king in the middle.', 'c5d4'],
  ['cxd5', 'Tomas: {Bb5+} y {Qb3} vienen con fuerza.', 'You take: {Bb5+} and {Qb3} come with force.', 'd5e6'],
])
S('bf5-c6', 2, 'bf5', 'Alfil a {f5} y {c6} antes de {e6}', 'Bishop to {f5} and {c6} before {e6}', 'N Bf5 e3', [
  ['c6', 'Refuerza {d5}.', 'They back up {d5}.', 'c6d5'],
  ['c4', 'El mismo golpe.', 'The same strike.', 'c4d5'],
])
S('bf5-c5', 3, 'bf5', 'Alfil a {f5} y {c5}: error', 'Bishop to {f5} and {c5}: a mistake', 'N Bf5 e3', [
  ['c5', 'Copia tu golpe, pero deja {c5} sin defensa.', 'They copy your strike but leave {c5} undefended.', 'c5d4'],
  ['dxc5', 'Peón, y no es fácil recuperarlo.', 'A pawn, and it is hard to win back.', 'c5c6'],
], bad)
S('bf5-nbd7', 3, 'bf5', 'Alfil a {f5} y caballo a {d7}', 'Bishop to {f5} and knight to {d7}', 'N Bf5 e3', [
  ['Nbd7', 'Prepara {c5}.', 'They prepare {c5}.', 'c7c5'],
  ['c4', 'Tú golpeas antes.', 'You strike first.', 'c4d5'],
])
S('db-bd6', 1, 'bf5', 'Alfil a {f5} y ofrece cambiar el otro', 'Bishop to {f5} and offers to trade the other', 'D', [
  ['Bf5', 'Te copia.', 'They copy you.', 'f5c2'],
  ['Bf4', 'Tú, el tuyo.', 'You bring yours.', 'f4c7'],
  'e6',
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
  ['Bd6', 'Contra tu alfil.', 'Against your bishop.', 'd6f4'],
  ['Bg3', 'Te apartas.', 'You step back.', 'g3d6'],
  ['Bxg3', 'Cambia.', 'They trade.'],
  ['hxg3', 'Columna h para tu torre.', 'The h-file for your rook.', 'h1h7'],
])
S('db-c5', 2, 'bf5', 'Alfil a {f5} y golpea con {c5}', 'Bishop to {f5} and hits with {c5}', 'DB', [
  ['c5', 'Golpea sin haber sacado los caballos.', 'They strike before bringing the knights.', 'c5d4'],
  ['Bb5+', 'Aprovechas el rey en medio.', 'You use the king in the middle.', 'b5e8'],
])
S('db-a6', 3, 'bf5', 'Alfil a {f5} y {a6}', 'Bishop to {f5} and {a6}', 'DB', [
  ['a6', 'Evita {Bb5}.', 'They stop {Bb5}.', 'a6b5'],
  ['c4', 'El golpe contra {d5}.', 'The strike against {d5}.', 'c4d5'],
])
S('db-h6', 3, 'bf5', 'Alfil a {f5} y {h6}', 'Bishop to {f5} and {h6}', 'DB', [
  ['h6', 'Casa para su alfil.', 'A home for their bishop.', 'f5h7'],
  ['c4', 'Golpeas mientras tanto.', 'You strike in the meantime.', 'c4d5'],
])
S('n-bg4', 1, 'bf5', 'Sale a {g4} y te ataca el caballo', 'Comes to {g4} and hits your knight', 'N', [
  ['Bg4', 'Amenaza romper tus peones en {f3}.', 'They threaten to break your pawns on {f3}.', 'g4f3'],
  ['Ne5', 'Saltas y atacas su alfil.', 'You jump and hit the bishop.', 'e5g4'],
  ['Bf5', 'Se aparta.', 'It steps away.', 'f5c2'],
  ['e3', 'Tu caballo ya está donde quería, con un turno de regalo.', 'Your knight is already where it wanted to be, with a free move.', 'e3d4'],
])
S('n-bg4-bh5', 2, 'bf5', 'Sale a {g4} y se va a {h5}', 'Comes to {g4}, then to {h5}', 'N Bg4 Ne5', [
  ['Bh5', 'Se queda en el borde.', 'It stays on the edge.', 'h5e2'],
  ['h3', 'Preparas {g4}: su alfil no tiene muchas casas.', 'You prepare {g4}: the bishop is short of squares.', 'g2g4'],
])
S('n-bg4-be6', 2, 'bf5', 'Sale a {g4} y vuelve a {e6}', 'Comes to {g4}, then back to {e6}', 'N Bg4 Ne5', [
  ['Be6', 'Tapa a su propio peón.', 'It blocks its own pawn.', 'e6d5'],
  ['e3', 'Sigues con tus pasos: vas por delante.', 'You follow your steps: you are ahead.', 'e3d4'],
])
S('n-bg4-bd7', 2, 'bf5', 'Sale a {g4} y vuelve a {d7}', 'Comes to {g4}, then back to {d7}', 'N Bg4 Ne5', [
  ['Bd7', 'Dos jugadas para acabar en {d7}.', 'Two moves to end up on {d7}.'],
  ['e3', 'Tu pirámide, con un turno de más.', 'Your pyramid, with a move in hand.', 'e3d4'],
])
S('d-bg4', 1, 'bf5', 'Sale a {g4} en la segunda jugada', 'Comes to {g4} on move two', 'D', [
  ['Bg4', 'Muy pronto: {b7} y {d5} se quedan solos.', 'Too soon: {b7} and {d5} are left alone.', 'g4f3'],
  ['Ne5', 'Atacas el alfil.', 'You hit the bishop.', 'e5g4'],
  ['Bf5', 'Se aparta.', 'It steps away.', 'f5c2'],
  ['c4', 'Aquí no esperes: golpea {d5}. {Qb3} irá a por {b7}.', 'Do not wait here: hit {d5}. {Qb3} will go for {b7}.', 'c4d5'],
])
S('d-bg4-bh5', 1, 'bf5', '{Bg4} en la segunda y se va a {h5}', '{Bg4} on move two, then to {h5}', 'D Bg4 Ne5', [
  ['Bh5', 'Sin caballo en {f6}, nadie frena {g4}.', 'With no knight on {f6}, nothing stops {g4}.', 'h5e2'],
  ['g4', 'Lo persigues.', 'You chase it.', 'g4h5'],
  'Bg6',
  ['h4', 'Amenazas {h5}: el alfil se queda sin casas.', 'You threaten {h5}: the bishop is running out of squares.', 'h4h5'],
])
S('d-bg4-bd7', 3, 'bf5', '{Bg4} en la segunda y vuelve a {d7}', '{Bg4} on move two, then back to {d7}', 'D Bg4 Ne5', [
  ['Bd7', 'Ha perdido dos turnos.', 'They lost two moves.'],
  ['c4', 'Golpea ya.', 'Strike now.', 'c4d5'],
])
S('d-bg4-be6', 3, 'bf5', '{Bg4} en la segunda y vuelve a {e6}', '{Bg4} on move two, then back to {e6}', 'D Bg4 Ne5', [
  ['Be6', 'Tapa a su peón e.', 'It blocks the e-pawn.', 'e6d5'],
  ['c4', 'Golpea ya.', 'Strike now.', 'c4d5'],
])
S('ds-bf5', 1, 'bf5', 'Refuerza con {c6} y saca {Bf5}', 'Backs up with {c6}, then {Bf5}', 'D', [
  ['c6', 'Sostiene {d5} y deja salir a su alfil.', 'They support {d5} and keep the bishop free.', 'c6d5'],
  ['Bf4', 'Tu alfil.', 'Your bishop.', 'f4e5'],
  ['Bf5', 'El suyo.', 'Theirs.', 'f5c2'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
  ['e6', 'La suya.', 'Theirs.', 'e6d5'],
  ['c4', 'Golpeas: {Qb3} mirará a {b7}.', 'You strike: {Qb3} will eye {b7}.', 'c4d5'],
])
S('ds-bg4', 2, 'bf5', 'Refuerza con {c6} y sale a {g4}', 'Backs up with {c6} and comes to {g4}', 'DS', [
  ['Bg4', 'Va a por tu caballo.', 'They go after your knight.', 'g4f3'],
  ['Ne5', 'El mismo salto.', 'The same jump.', 'e5g4'],
])
S('ds-e6', 3, 'bf5', 'Refuerza con {c6} y {e6}', 'Backs up with {c6} and {e6}', 'DS', [
  ['e6', 'Encierra a su alfil.', 'It shuts the bishop in.', 'e6d5'],
  ['e3', 'Tus pasos.', 'Your steps.', 'e3d4'],
])
S('n-c6-bg4', 2, 'bf5', '{c6} y clava cuando ya no puedes saltar', '{c6} and a pin when you can no longer jump', 'N', [
  ['c6', 'Refuerza {d5}.', 'They back up {d5}.', 'c6d5'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
  ['Bg4', 'Clava tu caballo a la dama.', 'They pin your knight to the queen.', 'g4f3'],
  ['h3', 'Le preguntas.', 'You ask.', 'h3g4'],
  'Bxf3',
  ['Qxf3', 'Los dos alfiles son tuyos.', 'Both bishops are yours.', 'f3d5'],
])
S('n-c6-bg4-bh5', 3, 'bf5', '{c6}, clava y se queda en {h5}', '{c6}, pins and stays on {h5}', 'N c6 e3 Bg4 h3', [
  ['Bh5', 'Mantiene la clavada.', 'They keep the pin.', 'h5f3'],
  ['g4', 'Su caballo de {b8} no ha salido: puedes echarlo.', 'The {b8} knight is still at home: you can kick the bishop.', 'g4h5'],
])
S('n-c6-bf5', 2, 'bf5', '{c6} y {Bf5}', '{c6} and {Bf5}', 'N c6 e3', [
  ['Bf5', 'Saca el alfil.', 'The bishop comes out.', 'f5c2'],
  ['c4', 'Golpeas {d5}.', 'You hit {d5}.', 'c4d5'],
])
S('n-c6-e6', 2, 'bf5', '{c6} y {e6}', '{c6} and {e6}', 'N c6 e3', [
  ['e6', 'Muy sólido, pero su alfil se queda dentro.', 'Very solid, but the bishop stays inside.', 'e6d5'],
  ['Bd3', 'Los pasos de siempre.', 'The usual steps.', 'd3h7'],
])

// ── …c5 ──
S('cc-nc6', 1, 'c5', 'Golpea con {c5} y {Nc6}', 'Strikes with {c5} and {Nc6}', 'N', [
  ['c5', 'Golpea {d4} enseguida.', 'They hit {d4} at once.', 'c5d4'],
  ['e3', 'Lo sostienes.', 'You support it.', 'e3d4'],
  ['Nc6', 'Más presión.', 'More pressure.', 'c6d4'],
  ['Nbd2', 'El caballo antes que {c3}: así, contra {Qb6} podrás tomar en {c5}.', 'The knight before {c3}: this way you can take on {c5} against {Qb6}.', 'd2f3'],
  ['cxd4', 'Cambia.', 'They trade.'],
  ['exd4', 'Con el peón e: {e5} es tuya y tu columna e se abre.', 'With the e-pawn: {e5} is yours and your e-file opens.', 'd4e5'],
  ['Bg4', 'Clava el caballo.', 'They pin the knight.', 'g4f3'],
  ['c3', 'Todo sólido. {Qb3} mirará a {b7}, que se ha quedado solo.', 'Everything is solid. {Qb3} will eye {b7}, now left alone.', 'd1b3'],
])
S('cc-nc6-e6', 1, 'c5', 'Golpea con {c5} y juega {e6}', 'Strikes with {c5} and plays {e6}', 'CC Nc6 Nbd2', [
  ['e6', 'Abre paso a su alfil.', 'They open the way for their bishop.', 'f8d6'],
  ['c3', 'La pirámide: ya estás en la línea principal.', 'The pyramid: you are back in the main line.', 'c3d4'],
])
S('cc-nc6-cxd4-bf5', 2, 'c5', 'Cambia en {d4} y saca {Bf5}', 'Trades on {d4} and plays {Bf5}', 'CC Nc6 Nbd2 cxd4 exd4', [
  ['Bf5', 'Saca su alfil.', 'The bishop comes out.', 'f5c2'],
  ['c3', 'Defiendes {d4} y abres paso a {Qb3}.', 'You defend {d4} and make way for {Qb3}.', 'd1b3'],
])
S('cc-nc6-cxd4-nh5', 3, 'c5', 'Cambia en {d4} y persigue tu alfil', 'Trades on {d4} and chases your bishop', 'CC Nc6 Nbd2 cxd4 exd4', [
  ['Nh5', 'Va a por tu alfil.', 'They go after your bishop.', 'h5f4'],
  ['Be3', 'Ahora hay sitio en {e3}. Su caballo se queda en el borde.', 'Now there is room on {e3}. The knight is stuck on the edge.', 'e3d4'],
])
S('cc-nc6-qb6', 1, 'c5', 'Golpea con {c5} y ataca {b2}', 'Strikes with {c5} and hits {b2}', 'CC Nc6 Nbd2', [
  ['Qb6', 'A por {b2}.', 'They go for {b2}.', 'b6b2'],
  ['dxc5', 'Atacas la dama. Si toma en {b2}, tu torre sale con ataque.', 'You hit the queen. If it takes on {b2}, your rook comes out with a threat.', 'c5b6'],
  ['Qxb2', 'Toma el peón.', 'They take the pawn.'],
  ['Rb1', 'Se la quitas de encima.', 'You chase it away.', 'b1b2'],
])
S('cc-nc6-bg4', 2, 'c5', 'Golpea con {c5} y clava', 'Strikes with {c5} and pins', 'CC Nc6 Nbd2', [
  ['Bg4', 'Clava a tu caballo.', 'They pin your knight.', 'g4f3'],
  ['c3', 'La pirámide.', 'The pyramid.', 'c3d4'],
])
S('cc-nc6-bf5', 2, 'c5', 'Golpea con {c5} y saca {Bf5}', 'Strikes with {c5} and plays {Bf5}', 'CC Nc6 Nbd2', [
  ['Bf5', 'Su alfil sale antes de {e6}.', 'The bishop comes out before {e6}.', 'f5c2'],
  ['c3', 'Sostienes {d4}.', 'You support {d4}.', 'c3d4'],
])
S('cc-nc6-c4', 3, 'c5', 'Golpea con {c5} y cierra', 'Strikes with {c5}, then closes', 'CC Nc6 Nbd2', [
  ['c4', 'Cierra, y {d4} respira.', 'They close, and {d4} can breathe.', 'c4d3'],
  ['c3', 'Le quitas {b4} y {d4} para siempre. Romperás con {e4}.', 'You take away {b4} and {d4} for good. You will break with {e4}.', 'd2e4'],
])
S('cc-nc6-g6', 3, 'c5', 'Golpea con {c5} y {g6}', 'Strikes with {c5} and {g6}', 'CC Nc6 Nbd2', [
  ['g6', 'Alfil a {g7}, contra {d4}.', 'Bishop to {g7}, against {d4}.', 'f8g7'],
  ['c3', 'La pirámide aguanta esa diagonal.', 'The pyramid holds that diagonal.', 'c3d4'],
])
S('cc-nc6-a6', 3, 'c5', 'Golpea con {c5} y {a6}', 'Strikes with {c5} and {a6}', 'CC Nc6 Nbd2', [
  ['a6', 'Evita {Bb5}.', 'They stop {Bb5}.', 'a6b5'],
  ['c3', 'Sigues igual.', 'You carry on.', 'c3d4'],
])
S('cc-cxd4', 1, 'c5', 'Golpea con {c5} y cambia en {d4}', 'Strikes with {c5} and trades on {d4}', 'CC', [
  ['cxd4', 'Cambia enseguida.', 'They trade at once.'],
  ['exd4', 'Siempre con el peón e.', 'Always with the e-pawn.', 'd4e5'],
  'Nc6',
  ['c3', 'Sólido. {Bd3} y {Nbd2} vienen después.', 'Solid. {Bd3} and {Nbd2} come next.', 'c3d4'],
  ['Bg4', 'Clava.', 'They pin.', 'g4f3'],
  ['Nbd2', 'Defiendes al compañero. {Qb3} irá a por {b7}.', 'You defend its partner. {Qb3} will go for {b7}.', 'd2f3'],
])
S('cc-cxd4-bf5', 2, 'c5', 'Cambia en {d4} y saca {Bf5}: ataca {b7}', 'Trades on {d4}, then {Bf5}: hit {b7}', 'CC cxd4 exd4 Nc6 c3', [
  ['Bf5', 'Deja {b7} sin defensa.', 'It leaves {b7} undefended.', 'f5c2'],
  ['Qb3', 'A por él.', 'Go for it.', 'b3b7'],
])
S('cc-qb6', 1, 'c5', 'Golpea con {c5} y {Qb6} enseguida', 'Strikes with {c5}, then {Qb6} at once', 'CC', [
  ['Qb6', 'Sin tu alfil, {b2} está solo.', 'Without your bishop, {b2} is alone.', 'b6b2'],
  ['Qc1', 'Feo pero firme: la dama guarda {b2} y {f4}.', 'Ugly but firm: the queen guards {b2} and {f4}.', 'c1b2'],
  'Nc6',
  ['c3', 'Sostienes {d4}.', 'You support {d4}.', 'c3d4'],
  'Bf5',
  ['Nbd2', 'El sistema sigue.', 'The system goes on.', 'd2f3'],
  'e6',
  ['Be2', 'Solo falta enrocar.', 'All that is left is castling.', 'e2b5'],
])
S('cc-c4', 1, 'c5', 'Golpea con {c5} y cierra: error', 'Strikes with {c5}, then closes: a mistake', 'CC', [
  ['c4', 'Suelta la presión.', 'They release the pressure.', 'c4d3'],
  ['b3', 'Atacas la punta. Si toma, tu torre gana la columna a.', 'You hit the tip. If they take, your rook gets the a-file.', 'b3c4'],
  'cxb3',
  ['axb3', 'Más peones en el centro y la columna abierta.', 'More pawns in the centre and an open file.', 'a1a7'],
], bad)
S('cc-g6', 2, 'c5', 'Golpea con {c5} y juega {g6} enseguida', 'Strikes with {c5}, then {g6} at once', 'CC', [
  ['g6', 'Quiere el alfil en {g7}.', 'They want the bishop on {g7}.', 'f8g7'],
  ['c3', 'La pirámide.', 'The pyramid.', 'c3d4'],
])
S('d-c5', 2, 'c5', 'Golpea con {c5} en la segunda jugada', 'Strikes with {c5} on move two', 'D', [
  ['c5', 'Muy pronto. Todavía no saques el alfil: {d4} necesita apoyo.', 'Very early. Keep the bishop home for now: {d4} needs support.', 'c5d4'],
  ['c3', 'Primero {c3}: así tu alfil no se queda encerrado.', 'First {c3}: this way your bishop is not shut in.', 'c3d4'],
  ['cxd4', 'Cambia.', 'They trade.'],
  ['cxd4', 'Retomas y todo es simétrico.', 'You take back and everything is symmetrical.', 'd4e5'],
  'Nc6',
  ['Bf4', 'Y ahora sale el alfil.', 'And now the bishop comes out.', 'f4c7'],
])
S('d-c5-nc6', 3, 'c5', '{c5} en la segunda y {Nc6}', '{c5} on move two and {Nc6}', 'D c5 c3', [
  ['Nc6', 'Presiona {d4}.', 'They press {d4}.', 'c6d4'],
  ['Bf4', 'Ya puedes: {d4} está sostenido.', 'Now you can: {d4} is supported.', 'f4c7'],
])
S('d-c5-c4', 3, 'c5', '{c5} en la segunda y cierra: error', '{c5} on move two, then closes: a mistake', 'D c5 c3', [
  ['c4', 'Suelta el centro.', 'They let go of the centre.', 'c4d3'],
  ['Nbd2', 'Preparas {e4}: el centro será tuyo.', 'You prepare {e4}: the centre will be yours.', 'd2e4'],
], bad)

// ── …g6 ──
S('fi-c6', 1, 'g6', 'Con {d5} y {g6}', 'With {d5} and {g6}', 'N', [
  ['g6', 'Alfil a {g7}, para presionar {d4}.', 'Bishop to {g7}, to press {d4}.', 'f8g7'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
  ['Bg7', 'Apunta a tu centro.', 'It aims at your centre.'],
  ['c4', 'Sin {e6}, {d5} está flojo: golpéalo.', 'Without {e6}, {d5} is weak: hit it.', 'c4d5'],
  'O-O',
  ['Nc3', 'Otro atacante.', 'One more attacker.', 'c3d5'],
  ['c6', 'Lo sostiene.', 'They support it.', 'c6d5'],
  ['h3', 'Casa para tu alfil en {h2} y {g4} cerrada.', 'A home for your bishop on {h2}, and {g4} is shut.', 'f4h2'],
])
S('fi-dxc4', 1, 'g6', '{d5}, {g6} y come en {c4}', '{d5}, {g6} and takes on {c4}', 'FI', [
  ['dxc4', 'Te da el centro.', 'They give you the centre.'],
  ['Bxc4', 'Lo recuperas apuntando a {f7}.', 'You win it back while aiming at {f7}.', 'c4f7'],
])
S('fi-c5', 2, 'g6', '{d5}, {g6} y golpea con {c5}', '{d5}, {g6} and strikes with {c5}', 'FI', [
  ['c5', 'Abre la diagonal de su alfil.', 'They open the diagonal for the bishop.', 'c5d4'],
  ['Nc3', 'Sacas pieza y sigues mirando a {d5}.', 'You develop and keep an eye on {d5}.', 'c3d5'],
])
S('fi-c6-antes', 2, 'g6', '{d5}, {g6} y {c6} pronto', '{d5}, {g6} and an early {c6}', 'FI', [
  ['c6', 'Defiende antes de enrocar.', 'They defend before castling.', 'c6d5'],
  ['Nc3', 'Sigues igual.', 'You carry on.', 'c3d5'],
])
S('fi-oo-dxc4', 2, 'g6', '{d5}, {g6}, enroca y come en {c4}', '{d5}, {g6}, castles and takes on {c4}', 'FI O-O Nc3', [
  ['dxc4', 'Suelta el centro.', 'They let go of the centre.'],
  ['Bxc4', 'Pieza fuera y peón recuperado.', 'A piece out and the pawn back.', 'c4f7'],
])
S('fi-oo-c5', 3, 'g6', '{d5}, {g6}, enroca y golpea con {c5}', '{d5}, {g6}, castles and strikes with {c5}', 'FI O-O Nc3', [
  ['c5', 'Golpea.', 'They strike.', 'c5d4'],
  ['dxc5', 'Tomas: así no te aísla un peón.', 'You take: no isolated pawn for you.', 'c5c6'],
])
S('ki-c5', 1, 'g6', 'La India de Rey: {g6}, {d6} y {c5}', 'The King’s Indian: {g6}, {d6} and {c5}', 'I', [
  ['g6', 'No pone peón en {d5}: quiere atacar tu centro desde lejos.', 'No pawn on {d5}: they want to attack your centre from afar.', 'f8g7'],
  ['Bf4', 'El mismo alfil.', 'The same bishop.', 'f4e5'],
  ['Bg7', 'Apunta a {d4}.', 'It aims at {d4}.'],
  ['e3', 'La misma pirámide.', 'The same pyramid.', 'e3d4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Be2', 'Hoy el alfil va a {e2}: en {d3} chocaría contra {g6}.', 'Today the bishop goes to {e2}: on {d3} it would bite on {g6}.', 'e1g1'],
  ['d6', 'Prepara {e5}.', 'They prepare {e5}.', 'e7e5'],
  ['h3', 'Casa en {h2} para tu alfil: {Nh5} ya no lo caza.', 'A home on {h2} for your bishop: {Nh5} can no longer hunt it.', 'f4h2'],
  ['c5', 'Golpea por un lado.', 'They strike on the side.', 'c5d4'],
  ['c3', 'La pirámide aguanta su alfil de {g7}.', 'The pyramid holds back the {g7} bishop.', 'c3d4'],
], { also: { 'd4 Nf6': ['Bf4'] } })
S('ki-nbd7', 1, 'g6', 'La India de Rey con {Nbd7}', 'The King’s Indian with {Nbd7}', 'KI', [
  ['Nbd7', 'Prepara {e5}.', 'They prepare {e5}.', 'd7e5'],
  ['O-O', 'Rey a salvo. Si juega {e5}, tu alfil tiene {h2}.', 'King safe. If they play {e5}, your bishop has {h2}.', 'f4h2'],
])
S('ki-nc6', 2, 'g6', 'La India de Rey con {Nc6}', 'The King’s Indian with {Nc6}', 'KI', [
  ['Nc6', 'Apoya {e5}.', 'They support {e5}.', 'c6d4'],
  ['O-O', 'Tranquilo: tu casa de {h2} está lista.', 'Stay calm: your {h2} home is ready.', 'f4h2'],
])
S('ki-b6', 2, 'g6', 'La India de Rey con {b6}', 'The King’s Indian with {b6}', 'KI', [
  ['b6', 'Otro alfil en la diagonal larga.', 'Another bishop on the long diagonal.', 'c8b7'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('ki-nh5', 3, 'g6', 'La India de Rey y {Nh5}', 'The King’s Indian and {Nh5}', 'KI', [
  ['Nh5', 'Va a por tu alfil, pero llega tarde.', 'They go for your bishop, but too late.', 'h5f4'],
  ['Bh2', 'Para esto era {h3}.', 'This is what {h3} was for.', 'h2d6'],
])
S('ki-c6', 3, 'g6', 'La India de Rey con {c6}', 'The King’s Indian with {c6}', 'KI', [
  ['c6', 'Espera.', 'They wait.', 'c6d5'],
  ['O-O', 'Enrocas y decides después.', 'You castle and decide later.'],
])
S('g-oo-d5', 1, 'g6', '{g6}, enroca y juega {d5}', '{g6}, castles and plays {d5}', 'G Bg7 e3 O-O Be2', [
  ['d5', 'Ocupa el centro más tarde.', 'They take the centre later on.', 'd5e4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['c5', 'Golpea.', 'They strike.', 'c5d4'],
  ['c3', 'Tu respuesta de siempre a {c5}.', 'Your usual answer to {c5}.', 'c3d4'],
])
S('g-oo-c5', 2, 'g6', '{g6}, enroca y golpea con {c5}', '{g6}, castles and strikes with {c5}', 'G Bg7 e3 O-O Be2', [
  ['c5', 'Golpea antes de {d6}.', 'They strike before {d6}.', 'c5d4'],
  ['c3', 'La pirámide.', 'The pyramid.', 'c3d4'],
])
S('g-oo-b6', 2, 'g6', '{g6}, enroca y {b6}', '{g6}, castles and {b6}', 'G Bg7 e3 O-O Be2', [
  ['b6', 'El otro alfil a la diagonal larga.', 'The other bishop to the long diagonal.', 'c8b7'],
  ['O-O', 'Sigues con tus pasos.', 'You follow your steps.'],
])
S('g-oo-c6', 3, 'g6', '{g6}, enroca y {c6}', '{g6}, castles and {c6}', 'G Bg7 e3 O-O Be2', [
  ['c6', 'Sin prisa.', 'No hurry.', 'c6d5'],
  ['O-O', 'Tú tampoco la tienes.', 'None for you either.'],
])
S('g-oo-nc6', 3, 'g6', '{g6}, enroca y {Nc6}', '{g6}, castles and {Nc6}', 'G Bg7 e3 O-O Be2', [
  ['Nc6', 'Mira a {d4}.', 'It eyes {d4}.', 'c6d4'],
  ['h3', 'La casa de tu alfil.', 'A home for your bishop.', 'f4h2'],
])
S('g-oo-nh5', 2, 'g6', '{g6}, enroca y persigue tu alfil', '{g6}, castles and chases your bishop', 'G Bg7 e3 O-O Be2', [
  ['Nh5', 'Antes de {h3}: tu alfil no tiene {h2}.', 'Before {h3}: your bishop does not have {h2}.', 'h5f4'],
  ['Be5', 'Enfrentas su alfil. Si {f6}, tapa su propia diagonal.', 'You face their bishop. If {f6}, it blocks its own diagonal.', 'e5g7'],
])
S('g-d6', 1, 'g6', '{g6} y {d6} antes de enrocar', '{g6} and {d6} before castling', 'G Bg7 e3', [
  ['d6', 'Quiere {e5}.', 'They want {e5}.', 'e7e5'],
  ['Be2', 'Los mismos pasos.', 'The same steps.', 'e1g1'],
])
S('g-c5', 2, 'g6', '{g6} y {c5} antes de enrocar', '{g6} and {c5} before castling', 'G Bg7 e3', [
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['c3', 'Tu respuesta de siempre.', 'Your usual answer.', 'c3d4'],
])
S('g-nh5', 3, 'g6', '{g6} y {Nh5} pronto', '{g6} and an early {Nh5}', 'G Bg7 e3', [
  ['Nh5', 'A por tu alfil.', 'They go for your bishop.', 'h5f4'],
  ['Be5', 'Contra el suyo.', 'Against theirs.', 'e5g7'],
])
S('g-b6', 3, 'g6', '{g6} y {b6}', '{g6} and {b6}', 'G Bg7 e3', [
  ['b6', 'Dos alfiles en las esquinas.', 'Two bishops in the corners.', 'c8b7'],
  ['Be2', 'Los mismos pasos.', 'The same steps.', 'e1g1'],
])
S('g-nc6', 3, 'g6', '{g6} y {Nc6}', '{g6} and {Nc6}', 'G Bg7 e3', [
  ['Nc6', 'Mira a {d4}.', 'It eyes {d4}.', 'c6d4'],
  ['Be2', 'Los mismos pasos.', 'The same steps.', 'e1g1'],
])

// ── …Cf6 sin …d5 ──
S('x-c5', 1, 'nf6', '{Nf6}, {e6} y golpea con {c5}', '{Nf6}, {e6} and strikes with {c5}', 'I', [
  ['e6', 'Todavía no enseña su plan.', 'They are not showing the plan yet.', 'f8b4'],
  ['Bf4', 'Tú sí: el de siempre.', 'You are: the usual one.', 'f4e5'],
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['e3', 'Lo sostienes.', 'You support it.', 'e3d4'],
  ['Nc6', 'Otro atacante.', 'One more attacker.', 'c6d4'],
  ['c3', 'La pirámide.', 'The pyramid.', 'c3d4'],
  ['d5', 'Y llegáis al Londres de siempre.', 'And you reach the usual London.', 'd5e4'],
  ['Nbd2', 'Distinto camino, misma posición.', 'A different road, the same position.', 'd2f3'],
])
S('x-c5-cxd4', 1, 'nf6', '{Nf6}, {e6}, {c5} y cambia en {d4}', '{Nf6}, {e6}, {c5} and trades on {d4}', 'X c5 e3', [
  ['cxd4', 'Cambia.', 'They trade.'],
  ['exd4', 'Con el peón e.', 'With the e-pawn.', 'd4e5'],
  'Nc6',
  ['c3', 'Sólido.', 'Solid.', 'c3d4'],
])
S('x-c5-qb6', 2, 'nf6', '{Nf6}, {e6}, {c5} y ataca {b2}', '{Nf6}, {e6}, {c5} and hits {b2}', 'X c5 e3', [
  ['Qb6', 'A por {b2}.', 'They go for {b2}.', 'b6b2'],
  ['Qc1', 'La misma defensa que ya conoces.', 'The same defence you already know.', 'c1b2'],
])
S('x-c5-b6', 2, 'nf6', '{Nf6}, {e6}, {c5} y {b6}', '{Nf6}, {e6}, {c5} and {b6}', 'X c5 e3', [
  ['b6', 'Defiende {c5} y prepara {Bb7}.', 'They defend {c5} and prepare {Bb7}.', 'b6c5'],
  ['c3', 'La pirámide.', 'The pyramid.', 'c3d4'],
])
S('x-c5-be7', 3, 'nf6', '{Nf6}, {e6}, {c5} y {Be7}', '{Nf6}, {e6}, {c5} and {Be7}', 'X c5 e3', [
  ['Be7', 'Va a enrocar.', 'They are about to castle.', 'e7c5'],
  ['c3', 'La pirámide.', 'The pyramid.', 'c3d4'],
])
S('x-b6', 1, 'nf6', '{Nf6}, {e6} y {b6}', '{Nf6}, {e6} and {b6}', 'X', [
  ['b6', 'Alfil a {b7}, mirando a {e4}.', 'Bishop to {b7}, eyeing {e4}.', 'c8b7'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
  ['Bb7', 'Controla {e4}.', 'It controls {e4}.', 'b7f3'],
  ['Bd3', 'Le disputas {e4} y miras a {h7}.', 'You contest {e4} and eye {h7}.', 'd3h7'],
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['h3', 'Casa en {h2} para tu alfil.', 'A home on {h2} for your bishop.', 'f4h2'],
])
S('x-b6-c5', 2, 'nf6', '{Nf6}, {e6}, {b6} y {c5}', '{Nf6}, {e6}, {b6} and {c5}', 'X b6 e3 Bb7 Bd3', [
  ['c5', 'Golpea.', 'They strike.', 'c5d4'],
  ['c3', 'Tu respuesta de siempre.', 'Your usual answer.', 'c3d4'],
])
S('x-b6-d5', 2, 'nf6', '{Nf6}, {e6}, {b6} y {d5}', '{Nf6}, {e6}, {b6} and {d5}', 'X b6 e3 Bb7 Bd3', [
  ['d5', 'Tapa a su propio alfil.', 'It blocks their own bishop.', 'd5e4'],
  ['Nbd2', 'Pasos de siempre. {Ne5} viene después.', 'The usual steps. {Ne5} comes next.', 'f3e5'],
])
S('x-b6-d6', 3, 'nf6', '{Nf6}, {e6}, {b6} y {d6}', '{Nf6}, {e6}, {b6} and {d6}', 'X b6 e3 Bb7 Bd3', [
  ['d6', 'Te quita {e5}.', 'They take {e5} away.', 'd6e5'],
  ['h3', 'Casa para tu alfil.', 'A home for your bishop.', 'f4h2'],
])
S('x-be7', 1, 'nf6', '{Nf6}, {e6} y {Be7}', '{Nf6}, {e6} and {Be7}', 'X', [
  ['Be7', 'Solo quiere enrocar.', 'They just want to castle.'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
  'O-O',
  ['Bd3', 'Apuntas a {h7}.', 'You aim at {h7}.', 'd3h7'],
  ['d6', 'Te quita {e5}.', 'They take {e5} away.', 'd6e5'],
  ['h3', 'Y tú guardas el alfil.', 'And you keep your bishop safe.', 'f4h2'],
])
S('x-be7-b6', 2, 'nf6', '{Nf6}, {e6}, {Be7} y {b6}', '{Nf6}, {e6}, {Be7} and {b6}', 'X Be7 e3 O-O Bd3', [
  ['b6', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
  ['h3', 'Casa para tu alfil.', 'A home for your bishop.', 'f4h2'],
])
S('x-be7-c5', 2, 'nf6', '{Nf6}, {e6}, {Be7} y {c5}', '{Nf6}, {e6}, {Be7} and {c5}', 'X Be7 e3 O-O Bd3', [
  ['c5', 'Golpea.', 'They strike.', 'c5d4'],
  ['c3', 'Sostienes {d4}.', 'You support {d4}.', 'c3d4'],
])
S('x-d6', 2, 'nf6', '{Nf6}, {e6} y {d6}', '{Nf6}, {e6} and {d6}', 'X', [
  ['d6', 'Te quita {e5}.', 'They take {e5} away.', 'd6e5'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
])
S('x-bb4', 2, 'nf6', '{Nf6}, {e6} y jaque en {b4}', '{Nf6}, {e6} and a check on {b4}', 'X', [
  ['Bb4+', 'Un jaque que te ayuda.', 'A check that helps you.', 'b4e1'],
  ['c3', 'Tapas atacando.', 'You block with a threat.', 'c3b4'],
])
S('x-nc6', 3, 'nf6', '{Nf6}, {e6} y {Nc6}', '{Nf6}, {e6} and {Nc6}', 'X', [
  ['Nc6', 'Tapa su peón c.', 'It blocks the c-pawn.', 'c6d4'],
  ['e3', 'Tus pasos.', 'Your steps.', 'e3d4'],
])
S('x-nh5', 3, 'nf6', '{Nf6}, {e6} y {Nh5}', '{Nf6}, {e6} and {Nh5}', 'X', [
  ['Nh5', 'A por tu alfil.', 'They go for your bishop.', 'h5f4'],
  ['Bg5', 'Te apartas atacando la dama.', 'You step away and hit the queen.', 'g5d8'],
])
S('o-g6', 1, 'nf6', '{Nf6}, {d6} y {g6}', '{Nf6}, {d6} and {g6}', 'I', [
  ['d6', 'Quiere {e5}.', 'They want {e5}.', 'e7e5'],
  ['Bf4', 'Se lo pones difícil.', 'You make it harder.', 'f4e5'],
  ['g6', 'La India de Rey.', 'The King’s Indian.', 'f8g7'],
  ['e3', 'Los pasos que ya conoces: {Be2}, {h3} y enroque.', 'The steps you know: {Be2}, {h3} and castling.', 'e3d4'],
])
S('o-nbd7', 1, 'nf6', '{Nf6}, {d6} y avanza {e5}: error', '{Nf6}, {d6} and pushes {e5}: a mistake', 'O', [
  ['Nbd7', 'Apoya {e5}.', 'They support {e5}.', 'd7e5'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
  ['e5', 'Cree que {e5} está defendido.', 'They think {e5} is defended.', 'e5f4'],
  ['dxe5', 'Cuenta: tú tienes más atacantes.', 'Count: you have more attackers.', 'e5f6'],
  'dxe5',
  ['Nxe5', 'Peón de más.', 'You are a pawn up.', 'e5f7'],
], { mistake: 2 })
S('o-nbd7-g6', 2, 'nf6', '{Nf6}, {d6}, {Nbd7} y {g6}', '{Nf6}, {d6}, {Nbd7} and {g6}', 'O Nbd7 e3', [
  ['g6', 'La India de Rey otra vez.', 'The King’s Indian again.', 'f8g7'],
  ['h3', 'La casa de {h2}, lista antes de que la necesites.', 'The {h2} home, ready before you need it.', 'f4h2'],
])
S('o-bg4', 2, 'nf6', '{Nf6}, {d6} y {Bg4}', '{Nf6}, {d6} and {Bg4}', 'O', [
  ['Bg4', 'Clava el caballo en cuanto juegues {e3}.', 'They pin the knight as soon as you play {e3}.', 'g4f3'],
  ['e3', 'No pasa nada.', 'No problem.', 'e3d4'],
  ['Nbd7', 'Prepara {e5}.', 'They prepare {e5}.', 'd7e5'],
  ['h3', 'Le preguntas.', 'You ask.', 'h3g4'],
])
S('o-bf5', 3, 'nf6', '{Nf6}, {d6} y {Bf5}', '{Nf6}, {d6} and {Bf5}', 'O', [
  ['Bf5', 'Saca el alfil.', 'The bishop comes out.', 'f5c2'],
  ['e3', 'Tu alfil irá a {d3}, contra el suyo.', 'Your bishop will go to {d3}, against theirs.', 'f1d3'],
])
S('o-nh5', 3, 'nf6', '{Nf6}, {d6} y {Nh5}', '{Nf6}, {d6} and {Nh5}', 'O', [
  ['Nh5', 'A por tu alfil.', 'They go for your bishop.', 'h5f4'],
  ['Bg5', 'Si lo echa con {h6}, vuelve a {d2} y su caballo está en el borde.', 'If {h6} kicks it, go back to {d2}: their knight is on the edge.', 'g5e7'],
])
S('o-c6', 3, 'nf6', '{Nf6}, {d6} y {c6}', '{Nf6}, {d6} and {c6}', 'O', [
  ['c6', 'Abre paso a la dama.', 'They make way for the queen.', 'd8b6'],
  ['e3', 'Tus pasos.', 'Your steps.', 'e3d4'],
])
S('i-c5', 1, 'nf6', '{Nf6} y golpea con {c5}', '{Nf6} and strikes with {c5}', 'I', [
  ['c5', 'Golpea antes de que saques el alfil.', 'They strike before your bishop is out.', 'c5d4'],
  ['d5', 'Avanza: le quitas {c6} a su caballo. Aquí no hay Londres, hay más centro.', 'Push: you take {c6} from the knight. No London here, but more centre.', 'd5c6'],
  ['e6', 'Ataca {d5}.', 'They hit {d5}.', 'e6d5'],
  ['Nc3', 'Lo defiendes.', 'You defend it.', 'c3d5'],
])
S('i-c5-d6', 2, 'nf6', '{Nf6}, {c5} y {d6}', '{Nf6}, {c5} and {d6}', 'I c5 d5', [
  ['d6', 'Se cierra.', 'They close up.', 'd6e5'],
  ['Nc3', 'Preparas {e4}.', 'You prepare {e4}.', 'c3e4'],
])
S('i-c5-g6', 3, 'nf6', '{Nf6}, {c5} y {g6}', '{Nf6}, {c5} and {g6}', 'I c5 d5', [
  ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
  ['Nc3', 'Preparas {e4}.', 'You prepare {e4}.', 'c3e4'],
])
S('i-nc6', 3, 'nf6', '{Nf6} y {Nc6}', '{Nf6} and {Nc6}', 'I', [
  ['Nc6', 'Un caballo delante de su peón c.', 'A knight in front of the c-pawn.', 'c6d4'],
  ['Bf4', 'Cuidas {e5}. Los pasos de siempre.', 'You guard {e5}. The usual steps.', 'f4e5'],
])
S('i-b6', 3, 'nf6', '{Nf6} y {b6}', '{Nf6} and {b6}', 'I', [
  ['b6', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
  ['Bf4', 'Los pasos de siempre.', 'The usual steps.', 'f4e5'],
])

// ── 1…e6, 1…d6, 1…g6… ──
S('de-bd6', 1, 'otras', 'Primero {e6}, y alfil a {d6}', '{e6} first, then bishop to {d6}', 'D', [
  ['e6', 'Todavía sin caballo en {f6}.', 'No knight on {f6} yet.', 'f8d6'],
  ['Bf4', 'Tu alfil.', 'Your bishop.', 'f4c7'],
  ['Bd6', 'Lo enfrenta.', 'They face it.', 'd6f4'],
  ['Bg3', 'Te apartas, como siempre.', 'You step back, as always.', 'g3d6'],
  ['Bxg3', 'Cambia.', 'They trade.'],
  ['hxg3', 'Columna h abierta desde la jugada 5.', 'An open h-file from move 5.', 'h1h7'],
])
S('de-bd6-nf6', 1, 'otras', 'Primero {e6}, {Bd6} y {Nf6}', '{e6} first, {Bd6} and {Nf6}', 'DE Bd6 Bg3', [
  ['Nf6', 'Saca el caballo.', 'The knight comes out.', 'f6e4'],
  ['e3', 'La misma posición de siempre, por otro camino.', 'The usual position, by another road.', 'e3d4'],
])
S('de-bd6-ne7', 3, 'otras', 'Primero {e6}, {Bd6} y {Ne7}', '{e6} first, {Bd6} and {Ne7}', 'DE Bd6 Bg3', [
  ['Ne7', 'Desde ahí no cuida {e4} ni {g4}.', 'From there it does not guard {e4} or {g4}.', 'e7f5'],
  ['e3', 'Tus pasos.', 'Your steps.', 'e3d4'],
])
S('de-c5', 1, 'otras', 'Primero {e6}, y golpea con {c5}', '{e6} first, then {c5}', 'DE', [
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['e3', 'Lo sostienes.', 'You support it.', 'e3d4'],
  ['Nc6', 'Otro atacante.', 'One more attacker.', 'c6d4'],
  ['c3', 'La pirámide.', 'The pyramid.', 'c3d4'],
])
S('de-c5-cxd4', 2, 'otras', 'Primero {e6}, {c5} y cambia en {d4}', '{e6} first, {c5} and trades on {d4}', 'DE c5 e3', [
  ['cxd4', 'Cambia.', 'They trade.'],
  ['exd4', 'Con el peón e.', 'With the e-pawn.', 'd4e5'],
  'Nc6',
  ['c3', 'Sólido.', 'Solid.', 'c3d4'],
])
S('de-c5-c4', 2, 'otras', 'Primero {e6}, {c5} y cierra', '{e6} first, {c5}, then closes', 'DE c5 e3', [
  ['c4', 'Suelta {d4}.', 'They let go of {d4}.', 'c4d3'],
  ['b3', 'Atacas la punta.', 'You hit the tip.', 'b3c4'],
])
S('de-c5-qb6', 2, 'otras', 'Primero {e6}, {c5} y ataca {b2}', '{e6} first, {c5} and hits {b2}', 'DE c5 e3', [
  ['Qb6', 'A por {b2}.', 'They go for {b2}.', 'b6b2'],
  ['Qc1', 'La dama lo guarda.', 'The queen guards it.', 'c1b2'],
])
S('e6-c5', 1, 'otras', '{e6} y golpea con {c5}', '{e6} and strikes with {c5}', '', [
  'd4',
  ['e6', 'No enseña su plan.', 'They hide the plan.', 'f8b4'],
  ['Nf3', 'Tú, los mismos pasos.', 'You play the same steps.', 'f3e5'],
  ['c5', 'Golpea antes de tu alfil. Si {Bf4}, {cxd4} y {e5} te daría problemas.', 'They strike before your bishop is out. After {Bf4}, {cxd4} and {e5} would cause trouble.', 'c5d4'],
  ['c3', 'Primero sostienes {d4}, y el alfil sigue libre.', 'First you support {d4}, and the bishop stays free.', 'c3d4'],
  ['d5', 'Al centro.', 'Into the centre.', 'd5e4'],
  ['Bf4', 'Ahora sí.', 'Now you can.', 'f4b8'],
])
S('e6-c5-cxd4', 2, 'otras', '{e6}, {c5} y cambia en {d4}', '{e6}, {c5} and trades on {d4}', 'd4 e6 Nf3 c5 c3', [
  ['cxd4', 'Cambia.', 'They trade.'],
  ['cxd4', 'Retomas con el peón c: tu alfil sigue libre.', 'You take back with the c-pawn: your bishop stays free.', 'd4e5'],
])
S('e6-c5-nf6', 2, 'otras', '{e6}, {c5} y saca {Nf6}', '{e6}, {c5} and plays {Nf6}', 'd4 e6 Nf3 c5 c3', [
  ['Nf6', 'Mira a {e4}.', 'It eyes {e4}.', 'f6e4'],
  ['Bf4', 'Ya puedes: {d4} está sostenido.', 'Now you can: {d4} is supported.', 'f4b8'],
])
S('e6-d6', 2, 'otras', '{e6} y {d6}', '{e6} and {d6}', 'd4 e6 Nf3', [
  ['d6', 'Muy atrás.', 'Very passive.', 'd6e5'],
  ['Bf4', 'Tu alfil sale. Más adelante, {e4}.', 'Your bishop comes out. Later on, {e4}.', 'f4d6'],
])
S('e6-b6', 2, 'otras', '{e6} y {b6}', '{e6} and {b6}', 'd4 e6 Nf3', [
  ['b6', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
  ['Bf4', 'Los pasos de siempre. {e4} gana más sitio, si te animas.', 'The usual steps. {e4} gains more space, if you feel like it.', { arrow: 'f4c7', cost: 61 }],
])
S('d6-nf3-e5', 1, 'otras', '{d6} y avanza {e5}: error', '{d6} and pushes {e5}: a mistake', '', [
  'd4',
  ['d6', 'Quiere {e5}.', 'They want {e5}.', 'e7e5'],
  ['Nf3', 'Ya la vigilas.', 'You already watch it.', 'f3e5'],
  ['e5', 'Avanza igual.', 'They push anyway.', 'e5d4'],
  ['dxe5', 'Tomas.', 'You take.', 'e5d6'],
  'dxe5',
  ['Qxd8+', 'Cambias damas: su rey ya no enroca…', 'You trade queens: their king can no longer castle…', 'd8e8'],
  'Kxd8',
  ['Nxe5', '…y {e5} cae, con {f7} atacado.', '…and {e5} falls, with {f7} under attack.', 'e5f7'],
], { mistake: 3 })
S('d6-bg4', 2, 'otras', '{d6} y {Bg4}', '{d6} and {Bg4}', 'd4 d6 Nf3', [
  ['Bg4', 'Va a por tu caballo.', 'They go after your knight.', 'g4f3'],
  ['Bf4', 'Cuidas {e5}.', 'You guard {e5}.', 'f4e5'],
])
S('d6-nd7', 2, 'otras', '{d6} y {Nd7}', '{d6} and {Nd7}', 'd4 d6 Nf3', [
  ['Nd7', 'Apoya {e5}.', 'They support {e5}.', 'd7e5'],
  ['Bf4', 'Tú la vigilas más.', 'You watch it even more.', 'f4e5'],
])
S('d6-c6', 3, 'otras', '{d6} y {c6}', '{d6} and {c6}', 'd4 d6 Nf3', [
  ['c6', 'Espera.', 'They wait.', 'c6d5'],
  ['Bf4', 'Los pasos de siempre.', 'The usual steps.', 'f4e5'],
])
S('d6-nc6', 3, 'otras', '{d6} y {Nc6}', '{d6} and {Nc6}', 'd4 d6 Nf3', [
  ['Nc6', 'Apoya {e5}.', 'They support {e5}.', 'c6e5'],
  ['Bf4', 'Y tú la frenas.', 'And you hold it back.', 'f4e5'],
])
S('g6-d6', 1, 'otras', '{g6} desde la primera jugada', '{g6} on move one', '', [
  'd4',
  ['g6', 'Deja el centro para ti.', 'They leave the centre to you.', 'f8g7'],
  ['Nf3', 'Los mismos pasos.', 'The same steps.', 'f3e5'],
  ['Bg7', 'Mira a {d4}.', 'It eyes {d4}.', 'g7d4'],
  ['Bf4', 'Tu alfil.', 'Your bishop.', 'f4e5'],
  'd6',
  ['e3', 'La pirámide. Si saca {Nf6}, ya conoces la posición.', 'The pyramid. If they play {Nf6}, you know the position.', 'e3d4'],
])
S('g6-d5', 2, 'otras', '{g6} y {d5}', '{g6} and {d5}', 'd4 g6 Nf3 Bg7 Bf4', [
  ['d5', 'Ocupa el centro.', 'They take the centre.', 'd5e4'],
  ['e3', 'Si saca {Nf6}, golpearás con {c4}.', 'If they play {Nf6}, you will strike with {c4}.', 'c2c4'],
])
S('g6-e6', 3, 'otras', '{g6} y {e6}', '{g6} and {e6}', 'd4 g6 Nf3 Bg7 Bf4', [
  ['e6', 'Debilita {d6} y {f6}.', 'It weakens {d6} and {f6}.', 'e6d5'],
  ['e3', 'Tus pasos.', 'Your steps.', 'e3d4'],
])
S('g6-c5', 3, 'otras', '{g6} y {c5}', '{g6} and {c5}', 'd4 g6 Nf3 Bg7 Bf4', [
  ['c5', 'Dos atacantes contra {d4}.', 'Two attackers against {d4}.', 'c5d4'],
  ['c3', 'Dos defensores.', 'Two defenders.', 'c3d4'],
])
S('c6-d6', 3, 'otras', '{c6} y {d6}', '{c6} and {d6}', 'd4 c6 Nf3', [
  ['d6', 'Muy atrás.', 'Very passive.', 'd6e5'],
  ['Bf4', 'Los pasos de siempre.', 'The usual steps.', 'f4e5'],
])
S('b6', 2, 'otras', '{b6} desde la primera jugada', '{b6} on move one', '', [
  'd4',
  ['b6', 'Alfil a la diagonal larga.', 'Bishop to the long diagonal.', 'c8b7'],
  ['Nf3', 'Los mismos pasos.', 'The same steps.', 'f3e5'],
  'Bb7',
  ['Bf4', 'Tu alfil.', 'Your bishop.', 'f4c7'],
  'e6',
  ['e3', 'Y tu pirámide.', 'And your pyramid.', 'e3d4'],
])
S('b6-nf6', 3, 'otras', '{b6} y {Nf6}', '{b6} and {Nf6}', 'd4 b6 Nf3 Bb7 Bf4', [
  ['Nf6', 'Mira a {e4}.', 'It eyes {e4}.', 'f6e4'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
])
S('b6-g6', 3, 'otras', '{b6} y {g6}', '{b6} and {g6}', 'd4 b6 Nf3 Bb7 Bf4', [
  ['g6', 'Los dos alfiles en las esquinas.', 'Both bishops in the corners.', 'f8g7'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
])
S('b6-d5', 3, 'otras', '{b6} y {d5}', '{b6} and {d5}', 'd4 b6 Nf3 Bb7 Bf4', [
  ['d5', 'Tapa a su alfil.', 'It blocks their bishop.', 'd5e4'],
  ['e3', 'Tu pirámide.', 'Your pyramid.', 'e3d4'],
])
S('f5-b6', 1, 'otras', 'La Holandesa: {f5}', 'The Dutch: {f5}', '', [
  'd4',
  ['f5', 'La Holandesa: quiere {e4}, pero destapa a su rey.', 'The Dutch: they want {e4}, but expose the king.', 'f5e4'],
  ['Nf3', 'Los mismos pasos.', 'The same steps.', 'f3e5'],
  'Nf6',
  ['Bf4', 'Tu alfil manda en {e5}.', 'Your bishop rules {e5}.', 'f4e5'],
  'e6',
  ['e3', 'La pirámide.', 'The pyramid.', 'e3d4'],
  ['b6', 'Refuerza {e4}.', 'They back up {e4}.', 'c8b7'],
  ['Bd3', 'Se la disputas.', 'You contest it.', 'd3f5'],
  'Bb7',
  ['O-O', 'Rey a salvo, y su {f5} es un blanco.', 'King safe, and {f5} is a target.', 'd3f5'],
])
S('f5-be7', 2, 'otras', 'La Holandesa y {Be7}', 'The Dutch and {Be7}', 'd4 f5 Nf3 Nf6 Bf4 e6 e3', [
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['Bd3', 'Miras a {f5}.', 'You eye {f5}.', 'd3f5'],
])
S('f5-d5', 2, 'otras', 'La Holandesa y {d5}', 'The Dutch and {d5}', 'd4 f5 Nf3 Nf6 Bf4 e6 e3', [
  ['d5', 'Regala {e5} para siempre: ningún peón la cuida.', 'They give up {e5} for good: no pawn guards it.', 'd5e4'],
  ['Bd3', 'Y luego {Ne5}, que nadie podrá echar.', 'And then {Ne5}, which nobody can kick.', 'f3e5'],
])
S('f5-g6', 2, 'otras', 'La Holandesa y {g6}', 'The Dutch and {g6}', 'd4 f5 Nf3 Nf6 Bf4', [
  ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
  ['e3', 'La pirámide.', 'The pyramid.', 'e3d4'],
  'Bg7',
  ['Be2', 'Contra {g6}, el alfil a {e2}.', 'Against {g6}, the bishop goes to {e2}.', 'e1g1'],
])
S('f5-d6', 3, 'otras', 'La Holandesa y {d6}', 'The Dutch and {d6}', 'd4 f5 Nf3 Nf6 Bf4', [
  ['d6', 'Te quita {e5}.', 'They take {e5} away.', 'd6e5'],
  ['e3', 'La pirámide.', 'The pyramid.', 'e3d4'],
])
S('f5-e6', 3, 'otras', 'La Holandesa con {e6} primero', 'The Dutch with {e6} first', 'd4 f5 Nf3', [
  ['e6', 'Otro orden.', 'Another order.', 'f8b4'],
  ['Bf4', 'Los mismos pasos.', 'The same steps.', 'f4e5'],
])
S('nc6-e5', 2, 'otras', '{Nc6} y avanza {e5}: error', '{Nc6} and pushes {e5}: a mistake', '', [
  'd4',
  ['Nc6', 'Ataca {d4}.', 'They hit {d4}.', 'c6d4'],
  ['Nf3', 'Lo defiendes.', 'You defend it.', 'f3d4'],
  ['e5', 'Avanza de golpe.', 'They push at once.', 'e5d4'],
  ['dxe5', 'Tomas.', 'You take.', 'e5f6'],
  ['Nxe5', 'Come sin mirar.', 'They take without looking.'],
  ['Nxe5', 'Un caballo gratis: nadie lo defendía.', 'A free knight: nobody was defending it.', 'e5f7'],
], { mistake: 3 })
S('nc6-d6', 3, 'otras', '{Nc6} y {d6}', '{Nc6} and {d6}', 'd4 Nc6 Nf3', [
  ['e6', 'Tranquilo.', 'Quiet.', 'f8b4'],
  ['Bf4', 'Los mismos pasos.', 'The same steps.', 'f4c7'],
])

// ── 1…e5 (Englund) y 1…c5 (Benoni) ──
S('eg-qb4', 1, 'golpes', 'El gambito Englund y su trampa: error', 'The Englund Gambit and its trap: a mistake', '', [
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
S('eg-qb4-qe7', 2, 'golpes', 'Englund: la dama se vuelve', 'Englund: the queen goes back', 'EG Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2', [
  ['Qe7', 'Se vuelve con el rabo entre las piernas.', 'It goes home empty-handed.', 'e7e5'],
  ['Nc3', 'Peón de más, y {Nd5} amenaza la dama.', 'A pawn up, and {Nd5} threatens the queen.', 'c3d5'],
])
S('eg-nc6-d6', 1, 'golpes', 'Englund con {d6}', 'Englund with {d6}', 'EG Nc6 Nf3', [
  ['d6', 'Quiere sacar piezas a cambio del peón.', 'They want quick development for the pawn.', 'd6e5'],
  ['exd6', 'Toma: peón de más, sin líos.', 'Take: a pawn up, no fuss.', 'd6c7'],
  'Bxd6',
  ['Nc3', 'Saca piezas y enroca pronto.', 'Bring your pieces out and castle soon.', 'c3d5'],
])
S('eg-nc6-bc5', 2, 'golpes', 'Englund con {Bc5}: error', 'Englund with {Bc5}: a mistake', 'EG Nc6 Nf3', [
  ['Bc5', 'Mira a {f2}.', 'It eyes {f2}.', 'c5f2'],
  ['Nc3', 'El peón sigue siendo tuyo y sacas piezas.', 'The pawn is still yours, and you develop.', 'c3d5'],
], bad)
S('eg-nc6-f6', 3, 'golpes', 'Englund: {Nc6} y {f6}', 'Englund: {Nc6} and {f6}', 'EG Nc6 Nf3', [
  ['f6', 'Ofrece otro cambio y destapa a su rey.', 'They offer another trade and expose the king.', 'f6e5'],
  ['Bf4', 'Mantienes el peón.', 'You keep the pawn.', 'f4e5'],
])
S('eg-nc6-nge7', 3, 'golpes', 'Englund con {Nge7}: error', 'Englund with {Nge7}: a mistake', 'EG Nc6 Nf3', [
  ['Nge7', 'Va a {g6}, contra {e5}.', 'It heads for {g6}, against {e5}.', 'e7g6'],
  ['Nc3', 'Sacas pieza: sigues con el peón de más.', 'You develop: you are still a pawn up.', 'c3d5'],
], bad)
S('eg-d6', 1, 'golpes', '{e5} y ofrece otro peón con {d6}', '{e5} and offers another pawn with {d6}', 'EG', [
  ['d6', 'Quiere abrir líneas.', 'They want open lines.', 'd6e5'],
  ['Nf3', 'Sacas pieza y defiendes.', 'You develop and defend.', 'f3e5'],
  'Nc6',
  ['exd6', 'Peón de más y nada que temer.', 'A pawn up and nothing to fear.', 'd6c7'],
])
S('eg-d6-dxe5', 2, 'golpes', '{e5}, {d6} y recupera el peón: error', '{e5}, {d6} and takes the pawn back: a mistake', 'EG d6 Nf3', [
  ['dxe5', 'Cree que lo recupera.', 'They think they win it back.', 'e5d4'],
  ['Qxd8+', 'Cambias damas: su rey se queda en medio.', 'You trade queens: their king is stuck in the middle.', 'd8e8'],
  'Kxd8',
  ['Nxe5', 'Y el peón vuelve a ser tuyo, con {f7} atacado.', 'And the pawn is yours again, with {f7} hit.', 'e5f7'],
], bad)
S('eg-d6-bg4', 2, 'golpes', '{e5}, {d6} y clava', '{e5}, {d6} and pins', 'EG d6 Nf3', [
  ['Bg4', 'Clava el caballo.', 'They pin the knight.', 'g4f3'],
  ['Bg5', 'Atacas la dama. Si {f6}, abre más a su rey.', 'You hit the queen. After {f6}, their king opens up more.', 'g5d8'],
])
S('eg-bc5', 2, 'golpes', '{e5} y alfil a {c5}: error', '{e5} and bishop to {c5}: a mistake', 'EG', [
  ['Bc5', 'Mira a {f2}.', 'It eyes {f2}.', 'c5f2'],
  ['Nf3', 'Sacas pieza y guardas el peón.', 'You develop and keep the pawn.', 'f3e5'],
], bad)
S('eg-f6', 2, 'golpes', '{e5} y {f6}', '{e5} and {f6}', 'EG', [
  ['f6', 'Ofrece otro cambio.', 'They offer another trade.', 'f6e5'],
  ['Nf3', 'Sacas pieza.', 'You develop.', 'f3e5'],
  'fxe5',
  ['Nxe5', 'Peón de más, y su rey se ha quedado sin pared.', 'A pawn up, and their king has lost its wall.'],
])
S('be-e5', 1, 'golpes', 'La Benoni: {c5} y {e5}: error', 'The Benoni: {c5} and {e5}: a mistake', '', [
  'd4',
  ['c5', 'Golpea {d4} desde el lado.', 'They hit {d4} from the side.', 'c5d4'],
  ['d5', 'Avanza: ganas sitio. Aquí no juegas el Londres.', 'Push: you gain space. No London here.', 'd5c6'],
  ['e5', 'Cierra, y su alfil de {f8} se queda sin vida.', 'They close, and the {f8} bishop has no future.', 'e5d4'],
  ['e4', 'Todo el centro es tuyo.', 'The whole centre is yours.', 'e4f5'],
  'd6',
  ['Nc3', 'Sacas pieza.', 'You develop.', 'c3b5'],
  'Be7',
  ['Nf3', 'Con calma: {Be2}, enroque y {a4}.', 'No rush: {Be2}, castling and {a4}.', 'f1e2'],
], { mistake: 3 })
S('be-d6', 1, 'golpes', 'La Benoni con {d6}', 'The Benoni with {d6}', 'BE', [
  ['d6', 'Frena a tu peón.', 'They stop your pawn.', 'd6e5'],
  ['e4', 'Dos peones en el centro.', 'Two pawns in the centre.', 'e4e5'],
  'Nf6',
  ['Nc3', 'Defiendes {e4}.', 'You defend {e4}.', 'c3e4'],
  'g6',
  ['Nf3', 'Más sitio y piezas fáciles de sacar.', 'More space, and easy development.', 'f3e5'],
])
S('be-d6-g6', 2, 'golpes', 'La Benoni con {d6} y {g6}', 'The Benoni with {d6} and {g6}', 'BE d6 e4', [
  ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
  ['Nc3', 'Sacas pieza.', 'You develop.', 'c3b5'],
])
S('be-e6', 1, 'golpes', 'La Benoni con {e6}', 'The Benoni with {e6}', 'BE', [
  ['e6', 'Ataca {d5}.', 'They hit {d5}.', 'e6d5'],
  ['e4', 'Lo sostienes.', 'You support it.', 'e4d5'],
  ['exd5', 'Cambia.', 'They trade.'],
  ['exd5', 'Tu peón de {d5} les quita sitio.', 'Your {d5} pawn takes their space.', 'd5c6'],
  'd6',
  ['Nf3', 'Y sacas piezas.', 'And you develop.', 'f3g5'],
])
S('be-e6-d6', 2, 'golpes', 'La Benoni con {e6} y {d6}', 'The Benoni with {e6} and {d6}', 'BE e6 e4', [
  ['d6', 'Aguanta la tensión.', 'They keep the tension.', 'd6e5'],
  ['Nc3', 'Refuerzas {d5}.', 'You back up {d5}.', 'c3d5'],
])
S('be-e6-nf6', 3, 'golpes', 'La Benoni con {e6} y {Nf6}', 'The Benoni with {e6} and {Nf6}', 'BE e6 e4', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nc3', 'Lo defiendes.', 'You defend it.', 'c3e4'],
])
S('be-nf6', 1, 'golpes', 'La Benoni con {Nf6}', 'The Benoni with {Nf6}', 'BE', [
  ['Nf6', 'Ataca {d5}.', 'They hit {d5}.', 'f6d5'],
  ['Nc3', 'Lo defiendes y preparas {e4}.', 'You defend it and prepare {e4}.', 'c3e4'],
  'd6',
  ['e4', 'El centro entero.', 'The whole centre.', 'e4e5'],
])
S('be-nf6-g6', 2, 'golpes', 'La Benoni con {Nf6} y {g6}', 'The Benoni with {Nf6} and {g6}', 'BE Nf6 Nc3', [
  ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
  ['e4', 'Ocupas el centro.', 'You take the centre.', 'e4e5'],
])
S('be-nf6-e6', 2, 'golpes', 'La Benoni con {Nf6} y {e6}', 'The Benoni with {Nf6} and {e6}', 'BE Nf6 Nc3', [
  ['e6', 'Ataca {d5}.', 'They hit {d5}.', 'e6d5'],
  ['e4', 'Lo sostienes.', 'You support it.', 'e4d5'],
])
S('be-g6', 2, 'golpes', 'La Benoni con {g6}', 'The Benoni with {g6}', 'BE', [
  ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
  ['e4', 'Ocupas el centro.', 'You take the centre.', 'e4e5'],
  'Bg7',
  ['Nf3', 'Sacas pieza y cuidas {e5}.', 'You develop and guard {e5}.', 'f3e5'],
])
S('be-b5', 3, 'golpes', 'La Benoni con {b5}: error', 'The Benoni with {b5}: a mistake', 'BE', [
  ['b5', 'Gana sitio y se olvida de defenderlo.', 'They gain space and forget to defend it.', 'b5c4'],
  ['e4', 'Centro, y tu alfil ataca {b5}.', 'Centre, and your bishop hits {b5}.', 'f1b5'],
], bad)

// ── Planes ──
P('salto', 1, 'El salto a {e5} y a por el rey', 'The jump to {e5}, then the king', 'ATK b6 Ne5', [
  ['f4', 'Sostienes el caballo: ya no lo echa nadie.', 'You support the knight: nobody can kick it.'],
  ['Bh4', 'Clavas al caballo que cuida {h7}.', 'You pin the knight that guards {h7}.'],
  ['Qf3', 'La dama se acerca a su rey.', 'The queen moves towards their king.'],
  ['Qh3', 'Todo mira a {h7}.', 'Everything looks at {h7}.'],
], 'Ahora {Bxf6} quita al defensor, y tu dama entra en {h7}. Si él juega {g6} o {h6}, su rey se queda flojo.', 'Now {Bxf6} removes the guard, and your queen lands on {h7}. If they play {g6} or {h6}, their king gets weak.')
P('columna-h', 1, 'La columna h abierta', 'The open h-file', 'EB Bxg3 hxg3 O-O Bd3', [
  ['Nbd2', 'Todas las piezas fuera, y sin enrocar en corto: tu torre se queda en {h1}.', 'All your pieces out, and no kingside castling: your rook stays on {h1}.'],
  ['g4', 'El peón va a por el caballo de {f6}.', 'The pawn goes for the {f6} knight.'],
  ['g5', 'Lo echas: {h7} pierde a su defensor.', 'You kick it: {h7} loses its defender.'],
  ['Qe2', 'La dama prepara el salto a la columna h.', 'The queen gets ready to swing to the h-file.'],
], 'Alfil, torre y dama contra {h7}. Por eso siempre te conviene que tome él en {g3}.', 'Bishop, rook and queen against {h7}. That is why you always want them to take on {g3}.')
P('ruptura', 2, 'Si cierra con {c4}, rompe con {e4}', 'If they close with {c4}, break with {e4}', 'ATK c4 Bc2', [
  ['O-O', 'Primero el rey: el centro se va a abrir.', 'The king first: the centre is about to open.'],
  ['Re1', 'La torre detrás del peón que va a avanzar.', 'The rook behind the pawn that will push.'],
  ['e4', 'La ruptura. {d4} ya no está atacado, así que nada te frena.', 'The break. {d4} is no longer attacked, so nothing stops you.'],
], 'Cada vez que cierre con {c4}, tu plan es {e4}.', 'Whenever they close with {c4}, your plan is {e4}.')
P('b7', 2, 'Su alfil salió: a por {b7}', 'Their bishop left: go for {b7}', 'BF c6 Nc3 Nbd7 Qb3', [
  ['c5', 'Ganas sitio y encierras a sus piezas. Si cambia damas, abre tu columna a.', 'You gain space and squeeze their pieces. A queen trade opens your a-file.'],
  ['Be2', 'Preparas el enroque.', 'You get ready to castle.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['a4', 'Los peones avanzan donde tienes más sitio.', 'The pawns advance where you have more space.'],
], 'Un alfil que sale pronto deja {b7} solo. Míralo siempre.', 'A bishop that leaves early abandons {b7}. Always check it.')
P('contra-g6', 2, 'Contra {g6}: avanza por la izquierda', 'Against {g6}: advance on the queenside', 'KI Nbd7 O-O', [
  ['c4', 'Sin peón en {d5}, ganas sitio.', 'With no pawn on {d5}, you gain space.'],
  ['Nc3', 'El caballo detrás del peón.', 'The knight behind the pawn.'],
  ['Rc1', 'La torre en la columna que se abrirá.', 'The rook on the file that will open.'],
  ['b4', 'Preparas {c5}.', 'You prepare {c5}.'],
], 'Él atacará por tu rey; tú, por el otro lado. Con {h3} y {Bh2} tu alfil no se pierde nunca.', 'They will attack your king; you, the other side. With {h3} and {Bh2} your bishop is never lost.')
P('columna-e', 2, 'Cambió en {d4}: usa la columna e', 'They traded on {d4}: use the e-file', 'EC cxd4 exd4 Nc6 Nbd2 Bd6 Bg3', [
  ['Bd3', 'Alfil hacia {h7}.', 'Bishop towards {h7}.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Re1', 'La torre en la columna abierta.', 'The rook on the open file.'],
  ['Ne5', 'Y el caballo, a su casa soñada.', 'And the knight, to its dream square.'],
], 'Con {e5} ocupada, él no puede respirar.', 'With {e5} taken, they cannot breathe.')

// ── Lo que no debes hacer ──
V('fxg3', 1, 'Retomar en {g3} con el peón f', 'Taking back on {g3} with the f-pawn', 'EB Bxg3', 'fxg3', 'Ng4', 'Dejas {e3} solo, y su caballo salta encima.', 'You leave {e3} alone, and the knight jumps on it.', 'hxg3', 'Con el peón h, tu torre gana una columna.', 'With the h-pawn, your rook gets a file.')
V('b2', 1, 'Olvidar el peón de {b2}', 'Forgetting the {b2} pawn', 'CC Qb6', 'Bd3', 'Qxb2 Nbd2 c4', 'Se lleva {b2} y encima ataca tu alfil.', 'They grab {b2} and then hit your bishop.', 'Qc1', 'Cuando tu alfil sale de {c1}, mira siempre {b2}.', 'Once your bishop leaves {c1}, always check {b2}.')
V('englund', 1, 'Caer en la trampa del Englund', 'Falling for the Englund trap', 'EG Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2', 'Bc3', 'Bb4', 'Clava tu alfil: pierdes la pieza, y detrás viene mate en {c1}.', 'It pins your bishop: you lose the piece, with mate on {c1} to follow.', 'Nc3', 'El caballo tapa y ataca a la vez.', 'The knight blocks and attacks at once.')
V('e3-antes', 2, 'Cambiar tu alfil por nada', 'Losing your bishop to a knight', 'KI Nh5', 'c3', 'Nxf4 exf4', 'Pierdes tu mejor alfil y tus peones quedan rotos.', 'You lose your best bishop and your pawns are broken.', 'Bh2', 'Para eso jugaste {h3}: el alfil tiene casa.', 'That is why you played {h3}: the bishop has a home.')

// ── Partidas ──
const trap = { bad: true, ask: true }
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('sZ8LzCmr', source('sZ8LzCmr'),
  'd4 Nf6 Bf4 e6 e3 d5 Nf3 c5 c3 Nc6 Nbd2 Be7 Bd3 Nh5 Be5 f6 Bg3 g6 Qe2 Bd7 dxc5 Bxc5 e4 Nxg3 hxg3 dxe4 Bxe4 Kf7 O-O-O Qc7 Nc4 Rad8 Qd2 Bc8 Qh6 Rxd1+ Rxd1 Kg8 g4 Bxf2 Bxc6 bxc6 g5 Qf4+ Kb1 Qxc4 gxf6',
  'Magnus Carlsen', 'Yuriy Kryvoruchko', ['Riad', 'Riyadh'], 2017, '1-0', ['Partida relámpago del Mundial. La columna h abierta decide.', 'A World Blitz game. The open h-file decides it.'], [
    [13, 'Otro orden, y la misma posición de la guía.', 'Another order, and the same position as the guide.', 'd3h7'],
    [15, 'El alfil perseguido se va a {e5}: provoca {f6}.', 'The chased bishop goes to {e5}: it provokes {f6}.', 'e5g7'],
    [23, 'La ruptura {e4}, con su rey todavía en medio.', 'The {e4} break, with their king still in the middle.', 'e4d5'],
    [25, 'Con el peón h, claro. La torre despierta.', 'With the h-pawn, of course. The rook wakes up.', 'h1h7'],
    [29, 'Carlsen enroca en largo: las dos torres atacan.', 'Carlsen castles long: both rooks attack.', 'h1h7'],
    [35, 'La dama entra por las casillas negras.', 'The queen comes in on the dark squares.', 'h6h7'],
    [43, 'El peón va a abrir lo que queda.', 'The pawn is about to open what is left.', 'g5f6'],
    [46, 'Se come el caballo y olvida a su rey. ¿Cómo acabas?', 'He takes the knight and forgets his king. How do you finish?', trap],
    [47, 'Amenaza mate en {g7} y no hay defensa. Las negras se rindieron.', 'It threatens mate on {g7} and there is no defence. Black resigned.', 'h6g7'],
  ])
J('oQhNQhXs', source('oQhNQhXs'),
  'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bb5 Bxg3 hxg3 Qb6 a4 h6 O-O Ne7 Qb3 Qc7 a5 Bd7 Be2 Ng6 Qa3 c4 b3 cxb3 Nxb3 Ne4 Rfc1 Bc6 c4 dxc4 Rxc4 Qd8 Nc5 Nd6 Rc2 Bd5 Bd3 b6 e4 bxc5 exd5 exd5 dxc5 Ne4 c6 Qc7 Qb3 Rfd8 Qb7 Rac8 Rb1 Qxa5 c7 Rf8 Qb5 Qa3 Qxd5 Nc3 Rxc3 Qxc3 Bxg6 Rxc7 Ne5 Qc5 Bxf7+ Rfxf7 Rb8+',
  'Magnus Carlsen', 'Fabiano Caruana', ['París', 'Paris'], 2017, '1-0', ['Partida relámpago. Carlsen juega el Londres por el otro lado: un peón llega casi a coronar.', 'A blitz game. Carlsen plays the London on the other wing: a pawn nearly queens.'], [
    [13, 'La posición principal de la guía.', 'The guide’s main position.', 'g3d6'],
    [17, 'Toma con el peón h, como siempre.', 'He takes with the h-pawn, as always.', 'h1h7'],
    [30, 'Cierra con {c4}. ¿Qué haces con la punta?', 'He closes with {c4}. What do you do about the tip?', { ask: true }],
    [31, 'Atacarla. Ya conoces la idea.', 'Hit it. You already know the idea.', 'b3c4'],
    [37, 'El centro se abre y las torres mandan en la columna c.', 'The centre opens and the rooks rule the c-file.', 'c4d5'],
    [46, 'Ataca tu caballo. Hay algo mejor que irse.', 'He hits your knight. There is something better than leaving.', trap],
    [47, 'Contraataque: el alfil de {d5} también está atacado.', 'A counter-attack: the {d5} bishop is hit too.', 'e4d5'],
    [53, 'El peón avanza: ya está a dos pasos de coronar.', 'The pawn runs: two steps from becoming a queen.'],
    [60, 'Come un peón y suelta el freno. ¿Cómo sigues?', 'He grabs a pawn and lets go of the brake. How do you go on?', trap],
    [61, 'A un paso de coronar: sus torres quedan atadas.', 'One step from queening: his rooks are tied down.', 'c7d8'],
    [71, 'El salto a {e5}, también al final.', 'The {e5} jump, even at the end.', 'e5f7'],
    [75, 'Jaque, y no queda defensa. Caruana se rindió.', 'Check, and there is no defence left. Caruana resigned.', 'b8g8'],
  ])
J('igoizkyc', source('igoizkyc'),
  'd4 Nf6 Nf3 g6 Bf4 Bg7 e3 O-O Be2 d6 O-O Nh5 Bg5 h6 Bh4 g5 Nfd2 Nf6 Bg3 Nc6 Nc3 e5 dxe5 Nxe5 f4 Neg4 Rf3 Re8 Nf1 Nh5 Be1 f5 Bc4+ Be6 Bxe6+ Rxe6 h3 Ngf6 fxg5 hxg5 Rxf5 Bh6 g4 Ng7 Rf3 Qd7 Ng3 Rae8 Bf2 Qc6 e4 Nd7 Nd5',
  'Magnus Carlsen', 'Ian Nepomniachtchi', ['torneo por internet', 'online tournament'], 2020, '1-0', ['Contra {g6}. Él persigue tu alfil y acaba con el rey al aire.', 'Against {g6}. He chases your bishop and ends up with an open king.'], [
    [9, 'Contra {g6}, el alfil a {e2}, como en la guía.', 'Against {g6}, the bishop goes to {e2}, as in the guide.', 'e1g1'],
    [12, 'No jugó {h3}, y su alfil es perseguido.', 'He skipped {h3}, and his bishop is chased.', 'h5f4'],
    [17, 'Un truco: el alfil de {e2} ataca ahora al caballo de {h5}.', 'A trick: the {e2} bishop now hits the {h5} knight.', 'e2h5'],
    [19, 'Alfil a salvo, y los peones negros ya no tapan a su rey.', 'The bishop is safe, and Black’s pawns no longer cover the king.'],
    [36, 'Su caballo de {g4} está lejos de casa. ¿Qué haces?', 'His {g4} knight is far from home. What do you do?', { ask: true }],
    [37, 'Echarlo. El peón de {f5} se queda sin apoyo.', 'Kick it. The {f5} pawn loses its support.', 'h3g4'],
    [40, 'Retoma. ¿Ves el peón suelto?', 'He takes back. Do you see the loose pawn?', { ask: true }],
    [41, 'La torre entra en {f5}: peón de más.', 'The rook lands on {f5}: a pawn up.', 'f5g5'],
    [50, 'La dama mira a tu torre de {f3}. ¿Cómo tapas y ganas centro?', 'The queen eyes your {f3} rook. How do you block and win the centre?', trap],
    [51, 'Con {e4}: todo defendido.', 'With {e4}: everything is defended.', 'e4f5'],
    [53, 'Y el caballo, al centro. Nepomniachtchi se rindió.', 'And the knight lands in the centre. Nepomniachtchi resigned.', 'd5c7'],
  ])

save(
  {
    id: 'londres', eco: 'D02', color: 'white', start: 'N', reachFrom: 1,
    starts: ['D Nc6 Bf4', 'D e6 Bf4', 'D Bf5 Bf4', 'D c6 Bf4', 'I g6 Bf4', 'I e6 Bf4', 'I d6 Bf4'],
    name: ['Sistema Londres', 'London System'],
    lead: ['Alfil a {f4}, pirámide de peones y caballo a {e5}. Los mismos pasos contra casi todo.', 'Bishop to {f4}, a pyramid of pawns and a knight on {e5}. The same steps against almost everything.'],
    honest: ['Es fácil de aprender y difícil de romper. A cambio, no pone problemas enseguida: se gana con el plan, no con trampas.', 'It is easy to learn and hard to break. In return, it sets few early problems: you win with the plan, not with traps.'],
  },
  [['e6', 'La clásica: {d5} y {e6}', 'The classic: {d5} and {e6}'], ['nc6', 'Caballo a {c6}', 'Knight to {c6}'], ['bf5', 'Saca pronto el alfil', 'Brings the bishop early'], ['c5', 'Golpea con {c5}', 'Strikes with {c5}'], ['g6', 'Alfil a {g7}', 'Bishop to {g7}'], ['nf6', 'Caballo a {f6} sin {d5}', 'Knight to {f6} without {d5}'], ['otras', 'Otras primeras jugadas', 'Other first moves'], ['golpes', 'Te golpea enseguida: {e5} y {c5}', 'Hits you at once: {e5} and {c5}']],
)
