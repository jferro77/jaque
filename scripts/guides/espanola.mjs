// Española (1.e4 e5 2.Cf3 Cc6 3.Ab5), con blancas. node scripts/guides/espanola.mjs
import { maker } from './maker.mjs'
import { againstStafford, withoutNc6 } from './sin-cc6.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['MM', 'M d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5'],
  ['M', 'E b5 Bb3 O-O c3'],
  ['C', 'E b5 Bb3 d6 c3 O-O h3'],
  ['E', 'B Be7 Re1'],
  ['BB', 'B b5 Bb3'],
  ['BC', 'B Bc5 c3'],
  ['BN', 'B Nxe4 d4'],
  ['BD', 'B d6 c3'],
  ['B', 'A Nf6 O-O'],
  ['AB', 'A b5 Bb3'],
  ['AD', 'A d6 c3'],
  ['AC', 'A Bc5 c3'],
  ['A', 'P a6 Ba4'],
  ['NB', 'N Bc5 c3'],
  ['ND', 'N d6 c3'],
  ['N', 'P Nf6 d3'],
  ['DB', 'D Bd7 Nc3'],
  ['DX', 'D exd4 Nxd4'],
  ['D', 'P d6 d4'],
  ['KO', 'KN O-O O-O d4'],
  ['KN', 'K Nf6'],
  ['KD', 'K d6 d4'],
  ['KE', 'K Nge7 d4 exd4 cxd4'],
  ['K', 'P Bc5 c3'],
  ['G', 'P Nge7 c3'],
  ['HC', 'H c6 Bc4'],
  ['H', 'P Nd4 Nxd4 exd4 O-O'],
  ['Q', 'P Qf6 Nc3'],
  ['P', 'e4 e5 Nf3 Nc6 Bb5'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }
const trap = { bad: true, ask: true }

// ── 3…a6 4.Aa4 Cf6 5.O-O Ae7: la cerrada ──
S('principal', 1, 'cerrada', 'La Española, de principio a fin', 'The Ruy Lopez, from start to finish', '', [
  ['e4', 'Ocupas el centro y abres paso a tu alfil.', 'You take the centre and open the way for your bishop.'],
  'e5',
  ['Nf3', 'Sacas el caballo atacando {e5}.', 'You bring out the knight and hit {e5}.', 'f3e5'],
  ['Nc6', 'Lo defiende.', 'They defend it.', 'c6e5'],
  ['Bb5', 'La Española: aprietas al caballo que defiende {e5}.', 'The Ruy Lopez: you press the knight that defends {e5}.', 'b5c6'],
  ['a6', 'Te pregunta: ¿cambias o te vas?', 'They ask: trade or leave?', 'a6b5'],
  ['Ba4', 'Te quedas mirando al caballo.', 'You keep an eye on the knight.', 'a4c6'],
  ['Nf6', 'Saca pieza y ataca {e4}.', 'They develop and hit {e4}.', 'f6e4'],
  ['O-O', 'Enrocas. Si come {e4}, lo recuperas por la columna.', 'You castle. If they take {e4}, you win it back down the file.'],
  ['Be7', 'Se prepara para enrocar.', 'They get ready to castle.'],
  ['Re1', 'Defiendes {e4}: ahora sí amenazas cambiar en {c6} y comer {e5}.', 'You defend {e4}: now you really threaten to trade on {c6} and take {e5}.', 'e1e4'],
  ['b5', 'Echa al alfil para quitarse la amenaza.', 'They kick the bishop to end the threat.', 'b5a4'],
  ['Bb3', 'Tu alfil mira ahora a {f7}.', 'Your bishop now eyes {f7}.', 'b3f7'],
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['c3', 'Preparas {d4} y le das a tu alfil la casilla {c2}.', 'You prepare {d4} and give your bishop the {c2} square.', 'c3d4'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['h3', 'Que no pueda clavar tu caballo con {Bg4}. Ahora viene {d4}.', 'No pinning your knight with {Bg4}. Next comes {d4}.', 'h3g4'],
  ['Be6', 'Te ofrece cambiar alfiles.', 'They offer to trade bishops.', 'e6b3'],
  ['d4', 'El centro es tuyo. Si cambia en {b3}, retomas con el peón a y abres tu torre.', 'The centre is yours. If they trade on {b3}, take back with the a-pawn and open your rook.', 'd4e5'],
])
S('c-na5', 2, 'cerrada', 'Va a por tu alfil: {Na5}', 'Goes after your bishop: {Na5}', 'C', [
  ['Na5', 'Quiere cambiar su caballo por tu alfil.', 'They want to trade the knight for your bishop.', 'a5b3'],
  ['Bc2', 'Para esto servía {c3}: tu alfil se guarda.', 'This is what {c3} was for: your bishop stays safe.'],
  ['c5', 'Gana espacio.', 'They gain space.', 'c5d4'],
  ['d4', 'Tú, al centro igual.', 'You go for the centre anyway.', 'd4e5'],
  ['Qc7', 'Defiende {e5} por detrás.', 'It defends {e5} from behind.'],
  ['Nbd2', 'Empieza el viaje del caballo: {f1} y {g3}.', 'The knight starts its trip: {f1} and {g3}.', 'd2f1'],
  ['cxd4', 'Abre la columna c.', 'They open the c-file.'],
  ['cxd4', 'Mantienes el peón en el centro.', 'You keep a pawn in the centre.', 'd4e5'],
  ['Nc6', 'Vuelve y ataca {d4}.', 'It comes back and hits {d4}.', 'c6d4'],
  ['Nb3', 'Lo defiendes.', 'You defend it.', 'b3d4'],
  ['a5', 'Quiere echar al caballo con {a4}.', 'They want to kick the knight with {a4}.', 'a5a4'],
  ['Be3', 'Más apoyo para {d4}. Tu centro aguanta.', 'More support for {d4}. Your centre holds.', 'e3d4'],
])
S('c-nb8', 3, 'cerrada', 'La Breyer: {Nb8}', 'The Breyer: {Nb8}', 'C', [
  ['Nb8', 'La Breyer: el caballo se recoloca en {d7}.', 'The Breyer: the knight heads for {d7}.', 'b8d7'],
  ['d4', 'Aprovechas el turno: al centro.', 'You use the time: go for the centre.', 'd4e5'],
  ['Nbd7', 'Defiende {e5}.', 'They defend {e5}.', 'd7e5'],
  ['Nbd2', 'El viaje de siempre.', 'The usual trip.', 'd2f1'],
  ['Bb7', 'Ataca {e4}.', 'They hit {e4}.', 'b7e4'],
  ['Bc2', 'Lo defiendes.', 'You defend it.', 'c2e4'],
  ['Re8', 'Más presión.', 'More pressure.'],
  ['Nf1', 'Segunda parada.', 'Second stop.', 'f1g3'],
  ['Bf8', 'Abre la columna a su torre.', 'They clear the file for the rook.'],
  ['Ng3', 'Fin del viaje: miras a {f5}.', 'End of the trip: you eye {f5}.', 'g3f5'],
  ['g6', 'Te cierra {f5}.', 'They shut {f5}.', 'g6f5'],
  ['a4', 'Abres otro frente: {b5}.', 'You open a second front: {b5}.', 'a4b5'],
  ['c5', 'Golpea tu centro.', 'They strike at your centre.', 'c5d4'],
  ['d5', 'Cierras el centro: su alfil de {b7} se queda sin vista.', 'You close the centre: the {b7} bishop loses its view.', 'd5c6'],
  ['c4', 'Toma espacio.', 'They take space.'],
  ['Bg5', 'Clavas el caballo que defiende a su rey.', 'You pin the knight that guards the king.', 'g5f6'],
])
S('c-bb7', 3, 'cerrada', 'La Zaitsev: {Bb7}', 'The Zaitsev: {Bb7}', 'C', [
  ['Bb7', 'Mira a {e4}. Es la Zaitsev.', 'It eyes {e4}. This is the Zaitsev.'],
  ['d4', 'Al centro.', 'Into the centre.', 'd4e5'],
  ['Re8', 'Su torre también apunta a {e4}.', 'The rook aims at {e4} too.'],
  ['Nbd2', 'Defiendes {e4}.', 'You defend {e4}.', 'd2e4'],
  ['Bf8', 'Abre la columna.', 'They clear the file.'],
  ['a4', 'Atacas {b5}.', 'You hit {b5}.', 'a4b5'],
  ['h6', 'Evita {Ng5}.', 'They stop {Ng5}.', 'h6g5'],
  ['Bc2', 'Refuerzas {e4}.', 'You back up {e4}.', 'c2e4'],
  ['exd4', 'Cambia para dar sitio a su caballo.', 'They trade to make room for the knight.'],
  ['cxd4', 'Dos peones en el centro.', 'Two pawns in the centre.'],
  ['Nb4', 'Ataca tu alfil.', 'They hit your bishop.', 'b4c2'],
  ['Bb1', 'Te lo guardas.', 'You keep it.'],
  ['c5', 'Rompe el centro.', 'They break the centre.', 'c5d4'],
  ['d5', 'Peón fuerte: le quitas {c6} y {e6}.', 'A strong pawn: you take away {c6} and {e6}.', 'd5c6'],
  ['Nd7', 'Busca {e5}.', 'It looks for {e5}.', 'd7e5'],
  ['Ra3', 'La torre pasará al ataque por la tercera fila.', 'The rook joins the attack along the third rank.'],
])
S('c-h6', 2, 'cerrada', 'Evita tu {Ng5}: {h6}', 'Stops your {Ng5}: {h6}', 'C', [
  ['h6', 'Prudente.', 'Careful.', 'h6g5'],
  ['d4', 'Tu centro, listo.', 'Your centre is ready.', 'd4e5'],
  ['Re8', 'Mira a {e4}.', 'It eyes {e4}.'],
  ['Nbd2', 'Defiendes {e4} y empiezas el viaje.', 'You defend {e4} and start the trip.', 'd2f1'],
  ['Bf8', 'Libera la torre.', 'They free the rook.'],
  ['Nf1', 'Camino de {g3}.', 'On the way to {g3}.', 'f1g3'],
])
S('c-nd7', 3, 'cerrada', 'El caballo a {d7}', 'The knight to {d7}', 'C', [
  ['Nd7', 'Defiende {e5} otra vez.', 'It defends {e5} again.', 'd7e5'],
  ['d4', 'Tu plan no cambia.', 'Your plan does not change.', 'd4e5'],
])
S('c-bd7', 3, 'cerrada', 'El alfil a {d7}', 'The bishop to {d7}', 'C', [
  ['Bd7', 'Desarrolla sin prisa.', 'They develop calmly.'],
  ['d4', 'Tomas el centro.', 'You take the centre.', 'd4e5'],
])
S('e-na5', 2, 'cerrada', '{Na5} antes de enrocar', '{Na5} before castling', 'E b5 Bb3 d6 c3', [
  ['Na5', 'Va a por tu alfil antes de enrocar.', 'They go for your bishop before castling.', 'a5b3'],
  ['Bc2', 'A su casa.', 'It goes home.'],
])
S('e-bg4', 2, 'cerrada', 'Clava pronto con {Bg4}', 'Pins early with {Bg4}', 'E b5 Bb3 d6 c3', [
  ['Bg4', 'Clava tu caballo antes de que juegues {h3}.', 'They pin your knight before you get {h3} in.', 'g4f3'],
  ['h3', 'Le preguntas. Si toma, tu dama retoma cerca de {f7}.', 'You ask. If they take, your queen takes back, eyeing {f7}.', 'h3g4'],
])
S('e-be6', 3, 'cerrada', '{Be6} antes de enrocar', '{Be6} before castling', 'E b5 Bb3 d6 c3', [
  ['Be6', 'Ofrece alfiles.', 'They offer bishops.', 'e6b3'],
  ['d4', 'Al centro sin esperar.', 'Into the centre without waiting.', 'd4e5'],
])
S('e-bb7', 3, 'cerrada', '{Bb7} antes de {d6}', '{Bb7} before {d6}', 'E b5 Bb3', [
  ['Bb7', 'Deja {d6} para luego.', 'They leave {d6} for later.'],
  ['c3', 'Los mismos pasos: {c3} y {d4}.', 'The same steps: {c3} and {d4}.', 'c3d4'],
])
S('e-oo', 1, 'cerrada', 'Enroca sin {b5}: pierde un peón', 'Castles without {b5}: loses a pawn', 'E', [
  ['O-O', 'Olvida tu amenaza.', 'They forget your threat.'],
  ['Bxc6', 'Quitas al defensor.', 'You remove the defender.', 'c6b7'],
  'dxc6',
  ['Nxe5', 'Peón gratis: {e4} está defendido.', 'A free pawn: {e4} is defended.', 'e5f7'],
  ['Qd4', 'Ataca caballo y {e4}.', 'They hit knight and {e4}.', 'd4e5'],
  ['Nf3', 'Atacas su dama y la torre guarda {e4}. Peón de más.', 'You hit the queen, and the rook guards {e4}. A pawn up.', 'f3d4'],
], bad)
S('e-oo-bxc6', 2, 'cerrada', 'Enroca sin {b5} y retoma con el peón b', 'Castles without {b5}, then takes with the b-pawn', 'E O-O Bxc6', [
  ['bxc6', 'Con el otro peón.', 'With the other pawn.'],
  ['Nxe5', 'El peón cae igual.', 'The pawn falls all the same.', 'e5c6'],
])
S('e-d6', 1, 'cerrada', 'Defiende con {d6} sin {b5}', 'Defends with {d6} instead of {b5}', 'E', [
  ['d6', 'Defiende {e5}, pero su caballo queda clavado.', 'They defend {e5}, but the knight is pinned.', 'd6e5'],
  ['c3', 'Preparas {d4}.', 'You prepare {d4}.', 'c3d4'],
  ['O-O', 'Quita la clavada.', 'They end the pin.'],
  ['d4', 'Ya tienes el centro.', 'The centre is yours.', 'd4e5'],
])
S('e-d6-bd7', 2, 'cerrada', '{d6} y {Bd7}', '{d6} and {Bd7}', 'E d6 c3', [
  ['Bd7', 'Protege el caballo.', 'It protects the knight.', 'd7c6'],
  ['d4', 'Adelante.', 'Forward.', 'd4e5'],
])
S('e-d6-bg4', 3, 'cerrada', '{d6} y {Bg4}', '{d6} and {Bg4}', 'E d6 c3', [
  ['Bg4', 'Clava, pero su caballo también está clavado.', 'They pin, but their knight is pinned too.', 'g4f3'],
  ['d4', 'Amenazas {d5}, contra el caballo clavado.', 'You threaten {d5}, against the pinned knight.', 'd4d5'],
])
S('e-d6-b5', 2, 'cerrada', '{d6}, {c3} y luego {b5}', '{d6}, {c3} and then {b5}', 'E d6 c3', [
  ['b5', 'Ahora sí. Es la posición de siempre.', 'There it is. The usual position.', 'b5a4'],
  ['Bb3', 'A su diagonal, contra {f7}.', 'To its diagonal, against {f7}.', 'b3f7'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['h3', 'Evitas {Bg4} y luego, {d4}.', 'You stop {Bg4}, and {d4} comes next.', 'h3g4'],
])
S('e-bc5', 3, 'cerrada', 'El alfil mueve otra vez: {Bc5}', 'The bishop moves again: {Bc5}', 'E', [
  ['Bc5', 'Dos turnos para la misma pieza.', 'Two moves with the same piece.', 'c5f2'],
  ['c3', '{d4} vendrá atacando el alfil.', '{d4} will come with a hit on the bishop.', 'c3d4'],
])

// ── 7…O-O 8.c3: el Marshall y lo que se le parece ──
S('m-d6', 2, 'cerrada', 'Enroca antes de {d6}', 'Castles before {d6}', 'E b5 Bb3', [
  ['O-O', 'Enroca y se guarda {d5} o {d6}.', 'They castle and keep {d5} or {d6} in hand.'],
  ['c3', 'Los mismos pasos.', 'The same steps.', 'c3d4'],
  ['d6', 'La posición de siempre.', 'The usual position.', 'd6e5'],
  ['h3', 'Evitas {Bg4} y luego, {d4}.', 'You stop {Bg4}, and {d4} comes next.', 'h3g4'],
])
S('m-d5', 3, 'marshall', 'El ataque Marshall: {d5}', 'The Marshall Attack: {d5}', 'M', [
  ['d5', 'El Marshall: da un peón para atacar a tu rey.', 'The Marshall: they give a pawn to attack your king.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.', 'd5c6'],
  ['Nxd5', 'Retoma y deja {e5}.', 'They take back and leave {e5}.'],
  ['Nxe5', 'Aceptas el peón.', 'You accept the pawn.', 'e5c6'],
  'Nxe5',
  ['Rxe5', 'Peón de más, y atacas {d5}. Ahora toca defender bien.', 'A pawn up, and you hit {d5}. Now you must defend well.', 'e5d5'],
  ['c6', 'Defiende el caballo y prepara {Bd6}.', 'It defends the knight and prepares {Bd6}.', 'c6d5'],
  ['d4', 'Abres paso a tu alfil.', 'You open the way for your bishop.'],
  ['Bd6', 'Ataca tu torre.', 'They hit your rook.', 'd6e5'],
  ['Re1', 'Vuelves a casa.', 'You go back home.'],
  ['Qh4', 'Amenaza {h2}.', 'They threaten {h2}.', 'h4h2'],
  ['g3', 'La única buena. {h3} pierde.', 'The only good move. {h3} loses.', 'g3h4'],
  ['Qh3', 'Se queda junto a tu rey.', 'It stays near your king.'],
  ['Be3', 'Sacas pieza y tapas la columna e.', 'You develop and block the e-file.'],
  ['Bg4', 'Ataca tu dama.', 'They hit your queen.', 'g4d1'],
  ['Qd3', 'Lista para ir a {f1} y echar a la suya.', 'Ready to go to {f1} and kick theirs.', 'd3f1'],
  ['Rae8', 'Todas sus piezas miran a tu rey.', 'All their pieces eye your king.', 'e8e3'],
  ['Nd2', 'Última pieza fuera. Tienes un peón de más y aguantas.', 'Your last piece is out. You are a pawn up and holding.', 'd2f1'],
])
S('mm-nf6', 3, 'marshall', 'Marshall con {Nf6}', 'Marshall with {Nf6}', 'MM', [
  ['Nf6', 'El caballo busca {g4}.', 'The knight looks for {g4}.', 'f6g4'],
  ['d4', 'Abres la vista de tu alfil hasta {h6}. Peón de más.', 'You open your bishop’s view as far as {h6}. A pawn up.', 'c1h6'],
])
S('mm-bb7', 2, 'marshall', 'Marshall con {Bb7}', 'Marshall with {Bb7}', 'MM', [
  ['Bb7', 'Mira a {g2}.', 'It eyes {g2}.'],
  ['d4', 'Peón de más y tus piezas salen.', 'A pawn up, and your pieces come out.'],
])
S('m-d5-e4', 3, 'marshall', 'Marshall y empuja {e4}', 'Marshall, then pushes {e4}', 'M d5 exd5', [
  ['e4', 'Ataca tu caballo en vez de retomar.', 'They hit your knight instead of taking back.', 'e4f3'],
  ['dxc6', 'Tomas el suyo.', 'You take theirs.', 'c6b7'],
  ['exf3', 'Y él, el tuyo.', 'And they take yours.', 'f3g2'],
  ['d4', 'Tranquilo: abres paso a tus piezas. Peón de más.', 'Stay calm: you free your pieces. A pawn up.'],
], bad)
S('m-d5-na5', 3, 'marshall', 'Marshall con {Na5}', 'Marshall with {Na5}', 'M d5 exd5', [
  ['Na5', 'Salva el caballo y ataca tu alfil.', 'It saves the knight and hits your bishop.', 'a5b3'],
  ['Nxe5', 'Dos peones: aunque recupere {d5}, te queda uno.', 'Two pawns: even if they win {d5} back, you keep one.', 'e5f7'],
])
S('m-bb7', 3, 'cerrada', 'Enroca y {Bb7}', 'Castles and {Bb7}', 'M', [
  ['Bb7', 'Prepara {d5}.', 'They prepare {d5}.', 'd7d5'],
  ['d4', 'Te adelantas tú.', 'You get there first.', 'd4e5'],
])
S('m-h6', 2, 'cerrada', 'Enroca y {h6}', 'Castles and {h6}', 'M', [
  ['h6', 'Pierde un turno y no defiende {e5}.', 'They lose a move and do not defend {e5}.', 'h6g5'],
  ['d4', 'Golpeas ya.', 'You strike at once.', 'd4e5'],
])
S('m-bc5', 2, 'cerrada', 'Enroca y mueve otra vez el alfil: error', 'Castles and moves the bishop again: a mistake', 'M', [
  ['Bc5', 'Se pone a tiro.', 'It walks into range.', 'c5f2'],
  ['d4', 'Ganas el centro atacando el alfil.', 'You win the centre and hit the bishop.', 'd4c5'],
], bad)
S('m-na5', 3, 'cerrada', 'Enroca y {Na5}', 'Castles and {Na5}', 'M', [
  ['Na5', 'Deja {e5} sin defensa.', 'It leaves {e5} undefended.', 'a5b3'],
  ['Bc2', 'Guardas el alfil: {e5} sigue en el aire.', 'You keep the bishop: {e5} is still hanging.'],
])

// ── 5.O-O b5 / Ac5 / Cxe4 / d6 ──
S('b-b5-be7', 1, 'a6', 'Echa al alfil pronto: {b5}', 'Kicks the bishop early: {b5}', 'B', [
  ['b5', 'Lo echa antes de {Be7}.', 'They kick it before {Be7}.', 'b5a4'],
  ['Bb3', 'Tranquilo: ahora miras a {f7}.', 'Stay calm: now you eye {f7}.', 'b3f7'],
  ['Be7', 'La posición de siempre.', 'The usual position.'],
  ['Re1', 'Defiendes {e4}. Después, {c3} y {d4}.', 'You defend {e4}. Then {c3} and {d4}.', 'e1e4'],
])
S('bb-bc5', 3, 'a6', 'El Arcángel moderno: {b5} y {Bc5}', 'The Modern Archangel: {b5} and {Bc5}', 'BB', [
  ['Bc5', 'Su alfil sale activo.', 'An active bishop.', 'c5f2'],
  ['a4', 'Atacas {b5}: tu torre ya trabaja.', 'You hit {b5}: your rook is already working.', 'a4b5'],
  ['Rb8', 'Defiende {b5}.', 'They defend {b5}.'],
  ['c3', 'Preparas {d4}.', 'You prepare {d4}.', 'c3d4'],
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['d4', 'Ganas espacio atacando el alfil.', 'You gain space and hit the bishop.', 'd4c5'],
  'Bb6',
  ['Na3', 'Otra pieza contra {b5}.', 'One more piece against {b5}.', 'a3b5'],
])
S('bb-bc5-bb7', 3, 'a6', '{b5}, {Bc5} y {Bb7}', '{b5}, {Bc5} and {Bb7}', 'BB Bc5 a4', [
  ['Bb7', 'Defiende la torre.', 'It defends the rook.', 'b7a8'],
  ['c3', 'Viene {d4}.', '{d4} is coming.', 'c3d4'],
])
S('bb-bc5-b4', 2, 'a6', '{b5}, {Bc5} y empuja {b4}: error', '{b5}, {Bc5} and pushes {b4}: a mistake', 'BB Bc5 a4', [
  ['b4', 'Esquiva y deja {e5} colgando.', 'They dodge and leave {e5} hanging.'],
  ['Nxe5', 'Peón. Si toma, {d4} ataca caballo y alfil.', 'A pawn. If they take, {d4} hits knight and bishop.', 'e5f7'],
], bad)
S('bb-bc5-oo', 2, 'a6', '{b5}, {Bc5} y enroca: error', '{b5}, {Bc5} and castles: a mistake', 'BB Bc5 a4', [
  ['O-O', 'Deja {b5}.', 'They leave {b5}.'],
  ['axb5', 'Tomas: su peón a está clavado delante de la torre.', 'You take: their a-pawn is pinned to the rook.', 'b5c6'],
], bad)
S('bb-bc5-d6', 3, 'a6', '{b5}, {Bc5} y {d6}: error', '{b5}, {Bc5} and {d6}: a mistake', 'BB Bc5 a4', [
  ['d6', 'Deja {b5}.', 'They leave {b5}.', 'd6e5'],
  ['axb5', 'Lo tomas y atacas el caballo.', 'You take it and hit the knight.', 'b5c6'],
], bad)
S('bb-nxe4', 3, 'a6', '{b5} y come {e4}', '{b5} and takes {e4}', 'BB', [
  ['Nxe4', 'Toma el peón.', 'They take the pawn.', 'e4f2'],
  ['d4', 'Abres el centro: su rey sigue en él.', 'You open the centre: their king is still there.', 'd4e5'],
  ['d5', 'Defiende el caballo.', 'It defends the knight.', 'd5e4'],
  ['dxe5', 'Recuperas el peón. Es la Abierta.', 'You win the pawn back. This is the Open Spanish.'],
])
S('bb-d6', 1, 'a6', '{b5} y {d6}', '{b5} and {d6}', 'BB', [
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['c3', 'Preparas {d4}, y {c2} para el alfil.', 'You prepare {d4}, and {c2} for the bishop.', 'c3d4'],
  ['Be7', 'Otra vez la de siempre.', 'The usual one again.'],
  ['Re1', 'Defiendes {e4}. Después, {h3} y {d4}.', 'You defend {e4}. Then {h3} and {d4}.', 'e1e4'],
])
S('bb-d6-bg4', 2, 'a6', '{b5}, {d6} y clava con {Bg4}', '{b5}, {d6} and pins with {Bg4}', 'BB d6 c3', [
  ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['h3', 'Le preguntas enseguida.', 'You ask at once.', 'h3g4'],
])
S('bb-d6-na5', 3, 'a6', '{b5}, {d6} y {Na5}', '{b5}, {d6} and {Na5}', 'BB d6 c3', [
  ['Na5', 'A por el alfil.', 'After the bishop.', 'a5b3'],
  ['Bc2', 'Se esconde en {c2}.', 'It hides on {c2}.'],
])
S('bb-bb7', 2, 'a6', '{b5} y {Bb7}', '{b5} and {Bb7}', 'BB', [
  ['Bb7', 'Ataca {e4} de lejos.', 'They eye {e4} from afar.'],
  ['d3', 'Lo defiendes: su alfil mira a un muro.', 'You defend it: the bishop stares at a wall.', 'd3e4'],
])
S('bb-h6', 2, 'a6', '{b5} y {h6}: error', '{b5} and {h6}: a mistake', 'BB', [
  ['h6', 'No saca pieza ni defiende {e5}.', 'It neither develops nor defends {e5}.', 'h6g5'],
  ['d4', 'Abres el centro: tú ya has enrocado y él no.', 'You open the centre: you have castled, and they have not.', 'd4e5'],
], bad)
S('bc-b5', 3, 'a6', 'La Møller: {Bc5}', 'The Møller: {Bc5}', 'B', [
  ['Bc5', 'La Møller: alfil activo.', 'The Møller: an active bishop.', 'c5f2'],
  ['c3', 'Preparas {d4} con ataque al alfil.', 'You prepare {d4} with a hit on the bishop.', 'c3d4'],
  ['b5', 'Echa a tu alfil.', 'They kick your bishop.', 'b5a4'],
  ['Bb3', 'A mirar a {f7}.', 'Now it eyes {f7}.', 'b3f7'],
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['a4', 'Atacas {b5}.', 'You hit {b5}.', 'a4b5'],
])
S('bc-b5-oo', 3, 'a6', '{Bc5}, {b5} y enroca', '{Bc5}, {b5} and castles', 'BC b5 Bb3', [
  ['O-O', 'Enroca sin defender {e5}.', 'They castle without defending {e5}.'],
  ['d4', 'Golpeas centro y alfil.', 'You hit centre and bishop.', 'd4c5'],
])
S('bc-oo', 2, 'a6', '{Bc5} y enroca', '{Bc5} and castles', 'BC', [
  ['O-O', 'Enroca.', 'They castle.'],
  ['d4', 'Ganas un turno: atacas el alfil.', 'You gain a move: you hit the bishop.', 'd4c5'],
  ['Ba7', 'Se guarda.', 'It hides.', 'a7d4'],
  ['Bg5', 'Clavas el caballo. {e5} está en apuros.', 'You pin the knight. {e5} is in trouble.', 'g5f6'],
])
S('bc-oo-exd4', 3, 'a6', '{Bc5}, enroca y cambia en {d4}', '{Bc5}, castles and trades on {d4}', 'BC O-O d4', [
  ['exd4', 'Te da el centro.', 'They hand you the centre.'],
  ['cxd4', 'Dos peones juntos en el centro.', 'Two pawns side by side in the centre.', 'd4c5'],
])
S('bc-nxe4', 3, 'a6', '{Bc5} y come {e4}', '{Bc5} and takes {e4}', 'BC', [
  ['Nxe4', 'Toma el peón.', 'They take the pawn.', 'e4f2'],
  ['d4', 'Primero el centro: atacas alfil y {e5}.', 'The centre first: you hit the bishop and {e5}.', 'd4c5'],
])
S('bc-d6', 2, 'a6', '{Bc5} y {d6}', '{Bc5} and {d6}', 'BC', [
  ['d6', 'Se clava solo el caballo.', 'They pin their own knight.', 'd6e5'],
  ['d4', 'Atacas el alfil, y luego {d5} cae sobre el caballo clavado.', 'You hit the bishop, and then {d5} lands on the pinned knight.', 'd4d5'],
])
S('bn-main', 2, 'abierta', 'La Abierta: come {e4}', 'The Open Spanish: takes {e4}', 'B', [
  ['Nxe4', 'La Abierta: se lleva el peón.', 'The Open Spanish: they take the pawn.', 'e4f2'],
  ['d4', 'Abres el centro. El peón volverá.', 'You open the centre. The pawn will come back.', 'd4e5'],
  ['b5', 'Echa a tu alfil.', 'They kick your bishop.', 'b5a4'],
  ['Bb3', 'Miras a {f7} y a {d5}.', 'You eye {f7} and {d5}.', 'b3d5'],
  ['d5', 'Defiende el caballo.', 'It defends the knight.', 'd5e4'],
  ['dxe5', 'Peón recuperado, y te quedas con más espacio.', 'You win the pawn back and keep more space.'],
  ['Be6', 'Defiende {d5}.', 'They defend {d5}.', 'e6d5'],
  ['c3', 'Casa para tu alfil en {c2}.', 'A home for your bishop on {c2}.'],
  ['Be7', 'Va a enrocar.', 'Castling is next.'],
  ['Be3', 'Le quitas {c5}. Tu peón de {e5} molesta a su rey.', 'You take {c5} away. Your {e5} pawn bothers their king.', 'e3c5'],
])
S('bn-bc5', 3, 'abierta', 'La Abierta con {Bc5}', 'The Open Spanish with {Bc5}', 'BN b5 Bb3 d5 dxe5 Be6 c3', [
  ['Bc5', 'Apunta a {f2}.', 'They aim at {f2}.', 'c5f2'],
  ['Nbd2', 'Atacas el caballo de {e4}.', 'You hit the {e4} knight.', 'd2e4'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['Bc2', 'Segundo ataque a {e4}.', 'A second hit on {e4}.', 'c2e4'],
])
S('bn-exd4', 2, 'abierta', 'La Abierta: come también en {d4}', 'The Open Spanish: takes on {d4} too', 'BN', [
  ['exd4', 'Dos peones, y abre la columna e.', 'Two pawns, but the e-file opens.'],
  ['Re1', 'Clavas el caballo delante de su rey.', 'You pin the knight in front of the king.', 'e1e4'],
  ['d5', 'Lo defiende.', 'They defend it.', 'd5e4'],
  ['Nxd4', 'Amenazas comer en {c6} y {f3}. Lo recuperas todo.', 'You threaten to take on {c6}, and {f3}. You get it all back.', 'd4c6'],
])
S('bn-d5', 3, 'abierta', 'La Abierta: {d5} sin {b5}', 'The Open Spanish: {d5} without {b5}', 'BN', [
  ['d5', 'Defiende, pero se clava el caballo de {c6}.', 'It defends, but pins the {c6} knight.', 'd5e4'],
  ['Nxe5', 'Atacas el caballo clavado por segunda vez.', 'You hit the pinned knight a second time.', 'e5c6'],
])
S('bn-nf6', 2, 'abierta', 'La Abierta: vuelve con {Nf6}', 'The Open Spanish: back with {Nf6}', 'BN', [
  ['Nf6', 'Vuelve a casa.', 'It goes home.'],
  ['dxe5', 'Peón recuperado y caballo atacado.', 'You win the pawn back and hit the knight.', 'e5f6'],
])
S('bn-be7', 3, 'abierta', 'La Abierta: {Be7}', 'The Open Spanish: {Be7}', 'BN', [
  ['Be7', 'Tapa la columna.', 'They block the file.'],
  ['Re1', 'Atacas el caballo.', 'You hit the knight.', 'e1e4'],
])
S('bd-bd7', 2, 'a6', 'Enrocas y juega {d6} y {Bd7}', 'You castle; they play {d6} and {Bd7}', 'B', [
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['c3', 'Preparas {d4}.', 'You prepare {d4}.', 'c3d4'],
  ['Bd7', 'Quita la clavada.', 'They end the pin.', 'd7c6'],
  ['d4', 'Centro para ti.', 'The centre is yours.', 'd4e5'],
])
S('bd-bg4', 3, 'a6', 'Enrocas; {d6} y {Bg4}', 'You castle; {d6} and {Bg4}', 'BD', [
  ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['d4', 'Vas más rápido: {d5} ataca su caballo clavado.', 'You are faster: {d5} hits the pinned knight.', 'd4d5'],
])
S('bd-nxe4', 2, 'a6', 'Enrocas; {d6} y come {e4}', 'You castle; {d6} and takes {e4}', 'BD', [
  ['Nxe4', 'Se lleva el peón.', 'They take the pawn.', 'e4f2'],
  ['d4', 'Amenazas {d5}: el caballo de {c6} está clavado.', 'You threaten {d5}: the {c6} knight is pinned.', 'd4d5'],
])
S('bd-b5', 3, 'a6', 'Enrocas; {d6} y {b5}', 'You castle; {d6} and {b5}', 'BD', [
  ['b5', 'Echa al alfil.', 'They kick the bishop.', 'b5a4'],
  ['Bb3', 'A su otra diagonal.', 'To its other diagonal.', 'b3f7'],
  ['Bg4', 'Clava.', 'They pin.', 'g4f3'],
  ['h3', 'Le preguntas al alfil.', 'You question the bishop.', 'h3g4'],
])
S('bd-be7', 3, 'a6', 'Enrocas; {d6} y {Be7}', 'You castle; {d6} and {Be7}', 'BD', [
  ['Be7', 'Va a enrocar.', 'Castling is next.'],
  ['d4', 'Amenazas {d5} otra vez.', 'You threaten {d5} again.', 'd4d5'],
])
S('b-bd6', 2, 'a6', 'Enrocas y tapa con {Bd6}', 'You castle; they block with {Bd6}', 'B', [
  ['Bd6', 'Encierra a su otro alfil.', 'It shuts in the other bishop.', 'd6e5'],
  ['c3', 'Con {d4} le quitarás el sitio.', '{d4} will take away their space.', 'c3d4'],
])

// ── 3…a6 4.Aa4: sin …Cf6 ──
S('a-b5-nf6', 1, 'a6', 'Ataca el alfil dos veces: {a6} y {b5}', 'Hits the bishop twice: {a6} and {b5}', 'A', [
  ['b5', 'Lo echa otra vez.', 'They kick it again.', 'b5a4'],
  ['Bb3', 'Se va sin perder nada, y mira a {f7}.', 'It leaves unharmed, eyeing {f7}.', 'b3f7'],
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['O-O', 'Enrocas. {e4} se defiende con {d3} o {Re1}.', 'You castle. {d3} or {Re1} will defend {e4}.'],
  ['Bb7', 'Mira a {e4}.', 'It eyes {e4}.'],
  ['d3', 'Defiendes {e4} y todo queda firme.', 'You defend {e4}, and everything holds.', 'd3e4'],
])
S('ab-bc5-nf6', 1, 'a6', '{a6}, {b5} y {Bc5}', '{a6}, {b5} and {Bc5}', 'AB', [
  ['Bc5', 'El alfil a {c5}.', 'The bishop goes to {c5}.', 'c5f2'],
  ['c3', 'Siempre igual: preparas {d4}.', 'Always the same: you prepare {d4}.', 'c3d4'],
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['d4', 'Atacas alfil y {e5}.', 'You hit the bishop and {e5}.', 'd4c5'],
  ['exd4', 'Cambia.', 'They trade.'],
  ['e5', 'Antes de retomar, echas al caballo.', 'Before taking back, you kick the knight.', 'e5f6'],
])
S('ab-bc5-d6', 2, 'a6', '{a6}, {b5}, {Bc5} y {d6}', '{a6}, {b5}, {Bc5} and {d6}', 'AB Bc5 c3', [
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['d4', 'Atacas el alfil.', 'You hit the bishop.', 'd4c5'],
  ['exd4', 'Cambia.', 'They trade.'],
  ['cxd4', 'Dos peones en el centro, y el alfil atacado.', 'Two pawns in the centre, and the bishop is hit.', 'd4c5'],
  ['Bb6', 'Se aparta.', 'It steps aside.', 'b6d4'],
  ['O-O', 'Centro grande y rey a salvo.', 'A big centre and a safe king.'],
])
S('ab-bc5-qf6', 3, 'a6', '{a6}, {b5}, {Bc5} y {Qf6}', '{a6}, {b5}, {Bc5} and {Qf6}', 'AB Bc5 c3', [
  ['Qf6', 'Sueña con {f2}.', 'They dream of {f2}.'],
  ['d4', 'Le cierras el paso y atacas el alfil.', 'You shut the door and hit the bishop.', 'd4c5'],
])
S('ab-d6', 1, 'a6', '{a6}, {b5} y {d6}', '{a6}, {b5} and {d6}', 'AB', [
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['c3', '{d4} y casa para el alfil.', '{d4}, and a home for the bishop.', 'c3d4'],
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['O-O', 'Enrocas. {Re1} lo defiende.', 'You castle. {Re1} defends it.'],
])
S('ab-h6', 2, 'a6', '{a6}, {b5} y {h6}', '{a6}, {b5} and {h6}', 'AB', [
  ['h6', 'Tercer peón movido por nada.', 'A third pawn move for nothing.', 'h6g5'],
  ['d4', 'Tú sacas partido: abre el centro.', 'Make it count: open the centre.', 'd4e5'],
])
S('ab-nd4', 1, 'a6', '{a6}, {b5} y {Nd4}: pierde la torre', '{a6}, {b5} and {Nd4}: loses the rook', 'AB', [
  ['Nd4', 'Ofrece caballos, y es un error.', 'They offer knights, and it is a mistake.', 'd4b3'],
  ['Nxd4', 'Cambias.', 'You trade.'],
  'exd4',
  ['Bxf7+', '¡Alfil por el peón! Sacas al rey.', 'Bishop for the pawn! You drag the king out.', 'f7e8'],
  'Kxf7',
  ['Qh5+', 'Jaque.', 'Check.', 'h5f7'],
  ['g6', 'Tapa.', 'They block.', 'g6h5'],
  ['Qd5+', 'Otro jaque, y también atacas la torre de {a8}.', 'Another check, and you hit the {a8} rook too.', 'd5a8'],
  'Kg7',
  ['Qxa8', 'Torre para ti.', 'The rook is yours.', 'a8c8'],
], bad)
S('ab-na5', 2, 'a6', '{a6}, {b5} y {Na5}', '{a6}, {b5} and {Na5}', 'AB', [
  ['Na5', 'Va a por el alfil y deja {e5}.', 'They go for the bishop and leave {e5}.', 'a5b3'],
  ['O-O', 'Que lo cambie: tú sacas otra pieza.', 'Let them trade: you bring another piece out.'],
  ['Nxb3', 'Cambia.', 'They trade.'],
  ['axb3', 'Tu torre queda abierta. {e5} está colgando.', 'Your rook is open. {e5} is hanging.', 'f3e5'],
])
S('ab-na5-d6', 3, 'a6', '{a6}, {b5}, {Na5} y {d6}', '{a6}, {b5}, {Na5} and {d6}', 'AB Na5 O-O', [
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['d4', 'Abres el centro con su rey en medio.', 'You open the centre with their king in the middle.', 'd4e5'],
])
S('ab-be7', 3, 'a6', '{a6}, {b5} y {Be7}', '{a6}, {b5} and {Be7}', 'AB', [
  ['Be7', 'Tranquilo.', 'Quiet.'],
  ['O-O', 'Enrocas. Todo sigue igual.', 'You castle. Nothing changes.'],
])
S('ad-main', 1, 'a6', '{a6} y {d6}: la Steinitz diferida', '{a6} and {d6}: the Modern Steinitz', 'A', [
  ['d6', 'Defiende {e5} y se clava el caballo.', 'They defend {e5} and pin their own knight.', 'd6e5'],
  ['c3', 'Preparas {d4} y das salida al alfil.', 'You prepare {d4} and give the bishop a way out.', 'c3d4'],
  ['Bd7', 'Quita la clavada.', 'They end the pin.', 'd7c6'],
  ['d4', 'El centro es tuyo.', 'The centre is yours.', 'd4e5'],
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Be7',
  ['Re1', 'Defiendes {e4}.', 'You defend {e4}.', 'e1e4'],
  'O-O',
  ['Nbd2', 'Otra vez el viaje: {f1} y {g3}.', 'The same trip again: {f1} and {g3}.', 'd2f1'],
])
S('ad-b5', 2, 'a6', '{a6}, {d6} y {b5}', '{a6}, {d6} and {b5}', 'AD', [
  ['b5', 'Echa al alfil.', 'They kick the bishop.', 'b5a4'],
  ['Bb3', 'A mirar a {f7}.', 'Now it eyes {f7}.', 'b3f7'],
  ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['h3', 'Le preguntas.', 'You ask.', 'h3g4'],
])
S('ad-f5', 3, 'a6', '{a6}, {d6} y {f5}', '{a6}, {d6} and {f5}', 'AD', [
  ['f5', 'Golpea fuerte en {e4}.', 'A sharp strike at {e4}.', 'f5e4'],
  ['exf5', 'Tomas.', 'You take.'],
  'Bxf5',
  ['O-O', 'Tu rey, a salvo; el suyo, no.', 'Your king is safe; theirs is not.'],
])
S('ad-nf6', 2, 'a6', '{a6}, {d6} y {Nf6}', '{a6}, {d6} and {Nf6}', 'AD', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['O-O', 'Enrocas. Si come {e4}, {d4} y {Re1}.', 'You castle. If they take {e4}, {d4} and {Re1}.'],
  ['Bg4', 'Clava.', 'They pin.', 'g4f3'],
  ['d4', 'Amenazas {d5}: su caballo está clavado.', 'You threaten {d5}: their knight is pinned.', 'd4d5'],
])
S('ad-bg4', 2, 'a6', '{a6}, {d6} y {Bg4}', '{a6}, {d6} and {Bg4}', 'AD', [
  ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['d4', 'Más rápido que él: viene {d5}.', 'Faster than they are: {d5} is coming.', 'd4d5'],
])
S('ac-b5', 3, 'a6', '{a6} y {Bc5}, luego {b5}', '{a6} and {Bc5}, then {b5}', 'A', [
  ['Bc5', 'Alfil activo.', 'An active bishop.', 'c5f2'],
  ['c3', 'Preparas {d4}.', 'You prepare {d4}.', 'c3d4'],
  ['b5', 'Echa al tuyo.', 'They kick yours.', 'b5a4'],
  ['Bb3', 'A mirar a {f7}.', 'Now it eyes {f7}.', 'b3f7'],
  ['Bb6', 'Se adelanta a {d4}.', 'They get ready for {d4}.'],
  ['d4', 'Llega igual.', 'It comes anyway.', 'd4e5'],
])
S('ac-nf6', 2, 'a6', '{a6}, {Bc5} y {Nf6}', '{a6}, {Bc5} and {Nf6}', 'AC', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['O-O', 'Enrocas. {d4} viene ya.', 'You castle. {d4} comes next.'],
])
S('ac-d6', 2, 'a6', '{a6}, {Bc5} y {d6}', '{a6}, {Bc5} and {d6}', 'AC', [
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['d4', 'Atacas el alfil.', 'You hit the bishop.', 'd4c5'],
  'exd4',
  ['cxd4', 'Alfil atacado y caballo clavado.', 'A bishop attacked and a knight pinned.', 'd4c5'],
])
S('ac-nge7', 3, 'a6', '{a6}, {Bc5} y {Nge7}', '{a6}, {Bc5} and {Nge7}', 'AC', [
  ['Nge7', 'No ataca {e4}.', 'It does not hit {e4}.'],
  ['d4', 'Tienes tiempo para todo: al centro.', 'You have all the time you need: take the centre.', 'd4c5'],
])

// ── 3…Cf6 4.d3 ──
S('n-bc5', 1, 'nf6', 'La Berlinesa: {Nf6}', 'The Berlin: {Nf6}', 'P', [
  ['Nf6', 'La Berlinesa: ataca {e4}.', 'The Berlin: they hit {e4}.', 'f6e4'],
  ['d3', 'Lo defiendes: ahora {e5} sí peligra. Y evitas el final sin damas.', 'You defend it: now {e5} is in real danger. You also avoid the queenless endgame.', 'd3e4'],
  ['Bc5', 'Alfil activo. Si comes {e5}, tiene trampa con {Qd4}.', 'An active bishop. Taking {e5} runs into a {Qd4} trick.', 'c5f2'],
  ['c3', 'Preparas {d4} y le quitas {d4} a su dama.', 'You prepare {d4} and take {d4} away from the queen.', 'c3d4'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['O-O', 'Tú también.', 'So do you.'],
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['h3', 'Nada de {Bg4}.', 'No {Bg4}.', 'h3g4'],
  ['a6', 'Te pregunta.', 'They ask the question.', 'a6b5'],
  ['Ba4', 'Te quedas.', 'You stay.', 'a4c6'],
  ['Ba7', 'Guarda su alfil.', 'They tuck the bishop away.'],
  ['Re1', 'Defiendes {e4}. El caballo irá a {f1} y {g3}; luego, {d4}.', 'You defend {e4}. The knight will go to {f1} and {g3}; then {d4}.', 'e1e4'],
])
S('n-bc5-d6', 2, 'nf6', 'Berlinesa: {Bc5} y {d6}', 'Berlin: {Bc5} and {d6}', 'NB', [
  ['d6', 'Defiende {e5} antes de enrocar.', 'They defend {e5} before castling.', 'd6e5'],
  ['O-O', 'Los mismos pasos.', 'The same steps.'],
])
S('n-bc5-a6', 2, 'nf6', 'Berlinesa: {Bc5} y {a6}: error', 'Berlin: {Bc5} and {a6}: a mistake', 'NB', [
  ['a6', 'Te pregunta sin defender {e5}.', 'They ask without defending {e5}.', 'a6b5'],
  ['Bxc6', 'Quitas al defensor.', 'You remove the defender.', 'c6b7'],
  'dxc6',
  ['Nxe5', 'Peón gratis: con {c3}, su dama no llega a {d4}.', 'A free pawn: with {c3} in, the queen has no {d4}.', 'e5f7'],
], bad)
S('n-d6', 1, 'nf6', 'Berlinesa: {d6}', 'Berlin: {d6}', 'N', [
  ['d6', 'Defiende {e5} y se clava el caballo.', 'They defend {e5} and pin their own knight.', 'd6e5'],
  ['c3', 'Preparas {d4}.', 'You prepare {d4}.', 'c3d4'],
  ['Bd7', 'Quita la clavada.', 'They end the pin.', 'd7c6'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Be7',
  ['Re1', 'Listo para {d4}.', 'Ready for {d4}.', 'e1e4'],
])
S('n-d6-a6', 2, 'nf6', 'Berlinesa: {d6} y {a6}', 'Berlin: {d6} and {a6}', 'ND', [
  ['a6', 'Te pregunta.', 'They ask the question.', 'a6b5'],
  ['Ba4', 'Mantienes la clavada.', 'You keep the pin.', 'a4c6'],
])
S('n-d6-be7', 2, 'nf6', 'Berlinesa: {d6} y {Be7}', 'Berlin: {d6} and {Be7}', 'ND', [
  ['Be7', 'Va a enrocar.', 'Castling is next.'],
  ['O-O', 'Tú primero.', 'You go first.'],
])
S('n-d6-bg4', 3, 'nf6', 'Berlinesa: {d6} y {Bg4}', 'Berlin: {d6} and {Bg4}', 'ND', [
  ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['O-O', 'Enrocas. Lo echarás con {h3}.', 'You castle. {h3} will kick it.'],
])
S('n-a6', 1, 'nf6', 'Berlinesa y {a6}: pierde un peón', 'Berlin and {a6}: loses a pawn', 'N', [
  ['a6', 'Ya no toca: {e4} está defendido.', 'The wrong moment: {e4} is defended.', 'a6b5'],
  ['Bxc6', 'Cambias al defensor de {e5}.', 'You trade off the {e5} defender.', 'c6b7'],
  'dxc6',
  ['Nxe5', 'Peón gratis.', 'A free pawn.', 'e5f7'],
  ['Qd4', 'Ataca el caballo, pero ya no {e4}.', 'They hit the knight, but {e4} is safe.', 'd4e5'],
  ['Nf3', 'Vuelves atacando la dama. Peón de más.', 'You go back and hit the queen. A pawn up.', 'f3d4'],
], bad)
S('n-a6-bd6', 3, 'nf6', 'Berlinesa, {a6} y {Bd6}', 'Berlin, {a6} and {Bd6}', 'N a6 Bxc6 dxc6 Nxe5', [
  ['Bd6', 'Ataca tu caballo.', 'They hit your knight.', 'd6e5'],
  ['Nf3', 'Vuelves con el peón en el bolsillo.', 'You go back with the pawn in your pocket.'],
])
S('n-a6-bxc6', 2, 'nf6', 'Berlinesa, {a6} y retoma con el peón b', 'Berlin, {a6}, then the b-pawn takes', 'N a6 Bxc6', [
  ['bxc6', 'Con el otro peón.', 'With the other pawn.'],
  ['Nxe5', 'El peón cae igual.', 'The pawn falls all the same.', 'e5c6'],
])
S('n-nd4', 2, 'nf6', 'Berlinesa y {Nd4}: error', 'Berlin and {Nd4}: a mistake', 'N', [
  ['Nd4', 'Ofrece cambiar caballos.', 'They offer a knight trade.', 'd4b5'],
  ['Nxd4', 'Lo aceptas.', 'You accept.'],
  'exd4',
  ['O-O', 'Su peón de {d4} queda solo.', 'Their {d4} pawn is on its own.'],
  ['c6', 'Echa a tu alfil.', 'They kick your bishop.', 'c6b5'],
  ['Bc4', 'A su otra buena diagonal.', 'To its other good diagonal.', 'c4f7'],
], bad)
S('n-bb4', 2, 'nf6', 'Berlinesa y jaque: error', 'Berlin and a check: a mistake', 'N', [
  ['Bb4+', 'Un jaque que te ayuda.', 'A check that helps you.', 'b4e1'],
  ['c3', 'Lo tapas ganando un turno.', 'You block it and gain a move.', 'c3b4'],
  ['Bc5', 'Ha gastado dos turnos.', 'They have spent two moves.', 'c5f2'],
  ['O-O', 'Enrocas con un turno de ventaja.', 'You castle with a move in hand.'],
], bad)
S('n-bb4-ba5', 3, 'nf6', 'Berlinesa, jaque y {Ba5}: error', 'Berlin, check and {Ba5}: a mistake', 'N Bb4+ c3', [
  ['Ba5', 'No defiende {e5}.', 'It does not defend {e5}.'],
  ['Bxc6', 'Quitas al defensor.', 'You remove the defender.', 'c6b7'],
  'dxc6',
  ['Nxe5', 'Peón gratis.', 'A free pawn.', 'e5f7'],
], bad)
S('n-bd6', 2, 'nf6', 'Berlinesa y {Bd6}', 'Berlin and {Bd6}', 'N', [
  ['Bd6', 'Defiende {e5}, pero tapa su peón d.', 'It defends {e5} but blocks the d-pawn.', 'd6e5'],
  ['O-O', 'Enrocas. {c3} y {d4} después.', 'You castle. {c3} and {d4} come next.'],
])
S('n-be7', 1, 'nf6', 'Berlinesa y {Be7}: pierde un peón', 'Berlin and {Be7}: loses a pawn', 'N', [
  ['Be7', 'Tampoco defiende {e5}.', 'It does not defend {e5} either.'],
  ['Bxc6', 'La misma receta.', 'The same recipe.', 'c6b7'],
  'dxc6',
  ['Nxe5', 'Peón de más.', 'A pawn up.', 'e5f7'],
], bad)
S('n-h6', 2, 'nf6', 'Berlinesa y {h6}: pierde un peón', 'Berlin and {h6}: loses a pawn', 'N', [
  ['h6', 'Un turno perdido.', 'A wasted move.', 'h6g5'],
  ['Bxc6', 'Ya sabes: fuera el defensor.', 'You know this one: remove the defender.', 'c6b7'],
  'dxc6',
  ['Nxe5', 'Y {e5} es tuyo.', 'And {e5} is yours.', 'e5f7'],
], bad)
S('n-d5', 2, 'nf6', 'Berlinesa y {d5}: error', 'Berlin and {d5}: a mistake', 'N', [
  ['d5', 'Se clava el caballo.', 'They pin their own knight.', 'd5e4'],
  ['Nxe5', 'Peón, y el caballo clavado atacado dos veces.', 'A pawn, and the pinned knight is hit twice.', 'e5c6'],
], bad)

// ── 3…d6 4.d4 ──
S('d-exd4', 1, 'd6', 'Defiende con {d6}: la Steinitz', 'Defends with {d6}: the Steinitz', 'P', [
  ['d6', 'Defiende {e5}, pero su caballo queda clavado.', 'They defend {e5}, but the knight is pinned.', 'd6e5'],
  ['d4', 'Abres el centro mientras está clavado.', 'You open the centre while it is pinned.', 'd4e5'],
  ['exd4', 'Cambia.', 'They trade.'],
  ['Nxd4', 'Atacas dos veces el caballo clavado.', 'You hit the pinned knight twice.', 'd4c6'],
  ['Bd7', 'Lo defiende.', 'They defend it.', 'd7c6'],
  ['Nc3', 'Sacas pieza. Tienes más sitio.', 'You develop. You have more room.', 'c3d5'],
  ['Nf6', 'Desarrolla.', 'They develop.', 'f6e4'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Be7',
  ['Re1', 'La torre, a la columna de {e4}.', 'The rook goes to the {e4} file.', 'e1e4'],
])
S('d-nxd4', 2, 'd6', 'Steinitz: cambia todo en {d4}', 'Steinitz: trades everything on {d4}', 'DX Bd7 Nc3', [
  ['Nxd4', 'Cambia caballos.', 'They trade knights.', 'd4b5'],
  ['Bxd7+', 'Primero el jaque.', 'The check first.', 'd7e8'],
  'Qxd7',
  ['Qxd4', 'Tu dama manda en el centro.', 'Your queen rules the centre.', 'd4g7'],
  ['Nf6', 'Tapa la diagonal.', 'They block the diagonal.', 'f6e4'],
  ['Bf4', 'Sacas pieza. Puedes enrocar por los dos lados.', 'You develop. You can castle on either side.', 'f4d6'],
])
S('d-exd4-a6', 3, 'd6', 'Steinitz: {a6} y cambias', 'Steinitz: {a6} and you trade', 'DX Bd7 Nc3', [
  ['a6', 'Te pregunta.', 'They ask the question.', 'a6b5'],
  ['Bxc6', 'Cambias. Sigues con más centro.', 'You trade. You still have more of the centre.', 'c6d7'],
])
S('d-exd4-nge7', 3, 'd6', 'Steinitz: el otro caballo a {e7}', 'Steinitz: the other knight to {e7}', 'DX', [
  ['Ne7', 'Defiende con el otro caballo y encierra su alfil.', 'The other knight defends and shuts in the bishop.', 'e7c6'],
  ['Nc3', 'Sigues sacando piezas.', 'You keep developing.', 'c3d5'],
])
S('d-exd4-qd7', 3, 'd6', 'Steinitz: {Qd7}: error', 'Steinitz: {Qd7}: a mistake', 'DX', [
  ['Qd7', 'Tapa a su propio alfil.', 'It blocks their own bishop.', 'd7c6'],
  ['Nc3', 'Sacas pieza y miras a {d5}.', 'You develop and eye {d5}.', 'c3d5'],
], bad)
S('d-bd7', 1, 'd6', 'Steinitz: {Bd7}', 'Steinitz: {Bd7}', 'D', [
  ['Bd7', 'Quita la clavada y aguanta el centro.', 'They end the pin and hold the centre.', 'd7c6'],
  ['Nc3', 'Defiendes {e4}.', 'You defend {e4}.', 'c3e4'],
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['O-O', 'Enrocas.', 'You castle.'],
  'Be7',
  ['Re1', 'Ahora amenazas cambiar en {c6} y comer {e5}.', 'Now you threaten to trade on {c6} and take {e5}.', 'e1e4'],
  ['exd4', 'Cede el centro.', 'They give up the centre.'],
  ['Nxd4', 'Retomas en el centro.', 'You take back in the centre.', 'd4c6'],
  'O-O',
  ['Bf1', 'Guardas tu alfil. Tienes más espacio.', 'You keep your bishop. You have more space.'],
])
S('d-bd7-nxd4', 3, 'd6', 'Steinitz: {Bd7} y {Nxd4}', 'Steinitz: {Bd7} and {Nxd4}', 'DB', [
  ['Nxd4', 'Toma con el caballo.', 'The knight takes.', 'd4b5'],
  ['Bxd7+', 'Cambias alfiles con jaque.', 'You trade bishops with check.', 'd7e8'],
  'Qxd7',
  ['Nxd4', 'Retomas.', 'You take back.'],
  'exd4',
  ['Qxd4', 'Dama en el centro.', 'Queen in the centre.', 'd4g7'],
])
S('d-bd7-a6', 2, 'd6', 'Steinitz: {Bd7} y {a6}: error', 'Steinitz: {Bd7} and {a6}: a mistake', 'DB', [
  ['a6', 'Te pregunta y descuida {e5}.', 'They ask and neglect {e5}.', 'a6b5'],
  ['Bxc6', 'Quitas al defensor.', 'You remove the defender.', 'c6d7'],
  'Bxc6',
  ['dxe5', 'Peón. Si retoma, cambias damas y comes {e5}.', 'A pawn. If they take back, trade queens and take {e5}.', 'e5d6'],
], bad)
S('d-a6', 1, 'd6', 'Steinitz y {a6}: pierde un peón', 'Steinitz and {a6}: loses a pawn', 'D', [
  ['a6', 'Te echa, pero su centro se cae.', 'They kick you, but their centre falls.', 'a6b5'],
  ['Bxc6+', 'Cambias con jaque.', 'You trade with check.', 'c6e8'],
  'bxc6',
  ['dxe5', 'Peón.', 'A pawn.', 'e5d6'],
  ['dxe5', 'Retoma.', 'They take back.'],
  ['Qxd8+', 'Cambias damas.', 'You trade queens.', 'd8e8'],
  'Kxd8',
  ['Nxe5', 'Peón de más, y amenazas {Nxf7+}: rey y torre.', 'A pawn up, and you threaten {Nxf7+}: king and rook.', 'e5f7'],
], bad)
S('d-a6-bg4', 2, 'd6', 'Steinitz, {a6} y clava', 'Steinitz, {a6} and pins', 'D a6 Bxc6+ bxc6 dxe5', [
  ['Bg4', 'Clava tu caballo en vez de retomar.', 'They pin your knight instead of taking back.', 'g4f3'],
  ['exd6', 'Otro peón.', 'Another pawn.', 'd6c7'],
])
S('d-bg4', 2, 'd6', 'Steinitz y {Bg4}', 'Steinitz and {Bg4}', 'D', [
  ['Bg4', 'Clava, pero el suyo está peor clavado.', 'They pin, but their own knight is in a worse pin.', 'g4f3'],
  ['d5', 'Atacas el caballo que no puede moverse.', 'You hit the knight that cannot move.', 'd5c6'],
  ['a6', 'Busca un respiro.', 'They look for a way out.', 'a6b5'],
  ['Ba4', 'Mantienes la clavada.', 'You keep the pin.', 'a4c6'],
  ['b5', 'Ataca el alfil.', 'They hit the bishop.', 'b5a4'],
  ['dxc6', 'Tomas el caballo. Quedas mejor.', 'You take the knight. You are better.', 'c6b7'],
])
S('d-nf6', 2, 'd6', 'Steinitz y {Nf6}', 'Steinitz and {Nf6}', 'D', [
  ['Nf6', 'Ataca {e4} y olvida {e5}.', 'They hit {e4} and forget {e5}.', 'f6e4'],
  ['dxe5', 'Tomas y atacas el caballo.', 'You take and hit the knight.', 'e5f6'],
])

// ── 3…Ac5 4.c3 ──
S('k-nf6', 1, 'bc5', 'La Clásica: {Bc5}', 'The Classical: {Bc5}', 'P', [
  ['Bc5', 'La Clásica: mira a {f2}.', 'The Classical: it eyes {f2}.', 'c5f2'],
  ['c3', 'Preparas {d4} con ataque al alfil.', 'You prepare {d4} with a hit on the bishop.', 'c3d4'],
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['O-O', 'Enrocas y sigues con tu plan.', 'You castle and stick to your plan.'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['d4', 'Atacas el alfil y tomas el centro.', 'You hit the bishop and take the centre.', 'd4c5'],
  ['Bb6', 'Se aparta.', 'It steps aside.', 'b6d4'],
  ['Bg5', 'Clavas el caballo. {e5} está en apuros.', 'You pin the knight. {e5} is in trouble.', 'g5f6'],
])
S('ko-exd4', 2, 'bc5', 'Clásica: cambia en {d4}', 'Classical: trades on {d4}', 'KO', [
  ['exd4', 'Te da el centro entero.', 'They give you the whole centre.'],
  ['cxd4', 'Con el peón: atacas el alfil.', 'With the pawn: you hit the bishop.', 'd4c5'],
  'Bb6',
  ['e5', 'Avanzas atacando el caballo.', 'You push and hit the knight.', 'e5f6'],
], bad)
S('kn-d6', 1, 'bc5', 'Clásica y {d6}: pierde una pieza', 'Classical and {d6}: loses a piece', 'KN O-O', [
  ['d6', 'Natural, pero su caballo queda clavado.', 'Natural, but the knight is now pinned.', 'd6e5'],
  ['d4', 'Primero el alfil.', 'The bishop first.', 'd4c5'],
  ['Bb6', 'Se aparta.', 'It steps aside.', 'b6d4'],
  ['d5', 'Y ahora, el caballo clavado: cae.', 'And now the pinned knight: it falls.', 'd5c6'],
], bad)
S('kn-d6-exd4', 2, 'bc5', 'Clásica, {d6} y cambia: pierde pieza', 'Classical, {d6} and trades: loses a piece', 'KN O-O d6 d4', [
  ['exd4', 'Cambia antes.', 'They trade first.'],
  ['cxd4', 'Centro doble, y atacas el alfil.', 'A double centre, and you hit the bishop.', 'd4c5'],
  'Bb6',
  ['d5', 'Igual: el caballo no se puede mover.', 'The same: the knight cannot move.', 'd5c6'],
], bad)
S('kn-nxe4', 2, 'bc5', 'Clásica y come {e4}', 'Classical and takes {e4}', 'KN O-O', [
  ['Nxe4', 'Toma el peón.', 'They take the pawn.', 'e4f2'],
  ['Qe2', 'Atacas el caballo; detrás, {e5} y su rey.', 'You hit the knight; behind it are {e5} and the king.', 'e2e4'],
])
S('kn-a6', 2, 'bc5', 'Clásica y {a6}: error', 'Classical and {a6}: a mistake', 'KN O-O', [
  ['a6', 'Te pregunta sin defender {e5}.', 'They ask without defending {e5}.', 'a6b5'],
  ['Bxc6', 'La receta de siempre.', 'The usual recipe.', 'c6b7'],
  'dxc6',
  ['Nxe5', 'Peón. Si come {e4}, tu torre llega a {e1}.', 'A pawn. If they take {e4}, your rook comes to {e1}.', 'e5f7'],
], bad)
S('kd-bb6', 1, 'bc5', 'Clásica: {d6} enseguida: error', 'Classical: {d6} at once: a mistake', 'K', [
  ['d6', 'Defiende {e5} y clava su caballo.', 'They defend {e5} and pin their own knight.', 'd6e5'],
  ['d4', 'Atacas el alfil.', 'You hit the bishop.', 'd4c5'],
  ['Bb6', 'Se aparta.', 'It steps aside.', 'b6d4'],
  ['d5', 'El caballo está clavado: lo ganas.', 'The knight is pinned: you win it.', 'd5c6'],
], bad)
S('kd-check', 2, 'bc5', 'Clásica: {d6}, cambia y jaque', 'Classical: {d6}, trades and checks', 'KD', [
  ['exd4', 'Cambia.', 'They trade.'],
  ['cxd4', 'Centro doble, y atacas el alfil.', 'A double centre, and you hit the bishop.', 'd4c5'],
  ['Bb4+', 'Se salva con jaque.', 'It escapes with check.', 'b4e1'],
  ['Kf1', '¡El rey se aparta! Ahora amenazas {d5} y {Qa4}.', 'The king steps aside! Now you threaten {d5} and {Qa4}.', 'd1a4'],
])
S('kd-exd4-bb6', 2, 'bc5', 'Clásica: {d6}, cambia y {Bb6}', 'Classical: {d6}, trades and {Bb6}', 'KD exd4 cxd4', [
  ['Bb6', 'Se aparta.', 'It steps aside.', 'b6d4'],
  ['d5', 'Cae el caballo clavado.', 'The pinned knight falls.', 'd5c6'],
], bad)
S('k-a6', 1, 'bc5', 'Clásica y {a6} enseguida', 'Classical and {a6} at once', 'K', [
  ['a6', 'Te pregunta y olvida {e5}.', 'They ask and forget {e5}.', 'a6b5'],
  ['Bxc6', 'Fuera el defensor.', 'Remove the defender.', 'c6b7'],
  'dxc6',
  ['Nxe5', 'Peón: con {c3}, no hay {Qd4}.', 'A pawn: with {c3} in, there is no {Qd4}.', 'e5f7'],
])
S('k-nge7', 2, 'bc5', 'Clásica y {Nge7}', 'Classical and {Nge7}', 'K', [
  ['Nge7', 'Apoya el caballo de {c6}.', 'It supports the {c6} knight.', 'e7c6'],
  ['d4', 'Al centro, atacando el alfil.', 'Into the centre, hitting the bishop.', 'd4c5'],
  ['exd4', 'Cambia.', 'They trade.'],
  ['cxd4', 'Centro doble.', 'A double centre.', 'd4c5'],
  ['Bb4+', 'Jaque.', 'Check.', 'b4e1'],
  ['Bd2', 'Tapas ofreciendo alfiles.', 'You block and offer bishops.', 'd2b4'],
])
S('ke-bb6', 3, 'bc5', 'Clásica, {Nge7} y {Bb6}: error', 'Classical, {Nge7} and {Bb6}: a mistake', 'KE', [
  ['Bb6', 'Se aparta.', 'It steps aside.', 'b6d4'],
  ['d5', 'Echas al caballo y sigues ganando sitio.', 'You kick the knight and gain more space.', 'd5c6'],
], bad)
S('k-qf6', 3, 'bc5', 'Clásica y {Qf6}', 'Classical and {Qf6}', 'K', [
  ['Qf6', 'Mira a {f2}.', 'It eyes {f2}.'],
  ['d4', 'Tapas y atacas a la vez.', 'You block and attack at once.', 'd4c5'],
])
S('k-bb6', 3, 'bc5', 'Clásica y {Bb6}', 'Classical and {Bb6}', 'K', [
  ['Bb6', 'Se va antes de que lo eches.', 'It leaves before you kick it.', 'b6f2'],
  ['d4', 'Tomas el centro igual.', 'You take the centre anyway.', 'd4e5'],
])
S('k-h6', 3, 'bc5', 'Clásica y {h6}: error', 'Classical and {h6}: a mistake', 'K', [
  ['h6', 'Pierde un turno.', 'They lose a move.', 'h6g5'],
  ['d4', 'Lo aprovechas.', 'You use it.', 'd4c5'],
], bad)

// ── 3…Cge7 ──
S('g-a6', 2, 'otras', 'El otro caballo: {Nge7}', 'The other knight: {Nge7}', 'P', [
  ['Nge7', 'Defiende el caballo, pero encierra su alfil.', 'It defends the knight but shuts in the bishop.', 'e7c6'],
  ['c3', 'Tienes tiempo para preparar {d4}.', 'You have time to prepare {d4}.', 'c3d4'],
  ['a6', 'Te pregunta.', 'They ask the question.', 'a6b5'],
  ['Ba4', 'Te quedas.', 'You stay.', 'a4c6'],
  ['b5', 'Echa al alfil.', 'They kick the bishop.', 'b5a4'],
  ['Bb3', 'A mirar a {f7}.', 'Now it eyes {f7}.', 'b3f7'],
  ['Ng6', 'Libera su alfil.', 'They free the bishop.', 'g6e5'],
  ['d4', 'El centro es tuyo.', 'The centre is yours.', 'd4e5'],
])
S('g-a6-d6', 3, 'otras', '{Nge7}, {a6} y {d6}', '{Nge7}, {a6} and {d6}', 'G a6 Ba4', [
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['d4', 'Como estaba previsto.', 'As planned.', 'd4e5'],
])
S('g-d6', 1, 'otras', '{Nge7} y {d6}', '{Nge7} and {d6}', 'G', [
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['d4', 'Al centro.', 'Into the centre.', 'd4e5'],
  ['Bd7', 'Desarrolla.', 'They develop.', 'd7c6'],
  ['O-O', 'Enrocas con más espacio.', 'You castle with more space.'],
])
S('g-ng6', 1, 'otras', '{Nge7} y {Ng6}', '{Nge7} and {Ng6}', 'G', [
  ['Ng6', 'Defiende {e5} y libera su alfil.', 'It defends {e5} and frees the bishop.', 'g6e5'],
  ['d4', 'Tomas el centro.', 'You take the centre.', 'd4e5'],
])
S('g-h6', 3, 'otras', '{Nge7} y {h6}', '{Nge7} and {h6}', 'G', [
  ['h6', 'Lento.', 'Slow.', 'h6g5'],
  ['d4', 'Adelante.', 'Forward.', 'd4e5'],
])
S('g-g6', 3, 'otras', '{Nge7} y {g6}', '{Nge7} and {g6}', 'G', [
  ['g6', 'Quiere poner el alfil en {g7}.', 'They want the bishop on {g7}.', 'f8g7'],
  ['d4', 'Abres antes de que llegue.', 'You open up before it gets there.', 'd4e5'],
])
S('g-f5', 3, 'otras', '{Nge7} y {f5}', '{Nge7} and {f5}', 'G', [
  ['f5', 'Ataca {e4}.', 'They hit {e4}.', 'f5e4'],
  ['d3', 'Lo defiendes: su rey ha quedado abierto.', 'You defend it: their king is now exposed.', 'd3e4'],
])

// ── 3…Cd4 ──
S('h-c6-nf6', 1, 'otras', 'La Bird: {Nd4}', 'The Bird: {Nd4}', 'P', [
  ['Nd4', 'La Bird: ofrece caballos.', 'The Bird: they offer a knight trade.', 'd4b5'],
  ['Nxd4', 'Cambias.', 'You trade.'],
  ['exd4', 'Su peón se aleja del centro.', 'Their pawn leaves the centre.'],
  ['O-O', 'Enrocas.', 'You castle.'],
  ['c6', 'Echa a tu alfil.', 'They kick your bishop.', 'c6b5'],
  ['Bc4', 'Ahora mira a {f7}.', 'Now it eyes {f7}.', 'c4f7'],
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Re1', 'Lo defiendes, con la torre frente a su rey.', 'You defend it, with the rook facing their king.', 'e1e4'],
])
S('hc-d5', 3, 'otras', 'La Bird: {c6} y {d5}', 'The Bird: {c6} and {d5}', 'HC', [
  ['d5', 'Ataca tu alfil.', 'They hit your bishop.', 'd5c4'],
  ['exd5', 'Tomas y abres la columna e hacia su rey.', 'You take and open the e-file towards the king.', 'd5c6'],
])
S('hc-bc5', 1, 'otras', 'La Bird: {c6} y {Bc5}: pierde un peón', 'The Bird: {c6} and {Bc5}: loses a pawn', 'HC', [
  ['Bc5', 'El alfil está suelto en {c5}.', 'The bishop is loose on {c5}.'],
  ['Bxf7+', '¡Entregas el alfil!', 'You give the bishop!', 'f7e8'],
  'Kxf7',
  ['Qh5+', 'Jaque, y atacas también {c5}.', 'Check, and you hit {c5} too.', 'h5c5'],
  ['g6', 'Tapa.', 'They block.', 'g6h5'],
  ['Qxc5', 'Recuperas la pieza. Peón de más y su rey al aire.', 'You win the piece back. A pawn up, with their king exposed.', 'c5d4'],
], bad)
S('h-bc5', 1, 'otras', 'La Bird: {Bc5}', 'The Bird: {Bc5}', 'H', [
  ['Bc5', 'Defiende {d4}.', 'It defends {d4}.', 'c5d4'],
  ['Bc4', 'Amenazas {Bxf7+} y luego {Qh5+}, que come en {c5}.', 'You threaten {Bxf7+} and then {Qh5+}, winning {c5}.', 'c4f7'],
])
S('h-a6', 3, 'otras', 'La Bird: {a6}', 'The Bird: {a6}', 'H', [
  ['a6', 'Te pregunta.', 'They ask the question.', 'a6b5'],
  ['Ba4', 'Te quedas en la diagonal.', 'You stay on the diagonal.', 'a4d7'],
])
S('h-qg5', 2, 'otras', 'La Bird: {Qg5}: error', 'The Bird: {Qg5}: a mistake', 'H', [
  ['Qg5', 'Ataca tu alfil y {g2}.', 'They hit your bishop and {g2}.', 'g5b5'],
  ['Bc4', 'Lo salvas mirando a {f7}. {d3} atacará su dama.', 'It is safe and eyes {f7}. {d3} will hit the queen.', 'c4f7'],
], bad)
S('h-nf6', 2, 'otras', 'La Bird: {Nf6}', 'The Bird: {Nf6}', 'H', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['e5', 'Lo echas.', 'You kick it.', 'e5f6'],
])

// ── Jugadas raras ──
S('q-bc5', 2, 'otras', 'La dama pronto: {Qf6}', 'An early queen: {Qf6}', 'P', [
  ['Qf6', 'Defiende {e5} con la dama.', 'The queen defends {e5}.', 'f6e5'],
  ['Nc3', 'Preparas {Nd5} contra la dama.', 'You prepare {Nd5} against the queen.', 'c3d5'],
  ['Bc5', 'Mira a {f2}.', 'It eyes {f2}.', 'c5f2'],
  ['Nd5', 'Atacas la dama y {c7}.', 'You hit the queen and {c7}.', 'd5f6'],
  ['Qd8', 'A casa: ha perdido dos turnos.', 'Back home: two moves lost.', 'd8c7'],
  ['c3', 'Y ahora, {d4}.', 'And now, {d4}.', 'c3d4'],
])
S('q-a6', 3, 'otras', '{Qf6} y {a6}', '{Qf6} and {a6}', 'Q', [
  ['a6', 'Te pregunta.', 'They ask the question.', 'a6b5'],
  ['Nd5', 'Primero la dama.', 'The queen first.', 'd5f6'],
  ['Qd8', 'Defiende {c7}.', 'It defends {c7}.', 'd8c7'],
  ['Ba4', 'Y ahora, tu alfil.', 'And now, your bishop.', 'a4c6'],
])
S('q-a6-qd6', 3, 'otras', '{Qf6}, {a6} y {Qd6}', '{Qf6}, {a6} and {Qd6}', 'Q a6 Nd5', [
  ['Qd6', 'Tapa a su peón d.', 'It blocks their d-pawn.', 'd6c7'],
  ['Bc4', 'El alfil se va apoyando {d5}.', 'The bishop leaves and supports {d5}.', 'c4d5'],
])
S('q-nge7', 2, 'otras', '{Qf6} y {Nge7}', '{Qf6} and {Nge7}', 'Q', [
  ['Nge7', 'Vigila {d5}.', 'It watches {d5}.', 'e7d5'],
  ['O-O', 'Enrocas. Él está atascado.', 'You castle. They are cramped.'],
])
S('q-nd4', 3, 'otras', '{Qf6} y {Nd4}', '{Qf6} and {Nd4}', 'Q', [
  ['Nd4', 'Ofrece cambiar.', 'They offer a trade.', 'd4b5'],
  ['Nxd4', 'Cambias.', 'You trade.'],
  'exd4',
  ['Nd5', 'Saltas atacando la dama y {c7}.', 'You jump in and hit the queen and {c7}.', 'd5f6'],
])
S('q-d6', 3, 'otras', '{Qf6} y {d6}: error', '{Qf6} and {d6}: a mistake', 'Q', [
  ['d6', 'Clava su propio caballo.', 'They pin their own knight.', 'd6e5'],
  ['d4', 'Abres el centro: {d5} y {Bg5} vienen con ataque.', 'You open the centre: {d5} and {Bg5} both come with a threat.', 'c1g5'],
], bad)
S('q-bb4', 2, 'otras', '{Qf6} y {Bb4}: pierde el alfil', '{Qf6} and {Bb4}: loses the bishop', 'Q', [
  ['Bb4', 'Ataca tu caballo.', 'They hit your knight.', 'b4c3'],
  ['Nd5', '¡Doble! Dama y alfil a la vez.', 'A fork! Queen and bishop at once.', 'd5b4'],
], bad)
S('r-bd6', 2, 'otras', 'Defiende con {Bd6}', 'Defends with {Bd6}', 'P', [
  ['Bd6', 'Tapa a su peón d y a su otro alfil.', 'It blocks the d-pawn and the other bishop.', 'd6e5'],
  ['O-O', 'Enrocas.', 'You castle.'],
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['d4', 'Abres el centro: él está atascado.', 'You open the centre: they are cramped.', 'd4e5'],
])
S('r-bd6-a6', 3, 'otras', '{Bd6} y {a6}', '{Bd6} and {a6}', 'P Bd6 O-O', [
  ['a6', 'Te pregunta.', 'They ask the question.', 'a6b5'],
  ['Ba4', 'Te quedas.', 'You stay.', 'a4c6'],
])
S('r-bd6-nge7', 3, 'otras', '{Bd6} y {Nge7}', '{Bd6} and {Nge7}', 'P Bd6 O-O', [
  ['Nge7', 'Desarrolla como puede.', 'They develop as best they can.', 'e7c6'],
  ['d4', 'Tomas el centro.', 'You take the centre.', 'd4e5'],
])
S('r-f6', 1, 'otras', 'Defiende con {f6}: error', 'Defends with {f6}: a mistake', 'P', [
  ['f6', 'Debilita a su rey y le quita la casilla al caballo.', 'It weakens the king and takes a square from the knight.', 'f6e5'],
  ['d4', 'Abres el centro.', 'You open the centre.', 'd4e5'],
  ['exd4', 'Cambia.', 'They trade.'],
  ['Nxd4', 'Retomas.', 'You take back.', 'd4c6'],
  'Nxd4',
  ['Qxd4', 'Dama fuerte en el centro. No podrá enrocar pronto.', 'A strong central queen. They will not castle soon.', 'd4d5'],
], bad)
S('r-f6-a6', 2, 'otras', '{f6} y {a6}', '{f6} and {a6}', 'P f6 d4', [
  ['a6', 'Te pregunta.', 'They ask the question.', 'a6b5'],
  ['Bc4', 'A la diagonal que {f6} ha abierto.', 'To the diagonal that {f6} opened.', 'c4g8'],
])
S('r-f6-d6', 3, 'otras', '{f6} y {d6}', '{f6} and {d6}', 'P f6 d4', [
  ['d6', 'Se clava el caballo.', 'They pin their own knight.', 'd6e5'],
  ['d5', 'Atacas el caballo clavado.', 'You hit the pinned knight.', 'd5c6'],
])
S('r-f5', 2, 'otras', 'La Schliemann: {f5}', 'The Schliemann: {f5}', 'P', [
  ['f5', 'La Schliemann: ataca {e4} a lo bruto.', 'The Schliemann: a blunt strike at {e4}.', 'f5e4'],
  ['d3', 'Defiendes sin complicarte.', 'You defend and keep it simple.', 'd3e4'],
  ['fxe4', 'Cambia.', 'They trade.'],
  ['dxe4', 'Retomas y abres tu columna d.', 'You take back and open your d-file.'],
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['O-O', 'Enrocas. Su rey está más abierto.', 'You castle. Their king is more exposed.'],
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['Nc3', 'Defiendes {e4} sacando pieza.', 'You defend {e4} and develop.', 'c3e4'],
])
S('r-f5-bc5', 3, 'otras', 'Schliemann con {Bc5}', 'Schliemann with {Bc5}', 'P f5 d3 fxe4 dxe4 Nf6 O-O', [
  ['Bc5', 'Mira a tu rey.', 'It eyes your king.', 'c5f2'],
  ['Nc3', 'Sacas otra pieza y defiendes {e4}.', 'You bring out another piece and defend {e4}.', 'c3e4'],
])
S('r-f5-nf6', 3, 'otras', 'Schliemann con {Nf6}', 'Schliemann with {Nf6}', 'P f5 d3', [
  ['Nf6', 'Más presión sobre {e4}.', 'More pressure on {e4}.', 'f6e4'],
  ['O-O', 'Aguanta. Enrocas.', 'It holds. You castle.'],
])
S('r-f5-d6', 3, 'otras', 'Schliemann con {d6}', 'Schliemann with {d6}', 'P f5 d3', [
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['O-O', 'Enrocas primero.', 'You castle first.'],
])
S('r-h6', 2, 'otras', 'Pierde un turno con {h6}: error', 'Wastes a move with {h6}: a mistake', 'P', [
  ['h6', 'No defiende nada.', 'It defends nothing.', 'h6g5'],
  ['O-O', 'Enrocas. Luego vas a por {e5}.', 'You castle. {e5} is the next target.'],
  ['a6', 'Te pregunta.', 'They ask the question.', 'a6b5'],
  ['Bxc6', 'Quitas al defensor.', 'You remove the defender.', 'c6b7'],
  'dxc6',
  ['Nxe5', 'Peón. Si come {e4}, {Re1} gana la dama.', 'A pawn. If the queen takes {e4}, {Re1} wins it.', 'e5f7'],
], bad)
S('r-h6-nf6', 3, 'otras', '{h6} y {Nf6}', '{h6} and {Nf6}', 'P h6 O-O', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['d4', 'Vas más rápido: abres el centro.', 'You are faster: open the centre.', 'd4e5'],
])
S('r-h6-d6', 3, 'otras', '{h6} y {d6}', '{h6} and {d6}', 'P h6 O-O', [
  ['d6', 'Se clava el caballo.', 'They pin their own knight.', 'd6e5'],
  ['d4', 'Abres mientras está clavado.', 'You open up while it is pinned.', 'd4e5'],
])
S('r-g6', 3, 'otras', 'El alfil a {g7}: {g6}', 'The bishop to {g7}: {g6}', 'P', [
  ['g6', 'Prepara {Bg7}.', 'They prepare {Bg7}.', 'f8g7'],
  ['c3', 'Preparas {d4}.', 'You prepare {d4}.', 'c3d4'],
  ['a6', 'Te pregunta.', 'They ask the question.', 'a6b5'],
  ['Ba4', 'Te quedas.', 'You stay.', 'a4c6'],
  ['d6', 'Defiende {e5}.', 'They defend {e5}.', 'd6e5'],
  ['d4', 'Centro.', 'The centre.', 'd4e5'],
  ['Bd7', 'Quita la clavada.', 'They end the pin.', 'd7c6'],
  ['O-O', 'Enrocas antes de abrir el juego.', 'You castle before opening the game.'],
  'Bg7',
  ['dxe5', 'Abres: tus piezas salen antes.', 'You open up: your pieces come out faster.', 'e5d6'],
])
S('r-d5', 2, 'otras', 'Golpea con {d5}: error', 'Strikes with {d5}: a mistake', 'P', [
  ['d5', 'Abre el centro antes de tiempo.', 'They open the centre too soon.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.', 'd5c6'],
  'Qxd5',
  ['Nc3', 'Sacas pieza atacando la dama.', 'You develop and hit the queen.', 'c3d5'],
], bad)
S('r-qe7', 3, 'otras', 'Defiende con {Qe7}: error', 'Defends with {Qe7}: a mistake', 'P', [
  ['Qe7', 'Encierra a su propio alfil.', 'It shuts in their own bishop.', 'e7e5'],
  ['O-O', 'Enrocas. {c3} y {d4} vienen ya.', 'You castle. {c3} and {d4} come next.'],
], bad)
S('r-bb4', 3, 'otras', 'El alfil a {b4}', 'The bishop to {b4}', 'P', [
  ['Bb4', 'No ataca nada.', 'It attacks nothing.', 'b4d2'],
  ['c3', 'Lo echas preparando {d4}.', 'You kick it and prepare {d4}.', 'c3b4'],
])
withoutNc6(api, 'antes')
againstStafford(api, 'antes')

// ── Planes ──
P('viaje', 1, 'El viaje del caballo', 'The knight’s trip', 'C h6 d4', [
  ['Nbd2', 'Sale por detrás.', 'It leaves by the back door.'],
  ['Nf1', 'Pasa junto a la torre.', 'It passes next to the rook.'],
  ['Ng3', 'Llega cerca de su rey.', 'It gets close to the king.'],
  ['Nf5', 'La casilla soñada.', 'The dream square.'],
], 'Con el centro cerrado o firme, tienes tiempo para este paseo.', 'When the centre is closed or solid, you have time for this walk.')
P('d3-plan', 1, 'Contra la Berlinesa: sin prisa', 'Against the Berlin: no hurry', 'NB O-O O-O d6 h3 a6 Ba4 Ba7 Re1', [
  ['Nbd2', 'Empieza el viaje.', 'The trip begins.'],
  ['Nf1', 'Segunda parada.', 'Second stop.'],
  ['Ng3', 'Apoya {e4} y mira a {f5}.', 'It supports {e4} and eyes {f5}.'],
  ['d4', 'Ahora sí, el centro.', 'Now, the centre.'],
], 'Primero coloca las piezas; {d4} llega cuando todo está listo.', 'Place your pieces first; {d4} comes once everything is ready.')
P('d6-plan', 1, 'Contra {d6}: usa tu espacio', 'Against {d6}: use your space', 'DX Bd7 Nc3 Nf6 O-O Be7 Re1', [
  ['Bf1', 'Guardas el alfil: con más sitio, no cambies piezas.', 'You keep the bishop: with more room, avoid trades.'],
  ['h3', 'Le quitas {g4}.', 'You take {g4} away.'],
  ['Bf4', 'El otro alfil, activo.', 'The other bishop, active.'],
  ['Qd2', 'Unes tus torres.', 'You connect your rooks.'],
], 'Él está apretado. No le ayudes cambiando piezas.', 'They are cramped. Do not help them by trading pieces.')
P('peon', 1, 'Has ganado {e5}: guarda la ventaja', 'You have won {e5}: keep the edge', 'E O-O Bxc6 dxc6 Nxe5 Qd4 Nf3', [
  ['d3', 'Aseguras {e4}.', 'You secure {e4}.'],
  ['h3', 'Nada de clavadas.', 'No pins.'],
  ['Nc3', 'Sacas el caballo.', 'You bring out the knight.'],
  ['Be3', 'Y el alfil.', 'And the bishop.'],
], 'Con un peón de más, cambia piezas: el final es tuyo.', 'With an extra pawn, trade pieces: the endgame favours you.')

// ── Lo que no debes hacer ──
V('olvida-alfil', 1, 'Olvidar el alfil atacado', 'Forgetting the attacked bishop', 'A b5', 'O-O', 'bxa4', 'El peón ataca tu alfil y lo pierdes.', 'The pawn is hitting your bishop, and you lose it.', 'Bb3', 'Primero el alfil. Enrocarás después.', 'The bishop first. Castle later.')
V('nd4-nxe5', 1, 'Comer {e5} contra {Nd4}', 'Taking {e5} against {Nd4}', 'P Nd4', 'Nxe5', 'Nxb5', 'Su caballo se lleva tu alfil.', 'The knight takes your bishop.', 'Nxd4', 'Cambia el caballo que ataca tu alfil.', 'Trade the knight that hits your bishop.')
V('centro-caballo', 2, 'Retomar en {d4} con el caballo', 'Taking back on {d4} with the knight', 'KO exd4', 'Nxd4', 'Nxe4', 'Pierdes {e4} y tu centro.', 'You lose {e4} and your centre.', 'cxd4', 'Con el peón: atacas el alfil y mandas en el centro.', 'With the pawn: you hit the bishop and rule the centre.')
V('marshall-h3', 3, 'Parar el mate con {h3}', 'Stopping mate with {h3}', 'MM c6 d4 Bd6 Re1 Qh4', 'h3', 'Bxh3', 'Se come {h3}: si retomas, la dama entra.', 'They take on {h3}: if you take back, the queen comes in.', 'g3', 'Atacas la dama y tapas {h2}.', 'You hit the queen and block the way to {h2}.')

// ── Partidas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('hHn19S4m', source('hHn19S4m'),
  'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Bb7 d4 Re8 Nbd2 Bf8 a4 h6 Bc2 exd4 cxd4 Nb4 Bb1 bxa4 Rxa4 a5 Ra3 Ra6 Nh2 g6 f3 Qd7 Nc4 Qb5 Rc3 Bc8 Be3 Kh7 Qc1 c6 Ng4 Ng8 Bxh6 Bxh6 Nxh6 Nxh6 Nxd6 Qb6 Nxe8 Qxd4+ Kh1 Qd8 Rd1 Qxe8 Qg5 Ra7 Rd8 Qe6 f4 Ba6 f5 Qe7 Qd2 Qe5 Qf2 Qe7 Qd4 Ng8 e5 Nd5 fxg6+ fxg6 Rxc6 Qxd8 Qxa7+ Nde7 Rxa6 Qd1+ Qg1 Qd2 Qf1',
  'Garry Kasparov', 'Anatoly Karpov', ['Lyon', 'Lyon'], 1990, '1-0', ['Mundial, partida 20. La Española cerrada de la guía, y todas las piezas blancas acaban junto al rey.', 'World Championship, game 20. The guide’s closed Ruy Lopez, with every white piece ending up near the king.'], [
    [17, 'La posición de la guía: listo para {d4}.', 'The guide’s position: ready for {d4}.', 'd2d4'],
    [28, 'El caballo ataca tu alfil. ¿Dónde lo guardas?', 'The knight hits your bishop. Where do you keep it?', { ask: true }],
    [29, 'En {b1}: detrás de {e4}, esperando.', 'On {b1}: behind {e4}, waiting.'],
    [33, 'La torre mira la tercera fila para pasar al ataque.', 'The rook uses the third rank to join the attack.', 'a3e3'],
    [48, 'Defiende {h6} con el caballo y es un error. ¿Cómo sigues?', 'The knight defends {h6}, and it is a mistake. How do you go on?', trap],
    [49, 'Se cambia todo en {h6}: así nadie defiende {d6}.', 'Everything is traded on {h6}, so nobody defends {d6}.', 'c4d6'],
    [53, 'Dama y torre atacadas a la vez.', 'Queen and rook are hit at once.', 'd6e8'],
    [63, 'La torre entra atacando la dama.', 'The rook invades and hits the queen.', 'd8e8'],
    [72, 'La dama vuelve y es un error. ¿Qué amenaza creas?', 'The queen goes back, and it is a mistake. What threat do you make?', trap],
    [73, 'Mate en {h8}.', 'Mate on {h8}.', 'd4h8'],
    [77, 'Los peones abren al rey.', 'The pawns open up the king.', 'g6h7'],
    [87, 'Rey a salvo, y la dama mira a {f7}. Las negras se rinden.', 'The king is safe, and the queen eyes {f7}. Black resigns.', 'f1f7'],
  ])
J('PevjXJ52', source('PevjXJ52'),
  'e4 e5 Nf3 Nc6 Bb5 d6 d4 exd4 Nxd4 Bd7 Nc3 Nxd4 Bxd7+ Qxd7 Qxd4 Ne7 O-O Nc6 Qe3 g6 Nd5 Bg7 Qb3 O-O-O Bg5 Rdf8 Rad1 f5 exf5 Rxf5 Be3 Re8 c4 Re4 Qd3 Rg4 f4 Rf8 Rfe1 Qf5 Qd2 Rh4 b4',
  'Alexei Shirov', 'Sarunas Sulskis', ['Tallin', 'Tallinn'], 2004, '1-0', ['Contra {d6}, con las jugadas de la guía. Shirov gana en 22 jugadas con un caballo en {d5}.', 'Against {d6}, with the guide’s moves. Shirov wins in 22 moves with a knight on {d5}.'], [
    [15, 'La posición de la guía: dama en el centro.', 'The guide’s position: queen in the centre.', 'd4g7'],
    [21, 'El caballo, a su mejor casilla.', 'The knight takes its best square.', 'd5c7'],
    [25, 'Ataca la torre y gana un turno.', 'It hits the rook and gains a move.', 'g5d8'],
    [35, 'La dama ataca la torre, que se queda sin sitios.', 'The queen hits the rook, which is running out of squares.', 'd3e4'],
    [37, 'Le quita {g5}: ya casi no puede volver.', 'It takes {g5} away: there is hardly a way back.', 'f4g5'],
    [43, 'Viene {b5}: si el caballo de {c6} se va, {Ne7+} gana la dama. Las negras se rinden.', '{b5} is coming: if the {c6} knight leaves, {Ne7+} wins the queen. Black resigns.', 'b4b5'],
  ])
J('WUtVvRWE', source('WUtVvRWE'),
  'e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O d6 h3 a6 Bxc6 bxc6 Re1 Re8 Nbd2 d5 exd5 Qxd5 Nb3 Bf8 c4 Qd6 Be3 Nd7 d4 e4 Nfd2 a5 a4 f5 c5 Qg6 Nc4 Nf6 Bf4 Nd5 Qd2 Be6 Nbxa5 Reb8 Ne5 Qf6 Bh2 Rxa5 Qxa5 Rxb2 Rab1 Ra2 Qa6 e3 fxe3 Qg5 Re2 Nxe3 Nf3 Qg6 Rxa2 Bxa2 Rb2 Bc4 Qa5 Bd5 Qe1 f4 Bxf4 Nc2 Qf2 Bxf3 Rxc2',
  'Magnus Carlsen', 'Alexander Grischuk', ['Londres', 'London'], 2013, '1-0', ['Torneo de Candidatos. Contra la Berlinesa, {d3} y mucha paciencia.', 'Candidates Tournament. Against the Berlin, {d3} and plenty of patience.'], [
    [13, 'La posición de la guía, con {h3}.', 'The guide’s position, with {h3}.', 'h3g4'],
    [15, 'Aquí la guía guarda el alfil en {a4}. Carlsen prefiere cambiar.', 'Here the guide keeps the bishop on {a4}. Carlsen prefers to trade.'],
    [36, 'La dama va a {g6} y es un error: {a5} se queda débil. ¿Cómo lo atacas?', 'The queen goes to {g6}, and it is a mistake: {a5} is weak. How do you attack it?', trap],
    [37, 'Dos caballos contra {a5}.', 'Two knights against {a5}.', 'c4a5'],
    [44, 'La torre se va y es un error. ¿Dónde salta tu caballo?', 'The rook moves away, and it is a mistake. Where does your knight jump?', trap],
    [45, 'Ataca la dama y {c6}.', 'It hits the queen and {c6}.', 'e5g6'],
    [56, 'La dama amenaza mate en {g2}. ¿Cómo lo paras atacando?', 'The queen threatens mate on {g2}. How do you stop it and attack?', { ask: true }],
    [57, 'Defiende {g2} y ataca la torre.', 'It defends {g2} and hits the rook.', 'e2a2'],
    [68, 'Avanza el peón y es un error. ¿Qué haces?', 'The pawn advances, and it is a mistake. What do you do?', trap],
    [69, 'Lo toma, y ataca el caballo.', 'It takes, and hits the knight.', 'f4e3'],
    [73, 'Si la dama toma la torre, la tuya retoma. Las negras se rinden.', 'If the queen takes the rook, yours takes back. Black resigns.', 'f2c2'],
  ])

save(
  {
    id: 'espanola', eco: 'C60', color: 'white', start: 'P', reachFrom: 1, name: ['Española', 'Ruy Lopez'],
    lead: ['Aprietas al caballo que defiende {e5}. Luego {c3} y {d4}: el centro para ti.', 'You press the knight that defends {e5}. Then {c3} and {d4}: the centre is yours.'],
    honest: ['Es la que más se juega entre maestros: buen centro y muchos planes. A cambio, tarda en dar fruto, y él tiene muchas respuestas.', 'It is a favourite among masters: a good centre and many plans. In return, it takes time to pay off, and they have many replies.'],
  },
  [['d6', 'Defiende con {d6}', 'Defends with {d6}'], ['nf6', 'La Berlinesa: {Nf6}', 'The Berlin: {Nf6}'], ['bc5', 'El alfil a {c5}', 'The bishop to {c5}'], ['cerrada', 'La cerrada: {a6}, {Nf6} y {Be7}', 'The closed one: {a6}, {Nf6} and {Be7}'], ['a6', 'Otras con {a6}', 'Others with {a6}'], ['abierta', 'La Abierta: come {e4}', 'The Open Spanish: takes {e4}'], ['marshall', 'El ataque Marshall', 'The Marshall Attack'], ['otras', 'Otras jugadas', 'Other moves'], ['antes', 'No juega {Nc6}', 'Does not play {Nc6}']],
)
