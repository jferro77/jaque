// Escocesa (1.e4 e5 2.Cf3 Cc6 3.d4), con blancas. node scripts/guides/escocesa.mjs
import { maker } from './maker.mjs'
import { withoutNc6 } from './sin-cc6.mjs'
const { S, P, V, J, save } = maker([
  // Las que se apoyan en otra van antes que ella.
  ['ND', 'N d6 Nc3'],
  ['NF', 'N Nf6 e5'],
  ['NQ', 'N Qf6 e5'],
  ['NB', 'N b6 Nc3'],
  ['NC', 'N c5 Qe3'],
  ['N', 'X Nxd4 Qxd4'],
  ['BQC', 'BQ Nge7 Bc4'],
  ['BQ', 'B Qf6 c3'],
  ['BNQ', 'BN Bxd4 Qxd4'],
  ['BN', 'B Nxd4 Bxd4'],
  ['B', 'X Bc5 Be3'],
  ['FB', 'F bxc6 Bd3'],
  ['F', 'X Nf6 Nxc6'],
  ['XQ', 'X Qf6 Nb3'],
  ['XB', 'X Bb4+ c3'],
  ['XD', 'X d6 Nc3'],
  ['X', 'I exd4 Nxd4'],
  ['DD', 'I d6 d5'],
  ['IF', 'I Nf6 dxe5'],
  ['I', 'e4 e5 Nf3 Nc6 d4'],
])
const bad = { mistake: 0 }

// ── Cambia caballos: 4…Nxd4 ──
S('principal', 1, 'nxd4', 'La Escocesa, de principio a fin', 'The Scotch, from start to finish', '', [
  ['e4', 'Ocupas el centro y abres paso a tu alfil y a tu dama.', 'You take the centre and open the way for bishop and queen.'],
  ['e5', 'Hace lo mismo.', 'They do the same.', 'e5d4'],
  ['Nf3', 'Atacas {e5}.', 'You hit {e5}.', 'f3e5'],
  ['Nc6', 'Lo defiende.', 'They defend it.', 'c6e5'],
  ['d4', 'La Escocesa: abres el centro sin esperar.', 'The Scotch: you open the centre without waiting.', 'd4e5'],
  ['exd4', 'Casi siempre toma.', 'They nearly always take.'],
  ['Nxd4', 'Retomas: tu caballo manda en el centro.', 'You take back: your knight rules the centre.', 'd4c6'],
  ['Nxd4', 'Lo que más verás: cambia caballos.', 'What you will see most: they trade knights.', 'd4f3'],
  ['Qxd4', 'Tu dama en el centro, y ya no queda caballo que la eche.', 'Your queen sits in the centre, and no knight is left to kick it.', 'd4g7'],
  ['d6', 'Abre paso a su alfil.', 'They open the way for the bishop.', 'd6e5'],
  ['Nc3', 'Sacas pieza y miras a {d5}.', 'You develop and eye {d5}.', 'c3d5'],
  ['Nf6', 'Desarrolla.', 'They develop.', 'f6e4'],
  ['Bf4', 'Otra pieza fuera, y {e5} en el aire.', 'One more piece out, with {e5} in the air.', 'e4e5'],
  ['Be7', 'Prepara el enroque.', 'They get ready to castle.'],
  ['O-O-O', 'Rey a salvo y torre frente a {d6}. Tienes más sitio: ahora, a atacar.', 'King safe and rook facing {d6}. You have more space: time to attack.'],
])
S('nd-be6-o', 2, 'nxd4', 'Cambia caballos y saca {Be6}', 'Trades knights and plays {Be6}', 'ND Nf6 Bf4', [
  ['Be6', 'Su alfil sale sin prisa.', 'The bishop comes out calmly.', 'e6a2'],
  ['O-O-O', 'El mismo plan: enroque largo.', 'The same plan: castling long.'],
])
S('nd-be6', 2, 'nxd4', 'Cambia caballos: el alfil antes que el caballo', 'Trades knights: bishop before knight', 'ND', [
  ['Be6', 'Vigila {d5}.', 'It watches {d5}.', 'e6d5'],
  ['Bf4', 'Tus pasos no cambian.', 'Your steps do not change.', 'f4d6'],
])
S('nd-be7', 1, 'nxd4', 'Cambia caballos y olvida {g7}: error', 'Trades knights and forgets {g7}: a mistake', 'ND', [
  ['Be7', 'Con el caballo en {g8}, nadie tapa a tu dama.', 'With the knight on {g8}, nothing blocks your queen.'],
  ['Qxg7', 'Peón gratis, y atacas la torre.', 'A free pawn, and you hit the rook.', 'g7h8'],
], bad)
S('nd-qf6', 1, 'nxd4', 'Cambia caballos y ofrece damas: error', 'Trades knights and offers queens: a mistake', 'ND', [
  ['Qf6', 'Quiere cambiar damas.', 'They want to trade queens.', 'f6d4'],
  ['Qa4+', 'Jaque: te apartas ganando tiempo. Después, {Nd5} ataca su dama y {c7}.', 'Check: you step aside with gain of time. Next, {Nd5} hits the queen and {c7}.', 'a4e8'],
], bad)
S('nd-c5', 2, 'nxd4', 'Cambia caballos, {d6} y {c5}: error', 'Trades knights, {d6} and {c5}: a mistake', 'ND', [
  ['c5', 'Echa a tu dama, pero {d6} y {d5} quedan débiles para siempre.', 'They kick your queen, but {d6} and {d5} are weak forever.', 'c5d4'],
  ['Qa4+', 'Te apartas con jaque. Tu caballo irá a {d5}.', 'You step aside with check. Your knight will go to {d5}.', 'a4e8'],
], bad)
S('nd-a6', 3, 'nxd4', 'Cambia caballos, {d6} y {a6}', 'Trades knights, {d6} and {a6}', 'ND', [
  ['a6', 'Evita {Nb5}.', 'They stop {Nb5}.', 'a6b5'],
  ['Bf4', 'Sigues sacando piezas.', 'You keep developing.', 'f4d6'],
])
S('nd-c6', 3, 'nxd4', 'Cambia caballos, {d6} y {c6}', 'Trades knights, {d6} and {c6}', 'ND', [
  ['c6', 'Tapa {b5} y {d5}, pero deja débil {d6}.', 'It covers {b5} and {d5} but weakens {d6}.', 'c6d5'],
  ['Bf4', 'Dama y alfil contra {d6}.', 'Queen and bishop against {d6}.', 'f4d6'],
])
S('nf-nd5', 1, 'nxd4', 'Cambia caballos y saca {Nf6}: error', 'Trades knights and plays {Nf6}: a mistake', 'N', [
  ['Nf6', 'La jugada natural… y un error muy común.', 'The natural move… and a very common mistake.', 'f6e4'],
  ['e5', '¡Echas al caballo! Tu dama sostiene el peón.', 'You kick the knight! Your queen backs up the pawn.', 'e5f6'],
  ['c5', 'Molesta a tu dama.', 'They bother your queen.', 'c5d4'],
  ['Qe3', 'Te apartas sin soltar {e5}.', 'You step aside and keep {e5}.', 'e3e5'],
  ['Nd5', 'El caballo salta y ataca tu dama.', 'The knight jumps and hits your queen.', 'd5e3'],
  ['Qf3', 'Ahora eres tú quien lo ataca. Después, {Bc4}.', 'Now you are the one attacking it. Next, {Bc4}.', 'f3d5'],
], bad)
S('nf-ng4', 2, 'nxd4', '{Nf6}, {c5} y salta a {g4}: error', '{Nf6}, {c5} and jumps to {g4}: a mistake', 'NF c5 Qe3', [
  ['Ng4', 'Ataca tu dama y {e5}.', 'They hit your queen and {e5}.', 'g4e3'],
  ['Qe4', 'Atacas el caballo y defiendes {e5}.', 'You hit the knight and defend {e5}.', 'e4g4'],
], bad)
S('nf-qe7', 1, 'nxd4', '{Nf6} y clava el peón con {Qe7}: error', '{Nf6} and pins the pawn with {Qe7}: a mistake', 'NF', [
  ['Qe7', 'Tu peón de {e5} no puede comer: detrás está tu rey.', 'Your {e5} pawn cannot take: your king is behind it.', 'e7e5'],
  ['Be3', 'Tapas la columna. Ahora sí amenazas {exf6}.', 'You block the file. Now {exf6} is a real threat.', 'e5f6'],
], bad)
S('nf-nh5', 1, 'nxd4', '{Nf6} y el caballo al borde: error', '{Nf6} and the knight to the edge: a mistake', 'NF', [
  ['Nh5', 'Se va al borde.', 'It goes to the edge.', 'h5f4'],
  ['g4', 'No tiene salida: ganas el caballo.', 'It has no way out: you win the knight.', 'g4h5'],
], bad)
S('nf-ng8', 1, 'nxd4', '{Nf6} y el caballo vuelve a casa: error', '{Nf6} and the knight goes home: a mistake', 'NF', [
  ['Ng8', 'Dos turnos perdidos.', 'Two moves lost.'],
  ['Nc3', 'Tú sacas piezas; él todavía no tiene ninguna fuera.', 'You develop; they still have no pieces out.', 'c3d5'],
], bad)
S('nf-ng4-ya', 2, 'nxd4', '{Nf6} y salta a {g4}: error', '{Nf6} and jumps to {g4}: a mistake', 'NF', [
  ['Ng4', 'Ataca {e5}, pero tu dama ve {g4}.', 'They hit {e5}, but your queen sees {g4}.', 'g4e5'],
  ['Qxg4', 'Caballo gratis.', 'A free knight.', 'g4g7'],
], bad)
S('nc-nf6', 1, 'nxd4', 'Cambia caballos y juega {c5}: error', 'Trades knights and plays {c5}: a mistake', 'N', [
  ['c5', 'Echa a tu dama y se deja un agujero en {d5}.', 'They kick your queen and leave a hole on {d5}.', 'c5d4'],
  ['Qe3', 'Te apartas y sigues mirando la columna e.', 'You step aside and still eye the e-file.', 'e3c5'],
  ['Nf6', 'Desarrolla.', 'They develop.', 'f6e4'],
  ['Nc3', 'Rumbo a {d5}, donde ningún peón lo echará.', 'Heading for {d5}, where no pawn can kick it.', 'c3d5'],
], bad)
S('nc-d6', 2, 'nxd4', 'Cambia caballos, {c5} y {d6}', 'Trades knights, {c5} and {d6}', 'NC', [
  ['d6', 'Defiende {c5}, pero {d6} queda débil.', 'It defends {c5}, but {d6} is weak.', 'd6c5'],
  ['Nc3', 'Luego, {Nd5} y {Bf4}.', 'Next, {Nd5} and {Bf4}.', 'c3d5'],
])
S('nq-qb6', 1, 'nxd4', 'Cambia caballos y ofrece damas con {Qf6}', 'Trades knights and offers queens with {Qf6}', 'N', [
  ['Qf6', 'Quiere cambiar damas.', 'They want to trade queens.', 'f6d4'],
  ['e5', 'Echas a su dama y ganas sitio.', 'You kick the queen and gain space.', 'e5f6'],
  ['Qb6', 'Insiste en el cambio.', 'They insist on the trade.', 'b6d4'],
  ['Qxb6', 'Cambias: sus peones quedan doblados.', 'You trade: their pawns end up doubled.'],
])
S('nq-qg6', 2, 'nxd4', '{Qf6} y se va a {g6}: error', '{Qf6} and goes to {g6}: a mistake', 'NQ', [
  ['Qg6', 'Ataca {c2}.', 'They hit {c2}.', 'g6c2'],
  ['Nc3', 'Sacas pieza. Si come en {c2}, {Bd3} persigue a su dama.', 'You develop. If they take on {c2}, {Bd3} chases the queen.', 'c3b5'],
], bad)
S('nq-qe6', 2, 'nxd4', '{Qf6} y se va a {e6}: error', '{Qf6} and goes to {e6}: a mistake', 'NQ', [
  ['Qe6', 'Bloquea tu peón con la dama.', 'The queen blocks your pawn.', 'e6e5'],
  ['Bc4', 'Sacas pieza atacándola otra vez.', 'You develop and hit it again.', 'c4e6'],
], bad)
S('nb-bb7', 2, 'nxd4', 'Cambia caballos y juega {b6}: error', 'Trades knights and plays {b6}: a mistake', 'N', [
  ['b6', 'Quiere poner el alfil en {b7}. Lento.', 'They want the bishop on {b7}. Slow.', 'c8b7'],
  ['Nc3', 'Desarrollas y miras a {d5}.', 'You develop and eye {d5}.', 'c3d5'],
  ['Bb7', 'Ataca {e4} de lejos.', 'It hits {e4} from afar.', 'b7e4'],
  ['Nb5', 'Miras a {c7}. {Bf4} añade otro atacante.', 'You eye {c7}. {Bf4} adds another attacker.', 'b5c7'],
], bad)
S('nb-bc5', 1, 'nxd4', '{b6} y ataca tu dama: error', '{b6} and hits your queen: a mistake', 'NB', [
  ['Bc5', 'Ataca tu dama y olvida {g7}.', 'They hit your queen and forget {g7}.', 'c5d4'],
  ['Qxg7', 'Te apartas comiendo, y la torre está atacada.', 'You step aside with a capture, and the rook is hit.', 'g7h8'],
], bad)
S('nb-nf6', 2, 'nxd4', '{b6} y {Nf6}: error', '{b6} and {Nf6}: a mistake', 'NB', [
  ['Nf6', 'El mismo error de siempre.', 'The usual mistake.', 'f6e4'],
  ['e5', 'Echas al caballo.', 'You kick the knight.', 'e5f6'],
], bad)
S('n-c6', 3, 'nxd4', 'Cambia caballos y juega {c6}', 'Trades knights and plays {c6}', 'N', [
  ['c6', 'Prepara {d5}, pero debilita {d6}.', 'They prepare {d5} but weaken {d6}.', 'c6d5'],
  ['Nc3', 'Vigilas {d5}.', 'You watch {d5}.', 'c3d5'],
])
S('n-ne7', 2, 'nxd4', 'Cambia caballos y juega {Ne7}', 'Trades knights and plays {Ne7}', 'N', [
  ['Ne7', 'El caballo va a {c6}, contra tu dama.', 'The knight goes to {c6}, against your queen.', 'e7c6'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
  ['Nc6', 'Ataca tu dama.', 'They hit your queen.', 'c6d4'],
  ['Qe3', 'Un paso atrás. Tienes más piezas fuera.', 'One step back. You have more pieces out.'],
])
S('n-qe7', 3, 'nxd4', 'Cambia caballos y juega {Qe7}', 'Trades knights and plays {Qe7}', 'N', [
  ['Qe7', 'Tapa a su propio alfil.', 'It blocks their own bishop.', 'e7e4'],
  ['Nc3', 'Defiendes {e4} y amenazas {Nd5}.', 'You defend {e4} and threaten {Nd5}.', 'c3d5'],
])
S('n-be7', 2, 'nxd4', 'Cambia caballos y juega {Be7}: error', 'Trades knights and plays {Be7}: a mistake', 'N', [
  ['Be7', 'Desarrolla sin mirar {g7}.', 'They develop without looking at {g7}.'],
  ['Qxg7', 'Peón. Si {Bf6}, tu dama sale por {g3}.', 'A pawn. After {Bf6}, your queen leaves through {g3}.', 'g7h8'],
], bad)
S('n-bd6', 3, 'nxd4', 'Cambia caballos y juega {Bd6}: error', 'Trades knights and plays {Bd6}: a mistake', 'N', [
  ['Bd6', 'Deja {g7} sola.', 'It leaves {g7} alone.', 'd6h2'],
  ['Qxg7', 'Peón y ataque a la torre.', 'A pawn, and the rook is hit.', 'g7h8'],
], bad)
S('n-bc5', 2, 'nxd4', 'Cambia caballos y regala el alfil: error', 'Trades knights and gives the bishop away: a mistake', 'N', [
  ['Bc5', 'Ataca tu dama con una pieza sin defensa.', 'They hit your queen with an undefended piece.', 'c5d4'],
  ['Qxc5', 'Alfil gratis.', 'A free bishop.', 'c5c7'],
], bad)
S('n-bb4', 3, 'nxd4', 'Cambia caballos y da un jaque suelto: error', 'Trades knights and gives a loose check: a mistake', 'N', [
  ['Bb4+', 'Un jaque, pero tu dama ve {b4}.', 'A check, but your queen sees {b4}.', 'b4e1'],
  ['Qxb4', 'Alfil gratis.', 'A free bishop.', 'b4b7'],
], bad)
S('n-d5', 3, 'nxd4', 'Cambia caballos y juega {d5}: error', 'Trades knights and plays {d5}: a mistake', 'N', [
  ['d5', 'Regala un peón.', 'They give a pawn away.', 'd5e4'],
  ['exd5', 'Lo tomas: tu dama lo protege.', 'You take it: your queen protects it.', 'd4d5'],
], bad)
S('n-f6', 3, 'nxd4', 'Cambia caballos y juega {f6}: error', 'Trades knights and plays {f6}: a mistake', 'N', [
  ['f6', 'Frena {e5}, pero abre el camino hacia su rey.', 'It stops {e5} but opens the road to their king.', 'f6e5'],
  ['Nc3', 'Desarrollas. {Bc4} llegará a la diagonal débil.', 'You develop. {Bc4} will land on the weak diagonal.', 'f1c4'],
], bad)
S('n-g6', 3, 'nxd4', 'Cambia caballos y regala la torre: error', 'Trades knights and gives the rook away: a mistake', 'N', [
  ['g6', 'Abre la diagonal de tu dama.', 'It opens your queen’s diagonal.'],
  ['Qxh8', 'Torre gratis.', 'A free rook.', 'h8g8'],
], bad)
S('n-h6', 3, 'nxd4', 'Cambia caballos y juega {h6}', 'Trades knights and plays {h6}', 'N', [
  ['h6', 'Pierde un turno.', 'They lose a move.', 'h6g5'],
  ['Nc3', 'Lo aprovechas.', 'You use it.', 'c3d5'],
])
S('n-a6', 3, 'nxd4', 'Cambia caballos y juega {a6}', 'Trades knights and plays {a6}', 'N', [
  ['a6', 'Lento.', 'Slow.', 'a6b5'],
  ['Nc3', 'Dos piezas fuera contra ninguna.', 'Two pieces out against none.', 'c3d5'],
])

// ── 4…Bc5 ──
S('bq-ne5', 1, 'bc5', 'Alfil a {c5}: la lucha por {d4}', 'Bishop to {c5}: the fight for {d4}', 'X', [
  ['Bc5', 'Dos atacantes contra tu caballo.', 'Two attackers against your knight.', 'c5d4'],
  ['Be3', 'Otro defensor. Y si se descuida, tu alfil come en {c5}.', 'One more defender. And if they slip, your bishop takes on {c5}.', 'e3d4'],
  ['Qf6', 'El tercer atacante.', 'The third attacker.', 'f6d4'],
  ['c3', 'El tercer defensor: {d4} aguanta.', 'The third defender: {d4} holds.', 'c3d4'],
  ['Nge7', 'Desarrolla.', 'They develop.', 'e7g6'],
  ['Bc4', 'Alfil activo y listo para enrocar.', 'An active bishop, and you are ready to castle.', 'c4f7'],
  ['Ne5', 'Ataca tu alfil.', 'They hit your bishop.', 'e5c4'],
  ['Be2', 'Un paso atrás: {f4} echará a ese caballo.', 'One step back: {f4} will kick that knight.', 'f2f4'],
])
S('bqc-oo', 1, 'bc5', 'Alfil a {c5} y enroca', 'Bishop to {c5} and castles', 'BQC', [
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['O-O', 'Tú también. Luego, {Nd2} y {f4}.', 'So do you. Next, {Nd2} and {f4}.', 'f2f4'],
])
S('bqc-d6', 2, 'bc5', 'Alfil a {c5} y {d6}', 'Bishop to {c5} and {d6}', 'BQC', [
  ['d6', 'Abre paso a su otro alfil.', 'They open the way for the other bishop.', 'd6e5'],
  ['O-O', 'Enrocas y preparas {f4}.', 'You castle and prepare {f4}.', 'f2f4'],
])
S('bq-bxd4', 1, 'bc5', 'Alfil a {c5} y cambia en {d4}', 'Bishop to {c5}, trading on {d4}', 'BQ', [
  ['Bxd4', 'Da su alfil.', 'They give up the bishop.', 'd4e3'],
  ['cxd4', 'Con el peón: dos peones en el centro.', 'With the pawn: two pawns in the centre.', 'd4d5'],
])
S('bq-nxd4', 1, 'bc5', 'Alfil a {c5} y cambia caballos', 'Bishop to {c5}, trading knights', 'BQ', [
  ['Nxd4', 'Cambia caballos.', 'They trade knights.', 'd4c2'],
  ['cxd4', 'Retomas atacando su alfil.', 'You take back and hit the bishop.', 'd4c5'],
])
S('bq-qg6', 2, 'bc5', 'Alfil a {c5} y ataca {e4}', 'Bishop to {c5}, hitting {e4}', 'BQ', [
  ['Qg6', 'Ataca {e4}.', 'They hit {e4}.', 'g6e4'],
  ['Nd2', 'Lo defiendes sacando pieza.', 'You defend it and develop.', 'd2e4'],
])
S('bq-d6', 2, 'bc5', 'Alfil a {c5}, {Qf6} y {d6}', 'Bishop to {c5}, {Qf6} and {d6}', 'BQ', [
  ['d6', 'Sostiene {c5}.', 'It holds {c5}.', 'd6c5'],
  ['Bb5', 'Clavas su caballo: un atacante menos contra {d4}.', 'You pin the knight: one attacker fewer against {d4}.', 'b5c6'],
])
S('bnq-qf6', 1, 'bc5', 'Alfil a {c5} y cambia todo', 'Bishop to {c5} and trades everything', 'B', [
  ['Nxd4', 'Cambia caballos.', 'They trade knights.', 'd4c2'],
  ['Bxd4', 'Con el alfil: miras a {g7}.', 'With the bishop: you eye {g7}.', 'd4g7'],
  ['Bxd4', 'Cambia alfiles.', 'They trade bishops.', 'd4b2'],
  ['Qxd4', 'Tu dama manda en el centro.', 'Your queen rules the centre.', 'd4g7'],
  ['Qf6', 'Ofrece damas.', 'They offer queens.', 'f6d4'],
  ['e5', 'Echas a su dama.', 'You kick the queen.', 'e5f6'],
  ['Qb6', 'Insiste.', 'They insist.', 'b6d4'],
  ['Qxb6', 'Cambias, y sus peones quedan doblados.', 'You trade, and their pawns end up doubled.'],
])
S('bnq-nf6', 1, 'bc5', 'Cambia todo y saca {Nf6}: error', 'Trades everything and plays {Nf6}: a mistake', 'BNQ', [
  ['Nf6', 'Natural, pero cae en lo de siempre.', 'Natural, but it runs into the usual.', 'f6e4'],
  ['e5', 'Echas al caballo.', 'You kick the knight.', 'e5f6'],
], bad)
S('bnq-d6', 1, 'bc5', 'Cambia todo y olvida {g7}: error', 'Trades everything and forgets {g7}: a mistake', 'BNQ', [
  ['d6', 'Ya no tiene alfil que defienda {g7}.', 'There is no bishop left to defend {g7}.', 'd6e5'],
  ['Qxg7', 'Peón gratis, y atacas la torre.', 'A free pawn, and you hit the rook.', 'g7h8'],
], bad)
S('bn-d6', 2, 'bc5', 'Cambia caballos y defiende el alfil: error', 'Trades knights and defends the bishop: a mistake', 'BN', [
  ['d6', 'Defiende {c5} y olvida la gran diagonal.', 'It defends {c5} and forgets the long diagonal.', 'd6c5'],
  ['Bxg7', 'Comes y atacas la torre, que no puede escapar.', 'You take and hit the rook, which cannot escape.', 'g7h8'],
], bad)
S('bn-bb4', 3, 'bc5', 'Cambia caballos y da jaque: error', 'Trades knights and gives a check: a mistake', 'BN', [
  ['Bb4+', 'Un jaque para apartar su alfil.', 'A check to save the bishop.', 'b4e1'],
  ['c3', 'Lo echas, y {g7} sigue colgando.', 'You kick it, and {g7} is still hanging.', 'c3b4'],
], bad)
S('b-bb6', 1, 'bc5', 'Alfil a {c5} y se aparta a {b6}', 'Bishop to {c5}, stepping back to {b6}', 'B', [
  ['Bb6', 'Se aparta sin cambiar.', 'It steps back without trading.', 'b6d4'],
  ['Nf5', 'Tu caballo salta hacia {g7} y se ofrece el cambio de alfiles.', 'Your knight jumps towards {g7}, and the bishops face each other.', 'f5g7'],
])
S('b-bxd4', 1, 'bc5', 'Alfil a {c5} y come tu caballo', 'Bishop to {c5}, taking your knight', 'B', [
  ['Bxd4', 'Da el alfil enseguida.', 'They give the bishop at once.', 'd4e3'],
  ['Bxd4', 'Retomas mirando a {g7}.', 'You take back and eye {g7}.', 'd4g7'],
  ['Nxd4', 'Cambia otra vez.', 'They trade again.', 'd4c2'],
  ['Qxd4', 'Mismo final: tu dama manda en el centro.', 'Same ending: your queen rules the centre.', 'd4g7'],
  'Qf6',
  ['e5', 'La misma respuesta de siempre.', 'The same answer as always.', 'e5f6'],
])
S('b-bxd4-nf6', 2, 'bc5', 'Come tu caballo y saca {Nf6}', 'Takes your knight and plays {Nf6}', 'B Bxd4 Bxd4', [
  ['Nf6', 'Tapa {g7} y ataca {e4}.', 'It covers {g7} and hits {e4}.', 'f6e4'],
  ['Bxf6', 'Cambias. Luego, {Nc3} y {Nd5}.', 'You trade. Next, {Nc3} and {Nd5}.', 'f6d8'],
])
S('b-nf6-bxe3', 2, 'bc5', 'Alfil a {c5} y cae en la trampa: error', 'Bishop to {c5}, falling for the trap: a mistake', 'B', [
  ['Nf6', 'Deja de contar atacantes y defensores.', 'They stop counting attackers and defenders.', 'f6e4'],
  ['Nxc6', 'Atacas su dama, y su alfil de {c5} queda colgando.', 'You hit the queen, and the {c5} bishop hangs.', 'c6d8'],
  ['Bxe3', 'Come tu alfil…', 'They take your bishop…', 'e3f2'],
  ['Nxd8', '…y tú, su dama.', '…and you take the queen.', 'd8f7'],
], bad)
S('b-nf6-bxc6', 1, 'bc5', 'Alfil a {c5}, {Nf6} y pierde el alfil: error', 'Bishop to {c5}, {Nf6} and loses the bishop: a mistake', 'B', [
  'Nf6',
  'Nxc6',
  ['bxc6', 'Salva la dama.', 'They save the queen.'],
  ['Bxc5', 'Alfil gratis. Funciona siempre que nadie defienda {c5}.', 'A free bishop. It works whenever nobody defends {c5}.', 'c5f8'],
], bad)
S('b-d6', 1, 'bc5', 'Alfil a {c5} y {d6}: error', 'Bishop to {c5} and {d6}: a mistake', 'B', [
  ['d6', 'Defiende {c5}, pero no basta.', 'It defends {c5}, but that is not enough.', 'd6c5'],
  ['Nxc6', 'Atacas su dama.', 'You hit the queen.', 'c6d8'],
  'bxc6',
  ['Bxc5', 'Si retoma, cambias damas: su rey sin enroque y sus peones rotos.', 'If they take back, you trade queens: their king cannot castle and their pawns are broken.', 'c5d6'],
], bad)
S('b-nge7', 2, 'bc5', 'Alfil a {c5} y {Nge7}: error', 'Bishop to {c5} and {Nge7}: a mistake', 'B', [
  ['Nge7', 'Parece defenderlo todo, pero no defiende {c5}.', 'It seems to defend everything, but not {c5}.', 'e7c6'],
  ['Nxc6', 'Atacas la dama. Cuando retome, cae el alfil de {c5}.', 'You hit the queen. When they take back, the {c5} bishop falls.', 'c6d8'],
], bad)

// ── 4…Nf6 ──
S('fb-d5', 1, 'nf6', 'Saca el otro caballo: {Nf6}', 'Brings the other knight: {Nf6}', 'X', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nxc6', 'Cambias, y ganas el turno que necesitas para {e4}.', 'You trade, gaining the move you need for {e4}.', 'c6d8'],
  ['bxc6', 'Con el peón b, hacia el centro.', 'With the b-pawn, towards the centre.', 'c6d5'],
  ['Bd3', 'Defiendes {e4} y preparas el enroque.', 'You defend {e4} and prepare castling.', 'd3e4'],
  ['d5', 'Golpea en el centro.', 'They strike in the centre.', 'd5e4'],
  ['exd5', 'Cambias.', 'You trade.', 'd5c6'],
  ['cxd5', 'Retoma.', 'They take back.', 'd5e4'],
  ['O-O', 'Rey a salvo antes que nada.', 'King safe first of all.'],
  ['Be7', 'Prepara el enroque.', 'They get ready to castle.'],
  ['c4', 'Atacas {d5}: ahora tiene que defenderlo.', 'You hit {d5}: now they must defend it.', 'c4d5'],
])
S('fb-d5-nxd5', 2, 'nf6', '{Nf6} y retoma en {d5} con el caballo', '{Nf6}, taking back on {d5} with the knight', 'FB d5 exd5', [
  ['Nxd5', 'Con el caballo.', 'With the knight.', 'd5f4'],
  ['O-O', 'Su rey sigue en el centro: {Re1+} llega enseguida.', 'Their king is still in the centre: {Re1+} comes soon.', 'f1e1'],
])
S('fb-d6', 1, 'nf6', '{Nf6} y {d6}', '{Nf6} and {d6}', 'FB', [
  ['d6', 'Más tranquilo.', 'Quieter.', 'd6e5'],
  ['O-O', 'Enrocas.', 'You castle.'],
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['Nc3', 'Tu caballo se une. Después, {f4}.', 'Your knight joins. Next, {f4}.', 'c3d5'],
])
S('fb-bc5', 1, 'nf6', '{Nf6} y {Bc5}', '{Nf6} and {Bc5}', 'FB', [
  ['Bc5', 'Mira a {f2}.', 'It eyes {f2}.', 'c5f2'],
  ['e5', 'Echas al caballo.', 'You kick the knight.', 'e5f6'],
])
S('fb-be7', 2, 'nf6', '{Nf6} y {Be7}', '{Nf6} and {Be7}', 'FB', [
  ['Be7', 'Enroque a la vista.', 'Castling is near.'],
  ['O-O', 'Tú también.', 'You too.'],
  'O-O',
  ['Nc3', 'Sigues sacando piezas. Él tiene peones doblados.', 'You keep developing. They have doubled pawns.', 'c3d5'],
])
S('fb-qe7', 3, 'nf6', '{Nf6} y {Qe7}', '{Nf6} and {Qe7}', 'FB', [
  ['Qe7', 'Presiona {e4} y encierra a su alfil.', 'It presses {e4} and shuts in the bishop.', 'e7e4'],
  ['O-O', 'Si come en {e4}, {Re1} clava su caballo.', 'If they take on {e4}, {Re1} pins the knight.', 'f1e1'],
])
S('f-dxc6', 1, 'nf6', '{Nf6} y retoma con el peón d', '{Nf6}, taking back with the d-pawn', 'F', [
  ['dxc6', 'Abre la columna d.', 'It opens the d-file.', 'd8d1'],
  ['Qxd8+', 'Cambias damas: su rey ya no podrá enrocar.', 'You trade queens: their king can no longer castle.'],
  'Kxd8',
  ['f3', 'Sostienes {e4}. Tienes un peón más en ese lado: es tu ventaja para el final.', 'You hold {e4}. You have an extra pawn on that side: your trump for the endgame.', 'f3e4'],
])
S('f-nxe4', 1, 'nf6', '{Nf6} y come {e4}: error', '{Nf6}, taking {e4}: a mistake', 'F', [
  ['Nxe4', 'Come el peón y no ve tu caballo.', 'They take the pawn and miss your knight.', 'e4f2'],
  ['Nxd8', 'Dama gratis.', 'A free queen.', 'd8f7'],
], bad)

// ── Otras cuartas jugadas ──
S('xq-bb4', 1, 'cuartas', 'La dama a {f6}', 'Queen to {f6}', 'X', [
  ['Qf6', 'Ataca tu caballo.', 'They hit your knight.', 'f6d4'],
  ['Nb3', 'Te apartas. Su dama estorba en {f6}, la casilla de su caballo.', 'You step aside. Their queen is in the way on {f6}, the knight’s square.', 'b3c5'],
  ['Bb4+', 'Un jaque.', 'A check.', 'b4e1'],
  ['c3', 'Lo echas ganando un turno.', 'You kick it and gain a move.', 'c3b4'],
])
S('xq-bc5', 1, 'cuartas', 'La dama a {f6} y sueña con {f2}', 'Queen to {f6}, dreaming of {f2}', 'XQ', [
  ['Bc5', 'Amenaza mate en {f2}.', 'They threaten mate on {f2}.', 'f6f2'],
  ['Nxc5', 'Comes el alfil: se acabó la amenaza.', 'You take the bishop: no more threat.', 'c5d7'],
])
S('xq-a5', 3, 'cuartas', 'La dama a {f6} y {a5}', 'Queen to {f6} and {a5}', 'XQ', [
  ['a5', 'Quiere molestar a tu caballo.', 'They want to bother your knight.', 'a5a4'],
  ['Nc3', 'Miras a {d5} y {b5}: su dama tendrá que irse.', 'You eye {d5} and {b5}: the queen will have to leave.', 'c3d5'],
])
S('xq-d6', 2, 'cuartas', 'La dama a {f6} y {d6}', 'Queen to {f6} and {d6}', 'XQ', [
  ['d6', 'Desarrolla.', 'They develop.', 'd6e5'],
  ['Nc3', 'Amenazas {Nd5}: ataca la dama y {c7}.', 'You threaten {Nd5}: it hits the queen and {c7}.', 'c3d5'],
])
S('xb-bc5', 1, 'cuartas', 'Jaque en {b4} y vuelve a {c5}', 'Check on {b4}, then back to {c5}', 'X', [
  ['Bb4+', 'Un jaque que te regala {c3}.', 'A check that gives you {c3} for free.', 'b4e1'],
  ['c3', 'Lo echas y refuerzas {d4}.', 'You kick it and back up {d4}.', 'c3b4'],
  ['Bc5', 'Ahora ataca {d4}.', 'Now it hits {d4}.', 'c5d4'],
  ['Be3', 'La posición de {Bc5}, con {c3} ya hecha.', 'The {Bc5} position, with {c3} already played.', 'e3d4'],
])
S('xb-ba5', 2, 'cuartas', 'Jaque en {b4} y se queda en {a5}', 'Check on {b4}, staying on {a5}', 'XB', [
  ['Ba5', 'Lejos del centro.', 'Far from the centre.', 'a5c3'],
  ['Nxc6', 'Cambias: le quedan peones doblados o, si retoma con {dxc6}, pierde el enroque.', 'You trade: they get doubled pawns or, after {dxc6}, lose the right to castle.', 'c6d8'],
])
S('xb-be7', 2, 'cuartas', 'Jaque en {b4} y vuelve a {e7}', 'Check on {b4}, then back to {e7}', 'XB', [
  ['Be7', 'Dos turnos con el mismo alfil.', 'Two moves with the same bishop.'],
  ['Bc4', 'Tú sacas piezas.', 'You develop.', 'c4f7'],
])
S('xb-nxd4', 2, 'cuartas', 'Jaque en {b4} y pierde el alfil: error', 'Check on {b4}, losing the bishop: a mistake', 'XB', [
  ['Nxd4', 'Come tu caballo y olvida su alfil.', 'They take your knight and forget the bishop.', 'd4c2'],
  ['cxb4', 'Comes el alfil, y el caballo de {d4} sigue atacado.', 'You take the bishop, and the {d4} knight is still under attack.', 'd1d4'],
], bad)
S('xd-nf6', 1, 'cuartas', 'Se defiende con {d6}', 'Defends with {d6}', 'X', [
  ['d6', 'Sólido y pasivo.', 'Solid and passive.', 'd6e5'],
  ['Nc3', 'Sacas pieza.', 'You develop.', 'c3d5'],
  'Nf6',
  ['Bb5', 'Clavas su caballo. Amenazas comer en {c6} y romper sus peones.', 'You pin the knight. You threaten to take on {c6} and break their pawns.', 'b5c6'],
  ['Bd7', 'Quita la clavada.', 'They break the pin.', 'd7c6'],
  ['O-O', 'Rey a salvo y más sitio.', 'King safe and more space.'],
])
S('xd-nxd4', 1, 'cuartas', '{d6} y cambia caballos', '{d6} and trades knights', 'XD', [
  ['Nxd4', 'Cambia.', 'They trade.', 'd4c2'],
  ['Qxd4', 'Ya conoces esta posición: {Bf4} y enroque largo.', 'You know this position: {Bf4} and castling long.', 'd4g7'],
])
S('xd-be7', 2, 'cuartas', '{d6} y {Be7}', '{d6} and {Be7}', 'XD', [
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['Be3', 'Sostienes {d4} y preparas {Qd2}.', 'You hold {d4} and prepare {Qd2}.', 'e3d4'],
])
S('xd-bd7', 2, 'cuartas', '{d6} y {Bd7}', '{d6} and {Bd7}', 'XD', [
  ['Bd7', 'Evita la clavada.', 'They avoid the pin.', 'd7c6'],
  ['Be3', 'Tu centro está firme.', 'Your centre is firm.', 'e3d4'],
])
S('x-nge7', 2, 'cuartas', 'El caballo a {e7}', 'The knight to {e7}', 'X', [
  ['Nge7', 'Defiende {c6}, pero encierra a su alfil.', 'It defends {c6} but shuts in the bishop.', 'e7c6'],
  ['Nc3', 'Desarrollas con más sitio.', 'You develop with more space.', 'c3d5'],
])
S('x-qh4', 1, 'cuartas', 'La dama ataca {e4}', 'The queen hits {e4}', 'X', [
  ['Qh4', 'Busca un peón rápido en {e4}.', 'They look for a quick pawn on {e4}.', 'h4e4'],
  ['Nc3', 'Lo defiendes sacando pieza.', 'You defend it and develop.', 'c3e4'],
  ['Bb4', 'Clava al defensor.', 'They pin the defender.', 'b4c3'],
  ['Be2', 'Deja que coma: a cambio, tus piezas salen volando.', 'Let them take: in return, your pieces fly out.', 'e2h5'],
  ['Qxe4', 'Toma el peón.', 'They take the pawn.', 'e4d4'],
  ['Nb5', 'Vas contra {c7}. Su dama está sola, lejos de casa.', 'You go for {c7}. Their queen is alone, far from home.', 'b5c7'],
])
S('x-qh4-nf6', 2, 'cuartas', 'La dama a {h4} y {Nf6}', 'Queen to {h4} and {Nf6}', 'X Qh4 Nc3', [
  ['Nf6', 'Otro atacante contra {e4}.', 'One more attacker against {e4}.', 'f6e4'],
  ['g3', 'Echas a su dama. Después, {Ndb5} va contra {c7}.', 'You kick the queen. Next, {Ndb5} goes for {c7}.', 'g3h4'],
])
S('x-be7', 3, 'cuartas', 'El alfil a {e7}', 'The bishop to {e7}', 'X', [
  ['Be7', 'Pasivo.', 'Passive.'],
  ['Nc3', 'Más sitio para ti.', 'More space for you.', 'c3d5'],
])
S('x-h6', 3, 'cuartas', 'Pierde un turno con {h6}', 'Loses a move with {h6}', 'X', [
  ['h6', 'Nadie amenazaba {g5}.', 'Nobody was threatening {g5}.', 'h6g5'],
  ['Nc3', 'Un turno de regalo.', 'A free move.', 'c3d5'],
])
S('x-a6', 3, 'cuartas', 'Pierde un turno con {a6}', 'Loses a move with {a6}', 'X', [
  ['a6', 'Quita {b5} a tus piezas.', 'It takes {b5} from your pieces.', 'a6b5'],
  ['Nc3', 'Sigues con tu plan.', 'You go on with your plan.', 'c3d5'],
])
S('x-ne5', 2, 'cuartas', 'El caballo a {e5}', 'The knight to {e5}', 'X', [
  ['Ne5', 'Mueve el mismo caballo otra vez.', 'They move the same knight again.', 'e5f3'],
  ['Nc3', 'Desarrollas. {f4} lo echará cuando quieras.', 'You develop. {f4} will kick it whenever you like.', 'f2f4'],
])
S('x-qe7', 3, 'cuartas', 'La dama a {e7}', 'The queen to {e7}', 'X', [
  ['Qe7', 'Ataca {e4} y encierra a su alfil.', 'It hits {e4} and shuts in the bishop.', 'e7e4'],
  ['Nc3', 'Defiendes {e4} y miras a {d5}.', 'You defend {e4} and eye {d5}.', 'c3d5'],
])
S('x-g6', 3, 'cuartas', 'El alfil irá a {g7}', 'The bishop will go to {g7}', 'X', [
  ['g6', 'Prepara {Bg7} contra tu caballo.', 'They prepare {Bg7} against your knight.', 'f8g7'],
  ['Nc3', 'Desarrollas. Luego, {Be3}.', 'You develop. Next, {Be3}.', 'c3d5'],
])

// ── No toma: 3…d6 y otras ──
S('dd-nce7', 1, 'no-toma', 'No toma: defiende con {d6}', 'Does not take: defends with {d6}', 'I', [
  ['d6', 'Defiende {e5} y mantiene la tensión.', 'They defend {e5} and keep the tension.', 'd6e5'],
  ['d5', 'Avanzas: echas al caballo y ganas sitio.', 'You push: you kick the knight and gain space.', 'd5c6'],
  ['Nce7', 'Lo repliega delante de su alfil.', 'It retreats in front of the bishop.', 'e7g6'],
  ['c4', 'Más sitio todavía.', 'Even more space.', 'c4d5'],
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nc3', 'Lo defiendes. Tu plan: {b4} y {c5}.', 'You defend it. Your plan: {b4} and {c5}.', 'c3e4'],
])
S('dd-nd4', 1, 'no-toma', '{d6} y salta a {d4}: error', '{d6} and jumps to {d4}: a mistake', 'DD', [
  ['Nd4', 'Se lanza sin apoyo suficiente.', 'It jumps in without enough support.', 'd4f3'],
  ['Nxd4', 'Cambias.', 'You trade.', 'd4c6'],
  'exd4',
  ['Qxd4', 'Peón limpio.', 'A clean pawn.', 'd4g7'],
], bad)
S('dd-nb8', 1, 'no-toma', '{d6} y vuelve a {b8}', '{d6} and back to {b8}', 'DD', [
  ['Nb8', 'De vuelta a casa.', 'Back home.', 'b8d7'],
  ['Bd3', 'Defiendes {e4} y preparas el enroque.', 'You defend {e4} and prepare castling.', 'd3e4'],
])
S('dd-nb4', 2, 'no-toma', '{d6} y salta a {b4}', '{d6} and jumps to {b4}', 'DD', [
  ['Nb4', 'Se mete en tu campo.', 'It enters your camp.', 'b4c2'],
  ['Nc3', 'Defiendes {e4}. Luego, {a3} lo echa.', 'You defend {e4}. Next, {a3} kicks it.', 'a2a3'],
])
S('dd-na5', 2, 'no-toma', '{d6} y el caballo al borde: error', '{d6} and the knight to the edge: a mistake', 'DD', [
  ['Na5', 'Al borde, casi sin casillas.', 'On the edge, with hardly any squares.', 'a5c4'],
  ['b4', 'Lo atacas y no tiene salida: {c4} es de tu alfil.', 'You hit it and it cannot escape: your bishop owns {c4}.', 'b4a5'],
], bad)
S('dd-bg4', 2, 'no-toma', '{d6} y olvida el caballo: error', '{d6} and forgets the knight: a mistake', 'DD', [
  ['Bg4', 'Clava el tuyo y deja el suyo.', 'They pin yours and leave theirs.', 'g4f3'],
  ['dxc6', 'Caballo gratis.', 'A free knight.', 'c6b7'],
], bad)
S('if-nxe4', 1, 'no-toma', 'No toma: ataca con {Nf6}', 'Does not take: strikes with {Nf6}', 'I', [
  ['Nf6', 'Ataca {e4} en vez de defender {e5}.', 'They hit {e4} instead of defending {e5}.', 'f6e4'],
  ['dxe5', 'Tomas y atacas el caballo.', 'You take and hit the knight.', 'e5f6'],
  ['Nxe4', 'Recupera.', 'They win it back.', 'e4f2'],
  ['Qd5', 'Atacas el caballo y miras a {f7}.', 'You hit the knight and eye {f7}.', 'd5e4'],
  ['Nc5', 'Se aparta.', 'It steps aside.', 'c5e6'],
  ['Bc4', 'Dama y alfil contra {f7}: amenazas mate.', 'Queen and bishop against {f7}: you threaten mate.', 'd5f7'],
])
S('if-ng4', 2, 'no-toma', '{Nf6} y va a por {e5}', '{Nf6} and goes after {e5}', 'IF', [
  ['Ng4', 'Quiere recuperar en {e5}.', 'They want to win {e5} back.', 'g4e5'],
  ['Bf4', 'Lo defiendes. Peón de más.', 'You defend it. A pawn up.', 'f4e5'],
])
S('if-ng8', 2, 'no-toma', '{Nf6} y vuelve a casa: error', '{Nf6} and goes home: a mistake', 'IF', [
  ['Ng8', 'Peón y dos turnos perdidos.', 'A pawn and two moves lost.', 'g8e7'],
  ['Bc4', 'Alfil contra {f7} y enroque.', 'Bishop against {f7}, then castling.', 'c4f7'],
], bad)
S('if-nxe5', 2, 'no-toma', '{Nf6} y come con el caballo: error', '{Nf6} and takes with the knight: a mistake', 'IF', [
  ['Nxe5', 'Cree que recupera el peón.', 'They think they win the pawn back.', 'e5f3'],
  ['Nxe5', 'Tu caballo lo defendía: pieza gratis.', 'Your knight was defending it: a free piece.', 'e5f7'],
], bad)
S('i-nxd4', 2, 'no-toma', 'Toma con el caballo', 'Takes with the knight', 'I', [
  ['Nxd4', 'Come con el caballo.', 'They take with the knight.', 'd4f3'],
  ['Nxd4', 'Retomas.', 'You take back.', 'd4f5'],
  'exd4',
  ['Qxd4', 'La posición de siempre, por otro camino.', 'The usual position, by another road.', 'd4g7'],
])
S('i-d5', 3, 'no-toma', 'Contesta {d5}: error', 'Answers {d5}: a mistake', 'I', [
  ['d5', 'Todo el centro en juego… y {e5} sin defensa suficiente.', 'The whole centre is at stake… and {e5} lacks support.', 'd5e4'],
  ['Nxe5', 'Peón, y atacas {c6}.', 'A pawn, and you hit {c6}.', 'e5c6'],
], bad)
S('i-f6', 1, 'no-toma', 'Defiende con {f6}: error', 'Defends with {f6}: a mistake', 'I', [
  ['f6', 'Abre la diagonal hacia su rey.', 'It opens the diagonal to their king.', 'f6e5'],
  ['Bc4', 'Ocupas esa diagonal: no podrá enrocar.', 'You take that diagonal: they cannot castle.', 'c4g8'],
], bad)
S('i-bb4', 1, 'no-toma', 'Da un jaque en {b4}: error', 'Gives a check on {b4}: a mistake', 'I', [
  ['Bb4+', 'Un jaque que no defiende {e5}.', 'A check that does not defend {e5}.', 'b4e1'],
  ['c3', 'Lo echas.', 'You kick it.', 'c3b4'],
  ['Ba5', 'Se queda lejos.', 'It stays far away.', 'a5c3'],
  ['d5', 'Echas al caballo, y {e5} se queda sin defensa.', 'You kick the knight, and {e5} loses its defender.', 'd5c6'],
], bad)
S('i-bb4-bd6', 2, 'no-toma', 'Da un jaque y vuelve a {d6}', 'Gives a check, then back to {d6}', 'I Bb4+ c3', [
  ['Bd6', 'Defiende {e5} tapando su peón d.', 'It defends {e5} but blocks the d-pawn.', 'd6e5'],
  ['Bb5', 'Atacas al otro defensor de {e5}.', 'You hit the other defender of {e5}.', 'b5c6'],
])
S('i-bd6', 2, 'no-toma', 'Defiende con {Bd6}', 'Defends with {Bd6}', 'I', [
  ['Bd6', 'Encierra a su otro alfil.', 'It shuts in the other bishop.', 'd6e5'],
  ['dxe5', 'Cambias: su alfil o su caballo tendrán que moverse otra vez.', 'You trade: the bishop or the knight will have to move again.', 'e5d6'],
])
S('i-bc5', 1, 'no-toma', 'Pone el alfil en {c5}: error', 'Puts the bishop on {c5}: a mistake', 'I', [
  ['Bc5', 'Tu peón ataca esa casilla.', 'Your pawn attacks that square.', 'c5d4'],
  ['dxc5', 'Alfil gratis.', 'A free bishop.'],
], bad)
S('i-qf6', 3, 'no-toma', 'Defiende con {Qf6}: error', 'Defends with {Qf6}: a mistake', 'I', [
  ['Qf6', 'La dama, demasiado pronto.', 'The queen, too early.', 'f6e5'],
  ['d5', 'Echas al caballo.', 'You kick the knight.', 'd5c6'],
], bad)
S('i-f5', 3, 'no-toma', 'Contraataca con {f5}: error', 'Hits back with {f5}: a mistake', 'I', [
  ['f5', 'Abre su propio rey.', 'They open their own king.', 'f5e4'],
  ['Nxe5', 'Peón, y tu dama ya mira a {h5}.', 'A pawn, and your queen already eyes {h5}.', 'd1h5'],
], bad)
S('i-h6', 3, 'no-toma', 'Pierde un turno con {h6}: error', 'Loses a move with {h6}: a mistake', 'I', [
  ['h6', 'No defiende nada.', 'It defends nothing.', 'h6g5'],
  ['d5', 'Echas al defensor de {e5}. Luego, {Nxe5}.', 'You kick the {e5} defender. Then {Nxe5}.', 'd5c6'],
], bad)
S('i-qe7', 3, 'no-toma', 'Defiende con {Qe7}: error', 'Defends with {Qe7}: a mistake', 'I', [
  ['Qe7', 'Encierra a su alfil.', 'It shuts in the bishop.', 'e7e5'],
  ['d5', 'El caballo tiene que volver.', 'The knight has to go back.', 'd5c6'],
], bad)

// ── No llega a la Escocesa ──
withoutNc6({ S }, 'antes')
S('no-d6-nc6', 1, 'antes', 'Segunda jugada {d6} y luego {Nc6}', 'Second move {d6}, then {Nc6}', 'e4 e5 Nf3 d6 d4', [
  ['Nc6', 'Entra en la Escocesa por otro camino.', 'They enter the Scotch by another road.', 'c6d4'],
  ['d5', 'La misma respuesta: ganas sitio.', 'The same answer: you gain space.', 'd5c6'],
])
S('no-d6-nf6', 2, 'antes', 'Segunda jugada {d6} y {Nf6}', 'Second move {d6} and {Nf6}', 'e4 e5 Nf3 d6 d4', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['dxe5', 'Tomas.', 'You take.', 'e5f6'],
  ['Nxe4', 'Come {e4}.', 'They take {e4}.', 'e4f2'],
  ['Qd5', 'Atacas el caballo y miras a {f7}.', 'You hit the knight and eye {f7}.', 'd5e4'],
])
S('no-d6-nf6-dxe5', 2, 'antes', 'Segunda jugada {d6}, {Nf6} y retoma: error', 'Second move {d6}, {Nf6} and takes back: a mistake', 'e4 e5 Nf3 d6 d4 Nf6 dxe5', [
  ['dxe5', 'Retoma y pierde un peón.', 'They take back and lose a pawn.', 'e5d4'],
  ['Qxd8+', 'Cambias damas.', 'You trade queens.'],
  'Kxd8',
  ['Nxe5', 'Peón, y atacas {f7}.', 'A pawn, and you hit {f7}.', 'e5f7'],
], bad)
S('no-stafford', 2, 'antes', 'La Petrov y el Gambito Stafford', 'The Petrov and the Stafford Gambit', 'e4 e5 Nf3 Nf6 Nxe5', [
  ['Nc6', 'El Gambito Stafford: ofrece un peón a cambio de trampas.', 'The Stafford Gambit: a pawn in exchange for traps.', 'c6e5'],
  ['Nxc6', 'Acepta: cambias caballos y te quedas el peón.', 'Accept: you trade knights and keep the pawn.', 'c6d8'],
  ['dxc6', 'Abre paso a sus piezas.', 'It opens the way for their pieces.', 'c6d5'],
  ['d3', 'Defiendes {e4} y no abres nada. La guía contra el Stafford te enseña el resto.', 'You defend {e4} and open nothing. The guide against the Stafford shows you the rest.', 'd3e4'],
])
S('no-bc5', 1, 'antes', 'No defiende {e5} y saca {Bc5}: error', 'Leaves {e5} and plays {Bc5}: a mistake', 'e4 e5 Nf3', [
  ['Bc5', 'Desarrolla sin defender {e5}.', 'They develop without defending {e5}.', 'c5f2'],
  ['Nxe5', 'Peón gratis.', 'A free pawn.', 'e5f7'],
], bad)
S('no-qf6', 2, 'antes', 'Defiende {e5} con la dama: error', 'Defends {e5} with the queen: a mistake', 'e4 e5 Nf3', [
  ['Qf6', 'La dama ocupa la casilla del caballo.', 'The queen takes the knight’s square.', 'f6e5'],
  ['Nc3', 'Sacas pieza y amenazas {Nd5}, contra la dama y {c7}.', 'You develop and threaten {Nd5}, against the queen and {c7}.', 'c3d5'],
], bad)
S('no-f6', 1, 'antes', 'Defiende {e5} con {f6}: error', 'Defends {e5} with {f6}: a mistake', 'e4 e5 Nf3', [
  ['f6', 'La peor forma de defender {e5}.', 'The worst way to defend {e5}.', 'f6e5'],
  ['Nxe5', '¡Tómalo igual! Si come tu caballo, {Qh5+} y su rey no tiene paz.', 'Take it anyway! If they take your knight, {Qh5+} and their king has no peace.', 'd1h5'],
], bad)
S('no-d5', 2, 'antes', 'Contraataca con {d5}', 'Hits back with {d5}', 'e4 e5 Nf3', [
  ['d5', 'Ataca {e4} en vez de defender.', 'They hit {e4} instead of defending.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.', 'd5c6'],
  ['Qxd5', 'Retoma con la dama.', 'The queen takes back.', 'd5f3'],
  ['Nc3', 'Sacas pieza atacándola.', 'You develop and hit it.', 'c3d5'],
])

// ── Planes ──
P('asalto', 1, 'Enroque largo y peones al ataque', 'Castle long and send the pawns', 'ND Nf6 Bf4 Be7 O-O-O', [
  ['f3', 'Aseguras {e4}.', 'You make {e4} safe.'],
  ['g4', 'Empieza la carrera.', 'The race begins.'],
  ['h4', 'Otro peón en marcha.', 'Another pawn joins.'],
  ['g5', 'Echas al caballo que protege a su rey.', 'You kick the knight that guards their king.'],
], 'Tu rey está en un lado y tus peones atacan en el otro. No los muevas si él también enroca largo.', 'Your king is on one side and your pawns attack on the other. Do not do it if they castle long too.')
P('empuja-f4', 1, 'Contra {Bc5}: prepara {f4}', 'Against {Bc5}: prepare {f4}', 'BQC O-O O-O', [
  ['Nd2', 'El caballo que faltaba.', 'The missing knight.'],
  ['f4', 'Ganas sitio y le quitas {e5}.', 'You gain space and take {e5} away.'],
  ['N2f3', 'Dos caballos en el centro.', 'Two knights in the centre.'],
  ['e5', 'Echas a su dama de {f6}.', 'You kick the queen from {f6}.'],
], '{d4} bien sujeto primero; {f4} y {e5}, después.', 'First hold {d4} firmly; then {f4} and {e5}.')
P('contra-d5', 2, 'Contra {Nf6}: todos a {d5}', 'Against {Nf6}: everyone at {d5}', 'FB d5 exd5 cxd5 O-O Be7 c4', [
  ['Nc3', 'Otro atacante.', 'One more attacker.'],
  ['Qf3', 'La dama también.', 'The queen too.'],
  ['Bg5', 'Molestas al defensor.', 'You bother the defender.'],
  ['Rad1', 'Todas tus piezas miran a {d5}.', 'All your pieces eye {d5}.'],
], 'Si {d5} se queda solo, será tu objetivo toda la partida.', 'If {d5} is left alone, it will be your target all game.')
P('gana-sitio', 2, 'Contra {d6}: avanza por el lado de la dama', 'Against {d6}: push on the queenside', 'DD Nce7 c4 Nf6 Nc3', [
  ['Be2', 'Desarrollas.', 'You develop.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['b4', 'Preparas {c5}.', 'You prepare {c5}.'],
  ['c5', 'Rompes contra {d6}.', 'You break against {d6}.'],
], 'Tu peón de {d5} le quita casillas. No tengas prisa: tienes más sitio.', 'Your {d5} pawn takes squares away. Take your time: you have more space.')

// ── Lo que no debes hacer ──
V('suelta-d4', 1, 'Olvidar que {d4} está atacado dos veces', 'Forgetting that {d4} is hit twice', 'X Bc5', 'Bc4', 'Nxd4', 'Dos atacantes y un defensor: pierdes el caballo.', 'Two attackers and one defender: you lose the knight.', 'Be3', 'Cuenta siempre: con {Be3} sois dos contra dos.', 'Always count: with {Be3} it is two against two.')
V('sin-c3', 1, 'No defender {d4} por tercera vez', 'Not defending {d4} a third time', 'B Qf6', 'Be2', 'Bxd4', 'Ahora son tres atacantes contra dos defensores.', 'Now it is three attackers against two defenders.', 'c3', 'El peón es el mejor defensor.', 'A pawn is the best defender.')
V('tapa-dama', 2, 'Tapar a tu dama con {Bd3}', 'Blocking your queen with {Bd3}', 'X Nf6', 'Bd3', 'Nxd4', 'Tu alfil corta la columna: nadie defiende {d4}.', 'Your bishop cuts the file: nobody defends {d4}.', 'Nxc6', 'Primero cambias caballos. Después, {Bd3}.', 'Trade knights first. Then {Bd3}.')
V('clavada-e5', 2, 'Contestar mal a la clavada de {Qe7}', 'Answering the {Qe7} pin badly', 'NF Qe7', 'Bf4', 'Qb4+', 'Su dama escapa con jaque y el caballo se salva.', 'Their queen escapes with check, and the knight is saved.', 'Be3', 'Tapando la columna, tu peón ya puede comer.', 'With the file blocked, your pawn can take.')

// ── Partidas ──
const trap = { bad: true, ask: true }
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('PDbebBjk', source('PDbebBjk'),
  'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4 Ne5 Be2 Qg6 O-O d6 f4 Qxe4 Bf2 Bxd4 cxd4 N5g6 g3 O-O Nc3 Qf5 d5 a6 Re1 Kh8 Rc1 Bd7 Bf3 Rac8 Qb3 b5 Ne2 Qh3 Nd4 Bg4 Bg2 Qh5 h4 Ng8 Rc6 Nf6 Rxa6 Bd7 Nxb5 Rb8 a4 Ng4 Bf3 Qh6 Qc4 Nxh4 Bxg4 Bxg4 gxh4 Bf3 f5 Qh5 Qf4 Bxd5 Nxc7 Bb7 Rb6 f6 Bd4 Qf7 Ne6 Rg8 Kf2 Rbc8 Bc3 Bd5 a5 Rc4 Nd4 Ba8 Qxd6 Qh5 Qf4 Rcc8 Rbe6',
  'Magnus Carlsen', 'Peter Leko', ['Nankín', 'Nanjing'], 2009, '1-0', ['Carlsen juega la línea de {Bc5} de la guía y da un peón para desarrollarse más rápido.', 'Carlsen plays the guide’s {Bc5} line and gives a pawn for quicker development.'], [
    [11, 'El tercer defensor de {d4}, como en la guía.', 'The third defender of {d4}, as in the guide.', 'c3d4'],
    [15, 'Un paso atrás, y {f4} en la recámara.', 'One step back, with {f4} up his sleeve.', 'f2f4'],
    [20, 'Leko come {e4} y ataca tu alfil. ¿Qué haces?', 'Leko takes {e4} and hits your bishop. What do you do?', { ask: true }],
    [21, 'Lo aparta sin dejar de sostener {d4}. El peón es el precio de un gran desarrollo.', 'It steps aside and still holds {d4}. The pawn is the price of fast development.', 'f2d4'],
    [25, 'Prepara la caza de la dama negra.', 'He prepares to hunt the black queen.', 'g3f4'],
    [47, 'La torre entra en {c6} y ataca {a6}.', 'The rook lands on {c6} and hits {a6}.', 'c6a6'],
    [51, 'Recupera con intereses: ya tiene un peón de más.', 'He wins it back with interest: he is a pawn up now.', 'b5c7'],
    [64, 'Leko defiende su alfil de {f3}. ¿Con qué pieza lo atacas otra vez?', 'Leko defends his {f3} bishop. Which piece hits it again?', { ask: true }],
    [65, 'Dama a {f4}: ataca el alfil, y {c7} está a punto de caer.', 'Queen to {f4}: it hits the bishop, and {c7} is about to fall.', 'f4f3'],
    [67, 'Cae {c7}, y el alfil de {d5} vuelve a estar atacado.', '{c7} falls, and the {d5} bishop is hit again.', 'c7d5'],
    [87, 'Las piezas blancas mandan en todo el centro. Leko se rindió.', 'The white pieces rule the whole centre. Leko resigned.', 'e6e8'],
  ])
J('zfa9ZxY0', source('zfa9ZxY0'),
  'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 Bd3 d6 Nc3 Be7 h3 O-O O-O Nd7 b3 Bf6 Bb2 Bd4 Na4 Bxb2 Nxb2 a5 a4 Nc5 Qd2 Re8 Rae1 Qf6 Nc4 Nxd3 cxd3 Qd4 Nxa5 Qb6 b4 c5 Rb1 cxb4 Nc4 Qc6 a5 Be6 Rxb4 d5 exd5 Bxd5 Rc1 Qg6 Ne3 Rxa5 Rg4 Qb6 Nf5 g6 Qc3 f6 Ne3 Be6 Rb4 Qd6 Rd4 Qe5 Nc4 Bxc4 Qxc4+ Qe6 Qxc7 Re7 Qd8+',
  'Ian Nepomniachtchi', 'Levon Aronian', ['Internet', 'Online'], 2017, '1-0', ['Partida muy rápida por internet: gana quien ve los ataques dobles.', 'A very fast online game: whoever sees the double attacks wins.'], [
    [11, 'La línea de {Nf6} de la guía: cambio en {c6} y alfil a {d3}.', 'The guide’s {Nf6} line: a trade on {c6} and bishop to {d3}.', 'd3e4'],
    [42, 'Aronian come en {b4}. ¿Dónde salta tu caballo?', 'Aronian takes on {b4}. Where does your knight jump?', { ask: true }],
    [43, 'Se salva atacando la dama.', 'It saves itself by hitting the queen.', 'c4b6'],
    [54, 'Come un peón y descuida su dama. ¿Quién la ataca?', 'He takes a pawn and neglects his queen. Who hits it?', trap],
    [55, 'La torre, por la cuarta fila.', 'The rook, along the fourth rank.', 'g4g6'],
    [66, 'La dama y la torre, en la misma fila. ¿Lo ves?', 'Queen and rook on the same rank. Do you see it?', trap],
    [67, 'El caballo ataca a las dos a la vez.', 'The knight hits both at once.', 'c4e5'],
    [72, 'Defiende, pero deja dos torres sueltas.', 'He defends, but leaves two loose rooks.', 'e7c7'],
    [73, 'Jaque, y atacas las dos torres. Aronian se rindió.', 'Check, and you hit both rooks. Aronian resigned.', 'd8a5'],
  ])
J('uk4cXCIh', source('uk4cXCIh'),
  'e4 Nc6 d4 e5 Nf3 exd4 Nxd4 Qh4 Nc3 Bb4 Be2 Nf6 O-O Bxc3 Nf5 Qxe4 Bd3 Qg4 f3 Qa4 bxc3 O-O Nxg7 Kxg7 Bh6+ Kxh6 Qd2+ Kh5 g4+ Nxg4 fxg4+ Qxg4+ Kh1 d6 Rf6 Qg5 Be2+ Bg4 Bxg4+',
  'Sergey Karjakin', 'Vasily Malinin', ['Sudak', 'Sudak'], 2002, '1-0', ['La dama negra sale a {h4} a por un peón, y su rey acaba en mitad del tablero.', 'The black queen goes to {h4} for a pawn, and the king ends up in the middle of the board.'], [
    [8, 'Por otro orden, la línea de {Qh4}.', 'By another move order, the {Qh4} line.', 'h4e4'],
    [11, 'Como en la guía: que coma {e4} si quiere.', 'As in the guide: let them take {e4} if they like.', 'e2h5'],
    [14, 'Come tu caballo. En vez de retomar, ¿qué ves?', 'He takes your knight. Instead of taking back, what do you see?', { ask: true }],
    [15, 'Primero ataca la dama.', 'First he hits the queen.', 'f5h4'],
    [16, 'La dama come y se queda en el centro. ¿Cómo la atacas sacando pieza?', 'The queen takes and stays in the centre. How do you hit it while developing?', { ask: true }],
    [17, 'Alfil a {d3}: cada jugada, una amenaza.', 'Bishop to {d3}: every move makes a threat.', 'd3e4'],
    [22, 'Enroca justo donde apuntan tus piezas. ¿Cómo rompes?', 'He castles right where your pieces aim. How do you break through?', trap],
    [23, 'Un caballo por abrir al rey.', 'A knight to open up the king.', 'g7e8'],
    [24, 'Lo toma. ¿Y ahora?', 'He takes. And now?', { ask: true }],
    [25, 'También el alfil: el rey tiene que salir a pasear.', 'The bishop too: the king has to go for a walk.', 'h6g7'],
    [34, 'El rey está en {h5}. ¿Cómo cierras la jaula?', 'The king is on {h5}. How do you close the cage?', trap],
    [35, 'La torre le quita la sexta fila: ya no puede volver.', 'The rook takes the sixth rank: he cannot go back.', 'f6h6'],
    [39, 'El mate ya no se para. Malinin se rindió.', 'Mate cannot be stopped. Malinin resigned.', 'g4h5'],
  ])

save(
  {
    id: 'escocesa', eco: 'C45', color: 'white', start: 'e4 e5 Nf3 Nc6 d4', reachFrom: 1,
    name: ['Escocesa', 'Scotch Game'],
    lead: ['Abres el centro en la tercera jugada con {d4} y retomas con el caballo. Piezas libres y más sitio.', 'You open the centre on move three with {d4} and take back with the knight. Free pieces and more space.'],
    honest: ['Fácil de entender y con muchos errores comunes que castigar. A cambio, el centro se abre pronto: hay que contar bien quién defiende {d4}.', 'Easy to understand, with many common mistakes to punish. In return, the centre opens early: you must count who defends {d4}.'],
  },
  [['nxd4', 'Cambia caballos: {Nxd4}', 'Trades knights: {Nxd4}'], ['bc5', 'Alfil a {c5}', 'Bishop to {c5}'], ['nf6', 'Caballo a {f6}', 'Knight to {f6}'], ['cuartas', 'Otras cuartas jugadas', 'Other fourth moves'], ['no-toma', 'No toma en {d4}', 'Does not take on {d4}'], ['antes', 'No llega a la Escocesa', 'Never reaches the Scotch']],
)
