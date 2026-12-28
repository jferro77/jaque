// Contra la apertura del Alfil (1.e4 e5 2.Ac4), con negras. node scripts/guides/contra-alfil.mjs
import { maker } from './maker.mjs'
import { forkLines } from './fork.mjs'
const api = maker([
  ['F', 'A Nc3 Nxe4'],
  ['D', 'A d3 Bc5'],
  ['Q', 'A Qf3 Nc6'],
  ['T', 'A Nf3 Nc6'],
  ['A', 'e4 e5 Bc4 Nf6'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── 3.d3 ──
S('principal', 1, 'd3', 'La respuesta, de principio a fin', 'The answer, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['e5', 'Tú también.', 'So do you.', 'e5d4'],
  ['Bc4', 'La apertura del Alfil: apunta a {f7}, el peón que solo defiende tu rey.', 'The Bishop’s Opening: it aims at {f7}, the pawn only your king defends.', 'c4f7'],
  ['Nf6', 'Sacas pieza y atacas {e4}. Así le toca defenderse.', 'You develop and hit {e4}. Now they are the one defending.', 'f6e4'],
  ['d3', 'Lo más jugado: defiende {e4} con calma.', 'The most common move: it calmly defends {e4}.', 'd3e4'],
  ['Bc5', 'Lo mismo que él: tu alfil apunta a {f2}.', 'Just like theirs: your bishop aims at {f2}.', 'c5f2'],
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['d6', 'Lo defiendes y abres paso al otro alfil.', 'You defend it and open the way for the other bishop.', 'd6e5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['O-O', 'El tuyo también.', 'Yours too.'],
  ['c3', 'Prepara {d4} para echar a tu alfil.', 'They prepare {d4} to kick your bishop.', 'c3d4'],
  ['c6', 'La misma idea: preparas {d5}.', 'The same idea: you prepare {d5}.', 'c6d5'],
  ['Re1', 'Refuerza {e4}.', 'More support for {e4}.', 'e1e4'],
  ['Bb6', 'Te apartas antes de que te ataquen. Sigues mirando a {f2}.', 'You step back before you get hit. It still eyes {f2}.', 'b6f2'],
])
S('d3-h3', 1, 'd3', '{d3} y el peón a {h3}', '{d3} and the pawn to {h3}', 'D', [
  ['h3', 'No quiere nada tuyo en {g4}. Pero pierde un turno.', 'They want nothing on {g4}. But it costs a move.', 'h3g4'],
  ['O-O', 'Tú lo usas: rey a salvo.', 'You use it: king safe.'],
  ['Nf3', 'Ahora sí ataca {e5}.', 'Now they hit {e5}.', 'f3e5'],
  ['d6', 'Como siempre: defiendes y abres paso.', 'As always: you defend and open the way.', 'd6e5'],
  'O-O',
  ['c6', 'Y a preparar {d5}.', 'And you prepare {d5}.', 'c6d5'],
])
S('d3-bg5', 1, 'd3', '{d3} y clava con {Bg5}', '{d3} and the {Bg5} pin', 'D', [
  ['Bg5', 'Clava tu caballo a la dama.', 'They pin your knight to the queen.', 'g5f6'],
  ['h6', 'Le preguntas: ¿cambias o te vas?', 'You ask: trade or leave?', 'h6g5'],
  ['Bh4', 'Mantiene la clavada.', 'They keep the pin.', 'h4f6'],
  ['d6', 'Defiendes {e5}. No enroques todavía.', 'You defend {e5}. Do not castle yet.', 'd6e5'],
  ['Nf3', 'Otra pieza.', 'Another piece.'],
  ['g5', 'Como no has enrocado, puedes: se acabó la clavada.', 'You have not castled, so you can: no more pin.', 'g5h4'],
  ['Bg3', 'Se aparta.', 'It steps back.'],
  ['Nc6', 'Sacas pieza. Tu rey puede ir al otro lado.', 'You develop. Your king can go to the other side.', 'c6d4'],
])
S('bg5-bxf6', 1, 'd3', '{Bg5} y cambia en {f6}', '{Bg5} and a trade on {f6}', 'D Bg5 h6', [
  ['Bxf6', 'Te da su alfil.', 'They give you the bishop.'],
  ['Qxf6', '¡Amenazas mate en {f2}! Dama y alfil juntos.', 'You threaten mate on {f2}! Queen and bishop together.', 'f6f2'],
  ['Nf3', 'Lo ve y tapa.', 'They see it and block.'],
  ['d6', 'Defiendes {e5}. Tienes los dos alfiles.', 'You defend {e5}. You have both bishops.', 'd6e5'],
  'O-O',
  ['O-O', 'Rey a salvo. Estás muy cómodo.', 'King safe. You are very comfortable.'],
])
S('bg5-mate', 1, 'd3', 'Cambia en {f6} y no ve el mate', 'Trades on {f6} and misses the mate', 'D Bg5 h6 Bxf6 Qxf6', [
  ['Nc3', 'Saca pieza sin mirar {f2}.', 'They develop without looking at {f2}.'],
  ['Qxf2#', '¡Mate! El alfil protege a la dama.', 'Checkmate! The bishop protects the queen.', 'c5f2'],
], bad)
S('bg5-nxg5', 2, 'd3', '{Bg5} y da el caballo en {g5}: error', '{Bg5} and a knight given on {g5}: a mistake', 'D Bg5 h6 Bh4 d6 Nf3 g5', [
  ['Nxg5', 'Da un caballo por dos peones para mantener la clavada.', 'They give a knight for two pawns to keep the pin.', 'g5f7'],
  ['hxg5', 'Lo tomas sin miedo.', 'You take it without fear.'],
  ['Bxg5', 'Vuelve a clavar.', 'The pin is back.', 'g5f6'],
  ['Rg8', 'La torre ataca al alfil. Tienes un caballo por dos peones.', 'The rook hits the bishop. You have a knight for two pawns.', 'g8g5'],
], bad)
S('d3-nc3', 1, 'd3', '{d3} y el caballo a {c3}', '{d3} and the knight to {c3}', 'D', [
  ['Nc3', 'Mira a {d5}.', 'It eyes {d5}.', 'c3d5'],
  ['c6', 'Le quitas {d5} y preparas tu propio {d5}.', 'You take {d5} away and prepare your own {d5}.', 'c6d5'],
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['d6', 'Lo de siempre.', 'The usual move.', 'd6e5'],
  'O-O',
  ['O-O', 'Todo en su sitio.', 'Everything in place.'],
])
S('d3-ng5', 1, 'd3', '{d3} y salta a {g5}', '{d3} and a jump to {g5}', 'D Nf3 d6', [
  ['Ng5', 'Caballo y alfil contra {f7}.', 'Knight and bishop against {f7}.', 'g5f7'],
  ['O-O', 'La torre defiende {f7}. No hace falta más.', 'The rook defends {f7}. Nothing else is needed.', 'f8f7'],
  'O-O',
  ['h6', 'Ahora echas al caballo.', 'Now you kick the knight.', 'h6g5'],
  ['Nf3', 'Ha perdido dos turnos.', 'It has lost two moves.'],
  ['c6', 'Y tú, a preparar {d5}.', 'And you prepare {d5}.', 'c6d5'],
])
S('ng5-nxf7', 2, 'd3', 'Salta a {g5} y come en {f7}: error', 'Jumps to {g5} and takes on {f7}: a mistake', 'D Nf3 d6 Ng5 O-O', [
  ['Nxf7', 'Da caballo y alfil por torre y peón.', 'They give knight and bishop for rook and pawn.'],
  ['Rxf7', 'Tomas.', 'You take.'],
  'Bxf7+',
  ['Kxf7', 'Tus piezas ya juegan y las suyas están en casa. Ganas tú con el cambio.', 'Your pieces are playing and theirs are at home. The trade favours you.'],
], bad)
S('nf3-nc3', 2, 'd3', '{Nf3} y {Nc3}', '{Nf3} and {Nc3}', 'D Nf3 d6', [
  ['Nc3', 'Mira a {d5}.', 'It eyes {d5}.', 'c3d5'],
  ['c6', 'Le cierras {d5}.', 'You shut {d5}.', 'c6d5'],
  'O-O',
  ['O-O', 'Rey a salvo. Después, {d5}.', 'King safe. Next, {d5}.'],
])
S('nf3-bg5', 2, 'd3', '{Nf3} y clava con {Bg5}', '{Nf3} and the {Bg5} pin', 'D Nf3 d6', [
  ['Bg5', 'La clavada, un turno después.', 'The pin, one move later.', 'g5f6'],
  ['h6', 'La misma pregunta.', 'The same question.', 'h6g5'],
  ['Bh4', 'La mantiene.', 'They keep it.', 'h4f6'],
  ['g5', 'Y la misma respuesta, porque aún no has enrocado.', 'And the same answer, because you have not castled yet.', 'g5h4'],
  'Bg3',
  ['Nc6', 'Pieza nueva. Tu rey puede ir al otro lado.', 'A new piece. Your king can go to the other side.', 'c6d4'],
])
S('oo-bg5', 3, 'd3', 'Enrocáis los dos y clava con {Bg5}', 'Both castle, then the {Bg5} pin', 'D Nf3 d6 O-O O-O', [
  ['Bg5', 'Ahora la clavada molesta más.', 'Now the pin is more annoying.', 'g5f6'],
  ['h6', 'Pregunta.', 'You ask.', 'h6g5'],
  ['Bh4', 'La mantiene.', 'They keep it.', 'h4f6'],
  ['c6', 'Con calma: {Nbd7} defenderá el caballo. Aquí {g5} abriría a tu rey.', 'Calmly: {Nbd7} will defend the knight. Here {g5} would open your king.', 'c6d5'],
])
S('nf3-h3', 2, 'd3', '{Nf3} y {h3}', '{Nf3} and {h3}', 'D Nf3 d6', [
  ['h3', 'Evita {Bg4}.', 'It stops {Bg4}.', 'h3g4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['c6', 'Y a por {d5}.', 'And {d5} is next.', 'c6d5'],
])
S('nf3-c3', 2, 'd3', '{Nf3} y {c3}', '{Nf3} and {c3}', 'D Nf3 d6', [
  ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
  ['O-O', 'Primero el rey.', 'The king first.'],
  'O-O',
  ['c6', 'Llegas a la línea principal.', 'You reach the main line.', 'c6d5'],
])
S('nc3-bg5', 3, 'd3', '{Nc3} y clava con {Bg5}', '{Nc3} and the {Bg5} pin', 'D Nc3 c6', [
  ['Bg5', 'Clava el caballo.', 'They pin the knight.', 'g5f6'],
  ['h6', 'La pregunta de siempre.', 'The usual question.', 'h6g5'],
  'Bh4',
  ['d6', 'Sin enrocar: guardas {g5} para cuando haga falta.', 'No castling yet: you keep {g5} for when you need it.', 'd6e5'],
])
S('nc3-f4', 3, 'd3', '{Nc3} y ataca con {f4}', '{Nc3} and an attack with {f4}', 'D Nc3 c6', [
  ['f4', 'Quiere abrir la columna f.', 'They want to open the f-file.', 'f4e5'],
  ['d6', 'Sostienes {e5}.', 'You hold {e5}.', 'd6e5'],
  'Nf3',
  ['O-O', 'Tú enrocas. Él no puede: tu alfil manda en {g1}.', 'You castle. They cannot: your bishop rules {g1}.', 'c5g1'],
])
S('d3-be3', 2, 'd3', '{d3} y ofrece alfiles con {Be3}', '{d3} and offers bishops with {Be3}', 'D', [
  ['Be3', 'Ofrece cambiar tu buen alfil.', 'They offer to trade your good bishop.', 'e3c5'],
  ['Bxe3', 'Cambias: sus peones quedan doblados.', 'You trade: their pawns end up doubled.'],
  'fxe3',
  ['c6', 'Preparas {d5}.', 'You prepare {d5}.', 'c6d5'],
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['d6', 'Lo defiendes, como siempre.', 'You defend it, as always.', 'd6e5'],
])
S('d3-c3', 2, 'd3', '{d3} y prepara {d4} con {c3}', '{d3} and prepares {d4} with {c3}', 'D', [
  ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
  ['O-O', 'Rey a salvo antes de que se abra el centro.', 'King safe before the centre opens.'],
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['d6', 'Lo defiendes.', 'You defend it.', 'd6e5'],
  'O-O',
  ['c6', 'La línea principal otra vez.', 'The main line again.', 'c6d5'],
])
S('c3-d4', 2, 'd3', '{c3} y avanza {d4} muy pronto: error', '{c3} and {d4} too soon: a mistake', 'D c3 O-O', [
  ['d4', 'Quiere el centro, pero {e4} se queda solo.', 'They want the centre, but {e4} is left alone.', 'd4c5'],
  ['exd4', 'Cambias.', 'You trade.'],
  'cxd4',
  ['Bb4+', 'Jaque: no le das tiempo.', 'Check: you give them no time.', 'b4e1'],
  'Bd2',
  ['Bxd2+', 'Cambias, otra vez con jaque.', 'You trade, again with check.'],
  'Nxd2',
  ['Nxe4', 'Peón. Y si toma, {d5} es la horquilla.', 'A pawn. And if they take, {d5} is the fork.', 'e4d2'],
], bad)
S('ne2-oo', 2, 'd3', 'Caballo a {e2} y enroca: error', 'Knight to {e2} and castles: a mistake', 'D', [
  ['Ne2', 'Desde aquí el caballo no vigila {g5} ni {h4}.', 'From here the knight does not guard {g5} or {h4}.'],
  ['Ng4', 'Caballo y alfil contra {f2}.', 'Knight and bishop against {f2}.', 'g4f2'],
  ['O-O', 'Defiende {f2}, pero no basta.', 'It defends {f2}, but that is not enough.', 'f1f2'],
  ['Qh4', 'Llega la dama: amenazas mate en {h2}.', 'The queen arrives: you threaten mate on {h2}.', 'h4h2'],
  ['h3', 'Para el mate.', 'It stops the mate.', 'h3g4'],
  ['Nxf2', 'Atacas su dama, y tu alfil está listo para el jaque.', 'You hit the queen, and your bishop is ready for a check.', 'f2d1'],
  'Rxf2',
  ['Bxf2+', 'Te llevas la torre, con jaque.', 'You take the rook, with check.', 'f2g1'],
], { mistake: 2 })
S('ne2-mate', 3, 'd3', 'Caballo a {e2} y aparta la dama', 'Knight to {e2} and the queen steps aside', 'D Ne2 Ng4 O-O Qh4 h3 Nxf2', [
  ['Qe1', 'Salva la dama, y nada más.', 'It saves the queen, and nothing else.'],
  ['Nxh3+', 'Jaque doble: caballo y alfil. El mate llega enseguida.', 'Double check: knight and bishop. Mate comes soon.', 'c5g1'],
], bad)
S('ne2-d4', 3, 'd3', 'Caballo a {e2} y tapa con {d4}', 'Knight to {e2} and blocks with {d4}', 'D Ne2 Ng4', [
  ['d4', 'La buena: corta el paso a tu alfil.', 'The right one: it cuts your bishop off.', 'd4c5'],
  ['exd4', 'Lo tomas.', 'You take it.'],
  'O-O',
  ['O-O', 'Rey a salvo y peón de más, por ahora.', 'King safe and a pawn up, for now.'],
])
S('d3-f4-exd5', 2, 'd3', '{d3} y {f4}: golpea en {d5}', '{d3} and {f4}: strike on {d5}', 'D', [
  ['f4', 'Ataca {e5}, pero abre el camino hacia su rey.', 'They hit {e5}, but open the road to their own king.', 'f4e5'],
  ['d5', 'Golpeas en el centro atacando el alfil.', 'You strike in the centre, hitting the bishop.', 'd5c4'],
  ['exd5', 'Toma.', 'They take.'],
  ['Ng4', 'Caballo y alfil van a por {f2}.', 'Knight and bishop go for {f2}.', 'g4f2'],
  ['Nf3', 'Saca pieza y deja {f2}.', 'They develop and leave {f2}.'],
  ['O-O', 'Sin prisa: primero tu rey. {Nf2} sigue ahí.', 'No rush: your king first. {Nf2} is still there.', 'g4f2'],
])
S('d3-f4-fxe5', 2, 'd3', '{f4} y come en {e5}: error', '{f4} and takes on {e5}: a mistake', 'D f4 d5', [
  ['fxe5', 'Se come {e5} y olvida su rey.', 'They take {e5} and forget their king.', 'e5f6'],
  ['Nxe4', 'Caballo y alfil entran en {f2}.', 'Knight and bishop crash into {f2}.', 'e4f2'],
], bad)
S('d3-f4-nh3', 3, 'd3', '{f4} y caballo a {h3}: error', '{f4} and knight to {h3}: a mistake', 'D f4 d5 exd5 Ng4', [
  ['Nh3', 'Defiende {f2}, pero deja la diagonal abierta.', 'It defends {f2} but leaves the diagonal open.', 'h3f2'],
  ['Qh4+', 'Jaque: su rey se queda en medio.', 'Check: their king is stuck in the middle.', 'h4e1'],
], bad)
S('d3-f4-bxd5', 3, 'd3', '{f4} y cambia el alfil en {d5}', '{f4} and trades the bishop on {d5}', 'D f4 d5', [
  ['Bxd5', 'Da el alfil.', 'They give up the bishop.'],
  ['Nxd5', 'Cambias.', 'You trade.'],
  'exd5',
  ['Qxd5', 'Dama en el centro y los dos alfiles.', 'Queen in the centre, and both bishops.', 'd5g2'],
])
S('d3-a3', 3, 'd3', '{d3} y el peón a {a3}', '{d3} and the pawn to {a3}', 'D', [
  ['a3', 'Le hace una casita al alfil en {a2}.', 'It makes a home for the bishop on {a2}.'],
  ['O-O', 'Turno gratis: rey a salvo.', 'A free move: king safe.'],
  'Nf3',
  ['d6', 'Lo de siempre.', 'The usual move.', 'd6e5'],
])
S('d3-qf3', 3, 'd3', '{d3} y la dama a {f3}', '{d3} and the queen to {f3}', 'D', [
  ['Qf3', 'Dama y alfil hacia {f7}, pero tu caballo tapa.', 'Queen and bishop towards {f7}, but your knight blocks.', 'f3f6'],
  ['O-O', 'Rey a salvo y torre en {f7}.', 'King safe, and the rook guards {f7}.', 'f8f7'],
  ['Nc3', 'Mira a {d5}.', 'It eyes {d5}.', 'c3d5'],
  ['c6', 'Se la cierras y preparas {b5}.', 'You shut it and prepare {b5}.', 'c6d5'],
])

// ── 3.Nf3 ──
S('t-d3', 1, 'nf3', '{Nf3} y defiende con {d3}', '{Nf3} and {d3} defends', 'A', [
  ['Nf3', 'Ataca {e5} en vez de defender.', 'They hit {e5} instead of defending.', 'f3e5'],
  ['Nc6', 'Lo defiendes sacando pieza. Son los Dos Caballos. Comer en {e4} también vale.', 'You defend it with a new piece: the Two Knights. Taking on {e4} is fine too.', { arrow: 'c6e5', cost: 63 }],
  ['d3', 'Tranquilo.', 'Calm.', 'd3e4'],
  ['Be7', 'Dejas listo el enroque.', 'You get ready to castle.'],
  'O-O',
  ['O-O', 'Rey a salvo. Sigues con {d6}.', 'King safe. {d6} is next.'],
], { also: { 'A Nf3': ['Nxe4'], 'A Nf3 Nc6 d3': ['Bc5'] } })
S('t-ng5', 1, 'nf3', '{Nf3} y salta a {g5}', '{Nf3} and a jump to {g5}', 'T', [
  ['Ng5', 'Dos piezas contra {f7}. Aquí tu alfil no ha salido: no llegas a enrocar.', 'Two pieces against {f7}. Your bishop is still home, so you cannot castle in time.', 'g5f7'],
  ['d5', 'Cortas el camino del alfil.', 'You cut the bishop off.', 'd5c4'],
  ['exd5', 'Toma y ataca tu caballo.', 'They take and hit your knight.', 'd5c6'],
  ['Na5', 'No comas en {d5}: ataca el alfil.', 'Do not take on {d5}: hit the bishop.', 'a5c4'],
  ['Bb5+', 'Jaque para salvarlo.', 'A check to save it.', 'b5e8'],
  ['c6', 'Tapas atacando. Das un peón y ganas turnos.', 'You block with a threat. You give a pawn and gain moves.', 'c6b5'],
  'dxc6', ['bxc6', 'Retomas. El alfil sigue atacado.', 'You take back. The bishop is still hit.', 'c6b5'],
  ['Be2', 'Se retira.', 'It retreats.'],
  ['h6', 'Echas al caballo.', 'You kick the knight.', 'h6g5'],
  'Nf3',
  ['e4', 'Y otra vez. Todo a cambio de un peón.', 'And again. All for one pawn.', 'e4f3'],
])
S('t-nc3', 1, 'nf3', '{Nf3} y {Nc3}: la horquilla', '{Nf3} and {Nc3}: the fork', 'T', [
  ['Nc3', 'Defiende {e4} con el caballo.', 'The knight defends {e4}.', 'c3e4'],
  ['Nxe4', '¡Cómelo igual! Si retoma, viene la horquilla.', 'Take it anyway! If they take back, the fork comes.', 'e4c3'],
  ['Nxe4', 'Retoma.', 'They take back.'],
  ['d5', 'La horquilla: alfil y caballo.', 'The fork: bishop and knight.', 'd5e4'],
  ['Bxd5', 'Da el alfil por el peón.', 'They give the bishop for the pawn.'],
  ['Qxd5', 'Retomas y atacas el caballo.', 'You take back and hit the knight.', 'd5e4'],
  ['Nc3', 'Ataca tu dama. Aquí {g2} está defendido.', 'It hits your queen. Here {g2} is defended.', 'c3d5'],
  ['Qa5', 'Un buen sitio: lejos y con vista a {e5}.', 'A good square: out of reach, with an eye on {e5}.', 'a5e5'],
])
S('t-nc3-bd3', 2, 'nf3', '{Nf3}, {Nc3} y defiende con {Bd3}', '{Nf3}, {Nc3} and {Bd3} defends', 'T Nc3 Nxe4 Nxe4 d5', [
  ['Bd3', 'Lo mejor: defiende el caballo.', 'The best: it defends the knight.', 'd3e4'],
  ['dxe4', 'Recuperas la pieza.', 'You win the piece back.'],
  'Bxe4',
  ['Bd6', 'Defiendes {e5} y vas a enrocar.', 'You defend {e5} and will castle.', 'd6e5'],
])
S('t-ng5-d3', 2, 'nf3', 'Salta a {g5} y guarda el peón con {d3}', 'Jumps to {g5} and plays {d3}', 'T Ng5 d5 exd5 Na5', [
  ['d3', 'Defiende el alfil.', 'They defend the bishop.', 'd3c4'],
  ['h6', 'Echas al caballo.', 'You kick the knight.', 'h6g5'],
  'Nf3',
  ['e4', 'Y otra vez, con el centro para ti.', 'And again, taking over the centre.', 'e4f3'],
])
S('t-ng5-bb3', 3, 'nf3', 'Salta a {g5} y retira el alfil a {b3}', 'Jumps to {g5} and retreats to {b3}', 'T Ng5 d5 exd5 Na5', [
  ['Bb3', 'Se deja cambiar.', 'They let you trade it.'],
  ['Nxb3', 'Su mejor pieza fuera.', 'Their best piece is gone.'],
  'axb3',
  ['h6', 'Y ahora echas al caballo.', 'And now you kick the knight.', 'h6g5'],
])
S('t-oo', 2, 'nf3', '{Nf3} y deja {e4}: enroca', '{Nf3}, castles and leaves {e4}', 'T', [
  ['O-O', 'Deja {e4} sin defensa.', 'They leave {e4} undefended.'],
  ['Nxe4', 'Tómalo.', 'Take it.'],
  ['Re1', 'La torre lo ataca.', 'The rook attacks it.', 'e1e4'],
  ['d5', 'Lo defiendes atacando su alfil.', 'You defend it and hit the bishop.', 'd5c4'],
  ['Bb5', 'Clava tu otro caballo.', 'They pin your other knight.', 'b5c6'],
  ['Bc5', 'Pieza fuera y mirada a {f2}. Conservas el peón.', 'A new piece, eyeing {f2}. You keep the pawn.', 'c5f2'],
])
S('t-oo-d3', 3, 'nf3', '{Nf3}, enroca y echa al caballo con {d3}', '{Nf3}, castles and kicks with {d3}', 'T O-O Nxe4', [
  ['d3', 'Ataca el caballo.', 'They hit the knight.', 'd3e4'],
  ['Nf6', 'Vuelves, con un peón más.', 'You go back, a pawn up.'],
])
S('t-oo-bd5', 3, 'nf3', '{Nf3}, enroca y alfil a {d5}', '{Nf3}, castles and bishop to {d5}', 'T O-O Nxe4', [
  ['Bd5', 'Ataca {e4}.', 'They hit {e4}.', 'd5e4'],
  ['Nf6', 'Vuelves atacando el alfil.', 'You go back and hit the bishop.', 'f6d5'],
  'Bxc6',
  ['dxc6', 'Recuperará {e5}, pero te quedas con los dos alfiles.', 'They will win {e5} back, but you keep both bishops.', 'c8h3'],
])
S('t-oo-nc3', 3, 'nf3', '{Nf3}, enroca y {Nc3}', '{Nf3}, castles and {Nc3}', 'T O-O Nxe4', [
  ['Nc3', 'Ofrece cambiar caballos.', 'They offer to trade knights.', 'c3e4'],
  ['Nxc3', 'Aceptas: vas con un peón más.', 'You accept: you are a pawn up.'],
  'dxc3',
  ['Qe7', 'Defiendes {e5} y {f7}. Después, {d6}.', 'You defend {e5} and {f7}. Next, {d6}.', 'e7e5'],
])
S('t-d4-e5', 2, 'nf3', '{Nf3}, {d4} y avanza {e5}', '{Nf3}, {d4} and the {e5} push', 'T', [
  ['d4', 'Abre el centro.', 'They open the centre.', 'd4e5'],
  ['exd4', 'Tomas.', 'You take.'],
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['d5', 'No huyas: ataca tú. El alfil también cuelga.', 'Do not run: hit back. Their bishop hangs too.', 'd5c4'],
  ['Bb5', 'Salva el alfil y clava tu caballo.', 'It saves the bishop and pins your knight.', 'b5c6'],
  ['Ne4', 'Y tú salvas el tuyo, en el centro.', 'And you save yours, in the centre.', 'e4f2'],
])
S('t-d4-oo', 3, 'nf3', '{Nf3}, {d4} y enroca', '{Nf3}, {d4} and castles', 'T d4 exd4', [
  ['O-O', 'Deja {e4} para ganar tiempo.', 'They leave {e4} to gain time.'],
  ['Nxe4', 'Lo tomas.', 'You take it.'],
  'Re1',
  ['d5', 'Lo defiendes atacando el alfil.', 'You defend it and hit the bishop.', 'd5c4'],
])
S('t-d4-nxd4', 3, 'nf3', '{Nf3}, {d4} y retoma con el caballo', '{Nf3}, {d4} and the knight takes back', 'T d4 exd4', [
  ['Nxd4', 'Recupera el peón, pero {e4} está solo.', 'They win the pawn back, but {e4} is alone.', 'd4c6'],
  ['Nxe4', 'Peón de más.', 'A pawn up.', 'e4f2'],
])

// ── 3.Nc3 ──
api.n('A Nc3', 'Defiende {e4} con el caballo. Parece bien defendido… pero no.', 'The knight defends {e4}. It looks well defended, but it is not.', 'c3e4')
api.n('F', '¡Cómelo! Si retoma, tu peón atacará dos piezas a la vez.', 'Take it! If they take back, your pawn will hit two pieces at once.', 'e4c3')
forkLines(api, 'nc3', true)

// ── 3.Qf3 ──
S('qf3-c3', 1, 'qf3', 'Dama a {f3} y {c3}', 'Queen to {f3} and {c3}', 'A', [
  ['Qf3', 'Dama y alfil hacia {f7}. Pero la dama le quita el sitio a su caballo.', 'Queen and bishop towards {f7}. But the queen takes the knight’s square.', 'f3f6'],
  ['Nc6', 'Miras a {d4}: desde ahí atacarías la dama y {c2}.', 'You eye {d4}: from there you would hit the queen and {c2}.', 'c6d4'],
  ['c3', 'Te cierra {d4}.', 'They shut {d4}.', 'c3d4'],
  ['Na5', 'Sin {d4}, vas a por el alfil.', 'No {d4}? Then go for the bishop.', 'a5c4'],
  ['Bb5', 'Lo aparta.', 'It steps away.'],
  ['a6', 'Lo persigues.', 'You chase it.', 'a6b5'],
  'Ba4',
  ['b5', 'Otra vez.', 'Again.', 'b5a4'],
  'Bc2',
  ['d5', 'Tres turnos ganados: ahora el centro es tuyo.', 'Three moves gained: now the centre is yours.', 'd5e4'],
])
S('qf3-d3', 1, 'qf3', 'Dama a {f3} y {d3}: error', 'Queen to {f3} and {d3}: a mistake', 'Q', [
  ['d3', 'Defiende {e4}, pero deja {d4} libre.', 'They defend {e4} but leave {d4} free.', 'd3e4'],
  ['Nd4', 'Atacas la dama y {c2} a la vez.', 'You hit the queen and {c2} at once.', 'd4f3'],
  ['Qd1', 'A casa, para cuidar {c2}.', 'Back home, to guard {c2}.', 'd1c2'],
  ['d5', 'Y ahora, el centro. Su única pieza fuera, atacada.', 'And now the centre. Their only piece out is under attack.', 'd5c4'],
  ['exd5', 'Toma.', 'They take.'],
  ['b5', 'El alfil casi no tiene adónde ir.', 'The bishop has almost nowhere to go.', 'b5c4'],
], bad)
S('qf3-ne2', 1, 'qf3', 'Dama a {f3} y caballo a {e2}', 'Queen to {f3} and knight to {e2}', 'Q', [
  ['Ne2', 'Vigila {d4}.', 'It guards {d4}.', 'e2d4'],
  ['Na5', 'Entonces, a por el alfil.', 'Then go for the bishop.', 'a5c4'],
  ['d3', 'Se deja cambiar.', 'They let you trade it.', 'd3c4'],
  ['Nxc4', 'Tienes los dos alfiles.', 'You have both bishops.'],
  'dxc4',
  ['d6', 'Firme: {e5} defendido y paso libre a tus alfiles.', 'Solid: {e5} is defended and your bishops have room.', 'd6e5'],
])
S('qf3-c3-be2', 2, 'qf3', 'Dama a {f3}, {c3} y alfil a {e2}', 'Queen to {f3}, {c3} and bishop to {e2}', 'Q c3 Na5', [
  ['Be2', 'Se retira.', 'It retreats.'],
  ['d5', 'Golpeas {e4}: detrás está la dama.', 'You hit {e4}, right in front of the queen.', 'd5e4'],
])
S('qf3-c3-bb3', 3, 'qf3', 'Dama a {f3}, {c3} y alfil a {b3}: error', 'Queen to {f3}, {c3} and bishop to {b3}: a mistake', 'Q c3 Na5', [
  ['Bb3', 'Se deja cambiar.', 'They let you trade it.'],
  ['Nxb3', 'Su mejor pieza fuera.', 'Their best piece is gone.'],
  'axb3',
  ['d5', 'Y el centro es tuyo.', 'And the centre is yours.', 'd5e4'],
], bad)
S('qf3-c3-bd3', 3, 'qf3', 'Dama a {f3}, {c3} y alfil a {d3}: error', 'Queen to {f3}, {c3} and bishop to {d3}: a mistake', 'Q c3 Na5', [
  ['Bd3', 'Tapa su propio peón d.', 'It blocks its own d-pawn.'],
  ['d5', 'Golpeas {e4}.', 'You hit {e4}.', 'd5e4'],
], bad)
S('qf3-nc3', 2, 'qf3', 'Dama a {f3} y {Nc3}', 'Queen to {f3} and {Nc3}', 'Q', [
  ['Nc3', 'Saca pieza y olvida {d4}.', 'They develop and forget {d4}.'],
  ['Nd4', 'Dama y {c2} atacadas.', 'You hit the queen and {c2}.', 'd4f3'],
  ['Qd1', 'A casa.', 'Back home.', 'd1c2'],
  ['Nxe4', 'El truco de siempre: {e4} parece defendido.', 'The usual trick: {e4} only looks defended.', 'e4c3'],
  'Nxe4',
  ['d5', 'La horquilla. Recuperas la pieza con el centro.', 'The fork. You win the piece back and take the centre.', 'd5e4'],
])
S('qf3-nc3-qd3', 3, 'qf3', 'Dama a {f3}, {Nc3} y dama a {d3}', 'Queen to {f3}, {Nc3} and queen to {d3}', 'Q Nc3 Nd4', [
  ['Qd3', 'Defiende {c2}, pero la dama estorba.', 'It guards {c2}, but the queen is in the way.', 'd3c2'],
  ['c6', 'Preparas {d5} y {b5}.', 'You prepare {d5} and {b5}.', 'c6d5'],
])
S('qf3-nc3-qg3', 3, 'qf3', 'Dama a {f3}, {Nc3} y dama a {g3}: error', 'Queen to {f3}, {Nc3} and queen to {g3}: a mistake', 'Q Nc3 Nd4', [
  ['Qg3', 'Ataca {e5} y olvida {c2}.', 'It hits {e5} and forgets {c2}.', 'g3e5'],
  ['Nxc2+', 'Jaque al rey, y la torre detrás.', 'Check to the king, with the rook next.', 'c2a1'],
  'Kd1',
  ['Nxa1', 'Torre entera.', 'A whole rook.'],
], bad)
S('qf3-nh3', 3, 'qf3', 'Dama a {f3} y caballo a {h3}: error', 'Queen to {f3} and knight to {h3}: a mistake', 'Q', [
  ['Nh3', 'Prepara {Ng5}, pero deja {d4}.', 'They prepare {Ng5} but leave {d4}.', 'h3g5'],
  ['Nd4', 'Dama y {c2}.', 'The queen and {c2}.', 'd4f3'],
  ['Qd3', 'Defiende {c2} y ataca tu caballo.', 'It guards {c2} and hits your knight.', 'd3d4'],
  ['d5', 'Abres paso a tu alfil: mira a {h3}. Y el suyo, atacado.', 'You open the way for your bishop, towards {h3}. And theirs is hit.', 'd5c4'],
], bad)
S('qf3-g4', 3, 'qf3', 'Dama a {f3} y ataca con {g4}: error', 'Queen to {f3} and {g4}: a mistake', 'Q', [
  ['g4', 'Quiere echar a tu caballo con {g5}.', 'They want to kick your knight with {g5}.', 'g4g5'],
  ['Nd4', 'Más rápido: dama y {c2}.', 'Faster: the queen and {c2}.', 'd4f3'],
  'Qd1',
  ['d5', 'Atacas el alfil y destapas el tuyo: {g4} también cae.', 'You hit the bishop and open yours: {g4} falls too.', 'c8g4'],
], bad)
S('qf3-qb3', 3, 'qf3', 'Dama a {f3} y otra vez a {b3}: error', 'Queen to {f3}, then again to {b3}: a mistake', 'Q', [
  ['Qb3', 'Amenaza {Bxf7+}.', 'They threaten {Bxf7+}.', 'c4f7'],
  ['Nd4', 'Atacas la dama. Tu ataque vale más.', 'You hit the queen. Your threat is bigger.', 'd4b3'],
  'Bxf7+',
  ['Ke7', 'Te apartas. La dama y el alfil siguen atacados.', 'You step aside. The queen and the bishop are both hit.', 'e7f7'],
  'Qc4',
  ['b5', 'Echas a la dama. Después comes en {f7}.', 'You kick the queen. Then you take on {f7}.', 'b5c4'],
], bad)

// ── 3.d4 ──
S('d4-nf3', 1, 'd4', 'Rompe con {d4} y saca {Nf3}', 'Opens with {d4}, then {Nf3}', 'A', [
  ['d4', 'Abre el centro enseguida.', 'They open the centre at once.', 'd4e5'],
  ['exd4', 'Lo tomas.', 'You take it.'],
  ['Nf3', 'Saca pieza antes de recuperar.', 'They develop before taking back.', 'f3d4'],
  ['Nc6', 'Defiendes {d4} sacando pieza.', 'You defend {d4} with a new piece.', 'c6d4'],
  'O-O',
  ['Nxe4', 'Este también está suelto.', 'This one is loose too.'],
  ['Re1', 'Lo recupera por la columna.', 'They go after it along the file.', 'e1e4'],
  ['d5', 'Lo defiendes atacando el alfil.', 'You defend it and hit the bishop.', 'd5c4'],
])
S('d4-e5', 1, 'd4', '{d4} y avanza {e5}', '{d4} and the {e5} push', 'A d4 exd4', [
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['d5', 'No huyas: tú atacas su alfil.', 'Do not run: you hit their bishop.', 'd5c4'],
  ['Bb3', 'Lo aparta.', 'It steps away.'],
  ['Ne4', 'Y tú, al centro. Conservas el peón.', 'And yours goes to the centre. You keep the pawn.', 'e4f2'],
])
S('d4-exf6', 1, 'd4', '{e5} y come el caballo: error', '{e5} and takes the knight: a mistake', 'A d4 exd4 e5 d5', [
  ['exf6', 'Se lleva tu caballo.', 'They take your knight.', 'f6g7'],
  ['dxc4', 'Y tú su alfil. Te queda un peón de más y su centro ya no está.', 'And you take the bishop. You are a pawn up and their centre is gone.'],
], bad)
S('d4-bb5', 2, 'd4', '{e5} y jaque en {b5}', '{e5} and a check on {b5}', 'A d4 exd4 e5 d5', [
  ['Bb5+', 'Salva el alfil con jaque.', 'It saves the bishop with check.', 'b5e8'],
  ['Bd7', 'Tapas atacando el alfil.', 'You block and hit the bishop.', 'd7b5'],
  ['exf6', 'Se lleva el caballo.', 'They take the knight.', 'f6g7'],
  ['Bxb5', 'Y tú el alfil. Ya no podrá enrocar fácil.', 'And you take the bishop, which now stops them castling.', 'b5f1'],
])
S('d4-e5-qxd4', 3, 'd4', '{e5} y retoma con la dama', '{e5} and the queen takes back', 'A d4 exd4 e5 d5', [
  ['Qxd4', 'Recupera el peón, pero deja el alfil.', 'They win the pawn back but leave the bishop.'],
  ['dxc4', 'Lo comes. Él comerá tu caballo, pero te quedas con los dos alfiles.', 'You take it. They will take your knight, but you keep both bishops.'],
])
S('d4-exd6', 3, 'd4', '{e5} y toma al paso: error', '{e5} and takes en passant: a mistake', 'A d4 exd4 e5 d5', [
  ['exd6', 'Come tu peón al paso.', 'They take your pawn en passant.'],
  ['Bxd6', 'Sacas pieza y sigues con un peón de más.', 'You develop and are still a pawn up.'],
], bad)
S('d4-qxd4', 1, 'd4', '{d4} y retoma con la dama', '{d4} and the queen takes back', 'A d4 exd4', [
  ['Qxd4', 'La dama sale pronto.', 'The queen comes out early.', 'd4e4'],
  ['Nc6', 'La atacas sacando pieza.', 'You hit it with a new piece.', 'c6d4'],
  ['Qe3', 'Defiende {e4}.', 'It defends {e4}.', 'e3e4'],
  ['Bb4+', 'Otra pieza fuera, con jaque.', 'Another piece out, with check.', 'b4e1'],
  ['c3', 'Tapa.', 'They block.', 'c3b4'],
  ['Ba5', 'Guardas el alfil y {c3} ya no es para su caballo.', 'You keep the bishop, and {c3} is no longer free for their knight.'],
])
S('d4-qd1', 2, 'd4', '{d4}, toma la dama y vuelve a casa', '{d4}, the queen takes and goes home', 'A d4 exd4 Qxd4 Nc6', [
  ['Qd1', 'Vuelve, y {e4} se queda solo.', 'It goes back, and {e4} is left alone.'],
  ['Nxe4', 'Peón. Si {Bxf7+}, tomas y sigues mejor.', 'A pawn. After {Bxf7+} you take and are still better.', 'e4f2'],
])
S('d4-qd3', 2, 'd4', '{d4}, toma la dama y va a {d3}', '{d4}, the queen takes and goes to {d3}', 'A d4 exd4 Qxd4 Nc6', [
  ['Qd3', 'Defiende {e4}.', 'It defends {e4}.', 'd3e4'],
  ['Ne5', 'Dama y alfil a la vez.', 'The queen and the bishop at once.', 'e5d3'],
])
S('d4-bg5', 3, 'd4', '{d4} y clava con {Bg5}', '{d4} and the {Bg5} pin', 'A d4 exd4', [
  ['Bg5', 'Clava el caballo y deja el peón.', 'They pin the knight and leave the pawn.', 'g5f6'],
  ['Nc6', 'Lo defiendes: peón de más.', 'You defend it: a pawn up.', 'c6d4'],
])

// ── Otras ──
S('bxf7', 1, 'otras', 'Come en {f7} de golpe: error', 'Takes on {f7} at once: a mistake', 'A', [
  ['Bxf7+', 'Da el alfil por un peón para sacar a tu rey.', 'They give the bishop for a pawn to drag your king out.', 'f7e8'],
  ['Kxf7', 'Tómalo. No hay ataque detrás.', 'Take it. There is no attack behind it.'],
  ['Nf3', 'Prepara el jaque en {g5}.', 'They prepare a check on {g5}.', 'f3g5'],
  ['d6', 'Defiendes {e5}.', 'You defend {e5}.', 'd6e5'],
  ['Ng5+', 'El jaque.', 'The check.', 'g5f7'],
  ['Kg8', 'Y ya está: pieza de más. {h6} echará al caballo.', 'And that is it: a piece up. {h6} will kick the knight.'],
], bad)
S('c3-qh5', 2, 'otras', 'Deja {e4} con {c3} y saca la dama: error', 'Leaves {e4} with {c3} and brings the queen: a mistake', 'A', [
  ['c3', 'Prepara {d4}, pero nadie defiende {e4}.', 'They prepare {d4}, but nobody defends {e4}.', 'c3d4'],
  ['Nxe4', 'Peón gratis.', 'A free pawn.'],
  ['Qh5', 'Amenaza mate en {f7}.', 'They threaten mate on {f7}.', 'h5f7'],
  ['d5', 'Cortas el camino del alfil.', 'You cut the bishop off.', 'd5c4'],
  'Qxe5+',
  ['Be6', 'Tapas sacando pieza. Su dama está sola.', 'You block with a new piece. Their queen is alone.', 'e6d5'],
], bad)
S('e4-c3-d4', 2, 'otras', 'Deja {e4} con {c3} y sigue con {d4}', 'Leaves {e4} with {c3} and goes on with {d4}', 'A c3 Nxe4', [
  ['d4', 'Quiere abrir el centro.', 'They want to open the centre.', 'd4e5'],
  ['d5', 'Sostienes el caballo y atacas el alfil.', 'You support the knight and hit the bishop.', 'd5c4'],
])
S('e4-c3-d3', 3, 'otras', 'Deja {e4} con {c3} y echa al caballo', 'Leaves {e4} with {c3} and kicks the knight', 'A c3 Nxe4', [
  ['d3', 'Ataca el caballo.', 'They hit the knight.', 'd3e4'],
  ['Nf6', 'Vuelves con tu peón.', 'You go back with your pawn.'],
])
S('c3-nf3', 3, 'otras', 'Deja {e4} con {c3} y saca {Nf3}', 'Leaves {e4} with {c3} and plays {Nf3}', 'A c3 Nxe4', [
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['d5', 'Lo primero, el alfil.', 'The bishop first.', 'd5c4'],
])
S('c3-bxf7', 3, 'otras', 'Deja {e4} con {c3} y come en {f7}', 'Leaves {e4} with {c3} and takes on {f7}', 'A c3 Nxe4', [
  ['Bxf7+', 'Da el alfil.', 'They give up the bishop.', 'f7e8'],
  ['Kxf7', 'Tómalo.', 'Take it.'],
  ['Qh5+', 'Jaque, mirando a {e5}.', 'Check, eyeing {e5}.', 'h5e5'],
  ['Kg8', 'A casa. Una pieza de más.', 'Home. A piece up.'],
], bad)
S('c3-qb3', 3, 'otras', 'Deja {e4} con {c3} y dama a {b3}: error', 'Leaves {e4} with {c3} and queen to {b3}: a mistake', 'A c3 Nxe4', [
  ['Qb3', 'Dama y alfil contra {f7}.', 'Queen and bishop against {f7}.', 'c4f7'],
  ['Qf6', 'Defiendes {f7} y apuntas a {f2}.', 'You defend {f7} and aim at {f2}.', 'f6f2'],
], bad)
S('f4', 2, 'otras', 'Ofrece un peón con {f4}', 'Offers a pawn with {f4}', 'A', [
  ['f4', 'Como un gambito de rey.', 'Like a King’s Gambit.', 'f4e5'],
  ['d5', 'Golpeas en el centro atacando el alfil.', 'You strike in the centre, hitting the bishop.', 'd5c4'],
  ['exd5', 'Toma.', 'They take.'],
  ['Nxd5', 'Retomas y miras a {f4}.', 'You take back and eye {f4}.', 'd5f4'],
  'Nf3',
  ['Nxf4', 'Peón de más.', 'A pawn up.'],
])
S('f4-fxe5', 3, 'otras', '{f4}, cambia en {d5} y come en {e5}: error', '{f4}, trades on {d5} and takes on {e5}: a mistake', 'A f4 d5 exd5 Nxd5', [
  ['fxe5', 'Abre la diagonal hacia su rey.', 'They open the diagonal to their king.'],
  ['Qh4+', 'Jaque.', 'Check.', 'h4e1'],
  'Kf1',
  ['Qxc4+', 'La dama se lleva el alfil: estaba en la misma fila.', 'The queen takes the bishop: it was on the same rank.', 'c4f1'],
], bad)
S('f3', 3, 'otras', 'Defiende con {f3} y saca {Ne2}: error', 'Defends with {f3} and plays {Ne2}: a mistake', 'A', [
  ['f3', 'Defiende {e4}, pero abre el camino a su rey.', 'It defends {e4} but opens the road to their king.', 'f3e4'],
  ['d5', 'Golpeas y atacas el alfil.', 'You strike and hit the bishop.', 'd5c4'],
  ['exd5', 'Toma.', 'They take.'],
  ['Nxd5', 'Retomas.', 'You take back.'],
  ['Ne2', 'Natural, y pierde el alfil.', 'Natural, and it loses the bishop.'],
  ['Qh4+', 'Jaque.', 'Check.', 'h4e1'],
  'Ng3',
  ['Qxc4', 'Pieza de más.', 'A piece up.'],
], { mistake: 4 })
S('qe2', 3, 'otras', 'Defiende con la dama en {e2}', 'Defends with the queen on {e2}', 'A', [
  ['Qe2', 'Defiende {e4}.', 'It defends {e4}.', 'e2e4'],
  ['Bc5', 'Tu alfil sale igual que siempre.', 'Your bishop comes out as always.', 'c5f2'],
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['d6', 'Lo defiendes.', 'You defend it.', 'd6e5'],
])
S('nh3', 3, 'otras', 'Caballo a {h3}: error', 'Knight to {h3}: a mistake', 'A', [
  ['Nh3', 'Deja {e4} sin defensa.', 'They leave {e4} undefended.'],
  ['Nxe4', 'Peón gratis.', 'A free pawn.', 'e4f2'],
], bad)
S('g4', 3, 'otras', 'Ataca con {g4}: error', 'Attacks with {g4}: a mistake', 'A', [
  ['g4', 'Quiere echar a tu caballo.', 'They want to kick your knight.', 'g4g5'],
  ['d5', 'Atacas el alfil y abres paso al tuyo.', 'You hit the bishop and open the way for yours.', 'd5c4'],
  'exd5',
  ['Bxg4', 'Y ahora atacas la dama.', 'And now you hit the queen.', 'g4d1'],
], bad)

// ── ¿Y ahora qué? ──
P('centro', 1, 'Prepara {d5}', 'Prepare {d5}', 'D Nf3 d6 O-O O-O c3 c6 Re1 Bb6', [
  ['Re8', 'La torre empuja a {e5}.', 'The rook backs up {e5}.'],
  ['Nbd7', 'El caballo ayuda a los dos.', 'The knight helps everyone.'],
  ['h6', 'Nada entra en {g5}.', 'Nothing gets to {g5}.'],
  ['d5', 'Ahora sí: golpeas {e4} y atacas su alfil.', 'Now: you hit {e4} and the bishop.'],
], 'Si cambia en {d5}, retomas con el peón c y te quedas dos peones en el centro.', 'If they trade on {d5}, take back with the c-pawn and keep two pawns in the centre.')
P('horquilla', 1, 'Después de la horquilla', 'After the fork', 'F Nxe4 d5 Bxd5 Qxd5 Qf3 Qe6', [
  ['Nc6', 'Primer caballo fuera.', 'The knight comes out.'],
  ['Bd7', 'Dejas sitio para enrocar largo.', 'You make room to castle long.'],
  ['O-O-O', 'Rey a salvo y torre en la columna d.', 'King safe, and a rook on the d-file.'],
  ['f5', 'Echas a su caballo del centro.', 'You kick their knight from the centre.'],
], 'Tus dos alfiles valen más cuando se abre la partida: cambia peones, no alfiles.', 'Your two bishops love open games: trade pawns, not bishops.')
P('rey-f7', 2, 'Tu rey sin enrocar', 'Your king without castling', 'F Bxf7+ Kxf7 Nxe4 d5 Nc3 c6', [
  ['Bd6', 'Defiendes {e5}.', 'You defend {e5}.'],
  ['Rf8', 'La torre entra en la columna abierta.', 'The rook takes the open file.'],
  ['Kg8', 'Te has enrocado a mano.', 'You have castled by hand.'],
  ['Nd7', 'La última pieza.', 'One more piece.'],
], 'Tienes el centro y los dos alfiles: no cambies piezas porque sí.', 'You have the centre and both bishops: do not trade pieces for nothing.')
P('clavada', 2, 'Has roto la clavada con {g5}', 'You broke the pin with {g5}', 'D Bg5 h6 Bh4 d6 Nf3 g5 Bg3 Nc6', [
  ['a6', 'Una casita para tu alfil en {a7}.', 'A home for your bishop on {a7}.'],
  ['Bg4', 'Ahora clavas tú.', 'Now you do the pinning.'],
  ['Qd7', 'Dejas sitio.', 'You make room.'],
  ['O-O-O', 'Tu rey, lejos de los peones que has movido.', 'Your king, far from the pawns you moved.'],
], 'No enroques corto: has movido los peones de ese lado. Allí atacas tú.', 'Do not castle short: you moved the pawns on that side. That is where you attack.')

// ── Lo que no debes hacer ──
V('sin-horquilla', 1, 'Olvidar la horquilla', 'Forgetting the fork', 'F Nxe4', 'Nc6', 'd3', 'Has dado un caballo por un peón y no lo recuperas.', 'You gave a knight for a pawn and never get it back.', 'd5', 'El peón ataca dos piezas: una cae seguro.', 'The pawn hits two pieces: one of them must fall.')
V('dama-e7', 1, 'Defender {f7} con la dama', 'Defending {f7} with the queen', 'D Nf3 d6 Ng5', 'Qe7', 'Bxf7+ Kd8', 'Pierdes el peón y ya no puedes enrocar.', 'You lose the pawn and can no longer castle.', 'O-O', 'El enroque defiende {f7} y guarda al rey.', 'Castling defends {f7} and keeps the king safe.')
V('rey-e7', 2, 'Salir del jaque hacia el centro', 'Stepping into the centre', 'F Bxf7+ Kxf7 Nxe4 d5 Qh5+', 'Ke7', 'Qxe5+', 'La dama come con jaque y tu rey se queda en medio de todo.', 'The queen takes with check and your king is stuck in the middle of it all.', 'Kg8', 'A {g8}: si come en {e5}, te comes el caballo.', 'To {g8}: if they take on {e5}, you take the knight.')
V('nxd5', 2, 'Retomar en {d5} con el caballo', 'Taking back on {d5} with the knight', 'T Ng5 d5 exd5', 'Nxd5', 'Nxf7 Kxf7 Qf3+', 'Tu rey sale al centro y el caballo de {d5} está clavado.', 'Your king is dragged out and the {d5} knight is pinned.', 'Na5', 'Primero, el alfil. Sin él no hay ataque.', 'The bishop first. Without it there is no attack.')
V('nxe4-d4', 2, 'Comer en {e4} contra {d4}', 'Taking on {e4} against {d4}', 'A d4', 'Nxe4', 'dxe5', 'Tu caballo se queda solo, y {Qd5} atacaría {f7} y {e4}.', 'Your knight is alone, and {Qd5} would hit {f7} and {e4}.', 'exd4', 'Toma en {d4}: así su centro desaparece.', 'Take on {d4}: that way their centre is gone.')

// ── Partidas ──
const trap = { bad: true, ask: true }
J('yxm1mprZ', 'https://explorer.lichess.ovh/masters/pgn/yxm1mprZ',
  'e4 e5 Bc4 Nf6 d3 Bc5 Nf3 d6 O-O O-O c3 Bb6 Nbd2 c6 Bb3 Re8 Re1 Be6 Bc2 Nbd7 d4 Bg4 h3 Bh5 g4 Bg6 dxe5 Nxe5 Nxe5 Rxe5 Nc4 Nxe4 Nxb6 Nxf2 Qd2 Qxb6 Rxe5 Nxg4+ Kg2 Nxe5 Bxg6 hxg6 Qxd6 Qb5 Qd1 Nd3 b3 Qd5+',
  'Levon Aronian', 'Viswanathan Anand', ['Varsovia', 'Warsaw'], 2022, '0-1', ['La línea principal de la guía. Anand espera, y cuando {e4} se cae, entra por {f2}.', 'The guide’s main line. Anand waits, and when {e4} falls {f2} breaks.'], [
    [6, 'Los dos alfiles, frente a frente.', 'Both bishops, face to face.', 'c5f2'],
    [12, 'El alfil se guarda a tiempo y no pierde de vista {f2}.', 'The bishop tucks away in time and keeps an eye on {f2}.', 'b6f2'],
    [17, 'Todo como en la guía: {c6}, torre en {e8} y {e5} firme.', 'Just like the guide: {c6}, a rook on {e8} and a solid {e5}.'],
    [22, 'Clava el caballo que defiende {d4}.', 'A pin on the knight that defends {d4}.', 'g4f3'],
    [26, 'Aronian ha avanzado los peones de su rey. El alfil ahora mira a {e4}.', 'Aronian has pushed the king’s own pawns. The bishop now eyes {e4}.', 'g6e4'],
    [31, 'Ataca {b6} y {e5}, pero abandona {e4}. ¿Qué haces?', 'It hits {b6} and {e5} but abandons {e4}. What do you do?', { bad: true, ask: true }],
    [32, 'Peón, y otra vez dos piezas contra {f2}.', 'A pawn, and once more two pieces against {f2}.', 'e4f2'],
    [33, 'Se lleva el alfil. No lo recuperes todavía: hay algo mejor.', 'The bishop falls. Do not take back yet: there is something better.', trap],
    [34, 'El caballo ataca la dama y rompe la casa del rey.', 'The knight hits the queen and wrecks the king’s home.', 'f2d1'],
    [37, 'Se lleva una torre. ¿Cómo la recuperas?', 'A rook falls. How do you win it back?', { ask: true }],
    [38, 'Primero el jaque: después cae {e5}.', 'The check first: then {e5} falls.', 'g4e5'],
    [48, 'Aronian se rindió: el rey está solo y tiene dos peones menos.', 'Aronian resigned: the king is alone and White is two pawns down.', 'd5g2'],
  ])
J('jgV1bgiZ', 'https://explorer.lichess.ovh/masters/pgn/jgV1bgiZ',
  'e4 Nf6 Nc3 e5 Bc4 Nxe4 Nxe4 d5 d4 dxc4 Qe2 Qxd4 Nf3 Qd5 Nc3 Bb4 O-O Bxc3 bxc3 Nc6 Ba3 f6 Nd4 Bd7 Rfd1 O-O-O Nb3 Qf7 Nc5 b6 Nxd7 Rxd7 Rxd7 Qxd7 Qxc4 Rd8 h3 Kb7 Rb1 Qd5 Qa4 Qxa2 Rb2 Qd5 Kh2 Qd2 Bc5 Qxc3',
  'Abdul Sattar Ahmed', 'Vassily Ivanchuk', ['Olimpiada de Janti-Mansisk', 'Khanty-Mansiysk Olympiad'], 2010, '0-1', ['La horquilla en una Olimpiada. Ivanchuk gana un peón y no lo suelta.', 'The fork at an Olympiad. Ivanchuk wins a pawn and never lets go.'], [
    [5, 'Otro orden, la misma posición. ¿Te acuerdas?', 'Another move order, the same position. Do you remember?'],
    [7, 'Retoma. Ya sabes lo que toca.', 'White takes back. You know what comes next.', { ask: true }],
    [8, 'La horquilla.', 'The fork.', 'd5e4'],
    [10, 'El blanco no salvó el alfil: recuperas la pieza con un peón de más.', 'White did not save the bishop: the piece comes back with an extra pawn.'],
    [14, 'La dama sostiene {c4} y {e5} desde el centro.', 'From the centre, the queen holds {c4} and {e5}.', 'd5c4'],
    [16, 'Clava el caballo que la atacaba.', 'It pins the knight that was hitting the queen.', 'b4c3'],
    [25, 'La torre apunta a tu alfil de {d7}. ¿Cómo pones todo a salvo de una vez?', 'The rook aims at your bishop on {d7}. How do you make everything safe at once?', { ask: true }],
    [26, 'Enroque largo: rey a salvo y torre detrás del alfil.', 'Castling long: king safe, and a rook behind the bishop.', 'd8d7'],
    [34, 'Cambia torres: con un peón más, cada cambio ayuda.', 'A rook trade: when you are a pawn up, every trade helps.'],
    [42, 'Otro peón.', 'Another pawn.', 'a2b1'],
    [48, 'Y otro. Con tres de más, el blanco se rindió.', 'And one more. Three pawns down, White resigned.'],
  ])
J('SjkpxX9X', 'https://explorer.lichess.ovh/masters/pgn/SjkpxX9X',
  'e4 e5 Bc4 Nf6 d3 Bc5 Bg5 h6 Bh4 d6 Nd2 Nc6 c3 a6 Ne2 Ba7 Bb3 g5 Bg3 Nh5 Nc4 Nf4 Ne3 Be6 Kf1 Qf6 d4 exd4 Nd5 Bxd5 exd5 Nxe2 Qxe2+ Ne7 h4 Kf8 Rh3 Nf5 Kg1 dxc3 bxc3 Re8 Qf3 Kg7 Rf1 Nxg3 Qxg3 Qf5 Bc4 Qe5 Kh2 Qxg3+ Kxg3 g4 Rhh1 Re5 h5 f5 Rb1 b5 Bb3 Re2 Rhf1 Kf6 c4 b4 Bd1 Rxa2 Rxb4 Re8 f3 gxf3 Bxf3 Rg8+ Kh3 Bc5 Rb7 Bb6 Re1 Rc2 Re6+ Kg5 g3 f4 Re4 Rf8 Re6 fxg3 Rg6+ Kf4 Bg2 Rh8 Rxg3 a5 Rg4+ Ke3 Kg3 Kd2 Bf3 Ra8 Re4 a4',
  'Stuart Conquest', 'James Howell', ['Hafnarfjördur', 'Hafnarfjörður'], 1992, '0-1', ['Cómo se responde a la clavada {Bg5}: {h6}, {d6} y {g5} sin enrocar.', 'How to answer the {Bg5} pin: {h6}, {d6} and {g5} without castling.'], [
    [7, 'La clavada.', 'The pin.', 'g5f6'],
    [10, 'Igual que en la guía: {h6}, {d6} y sin enrocar.', 'Just like the guide: {h6}, {d6} and no castling.'],
    [16, 'La casita del alfil: desde {a7} sigue mirando a {f2}.', 'The bishop’s home: from {a7} it still eyes {f2}.', 'a7f2'],
    [18, 'Ahora sí, fuera la clavada.', 'Now the pin is gone.', 'g5h4'],
    [22, 'El caballo se instala delante del rey.', 'The knight settles in front of the king.', 'f4g2'],
    [25, 'Pierde el enroque para salvar {g2}.', 'White gives up castling to save {g2}.', { bad: true }],
    [30, 'Cambia la pieza que molestaba.', 'The annoying piece gets traded.'],
    [40, 'Abre la diagonal del alfil: {f2} está al lado del rey.', 'This opens the bishop’s diagonal: {f2} is right next to the king.', 'a7f2'],
    [54, 'Sin damas, un peón de más y mejores peones.', 'Queens off, a pawn up and better pawns.'],
    [62, 'La torre entra en la segunda fila.', 'The rook reaches the second rank.', 'e2a2'],
    [102, 'El peón a corre a coronar y su rey está lejos. El blanco se rindió.', 'The a-pawn runs to promote and their king is far away. White resigned.'],
  ])

save(
  {
    id: 'contra-alfil', eco: 'C24', color: 'black', met: true, start: 'e4 e5 Bc4', name: ['Contra la apertura del Alfil', 'Against the Bishop’s Opening'],
    lead: ['Saca el alfil antes que el caballo. Tú contestas {Nf6}: atacas {e4} y ahora le toca defenderse.', 'They bring the bishop before the knight. You answer {Nf6}: you hit {e4} and now they must defend.'],
    honest: ['Con {Nf6} estás igualado desde el primer momento. Solo ganas algo si se equivoca, y aquí pasa mucho.', 'With {Nf6} you are equal right away. You only win something if they slip, and here they often do.'],
  },
  [['d3', 'Defiende con {d3}', 'Defends with {d3}'], ['nf3', 'Saca el caballo a {f3}', 'Brings the knight to {f3}'], ['nc3', 'Saca el caballo a {c3}: la horquilla', 'Brings the knight to {c3}: the fork'], ['qf3', 'Saca la dama a {f3}', 'Brings the queen to {f3}'], ['d4', 'Rompe con {d4}', 'Opens with {d4}'], ['otras', 'Otras jugadas', 'Other moves']],
)
