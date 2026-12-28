// Giuoco Piano (1.e4 e5 2.Cf3 Cc6 3.Ac4 Ac5), con negras. node scripts/guides/piano.mjs
import { maker } from './maker.mjs'
import { beforeItalian } from './antes.mjs'
const api = maker([
  ['K', 'C Nc3 Nxe4'],
  ['C', 'X d4 exd4 cxd4 Bb4+'],
  ['E', 'X d4 exd4 e5 d5'],
  ['X', 'T c3 Nf6'],
  ['Q', 'T d3 Nf6'],
  ['W', 'T O-O Nf6'],
  ['Z', 'T Nc3 Nf6'],
  ['T', 'e4 e5 Nf3 Nc6 Bc4 Bc5'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── 4.c3 y 5.d4 ──
S('principal', 1, 'c3', 'El Giuoco Piano, de principio a fin', 'The Giuoco Piano, from start to finish', '', [
  ['e4', 'Ocupa el centro.', 'They take the centre.'],
  ['e5', 'Tú también.', 'So do you.', 'e5d4'],
  ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
  ['Nc6', 'Lo defiendes sacando pieza.', 'You defend it with a new piece.', 'c6e5'],
  ['Bc4', 'La Italiana: apunta a {f7}.', 'The Italian: it aims at {f7}.', 'c4f7'],
  ['Bc5', 'Lo mismo que él: tu alfil apunta a {f2}.', 'The same as they did: your bishop aims at {f2}.', 'c5f2'],
  ['c3', 'Prepara {d4} para echar a tu alfil.', 'They prepare {d4} to kick your bishop.', 'c3d4'],
  ['Nf6', 'No lo esperes: ataca {e4}.', 'Do not wait for it: hit {e4}.', 'f6e4'],
  ['d4', 'Ocupa el centro.', 'They take the centre.', 'd4c5'],
  ['exd4', 'Tomas.', 'You take.'],
  ['cxd4', 'Retoma. Parece un centro fuerte.', 'They take back. The centre looks strong.', 'd4c5'],
  ['Bb4+', 'Jaque: tu alfil escapa sin perder turno.', 'Check: your bishop escapes without losing a move.', 'b4e1'],
  ['Bd2', 'Tapa.', 'They block.', 'd2b4'],
  ['Bxd2+', 'Cambias.', 'You trade.'],
  'Nbxd2',
  ['d5', 'Y ahora rompes su centro.', 'And now you break the centre.', 'd5e4'],
  ['exd5', 'Toma.', 'They take.'],
  ['Nxd5', 'Tu caballo manda en el centro. Su peón de {d4} se queda solo.', 'Your knight rules the centre. Their {d4} pawn is left alone.'],
  'O-O',
  ['O-O', 'Rey a salvo. Ahora, a presionar {d4}.', 'King safe. Now put pressure on {d4}.', 'c6d4'],
])
S('c-qb3', 1, 'c3', '{d4} y la dama a {b3}', '{d4} and the queen to {b3}', 'C Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5', [
  ['Qb3', 'Alfil y dama contra {d5}.', 'Bishop and queen against {d5}.', 'c4d5'],
  ['Nce7', 'Un caballo defiende al otro.', 'One knight defends the other.', 'e7d5'],
])
S('c-qe2', 3, 'c3', '{d4} y jaque con la dama', '{d4} and a queen check', 'C Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5', [
  ['Qe2+', 'Jaque por la columna abierta.', 'A check on the open file.', 'e2e8'],
  ['Nce7', 'Tapas y defiendes {d5}. Luego, enroque.', 'You block and defend {d5}. Castling comes next.', 'e7d5'],
])
S('c-bd2-qxd2', 2, 'c3', '{d4}, y retoma en {d2} con la dama', '{d4}, and the queen takes back on {d2}', 'C Bd2 Bxd2+', [
  ['Qxd2', 'Retoma con la dama y suelta {e4}.', 'The queen takes back and drops {e4}.', 'd2d4'],
  ['Nxe4', 'Peón, y atacas la dama.', 'A pawn, and you hit the queen.', 'e4d2'],
])
S('c-nc3', 1, 'c3', '{d4} y tapa con {Nc3}', '{d4} and {Nc3} blocks', 'C', [
  ['Nc3', 'Lo más jugado: ofrece {e4}.', 'The most common reply: they offer {e4}.', 'c3e4'],
  ['Nxe4', 'Acéptalo: su caballo está clavado.', 'Accept it: their knight is pinned.', 'e4c3'],
  ['O-O', 'Quita la clavada y busca ataque.', 'They break the pin and look for an attack.'],
  ['Bxc3', 'Comes con el alfil: tu caballo sigue en el centro.', 'You take with the bishop: your knight stays in the centre.'],
  ['bxc3', 'Retoma.', 'They take back.'],
  ['d5', 'Sostienes el caballo y atacas el alfil. Peón de más.', 'You support the knight and hit the bishop. A pawn up.', 'd5c4'],
])
S('k-d5', 2, 'c3', '{Nc3} y el ataque Møller: {d5}', '{Nc3} and the Møller Attack: {d5}', 'K O-O Bxc3', [
  ['d5', 'El ataque Møller: no retoma, ataca {c6}.', 'The Møller Attack: instead of taking back, they hit {c6}.', 'd5c6'],
  ['Bf6', 'Tu alfil se queda y cuida al rey.', 'Your bishop stays and looks after the king.'],
  ['Re1', 'Va a por tu caballo.', 'They go for your knight.', 'e1e4'],
  ['Ne7', 'Dejas caer {e4}, pero tapas la columna.', 'You let {e4} go but block the file.'],
  ['Rxe4', 'Recupera la pieza.', 'They win the piece back.'],
  ['d6', 'Peón de más y sales con {Bf5} o el enroque.', 'A pawn up, and you get out with {Bf5} or castling.'],
])
S('k-d5-dxc6', 3, 'c3', '{Nc3}, {d5} y come en {c6}', '{Nc3}, {d5} and takes on {c6}', 'K O-O Bxc3 d5 Bf6', [
  ['dxc6', 'Se lleva el caballo.', 'They take the knight.'],
  ['bxc6', 'Retomas y preparas {d5}. Llevas dos peones de más.', 'You take back and prepare {d5}. You are two pawns up.', 'c6d5'],
])
S('k-qe2', 2, 'c3', '{Nc3} y clava con la dama: error', '{Nc3} and the queen pins: a mistake', 'K', [
  ['Qe2', 'Clava tu caballo al rey.', 'They pin your knight to the king.', 'e2e4'],
  ['d5', 'Lo sostienes y atacas el alfil.', 'You support it and hit the bishop.', 'd5c4'],
], bad)
S('k-qc2', 3, 'c3', '{Nc3} y ataca con {Qc2}', '{Nc3} and {Qc2} attacks', 'K', [
  ['Qc2', 'Ataca el caballo.', 'They hit the knight.', 'c2e4'],
  ['d5', 'La de siempre: sostener atacando.', 'The usual one: support with a threat.', 'd5c4'],
])
S('k-qd3', 3, 'c3', '{Nc3} y ataca con {Qd3}', '{Nc3} and {Qd3} attacks', 'K', [
  ['Qd3', 'Otra dama contra {e4}.', 'Another queen move against {e4}.', 'd3e4'],
  ['d5', 'Mismo remedio.', 'The same cure.', 'd5c4'],
])
S('k-bd2', 2, 'c3', '{Nc3} y quita la clavada con {Bd2}: error', '{Nc3} and {Bd2} breaks the pin: a mistake', 'K', [
  ['Bd2', 'Quita la clavada, pero el peón ya es tuyo.', 'They break the pin, but the pawn is already yours.'],
  ['Nxd2', 'Cambias el alfil.', 'You trade the bishop.'],
  'Qxd2',
  ['O-O', 'Rey a salvo y peón de más. Luego, {d5}.', 'King safe and a pawn up. Next, {d5}.'],
], bad)
S('k-bxf7', 3, 'c3', '{Nc3} y da el alfil en {f7}: error', '{Nc3} and gives the bishop on {f7}: a mistake', 'K', [
  ['Bxf7+', 'Busca recuperar en {e4}, pero su caballo está clavado.', 'They hope to win {e4} back, but their knight is pinned.', 'f7e8'],
  ['Kxf7', 'Tómalo.', 'Take it.'],
], bad)
S('c-nbd2', 1, 'c3', '{d4} y tapa con {Nbd2}', '{d4} and {Nbd2} blocks', 'C', [
  ['Nbd2', 'Tapa y defiende {e4}… pero está clavado.', 'It blocks and defends {e4}, but it is pinned.', 'd2e4'],
  ['Nxe4', 'Un clavado no defiende: peón.', 'A pinned piece does not defend: you win a pawn.', 'e4d2'],
  ['d5', 'Ataca el otro caballo.', 'They hit the other knight.', 'd5c6'],
  ['Nxd2', 'Primero cambias.', 'First you trade.'],
  'Bxd2',
  ['Bxd2+', 'Otro cambio, con jaque.', 'Another trade, with check.'],
  'Qxd2',
  ['Ne7', 'Y ahora sí, retiras el caballo. Peón de más.', 'And now you move the knight. A pawn up.'],
])
S('c-nbd2-oo', 2, 'c3', '{d4}, {Nbd2} y enroca', '{d4}, {Nbd2} and castles', 'C Nbd2 Nxe4', [
  ['O-O', 'Quita la clavada.', 'They break the pin.'],
  ['Nxd2', 'Cambias: peón de más.', 'You trade: a pawn up.'],
])
S('c-nbd2-qe2', 3, 'c3', '{d4}, {Nbd2} y clava con la dama', '{d4}, {Nbd2} and the queen pins', 'C Nbd2 Nxe4', [
  ['Qe2', 'Clava tu caballo.', 'They pin your knight.', 'e2e4'],
  ['d5', 'Sostener atacando.', 'Support with a threat.', 'd5c4'],
])
S('c-kf1', 3, 'c3', '{d4} y mueve el rey', '{d4} and moves the king', 'C', [
  ['Kf1', 'Aparta el rey y ya no enroca.', 'The king steps aside and can no longer castle.'],
  ['d5', 'Rompes el centro mientras su rey estorba a la torre.', 'You break the centre while their king blocks the rook.', 'd5c4'],
])
S('d4-e5', 1, 'c3', '{d4} y avanza {e5}', '{d4} and the {e5} push', 'X d4 exd4', [
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
  ['d5', 'No huyas: ataca su alfil.', 'Do not run: hit the bishop.', 'd5c4'],
  ['Bb5', 'Lo salva y clava.', 'They save it and pin.', 'b5c6'],
  ['Ne4', 'Tu caballo, al centro.', 'Your knight goes to the centre.', 'e4f2'],
  ['cxd4', 'Recupera el peón y ataca tu alfil.', 'They win the pawn back and hit your bishop.', 'd4c5'],
  ['Bb6', 'Un paso atrás: sigues mirando a {d4}.', 'One step back: you still eye {d4}.', 'b6d4'],
])
S('e5-exf6', 1, 'c3', '{d4}, {e5} y come el caballo', '{d4}, {e5} and takes the knight', 'E', [
  ['exf6', 'Se lleva el caballo.', 'They take the knight.', 'f6g7'],
  ['dxc4', 'Tú, el alfil. Peón de más.', 'You take the bishop. A pawn up.'],
])
S('e5-be2', 2, 'c3', '{d4}, {e5} y el alfil a {e2}', '{d4}, {e5} and the bishop to {e2}', 'E', [
  ['Be2', 'Guarda el alfil.', 'They tuck the bishop away.'],
  ['Ne4', 'Tu caballo, a su sitio.', 'Your knight goes to its square.', 'e4f2'],
])
S('e5-bb3', 3, 'c3', '{d4}, {e5} y el alfil a {b3}', '{d4}, {e5} and the bishop to {b3}', 'E', [
  ['Bb3', 'Sigue mirando a {d5}.', 'It still eyes {d5}.', 'b3d5'],
  ['Ne4', 'El mismo salto.', 'The same jump.', 'e4f2'],
])
S('e5-nxd4', 2, 'c3', '{d4}, {e5} y retoma con el caballo', '{d4}, {e5} and the knight takes back', 'E Bb5 Ne4', [
  ['Nxd4', 'Dos piezas contra {c6}.', 'Two pieces against {c6}.', 'd4c6'],
  ['O-O', 'Enrocas: si come en {c6}, abre líneas para ti.', 'You castle: taking on {c6} only opens lines for you.'],
])
S('e5-bxc6', 3, 'c3', '{d4}, {e5} y cambia en {c6}', '{d4}, {e5} and trades on {c6}', 'E Bb5 Ne4', [
  ['Bxc6+', 'Cambia con jaque.', 'They trade with check.', 'c6e8'],
  ['bxc6', 'Retomas y tienes los dos alfiles.', 'You take back and have both bishops.', 'c6d5'],
])
S('d4-oo', 2, 'c3', '{d4} y enroca', '{d4} and castles', 'X d4 exd4', [
  ['O-O', 'Deja el peón para más tarde.', 'They leave the pawn for later.'],
  ['Nxe4', 'Te comes el centro.', 'You take the centre.', 'e4f2'],
])
S('d4-ng5', 3, 'c3', '{c3}, {d4} y salta a {g5}: error', '{c3}, {d4} and a jump to {g5}: a mistake', 'X d4 exd4', [
  ['Ng5', 'Dos piezas contra {f7}.', 'Two pieces against {f7}.', 'g5f7'],
  ['d5', 'Cortas el camino del alfil.', 'You cut the bishop off.', 'd5c4'],
], bad)
S('d4-nxd4', 3, 'c3', '{d4} y retoma con el caballo: error', '{d4} and the knight takes back: a mistake', 'X d4 exd4', [
  ['Nxd4', 'Olvida {e4}.', 'They forget {e4}.', 'd4c6'],
  ['Nxe4', 'Peón gratis.', 'A free pawn.', 'e4f2'],
], bad)

// ── 4.c3 tranquilo ──
S('c3-d3', 1, 'd3', '{c3} y {d3}: la tranquila', '{c3} and {d3}: the quiet one', 'X', [
  ['d3', 'Defiende {e4} con calma.', 'They calmly defend {e4}.', 'd3e4'],
  ['d6', 'Tú, {e5}.', 'You defend {e5}.', 'd6e5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['O-O', 'El tuyo también.', 'Yours too.'],
  ['Re1', 'Más apoyo para {e4}.', 'More support for {e4}.', 'e1e4'],
  ['a6', 'Una casa para tu alfil en {a7}, por si llega {d4}.', 'A home for your bishop on {a7}, in case {d4} comes.'],
  ['h3', 'Cuida {g4}.', 'They guard {g4}.', 'h3g4'],
  ['Ba7', 'Guardado y mirando a {f2}.', 'Tucked away, still eyeing {f2}.', 'a7f2'],
])
S('c3-d3-b4', 2, 'd3', '{c3}, {d3} y echa a tu alfil', '{c3}, {d3} and kicks your bishop', 'X d3 d6', [
  ['b4', 'Echa a tu alfil.', 'They kick your bishop.', 'b4c5'],
  ['Bb6', 'Un paso atrás. No pierdes nada.', 'One step back. You lose nothing.', 'b6f2'],
])
S('c3-d3-bg5', 2, 'd3', '{c3}, {d3} y clava', '{c3}, {d3} and pins', 'X d3 d6', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['h6', 'Le preguntas enseguida.', 'You ask the question at once.', 'h6g5'],
])
S('c3-d3-h3', 3, 'd3', '{c3}, {d3} y {h3}', '{c3}, {d3} and {h3}', 'X d3 d6', [
  ['h3', 'No deja entrar nada en {g4}.', 'Nothing gets to {g4}.', 'h3g4'],
  ['O-O', 'Rey a salvo, y {a6} después.', 'King safe, with {a6} next.'],
])
S('c3-d3-ng5', 2, 'd3', '{c3}, {d3} y salta a {g5}', '{c3}, {d3} and a jump to {g5}', 'X d3 d6', [
  ['Ng5', 'Mira a {f7}.', 'It eyes {f7}.', 'g5f7'],
  ['O-O', 'Enrocas: la torre defiende.', 'You castle: the rook defends.', 'f8f7'],
])
S('c3-oo', 1, 'c3', '{c3} y enroca', '{c3} and castles', 'X', [
  ['O-O', 'Nadie defiende {e4}.', 'Nobody defends {e4}.'],
  ['Nxe4', 'Tómalo.', 'Take it.', 'e4f2'],
  ['d4', 'Abre el centro.', 'They open the centre.', 'd4c5'],
  ['d5', 'Sostienes el caballo y atacas el alfil.', 'You support the knight and hit the bishop.', 'd5c4'],
])
S('c3-oo-re1', 2, 'c3', '{c3}, enroca y la torre a {e1}: error', '{c3}, castles and the rook to {e1}: a mistake', 'X O-O Nxe4', [
  ['Re1', 'La torre ataca… y deja solo a {f2}.', 'The rook attacks, and leaves {f2} alone.', 'e1e4'],
  ['Bxf2+', 'Jaque, y atacas la torre: tu caballo defiende al alfil.', 'Check, and you hit the rook: your knight defends the bishop.', 'f2e1'],
], bad)
S('c3-oo-d3', 2, 'c3', '{c3}, enroca y echa al caballo', '{c3}, castles and kicks the knight', 'X O-O Nxe4', [
  ['d3', 'Ataca el caballo.', 'They hit the knight.', 'd3e4'],
  ['Nf6', 'Vuelves con tu peón.', 'You go back with your pawn.'],
])
S('c3-oo-qe2', 3, 'c3', '{c3}, enroca y ataca con la dama', '{c3}, castles and attacks with the queen', 'X O-O Nxe4', [
  ['Qe2', 'La dama ataca {e4}.', 'The queen hits {e4}.', 'e2e4'],
  ['d5', 'El remedio de siempre.', 'The usual cure.', 'd5c4'],
])
S('c3-ng5', 1, 'c3', '{c3} y salta a {g5}', '{c3} and a jump to {g5}', 'X', [
  ['Ng5', 'Dos piezas contra {f7}.', 'Two pieces against {f7}.', 'g5f7'],
  ['O-O', 'Con tu alfil ya fuera puedes enrocar: la torre defiende {f7}.', 'Your bishop is out, so you can castle: the rook defends {f7}.', 'f8f7'],
  ['Nxf7', 'Come igual, y es un error.', 'They take anyway, and it is a mistake.'],
  ['Rxf7', 'Tomas.', 'You take.'],
  'Bxf7+',
  ['Kxf7', 'Dos piezas por torre y peón: ganas tú.', 'Two pieces for a rook and a pawn: you come out ahead.'],
], { mistake: 2 })
S('c3-b4', 2, 'c3', '{c3} y echa a tu alfil con {b4}', '{c3} and kicks your bishop with {b4}', 'X', [
  ['b4', 'Echa a tu alfil.', 'They kick your bishop.', 'b4c5'],
  ['Bb6', 'Sigues mirando a {f2}, y {e4} no tiene defensa.', 'You still eye {f2}, and {e4} is undefended.', 'b6f2'],
])
S('c3-qe2', 3, 'c3', '{c3} y {Qe2}', '{c3} and {Qe2}', 'X', [
  ['Qe2', 'Defiende {e4} con la dama.', 'The queen defends {e4}.', 'e2e4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('c3-qb3', 3, 'c3', '{c3} y {Qb3}: error', '{c3} and {Qb3}: a mistake', 'X', [
  ['Qb3', 'Dama y alfil contra {f7}.', 'Queen and bishop against {f7}.', 'c4f7'],
  ['O-O', 'Enrocas y {f7} queda defendido. Luego, {Na5}: ataca a los dos.', 'You castle and {f7} is defended. Next, {Na5} hits them both.', 'f8f7'],
], bad)
S('c3-h3', 3, 'c3', '{c3} y {h3}: error', '{c3} and {h3}: a mistake', 'X', [
  ['h3', 'Olvida {e4}.', 'They forget {e4}.'],
  ['Nxe4', 'Peón, y miras a {f2}.', 'A pawn, and you eye {f2}.', 'e4f2'],
], bad)
S('c3-nxe5', 3, 'c3', '{c3} y come en {e5}: error', '{c3} and takes on {e5}: a mistake', 'X', [
  ['Nxe5', 'Da el caballo por un peón.', 'They give the knight for a pawn.', 'e5f7'],
  ['Nxe5', 'Pieza de más, y su alfil cuelga.', 'A piece up, and their bishop hangs.', 'e5c4'],
], bad)

// ── 4.d3 ──
S('d3-oo', 1, 'd3', '{d3} y enroca', '{d3} and castles', 'T', [
  ['d3', 'Tranquilo.', 'Quiet.', 'd3e4'],
  ['Nf6', 'Tu caballo, a su sitio.', 'Your knight goes to its square.', 'f6e4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['d6', 'Defiendes {e5} y abres paso al otro alfil.', 'You defend {e5} and open the way for the other bishop.', 'd6e5'],
  ['h3', 'Cuida {g4}.', 'They guard {g4}.', 'h3g4'],
  ['O-O', 'Y tú también, a salvo.', 'And you are safe too.'],
])
S('d3-oo-bg5', 1, 'd3', '{d3}, enroca y clava', '{d3}, castles and pins', 'Q O-O d6', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['h6', 'Pregúntale.', 'Ask the question.', 'h6g5'],
  ['Bh4', 'Mantiene la clavada.', 'They keep the pin.', 'h4f6'],
  ['g5', 'Él ya enrocó y tú no: puedes echarlo.', 'They have castled and you have not: you can kick it.', 'g5h4'],
])
S('d3-oo-nc3', 1, 'd3', '{d3}, enroca y {Nc3}', '{d3}, castles and {Nc3}', 'Q O-O d6', [
  ['Nc3', 'Su alfil se queda sin salida.', 'Their bishop is left without a way out.', 'c3d5'],
  ['Na5', 'A por él: lo cambias por un caballo.', 'Go for it: you trade it for a knight.', 'a5c4'],
])
S('d3-oo-ng5', 2, 'd3', '{d3}, enroca y salta a {g5}', '{d3}, castles and jumps to {g5}', 'Q O-O d6', [
  ['Ng5', 'A por {f7}.', 'Going for {f7}.', 'g5f7'],
  ['O-O', 'Enrocas y ya está defendido.', 'You castle and it is defended.', 'f8f7'],
])
S('d3-bg5', 1, 'd3', '{d3} y clava', '{d3} and pins', 'Q', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['h6', 'Que decida ya.', 'Make them decide now.', 'h6g5'],
  ['Bh4', 'Se queda.', 'It stays.', 'h4f6'],
  ['d6', 'Sigues. {g5} lo echará cuando haga falta.', 'You carry on. {g5} will kick it when needed.', 'd6e5'],
])
S('d3-bg5-bxf6', 2, 'd3', '{d3}, clava y cambia', '{d3}, pins and trades', 'Q Bg5 h6', [
  ['Bxf6', 'Te da el alfil.', 'They give you the bishop.'],
  ['Qxf6', 'Tu dama sale y tienes los dos alfiles.', 'Your queen comes out and you have both bishops.', 'f6f3'],
])
S('d3-ng5', 1, 'd3', '{d3} y salta a {g5}', '{d3} and a jump to {g5}', 'Q', [
  ['Ng5', 'Dos piezas contra {f7}.', 'Two pieces against {f7}.', 'g5f7'],
  ['O-O', 'Torre y rey defienden {f7}.', 'Rook and king defend {f7}.', 'f8f7'],
  ['Nxf7', 'Come: error.', 'They take: a mistake.'],
  ['Rxf7', 'Tomas.', 'You take.'],
  'Bxf7+',
  ['Kxf7', 'Él se queda sin piezas en juego. Tú, con dos por una torre.', 'They have no pieces left in play. You have two for a rook.'],
], { mistake: 2 })
S('d3-ng5-oo', 2, 'd3', '{d3}, salta a {g5} y enroca', '{d3}, jumps to {g5} and castles', 'Q Ng5 O-O', [
  ['O-O', 'No come todavía.', 'They do not take yet.'],
  ['d5', 'Cortas al alfil y abres el tuyo.', 'You cut the bishop off and open yours.', 'd5c4'],
])
S('d3-ng5-nc3', 3, 'd3', '{d3}, salta a {g5} y {Nc3}', '{d3}, jumps to {g5} and {Nc3}', 'Q Ng5 O-O', [
  ['Nc3', 'Cuida {d5}.', 'They guard {d5}.', 'c3d5'],
  ['Na5', 'Pues a por el alfil.', 'Then go for the bishop.', 'a5c4'],
])
S('d3-ng5-qf3', 3, 'd3', '{d3}, salta a {g5} y {Qf3}: error', '{d3}, jumps to {g5} and {Qf3}: a mistake', 'Q Ng5 O-O', [
  ['Qf3', 'Trae la dama.', 'They bring the queen.', 'f3f6'],
  ['h6', 'Echas al caballo. {Nd4} también amenaza.', 'You kick the knight. {Nd4} is a threat too.', 'h6g5'],
], bad)
S('d3-be3', 2, 'd3', '{d3} y ofrece alfiles', '{d3} and offers bishops', 'Q', [
  ['Be3', 'Ofrece cambiar alfiles.', 'They offer to trade bishops.', 'e3c5'],
  ['Bxe3', 'Aceptas: le doblas los peones.', 'You accept: it doubles their pawns.'],
  'fxe3',
  ['d6', 'Y a enrocar.', 'And castling is next.', 'd6e5'],
])
S('d3-nc3', 1, 'd3', '{d3} y {Nc3}', '{d3} and {Nc3}', 'Q', [
  ['Nc3', 'Saca pieza.', 'They develop.', 'c3d5'],
  ['d6', 'Tu peón, a su sitio.', 'Your pawn goes to its place.', 'd6e5'],
  ['h3', 'Cuida {g4}.', 'They guard {g4}.', 'h3g4'],
  ['Na5', 'Con el caballo en {c3}, su alfil no puede escapar: a por él.', 'With the knight on {c3}, their bishop cannot escape: go for it.', 'a5c4'],
])
S('d3-nc3-bg5', 2, 'd3', '{d3}, {Nc3} y clava', '{d3}, {Nc3} and pins', 'Q Nc3 d6', [
  ['Bg5', 'Clava tu caballo.', 'They pin your knight.', 'g5f6'],
  ['h6', 'La pregunta de siempre.', 'The usual question.', 'h6g5'],
])
S('d3-nc3-ng5', 2, 'd3', '{d3}, {Nc3} y salta a {g5}', '{d3}, {Nc3} and a jump to {g5}', 'Q Nc3 d6', [
  ['Ng5', '{f7} otra vez.', '{f7} once more.', 'g5f7'],
  ['O-O', 'Enroque y resuelto.', 'Castle, and it is solved.', 'f8f7'],
])
S('d3-nc3-be3', 2, 'd3', '{d3}, {Nc3} y ofrece alfiles', '{d3}, {Nc3} and offers bishops', 'Q Nc3 d6', [
  ['Be3', 'Ofrece cambiar alfiles.', 'They offer to trade bishops.', 'e3c5'],
  ['Bxe3', 'Aceptas: le doblas los peones.', 'You accept: it doubles their pawns.'],
  'fxe3',
  ['Na5', 'Y ahora, a por el otro alfil.', 'And now, go for the other bishop.', 'a5c4'],
])
S('d3-nc3-na4', 3, 'd3', '{d3}, {Nc3} y va a por tu alfil', '{d3}, {Nc3} and goes for your bishop', 'Q Nc3 d6', [
  ['Na4', 'Quiere tu alfil.', 'They want your bishop.', 'a4c5'],
  ['Bb6', 'Si lo cambia, abre la columna para tu torre.', 'If they trade it, your rook gets an open file.', 'b6f2'],
])
S('d3-h3', 2, 'd3', '{d3} y {h3}', '{d3} and {h3}', 'Q', [
  ['h3', 'Un turno para cuidar {g4}.', 'A move spent guarding {g4}.', 'h3g4'],
  ['d6', 'Lo mismo de siempre.', 'The same as always.', 'd6e5'],
])
S('d3-a3', 3, 'd3', '{d3} y {a3}', '{d3} and {a3}', 'Q', [
  ['a3', 'Una casa para el alfil en {a2}.', 'A home for the bishop on {a2}.'],
  ['d6', 'Sigues con tu plan.', 'You go on with your plan.', 'd6e5'],
])
S('d3-b4', 3, 'd3', '{d3} y regala {b4}: error', '{d3} and gives {b4} away: a mistake', 'Q', [
  ['b4', 'Regala un peón.', 'They give a pawn away.', 'b4c5'],
  ['Bxb4+', 'Con jaque.', 'With check.', 'b4e1'],
], bad)

// ── 4.O-O ──
S('oo-d3', 1, 'oo', 'Enroca y {d3}', 'Castles and {d3}', 'T', [
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  ['d3', 'Lo defiende.', 'They defend it.', 'd3e4'],
  ['d6', 'La misma posición que con {d3} antes.', 'The same position as with {d3} first.', 'd6e5'],
  ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
  ['O-O', 'Rey a salvo, y {a6} después.', 'King safe, with {a6} next.'],
])
S('oo-nc3', 1, 'oo', 'Enroca y {Nc3}', 'Castles and {Nc3}', 'W', [
  ['Nc3', 'Defiende {e4}.', 'They defend {e4}.', 'c3e4'],
  ['d6', 'Defiendes {e5}.', 'You defend {e5}.', 'd6e5'],
  ['h3', 'Cuida {g4}.', 'They guard {g4}.', 'h3g4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('oo-re1', 1, 'oo', 'Enroca y la torre a {e1}', 'Castles and the rook to {e1}', 'W', [
  ['Re1', 'Defiende {e4}, pero {f2} pierde a su torre.', 'It defends {e4}, but {f2} loses its rook.', 'e1e4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
  ['Nxe4', '¡Se puede! Si toma la torre, {d5} ataca a torre y alfil.', 'You can! If the rook takes, {d5} hits rook and bishop.', 'e4f2'],
])
S('oo-re1-h3', 3, 'oo', 'Enroca, torre a {e1} y {h3}', 'Castles, rook to {e1} and {h3}', 'W Re1 O-O', [
  ['h3', 'Un turno perdido.', 'A wasted move.', 'h3g4'],
  ['Nxe4', 'El mismo truco.', 'The same trick.', 'e4f2'],
  ['Rxe4', 'Toma.', 'They take.'],
  ['d5', 'La horquilla: torre y alfil.', 'The fork: rook and bishop.', 'd5e4'],
])
S('oo-re1-d3', 2, 'oo', 'Enroca, torre a {e1} y {d3}', 'Castles, rook to {e1} and {d3}', 'W Re1 O-O', [
  ['d3', 'Refuerza {e4}.', 'They support {e4}.', 'd3e4'],
  ['d6', 'Vuelves a lo conocido.', 'Back to what you know.', 'd6e5'],
])
S('oo-ng5', 1, 'oo', 'Enroca y salta a {g5}', 'Castles and jumps to {g5}', 'W', [
  ['Ng5', 'A por {f7}.', 'Going for {f7}.', 'g5f7'],
  ['O-O', 'Defendido.', 'Defended.', 'f8f7'],
  ['Nxf7', 'Come: error.', 'They take: a mistake.'],
  ['Rxf7', 'Tomas.', 'You take.'],
  'Bxf7+',
  ['Kxf7', 'Dos piezas por una torre.', 'Two pieces for a rook.'],
], { mistake: 2 })
S('oo-d4', 1, 'oo', 'Enroca y abre con {d4}', 'Castles and opens with {d4}', 'W', [
  ['d4', 'Ofrece un peón sin prepararlo.', 'They offer a pawn without preparing it.', 'd4c5'],
  ['Bxd4', 'Sin {c3} detrás, tomas con el alfil.', 'With no {c3} behind it, you take with the bishop.', 'd4f2'],
  ['Nxd4', 'Cambia.', 'They trade.'],
  ['Nxd4', 'Tu caballo manda en el centro, con un peón más.', 'Your knight rules the centre, and you are a pawn up.'],
])
S('oo-d4-c3', 2, 'oo', 'Enroca, {d4} y echa a tu alfil: error', 'Castles, {d4} and kicks your bishop: a mistake', 'W d4 Bxd4', [
  ['c3', 'Echa a tu alfil.', 'They kick your bishop.', 'c3d4'],
  ['Bb6', 'A casa, con el peón.', 'Home, with the pawn.', 'b6f2'],
], bad)
S('oo-d4-bg5', 3, 'oo', 'Enroca, {d4} y clava: error', 'Castles, {d4} and pins: a mistake', 'W d4 Bxd4', [
  ['Bg5', 'Clava y olvida {b2}.', 'They pin and forget {b2}.', 'g5f6'],
  ['Bxb2', 'Otro peón, y la torre atacada.', 'Another pawn, and the rook is hit.', 'b2a1'],
], bad)
S('oo-h3', 3, 'oo', 'Enroca y {h3}', 'Castles and {h3}', 'W', [
  ['h3', 'Olvida {e4}.', 'They forget {e4}.', 'h3g4'],
  ['Nxe4', 'Peón, y {f2} a la vista.', 'A pawn, with {f2} in sight.', 'e4f2'],
])
S('oo-b4', 3, 'oo', 'Enroca y ofrece {b4}', 'Castles and offers {b4}', 'W', [
  ['b4', 'Como el gambito Evans, pero más tarde.', 'Like the Evans Gambit, only later.', 'b4c5'],
  ['Bxb4', 'Tómalo. Sigue en «Contra el Evans».', 'Take it. It goes on in “Against the Evans Gambit”.'],
])

// ── 4.Nc3 ──
S('nc3-d3', 1, 'nc3', '{Nc3} y {d3}', '{Nc3} and {d3}', 'T', [
  ['Nc3', 'Defiende {e4}.', 'They defend {e4}.', 'c3e4'],
  ['Nf6', 'Los cuatro caballos fuera.', 'All four knights are out.', 'f6e4'],
  ['d3', 'Abre paso a su otro alfil.', 'They open the way for the other bishop.', 'd3e4'],
  ['d6', 'Tú, igual.', 'You do the same.', 'd6e5'],
  'O-O',
  ['Na5', 'Su alfil no puede escapar: {c3} está ocupado.', 'Their bishop cannot escape: {c3} is taken.', 'a5c4'],
])
S('nc3-oo', 2, 'nc3', '{Nc3} y enroca', '{Nc3} and castles', 'Z', [
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['d6', 'Tu peón, como siempre.', 'Your pawn, as always.', 'd6e5'],
])
S('nc3-ng5', 1, 'nc3', '{Nc3} y salta a {g5}', '{Nc3} and a jump to {g5}', 'Z', [
  ['Ng5', 'Otra vez {f7}.', '{f7} again.', 'g5f7'],
  ['O-O', 'La respuesta no cambia.', 'The answer does not change.', 'f8f7'],
])
S('nc3-h3', 2, 'nc3', '{Nc3} y {h3}', '{Nc3} and {h3}', 'Z', [
  ['h3', 'Cuida {g4}.', 'They guard {g4}.', 'h3g4'],
  ['d6', 'Tus jugadas de siempre.', 'Your usual moves.', 'd6e5'],
])
S('nc3-a3', 3, 'nc3', '{Nc3} y {a3}', '{Nc3} and {a3}', 'Z', [
  ['a3', 'Guarda una casilla para el alfil.', 'They keep a square for the bishop.'],
  ['d6', 'Nada cambia.', 'Nothing changes.', 'd6e5'],
])
S('nc3-nd5', 3, 'nc3', '{Nc3} y salta a {d5}', '{Nc3} and a jump to {d5}', 'Z', [
  ['Nd5', 'Salta demasiado pronto.', 'It jumps too soon.', 'd5f6'],
  ['O-O', 'Enrocas. {Nxd5} vendrá después.', 'You castle. {Nxd5} comes later.'],
])

// ── Otras ──
S('d4', 1, 'otras', 'Abre con {d4} sin prepararlo', 'Opens with {d4} without preparing it', 'T', [
  ['d4', 'Ataca {c5} y {e5}.', 'They hit {c5} and {e5}.', 'd4c5'],
  ['Bxd4', 'Tomas con el alfil: aquí no hay {c3} que valga.', 'You take with the bishop: {c3} comes too late.', 'd4f2'],
  ['Nxd4', 'Cambia.', 'They trade.'],
  ['Nxd4', 'Peón de más y caballo en el centro.', 'A pawn up, with a knight in the centre.'],
])
S('d4-c3', 2, 'otras', '{d4} y echa a tu alfil: error', '{d4} and kicks your bishop: a mistake', 'T d4 Bxd4', [
  ['c3', 'Lo echa.', 'They kick it.', 'c3d4'],
  ['Bb6', 'Te vas con el peón.', 'You leave with the pawn.', 'b6f2'],
], bad)
S('d4-enroque', 2, 'otras', '{d4} y enroca sin recuperar', '{d4} and castles without taking back', 'T d4 Bxd4', [
  ['O-O', 'Da el peón.', 'They give the pawn.'],
  ['Nf6', 'Sacas pieza y atacas {e4}.', 'You develop and hit {e4}.', 'f6e4'],
])
S('evans', 1, 'otras', 'El gambito Evans: {b4}', 'The Evans Gambit: {b4}', 'T', [
  ['b4', 'El gambito Evans: un peón para ganar tiempo.', 'The Evans Gambit: a pawn to gain time.', 'b4c5'],
  ['Bxb4', 'Acéptalo.', 'Accept it.'],
  ['c3', 'Echa a tu alfil.', 'They kick your bishop.', 'c3b4'],
  ['Ba5', 'Desde aquí estorba a {c3}. Sigue en «Contra el Evans».', 'From here it bothers {c3}. It goes on in “Against the Evans Gambit”.', 'a5c3'],
])
S('ng5', 1, 'otras', 'Salta a {g5} y lo regala: error', 'Jumps to {g5} and gives it away: a mistake', 'T', [
  ['Ng5', 'Aquí tu caballo aún no tapa a la dama.', 'Your knight is not blocking your queen yet.', 'g5f7'],
  ['Qxg5', 'Caballo gratis. Míralo siempre.', 'A free knight. Always look for it.'],
  ['d4', 'Ataca tu dama y tu alfil a la vez.', 'They hit your queen and bishop at once.', 'd4c5'],
  ['Qxg2', 'No pasa nada: atacas la torre.', 'No problem: you hit the rook.', 'g2h1'],
], bad)
S('bxf7', 1, 'otras', 'Come en {f7} de golpe: error', 'Takes on {f7} at once: a mistake', 'T', [
  ['Bxf7+', 'Da el alfil para sacar a tu rey.', 'They give the bishop to drag your king out.', 'f7e8'],
  ['Kxf7', 'Tómalo.', 'Take it.'],
  ['Nxe5+', 'Y ahora el caballo.', 'And now the knight.', 'e5f7'],
  ['Nxe5', 'También. Dos piezas por dos peones.', 'That too. Two pieces for two pawns.'],
  ['Qh5+', 'Jaque, y ataca {e5}.', 'Check, hitting {e5}.', 'h5e5'],
  ['Ng6', 'Tapas con el caballo. Aunque caiga el alfil, ganas tú.', 'Your knight blocks. Even if the bishop falls, you are winning.', { cost: 102 }],
], bad)
S('bxf7-ng5', 2, 'otras', 'Come en {f7} y salta a {g5}', 'Takes on {f7} and jumps to {g5}', 'T Bxf7+ Kxf7', [
  ['Ng5+', 'Jaque… y tu dama lo ve.', 'Check, but your queen sees it.', 'g5f7'],
  ['Qxg5', 'Dos piezas de más.', 'Two pieces up.'],
])
S('nxe5', 3, 'otras', 'Come en {e5}: error', 'Takes on {e5}: a mistake', 'T', [
  ['Nxe5', 'Da el caballo para jugar {d4}.', 'They give the knight to play {d4}.', 'e5f7'],
  ['Nxe5', 'Tómalo.', 'Take it.', 'e5c4'],
  ['d4', 'Ataca dos piezas: horquilla.', 'It hits two pieces: a fork.', 'd4e5'],
  ['Bb4+', 'Pero el jaque te da un turno.', 'But the check gains you a move.', 'b4e1'],
], bad)
S('h3', 2, 'otras', 'Pierde un turno con {h3}', 'Loses a move with {h3}', 'T', [
  ['h3', 'Cuida {g4} demasiado pronto.', 'They guard {g4} too soon.', 'h3g4'],
  ['Nf6', 'Tus jugadas de siempre, un turno antes.', 'Your usual moves, one move ahead.', 'f6e4'],
])
S('a3', 3, 'otras', 'Pierde un turno con {a3}', 'Loses a move with {a3}', 'T', [
  ['a3', 'Prepara {b4}, sin prisa.', 'They prepare {b4}, in no hurry.', 'a3b4'],
  ['Nf6', 'Sacas pieza.', 'You develop.', 'f6e4'],
])

// ── Antes ──
beforeItalian(api, 'antes')

// ── ¿Y ahora qué? ──
P('d4-solo', 1, 'Contra el peón solo de {d4}', 'Against the lone {d4} pawn', 'C Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 O-O O-O', [
  ['Nb6', 'Ganas un turno atacando el alfil, y destapas la dama.', 'You gain a move on the bishop and uncover the queen.'],
  ['Bg4', 'Clavas a su defensor.', 'You pin its defender.'],
  ['Qf6', 'Otra pieza contra {d4}.', 'Another piece against {d4}.'],
  ['Rad8', 'Y la torre, por la columna.', 'And the rook, down the file.'],
], 'Cambia piezas ligeras: cuantas menos queden, más débil es ese peón.', 'Trade minor pieces: the fewer there are, the weaker that pawn gets.')
P('tranquilo', 1, 'En la partida tranquila', 'In the quiet game', 'X d3 d6 O-O O-O Re1 a6 h3 Ba7', [
  ['h6', 'Nadie entra en {g5}.', 'Nobody gets to {g5}.'],
  ['Be6', 'Ofreces cambiar su mejor alfil.', 'You offer to trade their best bishop.'],
  ['Re8', 'La torre apoya {e5}.', 'The rook supports {e5}.'],
  ['d5', 'Y el golpe en el centro.', 'And the central strike.'],
], 'Tu alfil de {a7} mira a {f2} toda la partida: abre el centro cuando estés listo.', 'Your {a7} bishop eyes {f2} all game long: open the centre when you are ready.')
P('peon-mas', 2, 'Con el peón de {e4} en el bolsillo', 'With the {e4} pawn in your pocket', 'K O-O Bxc3 bxc3 d5', [
  ['O-O', 'Lo primero, el rey.', 'The king comes first.'],
  ['Bf5', 'Defiendes el caballo.', 'You defend the knight.'],
  ['Re8', 'La torre, a la columna.', 'The rook takes the file.'],
  ['Qd7', 'Unes las torres.', 'You connect the rooks.'],
], 'Con un peón de más no hay prisa: cambia piezas y llega al final.', 'A pawn up, there is no hurry: trade pieces and head for the endgame.')

// ── Lo que no debes hacer ──
V('bb6-c3', 1, 'Retirarte cuando te toman el centro', 'Retreating when they take the centre', 'X d4 exd4 cxd4', 'Bb6', 'd5', 'Sus peones echan a tus piezas una a una.', 'Their pawns kick your pieces one by one.', 'Bb4+', 'El jaque te da el turno para romper con {d5}.', 'The check gives you time to break with {d5}.')
V('ng4', 1, 'Huir cuando avanza {e5}', 'Running away from {e5}', 'X d4 exd4 e5', 'Ng4', 'cxd4', 'Tiene todo el centro, y tus piezas no encuentran sitio.', 'They own the whole centre, and your pieces find no good squares.', 'd5', 'Ataca su alfil: él también tiene una pieza en peligro.', 'Hit the bishop: they have a piece in danger too.')
V('nxe4', 2, 'Comer en {e4} en vez de dar jaque', 'Taking on {e4} instead of checking', 'X d4 exd4 cxd4', 'Nxe4', 'dxc5', 'Tu alfil estaba atacado: das una pieza por un peón.', 'Your bishop was hit: you give a piece for a pawn.', 'Bb4+', 'Primero el jaque; {e4} caerá después.', 'The check comes first; {e4} will fall later.')
V('d6-ng5', 1, 'Olvidar el enroque contra {Ng5}', 'Forgetting to castle against {Ng5}', 'Q Ng5', 'd6', 'Nxf7', 'Dama y torre atacadas a la vez.', 'Your queen and rook are both hit.', 'O-O', 'Con el alfil fuera, el enroque lo arregla todo.', 'With your bishop out, castling solves everything.')

// ── Partidas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
const trap = { ask: true, bad: true }
J('XvgOHNwU', source('XvgOHNwU'),
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 O-O O-O Rc1 Nb6 Bb3 a5 Nc4 Nxc4 Bxc4 Bg4 d5 Ne5 Be2 Bxf3 Bxf3 Qd6 g3 Rfe8 Bg2 Re7 Rc3 Rae8 h3 Nd7 Qa4 b6 Rc6 Qe5 Qf4 Qxf4 gxf4 Nc5 d6 cxd6 Rxb6 Re2 Rd1 g6 Bf3 Rc2 Rbxd6 Rxb2 R6d5 Ne6 Rxa5 Nxf4 h4 Nh3+ Kg2 Rxf2+ Kxh3 Rxf3+ Kg4 Rfe3 Rd7 Kg7 Ra4 h5+ Kf4 Rh3 Rdd4 Rxh4+ Kg3 Rxd4 Rxd4 Re2 a4 Ra2 Kf4 f6 Rd7+ Kh6 Ra7 h4 Kg4 g5 Ra8 Kg6 a5 Ra4+ Kf3 Kf5 a6 g4+ Ke3 h3 Kf2 Kf4 a7 f5',
  'Pentala Harikrishna', 'Evgeny Tomashevsky', ['Huai’an', 'Huai’an'], 2016, '0-1', ['Partida relámpago con la línea principal: cambios, un peón solo en el centro y un final activo.', 'A blitz game in the main line: trades, a lone pawn in the centre and an active endgame.'], [
    [16, 'La línea principal: cambio en {d2} y {d5}.', 'The main line: a trade on {d2}, then {d5}.', 'd5c4'],
    [22, 'El caballo gana un turno y destapa la dama.', 'The knight gains a move and uncovers the queen.', 'b6c4'],
    [28, 'Clava al defensor de {d4}.', 'It pins the defender of {d4}.', 'g4f3'],
    [48, 'Cambia damas y le dobla los peones.', 'Queens come off and White’s pawns are doubled.'],
    [65, 'Avanza {h4} y es un error. Mira a {f2}: ¿cómo llegas?', 'White pushes {h4}, and it is a mistake. Look at {f2}: how do you get there?', trap],
    [66, 'Jaque de caballo, que defiende a la torre en {f2}.', 'A knight check, which also backs up the rook on {f2}.', 'h3f2'],
    [70, 'Caballo por alfil y dos peones, y el rey blanco perdido por el tablero.', 'A knight for a bishop and two pawns, with the white king lost in the open.', 'f3f1'],
    [74, 'Mueve el rey y se escapa un mate: {R8e4+} lo forzaba. En las partidas relámpago pasa.', 'Black moves the king and a mate slips away: {R8e4+} was forcing it. It happens in blitz games.'],
    [82, 'Cambia una torre. Con peones de más, los cambios ayudan.', 'One pair of rooks comes off. When you are pawns up, trades help.'],
    [108, 'Los peones negros llegan antes: las blancas se rinden.', 'Black’s pawns get there first: White resigns.'],
  ])
J('TalGlbRP', source('TalGlbRP'),
  'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 O-O c3 d6 Re1 a6 Bb3 Re8 h3 h6 Nbd2 Be6 Nf1 Bxb3 Qxb3 d5 Be3 Bf8 Rad1 Na5 Qc2 c5 exd5 Qxd5 Bd2 Nc6 Ne3 Qd7 Nc4 Qc7 a4 b5 axb5 axb5 Na3 Qb7 c4 b4 Nb5 Rad8 Ra1 Qd7 Ra6 Re6 Qa4 Qxd3 Bxh6 gxh6 Nc7 Nd4 Nxd4 Rxa6 Qxa6 Rd6 Nc6 Qf5 Nd5 Qe6 Qa8 Rxc6 Re3 Ne8 Rg3+ Kh7 Rf3 e4 Rf4 Ra6 Rxf7+ Qxf7 Qxa6 Bg7 Qc6 Bd4 Kh2 Ng7 Ne3 Qf4+',
  'Wesley So', 'Magnus Carlsen', ['París', 'Paris'], 2017, '0-1', ['La partida tranquila, jugada por Carlsen: todo en su sitio, y a castigar los errores.', 'The quiet game, played by Carlsen: everything in its place, then punish the mistakes.'], [
    [12, 'Caballo, enroque y {d6}: lo de la guía.', 'Knight, castling and {d6}: just like the guide.', 'd6e5'],
    [20, 'Ofrece cambiar el mejor alfil blanco.', 'Black offers to trade White’s best bishop.', 'e6b3'],
    [24, 'Y el golpe en el centro.', 'And the central strike.', 'd5e4'],
    [46, 'Los peones echan al caballo.', 'The pawns kick the knight.', 'b4a3'],
    [53, 'La dama se aleja y es un error: {d3} queda suelto.', 'The queen wanders off, and it is a mistake: {d3} is loose.', { bad: true }],
    [54, 'El peón de {d3}, y el alfil es el siguiente.', 'The {d3} pawn, and the bishop is next.', 'd3d2'],
    [55, 'Da el alfil en {h6}. ¿Te asusta?', 'White gives the bishop on {h6}. Are you scared?', trap],
    [56, 'Se toma y listo: el ataque no llega.', 'You just take it: the attack never comes.'],
    [82, 'El alfil sujeta todo desde el centro.', 'The bishop holds everything from the centre.', 'd4f2'],
    [86, 'Jaque, con una pieza de más. So se rinde.', 'Check, a piece up. So resigns.', 'f4h2'],
  ])
J('EOGFjqfl', source('EOGFjqfl'),
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nbd2 Nxe4 d5 Nxd2 Bxd2 Bxd2+ Qxd2 Ne7 O-O-O d6 h4 Bg4 Qd4 Qd7 h5 h6 Rde1 Kf8 Nh4 Bxh5 g4 Qxg4 f4 Qd7 Kb1 Bg4 f5 Bxf5+ Ka1 Ng6 Bb5 Qxb5 Nxf5 Rh7 Rhg1 Ne5 Qh4 Qd7 Ref1 h5 Qf4 Ng4 Ng3 Re8 Rh1 Re5 a3 Ne3 Rf3 Nxd5 Qd4 b6 Rhf1 g6 Qd3 Qe6',
  'Shakhriyar Mamedyarov', 'Sergey Karjakin', ['Bakú', 'Baku'], 2021, '0-1', ['Las blancas dejan el peón de {e4} para atacar. Karjakin lo toma y aguanta.', 'White leaves the {e4} pawn to attack. Karjakin takes it and holds on.'], [
    [12, 'El jaque de la guía.', 'The guide’s check.', 'b4e1'],
    [14, 'El caballo de {d2} está clavado: {e4} es gratis.', 'The {d2} knight is pinned: {e4} is free.', 'e4d2'],
    [20, 'Tras los cambios, el caballo se aparta. Peón de más.', 'After the trades, the knight steps aside. A pawn up.'],
    [34, 'Las blancas dan peones para abrir líneas. Karjakin los come.', 'White gives pawns to open lines. Karjakin eats them.', 'g4h4'],
    [43, 'Ofrece el alfil para desviar tu dama. ¿Lo tomas?', 'White offers the bishop to lure your queen away. Do you take it?', { ask: true }],
    [44, 'Sí: las amenazas no llegan a tiempo.', 'Yes: the threats come too late.', 'b5d5'],
    [58, 'La torre sale por delante: {d5} va a caer.', 'The rook comes out in front: {d5} will fall.', 'e5d5'],
    [62, 'Cae, y encima ataca la dama.', 'It falls, and the queen is hit too.', 'd5f4'],
    [68, 'Todo defendido y cinco peones de más. Las blancas se rinden.', 'Everything is defended, and Black is five pawns up. White resigns.'],
  ])

save(
  {
    id: 'piano', eco: 'C53', color: 'black', start: 'T', name: ['Giuoco Piano', 'Giuoco Piano'],
    lead: ['Contra la Italiana: pones tu alfil igual que él y apuntas a {f2}. Contra {Ng5}, te basta con enrocar.', 'Against the Italian: your bishop mirrors theirs and aims at {f2}. Against {Ng5}, you just castle.'],
    honest: ['Es sólido y con pocas trampas para ti. A cambio, las partidas tranquilas son lentas y ganas poco a poco.', 'It is solid, with few traps to fear. In return, the quiet games are slow and you win little by little.'],
  },
  [['c3', 'Prepara el centro con {c3}', 'Prepares the centre with {c3}'], ['d3', 'La tranquila: {d3}', 'The quiet one: {d3}'], ['oo', 'Enroca primero', 'Castles first'], ['nc3', 'Saca el caballo: {Nc3}', 'Brings the knight: {Nc3}'], ['otras', 'Otras jugadas', 'Other moves'], ['antes', 'No juega la Italiana', 'Does not play the Italian']],
)
