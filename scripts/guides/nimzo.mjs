// Nimzoindia (1.d4 Cf6 2.c4 e6 3.Cc3 Ab4), con negras. node scripts/guides/nimzo.mjs
import { maker } from './maker.mjs'
import { GROUPS, notC4, thirdMoves } from './sin-c4-e6.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['TM', 'T O-O Nc6'],
  ['T', 'R Bd3 d5 Nf3 c5'],
  ['R', 'N e3 O-O'],
  ['H', 'G Bh4 c5'],
  ['G', 'N Bg5 h6'],
  ['C', 'N Nf3 c5'],
  ['B', 'N Bd2 O-O'],
  ['U', 'N Qc2 O-O'],
  ['A', 'N a3 Bxc3+ bxc3 c5'],
  ['V', 'N Qb3 c5'],
  ['N', 'E Nc3 Bb4'],
  ['O', 'E Nf3 Bb4+'],
  ['E', 'D c4 e6'],
  ['D', 'd4 Nf6'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── 4.e3 ──
S('principal', 1, 'e3', 'La Nimzoindia, de principio a fin', 'The Nimzo-Indian, from start to finish', '', [
  ['d4', 'Ocupa el centro.', 'They take the centre.'],
  ['Nf6', 'Frenas {e4} con una pieza, no con un peón.', 'You hold back {e4} with a piece, not a pawn.', 'f6e4'],
  ['c4', 'Gana espacio.', 'They gain space.', 'c4d5'],
  ['e6', 'Abres paso al alfil: ya mira a {b4}.', 'You open the way for the bishop: it already eyes {b4}.', 'f8b4'],
  ['Nc3', 'Ahora sí amenaza {e4}.', 'Now {e4} is a real threat.', 'c3e4'],
  ['Bb4', 'La Nimzoindia: clavas al caballo que apoya {e4}.', 'The Nimzo-Indian: you pin the knight that supports {e4}.', 'b4c3'],
  ['e3', 'Tranquilo: primero saca sus piezas.', 'Quiet: they develop first.', 'f1d3'],
  ['O-O', 'Rey a salvo. El centro lo decides después.', 'King safe. You choose your centre later.'],
  ['Bd3', 'Mira a {h7}.', 'It eyes {h7}.', 'd3h7'],
  ['d5', 'Tu primer golpe en el centro.', 'Your first strike in the centre.', 'd5c4'],
  ['Nf3', 'Prepara el enroque.', 'They get ready to castle.', 'f3e5'],
  ['c5', 'El segundo: atacas {d4} por el otro lado.', 'The second: you hit {d4} from the other side.', 'c5d4'],
  ['O-O', 'Enroca.', 'They castle.'],
  ['Nc6', 'Otro atacante de {d4}.', 'One more attacker of {d4}.', 'c6d4'],
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3', 'Lo cambias: le dejas dos peones en la columna c.', 'You trade it: they are left with two pawns on the c-file.'],
  'bxc3',
  ['dxc4', 'Ahora tomas: su alfil gasta otro turno.', 'Now you take: their bishop spends another move.'],
  'Bxc4',
  ['Qc7', 'Preparas {e5}, con tu alfil de {c8} detrás.', 'You prepare {e5}, with your {c8} bishop waiting.', 'e6e5'],
  ['Bd3', 'Vuelve, apuntando a {h7}.', 'It goes back, aiming at {h7}.', 'd3h7'],
  ['e5', 'Tu gran golpe: abres paso al alfil de {c8} y atacas {d4}.', 'Your big strike: you free the {c8} bishop and hit {d4}.', 'e5d4'],
], { also: { 'N e3': ['c5', 'b6', 'd5'] } })
S('tm-qe2', 3, 'e3', 'La principal con la dama en {e2}', 'The main line with the queen on {e2}', 'TM a3 Bxc3 bxc3 dxc4 Bxc4 Qc7', [
  ['Qe2', 'La dama apoya {e4}.', 'The queen supports {e4}.', 'e3e4'],
  ['e5', 'El mismo golpe.', 'The same strike.', 'e5d4'],
])
S('tm-bb2', 3, 'e3', 'La principal con el alfil en {b2}', 'The main line with the bishop on {b2}', 'TM a3 Bxc3 bxc3 dxc4 Bxc4 Qc7', [
  ['Bb2', 'Defiende {c3}, pero ese alfil queda tapado por su propio peón.', 'It defends {c3}, but their own pawn blocks that bishop.', 'b2c3'],
  ['e5', 'Avanzas igual.', 'You push anyway.', 'e5d4'],
])
S('tm-cxd5', 2, 'e3', 'La principal y cambia en {d5}', 'The main line with a trade on {d5}', 'TM', [
  ['cxd5', 'Aclara el centro.', 'They clear up the centre.'],
  ['exd5', 'Retomas con el peón y liberas tu alfil de {c8}.', 'You take back with the pawn and free your {c8} bishop.', 'c8g4'],
])
S('tm-dxc5', 2, 'e3', 'La principal y toma en {c5}', 'The main line, taking on {c5}', 'TM', [
  ['dxc5', 'Suelta el centro.', 'They let go of the centre.', 'c5b6'],
  ['Bxc5', 'Tu alfil retoma y ya no molesta nadie en {b4}.', 'Your bishop takes back and is no longer a target on {b4}.', 'c5e3'],
])
S('tm-bd2', 3, 'e3', 'La principal con {Bd2}', 'The main line with {Bd2}', 'TM', [
  ['Bd2', 'Evita los peones doblados.', 'They avoid doubled pawns.', 'd2c3'],
  ['cxd4', 'Cambias antes de que coloque sus torres.', 'You trade before their rooks get ready.'],
])
S('t-dxc5', 2, 'e3', '{e3}, {Bd3} y toma en {c5}', '{e3}, {Bd3} and takes on {c5}', 'T', [
  ['dxc5', 'Cambia sin enrocar.', 'They trade before castling.', 'c5b6'],
  ['Bxc5', 'Retomas. El juego es igualado.', 'You take back. The game is even.', 'c5e3'],
])
S('t-cxd5', 2, 'e3', '{e3}, {Bd3}, {Nf3} y cambia en {d5}', '{e3}, {Bd3}, {Nf3} and trades on {d5}', 'T', [
  ['cxd5', 'Cambia peones.', 'They trade pawns.'],
  ['exd5', 'Tu alfil de {c8} despierta.', 'Your {c8} bishop wakes up.', 'c8g4'],
])
S('t-a3', 2, 'e3', '{e3}, {Bd3} y {a3} antes de enrocar', '{e3}, {Bd3} and {a3} before castling', 'T', [
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3+', 'La respuesta de siempre: peones doblados.', 'The usual answer: doubled pawns.'],
  'bxc3',
  ['Nc6', 'Y sigues atacando {d4}.', 'And you keep hitting {d4}.', 'c6d4'],
])
S('r-bd3-cxd5', 2, 'e3', '{e3}, {Bd3} y cambia pronto en {d5}', '{e3}, {Bd3} and an early trade on {d5}', 'R Bd3 d5', [
  ['cxd5', 'Cambia pronto.', 'They trade early.'],
  ['exd5', 'Con el peón: tu alfil de {c8} queda libre.', 'With the pawn: your {c8} bishop is free.', 'c8g4'],
])
S('r-bd3-nge2', 2, 'e3', '{e3}, {Bd3} y {Ne2}', '{e3}, {Bd3} and {Ne2}', 'R Bd3 d5', [
  ['Ne2', 'Así retomaría en {c3} con el caballo.', 'This way a knight would take back on {c3}.', 'e2c3'],
  ['dxc4', 'Su alfil tiene que mover otra vez.', 'Their bishop has to move again.'],
  'Bxc4',
  ['c5', 'Y golpeas {d4}.', 'And you hit {d4}.', 'c5d4'],
])
S('r-bd3-a3', 2, 'e3', '{e3}, {Bd3} y {a3} enseguida', '{e3}, {Bd3} and {a3} at once', 'R Bd3 d5', [
  ['a3', 'No quiere esperar.', 'They will not wait.', 'a3b4'],
  ['Bxc3+', 'Cambias.', 'You trade.'],
  'bxc3',
  ['dxc4', 'Su alfil gasta otro turno.', 'Their bishop spends another move.'],
  'Bxc4',
  ['c5', 'El plan de siempre contra {d4}.', 'The usual plan against {d4}.', 'c5d4'],
])
S('r-nf3', 1, 'e3', '{e3} y {Nf3} antes que el alfil', '{e3} and {Nf3} before the bishop', 'R', [
  ['Nf3', 'Otro orden.', 'Another order.', 'f3e5'],
  ['d5', 'Tus mismos golpes: primero {d5}.', 'Your same strikes: {d5} first.', 'd5c4'],
  'Bd3',
  ['c5', 'Y después {c5}.', 'And then {c5}.', 'c5d4'],
])
S('r-nf3-be2', 2, 'e3', '{e3}, {Nf3} y {Be2}', '{e3}, {Nf3} and {Be2}', 'R Nf3 d5', [
  ['Be2', 'Más tímido que {Bd3}.', 'More timid than {Bd3}.', 'e2c4'],
  ['c5', 'El segundo golpe.', 'The second strike.', 'c5d4'],
])
S('r-nf3-a3', 2, 'e3', '{e3}, {Nf3} y {a3}', '{e3}, {Nf3} and {a3}', 'R Nf3 d5', [
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3+', 'Cambias y le doblas los peones.', 'You trade and double their pawns.'],
  'bxc3',
  ['c5', 'Golpeas {d4}.', 'You hit {d4}.', 'c5d4'],
])
S('r-nf3-bd2', 2, 'e3', '{e3}, {Nf3} y {Bd2}', '{e3}, {Nf3} and {Bd2}', 'R Nf3 d5', [
  ['Bd2', 'Quita la clavada.', 'They break the pin.', 'd2c3'],
  ['c5', 'Tú sigues con lo tuyo.', 'You carry on with your plan.', 'c5d4'],
])
S('r-a3', 1, 'e3', '{e3} y luego {a3}', '{e3} and then {a3}', 'R', [
  ['a3', 'Te invita a cambiar.', 'They invite you to trade.', 'a3b4'],
  ['Bxc3+', 'Aceptas: los peones doblados serán tu objetivo.', 'You accept: the doubled pawns will be your target.'],
  'bxc3',
  ['c5', 'Fijas el peón de {c4} delante de su compañero.', 'You fix the {c4} pawn in front of its partner.', 'c5d4'],
  'Bd3',
  ['Nc6', 'Luego {b6}, {Ba6} y {Na5}, contra {c4}.', 'Then {b6}, {Ba6} and {Na5}, against {c4}.', 'c6a5'],
])
S('r-bd2', 1, 'e3', '{e3} y luego {Bd2}', '{e3} and then {Bd2}', 'R', [
  ['Bd2', 'Quita la clavada.', 'They break the pin.', 'd2c3'],
  ['d5', 'Tus dos golpes no cambian: {d5}…', 'Your two strikes stay the same: {d5}…', 'd5c4'],
  'Nf3',
  ['c5', '…y {c5}.', '…and {c5}.', 'c5d4'],
])
S('r-nge2', 2, 'e3', '{e3} y {Ne2}', '{e3} and {Ne2}', 'R', [
  ['Ne2', 'Quiere {a3} y retomar con el caballo.', 'They want {a3}, taking back with the knight.', 'e2c3'],
  ['d5', 'Al centro.', 'To the centre.', 'd5c4'],
  'a3',
  ['Be7', 'Aquí no cambies: no le doblarías nada. Su caballo de {e2} tapa al alfil.', 'Do not trade here: nothing gets doubled. The {e2} knight blocks their bishop.'],
])
S('r-qc2', 2, 'e3', '{e3} y {Qc2}', '{e3} and {Qc2}', 'R', [
  ['Qc2', 'La dama vigila {c3} y {e4}.', 'The queen guards {c3} and {e4}.', 'c2e4'],
  ['d5', 'Le quitas {e4}.', 'You take {e4} away.', 'd5e4'],
])

// ── 4.Ag5 ──
S('g-leningrado', 1, 'bg5', 'Te clava él: {Bg5}', 'They pin you: {Bg5}', 'N', [
  ['Bg5', 'De lo que más verás. Clava tu caballo.', 'One of the moves you will see most. They pin your knight.', 'g5f6'],
  ['h6', 'Pregunta al alfil enseguida.', 'Question the bishop at once.', 'h6g5'],
  ['Bh4', 'Mantiene la clavada.', 'They keep the pin.', 'h4f6'],
  ['c5', 'Golpeas {d4}, que ya no tiene cerca al alfil.', 'You hit {d4}, now that the bishop is away.', 'c5d4'],
  ['d5', 'Avanza para no abrir el juego.', 'They push to keep things closed.', 'd5e6'],
  ['d6', 'Sostienes {c5} y preparas {e5}.', 'You support {c5} and prepare {e5}.', 'd6e5'],
  'e3',
  ['Bxc3+', 'Cambias antes de cerrar: con peones doblados, sus alfiles sufren.', 'You trade before closing: with doubled pawns, their bishops suffer.'],
  'bxc3',
  ['e5', 'Todo cerrado, y sin {e4} para él. Tus caballos mandan.', 'All closed, and no {e4} for them. Your knights rule.', 'e5e4'],
])
S('h-e3', 1, 'bg5', '{Bg5}, {Bh4} y {e3}', '{Bg5}, {Bh4} and {e3}', 'H', [
  ['e3', 'Sostiene {d4}.', 'They support {d4}.', 'e3d4'],
  ['cxd4', 'Cambias.', 'You trade.'],
  'exd4',
  ['Qa5', 'Refuerzas la clavada de {c3}, y tu caballo queda libre: ya puede saltar a {e4}.', 'You back up the {c3} pin and free your knight: it can now jump to {e4}.', 'f6e4'],
])
S('h-nf3', 1, 'bg5', '{Bg5}, {Bh4} y {Nf3}', '{Bg5}, {Bh4} and {Nf3}', 'H', [
  ['Nf3', 'Defiende {d4}, pero deja solo al alfil.', 'It defends {d4} but leaves the bishop on its own.', 'f3d4'],
  ['g5', 'Aquí sí: echas al alfil…', 'Here it works: you chase the bishop…', 'g5h4'],
  'Bg3',
  ['Ne4', '…y tu caballo salta sobre {c3}.', '…and your knight jumps in against {c3}.', 'e4c3'],
])
S('h-a3', 2, 'bg5', '{Bg5}, {Bh4} y {a3}: error', '{Bg5}, {Bh4} and {a3}: a mistake', 'H', [
  ['a3', 'Ayuda a doblar sus propios peones.', 'It helps to double their own pawns.', 'a3b4'],
  ['Bxc3+', 'Cambias.', 'You trade.'],
  'bxc3',
  ['Qa5', 'Atacas {c3}, y {Ne4} puede venir después.', 'You hit {c3}, and {Ne4} may come next.', 'a5c3'],
], bad)
S('h-dxc5', 2, 'bg5', '{Bg5}, {Bh4} y toma en {c5}', '{Bg5}, {Bh4} and takes on {c5}', 'H', [
  ['dxc5', 'Un peón que no podrá conservar.', 'A pawn they cannot keep.', 'c5d6'],
  ['Qa5', 'Atacas {c5} y dejas libre tu caballo para {Ne4}.', 'You hit {c5} and free your knight for {Ne4}.', 'a5c5'],
])
S('h-qc2', 3, 'bg5', '{Bg5}, {Bh4} y {Qc2}: error', '{Bg5}, {Bh4} and {Qc2}: a mistake', 'H', [
  ['Qc2', 'Deja {d4} sin su dama.', 'It takes the queen away from {d4}.', 'c2e4'],
  ['cxd4', 'Ganas el peón.', 'You win the pawn.', 'd4c3'],
], bad)
S('h-d5-nf3', 2, 'bg5', '{Bg5}, avanza {d5} y {Nf3}', '{Bg5}, the {d5} push and {Nf3}', 'H d5 d6', [
  ['Nf3', 'Se olvida de {e4}.', 'They forget about {e4}.', 'f3d2'],
  ['g5', 'Echas al alfil.', 'You chase the bishop.', 'g5h4'],
  'Bg3',
  ['Ne4', 'Y saltas contra {c3}.', 'And you jump in against {c3}.', 'e4c3'],
])
S('g-bxf6', 1, 'bg5', '{Bg5} y cambia en {f6}', '{Bg5} and a trade on {f6}', 'G', [
  ['Bxf6', 'Cambia su alfil por tu caballo.', 'They trade bishop for knight.'],
  ['Qxf6', 'La dama sale con ganas: ya mira a {d4}.', 'Your queen comes out happily: it already eyes {d4}.', 'f6d4'],
  ['e3', 'Sostiene {d4}.', 'They support {d4}.', 'e3d4'],
  ['c5', 'Y golpeas {d4}.', 'And you hit {d4}.', 'c5d4'],
])
S('g-bxf6-nf3', 1, 'bg5', '{Bg5}, cambia y {Nf3}', '{Bg5}, trades and {Nf3}', 'G Bxf6 Qxf6', [
  ['Nf3', 'Defiende {d4}.', 'They defend {d4}.', 'f3d4'],
  ['c5', 'Más presión.', 'More pressure.', 'c5d4'],
])
S('g-bxf6-e4', 2, 'bg5', '{Bg5}, cambia y {e4}', '{Bg5}, trades and {e4}', 'G Bxf6 Qxf6', [
  ['e4', 'Mucho centro, poco apoyo.', 'A big centre with little support.', 'e4e5'],
  ['c5', 'Lo atacas antes de que lo refuerce.', 'You hit it before they back it up.', 'c5d4'],
])
S('g-bxf6-a3', 2, 'bg5', '{Bg5}, cambia y {a3}', '{Bg5}, trades and {a3}', 'G Bxf6 Qxf6', [
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3+', 'Le doblas los peones.', 'You double their pawns.'],
  'bxc3',
  ['c5', 'Y golpeas {d4}.', 'And you hit {d4}.', 'c5d4'],
])
S('g-bxf6-qc2', 3, 'bg5', '{Bg5}, cambia y {Qc2}: error', '{Bg5}, trades and {Qc2}: a mistake', 'G Bxf6 Qxf6', [
  ['Qc2', 'Deja {d4} sin defensor.', 'It leaves {d4} undefended.', 'c2e4'],
  ['Qxd4', 'Peón gratis.', 'A free pawn.', 'd4c4'],
], bad)
S('g-bd2', 2, 'bg5', '{Bg5} y vuelve a {d2}', '{Bg5} and back to {d2}', 'G', [
  ['Bd2', 'Se retira y quita la clavada de {c3}.', 'It steps back and breaks the {c3} pin.', 'd2c3'],
  ['O-O', 'Has ganado {h6} gratis. Enroca y sigue.', 'You got {h6} for free. Castle and carry on.'],
])
S('g-bf4', 3, 'bg5', '{Bg5} y se va a {f4}', '{Bg5} and off to {f4}', 'G', [
  ['Bf4', 'Mira a {c7}.', 'It eyes {c7}.', 'f4c7'],
  ['c5', 'Tu golpe.', 'Your strike.', 'c5d4'],
])

// ── 4.Cf3 ──
S('c-e3', 1, 'nf3', 'Los dos caballos: {Nf3}', 'Both knights: {Nf3}', 'N', [
  ['Nf3', 'La jugada más natural.', 'The most natural move.', 'f3e5'],
  ['c5', 'Golpeas {d4} ya, con el caballo de {c3} clavado.', 'You hit {d4} at once, with the {c3} knight pinned.', 'c5d4'],
  ['e3', 'Lo sostiene.', 'They support it.', 'e3d4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bd3',
  ['d5', 'Y has llegado a la línea principal.', 'And you have reached the main line.', 'd5c4'],
], { also: { 'N Nf3': ['O-O', 'b6', 'd5'] } })
S('c-e3-be2', 2, 'nf3', '{Nf3}, {e3} y {Be2}', '{Nf3}, {e3} and {Be2}', 'C e3 O-O', [
  ['Be2', 'Tímido.', 'Timid.', 'e2c4'],
  ['d5', 'Tus dos golpes ya están dados.', 'You have both your strikes in.', 'd5c4'],
])
S('c-e3-a3', 2, 'nf3', '{Nf3}, {e3} y {a3}', '{Nf3}, {e3} and {a3}', 'C e3 O-O', [
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3+', 'Cambias.', 'You trade.'],
  'bxc3',
  ['d5', 'Peones doblados en la columna c y tu centro en marcha.', 'Doubled pawns on the c-file, and your centre is rolling.', 'd5c4'],
])
S('c-e3-bd2', 3, 'nf3', '{Nf3}, {e3} y {Bd2}', '{Nf3}, {e3} and {Bd2}', 'C e3 O-O', [
  ['Bd2', 'Quita la clavada.', 'They break the pin.', 'd2c3'],
  ['d5', 'Golpeas en el centro.', 'You strike in the centre.', 'd5c4'],
])
S('c-bg5', 1, 'nf3', '{Nf3} y luego {Bg5}', '{Nf3} and then {Bg5}', 'C', [
  ['Bg5', 'También clava.', 'They pin as well.', 'g5f6'],
  ['h6', 'La pregunta de siempre.', 'The usual question.', 'h6g5'],
  'Bh4',
  ['g5', 'Con su caballo en {f3} puedes echarlo.', 'With their knight on {f3} you can chase it.', 'g5h4'],
  'Bg3',
  ['Ne4', 'Saltas contra {c3}, que está clavado.', 'You jump in against the pinned {c3} knight.', 'e4c3'],
])
S('c-bg5-bxf6', 2, 'nf3', '{Nf3}, {Bg5} y cambia', '{Nf3}, {Bg5} and trades', 'C Bg5 h6', [
  ['Bxf6', 'Cambia.', 'They trade.'],
  ['Qxf6', 'Tu dama ataca {d4} con el peón.', 'Your queen joins the pawn against {d4}.', 'f6d4'],
])
S('c-dxc5', 1, 'nf3', '{Nf3} y toma en {c5}', '{Nf3} and takes on {c5}', 'C', [
  ['dxc5', 'Gana un peón… que no puede guardar.', 'They win a pawn… that they cannot keep.', 'c5d6'],
  ['Bxc3+', 'Cambias: ahora tiene tres peones en la columna c.', 'You trade: now they have three pawns on the c-file.'],
  'bxc3',
  ['Qa5', 'Atacas {c3} y {c5}: recuperas al menos uno.', 'You hit {c3} and {c5}: you win at least one back.', 'a5c3'],
])
S('c-d5', 2, 'nf3', '{Nf3} y avanza a {d5}', '{Nf3} and the {d5} push', 'C', [
  ['d5', 'Gana espacio.', 'They gain space.', 'd5e6'],
  ['d6', 'Aguantas {c5}. Su centro se quedará sin apoyo.', 'You hold {c5}. Their centre will run out of support.', 'd6c5'],
])
S('c-a3', 1, 'nf3', '{Nf3} y {a3}', '{Nf3} and {a3}', 'C', [
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3+', 'Le doblas los peones.', 'You double their pawns.'],
  'bxc3',
  ['Nc6', 'Más presión. Su peón de {c4} será tu objetivo.', 'More pressure. The {c4} pawn will be your target.', 'c6d4'],
])
S('c-bd2', 2, 'nf3', '{Nf3} y {Bd2}', '{Nf3} and {Bd2}', 'C', [
  ['Bd2', 'Quita la clavada.', 'They break the pin.', 'd2c3'],
  ['O-O', 'Rey a salvo y sigues golpeando.', 'King safe, and you keep striking.'],
])
S('c-g3', 2, 'nf3', '{Nf3} y {g3}', '{Nf3} and {g3}', 'C', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['cxd4', 'Cambias para abrir el centro.', 'You trade to open the centre.'],
  'Nxd4',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bg2',
  ['d5', 'Y golpeas antes de que ocupe el centro.', 'And you strike before they take the centre.', 'd5c4'],
])

// ── 4.Ad2 ──
S('b-nf3', 1, 'bd2', 'Quita la clavada: {Bd2}', 'Breaking the pin: {Bd2}', 'N', [
  ['Bd2', 'Muy habitual. Si cambias, retoma con el alfil.', 'Very common. If you trade, the bishop takes back.', 'd2c3'],
  ['O-O', 'No hay prisa por cambiar. Enroca.', 'No rush to trade. Castle.'],
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3e5'],
  ['c5', 'Golpeas {d4}: su alfil de {d2} tapa a la dama.', 'You hit {d4}: the {d2} bishop blocks the queen.', 'c5d4'],
  'e3',
  ['d5', 'Tus dos golpes.', 'Both your strikes.', 'd5c4'],
])
S('b-nf3-a3', 2, 'bd2', '{Bd2}, {Nf3} y {a3}', '{Bd2}, {Nf3} and {a3}', 'B Nf3 c5', [
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3', 'Cambias.', 'You trade.'],
  'Bxc3',
  ['Ne4', 'Ocupas {e4} y atacas ese alfil.', 'You take {e4} and hit that bishop.', 'e4c3'],
])
S('b-nf3-dxc5', 3, 'bd2', '{Bd2}, {Nf3} y toma en {c5}', '{Bd2}, {Nf3} and takes on {c5}', 'B Nf3 c5', [
  ['dxc5', 'Abandona el centro.', 'They abandon the centre.', 'c5b6'],
  ['Bxc5', 'Retomas y miras a {f2}.', 'You take back and eye {f2}.', 'c5f2'],
])
S('b-a3', 1, 'bd2', '{Bd2} y {a3}', '{Bd2} and {a3}', 'B', [
  ['a3', 'Te pide que decidas.', 'They ask you to decide.', 'a3b4'],
  ['Bxc3', 'Cambias tu alfil por el caballo que cuidaba {e4}.', 'You trade your bishop for the knight that guarded {e4}.'],
  'Bxc3',
  ['Ne4', 'Y {e4} es tuya. Atacas {c3}: tendrás alfil por caballo otra vez.', 'And {e4} is yours. You hit {c3} and can win the bishop back for a knight.', 'e4c3'],
])
S('b-e3', 1, 'bd2', '{Bd2} y {e3}', '{Bd2} and {e3}', 'B', [
  ['e3', 'Tranquilo.', 'Quiet.', 'f1d3'],
  ['d5', 'Golpe uno.', 'Strike one.', 'd5c4'],
  'Nf3',
  ['c5', 'Golpe dos.', 'Strike two.', 'c5d4'],
])
S('b-qc2', 2, 'bd2', '{Bd2} y {Qc2}', '{Bd2} and {Qc2}', 'B', [
  ['Qc2', 'Prepara {e4}.', 'They prepare {e4}.', 'c2e4'],
  ['d5', 'Se lo impides.', 'You stop it.', 'd5e4'],
])
S('b-e4', 1, 'bd2', '{Bd2} y {e4}: error', '{Bd2} and {e4}: a mistake', 'B', [
  ['e4', 'Cree que ya puede.', 'They think it is safe now.', 'e4e5'],
  ['Bxc3', 'Quitas al defensor de {e4}…', 'You remove the defender of {e4}…'],
  'Bxc3',
  ['Nxe4', '…y te llevas el peón. Además atacas {c3}.', '…and take the pawn. You also hit {c3}.', 'e4c3'],
], bad)

// ── 4.Dc2 y 4.Db3 ──
S('u-a3', 1, 'dama', 'La dama a {c2}', 'The queen to {c2}', 'N', [
  ['Qc2', 'Así, si cambias en {c3}, retoma con la dama. Y apoya {e4}.', 'Now, if you trade on {c3}, the queen takes back. It also supports {e4}.', 'c2e4'],
  ['O-O', 'Enroca y espera a que gaste un turno en {a3}.', 'Castle, and wait for them to spend a move on {a3}.'],
  ['a3', 'Pregunta.', 'The question.', 'a3b4'],
  ['Bxc3+', 'Cambias: te llevas al guardián de {e4}.', 'You trade: the guardian of {e4} is gone.'],
  'Qxc3',
  ['b6', 'Tu otro alfil irá a {b7}, a vigilar {e4}.', 'Your other bishop goes to {b7}, to watch {e4}.', 'c8b7'],
  'Bg5',
  ['Bb7', 'En su diagonal. Solo ha salido su dama y un alfil: vas por delante.', 'On its diagonal. They only have the queen and a bishop out: you are ahead.', 'b7e4'],
  ['f3', 'Le quita {e4} a tus piezas.', 'They take {e4} away from your pieces.', 'f3e4'],
  ['h6', 'Preguntas al alfil.', 'You question the bishop.', 'h6g5'],
  'Bh4',
  ['d5', 'Y golpeas el centro: su rey sigue en medio.', 'And you strike in the centre: their king is still in the middle.', 'd5c4'],
])
S('u-a3-e3', 2, 'dama', '{Qc2}, {a3}, {Bg5} y {e3}', '{Qc2}, {a3}, {Bg5} and {e3}', 'U a3 Bxc3+ Qxc3 b6 Bg5 Bb7', [
  ['e3', 'Desarrolla.', 'They develop.', 'f1d3'],
  ['d6', 'Preparas {Nbd7}: así la clavada no hace daño.', 'You prepare {Nbd7}: then the pin does no harm.', 'b8d7'],
])
S('u-a3-nf3', 2, 'dama', '{Qc2}, {a3} y {Nf3}', '{Qc2}, {a3} and {Nf3}', 'U a3 Bxc3+ Qxc3 b6', [
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3e5'],
  ['Bb7', 'Vigilas {e4}.', 'You watch {e4}.', 'b7e4'],
])
S('u-a3-e3b', 3, 'dama', '{Qc2}, {a3} y {e3}', '{Qc2}, {a3} and {e3}', 'U a3 Bxc3+ Qxc3 b6', [
  ['e3', 'Tranquilo.', 'Quiet.', 'f1d3'],
  ['Bb7', 'La misma idea: {e4}.', 'The same idea: {e4}.', 'b7e4'],
])
S('u-a3-bxc3', 2, 'dama', '{Qc2}, {a3} y toma con el peón', '{Qc2}, {a3} and takes with the pawn', 'U a3 Bxc3+', [
  ['bxc3', 'Se dobla los peones él solo.', 'They double their own pawns.'],
  ['d5', 'Presionas {c4} y frenas {e4}.', 'You press on {c4} and stop {e4}.', 'd5c4'],
])
S('u-e4', 1, 'dama', '{Qc2} y avanza {e4}', '{Qc2} and the {e4} push', 'U', [
  ['e4', 'Todo el centro. Es lo que más juegan los aficionados.', 'The whole centre. Club players go for this most.', 'e4e5'],
  ['d5', 'Golpéalo enseguida, antes de que se asiente.', 'Hit it at once, before it settles.', 'd5e4'],
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['Ne4', 'Salta adelante, contra {c3}. {c5} viene después.', 'Jump forward, against {c3}. {c5} comes next.', 'e4c3'],
])
S('u-e4-exd5', 2, 'dama', '{Qc2}, {e4} y toma en {d5}', '{Qc2}, {e4} and takes on {d5}', 'U e4 d5', [
  ['exd5', 'Abre la columna e… con su rey en ella.', 'They open the e-file… with their king on it.'],
  ['exd5', 'Retomas, y {Re8+} es una amenaza.', 'You take back, and {Re8+} is a threat.', 'f8e8'],
])
S('u-e4-cxd5', 2, 'dama', '{Qc2}, {e4} y {cxd5}', '{Qc2}, {e4} and {cxd5}', 'U e4 d5', [
  ['cxd5', 'Cambia con el otro peón.', 'They trade with the other pawn.'],
  ['exd5', 'Sigues golpeando {e4}, y él aún no ha enrocado.', 'You keep hitting {e4}, and they have not castled.', 'd5e4'],
])
S('u-nf3', 1, 'dama', '{Qc2} y {Nf3}', '{Qc2} and {Nf3}', 'U', [
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3e5'],
  ['c5', 'Golpeas {d4}: la dama ya no lo defiende.', 'You hit {d4}: the queen no longer defends it.', 'c5d4'],
  'dxc5',
  ['Na6', 'El caballo recupera en {c5} y de ahí mira a {e4}.', 'The knight takes back on {c5}, eyeing {e4} from there.', 'a6c5'],
])
S('u-nf3-e3', 3, 'dama', '{Qc2}, {Nf3} y {e3}', '{Qc2}, {Nf3} and {e3}', 'U Nf3 c5', [
  ['e3', 'Sostiene {d4}.', 'They support {d4}.', 'e3d4'],
  ['d5', 'Tu segundo golpe.', 'Your second strike.', 'd5c4'],
])
S('u-nf3-a3', 3, 'dama', '{Qc2}, {Nf3} y {a3}', '{Qc2}, {Nf3} and {a3}', 'U Nf3 c5', [
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3+', 'Cambias.', 'You trade.'],
  'Qxc3',
  ['cxd4', 'Y te llevas el centro.', 'And you clear the centre.', 'd4c3'],
])
S('u-bg5', 1, 'dama', '{Qc2} y {Bg5}', '{Qc2} and {Bg5}', 'U', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['h6', 'Pregunta al alfil.', 'Question the bishop.', 'h6g5'],
  'Bh4',
  ['c5', 'Y golpea {d4}.', 'And hit {d4}.', 'c5d4'],
])
S('u-bg5-bxf6', 3, 'dama', '{Qc2}, {Bg5} y cambia', '{Qc2}, {Bg5} and trades', 'U Bg5 h6', [
  ['Bxf6', 'Cambia.', 'They trade.'],
  ['Qxf6', 'Tu dama ataca {d4}, que está sola.', 'Your queen hits {d4}, which stands alone.', 'f6d4'],
])
S('u-e3', 2, 'dama', '{Qc2} y {e3}', '{Qc2} and {e3}', 'U', [
  ['e3', 'Tranquilo.', 'Quiet.', 'f1d3'],
  ['d5', 'Le quitas {e4}.', 'You take {e4} away.', 'd5e4'],
])
S('v-dxc5', 1, 'dama', 'La dama a {b3}', 'The queen to {b3}', 'N', [
  ['Qb3', 'Ataca tu alfil, que está sin defender.', 'They hit your undefended bishop.', 'b3b4'],
  ['c5', 'Lo defiendes golpeando {d4}.', 'You defend it by hitting {d4}.', 'c5d4'],
  ['dxc5', 'Toma.', 'They take.', 'c5d6'],
  ['Nc6', 'Sacas pieza y vuelves a defender {b4}.', 'You develop and defend {b4} again.', 'c6b4'],
  'Nf3',
  ['Ne4', 'Atacas {c3} y {c5}.', 'You hit {c3} and {c5}.', 'e4c5'],
  'Bd2',
  ['Nxd2', 'Te quedas con la pareja de alfiles. Luego recuperas {c5}.', 'You get the two bishops. You win {c5} back next.'],
])
S('v-nf3', 2, 'dama', '{Qb3} y {Nf3}', '{Qb3} and {Nf3}', 'V', [
  ['Nf3', 'Defiende {d4}.', 'They defend {d4}.', 'f3d4'],
  ['Nc6', 'Defiendes {b4} y atacas {d4}.', 'You defend {b4} and hit {d4}.', 'c6d4'],
])
S('v-e3', 2, 'dama', '{Qb3} y {e3}', '{Qb3} and {e3}', 'V', [
  ['e3', 'Sostiene {d4}.', 'They support {d4}.', 'e3d4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('v-d5', 3, 'dama', '{Qb3} y avanza a {d5}', '{Qb3} and the {d5} push', 'V', [
  ['d5', 'Avanza con todo en casa.', 'They push with everything at home.', 'd5e6'],
  ['O-O', 'Enrocas: su centro está solo y {b5} puede llegar.', 'You castle: their centre stands alone, and {b5} may come.', 'b7b5'],
])
S('v-a3', 3, 'dama', '{Qb3} y {a3}', '{Qb3} and {a3}', 'V', [
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3+', 'Cambias.', 'You trade.'],
  'Qxc3',
  ['cxd4', 'Abres el centro.', 'You open the centre.', 'd4c3'],
  'Qxd4',
  ['Nc6', 'Y ganas un turno contra su dama.', 'And you gain a move against the queen.', 'c6d4'],
])

// ── 4.a3 y 4.f3 ──
S('a-e3', 1, 'a3', 'Pregunta ya: {a3}', 'The question at once: {a3}', 'N', [
  ['a3', 'Pregunta a tu alfil enseguida.', 'They question your bishop right away.', 'a3b4'],
  ['Bxc3+', 'Tomas: es lo que querías.', 'You take: that is what you wanted.'],
  ['bxc3', 'Tiene los dos alfiles y dos peones en la misma columna.', 'They have both bishops and two pawns on one file.'],
  ['c5', 'Fijas el peón de {c4}. Será tu objetivo toda la partida.', 'You fix the {c4} pawn. It will be your target all game.', 'c5d4'],
  'e3',
  ['Nc6', 'Desarrollas, y luego {Na5} mirará a {c4}.', 'You develop, and {Na5} will eye {c4} later.', 'c6a5'],
  'Bd3',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Ne2',
  ['b6', 'Hacia {Ba6}: otro atacante de {c4}.', 'Heading for {Ba6}: one more attacker of {c4}.', 'c8a6'],
])
S('a-e3-nf3', 2, 'a3', '{a3}, {e3}, {Bd3} y {Nf3}', '{a3}, {e3}, {Bd3} and {Nf3}', 'A e3 Nc6 Bd3 O-O', [
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3e5'],
  ['b6', 'Tu plan no cambia: {Ba6} y {Na5}.', 'Your plan stays the same: {Ba6} and {Na5}.', 'c8a6'],
])
S('a-nf3', 1, 'a3', '{a3} y {Nf3}', '{a3} and {Nf3}', 'A', [
  ['Nf3', 'Desarrolla.', 'They develop.', 'f3e5'],
  ['Nc6', 'Hacia {a5}, contra {c4}.', 'Heading for {a5}, against {c4}.', 'c6a5'],
])
S('a-f3', 2, 'a3', '{a3} y {f3}', '{a3} and {f3}', 'A', [
  ['f3', 'Prepara {e4}.', 'They prepare {e4}.', 'f3e4'],
  ['Nc6', 'Desarrollas.', 'You develop.', 'c6d4'],
  'e4',
  ['d6', 'Paras {e5}. Luego {b6}, {Ba6} y {Na5}.', 'You stop {e5}. Then {b6}, {Ba6} and {Na5}.', 'd6e5'],
])
S('a-bg5', 2, 'a3', '{a3} y {Bg5}', '{a3} and {Bg5}', 'A', [
  ['Bg5', 'Clava.', 'They pin.', 'g5f6'],
  ['h6', 'Pregunta.', 'The question.', 'h6g5'],
  'Bxf6',
  ['Qxf6', 'Adiós a su pareja de alfiles, y sus peones siguen doblados.', 'Their two bishops are gone, and the pawns are still doubled.', 'f6d4'],
])
S('a-dxc5', 2, 'a3', '{a3} y toma en {c5}', '{a3} and takes on {c5}', 'A', [
  ['dxc5', 'Tres peones en la misma columna.', 'Three pawns on one file.', 'c5d6'],
  ['Qa5', 'Atacas {c3} y {c5}: caerá uno.', 'You hit {c3} and {c5}: one will fall.', 'a5c3'],
])
S('a-d5', 2, 'a3', '{a3} y avanza a {d5}', '{a3} and the {d5} push', 'A', [
  ['d5', 'Avanza y cierra.', 'They push and close.', 'd5e6'],
  ['d6', 'Te viene bien: cerrado, sus alfiles no lucen.', 'That suits you: when closed, their bishops do not shine.', 'e6e5'],
])
S('a-e4', 3, 'a3', '{a3} y {e4}', '{a3} and {e4}', 'A', [
  ['e4', 'Ofrece un peón.', 'They offer a pawn.', 'e4e5'],
  ['Qa5', 'Mejor que tomarlo: atacas {c3} con el rey detrás.', 'Better than taking it: you hit {c3} with the king behind it.', 'a5c3'],
])
S('f-a3', 1, 'a3', 'Quiere {e4}: {f3}', 'They want {e4}: {f3}', 'N', [
  ['f3', 'Prepara {e4} con un peón.', 'A pawn prepares {e4}.', 'f3e4'],
  ['d5', 'Se lo impides.', 'You stop it.', 'd5e4'],
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Bxc3+', 'Cambias.', 'You trade.'],
  'bxc3',
  ['c5', 'Golpeas {d4}. Él aún no ha sacado ninguna pieza.', 'You hit {d4}. They have no pieces out yet.', 'c5d4'],
  'cxd5',
  ['Nxd5', 'Con el caballo: ataca {c3}.', 'With the knight: it hits {c3}.', 'd5c3'],
])
S('f-a3-e3', 2, 'a3', '{f3}, {a3} y {e3}', '{f3}, {a3} and {e3}', 'N f3 d5 a3 Bxc3+ bxc3 c5', [
  ['e3', 'Sostiene {d4}.', 'They support {d4}.', 'e3d4'],
  ['O-O', 'Enrocas. Su caballo no tiene {f3}.', 'You castle. Their knight does not have {f3}.'],
])
S('f-cxd5', 2, 'a3', '{f3} y cambia en {d5}', '{f3} and trades on {d5}', 'N f3 d5', [
  ['cxd5', 'Cambia para poder jugar {e4}.', 'They trade to make {e4} possible.'],
  ['exd5', 'Tu peón sigue vigilando {e4}.', 'Your pawn still watches {e4}.', 'd5e4'],
])
S('f-e3', 2, 'a3', '{f3} y {e3}', '{f3} and {e3}', 'N f3 d5', [
  ['e3', 'Renuncia a {e4} por ahora.', 'They give up on {e4} for now.', 'f1d3'],
  ['O-O', 'Vas por delante. {c5} viene después.', 'You are ahead. {c5} comes next.', 'c7c5'],
])
S('f-bg5', 3, 'a3', '{f3} y {Bg5}', '{f3} and {Bg5}', 'N f3 d5', [
  ['Bg5', 'Clava.', 'They pin.', 'g5f6'],
  ['h6', 'Pregunta.', 'The question.', 'h6g5'],
])

// ── Otras cuartas jugadas ──
S('n-bf4', 1, 'otras4', 'El Londres contra la Nimzo: {Bf4}', 'The London against the Nimzo: {Bf4}', 'N', [
  ['Bf4', 'Mira a {c7} y se olvida de {c3}.', 'It eyes {c7} and forgets about {c3}.', 'f4c7'],
  ['c5', 'Golpeas {d4}, con el caballo de {c3} clavado.', 'You hit {d4}, with the {c3} knight pinned.', 'c5d4'],
  'e3',
  ['O-O', 'Rey a salvo. {d5} viene después.', 'King safe. {d5} comes next.', 'd7d5'],
])
S('n-bf4-dxc5', 3, 'otras4', '{Bf4} y toma en {c5}', '{Bf4} and takes on {c5}', 'N Bf4 c5', [
  ['dxc5', 'Un peón que no podrá guardar.', 'A pawn they cannot keep.', 'c5d6'],
  ['Bxc3+', 'Cambias.', 'You trade.'],
  'bxc3',
  ['Qa5', 'Atacas {c3} y {c5}.', 'You hit {c3} and {c5}.', 'a5c3'],
])
S('n-e4', 1, 'otras4', 'Avanza {e4} sin mirar: error', 'Pushes {e4} blindly: a mistake', 'N', [
  ['e4', 'Olvida que su caballo de {c3} está clavado.', 'They forget that the {c3} knight is pinned.', 'e4e5'],
  ['Nxe4', 'El caballo clavado no puede retomar.', 'The pinned knight cannot take back.', 'e4c3'],
  ['Qg4', 'Ataca {e4} y {g7} a la vez.', 'They hit {e4} and {g7} at once.', 'g4g7'],
  ['Nxc3', 'Tomas otra pieza: tu alfil apoya, y vendrá un jaque a la descubierta.', 'You take another piece: your bishop backs it, and a discovered check is coming.', 'b4c3'],
], bad)
S('n-g3', 2, 'otras4', 'Alfil a {g2}: {g3}', 'Bishop to {g2}: {g3}', 'N', [
  ['g3', 'Alfil a la diagonal larga.', 'Bishop on the long diagonal.', 'f1g2'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bg2',
  ['d5', 'Le cierras la diagonal.', 'You close the diagonal.', 'd5c4'],
  'Nf3',
  ['dxc4', 'Su alfil ya no puede recuperar ese peón.', 'Their bishop can no longer win that pawn back.'],
  'O-O',
  ['Nc6', 'Desarrollas contra {d4}.', 'You develop against {d4}.', 'c6d4'],
])
S('n-g3-cxd5', 3, 'otras4', '{g3} en la cuarta y cambio en {d5}', '{g3} on move four and a trade on {d5}', 'N g3 O-O Bg2 d5', [
  ['cxd5', 'Abre su diagonal.', 'They open the diagonal.'],
  ['exd5', 'Retomas y {c8} queda libre.', 'You take back, and {c8} is free.', 'c8g4'],
])
S('n-qd3', 3, 'otras4', 'La dama a {d3}', 'The queen to {d3}', 'N', [
  ['Qd3', 'Apoya {e4} y {c3}.', 'It supports {e4} and {c3}.', 'd3e4'],
  ['c5', 'Tu golpe de siempre.', 'Your usual strike.', 'c5d4'],
])
S('n-qa4', 3, 'otras4', 'La dama a {a4}', 'The queen to {a4}', 'N', [
  ['Qa4', 'Ataca tu alfil.', 'They hit your bishop.', 'a4b4'],
  ['c5', 'Lo defiendes y golpeas {d4}.', 'You defend it and hit {d4}.', 'c5b4'],
])

// ── 3.Cf3: la Bogoindia ──
S('o-g3', 1, 'bogo', 'No deja clavar: {Nf3}', 'No pin allowed: {Nf3}', 'E', [
  ['Nf3', 'Evita la clavada… o eso cree.', 'They avoid the pin… or so they think.', 'f3e5'],
  ['Bb4+', 'La Bogoindia: el mismo alfil, ahora con jaque. También vale {b6}, la India de Dama.', 'The Bogo-Indian: the same bishop, now with check. {b6}, the Queen’s Indian, is fine too.', 'b4e1'],
  ['Bd2', 'Tapa y ataca tu alfil.', 'They block and hit your bishop.', 'd2b4'],
  ['Qe7', 'Lo defiendes y preparas {e5}.', 'You defend it and prepare {e5}.', 'e7b4'],
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['Nc6', 'Otra pieza para apoyar {e5}.', 'One more piece behind {e5}.', 'c6d4'],
  'Bg2',
  ['Bxd2+', 'Cambias: menos piezas, menos agobio.', 'You trade: fewer pieces, more room.'],
  'Nbxd2',
  ['d6', 'Tu centro va en casillas negras: {d6} y {e5}.', 'Your centre goes on dark squares: {d6} and {e5}.', 'e6e5'],
  'O-O',
  ['O-O', 'Luego, {e5}.', '{e5} comes next.', 'e6e5'],
], { also: { 'E Nf3': ['b6', 'd5'] } })
S('o-nc3', 1, 'bogo', '{Nf3} y tapa con {Nc3}', '{Nf3} and a block with {Nc3}', 'O', [
  ['Nc3', 'Ya tienes tu Nimzoindia.', 'There is your Nimzo-Indian.', 'c3e4'],
  ['c5', 'Como contra {Nf3}: golpea {d4}.', 'As against {Nf3}: hit {d4}.', 'c5d4'],
])
S('o-nbd2', 1, 'bogo', '{Nf3} y tapa con {Nbd2}', '{Nf3} and a block with {Nbd2}', 'O', [
  ['Nbd2', 'Tapa con el caballo y estorba a su alfil de {c1}.', 'The knight blocks, and gets in the way of the {c1} bishop.', 'd2e4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['a3', 'Pregunta a tu alfil.', 'They question your bishop.', 'a3b4'],
  ['Be7', 'Aquí te retiras: ese caballo está mal en {d2}.', 'Here you step back: the knight is badly placed on {d2}.'],
  'e4',
  ['d5', 'Y golpeas su centro.', 'And you hit their centre.', 'd5e4'],
])
S('o-nbd2-e3', 2, 'bogo', '{Nf3}, {Nbd2} y {e3}', '{Nf3}, {Nbd2} and {e3}', 'O Nbd2 O-O', [
  ['e3', 'Tranquilo.', 'Quiet.', 'f1d3'],
  ['d5', 'Tu parte del centro.', 'Your share of the centre.', 'd5c4'],
])
S('o-nbd2-g3', 3, 'bogo', '{Nf3}, {Nbd2} y {g3}', '{Nf3}, {Nbd2} and {g3}', 'O Nbd2 O-O', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['d5', 'Le cierras la diagonal.', 'You close the diagonal.', 'd5c4'],
])
S('o-bd2-nc3', 1, 'bogo', '{Nf3}, {Bd2} y {Nc3}', '{Nf3}, {Bd2} and {Nc3}', 'O Bd2 Qe7', [
  ['Nc3', 'Desarrolla.', 'They develop.', 'c3e4'],
  ['O-O', 'Enroca. {d5} o {b6} vienen después.', 'Castle. {d5} or {b6} come next.', 'd7d5'],
])
S('o-bd2-bxb4', 1, 'bogo', '{Nf3}, {Bd2} y toma en {b4}', '{Nf3}, {Bd2} and takes on {b4}', 'O Bd2 Qe7', [
  ['Bxb4', 'Cambia.', 'They trade.'],
  ['Qxb4+', 'Con jaque, y tu dama mira a {b2} y {c4}.', 'With check, and your queen eyes {b2} and {c4}.', 'b4e1'],
  ['Qd2', 'Ofrece cambiar damas.', 'They offer a queen trade.', 'd2b4'],
  ['Qxd2+', 'Aceptas: un final cómodo, sin peligro para tu rey.', 'You accept: a comfortable endgame, with no danger to your king.'],
])
S('o-bd2-bxb4-nbd2', 2, 'bogo', '{Nf3}, toma en {b4} y {Nbd2}', '{Nf3}, takes on {b4} and {Nbd2}', 'O Bd2 Qe7 Bxb4 Qxb4+', [
  ['Nbd2', 'Tapa con el caballo.', 'The knight blocks.', 'd2e4'],
  ['O-O', 'No comas en {b2}: enroca y coloca tu centro.', 'Leave {b2} alone: castle and set up your centre.'],
])
S('o-bd2-a3', 1, 'bogo', '{Nf3}, {Bd2} y {a3}', '{Nf3}, {Bd2} and {a3}', 'O Bd2 Qe7', [
  ['a3', 'Te pide que cambies.', 'They ask you to trade.', 'a3b4'],
  ['Bxd2+', 'Cambias.', 'You trade.'],
  'Qxd2',
  ['d5', 'Y ocupas el centro.', 'And you take the centre.', 'd5c4'],
])
S('o-bd2-e3', 2, 'bogo', '{Nf3}, {Bd2} y {e3}', '{Nf3}, {Bd2} and {e3}', 'O Bd2 Qe7', [
  ['e3', 'Tranquilo.', 'Quiet.', 'f1d3'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('s-g3', 2, 'sinc4', 'Sin {c4}: {Nf3} y {g3}', 'Without {c4}: {Nf3} and {g3}', 'D Nf3 e6', [
  ['g3', 'Alfil a {g2}.', 'Bishop to {g2}.', 'f1g2'],
  ['d5', 'Le cierras la diagonal.', 'You close the diagonal.', 'd5e4'],
  'Bg2',
  ['Be7', 'Enroque, y si juega {c4}, tomas: es la Catalana.', 'Castle, and if {c4} comes, you take: it is the Catalan.'],
  'O-O',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'c4',
  ['dxc4', 'Como en la Catalana.', 'As in the Catalan.'],
])
thirdMoves(api)
notC4(api)

// ── ¿Y ahora qué? ──
P('plan-e5', 1, 'La principal: {e5} y piezas al ataque', 'The main line: {e5} and pieces into play', 'TM a3 Bxc3 bxc3 dxc4 Bxc4 Qc7 Bd3 e5', [
  ['Re8', 'La torre detrás del peón e.', 'The rook behind the e-pawn.'],
  ['Bg4', 'Clavas el caballo que defiende {d4}.', 'You pin the knight that defends {d4}.'],
  ['Rad8', 'La otra torre, contra {d4}.', 'The other rook, against {d4}.'],
  ['h6', 'Un respiro para el rey, y quitas {g5}.', 'Some air for the king, and {g5} is covered.'],
], 'Todo mira a {d4}. Si sus peones se quedan quietos, sus alfiles también.', 'Everything eyes {d4}. If their pawns stay still, so do their bishops.')
P('plan-c4', 1, 'Peones doblados: a por {c4}', 'Doubled pawns: go for {c4}', 'A e3 Nc6 Bd3 O-O Ne2 b6', [
  ['Ba6', 'Primer atacante de {c4}.', 'First attacker of {c4}.'],
  ['Na5', 'Segundo.', 'Second.'],
  ['Rc8', 'La torre, por si se abre la columna.', 'The rook, in case the file opens.'],
  ['d6', 'Sostienes {c5} y frenas {e5}.', 'You support {c5} and hold back {e5}.'],
], 'El peón de {c4} no puede avanzar ni ser defendido por otro peón: es tu objetivo hasta el final.', 'The {c4} pawn cannot advance, and no pawn can defend it: it is your target to the end.')
P('plan-cerrado', 2, 'Centro cerrado: mandan los caballos', 'Closed centre: the knights rule', 'H d5 d6 e3 Bxc3+ bxc3 e5', [
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nbd7', 'Detrás de tus peones.', 'Behind your pawns.'],
  ['Re8', 'Apoya {e4}.', 'It supports {e4}.'],
  ['Nf8', 'Camino de {g6}, contra su alfil de {h4}.', 'On the way to {g6}, against the {h4} bishop.'],
], 'Con todo cerrado, un caballo salta y un alfil choca. No abras el juego.', 'When everything is closed, a knight jumps and a bishop bumps. Do not open the game.')
P('plan-b7', 2, 'Contra {Qc2}: adelántate', 'Against {Qc2}: be quicker', 'U a3 Bxc3+ Qxc3 b6 Bg5 Bb7 f3 h6 Bh4 d5', [
  ['Nbd7', 'Otra pieza fuera, y apoyas {f6}.', 'Another piece out, backing up {f6}.'],
  ['c5', 'Abres el centro con su rey en medio.', 'You open the centre with their king in the middle.'],
  ['Rc8', 'La torre frente a su dama.', 'The rook faces their queen.'],
  ['Re8', 'La otra, hacia su rey.', 'The other one, towards their king.'],
], 'Él tiene los dos alfiles; tú, más piezas fuera. Abre pronto, antes de que enroque.', 'They have both bishops; you have more pieces out. Open up early, before they castle.')

// ── Lo que no debes hacer ──
V('qb3-olvido', 1, 'Olvidar que tu alfil está solo', 'Forgetting that your bishop is alone', 'N Qb3', 'O-O', 'Qxb4', 'Te comen el alfil: nadie lo defendía.', 'They take the bishop: nobody defended it.', 'c5', 'Defiende el alfil y golpea {d4}.', 'It defends the bishop and hits {d4}.')
V('a3-bd6', 1, 'Salvar el alfil en {d6}', 'Saving the bishop on {d6}', 'N a3', 'Bd6', 'e4', 'Ha conseguido {e4}, y {e5} atacará alfil y caballo a la vez.', 'They have got {e4}, and {e5} will hit bishop and knight at once.', 'Bxc3+', 'El alfil ha venido a cambiarse por ese caballo.', 'The bishop came to be traded for that knight.')
V('gxf6', 1, 'Retomar con el peón g', 'Taking back with the g-pawn', 'G Bxf6', 'gxf6', 'e3', 'Rompes la casa de tu rey sin necesidad.', 'You wreck your king’s home for nothing.', 'Qxf6', 'La dama sale y mira a {d4}.', 'The queen comes out and eyes {d4}.')
V('nfd7', 2, 'Volver a casa cuando ataca {e5}', 'Going home when {e5} hits', 'U e4 d5 e5', 'Nfd7', 'a3', 'Le regalas el centro y el tiempo.', 'You hand over the centre and the time.', 'Ne4', 'Salta adelante: allí molesta.', 'Jump forward: it is a nuisance there.')
V('e4-nf6', 2, 'Retirar el caballo y dejar {g7}', 'Retreating the knight and leaving {g7}', 'N e4 Nxe4 Qg4', 'Nf6', 'Qxg7', 'La dama entra y tu torre de {h8} sufre.', 'The queen gets in, and your {h8} rook is in trouble.', 'Nxc3', 'Tomar primero: tu jaque a la descubierta gana la carrera.', 'Take first: your discovered check wins the race.')
// ── Partidas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
const trap = { ask: true, bad: true }
J('BOQ8jdKo', source('BOQ8jdKo'),
  'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O cxd4 exd4 dxc4 Bxc4 b6 Qe2 Bb7 Rd1 Bxc3 bxc3 Qc7 Bb2 Bxf3 Qxf3 Qxc4 Qxa8 Nc6 Qb7 Nd5 Re1 Rb8 Qd7 Rd8 Qb7 h5 Bc1 Na5 Qxa7 Qc6 Qa6 Nc4 Rb1 Nc7',
  'Evgeny Vladimirov', 'Garry Kasparov', ['Batumi (Georgia), rápidas', 'Batumi (Georgia), rapid'], 2001, '0-1', ['Contra {e3}. Kasparov entrega una torre por un alfil y caza a la dama.', 'Against {e3}. Kasparov gives a rook for a bishop and hunts the queen down.'], [
    [6, 'La Nimzoindia: clava al caballo.', 'The Nimzo-Indian: he pins the knight.', 'b4c3'],
    [12, 'Los dos golpes: {d5} y {c5}.', 'Both strikes: {d5} and {c5}.', 'c5d4'],
    [16, 'Tras los cambios, {d4} se queda sin peones que lo defiendan.', 'After the trades, no pawn can defend {d4} any more.'],
    [24, 'La dama mira a {c4} y a {c3}.', 'The queen eyes {c4} and {c3}.', 'c7c4'],
    [26, 'La dama blanca defendía {c4} y {f3}. No llega a todo.', 'The white queen was guarding {c4} and {f3}. She cannot do both.', 'f3e2'],
    [30, 'Deja ir una torre, pero la dama blanca se ha metido en la boca del lobo.', 'He lets a rook go, but the white queen has walked into the lion’s den.', 'f8a8'],
    [32, 'El caballo, al centro: cierra salidas y mira a {c3}.', 'The knight goes to the centre: it shuts exits and eyes {c3}.', 'd5c3'],
    [41, 'La dama come en {a7}. ¿Cómo la encierras?', 'The queen takes on {a7}. How do you shut her in?', { ask: true }],
    [42, 'Con la dama en {c6}. Ahora amenaza {Ra8}.', 'With the queen on {c6}. Now {Ra8} is a threat.', 'd8a8'],
    [45, 'Ataca {b6}, pero su dama sigue sin aire. ¿Qué juegas?', 'They hit {b6}, but the queen still has no air. What do you play?', { ask: true }],
    [46, 'El caballo la ataca y no le queda ninguna casilla buena. Vladimirov se rindió.', 'The knight hits her, and there is no good square left. Vladimirov resigned.', 'c7a6'],
  ])
J('tFSF4kUK', source('tFSF4kUK'),
  'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Nf3 c5 Bd3 d5 O-O dxc4 Bxc4 cxd4 exd4 b6 Bg5 Bb7 Qe2 Nbd7 Rac1 h6 Bh4 Rc8 Bd3 Bxc3 bxc3 Qc7 Bg3 Qc6 Bb5 Qd5 c4 Qh5 Bd6 Rfe8 c5 Bc6 Ba6 Ra8 Rfd1 bxc5 dxc5 e5 Bb5 Bxb5 Qxb5 e4 Nd4 Ne5 c6 e3 f3 e2 Re1 Qg5 Kh1 a6 Qb1 Nd3 f4 Nf2+ Kg1 Nh3+ Kh1 Ng4',
  'Le Quang Liem', 'Fabiano Caruana', ['Bucarest (Rumanía), rápidas', 'Bucharest (Romania), rapid'], 2019, '0-1', ['Contra {e3}. Un peón corre hasta {e2} y los caballos rematan al rey.', 'Against {e3}. A pawn runs to {e2}, and the knights finish off the king.'], [
    [6, 'Clava al caballo que quiere {e4}.', 'He pins the knight that wants {e4}.', 'b4c3'],
    [12, 'Enroque, {c5} y {d5}: el orden cambia, la idea no.', 'Castling, {c5} and {d5}: another order, the same idea.', 'd5c4'],
    [20, 'El alfil, a la gran diagonal.', 'The bishop takes the long diagonal.', 'b7f3'],
    [28, 'Cambia el alfil cuando le conviene.', 'He trades the bishop when it suits him.'],
    [36, 'La dama, hacia el rey.', 'The queen heads for the king.', 'h5f3'],
    [47, 'Quiere cambiar alfiles. ¿Qué haces?', 'They want to trade bishops. What do you do?', trap],
    [48, 'Cambias, y su dama se aleja del rey.', 'You trade, and their queen leaves the king.'],
    [50, 'Ahora corre el peón, y ataca el caballo.', 'Now the pawn runs, hitting the knight.', 'e4f3'],
    [56, 'A un paso de coronar.', 'One step from queening.', 'e2e1'],
    [63, 'Ataca tu dama. ¿Hay algo mejor que apartarla?', 'They hit your queen. Is there anything better than moving her?', trap],
    [64, 'Jaque primero.', 'Check first.', 'f2h1'],
    [68, 'Dos caballos y una dama contra el rey solo. Le Quang Liem se rindió.', 'Two knights and a queen against a lonely king. Le Quang Liem resigned.', 'g4f2'],
  ])
J('cOKsoa1P', source('cOKsoa1P'),
  'd4 Nf6 c4 e6 Nc3 Bb4 f3 d5 a3 Bxc3+ bxc3 c5 cxd5 Nxd5 dxc5 Qa5 e4 Nf6 Be3 O-O a4 Nfd7 Kf2 Nxc5 Qd6 b6 Bb5 Bd7 Ne2 Bxb5 Bxc5 bxc5 Qxc5 Nd7 Qxb5 Qc7 Rhd1 Ne5 f4 Ng4+ Kf3 Nf6 Qe5 Qe7 Rd4 Rac8 Rb1 Rfd8 Rxd8+ Qxd8 Qd4 Qc7 Rd1 h6 g4 Re8 Qd6 Qc4 Qb4 Qc8 Ng3 e5 f5 Rd8 Rxd8+ Qxd8 Ke2 Nxg4 Nf1 a5 Qb5 Qh4 Nd2 Qxh2+ Kd3 Qg3+ Kc2 Ne3+ Kb3 Qe1 Qd3 Qd1+ Ka2 Qxa4+ Kb2 Ng4 Nb3 Nf6 Nc5 Qc6 Qd8+ Kh7 Qe7 Qb5+ Kc2 a4 Qxe5 a3 Nd3 Qa4+',
  'Fabiano Caruana', 'Magnus Carlsen', ['Por internet, rápidas', 'Online, rapid'], 2020, '0-1', ['Contra {f3}. Carlsen cede un peón a cambio de un rey en medio del tablero.', 'Against {f3}. Carlsen gives a pawn for a king stuck in the middle.'], [
    [7, 'Prepara {e4} con {f3}.', 'They prepare {e4} with {f3}.', 'f3e4'],
    [8, 'Se lo impide, como en la guía.', 'He stops it, as in the guide.', 'd5e4'],
    [12, 'Y el segundo golpe.', 'And the second strike.', 'c5d4'],
    [16, 'La dama mira a {c3} y a {c5}.', 'The queen eyes {c3} and {c5}.', 'a5c3'],
    [35, 'Le ofrece cambiar damas con un peón de más. ¿Aceptas?', 'They offer a queen trade, a pawn up. Do you accept?', trap],
    [36, 'No: su rey está en el centro. La dama se queda.', 'No: the king is in the centre. The queen stays on.', 'c7h2'],
    [40, 'El caballo salta con jaque.', 'The knight jumps in with check.', 'g4f2'],
    [68, 'Peón recuperado, y el rey blanco sin escudo.', 'The pawn is back, and the white king has no shield.', 'g4h2'],
    [73, 'Mueve el caballo y olvida {h2}. ¿Lo ves?', 'The knight moves and {h2} is forgotten. Do you see it?', trap],
    [74, 'Peón con jaque, y el rey sale de paseo.', 'A pawn with check, and the king goes for a walk.', 'h2e2'],
    [84, 'Otro peón con jaque.', 'Another pawn with check.', 'a4a2'],
    [95, 'Acerca el rey. ¿Cuál es tu mejor baza?', 'The king steps closer. What is your best card?', trap],
    [96, 'El peón que nadie frena.', 'The pawn nobody can stop.', 'a4a3'],
    [100, 'Jaque, y el peón está a dos pasos. Caruana se rindió.', 'Check, and the pawn is two steps away. Caruana resigned.', 'a3a2'],
  ])

save({
  id: 'nimzo', name: ['Nimzoindia', 'Nimzo-Indian Defense'], eco: 'E20', color: 'black', start: 'N',
  lead: ['Clavas su caballo con {Bb4} y peleas por {e4}. Luego enrocas y golpeas con {d5} y {c5}.', 'You pin their knight with {Bb4} and fight for {e4}. Then you castle and strike with {d5} and {c5}.'],
  honest: ['No pierdes material y es de lo más sano que hay. Pero no siempre te dejan jugarla: solo uno de cada tres sigue con {c4}. Estudia también lo demás.', 'You lose no material, and it is as sound as it gets. But you will not always get it: only one in three plays {c4}. Study the rest too.'],
}, [
  ['e3', 'La tranquila: {e3}', 'The quiet one: {e3}'],
  ['bg5', 'Te clava él: {Bg5}', 'They pin you: {Bg5}'],
  ['nf3', 'Los dos caballos: {Nf3}', 'Both knights: {Nf3}'],
  ['bd2', 'Quita la clavada: {Bd2}', 'Breaking the pin: {Bd2}'],
  ['dama', 'Con la dama: {Qc2} y {Qb3}', 'With the queen: {Qc2} and {Qb3}'],
  ['a3', 'Pregunta o prepara {e4}: {a3} y {f3}', 'The question, or {e4}: {a3} and {f3}'],
  ['otras4', 'Otras cuartas jugadas', 'Other fourth moves'],
  ['bogo', 'Si no saca {Nc3}: {Nf3}', 'If {Nc3} does not come: {Nf3}'],
  ...GROUPS,
])
