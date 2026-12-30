// India de Rey (1.d4 Cf6 2.c4 g6 3.Cc3 Ag7), con negras. node scripts/guides/indiarey.mjs
import { maker } from './maker.mjs'
import { NO_C4, NO_C4_GROUPS, notC4 } from './sin-c4-g6.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['CD', 'CO O-O Nc6 d5 Ne7'],
  ['CO', 'KN Be2 e5'],
  ['KN', 'KE Nf3 O-O'],
  ['F', 'KE f4 O-O'],
  ['S', 'KE f3 O-O'],
  ['H', 'KE h3 O-O'],
  ['B', 'KE Bd3 O-O'],
  ['A', 'KE Be2 O-O'],
  ['KE', 'K e4 d6'],
  ['KF', 'K Nf3 O-O'],
  ['K', 'C Nc3 Bg7'],
  ['CN', 'C Nf3 Bg7'],
  ['C', 'd4 Nf6 c4 g6'],
  ...NO_C4,
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── La clásica: 5.Cf3 y 6.Ae2 ──
S('principal', 1, 'clasica', 'La India de Rey, de principio a fin', 'The King’s Indian, from start to finish', '', [
  ['d4', 'Ocupa el centro.', 'They take the centre.'],
  ['Nf6', 'Tu caballo ya vigila {e4}.', 'Your knight already watches {e4}.', 'f6e4'],
  ['c4', 'Más centro.', 'More centre.', 'c4d5'],
  ['g6', 'Tu alfil irá a {g7}. Le dejas el centro por ahora.', 'Your bishop goes to {g7}. You let them have the centre, for now.', 'f8g7'],
  ['Nc3', 'Prepara {e4}.', 'They prepare {e4}.', 'c3e4'],
  ['Bg7', 'La gran diagonal, y casi listo para enrocar.', 'The long diagonal, and nearly ready to castle.'],
  ['e4', 'Tres peones en el centro.', 'Three pawns in the centre.', 'e4e5'],
  ['d6', 'Frenas {e5} y preparas tu propio golpe.', 'You stop {e5} and prepare your own strike.', 'd6e5'],
  ['Nf3', 'Lo más jugado.', 'The most common move.', 'f3e5'],
  ['O-O', 'Primero el rey. Ya puedes golpear.', 'King first. Now you can strike.'],
  ['Be2', 'La variante clásica: prepara el enroque.', 'The Classical: getting ready to castle.'],
  ['e5', '¡El golpe! Si toma, retomas y tras el cambio de damas no pierdes nada.', 'The strike! If they take, you take back, and the queen trade costs you nothing.', 'e5d4'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['Nc6', 'Aprietas {d4}: le obligas a decidir.', 'You press {d4}: they have to decide.', 'c6d4'],
  ['d5', 'Cierra el centro y ataca tu caballo.', 'They close the centre and hit your knight.', 'd5c6'],
  ['Ne7', 'Hacia el lado de su rey. Con el centro cerrado, allí atacas tú.', 'Towards their king’s side. With the centre closed, that is where you attack.', 'e7g6'],
  ['Ne1', 'Quiere {Nd3} y avanzar {c5}.', 'They want {Nd3} and the {c5} push.', 'e1d3'],
  ['Nd7', 'Abres paso a tu peón f, y frenas {c5}.', 'You clear the way for the f-pawn, and slow {c5} down.', 'd7c5'],
  ['Be3', 'También empuja hacia {c5}.', 'More support for {c5}.', 'e3c5'],
  ['f5', 'Empieza tu ataque.', 'Your attack begins.', 'f5e4'],
  ['f3', 'Sostiene {e4}.', 'They hold {e4}.', 'f3e4'],
  ['f4', 'Ganas sitio y echas al alfil.', 'You gain space and kick the bishop.', 'f4e3'],
  'Bf2',
  ['g5', 'Ahora {g4}. Él corre por un lado y tú por el de su rey: ahí está el premio gordo.', 'Next comes {g4}. They run on one side, you run at their king: that is the bigger prize.', 'g5g4'],
])
S('cd-nd3', 2, 'clasica', 'Centro cerrado: {Ne1} y {Nd3}', 'Closed centre: {Ne1} and {Nd3}', 'CD Ne1 Nd7', [
  ['Nd3', 'Apoya {c5}.', 'They support {c5}.', 'd3c5'],
  ['f5', 'Tú, a lo tuyo.', 'You go about your business.', 'f5e4'],
])
S('cd-nd2', 2, 'clasica', 'Centro cerrado y {Nd2}', 'Closed centre and {Nd2}', 'CD', [
  ['Nd2', 'Prepara {b4} y {c5}.', 'They prepare {b4} and {c5}.', 'd2b3'],
  ['a5', 'Frenas {b4}: su ataque tardará más que el tuyo.', 'You hold back {b4}: their attack will be slower than yours.', 'a5b4'],
])
S('cd-b4', 2, 'clasica', 'La Bayoneta: {b4}', 'The Bayonet: {b4}', 'CD', [
  ['b4', 'Corre hacia {c5} sin perder tiempo.', 'They race to {c5} without delay.', 'b4c5'],
  ['Nh5', 'Tú también: el caballo mira a {f4} y suelta tu peón f.', 'So do you: the knight eyes {f4} and frees the f-pawn.', 'h5f4'],
  ['Re1', 'Deja {f1} al alfil si saltas a {f4}.', 'It leaves {f1} for the bishop if you jump to {f4}.'],
  ['f5', 'Y empiezas.', 'And you start.', 'f5e4'],
])
S('cd-be3', 2, 'clasica', 'Centro cerrado y {Be3}', 'Closed centre and {Be3}', 'CD', [
  ['Be3', 'Apoya {c5}.', 'They support {c5}.', 'e3c5'],
  ['Ng4', 'Molestas al alfil.', 'You bother the bishop.', 'g4e3'],
  'Bg5',
  ['f6', 'Lo vuelves a echar, y ganas tiempo.', 'You kick it again and gain time.', 'f6g5'],
])
S('cd-bg5', 1, 'clasica', 'Centro cerrado y {Bg5}', 'Closed centre and {Bg5}', 'CD', [
  ['Bg5', 'Apunta a tu caballo.', 'It aims at your knight.', 'g5f6'],
  ['h6', 'Le preguntas: ¿cambias o te vas?', 'You ask: trade or leave?', 'h6g5'],
])
S('cd-h3', 2, 'clasica', 'Centro cerrado y {h3}', 'Closed centre and {h3}', 'CD', [
  ['h3', 'Un turno que no ayuda a su ataque.', 'A move that does not help their attack.', 'h3g4'],
  ['Nh5', 'Hacia {f4}, y tu peón f queda libre.', 'Towards {f4}, and your f-pawn is free.', 'h5f4'],
])
S('cd-bd3', 3, 'clasica', 'Centro cerrado y {Bd3}', 'Closed centre and {Bd3}', 'CD', [
  ['Bd3', 'Defiende {e4} por si llega {f5}.', 'It defends {e4} in case of {f5}.', 'd3e4'],
  ['Nh5', 'La misma idea.', 'The same idea.', 'h5f4'],
])
S('nc6-dxe5', 1, 'clasica', 'Enroca y luego cambia en {e5}', 'Castles, then trades on {e5}', 'CO O-O Nc6', [
  ['dxe5', 'Simplifica.', 'They simplify.'],
  ['dxe5', 'Con el peón: {d4} será una casilla para tu caballo.', 'With the pawn: {d4} will be a home for your knight.', 'c6d4'],
  ['Qxd8', 'Cambia damas.', 'They trade queens.'],
  ['Rxd8', 'Final igualado, y tu torre ya tiene columna.', 'A level endgame, and your rook already has a file.'],
])
S('nc6-dxe5-be3', 3, 'clasica', 'Enroca, cambia en {e5} y {Be3}', 'Castles, trades on {e5} and {Be3}', 'CO O-O Nc6 dxe5 dxe5', [
  ['Be3', 'Saca pieza.', 'They develop.', 'e3c5'],
  ['Bg4', 'Presionas al caballo que cuida {d4}.', 'You press the knight that guards {d4}.', 'g4f3'],
])
S('nc6-be3', 2, 'clasica', 'Enroca y defiende con {Be3}', 'Castles and defends with {Be3}', 'CO O-O Nc6', [
  ['Be3', 'Defiende {d4} otra vez.', 'They defend {d4} again.', 'e3d4'],
  ['Ng4', 'Molestas al alfil. Recuérdalo: a {Be3}, casi siempre {Ng4}.', 'You bother the bishop. Remember: {Be3} is often met by {Ng4}.', 'g4e3'],
])
S('nc6-h3', 2, 'clasica', 'Enroca, {h3} y pierde {e4}', 'Castles, {h3} and drops {e4}', 'CO O-O Nc6', [
  ['h3', 'Evita {Bg4} y {Ng4}, pero no cuida el centro.', 'They stop {Bg4} and {Ng4}, but leave the centre alone.', 'h3g4'],
  ['exd4', 'Abres el centro.', 'You open the centre.'],
  ['Nxd4', 'Retoma, y se le escapa un truco.', 'They take back, and miss a trick.', 'd4c6'],
  ['Nxe4', '¡Peón! Si {Nxe4}, tomas en {d4}: tu alfil y tu caballo atacan allí.', 'A pawn! On {Nxe4}, you take on {d4}: your bishop and knight both hit it.', 'e4c3'],
])
S('nc6-bg5', 3, 'clasica', 'Enroca y {Bg5}', 'Castles and {Bg5}', 'CO O-O Nc6', [
  ['Bg5', 'Apunta a tu caballo.', 'It aims at your knight.', 'g5f6'],
  ['h6', 'Le preguntas al alfil.', 'You ask the bishop.', 'h6g5'],
])
S('d5-bg5', 1, 'clasica', 'Cierra pronto con {d5} y {Bg5}', 'Closes early with {d5} and {Bg5}', 'CO', [
  ['d5', 'Cierra el centro antes de enrocar.', 'They close the centre before castling.', 'd5e6'],
  ['a5', 'Aseguras {c5} para tu caballo: ya no lo echará {b4}.', 'You secure {c5} for your knight: {b4} will not kick it.', 'a5b4'],
  ['Bg5', 'Frena tu ataque clavando el caballo.', 'They slow your attack by pinning the knight.', 'g5f6'],
  ['h6', 'Le preguntas.', 'You ask it.', 'h6g5'],
  'Bh4',
  ['Na6', 'Camino de {c5}, contra {e4}.', 'On the way to {c5}, against {e4}.', 'a6c5'],
])
S('d5-oo', 1, 'clasica', 'Cierra pronto con {d5} y enroca', 'Closes early with {d5} and castles', 'CO d5 a5', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['Na6', 'El caballo va a {c5}. Después, mueve el de {f6} y juega {f5}.', 'The knight goes to {c5}. Then move the {f6} knight and play {f5}.', 'a6c5'],
])
S('d5-h3', 2, 'clasica', 'Cierra pronto con {d5} y {h3}', 'Closes early with {d5} and {h3}', 'CO d5 a5', [
  ['h3', 'Te quita {g4}.', 'They take {g4} away.', 'h3g4'],
  ['Na6', 'Lo mismo: {c5}.', 'The same: {c5}.', 'a6c5'],
])
S('d5-be3', 2, 'clasica', 'Cierra pronto con {d5} y {Be3}', 'Closes early with {d5} and {Be3}', 'CO d5 a5', [
  ['Be3', 'Vigila {c5}.', 'It watches {c5}.', 'e3c5'],
  ['Ng4', 'A {Be3}, {Ng4}.', '{Be3} is met by {Ng4}.', 'g4e3'],
])
S('dxe5-damas', 1, 'clasica', 'Cambia en {e5} y cambia damas', 'Trades on {e5} and trades queens', 'CO', [
  ['dxe5', 'Quiere un final tranquilo.', 'They want a quiet endgame.'],
  ['dxe5', 'Retomas.', 'You take back.'],
  'Qxd8',
  ['Rxd8', 'Con la torre.', 'With the rook.'],
  ['Bg5', 'Presiona tu caballo, atado a la torre.', 'They press your knight, tied to the rook.', 'g5f6'],
  ['Re8', 'Fuera de la línea del alfil, y defiendes {e5}.', 'Out of the bishop’s line, and you defend {e5}.', 'e8e5'],
  ['Nd5', 'Mira a {c7}.', 'It eyes {c7}.', 'd5c7'],
  ['Nxd5', 'Cambias.', 'You trade.'],
  'cxd5',
  ['c6', 'Rompes su peón avanzado. Final igualado.', 'You break up the advanced pawn. A level endgame.', 'c6d5'],
])
S('dxe5-nxe5', 1, 'clasica', 'Cambia damas y toma en {e5}', 'Trades queens and takes on {e5}', 'CO dxe5 dxe5 Qxd8 Rxd8', [
  ['Nxe5', 'Cree que el peón es gratis.', 'They think the pawn is free.', 'e5f7'],
  ['Nxe4', 'No lo es: recuperas el tuyo, y tu alfil apunta a {e5}.', 'It is not: you win yours back, and your bishop aims at {e5}.', 'e4c3'],
])
S('dxe5-damas-oo', 2, 'clasica', 'Cambia damas y enroca', 'Trades queens and castles', 'CO dxe5 dxe5 Qxd8 Rxd8', [
  ['O-O', 'Sin prisa.', 'In no hurry.'],
  ['Nc6', 'Camino de {d4}: ningún peón suyo puede echarlo de ahí.', 'On the way to {d4}: no white pawn can kick it from there.', 'c6d4'],
])
S('dxe5-oo', 2, 'clasica', 'Cambia en {e5} y enroca', 'Trades on {e5} and castles', 'CO dxe5 dxe5', [
  ['O-O', 'Deja las damas.', 'They keep the queens on.'],
  ['Nc6', 'El caballo, hacia {d4}.', 'The knight heads for {d4}.', 'c6d4'],
])
S('dxe5-nxe5-ya', 2, 'clasica', 'Cambia y toma enseguida en {e5}', 'Trades and grabs {e5} at once', 'CO dxe5 dxe5', [
  ['Nxe5', 'Va a por el peón.', 'They go for the pawn.', 'e5f7'],
  ['Qxd1+', 'Primero fuera damas. Después, {Nxe4}: tu alfil se abre sobre {e5}.', 'Queens off first. Then {Nxe4}: your bishop opens up on {e5}.'],
])
S('co-be3', 2, 'clasica', '{Be3} en vez de enrocar', '{Be3} instead of castling', 'CO', [
  ['Be3', 'Defiende {d4}.', 'They defend {d4}.', 'e3d4'],
  ['Ng4', 'A {Be3}, {Ng4}.', '{Be3} is met by {Ng4}.', 'g4e3'],
  'Bg5',
  ['f6', 'Lo echas.', 'You kick it.', 'f6g5'],
  'Bh4',
  ['g5', 'Otra vez.', 'And again.', 'g5h4'],
  'Bg3',
  ['Nh6', 'Vuelves para defender y preparar {f5}.', 'You step back to defend and prepare {f5}.', 'h6g4'],
])
S('co-be3-bd2', 3, 'clasica', '{Be3}, y el alfil vuelve a {d2}', '{Be3}, and the bishop returns to {d2}', 'CO Be3 Ng4 Bg5 f6', [
  ['Bd2', 'Ha perdido dos turnos.', 'They have lost two moves.'],
  ['exd4', 'Tomas: {d4} ya no está bien defendido.', 'You take: {d4} is no longer well defended.'],
])
S('co-bg5', 2, 'clasica', '{Bg5} en vez de enrocar', '{Bg5} instead of castling', 'CO', [
  ['Bg5', 'Apunta a tu caballo.', 'It aims at your knight.', 'g5f6'],
  ['h6', 'Le preguntas.', 'You ask it.', 'h6g5'],
])
S('co-h3', 3, 'clasica', '{h3} en vez de enrocar', '{h3} instead of castling', 'CO', [
  ['h3', 'Lento.', 'Slow.', 'h3g4'],
  ['exd4', 'Abres el centro con su rey aún allí.', 'You open the centre with their king still there.'],
  'Nxd4',
  ['Re8', 'Torre contra {e4}.', 'Rook against {e4}.', 'e8e4'],
])

// ── 6.Ad3 y 5.Ad3 ──
S('kn-bd3', 1, 'ad3', '{Nf3} y {Bd3}, muy de aficionado', '{Nf3} and {Bd3}, a club favourite', 'KN', [
  ['Bd3', 'Defiende {e4}, pero deja {d4} más solo.', 'It defends {e4}, but leaves {d4} lonelier.', 'd3e4'],
  ['e5', 'Tu golpe de siempre.', 'Your usual strike.', 'e5d4'],
  ['d5', 'Cierra.', 'They close it.', 'd5e6'],
  ['a5', 'Guardas {c5} para tu caballo.', 'You keep {c5} for your knight.', 'a5b4'],
  'O-O',
  ['Na6', 'En {c5} atacará el alfil de {d3} y el peón de {e4}.', 'On {c5} it will hit the {d3} bishop and the {e4} pawn.', 'a6c5'],
])
S('kn-bd3-dxe5', 1, 'ad3', '{Bd3} y cambia en {e5}', '{Bd3} and trades on {e5}', 'KN Bd3 e5', [
  ['dxe5', 'Simplifica.', 'They simplify.'],
  ['dxe5', 'Retomas.', 'You take back.'],
  'O-O',
  ['Nc6', 'Hacia {d4}, la casilla que ningún peón suyo cuida.', 'Towards {d4}, a square no white pawn can guard.', 'c6d4'],
])
S('kn-bd3-oo', 2, 'ad3', '{Bd3} y enroca', '{Bd3} and castles', 'KN Bd3 e5', [
  ['O-O', 'Deja la tensión.', 'They keep the tension.'],
  ['exd4', 'Abres: el alfil de {d3} tapa a su dama.', 'You open up: the {d3} bishop blocks the queen.'],
  'Nxd4',
  ['Nc6', 'Contra {d4}.', 'Against {d4}.', 'c6d4'],
])
S('kn-bd3-be3', 2, 'ad3', '{Bd3} y {Be3}', '{Bd3} and {Be3}', 'KN Bd3 e5', [
  ['Be3', 'Defiende {d4}.', 'They defend {d4}.', 'e3d4'],
  ['exd4', 'Tomas y abres tu diagonal.', 'You take and open your diagonal.'],
])
S('kn-bd3-bg5', 3, 'ad3', '{Bd3} y {Bg5}', '{Bd3} and {Bg5}', 'KN Bd3 e5', [
  ['Bg5', 'Apunta a tu caballo.', 'It aims at your knight.', 'g5f6'],
  ['h6', 'Le preguntas.', 'You ask it.', 'h6g5'],
])
S('kn-bd3-h3', 3, 'ad3', '{Bd3} y {h3}', '{Bd3} and {h3}', 'KN Bd3 e5', [
  ['h3', 'Lento.', 'Slow.', 'h3g4'],
  ['exd4', 'Abres.', 'You open up.'],
  'Nxd4',
  ['Nc6', 'Contra {d4}.', 'Against {d4}.', 'c6d4'],
])
S('b-nge2', 1, 'ad3', '{Bd3} y el caballo a {e2}', '{Bd3} and the knight to {e2}', 'KE', [
  ['Bd3', 'Alfil antes que caballo.', 'Bishop before knight.', 'd3e4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nge2', 'Deja libre su peón f.', 'It keeps the f-pawn free.', 'e2g3'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
  'd5',
  ['a5', 'Guardas {c5} para tu caballo.', 'You keep {c5} for your knight.', 'a5b4'],
])
S('b-nge2-oo', 2, 'ad3', '{Bd3}, {Nge2} y enroca', '{Bd3}, {Nge2} and castles', 'B Nge2 e5', [
  ['O-O', 'Mantiene {d4}.', 'They hold {d4}.'],
  ['exd4', 'Abres la diagonal de tu alfil.', 'You open your bishop’s diagonal.'],
  'Nxd4',
  ['Nc6', 'Un atacante más.', 'One more attacker.', 'c6d4'],
])
S('b-h3', 2, 'ad3', '{Bd3} y {h3}, sin {Nf3}', '{Bd3} and {h3}, without {Nf3}', 'B', [
  ['h3', 'Evita {Ng4} y {Bg4}.', 'They stop {Ng4} and {Bg4}.', 'h3g4'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('b-be3', 1, 'ad3', '{Bd3} y {Be3}: error', '{Bd3} and {Be3}: a mistake', 'B', [
  ['Be3', 'Deja que tu caballo salte.', 'They let your knight jump.', 'e3d4'],
  ['Ng4', 'Vas a por el alfil, que es quien cuida {d4}.', 'You go for the bishop, the one guarding {d4}.', 'g4e3'],
], bad)
S('b-f4', 3, 'ad3', '{Bd3} y {f4}', '{Bd3} and {f4}', 'B', [
  ['f4', 'Mucho centro y poca defensa en {d4}.', 'A lot of centre, and little cover for {d4}.', 'f4e5'],
  ['e5', 'Golpeas igual.', 'You strike all the same.', 'e5d4'],
])
S('b-bg5', 3, 'ad3', '{Bd3} y {Bg5}, sin {Nf3}', '{Bd3} and {Bg5}, without {Nf3}', 'B', [
  ['Bg5', 'Apunta a tu caballo.', 'It aims at your knight.', 'g5f6'],
  ['h6', 'Le preguntas.', 'You ask it.', 'h6g5'],
])

// ── 5.f4: los Cuatro Peones ──
S('cuatro', 1, 'peones', 'Los Cuatro Peones: {f4}', 'The Four Pawns: {f4}', 'KE', [
  ['f4', 'Quiere aplastarte en el centro. Asusta, pero le faltan piezas fuera.', 'They want to crush you in the centre. Scary, but their pieces are still home.', 'f4e5'],
  ['O-O', 'Calma: primero el rey.', 'Stay calm: king first.'],
  ['Nf3', 'Prepara {e5}.', 'They prepare {e5}.', 'f3e5'],
  ['c5', 'Con {f4} puesto, {e5} no se puede: golpeas por aquí.', 'With {f4} on the board, {e5} is out: strike here instead.', 'c5d4'],
  ['d5', 'Avanza otra vez.', 'They push on.', 'd5e6'],
  ['e6', 'Segundo golpe. No dejes que respire.', 'Second strike. Do not let them breathe.', 'e6d5'],
  'Be2',
  ['exd5', 'Abres la columna e.', 'You open the e-file.'],
  'cxd5',
  ['Bg4', 'Clavas al caballo que apoya {e5}.', 'You pin the knight that supports {e5}.', 'g4f3'],
  'O-O',
  ['Nbd7', 'Otra pieza que frena {e5}.', 'One more piece to stop {e5}.', 'd7e5'],
])
S('cuatro-bd3', 2, 'peones', 'Los Cuatro Peones con {Bd3}', 'The Four Pawns with {Bd3}', 'F Nf3 c5 d5 e6', [
  ['Bd3', 'Cuida {e4}.', 'It guards {e4}.', 'd3e4'],
  ['exd5', 'Abres.', 'You open up.'],
  'cxd5',
  ['Re8', 'Torre contra {e4}.', 'Rook against {e4}.', 'e8e4'],
])
S('cuatro-dxe6', 2, 'peones', 'Los Cuatro Peones y cambia en {e6}', 'The Four Pawns, trading on {e6}', 'F Nf3 c5 d5 e6', [
  ['dxe6', 'Cambia.', 'They trade.', 'e6f7'],
  ['fxe6', 'Con el peón f: cubres {d5} y abres tu torre.', 'With the f-pawn: you cover {d5} and open your rook.', 'e6d5'],
])
S('cuatro-dxc5', 1, 'peones', 'Los Cuatro Peones y toma en {c5}', 'The Four Pawns, taking on {c5}', 'F Nf3 c5', [
  ['dxc5', 'Se come el peón.', 'They grab the pawn.', 'c5d6'],
  ['Qa5', 'No tengas prisa en retomar: amenazas {Nxe4}, porque su caballo queda clavado.', 'Do not rush to take back: you threaten {Nxe4}, because the knight is pinned.', 'a5c3'],
])
S('cuatro-e5', 2, 'peones', 'Los Cuatro Peones y {e5}', 'The Four Pawns and {e5}', 'F Nf3 c5', [
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['Nfd7', 'Te apartas: su centro está estirado y sin apoyo.', 'You step back: the centre is overstretched.', 'd7e5'],
])
S('cuatro-be2', 3, 'peones', 'Los Cuatro Peones y {Be2}', 'The Four Pawns and {Be2}', 'F Nf3 c5', [
  ['Be2', 'Te deja tomar.', 'They let you take.'],
  ['cxd4', 'Tomas.', 'You take.'],
  'Nxd4',
  ['Nc6', 'Contra {d4}.', 'Against {d4}.', 'c6d4'],
])
S('f-e5', 1, 'peones', 'Los Cuatro Peones y {e5} enseguida', 'The Four Pawns and {e5} at once', 'F', [
  ['e5', 'Se lanza antes de sacar piezas.', 'They charge before developing.', 'e5f6'],
  ['dxe5', 'Tomas.', 'You take.'],
  'fxe5',
  ['Nfd7', 'Tu caballo ataca {e5}, y tu alfil también.', 'Your knight hits {e5}, and so does your bishop.', 'd7e5'],
  'Nf3',
  ['c5', 'Y golpeas por el otro lado: se cae a trozos.', 'And you strike from the other side: it is falling apart.', 'c5d4'],
])
S('f-e5-dxe5', 3, 'peones', 'Los Cuatro Peones, {e5} y cambia damas', 'The Four Pawns, {e5} and a queen trade', 'F e5 dxe5', [
  ['dxe5', 'Retoma con el otro peón.', 'They take back with the other pawn.', 'e5f6'],
  ['Qxd1+', 'Cambias damas con jaque.', 'You trade queens with check.'],
  'Kxd1',
  ['Rd8+', 'Otro jaque: su rey no enrocará, y tu caballo ya se moverá.', 'Another check: they will not castle, and your knight moves next.', 'd8d1'],
])
S('f-bd3', 2, 'peones', '{f4} y {Bd3}', '{f4} and {Bd3}', 'F', [
  ['Bd3', 'Olvida {d4}.', 'They forget about {d4}.', 'd3e4'],
  ['e5', 'Aquí sí se puede: nadie saltó a {f3}.', 'Here it works: there is no knight on {f3} yet.', 'e5d4'],
])
S('f-be3', 2, 'peones', '{f4} y {Be3}', '{f4} and {Be3}', 'F', [
  ['Be3', 'Cuida {d4}, pero deja {g4} a tu caballo.', 'It guards {d4}, but leaves {g4} to your knight.', 'e3d4'],
  ['e5', 'Golpeas antes de que saque el caballo.', 'You strike before the knight comes out.', 'e5d4'],
])
S('f-be2', 3, 'peones', '{f4} y {Be2}', '{f4} and {Be2}', 'F', [
  ['Be2', 'Tranquilo.', 'Quiet.'],
  ['c5', 'Tu golpe contra {f4}.', 'Your strike against {f4}.', 'c5d4'],
])

// ── 5.f3: Sämisch ──
S('samisch', 1, 'f3', 'La Sämisch: {f3}', 'The Sämisch: {f3}', 'KE', [
  ['f3', 'Un muro en {e4}. Suele enrocar largo y lanzar peones contra ti.', 'A wall on {e4}. They often castle long and throw pawns at you.', 'f3e4'],
  ['O-O', 'Tus pasos.', 'Your steps.'],
  ['Be3', 'Protegido por {f3}: aquí {Ng4} no vale.', 'Protected by {f3}: {Ng4} does not work here.', 'e3d4'],
  ['e5', 'Tu golpe de siempre.', 'Your usual strike.', 'e5d4'],
  ['d5', 'Cierra.', 'They close it.', 'd5e6'],
  ['Nh5', 'Sueltas el peón f y miras a {f4}.', 'You free the f-pawn and eye {f4}.', 'h5f4'],
  'Qd2',
  ['f5', 'Atacas la base de su muro.', 'You hit the base of the wall.', 'f5e4'],
  ['O-O-O', 'Cada rey en un lado.', 'Kings on opposite sides.'],
  ['Nd7', 'Sacas el caballo. Irá a {c5} o {f6}.', 'You bring out the knight. It will go to {c5} or {f6}.', 'd7c5'],
])
S('samisch-nge2', 2, 'f3', 'La Sämisch con {Nge2}', 'The Sämisch with {Nge2}', 'S Be3 e5', [
  ['Nge2', 'Defiende {d4} una vez más.', 'They defend {d4} once more.', 'e2d4'],
  ['c6', 'Preparas {exd4} y {d5}.', 'You prepare {exd4} and {d5}.', 'd6d5'],
])
S('samisch-dxe5', 1, 'f3', 'La Sämisch y cambia en {e5}', 'The Sämisch, trading on {e5}', 'S Be3 e5', [
  ['dxe5', 'Simplifica.', 'They simplify.'],
  ['dxe5', 'Retomas.', 'You take back.'],
  'Qxd8',
  ['Rxd8', 'Final igualado, y {f3} tapa a su caballo.', 'A level endgame, and {f3} blocks the knight.'],
])
S('samisch-qd2', 2, 'f3', 'La Sämisch con {Qd2}', 'The Sämisch with {Qd2}', 'S Be3 e5', [
  ['Qd2', 'Prepara el enroque largo.', 'They prepare long castling.', 'd2e3'],
  ['exd4', 'Tomas.', 'You take.'],
  'Bxd4',
  ['Nc6', 'Ganas un turno contra el alfil.', 'You gain a move on the bishop.', 'c6d4'],
])
S('samisch-bd3', 3, 'f3', 'La Sämisch con {Bd3}', 'The Sämisch with {Bd3}', 'S', [
  ['Bd3', 'Tapa a su dama: {d4} queda solo.', 'It blocks the queen: {d4} is alone.', 'd3e4'],
  ['e5', 'Golpe a {d4}.', 'A strike at {d4}.', 'e5d4'],
])
S('samisch-bg5', 3, 'f3', 'La Sämisch con {Bg5}', 'The Sämisch with {Bg5}', 'S', [
  ['Bg5', 'Apunta a tu caballo.', 'It aims at your knight.', 'g5f6'],
  ['h6', 'Le preguntas.', 'You ask it.', 'h6g5'],
])
S('samisch-sinbe3', 3, 'f3', 'La Sämisch: caballo a {e2} pronto', 'The Sämisch: an early knight to {e2}', 'S', [
  ['Nge2', 'Encierra a su alfil de {f1}.', 'It shuts in the {f1} bishop.', 'e2d4'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])

// ── 5.h3 y 6.h3 ──
S('h3', 1, 'h3', '{h3}: ni {Ng4} ni {Bg4}', '{h3}: no {Ng4}, no {Bg4}', 'KE', [
  ['h3', 'Te quita {g4}. A veces sigue {g4} para frenar tu {f5}.', 'They take {g4} away. Sometimes {g4} follows, to stop your {f5}.', 'h3g4'],
  ['O-O', 'Tus pasos.', 'Your steps.'],
  ['Be3', 'Aquí no puedes saltar a {g4}.', 'You cannot jump to {g4} here.', 'e3d4'],
  ['e5', 'Pero sí golpear.', 'But you can strike.', 'e5d4'],
  'd5',
  ['a5', 'Guardas {c5} para tu caballo.', 'You keep {c5} for your knight.', 'a5b4'],
  ['g4', 'Frena {f5}, pero deja a su rey sin casa.', 'They stop {f5}, but leave their king homeless.', 'g4g5'],
  ['Na6', 'Hacia {c5}, contra {e4}.', 'Towards {c5}, against {e4}.', 'a6c5'],
])
S('h3-dxe5', 2, 'h3', '{h3}, {Be3} y cambia en {e5}', '{h3}, {Be3} and trades on {e5}', 'H Be3 e5', [
  ['dxe5', 'Simplifica.', 'They simplify.'],
  ['dxe5', 'Retomas.', 'You take back.'],
  'Qxd8',
  ['Rxd8', 'Final igualado.', 'A level endgame.'],
])
S('h3-nge2', 3, 'h3', '{h3}, {Be3} y {Nge2}', '{h3}, {Be3} and {Nge2}', 'H Be3 e5', [
  ['Nge2', 'Defiende {d4}.', 'They defend {d4}.', 'e2d4'],
  ['exd4', 'Abres antes de que se organice.', 'You open up before they get organised.'],
])
S('h3-bd3', 2, 'h3', '{h3} y {Bd3}', '{h3} and {Bd3}', 'H', [
  ['Bd3', 'Deja {d4} más solo.', 'It leaves {d4} lonelier.', 'd3e4'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('h3-bg5', 2, 'h3', '{h3} y {Bg5}', '{h3} and {Bg5}', 'H', [
  ['Bg5', 'Frena {e5} con el alfil.', 'The bishop slows {e5} down.', 'g5f6'],
  ['h6', 'Le preguntas.', 'You ask it.', 'h6g5'],
])
S('h3-be2', 3, 'h3', '{h3} y {Be2}', '{h3} and {Be2}', 'H', [
  ['Be2', 'Tranquilo.', 'Quiet.'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('h3-f4', 3, 'h3', '{h3} y {f4}', '{h3} and {f4}', 'H', [
  ['f4', 'Cuatro peones y un turno menos.', 'Four pawns, with a move less.', 'f4e5'],
  ['c5', 'Contra {f4}, siempre {c5}.', 'Against {f4}, always {c5}.', 'c5d4'],
])
S('kn-h3', 1, 'h3', '{Nf3} y {h3}', '{Nf3} and {h3}', 'KN', [
  ['h3', 'Te quita {g4}.', 'They take {g4} away.', 'h3g4'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
  'd5',
  ['a5', 'Y tu casilla {c5}.', 'And your {c5} square.', 'a5b4'],
  'Be3',
  ['Na6', 'Hacia {c5}.', 'Towards {c5}.', 'a6c5'],
])
S('kn-h3-dxe5', 1, 'h3', '{Nf3}, {h3} y cambia en {e5}', '{Nf3}, {h3} and trades on {e5}', 'KN h3 e5', [
  ['dxe5', 'Simplifica.', 'They simplify.'],
  ['dxe5', 'Retomas.', 'You take back.'],
  'Qxd8',
  ['Rxd8', 'Igualado y sin sustos.', 'Level, with no scares.'],
])
S('kn-h3-be3', 3, 'h3', '{Nf3}, {h3} y {Be3}', '{Nf3}, {h3} and {Be3}', 'KN h3 e5', [
  ['Be3', 'Defiende {d4}.', 'They defend {d4}.', 'e3d4'],
  ['exd4', 'Abres.', 'You open up.'],
  'Nxd4',
  ['Re8', 'Contra {e4}.', 'Against {e4}.', 'e8e4'],
])

// ── Ag5, Ae3 y Ae2 ──
S('kn-bg5', 1, 'bg5', '{Nf3} y {Bg5}: caza al alfil', '{Nf3} and {Bg5}: hunt the bishop', 'KN', [
  ['Bg5', 'Apunta a tu caballo.', 'It aims at your knight.', 'g5f6'],
  ['h6', 'Le preguntas: ¿cambias o te vas?', 'You ask: trade or leave?', 'h6g5'],
  ['Bh4', 'Se queda mirando.', 'It keeps looking.', 'h4f6'],
  ['g5', 'Lo echas otra vez.', 'You kick it again.', 'g5h4'],
  'Bg3',
  ['Nh5', 'Y te lo quedas: cambiarás caballo por alfil.', 'And you get it: you will trade knight for bishop.', 'h5g3'],
])
S('kn-bg5-bxf6', 2, 'bg5', '{Nf3}, {Bg5} y cambia', '{Nf3}, {Bg5} and trades', 'KN Bg5 h6', [
  ['Bxf6', 'Te da el alfil.', 'They give you the bishop.'],
  ['Bxf6', 'Tienes los dos alfiles, y {d4} es más débil.', 'You have both bishops, and {d4} is weaker.', 'f6d4'],
])
S('kn-bg5-be3', 2, 'bg5', '{Nf3}, {Bg5} y vuelve a {e3}', '{Nf3}, {Bg5} and back to {e3}', 'KN Bg5 h6', [
  ['Be3', 'Ha gastado dos turnos.', 'They have used two moves.', 'e3h6'],
  ['e5', 'Tu golpe. Si toma {h6}, cambiarás en {d4} y recuperarás.', 'Your strike. If they take {h6}, you take on {d4} and win it back.', 'e5d4'],
])
S('kn-bg5-bf4', 3, 'bg5', '{Nf3}, {Bg5} y se va a {f4}', '{Nf3}, {Bg5} and off to {f4}', 'KN Bg5 h6', [
  ['Bf4', 'Se pone a tiro de {e5}.', 'It walks into {e5}.', 'f4h6'],
  ['e5', 'Peón al centro y contra el alfil a la vez.', 'A pawn in the centre that also hits the bishop.', 'e5f4'],
])
S('kn-bg5-bd2', 3, 'bg5', '{Nf3}, {Bg5} y vuelve a {d2}', '{Nf3}, {Bg5} and back to {d2}', 'KN Bg5 h6', [
  ['Bd2', 'Dos turnos para llegar a {d2}.', 'Two moves to reach {d2}.'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('ke-bg5', 1, 'bg5', '{Bg5} sin {Nf3}', '{Bg5} without {Nf3}', 'KE', [
  ['Bg5', 'Apunta a tu caballo.', 'It aims at your knight.', 'g5f6'],
  ['h6', 'La pregunta de siempre.', 'The usual question.', 'h6g5'],
  ['Bh4', 'Se queda.', 'It stays.', 'h4f6'],
  ['c5', 'Sin caballo en {f3} no caces el alfil: tras {g5}, su dama vería tu salto a {h5}. Golpea.', 'With no knight on {f3}, do not hunt the bishop: after {g5}, the queen would see your jump to {h5}. Strike.', 'c5d4'],
])
S('ke-bg5-be3', 2, 'bg5', '{Bg5} y vuelve a {e3}', '{Bg5} and back to {e3}', 'KE Bg5 h6', [
  ['Be3', 'Mira a {h6}.', 'It eyes {h6}.', 'e3h6'],
  ['Ng4', 'A {Be3}, {Ng4}. Si la dama toma, tu alfil de {c8} la come.', '{Be3} is met by {Ng4}. If the queen takes, your {c8} bishop takes it.', 'g4e3'],
])
S('ke-bg5-bxf6', 2, 'bg5', '{Bg5} y cambia', '{Bg5} and trades', 'KE Bg5 h6', [
  ['Bxf6', 'Te da el alfil.', 'They give you the bishop.'],
  ['Bxf6', 'Tu alfil no tiene rival en las casillas negras.', 'Your bishop has no rival on the dark squares.', 'f6d4'],
])
S('ke-bg5-bf4', 3, 'bg5', '{Bg5} y se va a {f4}', '{Bg5} and off to {f4}', 'KE Bg5 h6', [
  ['Bf4', 'Mira a {h6}.', 'It eyes {h6}.', 'f4h6'],
  ['O-O', '¿Y {Bxh6}? Tu alfil lo toma. Enroca tranquilo.', 'What about {Bxh6}? Your bishop takes. Castle in peace.'],
])
S('ke-bg5-bd2', 3, 'bg5', '{Bg5} y vuelve a {d2}', '{Bg5} and back to {d2}', 'KE Bg5 h6', [
  ['Bd2', 'Dos turnos para nada.', 'Two moves for nothing.'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('averbakh', 2, 'bg5', 'La Averbakh: {Be2} y {Bg5}', 'The Averbakh: {Be2} and {Bg5}', 'KE', [
  ['Be2', 'Espera para ver qué haces.', 'They wait to see what you do.'],
  ['O-O', 'Enrocas.', 'You castle.'],
  ['Bg5', 'Aquí {e5} es incómodo: tras los cambios, tu caballo queda clavado ante la torre.', 'Here {e5} is awkward: after the trades your knight is pinned to the rook.', 'g5f6'],
  ['c5', 'Por eso golpeas aquí.', 'So you strike here.', 'c5d4'],
  'd5',
  ['e6', 'Segundo golpe.', 'Second strike.', 'e6d5'],
  'Qd2',
  ['exd5', 'Abres la columna e.', 'You open the e-file.'],
  'exd5',
  ['Re8', 'Torre a la columna abierta.', 'Rook to the open file.', 'e8e2'],
  'Nf3',
  ['Bg4', 'El alfil sale y mira al caballo.', 'The bishop comes out, eyeing the knight.', 'g4f3'],
])
S('averbakh-dxc5', 3, 'bg5', 'La Averbakh y toma en {c5}', 'The Averbakh, taking on {c5}', 'A Bg5 c5', [
  ['dxc5', 'Se come el peón.', 'They grab the pawn.', 'c5d6'],
  ['Qa5', 'Atacas al alfil de {g5} y clavas al caballo.', 'You hit the {g5} bishop and pin the knight.', 'a5c3'],
])
S('a-be3', 2, 'bg5', '{Be2} y {Be3}', '{Be2} and {Be3}', 'A', [
  ['Be3', 'Con la dama y el alfil mirando a {g4}, no saltes.', 'Queen and bishop watch {g4}: no jump this time.', 'e3d4'],
  ['e5', 'Golpeas el centro.', 'You strike in the centre.', 'e5d4'],
  'd5',
  ['a5', 'Y {c5} para tu caballo.', 'And {c5} for your knight.', 'a5b4'],
])
S('a-be3-dxe5', 3, 'bg5', '{Be2}, {Be3} y cambia en {e5}', '{Be2}, {Be3} and trades on {e5}', 'A Be3 e5', [
  ['dxe5', 'Simplifica.', 'They simplify.'],
  ['dxe5', 'Retomas.', 'You take back.'],
])
S('a-h4', 2, 'bg5', '{Be2} y {h4}: ataque directo', '{Be2} and {h4}: straight at you', 'A', [
  ['h4', 'Peón contra tu rey.', 'A pawn against your king.', 'h4h5'],
  ['c5', 'A un ataque de lado se contesta en el centro.', 'A flank attack is met in the centre.', 'c5d4'],
])
S('a-f4', 3, 'bg5', '{Be2} y {f4}', '{Be2} and {f4}', 'A', [
  ['f4', 'Cuatro peones.', 'Four pawns.', 'f4e5'],
  ['c5', 'Contra {f4}, {c5}.', 'Against {f4}, {c5}.', 'c5d4'],
])
S('a-h3', 3, 'bg5', '{Be2} y {h3}', '{Be2} and {h3}', 'A', [
  ['h3', 'Tranquilo.', 'Quiet.', 'h3g4'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('kn-be3', 1, 'bg5', '{Nf3} y {Be3}', '{Nf3} and {Be3}', 'KN', [
  ['Be3', 'Cuida {d4}.', 'It guards {d4}.', 'e3d4'],
  ['e5', 'Golpeas.', 'You strike.', 'e5d4'],
  'd5',
  ['Ng4', 'Y ahora molestas al alfil.', 'And now you bother the bishop.', 'g4e3'],
])
S('kn-be3-dxe5', 2, 'bg5', '{Nf3}, {Be3} y cambia en {e5}', '{Nf3}, {Be3} and trades on {e5}', 'KN Be3 e5', [
  ['dxe5', 'Simplifica.', 'They simplify.'],
  ['dxe5', 'Retomas.', 'You take back.'],
  'Qxd8',
  ['Rxd8', 'Igualado.', 'Level.'],
])
S('ke-be3-qd2', 2, 'bg5', '{Be3} y {Qd2}', '{Be3} and {Qd2}', 'KE', [
  ['Be3', 'Prepara {Qd2} y {Bh6}.', 'They prepare {Qd2} and {Bh6}.', 'e3h6'],
  ['O-O', 'Tus pasos.', 'Your steps.'],
  'Qd2',
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])

// ── Otras quintas y sextas ──
S('kn-e5', 1, 'otras', '{Nf3} y avanza a {e5}: error', '{Nf3} and pushes {e5}: a mistake', 'KN', [
  ['e5', 'Ataca pronto, con el rey en el centro.', 'An early attack, with the king in the centre.', 'e5f6'],
  ['dxe5', 'Tomas.', 'You take.'],
  'Nxe5',
  ['c5', 'Golpeas {d4}: su centro ya no se sostiene.', 'You hit {d4}: the centre cannot hold.', 'c5d4'],
], bad)
S('kn-e5-dxe5', 2, 'otras', '{Nf3}, {e5} y cambia damas', '{Nf3}, {e5} and a queen trade', 'KN e5 dxe5', [
  ['dxe5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['Qxd1+', 'Primero el jaque; luego mueves el caballo.', 'Check first; then you move the knight.'],
])
S('kn-g3', 2, 'otras', '{e4}, {Nf3} y {g3}', '{e4}, {Nf3} and {g3}', 'KN', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('kn-a3', 3, 'otras', '{Nf3} y {a3}', '{Nf3} and {a3}', 'KN', [
  ['a3', 'Un turno para ti.', 'A free move for you.', 'a3b4'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('kn-qc2', 3, 'otras', '{Nf3} y {Qc2}', '{Nf3} and {Qc2}', 'KN', [
  ['Qc2', 'La dama deja de cuidar {d4}.', 'The queen stops guarding {d4}.', 'c2e4'],
  ['Nc6', 'Pues vas a por {d4}.', 'So you go for {d4}.', 'c6d4'],
])
S('kn-b3', 3, 'otras', '{Nf3} y {b3}', '{Nf3} and {b3}', 'KN', [
  ['b3', 'Debilita a su caballo de {c3}.', 'It weakens the {c3} knight.', 'c1b2'],
  ['c5', 'Abres la diagonal que va a {c3} y {a1}.', 'You open the diagonal towards {c3} and {a1}.', 'c5d4'],
])
S('ke-e5', 2, 'otras', '{e5} en la quinta: error', '{e5} on move five: a mistake', 'KE', [
  ['e5', 'Se lanza sin piezas.', 'They charge with no pieces out.', 'e5f6'],
  ['dxe5', 'Tomas.', 'You take.'],
  'dxe5',
  ['Qxd1+', 'Cambias damas.', 'You trade queens.'],
  'Nxd1',
  ['Nfd7', 'Caballo y alfil contra {e5}: cuesta mucho defenderlo.', 'Knight and bishop against {e5}: it is hard to hold.', 'd7e5'],
], bad)
S('ke-g3', 2, 'otras', '{e4} y {g3}', '{e4} and {g3}', 'KE', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Bg2',
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('ke-nge2', 3, 'otras', '{e4} y {Nge2}', '{e4} and {Nge2}', 'KE', [
  ['Nge2', 'Tapa a su alfil.', 'It blocks the bishop.', 'e2g3'],
  ['O-O', 'Enrocas. {e5} viene después.', 'You castle. {e5} comes next.', 'e7e5'],
])
S('ke-a3', 3, 'otras', '{e4} y {a3}', '{e4} and {a3}', 'KE', [
  ['a3', 'Un turno para ti.', 'A free move for you.', 'a3b4'],
  ['O-O', 'Enrocas. {e5} viene después.', 'You castle. {e5} comes next.', 'e7e5'],
])
S('ke-bf4', 3, 'otras', '{e4} y {Bf4}', '{e4} and {Bf4}', 'KE', [
  ['Bf4', 'Vigila {e5}.', 'It watches {e5}.', 'f4e5'],
  ['O-O', 'Enrocas.', 'You castle.'],
])

// ── Sin e4 ──
S('kf-bg5', 1, 'sine4', '{Nf3} y {Bg5}, sin {e4}', '{Nf3} and {Bg5}, without {e4}', 'K', [
  ['Nf3', 'Todavía no juega {e4}.', 'They do not play {e4} yet.', 'f3e5'],
  ['O-O', 'Enrocas.', 'You castle.'],
  ['Bg5', 'Apunta a tu caballo.', 'It aims at your knight.', 'g5f6'],
  ['d6', 'Tus pasos.', 'Your steps.', 'd6e5'],
  'e3',
  ['h6', 'Le preguntas.', 'You ask it.', 'h6g5'],
  'Bh4',
  ['c5', 'Su alfil está lejos del otro flanco: golpeas allí.', 'The bishop is far from the other side: you strike there.', 'c5d4'],
])
S('kf-e4', 1, 'sine4', '{Nf3} primero y {e4} después', '{Nf3} first, then {e4}', 'KF', [
  ['e4', 'Vuelve al camino normal.', 'Back to the main road.', 'e4e5'],
  ['d6', 'Ya conoces esta posición: luego, {e5}.', 'You know this position: {e5} comes next.', 'e7e5'],
])
S('kf-bg5-qd2', 3, 'sine4', '{Nf3}, {Bg5} y {Qd2}', '{Nf3}, {Bg5} and {Qd2}', 'KF Bg5 d6', [
  ['Qd2', 'Quiere {Bh6}.', 'They want {Bh6}.', 'g5h6'],
  ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
])
S('kf-bg5-bxf6', 3, 'sine4', '{Nf3}, {Bg5} y cambia sin {e4}', '{Nf3}, {Bg5} and trades, without {e4}', 'KF Bg5 d6', [
  ['Bxf6', 'Te da el alfil.', 'They give you the bishop.'],
  ['Bxf6', 'Los dos alfiles son tuyos.', 'Both bishops are yours.', 'f6d4'],
])
S('kf-bf4', 1, 'sine4', '{Nf3} y {Bf4}', '{Nf3} and {Bf4}', 'KF', [
  ['Bf4', 'Un Londres con {c4}. Vigila {e5}.', 'A London with {c4}. It watches {e5}.', 'f4e5'],
  ['d6', 'Tus pasos.', 'Your steps.', 'd6e5'],
  'e3',
  ['c5', 'Contra un alfil en {f4}, {c5}.', 'Against a bishop on {f4}, {c5}.', 'c5d4'],
])
S('kf-bf4-h3', 2, 'sine4', '{Nf3}, {Bf4} y {h3}', '{Nf3}, {Bf4} and {h3}', 'KF Bf4 d6', [
  ['h3', 'Guarda su alfil.', 'They look after the bishop.', 'f4h2'],
  ['c5', 'El mismo golpe.', 'The same strike.', 'c5d4'],
])
S('kf-bf4-qd2', 3, 'sine4', '{Nf3}, {Bf4} y {Qd2}', '{Nf3}, {Bf4} and {Qd2}', 'KF Bf4 d6', [
  ['Qd2', 'Quiere {Bh6}.', 'They want {Bh6}.', 'f4h6'],
  ['c5', 'El mismo golpe.', 'The same strike.', 'c5d4'],
])
S('kf-bf4-e4', 2, 'sine4', '{Nf3}, {Bf4} y {e4}', '{Nf3}, {Bf4} and {e4}', 'KF Bf4 d6', [
  ['e4', 'Cree que {e5} ya no se puede.', 'They think {e5} is off.', 'e4e5'],
  ['e5', 'Sí se puede: si toma dos veces, tu caballo se lleva {e4}.', 'It is not: if they take twice, your knight grabs {e4}.', 'e5f4'],
])
S('kf-e3', 1, 'sine4', '{Nf3} y {e3}', '{Nf3} and {e3}', 'KF', [
  ['e3', 'Tranquilo: encierra a su alfil de {c1}.', 'Quiet: it shuts in the {c1} bishop.', 'e3d4'],
  ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
  'Be2',
  ['e5', 'Tu golpe, aún más cómodo que contra {e4}.', 'Your strike, even easier than against {e4}.', 'e5d4'],
  'O-O',
  ['Re8', 'La torre empuja detrás del peón.', 'The rook pushes behind the pawn.', 'e8e5'],
])
S('kf-e3-bd3', 1, 'sine4', '{Nf3}, {e3} y {Bd3}', '{Nf3}, {e3} and {Bd3}', 'KF e3 d6', [
  ['Bd3', 'Cuidado: se pone a tiro de {e4}.', 'Careful: it walks into {e4}.', 'd3g6'],
  ['e5', 'Amenazas {e4}: horquilla a alfil y caballo.', 'You threaten {e4}: a fork of bishop and knight.', 'e5e4'],
])
S('kf-e3-h3', 3, 'sine4', '{Nf3}, {e3} y {h3}', '{Nf3}, {e3} and {h3}', 'KF e3 d6', [
  ['h3', 'Lento.', 'Slow.', 'h3g4'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('kf-qb3', 3, 'sine4', '{Nf3} y {Qb3}', '{Nf3} and {Qb3}', 'KF', [
  ['Qb3', 'Mira a {b7}.', 'It eyes {b7}.', 'b3b7'],
  ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
])
S('kf-qc2', 3, 'sine4', '{Nf3} y {Qc2}, sin {e4}', '{Nf3} and {Qc2}, without {e4}', 'KF', [
  ['Qc2', 'Prepara {e4}.', 'They prepare {e4}.', 'c2e4'],
  ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
])
S('k-bg5', 1, 'sine4', '{Bg5} en la cuarta', '{Bg5} on move four', 'K', [
  ['Bg5', 'El alfil sale muy pronto.', 'The bishop comes out very early.', 'g5f6'],
  ['h6', 'Le preguntas.', 'You ask it.', 'h6g5'],
  'Bh4',
  ['g5', 'Lo echas.', 'You kick it.', 'g5h4'],
  'Bg3',
  ['Nh5', 'Y lo cambias. Aquí se puede: su peón de {e2} tapa a la dama.', 'And you trade it. It works here: the {e2} pawn blocks the queen.', 'h5g3'],
])
S('k-bg5-bxf6', 1, 'sine4', '{Bg5} en la cuarta y cambia', '{Bg5} on move four, then a trade', 'K Bg5 h6', [
  ['Bxf6', 'Te da el alfil.', 'They give you the bishop.'],
  ['Bxf6', 'Los dos alfiles son tuyos.', 'Both bishops are yours.', 'f6d4'],
])
S('k-bg5-bf4', 2, 'sine4', '{Bg5} en la cuarta y se va a {f4}', '{Bg5} on move four, then {f4}', 'K Bg5 h6', [
  ['Bf4', 'Ha perdido un turno.', 'They have lost a move.', 'f4h6'],
  ['d6', 'Tus pasos.', 'Your steps.', 'd6e5'],
])
S('k-bg5-bd2', 3, 'sine4', '{Bg5} en la cuarta y vuelve a {d2}', '{Bg5} on move four, then {d2}', 'K Bg5 h6', [
  ['Bd2', 'Dos turnos para nada.', 'Two moves for nothing.'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('k-bg5-be3', 3, 'sine4', '{Bg5} en la cuarta y vuelve a {e3}', '{Bg5} on move four, then {e3}', 'K Bg5 h6', [
  ['Be3', 'Estorba a su peón e.', 'It blocks the e-pawn.', 'e3h6'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('k-bf4', 1, 'sine4', '{Bf4} en la cuarta', '{Bf4} on move four', 'K', [
  ['Bf4', 'Vigila {e5}.', 'It watches {e5}.', 'f4e5'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'e3',
  ['d6', 'Tus pasos.', 'Your steps.', 'd6e5'],
  'Nf3',
  ['c5', 'Contra un alfil en {f4}, {c5}.', 'Against a bishop on {f4}, {c5}.', 'c5d4'],
])
S('k-bf4-bd3', 2, 'sine4', '{Bf4}, {e3} y {Bd3}', '{Bf4}, {e3} and {Bd3}', 'K Bf4 O-O e3 d6', [
  ['Bd3', 'Sin caballo en {f3}, nadie más cuida {e5}.', 'With no knight on {f3}, nothing else guards {e5}.', 'd3g6'],
  ['e5', 'Ganas un turno contra el alfil.', 'You gain a move on the bishop.', 'e5f4'],
])
S('k-bf4-h3', 3, 'sine4', '{Bf4}, {e3} y {h3}', '{Bf4}, {e3} and {h3}', 'K Bf4 O-O e3 d6', [
  ['h3', 'Lento.', 'Slow.', 'f4h2'],
  ['c5', 'El golpe.', 'The strike.', 'c5d4'],
])
S('k-bf4-e4', 2, 'sine4', '{Bf4} y {e4}', '{Bf4} and {e4}', 'K Bf4 O-O', [
  ['e4', 'Quiere {e5}.', 'They want {e5}.', 'e4e5'],
  ['d6', 'Lo paras.', 'You stop it.', 'd6e5'],
])
S('k-bf4-qd2', 3, 'sine4', '{Bf4} y {Qd2}', '{Bf4} and {Qd2}', 'K Bf4 O-O', [
  ['Qd2', 'Quiere {Bh6}.', 'They want {Bh6}.', 'f4h6'],
  ['d6', 'Tus pasos.', 'Your steps.', 'd6e5'],
])
S('k-e3', 1, 'sine4', '{e3} en la cuarta', '{e3} on move four', 'K', [
  ['e3', 'Muy tranquilo.', 'Very quiet.', 'e3d4'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Bd3',
  ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
  'Nge2',
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('k-e3-be2', 3, 'sine4', '{e3} y {Be2}', '{e3} and {Be2}', 'K e3 O-O', [
  ['Be2', 'Modesto.', 'Modest.'],
  ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
])
S('k-f3', 3, 'sine4', '{f3} antes de {e4}', '{f3} before {e4}', 'K', [
  ['f3', 'La Sämisch, en otro orden.', 'The Sämisch, in another order.', 'f3e4'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'e4',
  ['d6', 'Y ya la conoces.', 'And you know this one.', 'e7e5'],
])

// ── Con g3 ──
S('g3', 1, 'g3', 'El fianchetto: {g3} y {Bg2}', 'The Fianchetto: {g3} and {Bg2}', 'C', [
  ['Nf3', 'El caballo primero.', 'Knight first.', 'f3e5'],
  ['Bg7', 'Tu alfil, a casa.', 'Your bishop goes home.'],
  ['g3', 'Alfil a {g2}, frente al tuyo y cuidando a su rey.', 'Bishop to {g2}, facing yours and guarding the king.', 'f1g2'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Bg2',
  ['d6', 'Tus pasos.', 'Your steps.', 'd6e5'],
  'O-O',
  ['Nc6', 'Su rey está muy seguro: aquí jugarás por el otro lado.', 'Their king is very safe: here you will play on the other side.', 'c6d4'],
  'Nc3',
  ['a6', 'Preparas {Rb8} y {b5}, para abrir líneas por ahí.', 'You prepare {Rb8} and {b5}, to open lines over there.', 'a6b5'],
  ['d5', 'Echa a tu caballo.', 'They kick your knight.', 'd5c6'],
  ['Na5', 'Contra {c4}.', 'Against {c4}.', 'a5c4'],
  'Nd2',
  ['c5', 'Sostienes al caballo. Luego, {b5}.', 'You back up the knight. {b5} comes next.', 'b7b5'],
])
S('g3-d5', 2, 'g3', 'El fianchetto con {d5} pronto', 'The Fianchetto with an early {d5}', 'CN g3 O-O Bg2 d6 O-O Nc6', [
  ['d5', 'Echa a tu caballo.', 'They kick your knight.', 'd5c6'],
  ['Na5', 'Ataca {c4}: con el alfil en {g2}, nadie lo cuida.', 'It hits {c4}: with the bishop on {g2}, nobody guards it.', 'a5c4'],
])
S('k-g3', 2, 'g3', '{Nc3}, {g3} y {e4}', '{Nc3}, {g3} and {e4}', 'K', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Bg2',
  ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
  'e4',
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('k-g3-e3', 3, 'g3', '{Nc3}, {g3} y {e3}', '{Nc3}, {g3} and {e3}', 'K g3 O-O Bg2 d6', [
  ['e3', 'Muy cerrado.', 'Very closed.', 'e3d4'],
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('kf-g3', 2, 'g3', '{Nc3}, {Nf3} y {g3}', '{Nc3}, {Nf3} and {g3}', 'KF', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['d6', 'Tus pasos.', 'Your steps.', 'd6e5'],
  'Bg2',
  ['Nc6', 'Presionas {d4}.', 'You press {d4}.', 'c6d4'],
])
S('c-g3', 2, 'g3', '{g3} en la tercera', '{g3} on move three', 'C', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Bg7', 'El tuyo, a {g7}.', 'Yours goes to {g7}.'],
  'Bg2',
  ['O-O', 'Enrocas. Luego {d6} y {Nc6}.', 'You castle. Then {d6} and {Nc6}.', 'd7d6'],
])

// ── Otras terceras ──
S('cn-nc3', 1, 'terceras', 'Caballo a {f3} y luego {Nc3}', 'Knight to {f3}, then {Nc3}', 'CN', [
  ['Nc3', 'Prepara {e4}.', 'They prepare {e4}.', 'c3e4'],
  ['O-O', 'Ya conoces esta posición: tus pasos no cambian.', 'You know this position: your steps do not change.'],
])
S('cn-e3', 1, 'terceras', '{Nf3}, {e3} y {Bd3}, con {c4}', '{Nf3}, {e3} and {Bd3}, with {c4}', 'CN', [
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Bd3',
  ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
  'O-O',
  ['Nbd7', 'Apoyas {e5}.', 'You support {e5}.', 'd7e5'],
  'Nc3',
  ['e5', 'Amenazas {e4}: horquilla.', 'You threaten {e4}: a fork.', 'e5e4'],
])
S('cn-e3-be2', 2, 'terceras', '{Nf3}, {e3} y {Be2}, con {c4}', '{Nf3}, {e3} and {Be2}, with {c4}', 'CN e3 O-O', [
  ['Be2', 'Modesto.', 'Modest.'],
  ['d6', 'Tus pasos.', 'Your steps.', 'e7e5'],
  'O-O',
  ['e5', 'Tu golpe.', 'Your strike.', 'e5d4'],
])
S('cn-bg5', 2, 'terceras', '{Nf3} y {Bg5}, sin {Nc3}', '{Nf3} and {Bg5}, without {Nc3}', 'CN', [
  ['Bg5', 'Apunta a tu caballo.', 'It aims at your knight.', 'g5f6'],
  ['h6', 'Le preguntas.', 'You ask it.', 'h6g5'],
])
S('cn-bf4', 2, 'terceras', '{Nf3} y {Bf4}, sin {Nc3}', '{Nf3} and {Bf4}, without {Nc3}', 'CN', [
  ['Bf4', 'Un Londres con {c4}.', 'A London with {c4}.', 'f4c7'],
  ['O-O', 'Enrocas. Luego {d6} y {c5}.', 'You castle. Then {d6} and {c5}.', 'c7c5'],
])
S('cn-e4', 2, 'terceras', '{Nf3} y regala {e4}: error', '{Nf3} and gives {e4} away: a mistake', 'CN', [
  ['e4', 'Sin caballo en {c3}, nadie lo cuida.', 'With no knight on {c3}, nobody guards it.', 'e4e5'],
  ['Nxe4', 'Peón gratis.', 'A free pawn.', 'e4f2'],
], bad)
S('c-e3', 1, 'terceras', '{e3} en la tercera', '{e3} on move three', 'C', [
  ['e3', 'Tranquilo.', 'Quiet.', 'e3d4'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
  'Nc3',
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('c-e3-bd3', 3, 'terceras', '{e3} en la tercera y {Bd3}', '{e3} on move three and {Bd3}', 'C e3 Bg7', [
  ['Bd3', 'Mira a {g6}.', 'It eyes {g6}.', 'd3g6'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('c-bg5', 2, 'terceras', '{Bg5} en la tercera', '{Bg5} on move three', 'C', [
  ['Bg5', 'Muy pronto.', 'Very early.', 'g5f6'],
  ['Bg7', 'Defiendes a {f6}.', 'You defend {f6}.', 'g7f6'],
  'Nc3',
  ['h6', 'Le preguntas.', 'You ask it.', 'h6g5'],
])
S('c-bg5-bxf6', 2, 'terceras', '{Bg5} en la tercera y cambia', '{Bg5} on move three, then a trade', 'C Bg5 Bg7', [
  ['Bxf6', 'Te da el alfil.', 'They give you the bishop.'],
  ['Bxf6', 'Los dos alfiles son tuyos.', 'Both bishops are yours.', 'f6d4'],
])
S('c-bg5-e3', 3, 'terceras', '{Bg5} en la tercera y {e3}', '{Bg5} on move three and {e3}', 'C Bg5 Bg7', [
  ['e3', 'Sostiene {d4}.', 'They support {d4}.', 'e3d4'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('c-bf4', 2, 'terceras', '{Bf4} en la tercera', '{Bf4} on move three', 'C', [
  ['Bf4', 'Un Londres con {c4}.', 'A London with {c4}.', 'f4c7'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
  'Nc3',
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('c-bf4-e3', 3, 'terceras', '{Bf4} en la tercera y {e3}', '{Bf4} on move three and {e3}', 'C Bf4 Bg7', [
  ['e3', 'La pirámide.', 'The pyramid.', 'e3d4'],
  ['O-O', 'Enrocas.', 'You castle.'],
])
S('c-f3', 3, 'terceras', '{f3} en la tercera', '{f3} on move three', 'C', [
  ['f3', 'Va hacia la Sämisch.', 'Heading for the Sämisch.', 'f3e4'],
  ['Bg7', 'Tus pasos.', 'Your steps.'],
  'e4',
  ['d6', 'Frenas {e5}.', 'You stop {e5}.', 'd6e5'],
])
S('c-e4', 1, 'terceras', '{e4} en la tercera: error', '{e4} on move three: a mistake', 'C', [
  ['e4', 'Olvida sacar {Nc3} antes.', 'They forget {Nc3} first.', 'e4e5'],
  ['Nxe4', 'Peón gratis.', 'A free pawn.', 'e4f2'],
], bad)

notC4(api)

// ── Planes ──
P('plan-ataque', 1, 'Centro cerrado: al ataque de su rey', 'Closed centre: go for their king', 'CD Ne1 Nd7 Be3 f5 f3 f4 Bf2 g5', [
  ['Ng6', 'El caballo apoya el avance.', 'The knight supports the advance.'],
  ['Rf7', 'La torre irá a {g7}, frente a su rey. También cuida {c7}.', 'The rook heads for {g7}, facing their king. It also guards {c7}.'],
  ['Nf6', 'Otro apoyo para {g4}.', 'More support for {g4}.'],
  ['g4', 'La ruptura. Aquí se abre la puerta.', 'The break. This is where the door opens.'],
], 'No cambies tu alfil de {c8}: es quien remata en {h3} o {g4}. Es una carrera, así que cada turno cuenta.', 'Do not trade your {c8} bishop: it lands the final blow on {h3} or {g4}. It is a race, so every move counts.')
P('plan-c5', 1, 'Cierra pronto: el caballo a {c5}', 'They close early: knight to {c5}', 'CO d5 a5 O-O Na6', [
  ['Nc5', 'Ataca {e4}, y {b4} no puede echarlo todavía.', 'It hits {e4}, and {b4} cannot kick it yet.'],
  ['Ne8', 'Abres paso a tu peón f.', 'You clear the way for the f-pawn.'],
  ['f5', 'Y empiezas el ataque de siempre.', 'And you start the usual attack.'],
], 'Primero el caballo de dama a su casilla; después, el ataque.', 'First the queen’s knight to its square; then the attack.')
P('plan-final', 1, 'Cambia damas: el caballo a {d4}', 'Queens come off: knight to {d4}', 'CO dxe5 dxe5 Qxd8 Rxd8 O-O Nc6', [
  ['Nd4', 'Nadie puede echarlo con un peón.', 'No pawn can kick it.'],
  ['c6', 'Le quitas {d5} a su caballo.', 'You take {d5} away from the knight.'],
  ['Be6', 'Contra {c4}.', 'Against {c4}.'],
], 'No temas este final: su peón de {c4} deja un hueco en {d4} para siempre, y tú no tienes ninguno igual.', 'Do not fear this endgame: the {c4} pawn leaves a hole on {d4} forever, and you have none like it.')
P('plan-c5-golpe', 2, 'Con {c5}: presiona por la columna e', 'With {c5}: press down the e-file', 'F Nf3 c5 d5 e6 Be2 exd5 cxd5 Bg4 O-O Nbd7', [
  ['Re8', 'Contra {e4}.', 'Against {e4}.'],
  ['a6', 'Preparas {b5}.', 'You prepare {b5}.'],
  ['b5', 'Tus peones de ese lado son más: avanzan.', 'You have more pawns on that side: push them.'],
], 'Si nunca puede jugar {e5}, su gran centro se queda quieto y es un blanco.', 'If they never get {e5} in, the big centre just stands there as a target.')
P('plan-londres', 1, 'Contra el Londres: aprieta {d4} y {b2}', 'Against the London: press {d4} and {b2}', 'LG Nf3 O-O Be2 d6 h3 c5 O-O Nc6', [
  ['Qb6', 'La dama mira a {b2}, que el alfil dejó solo.', 'The queen eyes {b2}, which the bishop left behind.'],
  ['Re8', 'Preparas {e5}.', 'You prepare {e5}.'],
  ['e5', 'Y el alfil de {f4} tiene que correr.', 'And the {f4} bishop has to run.'],
], 'Primero {c5}; después, {e5} cuando se pueda.', 'First {c5}; then {e5} when it works.')

// ── Lo que no debes hacer ──
V('ng4-f3', 1, 'Saltar a {g4} con {f3} jugado', 'Jumping to {g4} after {f3}', 'S Be3', 'Ng4', 'fxg4', 'El peón de {f3} está justo para eso.', 'The {f3} pawn is there for exactly that.', 'e5', 'A {Be3} se contesta {Ng4} solo si nada puede tomar en {g4}. Mira siempre {f3} y {h3}.', 'Meet {Be3} with {Ng4} only if nothing can take on {g4}. Always check {f3} and {h3}.')
V('nd4-salta', 1, 'Saltar a {d4} cuando te echan', 'Jumping to {d4} when kicked', 'CO O-O Nc6 d5', 'Nd4', 'Nxd4 exd4 Qxd4', 'Cambia, retomas… y el peón de {d4} se pierde.', 'They trade, you take back… and the {d4} pawn is lost.', 'Ne7', 'Mejor hacia su rey: allí harán falta tus piezas.', 'Better to head for the king: that is where your pieces are needed.')
V('exd5-tarde', 2, 'Contra {f4}, quedarte quieto', 'Sitting still against {f4}', 'F Nf3', 'Nbd7', 'e5', 'Su centro te pasa por encima.', 'The centre rolls over you.', 'c5', 'Contra {f4}, golpea ya.', 'Against {f4}, strike now.')

// ── Partidas comentadas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('uoBA8u3I', source('uoBA8u3I'),
  'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 f3 f5 Be3 f4 Bf2 g5 Nd3 Ng6 c5 Nf6 Rc1 Rf7 Kh1 h5 cxd6 cxd6 Nb5 a6 Na3 b5 Rc6 g4 Qc2 Qf8 Rc1 Bd7 Rc7 Bh6 Be1 h4 fxg4 f3 gxf3 Nxe4 Rd1 Rxf3 Rxd7 Rf1+ Kg2 Be3 Bg3 hxg3 Rxf1 Nh4+ Kh3 Qh6 g5 Nxg5+ Kg4 Nhf3 Nf2 Qh4+ Kf5 Rf8+ Kg6 Rf6+ Kxf6 Ne4+ Kg6 Qg5#',
  'Wesley So', 'Hikaru Nakamura', ['Copa Sinquefield, San Luis (EE. UU.)', 'Sinquefield Cup, Saint Louis (USA)'], 2015, '0-1',
  ['La carrera de la línea principal, y un rey cazado en mitad del tablero.', 'The race from the main line, and a king hunted down across the board.'], [
    [18, 'La posición de la guía: el caballo deja libre al peón f.', 'The position from this guide: the knight frees the f-pawn.', 'd7c5'],
    [24, 'La cadena de peones apunta a su rey.', 'The pawn chain points at the king.', 'g5g4'],
    [30, 'La torre defiende {c7} y podrá ir a {g7}.', 'The rook guards {c7} and can go to {g7}.', 'f7c7'],
    [40, '¡{g4}! Las blancas entran por la columna c; las negras, por la del rey.', '{g4}! White breaks in on the c-file; Black breaks in on the king.', 'g4f3'],
    [50, 'Un peón entregado para abrir líneas.', 'A pawn given up to open lines.', 'f3g2'],
    [52, 'El caballo toma en {e4}. Lo que importa es su rey.', 'The knight takes on {e4}. The king is what matters.', 'e4f2'],
    [56, 'Las blancas se comen un alfil; las negras dan jaque.', 'White takes a bishop; Black gives check.', 'f1g1'],
    [62, 'Los jaques sacan al rey de su casa.', 'The checks drag the king out of its home.', 'h4g2'],
    [72, 'El rey blanco ha cruzado el tablero.', 'The white king has crossed the board.', 'f8f5'],
    [74, 'Entrega la torre también.', 'The rook goes too.', 'f6g6'],
    [78, 'Mate. Todas las piezas entregadas trabajaron para esto.', 'Checkmate. Every piece given up worked for this.', 'g5g6'],
  ])
J('u44fUttR', source('u44fUttR'),
  'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 c5 d5 O-O Nf3 e6 Be2 exd5 cxd5 Bg4 O-O Bxf3 Bxf3 Nbd7 g4 Ne8 g5 Nc7 Bg4 Bd4+ Kh1 Qe7 Ne2 Bg7 Ng3 f6 h4 b5 Kg2 Rab8 e5 f5 Bf3 Nb6 Re1 b4 Be3 Qd7 e6 Qb5 h5 Bxb2 hxg6 hxg6 Rh1 Bg7 Qg1 Nbxd5 Bxd5 Nxd5 Qh2 Nxe3+ Kf3 Qb7+ Kxe3 Bxa1',
  'Jonathan Parker', 'Teimour Radjabov', ['Copa de Europa, Kallithea (Grecia)', 'European Club Cup, Kallithea (Greece)'], 2008, '0-1',
  ['Contra los Cuatro Peones: golpes al centro y sangre fría.', 'Against the Four Pawns: strikes at the centre and a cool head.'], [
    [10, 'Contra {f4}, {c5}.', 'Against {f4}, {c5}.', 'c5d4'],
    [14, 'El segundo golpe.', 'The second strike.', 'e6d5'],
    [18, 'La misma posición que en la guía.', 'The same position as in this guide.', 'g4f3'],
    [22, 'Frena {e5}, la jugada que quieren las blancas.', 'He stops {e5}, the move White wants.', 'd7e5'],
    [36, 'Mientras las blancas atacan, sus peones del otro lado avanzan.', 'While White attacks, the pawns on the other side advance.', 'b5b4'],
    [40, 'Cierra el paso: el ataque blanco se queda sin líneas.', 'He shuts the door: White’s attack runs out of lines.', 'f5g4'],
    [50, 'El alfil de {g7} se cobra la primera pieza del botín.', 'The {g7} bishop collects its first prize.', 'b2a1'],
    [56, 'Cae {d5}, el corazón del centro.', '{d5} falls, the heart of the centre.', 'd5e3'],
    [64, 'Y cae la torre. Las blancas se rinden.', 'And the rook falls. White resigns.', 'a1d4'],
  ])
J('CnjyId7j', source('CnjyId7j'),
  'Nf3 Nf6 d4 g6 Bf4 Bg7 e3 O-O Be2 c5 O-O d6 h3 b6 Nbd2 Bb7 c3 Nbd7 a4 a6 Bd3 cxd4 exd4 e5 dxe5 dxe5 Bxe5 Nxe5 Nxe5 Nh5 Ndf3 Bxe5 Nxe5 Bxg2 Bxg6 Nf4 Bxf7+ Rxf7 Nxf7 Kxf7 Qxd8 Rxd8 Rfd1 Rg8 Kh2 Bxh3 Rd4 Rg2+ Kh1 Rxf2 Kg1 Rg2+ Kf1 Rxb2+ Ke1 Ng2+ Kd1 Ne3+ Kc1 Rc2+ Kb1 Bf5 Ra2 Rxc3+ Kb2 Rc2+ Ka3 Rxa2+ Kxa2 Be6+ Kb1 h5 Kc1 Nd5 Kd2 Kf6 Ke1 Ke5 Rc4 Bd7 Kf2 a5 Kf3 Nb4 Rh4 Bg4+ Ke3 Na6 Rh1 Nc5 Rb1 Nxa4 Rb5+ Kd6 Kd4 Kc6 Rg5 Nc5 Kc4 b5+',
  'Sergey Karjakin', 'Alexander Grischuk', ['San Luis (EE. UU.), partida relámpago', 'Saint Louis (USA), blitz game'], 2018, '0-1',
  ['El Londres no es tan tranquilo cuando golpeas a tiempo.', 'The London is not so quiet when you strike in time.'], [
    [10, 'El golpe contra el Londres.', 'The strike against the London.', 'c5d4'],
    [16, 'El otro alfil también sale a una gran diagonal.', 'The other bishop also takes a long diagonal.', 'b7f3'],
    [24, 'Y ahora {e5}: ofrece un peón para abrirlo todo.', 'And now {e5}: he offers a pawn to open everything.', 'e5f4'],
    [30, 'Descubre el alfil de {g7} contra el caballo de {e5}.', 'He uncovers the {g7} bishop against the {e5} knight.', 'g7e5'],
    [34, 'El alfil se cuela junto al rey.', 'The bishop breaks in next to the king.', 'g2f1'],
    [44, 'Torre contra el rey: el alfil de {g2} dará jaques al moverse.', 'Rook against the king: the {g2} bishop can move with check.', 'g8g2'],
    [46, 'Alfil, torre y caballo rodean al rey.', 'Bishop, rook and knight surround the king.', 'h3g2'],
    [54, 'Se lleva los peones uno a uno, siempre con jaque.', 'He collects the pawns one by one, always with check.', 'b2b1'],
    [68, 'Y también la torre.', 'And the rook as well.', 'a2a1'],
    [100, 'Las blancas se rinden: la ventaja es demasiado grande.', 'White resigns: the advantage is too big.', 'b5c4'],
  ])

save({
  id: 'indiarey', name: ['India de Rey', 'King’s Indian Defense'], eco: 'E60', color: 'black', start: 'K', starts: ['CN'],
  lead: ['Le dejas el centro, lo golpeas con {e5} y, si lo cierra, atacas a su rey.', 'You let them have the centre, strike it with {e5} and, if they close it, attack their king.'],
  honest: ['Tus primeras jugadas son casi siempre las mismas. A cambio, tienes menos espacio y el motor prefiere un poco a las blancas. Muchos rivales ni siquiera juegan {c4}.', 'Your first moves are nearly always the same. In return, you have less space and the engine slightly prefers White. Many opponents never even play {c4}.'],
}, [
  ['clasica', 'La clásica: {Nf3} y {Be2}', 'The Classical: {Nf3} and {Be2}'],
  ['ad3', 'Con {Bd3}', 'With {Bd3}'],
  ['peones', 'Los Cuatro Peones: {f4}', 'The Four Pawns: {f4}'],
  ['f3', 'La Sämisch: {f3}', 'The Sämisch: {f3}'],
  ['h3', 'Con {h3}', 'With {h3}'],
  ['bg5', 'El alfil a {g5} o a {e3}', 'The bishop to {g5} or {e3}'],
  ['otras', 'Otras jugadas tras {e4}', 'Other moves after {e4}'],
  ['sine4', 'Con {c4}, pero sin {e4}', 'With {c4}, but without {e4}'],
  ['g3', 'Con {g3}', 'With {g3}'],
  ['terceras', 'Otras terceras jugadas', 'Other third moves'],
  ...NO_C4_GROUPS,
])
