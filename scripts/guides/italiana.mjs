// Italiana (1.e4 e5 2.Cf3 Cc6 3.Ac4), con blancas. node scripts/guides/italiana.mjs
import { maker } from './maker.mjs'
const { S, P, V, J, save } = maker([
  ['K', 'C d6 O-O'],
  ['M', 'C O-O O-O'],
  ['C', 'B Nf6 c3'],
  ['B', 'I Bc5 d3'],
  ['E', 'N d5 exd5 Nxd5 O-O'],
  ['N', 'I Nf6 d3'],
  ['H', 'I h6 d4'],
  ['D', 'I d6 d4'],
  ['G', 'I Nd4 Nxd4 exd4 O-O'],
  ['I', 'e4 e5 Nf3 Nc6 Bc4'],
])
const bad = { mistake: 0 }

// ── 3…Bc5 ──
S('principal', 1, 'bc5', 'La Italiana, de principio a fin', 'The Italian, from start to finish', '', [
  ['e4', 'Ocupas el centro y abres paso al alfil.', 'You take the centre and open the way for the bishop.', 'f1c4'],
  ['e5', 'Él también.', 'So do they.', 'e5d4'],
  ['Nf3', 'Sacas pieza atacando {e5}.', 'You develop and hit {e5}.', 'f3e5'],
  ['Nc6', 'Lo defiende.', 'They defend it.', 'c6e5'],
  ['Bc4', 'La Italiana: apuntas a {f7}, el peón que solo defiende su rey.', 'The Italian: you aim at {f7}, the pawn only their king defends.', 'c4f7'],
  ['Bc5', 'Lo mismo que tú: apunta a {f2}.', 'Just like you: it aims at {f2}.', 'c5f2'],
  ['d3', 'Con calma: defiendes {e4} y abres paso al otro alfil.', 'Calmly: you defend {e4} and open the way for the other bishop.', 'd3e4'],
  ['Nf6', 'Ataca {e4}, que ya está defendido.', 'They hit {e4}, which is already defended.', 'f6e4'],
  ['c3', 'Preparas {d4} para más tarde. Y tu alfil tendrá casa en {c2}.', 'You prepare {d4} for later. And your bishop gets a home on {c2}.', 'c3d4'],
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['O-O', 'El suyo también.', 'Theirs too.'],
  ['Re1', 'Más apoyo para {e4}. Y dejas {f1} libre para el caballo.', 'More support for {e4}. And {f1} is free for the knight.', 'e1e4'],
  ['a6', 'Hace sitio al alfil en {a7}.', 'It makes room for the bishop on {a7}.'],
  ['Bb3', 'Lo apartas antes de que lo molesten. Sigue mirando a {f7}.', 'You step back before it gets hit. It still eyes {f7}.', 'b3f7'],
  ['Ba7', 'Hace lo mismo.', 'They do the same.', 'a7f2'],
  ['h3', 'Nadie entrará en {g4}: ni alfil ni caballo.', 'Nobody gets to {g4}: no bishop, no knight.', 'h3g4'],
  ['h6', 'Lo mismo al otro lado.', 'The same on the other side.', 'h6g5'],
  ['Nbd2', 'La última pieza menor en marcha: va hacia {f1} y {g3}.', 'Your other knight sets off: it is heading for {f1} and {g3}.', 'd2f1'],
], { also: { 'I Bc5': ['c3'] } })
S('bg4', 1, 'bc5', 'Clava tu caballo con {Bg4}', 'Pins your knight with {Bg4}', 'K', [
  ['Bg4', 'Clava tu caballo a la dama.', 'They pin your knight to the queen.', 'g4f3'],
  ['h3', 'Le preguntas: ¿cambias o te vas?', 'You ask: trade or leave?', 'h3g4'],
  ['Bh5', 'Mantiene la clavada.', 'They keep the pin.', 'h5f3'],
  ['Re1', 'No pasa nada: dejas {f1} para el otro caballo.', 'No problem: you free {f1} for the other knight.'],
  'O-O',
  ['Nbd2', 'Defiende al compañero. Luego irá a {f1} y a {g3}, contra su alfil.', 'It backs up its partner. Then it goes to {f1} and {g3}, after their bishop.', 'd2f3'],
])
S('bg4-bxf3', 2, 'bc5', 'Clava y cambia en {f3}', 'Pins, then trades on {f3}', 'K Bg4 h3', [
  ['Bxf3', 'Te da su alfil.', 'They give you the bishop.'],
  ['Qxf3', 'Con la dama, nunca con el peón: tu rey sigue tapado. Tienes los dos alfiles.', 'With the queen, never the pawn: your king stays covered. You have both bishops.'],
])
S('oo', 1, 'bc5', 'Enroca y golpea con {d5}', 'Castles, then hits with {d5}', 'C', [
  ['O-O', 'Primero el rey.', 'The king first.'],
  ['O-O', 'El tuyo también.', 'Yours too.'],
  ['d5', 'Golpea en el centro.', 'They strike in the centre.', 'd5e4'],
  ['exd5', 'Cambias.', 'You trade.'],
  'Nxd5',
  ['Re1', 'Sin su peón en {d6}, {e5} está más flojo. A por él.', 'With no pawn on {d6}, {e5} is weaker. Go after it.', 'e1e5'],
  ['Bg4', 'Clava al que ataca {e5}.', 'They pin the piece that hits {e5}.', 'g4f3'],
  ['h3', 'La pregunta de siempre.', 'The usual question.', 'h3g4'],
], { from: 2 })
S('oo-h6', 2, 'bc5', 'Enroca y juega {h6}', 'Castles and plays {h6}', 'M', [
  ['h6', 'No quiere nada tuyo en {g5}.', 'They want nothing of yours on {g5}.', 'h6g5'],
  ['Re1', 'Tú, a lo tuyo: la torre a su sitio.', 'You carry on: the rook goes to its place.', 'e1e4'],
  'd6',
  ['h3', 'Y ahora cierras {g4}.', 'And now you shut {g4}.', 'h3g4'],
])
S('oo-a6', 3, 'bc5', 'Enroca y juega {a6}', 'Castles and plays {a6}', 'M', [
  ['a6', 'Una casita para su alfil.', 'A home for their bishop.'],
  ['Re1', 'La torre a su sitio, como siempre.', 'The rook goes to its place, as always.', 'e1e4'],
])
S('re1-ng4', 2, 'bc5', 'Salta a {g4} contra {f2}', 'Jumps to {g4} against {f2}', 'K O-O Re1', [
  ['Ng4', 'Caballo y alfil contra {f2}.', 'Knight and bishop against {f2}.', 'g4f2'],
  ['Re2', 'Lo defiendes. Con {h3} se llevaría {f2}.', 'You defend it. After {h3} they would grab {f2}.', 'e2f2'],
  ['Nf6', 'Se vuelve.', 'It goes back.'],
  ['h3', 'Ahora sí: ya no entra más.', 'Now you can: it will not come back.', 'h3g4'],
])
S('re1-bg4', 2, 'bc5', 'Clava con {Bg4} más tarde', 'The {Bg4} pin, a little later', 'K O-O Re1', [
  ['Bg4', 'La clavada, un poco después.', 'The pin, a little later.', 'g4f3'],
  ['h3', 'La misma pregunta.', 'The same question.', 'h3g4'],
])
S('re1-h6', 2, 'bc5', 'Juega {h6} y espera', 'Plays {h6} and waits', 'K O-O Re1', [
  ['h6', 'Cierra {g5}.', 'They shut {g5}.', 'h6g5'],
  ['h3', 'Y tú cierras {g4}. Después, el caballo a {d2}.', 'And you shut {g4}. Next, the knight to {d2}.', 'h3g4'],
])
S('re1-be6', 2, 'bc5', 'Enfrenta alfiles con {Be6} más tarde', 'Offers bishops with {Be6} later on', 'K O-O Re1', [
  ['Be6', 'Ofrece cambiar alfiles.', 'They offer to trade bishops.', 'e6c4'],
  ['Bxe6', 'Cambias: sus peones quedan doblados.', 'You trade: their pawns end up doubled.'],
  'fxe6',
  ['b4', 'Ganas sitio atacando el otro alfil.', 'You gain space by hitting the other bishop.', 'b4c5'],
])
S('re1-a5', 3, 'bc5', 'Frena {b4} con {a5}', 'Stops {b4} with {a5}', 'K O-O Re1', [
  ['a5', 'No te deja avanzar {b4}.', 'They stop your {b4} push.', 'a5b4'],
  ['h3', 'Tú sigues igual: cierras {g4}.', 'You carry on: {g4} is shut.', 'h3g4'],
])
S('re1-bb6', 3, 'bc5', 'Guarda el alfil en {b6}', 'Tucks the bishop on {b6}', 'K O-O Re1', [
  ['Bb6', 'Lo aparta antes de que lo ataques.', 'It moves before you hit it.', 'b6f2'],
  ['h3', 'Cierras {g4}, como siempre.', 'You shut {g4}, as always.', 'h3g4'],
])
S('be6', 1, 'bc5', 'Enfrenta alfiles con {Be6}', 'Offers bishops with {Be6}', 'K', [
  ['Be6', 'Ofrece cambiar tu mejor alfil.', 'They offer to trade your best bishop.', 'e6c4'],
  ['Bxe6', 'Aceptas: le quedan dos peones en la misma columna.', 'You accept: they are left with two pawns on one file.'],
  'fxe6',
  ['b4', 'Echas al otro alfil y ganas sitio.', 'You kick the other bishop and gain space.', 'b4c5'],
])
S('k-h6', 1, 'bc5', 'Juega {h6} antes de enrocar', 'Plays {h6} before castling', 'K', [
  ['h6', 'Cuida {g5}.', 'They guard {g5}.', 'h6g5'],
  ['Re1', 'La torre a su sitio.', 'The rook goes to its place.', 'e1e4'],
  'O-O',
  ['h3', 'Y tú cuidas {g4}.', 'And you guard {g4}.', 'h3g4'],
])
S('k-a6', 2, 'bc5', 'Juega {a6} antes de enrocar', 'Plays {a6} before castling', 'K', [
  ['a6', 'Hace casa al alfil y piensa en {b5}.', 'It makes a home for the bishop and thinks about {b5}.', 'a6b5'],
  ['a4', 'Le quitas {b5}.', 'You take {b5} away.', 'a4b5'],
])
S('c-d5', 1, 'bc5', 'Golpea con {d5} sin enrocar', 'Hits with {d5} without castling', 'C', [
  ['d5', 'Golpea antes de poner su rey a salvo.', 'They strike before getting the king safe.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.'],
  'Nxd5',
  ['O-O', 'Sencillo: tu rey, a salvo. {Qb3} gana más, atacando {d5} y {b7}, si te animas.', 'Simple: your king is safe. {Qb3} wins more, hitting {d5} and {b7}, if you feel like it.', { cost: 142 }],
  'O-O',
  ['Re1', 'La torre ataca {e5}, que se ha quedado solo.', 'The rook hits {e5}, which is left alone.', 'e1e5'],
], { also: { 'C d5 exd5 Nxd5': ['Qb3'] } })
S('c-d5-bg4', 3, 'bc5', 'Golpea con {d5} y clava con {Bg4}: error', 'Hits with {d5} and pins with {Bg4}: a mistake', 'C d5 exd5 Nxd5 O-O', [
  ['Bg4', 'Clava el caballo, pero deja {b7} sin defensa.', 'They pin the knight but leave {b7} undefended.', 'g4f3'],
  ['Qb3', 'Atacas {d5} y {b7} a la vez.', 'You hit {d5} and {b7} at once.', 'b3b7'],
], bad)
S('c-ng4', 1, 'bc5', 'Salta a {g4} demasiado pronto: error', 'Jumps to {g4} too soon: a mistake', 'C', [
  ['Ng4', 'Dos piezas contra {f2}.', 'Two pieces against {f2}.', 'g4f2'],
  ['d4', 'Cortas el paso a su alfil y lo atacas. Con {h3} caería {f2}.', 'You cut their bishop off and hit it. After {h3}, {f2} would fall.', 'd4c5'],
], bad)
S('c-a6', 2, 'bc5', 'Juega {a6} muy pronto', 'Plays {a6} very early', 'C', [
  ['a6', 'Prepara la casa de su alfil.', 'They prepare a home for the bishop.'],
  ['O-O', 'Turno gratis: rey a salvo.', 'A free move: king safe.'],
  'd6',
  ['a4', 'Y no le dejas jugar {b5}.', 'And you do not allow {b5}.', 'a4b5'],
])
S('c-h6', 1, 'bc5', 'Juega {h6} muy pronto', 'Plays {h6} very early', 'C', [
  ['h6', 'Tiene miedo a {Ng5}.', 'They are afraid of {Ng5}.', 'h6g5'],
  ['O-O', 'Tú aprovechas el turno.', 'You make use of the move.'],
  'O-O',
  ['Re1', 'Los mismos pasos de siempre.', 'The same steps as always.', 'e1e4'],
])
S('c-h6-a6', 3, 'bc5', 'Juega {h6} y {a6}: error', 'Plays {h6} and {a6}: a mistake', 'C h6 O-O', [
  ['a6', 'Dos turnos con peones del borde, y su rey en medio.', 'Two moves with edge pawns, and the king still in the middle.'],
  ['d4', 'Ahora sí: atacas el alfil y abres el centro.', 'Now is the time: you hit the bishop and open the centre.', 'd4c5'],
  ['exd4', 'Toma.', 'They take.'],
  ['cxd4', 'Dos peones en el centro y el alfil atacado.', 'Two pawns in the centre, and the bishop is hit.', 'd4c5'],
], bad)
S('c-h6-d5', 3, 'bc5', 'Juega {h6} y golpea con {d5}: error', 'Plays {h6} and hits with {d5}: a mistake', 'C h6 O-O', [
  ['d5', 'Abre el centro con el rey en medio.', 'They open the centre with the king in the middle.', 'd5e4'],
  ['exd5', 'Tomas encantado.', 'You take happily.'],
  'Nxd5',
  ['Qb3', 'El caballo tiene dos atacantes, y detrás está {f7}.', 'The knight has two attackers, with {f7} behind it.', 'c4d5'],
], bad)
S('b-d6', 1, 'bc5', 'Defiende con {d6} y clava', 'Defends with {d6} and pins', 'B', [
  ['d6', 'Defiende {e5} antes de sacar el caballo.', 'They defend {e5} before bringing the knight.', 'd6e5'],
  ['c3', 'Tú sigues igual.', 'You carry on the same way.', 'c3d4'],
  ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['h3', 'Preguntas.', 'You ask.', 'h3g4'],
  ['Bh5', 'Se queda.', 'It stays.', 'h5f3'],
  ['b4', 'Aprovechas el otro lado: echas al alfil.', 'You use the other side: the bishop gets kicked.', 'b4c5'],
])
S('b-d6-h6', 2, 'bc5', 'Defiende con {d6} y juega {h6}', 'Defends with {d6} and plays {h6}', 'B d6 c3', [
  ['h6', 'Vigila {g5}.', 'They watch {g5}.', 'h6g5'],
  ['O-O', 'Rey a salvo y a seguir.', 'King safe, and on you go.'],
])
S('b-d6-nge7', 3, 'bc5', 'Defiende con {d6} y saca {Nge7}: error', 'Defends with {d6} and plays {Nge7}: a mistake', 'B d6 c3', [
  ['Nge7', 'Desde ahí el caballo no cuida {g5} ni {h5}.', 'From there the knight does not guard {g5} or {h5}.'],
  ['Ng5', 'Dos piezas contra {f7}.', 'Two pieces against {f7}.', 'g5f7'],
], bad)
S('b-h6', 1, 'bc5', 'Empieza con {h6}', 'Starts with {h6}', 'B', [
  ['h6', 'Evita {Ng5} antes de tiempo.', 'They stop {Ng5} ahead of time.', 'h6g5'],
  ['c3', 'Tu jugada de siempre.', 'Your usual move.', 'c3d4'],
  'Nf6',
  ['O-O', 'Rey a salvo. Es la línea principal, con un turno de regalo.', 'King safe. This is the main line with a free move.'],
])
S('b-nge7', 2, 'bc5', 'Caballo a {e7}: error', 'Knight to {e7}: a mistake', 'B', [
  ['Nge7', 'Deja {g5} y {h5} sin vigilar.', 'They leave {g5} and {h5} unguarded.'],
  ['Ng5', 'Atacas {f7} dos veces.', 'You hit {f7} twice.', 'g5f7'],
  ['O-O', 'Lo defiende con la torre.', 'The rook defends it.', 'f8f7'],
  ['Qh5', 'Amenazas mate en {h7}, y {f7} sigue atacado.', 'You threaten mate on {h7}, and {f7} is still hit.', 'h5h7'],
  ['h6', 'Para el mate.', 'It stops the mate.', 'h6g5'],
  ['Nxf7', 'Entras: la dama y la torre, atacadas.', 'You are in: the queen and the rook are both hit.', 'f7d8'],
], bad)
S('b-nd4', 2, 'bc5', 'Salta a {d4} y deja {e5}: error', 'Jumps to {d4} and leaves {e5}: a mistake', 'B', [
  ['Nd4', 'Parece activo, pero {e5} se queda solo.', 'It looks active, but {e5} is left alone.', 'd4f3'],
  ['Nxe5', 'Aquí sí: con {d3} jugado, {Qg5} no funciona porque tu alfil vigila.', 'Here you can: with {d3} played, {Qg5} fails because your bishop is watching.', 'e5f7'],
], bad)
S('b-qf6', 3, 'bc5', 'Saca la dama a {f6}', 'Brings the queen to {f6}', 'B', [
  ['Qf6', 'Mira a {f2}, pero la dama estorba a su caballo.', 'It eyes {f2}, but the queen gets in the way of the knight.', 'f6f3'],
  ['Nc3', 'Hoy el caballo va aquí: quiere saltar a {d5}, contra la dama.', 'Today the knight goes here: it wants to jump to {d5}, at the queen.', 'c3d5'],
])
S('b-a6', 3, 'bc5', 'Empieza con {a6}', 'Starts with {a6}', 'B', [
  ['a6', 'Piensa en su alfil.', 'They think about the bishop.'],
  ['c3', 'Y tú, en el centro.', 'And you think about the centre.', 'c3d4'],
])

// ── 3…Nf6 ──
S('n-bc5', 1, 'nf6', 'Dos Caballos y saca {Bc5}', 'Two Knights, then {Bc5}', 'I', [
  ['Nf6', 'Los Dos Caballos: ataca {e4}.', 'The Two Knights: they hit {e4}.', 'f6e4'],
  ['d3', 'Lo defiendes con calma. Los mismos pasos que contra {Bc5}.', 'You calmly defend it. The same steps as against {Bc5}.', 'd3e4'],
  ['Bc5', 'Y llegáis a la misma posición.', 'And you reach the same position.', 'c5f2'],
  ['c3', 'Seguís por la línea principal.', 'You are back in the main line.', 'c3d4'],
], { from: 0 })
S('n-be7', 1, 'nf6', 'Dos Caballos y alfil a {e7}', 'Two Knights, bishop to {e7}', 'N', [
  ['Be7', 'Más tranquilo: solo quiere enrocar.', 'Quieter: they just want to castle.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['Re1', 'La torre cuida {e4} y mira a {e5}.', 'The rook guards {e4} and eyes {e5}.', 'e1e4'],
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['c3', 'Casa para tu alfil y apoyo para {d4}.', 'A home for your bishop and support for {d4}.', 'c3d4'],
  ['Na5', 'Va a por tu alfil.', 'They go after your bishop.', 'a5c4'],
  ['Bb5', 'No se lo das: te apartas y tienes {a4} y {c2}.', 'You do not give it up: you step away, with {a4} and {c2} available.'],
])
S('n-be7-d6', 2, 'nf6', 'Alfil a {e7} y {d6} sin enrocar', 'Bishop to {e7} and {d6} before castling', 'N Be7 O-O', [
  ['d6', 'Primero el peón.', 'The pawn first.', 'd6e5'],
  ['c3', 'Tú, tus jugadas.', 'You play your moves.', 'c3d4'],
  'O-O',
  ['Re1', 'Y todo en su sitio.', 'And everything is in place.', 'e1e4'],
])
S('n-be7-d5', 2, 'nf6', 'Alfil a {e7} y golpea con {d5}: error', 'Bishop to {e7} and {d5}: a mistake', 'N Be7 O-O O-O Re1', [
  ['d5', 'Golpea, pero {e5} se queda sin apoyo.', 'They strike, but {e5} loses its support.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.'],
  'Nxd5',
  ['Nxe5', 'Peón: tienes dos atacantes y él un defensor.', 'A pawn: you have two attackers and they have one defender.', 'e5c6'],
], bad)
S('n-h6', 1, 'nf6', 'Dos Caballos y {h6}', 'Two Knights, then {h6}', 'N', [
  ['h6', 'Evita {Ng5}.', 'They stop {Ng5}.', 'h6g5'],
  ['O-O', 'Tú enrocas: vas por delante.', 'You castle: you are ahead.'],
  'd6',
  ['c3', 'Lo de siempre.', 'The usual move.', 'c3d4'],
  'Be7',
  ['Re1', 'La torre, a su sitio.', 'The rook, to its place.', 'e1e4'],
])
S('n-h6-bc5', 2, 'nf6', 'Dos Caballos, {h6} y {Bc5}', 'Two Knights, {h6} and {Bc5}', 'N h6 O-O', [
  ['Bc5', 'Al final, el alfil va donde siempre.', 'In the end the bishop goes to the usual place.', 'c5f2'],
  ['c3', 'Ya conoces esta posición.', 'You already know this position.', 'c3d4'],
])
S('n-h6-d5', 2, 'nf6', 'Dos Caballos, {h6} y {d5}: error', 'Two Knights, {h6} and {d5}: a mistake', 'N h6 O-O', [
  ['d5', 'Abre el centro sin enrocar.', 'They open the centre before castling.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.'],
  'Nxd5',
  ['Re1', 'Torre frente a su rey: {e5} cae.', 'The rook faces their king: {e5} will fall.', 'e1e5'],
  ['Bg4', 'Clava el caballo, o eso parece.', 'They pin the knight, or so it seems.', 'g4f3'],
  ['Nxe5', '¡Tómalo! Si se come tu dama, {Nxc6+} es jaque de tu torre y la recuperas.', 'Take it! If they grab your queen, {Nxc6+} is check from your rook and you win it back.', 'e5g4'],
], bad)
S('n-d5', 1, 'nf6', 'Dos Caballos y golpea con {d5}', 'Two Knights and {d5}', 'N', [
  ['d5', 'Abre el centro enseguida.', 'They open the centre at once.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.'],
  'Nxd5',
  ['O-O', 'Rey a salvo, y ahora {e5} es tu objetivo.', 'King safe, and now {e5} is your target.', 'f3e5'],
  ['Bg4', 'Clava al que ataca {e5}.', 'They pin the piece that hits {e5}.', 'g4f3'],
  ['Re1', 'Otro atacante.', 'One more attacker.', 'e1e5'],
  'Be7',
  ['h3', 'Preguntas.', 'You ask.', 'h3g4'],
  'Bh5',
  ['g4', 'Se acabó la clavada.', 'No more pin.', 'g4h5'],
  'Bg6',
  ['Nxe5', 'Y el peón es tuyo.', 'And the pawn is yours.', 'e5c6'],
])
S('d5-be7', 1, 'nf6', 'Golpea con {d5} y enroca: error', 'Plays {d5} and castles: a mistake', 'E', [
  ['Be7', 'Prepara el enroque.', 'They get ready to castle.'],
  ['Re1', 'Siempre igual: la torre contra {e5}.', 'Always the same: the rook against {e5}.', 'e1e5'],
  ['O-O', 'Enroca y se olvida de {e5}.', 'They castle and forget about {e5}.'],
  ['Nxe5', 'Peón.', 'A pawn.', 'e5c6'],
  'Nxe5',
  ['Rxe5', 'Peón de más, y {d5} atacado.', 'A pawn up, and {d5} is hit.', 'e5d5'],
], { mistake: 2 })
S('d5-be6', 1, 'nf6', 'Golpea con {d5} y pone {Be6}', 'Plays {d5}, then {Be6}', 'E', [
  ['Be6', 'Defiende el caballo.', 'They defend the knight.', 'e6d5'],
  ['Re1', 'La torre contra {e5}. Detrás están el alfil y el rey.', 'The rook against {e5}. The bishop and the king are right behind.', 'e1e5'],
  ['Bd6', 'Lo defiende.', 'They defend it.', 'd6e5'],
  ['d4', 'Otro golpe a {e5}: todo está en tu columna.', 'Another blow at {e5}: it is all on your file.', 'd4e5'],
])
S('d5-bc5', 2, 'nf6', 'Golpea con {d5} y pone {Bc5}', 'Plays {d5}, then {Bc5}', 'E', [
  ['Bc5', 'Mira a {f2} y descuida {e5}.', 'It eyes {f2} and neglects {e5}.', 'c5f2'],
  ['Re1', 'La torre contra {e5}, como siempre.', 'The rook against {e5}, as always.', 'e1e5'],
  'O-O',
  ['Nxe5', 'Cómelo.', 'Take it.', 'e5c6'],
  'Nxe5',
  ['Rxe5', 'Y ahora atacas el caballo dos veces.', 'And now you hit the knight twice.', 'e5d5'],
])
S('d5-bd6', 2, 'nf6', 'Golpea con {d5} y pone {Bd6}: error', 'Plays {d5}, then {Bd6}: a mistake', 'E', [
  ['Bd6', 'Defiende {e5}, pero tapa a su dama.', 'It defends {e5} but blocks the queen.', 'd6e5'],
  ['Bxd5', 'El caballo se había quedado sin defensa.', 'The knight had lost its defender.', 'd5c6'],
], bad)
S('d5-nb6', 3, 'nf6', 'Golpea con {d5} y retira el caballo', 'Plays {d5} and moves the knight back', 'E', [
  ['Nb6', 'Ataca tu alfil.', 'They hit your bishop.', 'b6c4'],
  ['Bb5', 'Clavas al que defiende {e5}.', 'You pin the defender of {e5}.', 'b5c6'],
])
S('d5-f6', 3, 'nf6', 'Golpea con {d5} y sostiene con {f6}', 'Plays {d5} and holds with {f6}', 'E', [
  ['f6', 'Defiende {e5}, pero abre la diagonal hacia su rey.', 'It defends {e5} but opens the diagonal to the king.', 'f6e5'],
  ['d4', 'Con su rey en medio, abre todo lo que puedas.', 'With their king in the middle, open everything you can.', 'd4e5'],
])
S('n-d6', 1, 'nf6', 'Dos Caballos y {d6}: error', 'Two Knights and {d6}: a mistake', 'N', [
  ['d6', 'Natural, pero encierra a su alfil: no puede enrocar.', 'Natural, but it shuts the bishop in: they cannot castle.', 'd6e5'],
  ['Ng5', 'Dos piezas contra {f7}, y nadie más lo defiende.', 'Two pieces against {f7}, and nobody else defends it.', 'g5f7'],
  ['d5', 'Tiene que dar otro paso con el mismo peón.', 'They have to move the same pawn again.', 'd5c4'],
  ['exd5', 'Tomas.', 'You take.'],
  ['Na5', 'Ataca el alfil.', 'They hit the bishop.', 'a5c4'],
  ['Bb5+', 'Lo salvas con jaque.', 'You save it with check.', 'b5e8'],
  ['c6', 'Tapa.', 'They block.', 'c6b5'],
  ['dxc6', 'Otro peón.', 'Another pawn.'],
  'bxc6',
  ['Ba4', 'Te apartas con un peón de más.', 'You step away, a pawn up.', 'a4c6'],
], bad)
S('n-d6-nxd5', 2, 'nf6', '{d6}, {d5} y retoma con el caballo: error', '{d6}, {d5} and the knight takes back: a mistake', 'N d6 Ng5 d5 exd5', [
  ['Nxd5', 'Recupera el peón, pero {f7} sigue solo.', 'They win the pawn back, but {f7} is still alone.'],
  ['O-O', 'Rey a salvo: ahora la dama puede ir a {f3} o a {h5} y la torre a {e1}.', 'King safe: now the queen can go to {f3} or {h5}, and the rook to {e1}.'],
], bad)
S('n-d6-be6', 2, 'nf6', 'Dos Caballos, {d6} y tapa con {Be6}: error', 'Two Knights, {d6} and blocks with {Be6}: a mistake', 'N d6 Ng5', [
  ['Be6', 'Tapa tu alfil.', 'They block your bishop.', 'e6c4'],
  ['Nxe6', 'Quitas al que tapa.', 'You remove the blocker.', 'e6d8'],
  'fxe6',
  ['Bxe6', 'Peón de más, y su rey no puede enrocar tranquilo.', 'A pawn up, and their king has no quiet way to castle.'],
], bad)
S('n-d6-bg4', 3, 'nf6', '{d6} y ataca tu dama con {Bg4}: error', '{d6} and hits your queen with {Bg4}: a mistake', 'N d6 Ng5', [
  ['Bg4', 'Ataca la dama y olvida {f7}.', 'They hit the queen and forget {f7}.', 'g4d1'],
  ['Bxf7+', 'Primero el jaque.', 'The check first.', 'f7e8'],
  'Ke7',
  ['f3', 'Ahora echas a su alfil. Su rey ya no enrocará.', 'Now you kick their bishop. The king will never castle.', 'f3g4'],
], bad)
S('n-d6-qe7', 3, 'nf6', '{d6} y defiende con la dama: error', '{d6} and the queen defends: a mistake', 'N d6 Ng5', [
  ['Qe7', 'Defiende {f7}, pero hay dos atacantes.', 'It defends {f7}, but there are two attackers.', 'e7f7'],
  ['Bxf7+', 'Tomas con jaque.', 'You take with check.', 'f7e8'],
  'Kd8',
  ['Bb3', 'Te vuelves a casa con el peón.', 'You go home with the pawn.'],
], bad)
S('n-bb4', 2, 'nf6', 'Da jaque en {b4}', 'Checks on {b4}', 'N', [
  ['Bb4+', 'Un jaque que te ayuda.', 'A check that helps you.', 'b4e1'],
  ['c3', 'Tapas atacando: es la jugada que querías hacer.', 'You block with a threat: it is the move you wanted anyway.', 'c3b4'],
  'Ba5',
  ['b4', 'Otro empujón.', 'Another push.', 'b4a5'],
])
S('n-bb4-bc5', 2, 'nf6', 'Da jaque en {b4} y vuelve a {c5}', 'Checks on {b4} and goes back to {c5}', 'N Bb4+ c3', [
  ['Bc5', 'Ha usado dos turnos para llegar aquí.', 'It took two moves to get here.', 'c5f2'],
  ['b4', 'Y lo vuelves a echar.', 'And you kick it again.', 'b4c5'],
  'Bb6',
  ['a4', 'Amenazas {a5}: su alfil se queda sin sitio.', 'You threaten {a5}: their bishop is running out of room.', 'a4a5'],
])
S('n-na5', 2, 'nf6', 'Ataca el alfil y deja {e5}: error', 'Hits the bishop and leaves {e5}: a mistake', 'N', [
  ['Na5', 'Ataca el alfil, pero suelta {e5}.', 'They hit the bishop but let go of {e5}.', 'a5c4'],
  ['Nxe5', 'Peón, y atacas {f7}.', 'A pawn, and you hit {f7}.', 'e5f7'],
  'Nxc4',
  ['Nxc4', 'Cambiáis, y te queda un peón de más.', 'You trade, and you are left a pawn up.'],
], bad)
S('n-nd4', 2, 'nf6', 'Dos Caballos y salta a {d4}: error', 'Two Knights and a jump to {d4}: a mistake', 'N', [
  ['Nd4', 'Mueve otra vez la misma pieza.', 'They move the same piece again.', 'd4f3'],
  ['Nxd4', 'Cambias: su peón sale del centro.', 'You trade: their pawn leaves the centre.'],
  'exd4',
  ['O-O', 'Rey a salvo y más piezas en juego. {c3} atacará ese peón.', 'King safe and more pieces in play. {c3} will hit that pawn.'],
], bad)
S('n-a6', 3, 'nf6', 'Dos Caballos y {a6}', 'Two Knights and {a6}', 'N', [
  ['a6', 'Un turno sin sacar pieza.', 'A move without developing.'],
  ['O-O', 'Tú sí avanzas.', 'You do make progress.'],
])
S('n-g6', 3, 'nf6', 'Dos Caballos y {g6}: error', 'Two Knights and {g6}: a mistake', 'N', [
  ['g6', 'Quiere poner el alfil en {g7}, pero es lento.', 'They want the bishop on {g7}, but it is slow.'],
  ['Ng5', 'A por {f7} antes de que enroque.', 'Go for {f7} before they castle.', 'g5f7'],
], bad)

// ── 3…h6 ──
S('h6-nxd4', 1, 'h6', '{h6} y cambia caballos en {d4}', '{h6} and trades knights on {d4}', 'I', [
  ['h6', 'Pierde un turno por miedo a {Ng5}.', 'They lose a move, afraid of {Ng5}.', 'h6g5'],
  ['d4', 'Si no toca el centro, tú sí: ábrelo.', 'If they leave the centre alone, you do not: open it.', 'd4e5'],
  ['exd4', 'Toma.', 'They take.'],
  ['Nxd4', 'Retomas: pieza en el centro.', 'You take back: a piece in the centre.', 'd4c6'],
  ['Nxd4', 'Cambia.', 'They trade.'],
  ['Qxd4', 'Tu dama manda en el centro y ya no hay caballo que la eche.', 'Your queen rules the centre, and there is no knight left to kick it.', 'd4g7'],
  ['d6', 'Se defiende.', 'They defend.'],
  ['Nc3', 'Otra pieza. Vas por delante.', 'One more piece. You are ahead.', 'c3d5'],
])
S('h6-nxd4-nf6', 2, 'h6', '{h6}, cambia en {d4} y saca {Nf6}: error', '{h6}, trades on {d4} and plays {Nf6}: a mistake', 'H exd4 Nxd4 Nxd4 Qxd4', [
  ['Nf6', 'Natural, pero el caballo no está seguro.', 'Natural, but the knight is not safe.', 'f6e4'],
  ['e5', 'Lo echas del centro.', 'You kick it from the centre.', 'e5f6'],
], bad)
S('h6-nxd4-qf6', 2, 'h6', '{h6}, cambia en {d4} y ofrece damas: error', '{h6}, trades on {d4} and offers queens: a mistake', 'H exd4 Nxd4 Nxd4 Qxd4', [
  ['Qf6', 'Ofrece cambiar las damas.', 'They offer to trade queens.', 'f6d4'],
  ['e5', 'No cambias: la atacas.', 'You do not trade: you hit it.', 'e5f6'],
], bad)
S('h6-nxd4-c5', 3, 'h6', '{h6}, cambia en {d4} y echa a la dama: error', '{h6}, trades on {d4} and kicks the queen: a mistake', 'H exd4 Nxd4 Nxd4 Qxd4', [
  ['c5', 'Echa a la dama, pero {d5} y {d6} se quedan sin peón que las cuide.', 'It kicks the queen, but no pawn guards {d5} or {d6} any more.', 'c5d4'],
  ['Qd3', 'Te apartas. El caballo irá a {c3} y a {d5}.', 'You step away. The knight will go to {c3} and {d5}.'],
], bad)
S('h6-bc5', 1, 'h6', '{h6} y alfil a {c5}: error', '{h6} and bishop to {c5}: a mistake', 'H exd4 Nxd4', [
  ['Bc5', 'Ataca tu caballo… y el alfil se queda sin defensa.', 'They hit your knight, but the bishop is undefended.', 'c5d4'],
  ['Bxf7+', '¡Das el alfil para sacar a su rey!', 'You give the bishop to drag the king out!', 'f7e8'],
  'Kxf7',
  ['Qh5+', 'Jaque al rey y al alfil a la vez.', 'You hit the king and the bishop at once.', 'h5c5'],
  'g6',
  ['Qxc5', 'Recuperas la pieza con un peón de más. Su rey está al aire.', 'You win the piece back with an extra pawn. Their king is exposed.', 'c5c6'],
], bad)
S('h6-ne5', 1, 'h6', '{h6} y ataca el alfil con {Ne5}', '{h6} and hits the bishop with {Ne5}', 'H exd4 Nxd4', [
  ['Ne5', 'Ataca tu alfil.', 'They hit your bishop.', 'e5c4'],
  ['Bb3', 'Lo guardas. Después, {f4} echará al caballo.', 'You keep it. Next, {f4} will kick the knight.', 'b3f7'],
])
S('h6-nf6', 2, 'h6', '{h6} y ataca {e4}', '{h6} and hits {e4}', 'H exd4 Nxd4', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nc3', 'Lo defiendes sacando pieza.', 'You defend it and develop.', 'c3e4'],
])
S('h6-qf6', 2, 'h6', '{h6} y dama a {f6}', '{h6} and queen to {f6}', 'H exd4 Nxd4', [
  ['Qf6', 'Dama y caballo contra {d4}.', 'Queen and knight against {d4}.', 'f6d4'],
  ['Nb5', 'Saltas atacando {c7}: jaque y torre.', 'You jump and hit {c7}: check, and the rook too.', 'b5c7'],
  ['Bc5', 'Amenaza mate en {f2}.', 'They threaten mate on {f2}.', 'f6f2'],
  ['O-O', 'La torre defiende y {c7} sigue cayendo.', 'The rook defends, and {c7} is still falling.', 'f1f2'],
])
S('h6-exd4-d6', 2, 'h6', '{h6}, toma en {d4} y juega {d6}', '{h6}, takes on {d4} and plays {d6}', 'H exd4 Nxd4', [
  ['d6', 'Se queda detrás.', 'They stay back.', 'd6e5'],
  ['Nc3', 'Sacas otra pieza. El centro es tuyo.', 'You bring another piece. The centre is yours.', 'c3d5'],
])
S('h6-d6', 1, 'h6', '{h6} y defiende con {d6}', '{h6} and defends with {d6}', 'H', [
  ['d6', 'Aguanta {e5}.', 'They hold {e5}.', 'd6e5'],
  ['Nc3', 'Defiendes {e4} y sacas pieza. Ya tienes tres fuera, y él una.', 'You defend {e4} and develop. You have three pieces out, and they have one.', 'c3e4'],
])
S('h6-d4-nf6', 2, 'h6', '{h6} y deja {e5}: error', '{h6} and leaves {e5}: a mistake', 'H', [
  ['Nf6', 'Ataca {e4} y se olvida de {e5}.', 'They hit {e4} and forget {e5}.', 'f6e4'],
  ['Nxe5', 'Peón, y miras a {f7}.', 'A pawn, and you eye {f7}.', 'e5f7'],
  'Nxe5',
  ['dxe5', 'Retomas y atacas su caballo.', 'You take back and hit the knight.', 'e5f6'],
], bad)
S('h6-bd6', 3, 'h6', '{h6} y alfil a {d6}: error', '{h6} and bishop to {d6}: a mistake', 'H', [
  ['Bd6', 'Tapa su propio peón d.', 'It blocks its own d-pawn.', 'd6e5'],
  ['Nxe5', 'Se queda sin centro. Y {f4} echará a la pieza que tome en {e5}.', 'Their centre is gone. And {f4} will kick whatever takes on {e5}.', 'e5c6'],
], bad)
S('h6-d4-nxd4', 3, 'h6', '{h6} y come en {d4} con el caballo: error', '{h6} and takes on {d4} with the knight: a mistake', 'H', [
  ['Nxd4', 'Suelta {e5}.', 'They let go of {e5}.', 'd4f3'],
  ['Nxe5', 'Atacas {f7}, y su caballo de {d4} cuelga.', 'You hit {f7}, and their knight on {d4} is hanging.', 'e5f7'],
], bad)
S('h6-bb4', 3, 'h6', '{h6} y jaque en {b4}: error', '{h6} and a check on {b4}: a mistake', 'H exd4 Nxd4', [
  ['Bb4+', 'Un jaque sin apoyo.', 'A check with nothing behind it.', 'b4e1'],
  ['c3', 'Tapas atacando el alfil.', 'You block and hit the bishop.', 'c3b4'],
], bad)

// ── 3…d6 ──
S('d6-nxd4', 1, 'd6', '{d6} y cambia todo en {d4}', '{d6} and trades everything on {d4}', 'I', [
  ['d6', 'Defiende {e5}, pero encierra a su alfil.', 'It defends {e5} but shuts the bishop in.', 'd6e5'],
  ['d4', 'Golpea ya: tú tienes más piezas fuera.', 'Strike now: you have more pieces out.', 'd4e5'],
  ['exd4', 'Cambia.', 'They trade.'],
  ['Nxd4', 'Caballo al centro.', 'Knight to the centre.', 'd4c6'],
  'Nxd4',
  ['Qxd4', 'Y ahora la dama. Nadie la molesta.', 'And now the queen. Nobody bothers it.', 'd4g7'],
  'Nf6',
  ['Nc3', 'Defiendes {e4}. Tienes más sitio y puedes enrocar donde quieras.', 'You defend {e4}. You have more space and can castle on either side.', 'c3e4'],
])
S('d6-exd4-nf6', 2, 'd6', '{d6}, toma en {d4} y saca {Nf6}', '{d6}, takes on {d4} and plays {Nf6}', 'D exd4 Nxd4', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nc3', 'Defendido.', 'Defended.', 'c3e4'],
])
S('d6-bg4', 1, 'd6', '{d6} y clava con {Bg4}: error', '{d6} and the {Bg4} pin: a mistake', 'D', [
  ['Bg4', 'Clava el caballo, pero {f7} y {b7} se quedan solos.', 'They pin the knight, but {f7} and {b7} are left alone.', 'g4f3'],
  ['h3', 'Que decida ya.', 'Make them decide now.', 'h3g4'],
  ['Bxf3', 'Cambia.', 'They trade.'],
  ['Qxf3', '¡Ojo! Dama y alfil miran a {f7}: amenazas mate.', 'Watch this! Queen and bishop eye {f7}: you threaten mate.', 'f3f7'],
  ['Nxd4', 'Come un peón y no lo ve.', 'They grab a pawn and miss it.', 'd4f3'],
  ['Qxf7#', '¡Mate! El alfil protege a la dama.', 'Checkmate! The bishop protects the queen.', 'c4f7'],
], bad)
S('d6-bg4-nf6', 2, 'd6', '{Bg4}, cambia y para el mate', '{Bg4}, trades and stops the mate', 'D Bg4 h3 Bxf3 Qxf3', [
  ['Nf6', 'Tapa a tu dama.', 'They block your queen.'],
  ['d5', 'Echas al caballo. Tienes los dos alfiles y más centro.', 'You kick the knight. You have both bishops and more centre.', 'd5c6'],
])
S('d6-bg4-qf6', 3, 'd6', '{Bg4}, cambia y defiende con la dama: error', '{Bg4}, trades and the queen defends: a mistake', 'D Bg4 h3 Bxf3 Qxf3', [
  ['Qf6', 'Ofrece cambiar damas.', 'They offer to trade queens.', 'f6f3'],
  ['Qb3', 'No, gracias: atacas {b7} y {f7} a la vez.', 'No, thanks: you hit {b7} and {f7} at once.', 'b3b7'],
], bad)
S('d6-bg4-bh5', 1, 'd6', '{Bg4} y mantiene la clavada', '{Bg4} and keeps the pin', 'D Bg4 h3', [
  ['Bh5', 'Mantiene la clavada.', 'They keep the pin.', 'h5f3'],
  ['g4', 'Se la quitas. No tiene piezas cerca para aprovecharlo.', 'You break it. They have no pieces nearby to exploit it.', 'g4h5'],
  'Bg6',
  ['d5', 'Y echas al caballo.', 'And you kick the knight.', 'd5c6'],
])
S('d6-be6', 1, 'd6', '{d6} y tapa con {Be6}: error', '{d6} and blocks with {Be6}: a mistake', 'D', [
  ['Be6', 'Enfrenta alfiles.', 'They face your bishop.', 'e6c4'],
  ['d5', 'La horquilla: tu peón ataca alfil y caballo.', 'The fork: your pawn hits bishop and knight.', 'd5e6'],
], bad)
S('d6-nf6', 2, 'd6', '{d6} y ataca {e4}', '{d6} and hits {e4}', 'D', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nc3', 'Lo defiendes con otra pieza.', 'You defend it with another piece.', 'c3e4'],
])
S('d6-dxnxd4', 3, 'd6', '{d6} y come en {d4} con el caballo', '{d6} and takes on {d4} with the knight', 'D', [
  ['Nxd4', 'Cambia caballos.', 'They trade knights.', 'd4f3'],
  ['Nxd4', 'Tomas.', 'You take.'],
  'exd4',
  ['Qxd4', 'La dama en el centro, y nadie la echa.', 'The queen in the centre, and nobody kicks it.', 'd4g7'],
])

// ── 3…Nd4 ──
S('nd4-d6', 1, 'nd4', 'La trampa del caballo en {d4}', 'The knight trap on {d4}', 'I', [
  ['Nd4', 'Una trampa: te regala {e5}. No lo comas: {Qg5} ataca {e5} y {g2}.', 'A trap: they offer you {e5}. Do not take it: {Qg5} hits {e5} and {g2}.', 'd4f3'],
  ['Nxd4', 'Cambias, y se acabó la trampa.', 'You trade, and the trap is gone.'],
  'exd4',
  ['O-O', 'Rey a salvo. La única pieza que había sacado ya no está.', 'King safe. The only piece they had out is gone.'],
  ['d6', 'Empieza a salir.', 'They start to come out.'],
  ['c3', 'Abres el centro mientras su rey sigue en medio.', 'You open the centre while their king is still in the middle.', 'c3d4'],
], bad)
S('nd4-bc5', 1, 'nd4', 'Salta a {d4} y saca {Bc5}: error', 'Jumps to {d4} and plays {Bc5}: a mistake', 'G', [
  ['Bc5', 'Defiende {d4}, pero ¿quién defiende al alfil?', 'It defends {d4}, but who defends the bishop?', 'c5d4'],
  ['Bxf7+', 'Sacas a su rey.', 'You drag the king out.', 'f7e8'],
  'Kxf7',
  ['Qh5+', 'Rey y alfil atacados.', 'King and bishop, both hit.', 'h5c5'],
  'g6',
  ['Qxc5', 'Pieza recuperada y peón de más.', 'You win the piece back and are a pawn up.', 'c5d4'],
], bad)
S('nd4-nf6', 2, 'nd4', 'Salta a {d4} y saca {Nf6}', 'Jumps to {d4} and plays {Nf6}', 'G', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Re1', 'Lo defiendes: {e5} viene con fuerza.', 'You defend it: {e5} will come with force.', 'e1e4'],
])
S('nd4-c5', 3, 'nd4', 'Salta a {d4} y lo apoya con {c5}: error', 'Jumps to {d4} and backs it with {c5}: a mistake', 'G', [
  ['c5', 'Otro peón, y ninguna pieza fuera.', 'Another pawn, and no pieces out.', 'c5d4'],
  ['c3', 'Abre el centro ya.', 'Open the centre now.', 'c3d4'],
], bad)

// ── Otras ──
S('be7', 1, 'otras', 'Alfil a {e7}', 'Bishop to {e7}', 'I', [
  ['Be7', 'Modesto: no ataca nada.', 'Modest: it attacks nothing.'],
  ['d4', 'La regla: si no toca el centro, {d4}.', 'The rule: if they leave the centre alone, {d4}.', 'd4e5'],
  ['exd4', 'Toma.', 'They take.'],
  ['Nxd4', 'Retomas en el centro.', 'You take back in the centre.', 'd4c6'],
  'Nf6',
  ['Nc3', 'Defiendes {e4}. Más sitio y más piezas.', 'You defend {e4}. More space and more pieces.', 'c3e4'],
])
S('be7-d6', 1, 'otras', 'Alfil a {e7} y {d6}', 'Bishop to {e7} and {d6}', 'I Be7 d4', [
  ['d6', 'Aguanta el centro.', 'They hold the centre.', 'd6e5'],
  ['Nc3', 'Sacas pieza.', 'You develop.', 'c3d5'],
  'Nf6',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['h3', 'Sin {Bg4}, tu centro aguanta solo.', 'With no {Bg4}, your centre holds on its own.', 'h3g4'],
])
S('be7-nxd4', 3, 'otras', 'Alfil a {e7} y come con el caballo: error', 'Bishop to {e7} and the knight takes: a mistake', 'I Be7 d4', [
  ['Nxd4', 'Suelta {e5}.', 'They let go of {e5}.', 'd4f3'],
  ['Nxe5', 'Mejor que cambiar: atacas {f7} y su caballo cuelga.', 'Better than trading: you hit {f7}, and their knight is hanging.', 'e5f7'],
], bad)
S('f5', 1, 'otras', 'Ataca con {f5}: error', 'Attacks with {f5}: a mistake', 'I', [
  ['f5', 'Valiente, pero abre el camino a su rey.', 'Brave, but it opens the road to the king.', 'f5e4'],
  ['d4', 'Abres más: tú tienes las piezas fuera.', 'You open more: your pieces are out.', 'd4e5'],
  ['fxe4', 'Ataca tu caballo.', 'They hit your knight.', 'e4f3'],
  ['Nxe5', 'Salta adelante: {f7} otra vez.', 'It jumps forward: {f7} again.', 'e5f7'],
  'Nxe5',
  ['dxe5', 'Retomas. Tu alfil no le deja enrocar.', 'You take back. Your bishop stops them castling.', 'c4g8'],
], bad)
S('f5-exd4', 3, 'otras', '{f5} y toma en {d4}', '{f5} and takes on {d4}', 'I f5 d4', [
  ['exd4', 'Cambia en el centro.', 'They trade in the centre.'],
  ['e5', 'Pasas de largo: su caballo se queda sin {f6}.', 'You push past: their knight loses {f6}.', 'e5f6'],
])
S('f5-d6', 2, 'otras', '{f5} y defiende con {d6}: error', '{f5} and defends with {d6}: a mistake', 'I f5 d4', [
  ['d6', 'Sostiene {e5}.', 'They hold {e5}.', 'd6e5'],
  ['Ng5', 'Con {f5} jugado, {f7} es un agujero.', 'With {f5} played, {f7} is a hole.', 'g5f7'],
], bad)
S('f6', 2, 'otras', 'Defiende con {f6}: error', 'Defends with {f6}: a mistake', 'I', [
  ['f6', 'Le quita {f6} a su caballo y abre la diagonal.', 'It takes {f6} from the knight and opens the diagonal.', 'f6e5'],
  ['d4', 'Ábrelo todo.', 'Open everything.', 'd4e5'],
  'exd4',
  ['O-O', 'Rey a salvo antes de recuperar. El suyo no puede enrocar.', 'King safe before taking back. Theirs cannot castle.', 'c4g8'],
], bad)
S('a6', 2, 'otras', 'Pierde un turno con {a6}: error', 'Loses a move with {a6}: a mistake', 'I', [
  ['a6', 'Ni pieza ni centro.', 'No piece, no centre.'],
  ['d4', 'Ya sabes la regla: {d4}.', 'You know the rule: {d4}.', 'd4e5'],
], bad)
S('qf6', 2, 'otras', 'Saca la dama a {f6}: error', 'Brings the queen to {f6}: a mistake', 'I', [
  ['Qf6', 'La dama le quita el sitio al caballo.', 'The queen takes the knight’s square.', 'f6f3'],
  ['Nc3', 'Vas a {d5}: dama y {c7} a la vez.', 'You are going to {d5}: the queen and {c7} at once.', 'c3d5'],
], bad)
S('bb4', 2, 'otras', 'Alfil a {b4}: error', 'Bishop to {b4}: a mistake', 'I', [
  ['Bb4', 'No ataca nada ahí.', 'It attacks nothing there.'],
  ['c3', 'Lo echas y preparas {d4}.', 'You kick it and prepare {d4}.', 'c3b4'],
  'Bc5',
  ['d4', 'Y otra vez, con todo el centro.', 'And again, taking the whole centre.', 'd4c5'],
], bad)
S('bb4-ba5', 3, 'otras', 'Alfil a {b4} y luego a {a5}', 'Bishop to {b4}, then {a5}', 'I Bb4 c3', [
  ['Ba5', 'Se guarda a un lado.', 'It hides at the side.'],
  ['d4', 'El centro es tuyo. Es un Evans sin dar el peón.', 'The centre is yours. It is an Evans without giving the pawn.', 'd4e5'],
])
S('d5', 2, 'otras', 'Golpea con {d5} de golpe: error', 'Hits with {d5} at once: a mistake', 'I', [
  ['d5', 'Muy pronto: nadie lo apoya bien.', 'Too soon: it is not well supported.', 'd5c4'],
  ['exd5', 'Tomas y atacas el caballo.', 'You take and hit the knight.', 'd5c6'],
  ['Na5', 'Ataca el alfil.', 'They hit the bishop.', 'a5c4'],
  ['Bb5+', 'Fuera con jaque.', 'Away with check.', 'b5e8'],
  'c6',
  ['dxc6', 'Dos peones de más por ahora.', 'Two pawns up for now.', 'c6b7'],
], bad)
S('na5', 2, 'otras', 'Ataca el alfil con {Na5}: error', 'Hits the bishop with {Na5}: a mistake', 'I', [
  ['Na5', 'Va a por el alfil y suelta {e5}.', 'They go for the bishop and let go of {e5}.', 'a5c4'],
  ['Nxe5', 'Peón, y {f7} atacado.', 'A pawn, and {f7} is hit.', 'e5f7'],
  'Nxc4',
  ['Nxc4', 'Peón de más.', 'A pawn up.'],
], bad)
S('nh6', 3, 'otras', 'Caballo a {h6}: error', 'Knight to {h6}: a mistake', 'I', [
  ['Nh6', 'Defiende {f7} desde el borde.', 'It defends {f7} from the edge.', 'h6f7'],
  ['d4', 'La regla. Y ahora tu otro alfil mira a {h6}.', 'The rule. And now your other bishop eyes {h6}.', 'c1h6'],
], bad)
S('nge7', 3, 'otras', 'Los dos caballos juntos: {Nge7}: error', 'Both knights together: {Nge7}: a mistake', 'I', [
  ['Nge7', 'Se estorban y tapan al alfil.', 'They get in each other’s way and block the bishop.'],
  ['d4', 'Ábrele el centro.', 'Open the centre.', 'd4e5'],
], bad)
S('g6', 3, 'otras', 'Prepara el alfil con {g6}', 'Prepares the bishop with {g6}', 'I', [
  ['g6', 'Lento.', 'Slow.'],
  ['d4', 'Tú, al centro.', 'You go for the centre.', 'd4e5'],
  'exd4',
  ['c3', 'Ofreces otro cambio: quieres dos peones en el centro.', 'You offer another trade: you want two pawns in the centre.', 'c3d4'],
])
S('bd6', 3, 'otras', 'Alfil a {d6}: error', 'Bishop to {d6}: a mistake', 'I', [
  ['Bd6', 'Tapa su peón d: su otro alfil se queda dentro.', 'It blocks the d-pawn: the other bishop is stuck inside.', 'd6e5'],
  ['d4', 'A por {e5}.', 'Go for {e5}.', 'd4e5'],
], bad)
S('qe7', 3, 'otras', 'Dama a {e7}: error', 'Queen to {e7}: a mistake', 'I', [
  ['Qe7', 'Tapa al alfil: tardará en enrocar.', 'It blocks the bishop: castling will take a while.', 'e7e5'],
  ['O-O', 'Tú ya estás listo. Después, {d4}.', 'You are ready. Next, {d4}.'],
], bad)

// ── No llega a la Italiana ──
S('no-d6', 1, 'antes', 'Segunda jugada: {d6}', 'Second move: {d6}', 'e4 e5 Nf3', [
  ['d6', 'Sólido, pero pasivo.', 'Solid, but passive.', 'd6e5'],
  ['d4', 'La misma regla de siempre: al centro.', 'The same rule as always: go for the centre.', 'd4e5'],
  ['exd4', 'Cambia.', 'They trade.'],
  ['Nxd4', 'Retomas en el centro.', 'You take back in the centre.', 'd4f5'],
  'Nf6',
  ['Nc3', 'Defiendes {e4} sacando pieza.', 'You defend {e4} and develop.', 'c3e4'],
])
S('no-d6-bg4', 2, 'antes', 'Segunda jugada {d6} y clava con {Bg4}: error', 'Second move {d6}, then {Bg4}: a mistake', 'e4 e5 Nf3 d6 d4', [
  ['Bg4', 'Clava el caballo para defender {e5} de lejos.', 'They pin the knight to protect {e5} from afar.', 'g4f3'],
  ['dxe5', 'Tomas: si retoma, cambiáis damas y cae {e5}.', 'You take: if they take back, queens come off and {e5} falls.', 'e5d6'],
  ['Bxf3', 'Tiene que cambiar.', 'They have to trade.'],
  ['Qxf3', 'La dama retoma.', 'The queen takes back.'],
  'dxe5',
  ['Bc4', 'Dama y alfil contra {f7}: amenazas mate.', 'Queen and bishop against {f7}: you threaten mate.', 'c4f7'],
], bad)
S('no-petrov', 1, 'antes', 'La Petrov: {Nf6}', 'The Petrov: {Nf6}', 'e4 e5 Nf3', [
  ['Nf6', 'La defensa Petrov: ataca {e4} en vez de defender.', 'The Petrov Defence: it attacks {e4} instead of defending.', 'f6e4'],
  ['Nxe5', 'Comes el peón.', 'You take the pawn.', 'e5f7'],
  ['d6', 'Echa al caballo antes de comer.', 'They kick the knight before taking.', 'd6e5'],
  ['Nf3', 'Vuelves a casa.', 'You go back home.'],
  'Nxe4',
  ['d4', 'Tu peón al centro. Después, {Bd3} y enroque.', 'Your pawn takes the centre. Next, {Bd3} and castling.'],
])
S('no-petrov-nxe4', 2, 'antes', 'La Petrov y come enseguida', 'The Petrov, taking at once', 'e4 e5 Nf3 Nf6 Nxe5', [
  ['Nxe4', 'Come sin echar antes a tu caballo.', 'They take without kicking your knight first.', 'e4f2'],
  ['Qe2', 'Atacas el caballo. Si se va, {Nc6+} destapa un jaque y cae su dama.', 'You hit the knight. If it leaves, {Nc6+} uncovers a check and wins the queen.', 'e2e4'],
])

// ── ¿Y ahora qué? ──
P('paseo', 1, 'El paseo del caballo', 'The knight’s walk', 'K O-O Re1 a6 Bb3 Ba7 h3 h6 Nbd2', [
  ['Nf1', 'El caballo pasa por donde estaba la torre.', 'The knight goes through the square the rook left.'],
  ['Ng3', 'Mira a {f5}, muy cerca de su rey.', 'It eyes {f5}, very close to their king.'],
  ['Be3', 'Enfrentas su mejor alfil.', 'You face their best bishop.'],
  ['d4', 'Con todo listo, abres el centro.', 'With everything ready, you open the centre.'],
], 'No corras con {d4}: primero las piezas. Quien rompe preparado, manda.', 'Do not rush {d4}: pieces first. Whoever opens the centre prepared is in charge.')
P('centro', 1, 'La dama en el centro', 'The queen in the centre', 'D exd4 Nxd4 Nxd4 Qxd4 Nf6 Nc3', [
  ['Bg5', 'Clavas su caballo.', 'You pin the knight.'],
  ['O-O-O', 'Rey a salvo y torre en la columna d.', 'King safe, and a rook on the d-file.'],
  ['f4', 'Preparas {e5}.', 'You prepare {e5}.'],
  ['Rhe1', 'La última torre, detrás del peón e.', 'The last rook, behind the e-pawn.'],
], 'Tienes más sitio: no cambies piezas porque sí. El golpe es {e5}.', 'You have more space: do not trade pieces for nothing. The strike is {e5}.')
P('peon-e5', 2, 'Te has comido {e5}', 'You have won {e5}', 'E Be7 Re1 O-O Nxe5 Nxe5 Rxe5', [
  ['Re1', 'La torre vuelve a casa.', 'The rook goes back home.'],
  ['Nd2', 'El caballo entra en juego.', 'The knight joins in.'],
  ['Nf3', 'Defiende a tu rey y mira a {e5}.', 'It guards your king and eyes {e5}.'],
  ['c3', 'Cierras {d4} a sus piezas.', 'You shut {d4} to their pieces.'],
], 'Con un peón de más, cambia piezas: cada cambio te acerca a ganar.', 'When you are a pawn up, trade pieces: every trade brings you closer to winning.')
P('sitio', 2, 'Has cambiado alfiles en {e6}', 'You traded bishops on {e6}', 'K Be6 Bxe6 fxe6 b4', [
  ['a4', 'Más sitio: amenazas encerrar al alfil.', 'More space: you threaten to trap the bishop.'],
  ['Nbd2', 'El caballo va camino de {c4}.', 'The knight is on its way to {c4}.'],
  ['Nc4', 'Ataca {b6} y {e5}.', 'It hits {b6} and {e5}.'],
  ['Be3', 'Tu última pieza menor.', 'Your last minor piece.'],
], 'Sus peones doblados no se van a arreglar: no tengas prisa.', 'Their doubled pawns are not going away: take your time.')

// ── Lo que no debes hacer ──
V('trampa-nd4', 1, 'Caer en la trampa de {Nd4}', 'Falling for the {Nd4} trap', 'I Nd4', 'Nxe5', 'Qg5 Nxf7 Qxg2', 'Su dama entra en {g2}, y detrás vienen la torre y el mate.', 'The queen crashes into {g2}, with the rook and mate to follow.', 'Nxd4', 'Cambias el caballo y no queda trampa.', 'You trade the knight and no trap is left.')
V('h3-ng4', 1, 'Echar al caballo sin mirar {f2}', 'Kicking the knight without checking {f2}', 'K O-O Re1 Ng4', 'h3', 'Nxf2', 'Caballo y alfil entran en {f2} y atacan tu dama.', 'Knight and bishop crash into {f2} and hit your queen.', 'Re2', 'Primero defiendes {f2}. Después echas al caballo.', 'First you defend {f2}. Then you kick the knight.')
V('gxf3', 2, 'Retomar en {f3} con el peón', 'Taking back on {f3} with the pawn', 'K Bg4 h3 Bxf3', 'gxf3', 'Qd7', 'Has roto la pared de tu rey y {h3} se queda solo.', 'You broke the wall in front of your king, and {h3} is alone.', 'Qxf3', 'La dama retoma y tu rey sigue tapado.', 'The queen takes back and your king stays covered.')
V('d4-corriendo', 2, 'Olvidar tu caballo atacado', 'Forgetting your attacked knight', 'I f5 d4 fxe4', 'dxe5', 'exf3', 'Has perdido un caballo por un peón.', 'You lost a knight for a pawn.', 'Nxe5', 'El caballo se salva comiendo, y mira a {f7}.', 'The knight escapes by taking, and eyes {f7}.')
V('damas', 2, 'Cambiar las damas sin motivo', 'Trading queens for no reason', 'H exd4 Nxd4 Nxd4 Qxd4 Qf6', 'Qxf6', 'Nxf6', 'Le has sacado el caballo gratis y ya no hay ataque.', 'You developed the knight for them, and the attack is gone.', 'e5', 'La atacas y ganas sitio.', 'You hit it and gain space.')

// ── Partidas ──
const trap = { bad: true, ask: true }
J('XbWwr4Py', 'https://explorer.lichess.ovh/masters/pgn/XbWwr4Py',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 O-O c3 d6 Re1 a5 h3 h6 Nbd2 Be6 Bb5 Qb8 Nf1 Qa7 Qd2 Rad8 Ng3 Ne7 d4 Bb6 Qc2 Ng6 Be3 c6 Bd3 Rfe8 Qd2 d5 Bxh6 dxe4 Nxe4 Nxe4 Rxe4 Bd5 Rg4 e4 Nh4 exd3 Nf5 Be6 Bxg7 Bxf5 Qh6 Re6 Bh8',
  'Viswanathan Anand', 'Ding Liren', ['Stavanger', 'Stavanger'], 2019, '1-0', ['Partida rápida de desempate. El paseo del caballo hasta {f5} acaba en ataque de mate.', 'A fast tie-break game. The knight’s walk to {f5} ends in a mating attack.'], [
    [13, 'La posición de la guía, con el enroque antes.', 'The guide’s position, castling a little earlier.', 'e1e4'],
    [17, 'Los mismos pasos: {h3} y el caballo a {d2}.', 'The same steps: {h3} and the knight to {d2}.', 'd2f1'],
    [25, 'El paseo: {d2}, {f1} y {g3}. Ya mira a {f5}.', 'The walk: {d2}, {f1} and {g3}. It now eyes {f5}.', 'g3f5'],
    [37, 'Anand entra en {h6}: el alfil vale menos que ese agujero.', 'Anand crashes into {h6}: the hole is worth more than the bishop.', 'h6g7'],
    [43, 'La torre cambia de lado y apunta al rey.', 'The rook swings over and aims at the king.', 'g4g6'],
    [48, 'El alfil vuelve a tapar, y es un error. ¿Por dónde entras?', 'The bishop drops back to cover, and it is a mistake. How do you break in?', trap],
    [49, 'En {g7}, el agujero de siempre.', 'On {g7}, the same old hole.'],
    [50, 'Se come el caballo. ¿Cómo sigue el ataque?', 'He takes the knight. How does the attack go on?', { ask: true }],
    [51, 'La dama llega: con torre y alfil, no hay quien lo pare.', 'The queen arrives: with rook and bishop, nobody can stop it.', 'h6g6'],
    [52, 'Ataca la dama… y olvida una jugada preciosa.', 'He hits the queen, and misses a lovely move.', trap],
    [53, 'El alfil se aparta al rincón: ahora la dama da mate en {g7}. Ding se rindió.', 'The bishop steps into the corner: now the queen mates on {g7}. Ding resigned.', 'h6g7'],
  ])
J('uA0jaldF', 'https://explorer.lichess.ovh/masters/pgn/uA0jaldF',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O d6 c3 O-O Re1 h6 Nbd2 Be6 Bxe6 fxe6 Nf1 a5 Ng3 a4 Bd2 d5 b4 axb3 axb3 Rxa1 Qxa1 d4 Qb1 dxc3 Bxc3 Bc5 b4 Bb6 b5 Nd4 Bxd4 Bxd4 Qb3 Qd7 Nf5 Ng4 N5xd4 exd4 e5 h5 Qc4 Rxf3 gxf3 Nh6 Rc1 Nf5 Qxc7 Qd5 Qc2 Nh4 Qe2 Nxf3+ Kh1 Nxe5+ f3 Qxb5 Re1 Nxd3 Rd1',
  'Magnus Carlsen', 'Daniil Dubov', ['torneo por internet', 'online tournament'], 2021, '1-0', ['Contra los Dos Caballos, los mismos pasos: {d3}, {c3}, torre a {e1} y a esperar el fallo.', 'Against the Two Knights, the same steps: {d3}, {c3}, rook to {e1}, and wait for the slip.'], [
    [7, 'Tranquilo, como en la guía.', 'Calm, just like the guide.', 'd3e4'],
    [13, 'Todo en su sitio.', 'Everything in place.', 'e1e4'],
    [17, 'Cambia en {e6}: peones doblados.', 'He trades on {e6}: doubled pawns.'],
    [21, 'El mismo paseo: {d2}, {f1} y {g3}.', 'The same walk: {d2}, {f1} and {g3}.', 'g3f5'],
    [33, 'Dos piezas contra {e5}.', 'Two pieces against {e5}.', 'c3e5'],
    [43, 'El caballo llega a {f5}, su casa soñada.', 'The knight reaches {f5}, its dream square.', 'f5d4'],
    [44, 'Dubov ataca {f2} y deja caer una pieza. ¿La ves?', 'Dubov attacks {f2} and drops a piece. Do you see it?', trap],
    [45, 'Con el de {f5}: el otro se queda cuidando al rey. Pieza de más.', 'With the {f5} knight: the other one stays to guard the king. A piece up.', 'd4e6'],
    [47, 'Y el peón avanza: gana sitio cerca del rey negro.', 'And the pawn moves on: it gains space near Black’s king.'],
    [64, 'Come otro peón, pero a su caballo solo lo defiende la dama. ¿Cómo aprietas?', 'He grabs another pawn, but only the queen defends his knight. How do you press?', trap],
    [65, 'La torre empuja detrás de la dama.', 'The rook pushes from behind the queen.', 'e2e5'],
    [67, 'Dos atacantes contra el caballo y un solo defensor: cae. Dubov se rindió.', 'Two attackers against the knight and one defender: it falls. Dubov resigned.', 'd1d3'],
  ])
J('ZMXmZ10i', 'https://explorer.lichess.ovh/masters/pgn/ZMXmZ10i',
  'e4 e5 Nf3 Nc6 Bc4 d6 d4 Nf6 dxe5 dxe5 Qxd8+ Nxd8 Nc3 Bd6 Bg5 c6 O-O-O Bc7 Bh4 b5 Bb3 Nb7 Bg3 Nd7 Ne2 Nbc5 Ned4 f6 Nxc6 Nxb3+ axb3 Bb7 Ncd4 Rc8 Nxb5 Bxe4 Rhe1 Bg6 Nh4 Bb8 Nxg6 hxg6 f4 Ke7 Nd4 Kf7 Nf3 Nc5 fxe5 Nxb3+ Kb1 Nc5 b4 Na4 Rd7+ Ke6 Rxg7 Rc4 exf6+ Kxf6 Ree7 Rxb4+ Kc1 Rf8 Bxb8 Rbxb8 Rxa7 Nc3 Rgc7 Rb1+ Kd2 Ne4+ Ke3 Re8 Rf7+ Ke6 Kxe4 Kd6+ Kd3',
  'Levon Aronian', 'Vladislav Artemiev', ['torneo por internet', 'online tournament'], 2021, '1-0', ['Contra {d6}, el golpe {d4}. Aronian cambia damas y gana con las piezas mejor puestas.', 'Against {d6}, the {d4} strike. Aronian trades queens and wins with better placed pieces.'], [
    [7, 'La respuesta de la guía a {d6}.', 'The guide’s answer to {d6}.', 'd4e5'],
    [11, 'Otro camino: cambia damas, y el rey negro ya no enroca.', 'Another road: queens come off, and Black’s king can no longer castle.'],
    [17, 'Él sí enroca, y su torre entra en la columna d.', 'He does castle, and his rook takes the d-file.', 'd1d6'],
    [28, 'Artemiev defiende {e5} y descuida {c6}. ¿Lo comes?', 'Artemiev defends {e5} and neglects {c6}. Do you take it?', { ask: true }],
    [29, 'Claro: peón.', 'Of course: a pawn.', 'c6e5'],
    [34, 'La torre apunta a {c2}, pero {b5} está suelto.', 'The rook eyes {c2}, but {b5} is loose.', trap],
    [35, 'Otro peón, y el caballo mira a {c7} y {a7}.', 'Another pawn, and the knight eyes {c7} and {a7}.', 'b5c7'],
    [55, 'La torre entra en la séptima fila, con jaque.', 'The rook reaches the seventh rank, with check.', 'd7f7'],
    [61, 'Las dos torres en la séptima: el sueño de cualquier final.', 'Both rooks on the seventh: any endgame’s dream.', 'e7a7'],
    [74, 'Defiende el caballo con la torre. ¿Cómo lo ganas igual?', 'The rook defends the knight. How do you win it anyway?', trap],
    [75, 'Un jaque, y el rey tiene que elegir.', 'A check, and the king has to choose.', 'f7f6'],
    [79, 'Caballo ganado y rey a salvo. Artemiev se rindió.', 'The knight is won and the king is safe. Artemiev resigned.'],
  ])

save(
  {
    id: 'italiana', eco: 'C50', color: 'white', start: 'I', name: ['Italiana', 'Italian Game'],
    lead: ['Sacas caballo y alfil, defiendes con {d3} y enrocas. Los mismos pasos contra casi todo.', 'Knight and bishop out, {d3} to defend, and you castle. The same steps against almost everything.'],
    honest: ['No regala ventaja: si él juega bien, quedáis iguales. Lo bueno es que siempre sabes qué hacer.', 'It hands you no free advantage: if they play well, you are equal. The good part is that you always know what to do.'],
  },
  [['bc5', 'Saca el alfil a {c5}', 'Brings the bishop to {c5}'], ['nf6', 'Los Dos Caballos: {Nf6}', 'The Two Knights: {Nf6}'], ['h6', 'Pierde un turno con {h6}', 'Loses a move with {h6}'], ['d6', 'Defiende con {d6}', 'Defends with {d6}'], ['nd4', 'La trampa {Nd4}', 'The {Nd4} trap'], ['otras', 'Otras respuestas', 'Other replies'], ['antes', 'No llega a la Italiana', 'Never reaches the Italian']],
)
