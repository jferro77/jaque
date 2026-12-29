// Siciliana abierta (1.e4 c5 2.Cf3 y 3.d4), con blancas: respuesta a las cuatro Sicilianas y a las demás. node scripts/guides/abierta.mjs
import { maker } from './maker.mjs'
const api = maker([
  // Las que se apoyan en otra van antes que ella.
  ['NB', 'NE Be6 f3'],
  ['NE', 'NJ e5 Nb3'],
  ['NS', 'NJ e6 f3'],
  ['NJ', 'DN a6 Be3'],
  ['DC', 'DY Nc6 Bc4'],
  ['DY', 'DR Bg7 f3 O-O Qd2'],
  ['DR', 'DN g6 Be3'],
  ['DN', 'DD Nf6 Nc3'],
  ['DD', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4'],
  ['CR', 'CD Nf6 Bg5'],
  ['CX', 'CD Nxd4 Qxd4'],
  ['CD', 'CC d6 Nc3'],
  ['VS', 'CF e5 Ndb5'],
  ['VE', 'CF e6 Ndb5'],
  ['CF', 'CC Nf6 Nc3'],
  ['AG', 'CC g6 c4 Bg7 Be3'],
  ['LW', 'KL a6 Nd6+ Bxd6 Qxd6'],
  ['KL', 'CC e5 Nb5'],
  ['XE', 'XX e6 Nc3'],
  ['XX', 'CC Nxd4 Qxd4'],
  ['CC', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4'],
  ['TQ', 'TA Qc7 Be3'],
  ['TS', 'TA a6 Be3'],
  ['TC', 'TA Bc5 Be3'],
  ['TA', 'EE Nc6 Nc3'],
  ['KA', 'EE a6 Bd3'],
  ['FB', 'EF Bb4 e5'],
  ['EF', 'EE Nf6 Nc3'],
  ['EE', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4'],
  ['OK', 'e4 c5 Nf3 a6 c3'],
  ['NI', 'e4 c5 Nf3 Nf6 e5'],
])
const { S, P, V, J, save } = api
const bad = { mistake: 0 }

// ── 2…d6: Najdorf y Scheveningen ──
S('principal', 1, 'najdorf', 'Un plan que vale para casi todo', 'One plan that works almost everywhere', '', [
  ['e4', 'Ocupas el centro y abres paso a tus piezas.', 'You take the centre and open the way for your pieces.'],
  ['c5', 'La Siciliana: vigila {d4} desde un lado.', 'The Sicilian: they watch {d4} from the side.', 'c5d4'],
  ['Nf3', 'Preparas {d4}.', 'You prepare {d4}.', 'f3d4'],
  ['d6', 'Frena {e5} y abre paso a su alfil.', 'They stop {e5} and free the bishop.', 'd6e5'],
  ['d4', '¡Abre! Cambias un peón central por columnas y desarrollo.', 'Open up! You trade a centre pawn for open files and development.', 'd4c5'],
  'cxd4',
  ['Nxd4', 'Tu caballo manda en el centro.', 'Your knight rules the centre.', 'd4f5'],
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nc3', 'Lo defiendes desarrollando.', 'You defend it with a new piece.', 'c3e4'],
  ['a6', 'La Najdorf: te quita {b5}.', 'The Najdorf: they take {b5} away.', 'a6b5'],
  ['Be3', 'Empieza tu plan: {Be3}, {f3}, {Qd2}, enroque largo y {g4}.', 'Your plan begins: {Be3}, {f3}, {Qd2}, long castling and {g4}.', 'e3d4'],
  ['e5', 'Echa a tu caballo, pero deja débil {d5}.', 'They kick your knight but weaken {d5}.', 'e5d4'],
  ['Nb3', 'Te retiras cerca. {d5} es ahora tu casilla.', 'You step back nearby. {d5} is now your square.', 'c3d5'],
  ['Be6', 'La vigila.', 'They guard it.', 'e6d5'],
  ['f3', 'Sostienes {e4} y preparas {g4}.', 'You hold {e4} and prepare {g4}.', 'f3g4'],
  'Be7',
  ['Qd2', 'Todo listo para enrocar largo.', 'All set to castle long.', 'd2e3'],
  ['O-O', 'Ya sabes adónde atacar.', 'Now you know where to attack.'],
  ['O-O-O', 'Reyes en lados opuestos: quien ataca antes, gana.', 'Kings on opposite sides: whoever attacks first wins.'],
  'Nbd7',
  ['g4', 'Tus peones van a por su rey.', 'Your pawns go for their king.', 'g4g5'],
  ['b5', 'Y los suyos a por el tuyo.', 'And theirs go for yours.', 'b5b4'],
  ['g5', 'Echas al caballo que lo defiende.', 'You kick the defending knight.', 'g5f6'],
  ['b4', 'Contraataca.', 'They hit back.', 'b4c3'],
  ['Ne2', 'Lo salvas y lo llevas hacia su rey.', 'You save it and bring it closer to their king.', 'e2g3'],
  'Ne8',
  ['f4', 'Abres más líneas. La carrera está igualada: no te pares.', 'You open more lines. The race is level: do not stop.', 'f4e5'],
])
S('ne-be7', 1, 'najdorf', '…{a6}, …{e5} y …{Be7}', '…{a6}, …{e5} and …{Be7}', 'NE', [
  ['Be7', 'Cambia el orden.', 'They change the order.'],
  ['f3', 'Tú, igual: sostienes {e4} y preparas {g4}.', 'You carry on: hold {e4} and prepare {g4}.', 'f3g4'],
  'O-O',
  ['Qd2', 'Y enroque largo.', 'Then castle long.', 'd2e3'],
])
S('nb-d5', 2, 'najdorf', '…{a6}, …{e5} y el golpe …{d5}', '…{a6}, …{e5} and the …{d5} break', 'NB', [
  ['d5', 'Rompe pronto.', 'An early break.', 'd5e4'],
  ['exd5', 'Tomas: su centro pierde un peón y tú sigues desarrollando.', 'You take: their centre loses a pawn and you keep developing.', 'd5e6'],
])
S('nb-h5', 3, 'najdorf', '…{a6}, …{e5} y …{h5}', '…{a6}, …{e5} and …{h5}', 'NB', [
  ['h5', 'Te quita {g4}.', 'They take {g4} away.', 'h5g4'],
  ['Qd2', 'Sigue con el plan. Su rey ya no estará cómodo en corto.', 'Carry on. Their king will not be as happy castling short.', 'd2e3'],
])
S('nb-be7-nbd7', 2, 'najdorf', '…{Be7} y …{Nbd7} sin enrocar', '…{Be7} and …{Nbd7} without castling', 'NB Be7 Qd2', [
  ['Nbd7', 'Espera para enrocar.', 'They delay castling.', 'd7f6'],
  ['O-O-O', 'Tú no esperes.', 'You do not wait.'],
])
S('nb-nbd7', 2, 'najdorf', '…{Be6} y …{Nbd7}', '…{Be6} and …{Nbd7}', 'NB', [
  ['Nbd7', 'Refuerza {f6}.', 'They back up {f6}.', 'd7f6'],
  ['Qd2', 'El plan de siempre.', 'The usual plan.', 'd2e3'],
])
S('ne-nc6', 2, 'najdorf', '…{a6}, …{e5} y …{Nc6}', '…{a6}, …{e5} and …{Nc6}', 'NE', [
  ['Nc6', 'Desarrolla.', 'They develop.', 'c6d4'],
  ['f3', 'Tú, igual: sostienes {e4} y preparas {g4}.', 'You carry on: hold {e4} and prepare {g4}.', 'f3g4'],
])
S('ne-nbd7', 3, 'najdorf', '…{a6}, …{e5} y …{Nbd7}', '…{a6}, …{e5} and …{Nbd7}', 'NE', [
  ['Nbd7', 'Refuerza {f6}.', 'They back up {f6}.', 'd7f6'],
  ['f3', 'Tú, igual: sostienes {e4} y preparas {g4}.', 'You carry on: hold {e4} and prepare {g4}.', 'f3g4'],
])
S('nj-ng4', 2, 'najdorf', '…{a6} y …{Ng4}: persigue tu alfil', '…{a6} and …{Ng4}: chasing your bishop', 'NJ', [
  ['Ng4', 'Quiere cambiar tu alfil.', 'They want to trade your bishop.', 'g4e3'],
  ['Bg5', 'Lo salvas y molestas a {e7}.', 'You save it and bother {e7}.', 'g5e7'],
  ['h6', 'Insiste.', 'They insist.', 'h6g5'],
  ['Bh4', 'Te quedas en la diagonal.', 'You stay on the diagonal.', 'h4g5'],
  ['g5', 'Gana tiempo, pero su rey se queda sin casa.', 'They gain time, but their king loses its home.', 'g5h4'],
  ['Bg3', 'Tranquilo.', 'Stay calm.', 'g3d6'],
  'Bg7',
  ['Be2', 'Atacas el caballo de {g4}. Luego, {h4} abrirá su flanco.', 'You hit the {g4} knight. Then {h4} will open up their side.', 'e2g4'],
])
S('ns-b5', 1, 'najdorf', '…{a6} y …{e6}', '…{a6} and …{e6}', 'NJ', [
  ['e6', 'Más sólido: no debilita {d5}.', 'More solid: {d5} stays strong.', 'e6d5'],
  ['f3', 'Tu plan no cambia.', 'Your plan does not change.', 'f3e4'],
  ['b5', 'Corre a por tu flanco.', 'They rush at your queenside.', 'b5b4'],
  ['Qd2', 'Dama lista.', 'Queen ready.', 'd2e3'],
  'Nbd7',
  ['g4', 'Adelante, incluso antes de enrocar.', 'Go, even before castling.', 'g4g5'],
  ['h6', 'Frena {g5}.', 'They hold {g5} back.', 'h6g5'],
  ['O-O-O', 'Rey a salvo y torre al centro.', 'King safe and rook to the centre.'],
  'Bb7',
  ['h4', 'Preparas {g5} con más fuerza.', 'You prepare {g5} with more force.', 'h4g5'],
])
S('ns-be7', 1, 'najdorf', '…{a6}, …{e6} y …{Be7}', '…{a6}, …{e6} and …{Be7}', 'NS', [
  ['Be7', 'Prepara el enroque.', 'They prepare to castle.'],
  ['Qd2', 'Dama lista.', 'Queen ready.', 'd2e3'],
  'O-O',
  ['O-O-O', 'Y ahora {g4}.', 'And now {g4}.', 'g2g4'],
])
S('ns-be7-nbd7', 3, 'najdorf', '…{a6}, …{e6}, …{Be7} y …{Nbd7}', '…{a6}, …{e6}, …{Be7} and …{Nbd7}', 'NS Be7 Qd2', [
  ['Nbd7', 'No enroca todavía.', 'Not castling yet.', 'd7f6'],
  ['g4', 'Adelante, incluso antes de enrocar.', 'Go, even before castling.', 'g4g5'],
])
S('ns-be7-b5', 3, 'najdorf', '…{a6}, …{e6}, …{Be7} y …{b5}', '…{a6}, …{e6}, …{Be7} and …{b5}', 'NS Be7 Qd2', [
  ['b5', 'Corre a por tu flanco.', 'They rush at your queenside.', 'b5b4'],
  ['g4', 'Adelante, incluso antes de enrocar.', 'Go, even before castling.', 'g4g5'],
])
S('ns-nc6', 2, 'najdorf', '…{a6}, …{e6} y …{Nc6}', '…{a6}, …{e6} and …{Nc6}', 'NS', [
  ['Nc6', 'Presiona {d4}.', 'They press {d4}.', 'c6d4'],
  ['Qd2', 'Bien defendido.', 'Well defended.', 'd2d4'],
  'Be7',
  ['O-O-O', 'Y ahora {g4}.', 'And now {g4}.', 'g2g4'],
])
S('ns-qc7', 3, 'najdorf', '…{a6}, …{e6} y …{Qc7}', '…{a6}, …{e6} and …{Qc7}', 'NS', [
  ['Qc7', 'Mira la columna c.', 'It eyes the c-file.', 'c7c3'],
  ['Qd2', 'Luego, enroque largo y {g4}.', 'Then castle long and {g4}.', 'd2e3'],
])
S('nj-nc6', 2, 'najdorf', '…{a6} y …{Nc6}', '…{a6} and …{Nc6}', 'NJ', [
  ['Nc6', 'Presiona {d4}.', 'They press {d4}.', 'c6d4'],
  ['f3', 'El mismo plan: tu alfil ya cuida {d4}.', 'The same plan: your bishop already guards {d4}.', 'f3g4'],
])
S('nj-g6', 2, 'najdorf', '…{a6} y …{g6}: un Dragón lento', '…{a6} and …{g6}: a slow Dragon', 'NJ', [
  ['g6', 'Mezcla Najdorf y Dragón.', 'A mix of Najdorf and Dragon.', 'f8g7'],
  ['f3', 'Le quitas {g4} antes de nada.', 'You take {g4} away first.', 'f3g4'],
  'Bg7',
  ['Qd2', 'El plan de siempre, con un turno de ventaja.', 'The usual plan, a move ahead.', 'e3h6'],
])
S('nj-b5', 2, 'najdorf', '…{a6} y …{b5} enseguida', '…{a6} and …{b5} at once', 'NJ', [
  ['b5', 'Quiere {b4} para ganar {e4}.', 'They want {b4} to win {e4}.', 'b5b4'],
  ['f3', 'Ya puede avanzar: {e4} está segura.', 'Let them push: {e4} is safe.', 'f3e4'],
])
S('nj-nbd7', 3, 'najdorf', '…{a6} y …{Nbd7}', '…{a6} and …{Nbd7}', 'NJ', [
  ['Nbd7', 'Refuerza {f6}.', 'They back up {f6}.', 'd7f6'],
  ['f3', 'Tu plan no cambia.', 'Your plan does not change.', 'f3e4'],
])
S('sch-be7', 2, 'najdorf', '…{e6} sin …{a6}: Scheveningen', '…{e6} without …{a6}: Scheveningen', 'DN', [
  ['e6', 'Un centro pequeño y elástico.', 'A small, flexible centre.', 'e6d5'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
  'Be7',
  ['f3', 'Sostienes {e4} y preparas {g4}.', 'You hold {e4} and prepare {g4}.', 'f3g4'],
  'O-O',
  ['Qd2', 'Dama lista.', 'Queen ready.', 'd2e3'],
  'Nc6',
  ['O-O-O', 'Y ahora {g4}.', 'And now {g4}.', 'g2g4'],
])
S('sch-nc6', 2, 'najdorf', '…{e6} y …{Nc6}', '…{e6} and …{Nc6}', 'DN e6 Be3', [
  ['Nc6', 'Presiona {d4}.', 'They press {d4}.', 'c6d4'],
  ['f3', 'El mismo plan: tu alfil ya cuida {d4}.', 'The same plan: your bishop already guards {d4}.', 'f3g4'],
  'Be7',
  ['Qd2', 'Luego, enroque largo y {g4}.', 'Then castle long and {g4}.', 'd2e3'],
])

// ── 2…d6: Dragón ──
S('dc-principal', 1, 'dragon', 'El Dragón: tu ataque más peligroso', 'The Dragon: your most dangerous attack', 'DN', [
  ['g6', 'Su alfil irá a {g7}.', 'Their bishop heads for {g7}.', 'f8g7'],
  ['Be3', 'El mismo plan. Aquí es donde más duele.', 'The same plan. This is where it hurts most.', 'e3h6'],
  'Bg7',
  ['f3', 'Imprescindible: sin él, {Ng4} caza tu alfil.', 'A must: without it, {Ng4} hunts your bishop.', 'f3g4'],
  'O-O',
  ['Qd2', 'Dama y alfil miran a {h6}.', 'Queen and bishop aim at {h6}.', 'e3h6'],
  'Nc6',
  ['Bc4', 'Frenas {d5}, su mejor jugada, y apuntas a su rey.', 'You stop {d5}, their best move, and aim at their king.', 'c4d5'],
  'Bd7',
  ['O-O-O', 'Rey al otro lado.', 'King to the other side.'],
  'Rc8',
  ['Bb3', 'Apartas el alfil de la torre.', 'You move the bishop out of the rook’s reach.', 'b3f7'],
  ['Ne5', 'Va a {c4}.', 'It heads for {c4}.', 'e5c4'],
  ['Kb1', 'Un paso prudente antes de atacar con {h4} y {g4}.', 'One careful step before attacking with {h4} and {g4}.', 'h2h4'],
])
S('dc-nxd4', 2, 'dragon', 'Dragón: cambio en {d4} y …{Be6}', 'Dragon: a trade on {d4} and …{Be6}', 'DC', [
  ['Nxd4', 'Cambia.', 'They trade.', 'd4f3'],
  ['Bxd4', 'Tu alfil se enfrenta al suyo.', 'Your bishop faces theirs.', 'd4f6'],
  'Be6',
  ['Bb3', 'Dejas que cambie: abrirías la columna a.', 'Let them trade: you would open the a-file.', 'b3e6'],
  'Qa5',
  ['O-O-O', 'Rey al otro lado.', 'King to the other side.'],
  'b5',
  ['Kb1', 'Quitas a tu rey de la vista de su dama y proteges {a2}.', 'You tuck the king away and guard {a2}.'],
])
S('dc-a6', 2, 'dragon', 'Dragón: …{a6}', 'Dragon: …{a6}', 'DC', [
  ['a6', 'Prepara {b5}, pero es lenta.', 'They prepare {b5}, but it is slow.', 'a6b5'],
  ['O-O-O', 'Tú ya puedes atacar.', 'You are ready to attack.'],
])
S('dc-ne5', 2, 'dragon', 'Dragón: …{Ne5}', 'Dragon: …{Ne5}', 'DC', [
  ['Ne5', 'Ataca tu alfil.', 'They hit your bishop.', 'e5c4'],
  ['Bb3', 'Lo guardas: es tu mejor atacante.', 'You keep it: it is your best attacker.', 'b3f7'],
])
S('dc-qa5', 3, 'dragon', 'Dragón: …{Qa5}', 'Dragon: …{Qa5}', 'DC', [
  ['Qa5', 'Mira a {a2}.', 'It eyes {a2}.', 'a5c3'],
  ['O-O-O', 'Rey al otro lado.', 'King to the other side.'],
])
S('dy-a6', 2, 'dragon', 'Dragón: …{a6} sin …{Nc6}', 'Dragon: …{a6} without …{Nc6}', 'DY', [
  ['a6', 'Prepara {b5}, pero es lenta.', 'They prepare {b5}, but it is slow.', 'a6b5'],
  ['O-O-O', 'Tú ya puedes atacar.', 'You are ready to attack.'],
])
S('dy-d5', 2, 'dragon', 'Dragón: …{d5} demasiado pronto', 'Dragon: …{d5} too early', 'DY', [
  ['d5', 'Rompe sin tener el caballo en {c6}.', 'They break without a knight on {c6}.', 'd5e4'],
  ['e5', 'Avanza: ganas espacio atacando el caballo.', 'Push on: you gain space and hit the knight.', 'e5f6'],
])
S('dy-re8', 3, 'dragon', 'Dragón: …{Re8}', 'Dragon: …{Re8}', 'DY', [
  ['Re8', 'Guarda {h8} para su alfil.', 'They keep {h8} for the bishop.'],
  ['O-O-O', 'Tú ya puedes atacar.', 'You are ready to attack.'],
])
S('dy-bd7', 3, 'dragon', 'Dragón: …{Bd7}', 'Dragon: …{Bd7}', 'DY', [
  ['Bd7', 'Desarrolla sin prisa.', 'They develop slowly.'],
  ['O-O-O', 'Tú ya puedes atacar.', 'You are ready to attack.'],
])
S('dr-a6', 3, 'dragon', 'Dragón: …{Bg7} y …{a6}', 'Dragon: …{Bg7} and …{a6}', 'DR Bg7 f3', [
  ['a6', 'Prepara {b5}, pero es lenta.', 'They prepare {b5}, but it is slow.', 'a6b5'],
  ['Qd2', 'Luego, {Bh6} y {h4}.', '{Bh6} and {h4} come next.', 'e3h6'],
])
S('dr-nc6', 1, 'dragon', 'Dragón: …{Nc6} antes de enrocar', 'Dragon: …{Nc6} before castling', 'DR Bg7 f3', [
  ['Nc6', 'Cambia el orden.', 'They change the order.', 'c6d4'],
  ['Qd2', 'El plan de siempre.', 'The usual plan.', 'd2e3'],
  'O-O',
  ['Bc4', 'Y llegas a la línea principal.', 'And you reach the main line.', 'c4d5'],
])
S('dr-ng4', 1, 'dragon', 'Dragón: …{Ng4} sin …{Bg7}', 'Dragon: …{Ng4} without …{Bg7}', 'DR', [
  ['Ng4', 'Salta demasiado pronto.', 'They jump too early.', 'g4e3'],
  ['Bb5+', '¡Jaque! Si tapan en {d7}, tu dama se come el caballo de {g4}.', 'Check! If they block on {d7}, your queen takes the {g4} knight.', 'b5e8'],
], bad)

// ── 2…d6: el resto ──
S('dn-e5', 2, 'd6', '…{Nf6} y …{e5} sin …{a6}', '…{Nf6} and …{e5} without …{a6}', 'DN', [
  ['e5', 'Olvida que tienes un jaque.', 'They forget you have a check.', 'e5d4'],
  ['Bb5+', 'Primero el jaque: tu caballo sigue vivo.', 'Check first: your knight is still alive.', 'b5e8'],
  'Bd7',
  ['Bxd7+', 'Cambias al alfil que cuidaba {d5} y {f5}.', 'You trade the bishop that guarded {d5} and {f5}.', 'd7e8'],
  'Qxd7',
  ['Nf3', 'Y vuelves con calma. {d5} es tuya.', 'Then you calmly go back. {d5} is yours.', 'c3d5'],
])
S('dn-bg4', 3, 'd6', '…{Nf6} y …{Bg4}', '…{Nf6} and …{Bg4}', 'DN', [
  ['Bg4', 'Ataca tu dama.', 'They hit your queen.', 'g4d1'],
  ['f3', 'Ganas un turno y sostienes {e4}.', 'You gain a move and hold {e4}.', 'f3g4'],
])
S('dn-nbd7', 3, 'd6', '…{Nf6} y …{Nbd7}', '…{Nf6} and …{Nbd7}', 'DN', [
  ['Nbd7', 'Tapa a su propio alfil.', 'They block their own bishop.', 'd7e5'],
  ['Bc4', 'Apuntas a {f7} y a {e6}.', 'You aim at {f7} and {e6}.', 'c4f7'],
])
S('dd-nc6', 1, 'd6', '…{d6} y …{Nc6}', '…{d6} and …{Nc6}', 'DD', [
  ['Nc6', 'Dos Sicilianas en una.', 'Two Sicilians in one.', 'c6d4'],
  ['Nc3', 'Desarrollas y esperas a ver qué elige.', 'You develop and wait to see what they choose.', 'c3d5'],
  'Nf6',
  ['Bg5', 'Contra los dos caballos, este alfil: amenaza estropear sus peones.', 'Against both knights, this bishop: it threatens to wreck their pawns.', 'g5f6'],
])
S('dd-e5', 1, 'd6', '…{d6} y …{e5}: jaque y casilla {f5}', '…{d6} and …{e5}: a check and the {f5} square', 'DD', [
  ['e5', 'Echa a tu caballo.', 'They kick your knight.', 'e5d4'],
  ['Bb5+', 'Primero, jaque.', 'Check first.', 'b5e8'],
  'Bd7',
  ['Bxd7+', 'Cambias su alfil bueno.', 'You trade their good bishop.', 'd7e8'],
  'Qxd7',
  ['Nf3', 'Vuelves con ventaja de casillas: {d5} es tuya.', 'You go back with the better squares: {d5} is yours.', 'b1c3'],
])
S('dd-e5-nxd7', 3, 'd6', '…{e5}, jaque y …{Nxd7}', '…{e5}, a check and …{Nxd7}', 'DD e5 Bb5+ Bd7 Bxd7+', [
  ['Nxd7', 'Toma con el caballo.', 'The knight takes.', 'd7f6'],
  ['Nf5', 'Ahora {f5} está libre: atacas {d6} y {g7}.', 'Now {f5} is free: you hit {d6} and {g7}.', 'f5d6'],
])
S('dd-e5-nd7', 2, 'd6', '…{e5}, jaque y …{Nd7}', '…{e5}, a check and …{Nd7}', 'DD e5 Bb5+', [
  ['Nd7', 'Tapa con el caballo.', 'They block with the knight.'],
  ['Nf5', 'Su alfil de {c8} está encerrado: no puede cambiarse por tu caballo.', 'Their {c8} bishop is shut in: it cannot trade itself for your knight.', 'f5d6'],
])
S('dd-a6-nf6', 1, 'd6', '…{d6} y …{a6}', '…{d6} and …{a6}', 'DD', [
  ['a6', 'La Najdorf con otro orden.', 'The Najdorf by another order.', 'a6b5'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
  'Nf6',
  ['Be3', 'Y tu plan de siempre.', 'And your usual plan.', 'e3d4'],
])
S('dd-a6-e6', 2, 'd6', '…{d6}, …{a6} y …{e6}', '…{d6}, …{a6} and …{e6}', 'DD a6 Nc3', [
  ['e6', 'Todo en terreno propio.', 'Everything on their own side.', 'e6d5'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
])
S('dd-a6-b5', 3, 'd6', '…{d6}, …{a6} y …{b5}', '…{d6}, …{a6} and …{b5}', 'DD a6 Nc3', [
  ['b5', 'Avanza sin desarrollar.', 'They push without developing.', 'b5b4'],
  ['a4', 'Lo pinchas enseguida: ese peón no aguanta.', 'You hit it at once: that pawn will not hold.', 'a4b5'],
])
S('dd-a6-e5', 3, 'd6', '…{d6}, …{a6} y …{e5}', '…{d6}, …{a6} and …{e5}', 'DD a6 Nc3', [
  ['e5', 'Sin su caballo en {f6}, tiene un agujero.', 'With no knight on {f6}, there is a hole.', 'e5d4'],
  ['Nf5', 'Aquí. Si lo cambia, retomas con el peón y {d5} es tuya.', 'Right there. If they trade, your pawn takes back and {d5} is yours.', 'f5d6'],
])
S('dd-a6-nc6', 3, 'd6', '…{d6}, …{a6} y …{Nc6}', '…{d6}, …{a6} and …{Nc6}', 'DD a6 Nc3', [
  ['Nc6', 'Presiona {d4}.', 'They press {d4}.', 'c6d4'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
])
S('dd-a6-g6', 3, 'd6', '…{d6}, …{a6} y …{g6}', '…{d6}, …{a6} and …{g6}', 'DD a6 Nc3', [
  ['g6', 'Mezcla Najdorf y Dragón.', 'A mix of Najdorf and Dragon.', 'f8g7'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
])
S('dd-a6-qc7', 3, 'd6', '…{d6}, …{a6} y …{Qc7}', '…{d6}, …{a6} and …{Qc7}', 'DD a6 Nc3', [
  ['Qc7', 'Saca pronto la dama.', 'An early queen.', 'c7c3'],
  ['Nd5', 'La atacas ganando un turno.', 'You hit it and gain a move.', 'd5c7'],
])
S('dd-g6-nf6', 2, 'd6', '…{d6} y …{g6}', '…{d6} and …{g6}', 'DD', [
  ['g6', 'El Dragón sin atacar {e4}.', 'A Dragon that does not hit {e4}.', 'f8g7'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
  'Bg7',
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
  'Nf6',
  ['f3', 'Le quitas {g4} antes de nada.', 'You take {g4} away first.', 'f3g4'],
])
S('dd-g6-nc6', 2, 'd6', '…{d6}, …{g6} y …{Nc6}', '…{d6}, …{g6} and …{Nc6}', 'DD g6 Nc3 Bg7 Be3', [
  ['Nc6', 'Presiona {d4}.', 'They press {d4}.', 'c6d4'],
  ['Qd2', 'Bien defendido.', 'Well defended.', 'd2d4'],
  'Nf6',
  ['f3', 'Y ya es un Dragón normal.', 'And it is a normal Dragon now.', 'f3g4'],
])
S('dd-g6-a6', 3, 'd6', '…{d6}, …{g6} y …{a6}', '…{d6}, …{g6} and …{a6}', 'DD g6 Nc3 Bg7 Be3', [
  ['a6', 'Prepara {b5}, pero es lenta.', 'They prepare {b5}, but it is slow.', 'a6b5'],
  ['Qd2', 'Luego, {Bh6} y {h4}.', '{Bh6} and {h4} come next.', 'e3h6'],
])
S('dd-e6-nf6', 2, 'd6', '…{d6} y …{e6}', '…{d6} and …{e6}', 'DD', [
  ['e6', 'Sólido.', 'Solid.', 'e6d5'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
  'Nf6',
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
])
S('dd-e6-nc6', 3, 'd6', '…{d6}, …{e6} y …{Nc6}', '…{d6}, …{e6} and …{Nc6}', 'DD e6 Nc3', [
  ['Nc6', 'Presiona {d4}.', 'They press {d4}.', 'c6d4'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
])
S('dd-e6-be7', 3, 'd6', '…{d6}, …{e6} y …{Be7}', '…{d6}, …{e6} and …{Be7}', 'DD e6 Nc3', [
  ['Be7', 'Desarrolla sin prisa.', 'They develop slowly.'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
])
S('dd-bd7', 3, 'd6', '…{d6} y …{Bd7}', '…{d6} and …{Bd7}', 'DD', [
  ['Bd7', 'Desarrolla sin prisa.', 'They develop slowly.'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
])
S('d-nf6', 2, 'd6', 'Retrasa el cambio: …{Nf6}', 'Delaying the trade: …{Nf6}', 'e4 c5 Nf3 d6 d4', [
  ['Nf6', 'Ataca {e4} antes de cambiar.', 'They hit {e4} before trading.', 'f6e4'],
  ['Nc3', 'Lo defiendes desarrollando.', 'You defend it with a new piece.', 'c3e4'],
  'cxd4',
  ['Nxd4', 'Y llegas a lo de siempre.', 'And you are back in the usual position.', 'd4f5'],
])
S('d-nc6', 2, 'd6', 'No cambia: …{Nc6}', 'No trade: …{Nc6}', 'e4 c5 Nf3 d6 d4', [
  ['Nc6', 'Deja que avances.', 'They let you push.', 'c6d4'],
  ['d5', 'Ganas espacio echando al caballo.', 'You gain space and kick the knight.', 'd5c6'],
])
S('d-e6', 2, 'd6', 'No cambia: …{e6}', 'No trade: …{e6}', 'e4 c5 Nf3 d6 d4', [
  ['e6', 'Deja su centro clavado.', 'Their centre gets stuck.', 'e6d5'],
  ['dxc5', 'Si retoma, cambias damas y su rey no podrá enrocar.', 'If they take back, trade queens and their king cannot castle.', 'c5d6'],
])
S('d-bg4', 2, 'd6', 'No cambia: …{Bg4}', 'No trade: …{Bg4}', 'e4 c5 Nf3 d6 d4', [
  ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['dxc5', 'Tomas: si {Bxf3}, retomas con la dama y miras a {b7}.', 'You take: on {Bxf3}, your queen takes back and eyes {b7}.', 'c5d6'],
])
S('d-b6', 3, 'd6', 'No cambia: …{b6}', 'No trade: …{b6}', 'e4 c5 Nf3 d6 d4', [
  ['b6', 'Apoya {c5}.', 'They back up {c5}.', 'b6c5'],
  ['dxc5', 'Cambias y la columna d se abre para tu dama.', 'You trade and the d-file opens for your queen.', 'c5d6'],
])
S('d-g6', 2, 'd6', 'No cambia: …{g6}', 'No trade: …{g6}', 'e4 c5 Nf3 d6 d4', [
  ['g6', 'Pasa por alto {d4}.', 'They ignore {d4}.', 'f8g7'],
  ['dxc5', 'Si retoma, cambias damas y su rey no podrá enrocar.', 'If they take back, trade queens and their king cannot castle.', 'c5d6'],
])
S('d-e5', 2, 'd6', 'No cambia: …{e5}', 'No trade: …{e5}', 'e4 c5 Nf3 d6 d4', [
  ['e5', 'Bloquea a medias.', 'A half-hearted block.', 'e5d4'],
  ['dxe5', 'Si retoma, cambias damas y su rey no podrá enrocar.', 'If they take back, trade queens and their king cannot castle.', 'e5d6'],
])
S('d-nd7', 3, 'd6', 'No cambia: …{Nd7}', 'No trade: …{Nd7}', 'e4 c5 Nf3 d6 d4', [
  ['Nd7', 'Apoya {c5}.', 'They back up {c5}.', 'd7c5'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
])
S('d-a6', 3, 'd6', 'No cambia: …{a6}', 'No trade: …{a6}', 'e4 c5 Nf3 d6 d4', [
  ['a6', 'Un turno que no hace nada en el centro.', 'A move that does nothing in the centre.', 'a6b5'],
  ['dxc5', 'Si retoma, cambias damas y su rey no podrá enrocar.', 'If they take back, trade queens and their king cannot castle.', 'c5d6'],
])

// ── 2…Cc6: con …Cf6 o …d6 ──
S('cr-a6', 1, 'cc6', '…{Nc6}, …{d6} y …{Nf6}: la clásica', '…{Nc6}, …{d6} and …{Nf6}: the Classical', 'e4 c5 Nf3', [
  ['Nc6', 'Lo que más verás: casi la mitad de las veces.', 'What you will see most: almost half the time.', 'c6d4'],
  ['d4', 'La misma receta: abres.', 'The same recipe: open up.', 'd4c5'],
  'cxd4',
  ['Nxd4', 'Tu caballo manda en el centro.', 'Your knight rules the centre.', 'd4f5'],
  ['d6', 'Tranquila.', 'Quiet.', 'd6e5'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
  'Nf6',
  ['Bg5', 'Contra los dos caballos, este alfil: amenaza estropear sus peones.', 'Against both knights, this bishop: it threatens to wreck their pawns.', 'g5f6'],
  'e6',
  ['Qd2', 'Enroque largo a la vista.', 'Long castling is coming.', 'd2g5'],
  'a6',
  ['O-O-O', 'Tu torre ya mira a {d6}.', 'Your rook already looks at {d6}.'],
  'Bd7',
  ['f4', 'Preparas {e5}.', 'You prepare {e5}.', 'f4e5'],
  'b5',
  ['Bxf6', 'Le estropeas los peones que tapaban a su rey.', 'You wreck the pawns that sheltered their king.', 'f6g7'],
])
S('cr-be7', 1, 'cc6', 'La clásica con …{Be7}', 'The Classical with …{Be7}', 'CR e6 Qd2', [
  ['Be7', 'Prepara el enroque.', 'They prepare to castle.'],
  ['O-O-O', 'Presionas {d6}.', 'You press {d6}.'],
  'O-O',
  ['f4', 'Preparas {e5}.', 'You prepare {e5}.', 'f4e5'],
])
S('cr-g6', 2, 'cc6', 'La clásica con …{g6}', 'The Classical with …{g6}', 'CR', [
  ['g6', 'Permite el cambio.', 'They allow the trade.', 'f8g7'],
  ['Bxf6', 'Peones doblados y {d5} para tu caballo.', 'Doubled pawns, and {d5} for your knight.', 'c3d5'],
])
S('cr-bd7', 2, 'cc6', 'La clásica con …{Bd7}', 'The Classical with …{Bd7}', 'CR', [
  ['Bd7', 'Apoya {c6}.', 'They back up {c6}.', 'd7c6'],
  ['Qd2', 'Enroque largo a la vista.', 'Long castling is coming.', 'd2g5'],
])
S('cr-a6-ya', 2, 'cc6', 'La clásica con …{a6}', 'The Classical with …{a6}', 'CR', [
  ['a6', 'Te quita {b5}.', 'They take {b5} away.', 'a6b5'],
  ['Qd2', 'Enroque largo a la vista.', 'Long castling is coming.', 'd2g5'],
])
S('cr-e5', 2, 'cc6', 'La clásica con …{e5}', 'The Classical with …{e5}', 'CR', [
  ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5d4'],
  ['Bxf6', 'Primero cambias. Si {Qxf6}, {Nd5} ataca dama y {c7}.', 'Trade first. On {Qxf6}, {Nd5} hits the queen and {c7}.', 'c3d5'],
])
S('cr-qb6', 2, 'cc6', 'La clásica con …{Qb6}', 'The Classical with …{Qb6}', 'CR', [
  ['Qb6', 'Ataca {d4} y {b2}.', 'They hit {d4} and {b2}.', 'b6b2'],
  ['Nb3', 'Tapas {b2} y su dama tendrá que moverse otra vez.', 'You block {b2}, and their queen will have to move again.', 'b3c5'],
])
S('cr-h6', 3, 'cc6', 'La clásica con …{h6}', 'The Classical with …{h6}', 'CR', [
  ['h6', 'Pregunta al alfil.', 'They question the bishop.', 'h6g5'],
  ['Bxf6', 'Cambias y sus peones quedan doblados.', 'You trade and leave them with doubled pawns.', 'c3d5'],
])
S('cr-nxd4', 2, 'cc6', 'La clásica: cambia en {d4}', 'The Classical: a trade on {d4}', 'CR', [
  ['Nxd4', 'Trae tu dama al centro.', 'They bring your queen to the centre.', 'd4c2'],
  ['Qxd4', 'Aquí nadie puede molestarla.', 'Nobody can bother it here.', 'd4f6'],
])
S('cd-g6', 1, 'cc6', '…{Nc6}, …{d6} y …{g6}', '…{Nc6}, …{d6} and …{g6}', 'CD', [
  ['g6', 'Es un Dragón.', 'It is a Dragon.', 'f8g7'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
  'Bg7',
  ['Qd2', 'Dama lista.', 'Queen ready.', 'e3h6'],
  'Nf6',
  ['f3', 'Le quitas {g4} antes de nada.', 'You take {g4} away first.', 'f3g4'],
  'O-O',
  ['Bc4', 'Y llegas a la línea principal.', 'And you reach the main line.', 'c4d5'],
])
S('cd-a6-nf6', 2, 'cc6', '…{Nc6}, …{d6} y …{a6}', '…{Nc6}, …{d6} and …{a6}', 'CD', [
  ['a6', 'Te quita {b5}.', 'They take {b5} away.', 'a6b5'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
  'Nf6',
  ['f3', 'Sostienes {e4} y preparas {g4}.', 'You hold {e4} and prepare {g4}.', 'f3g4'],
])
S('cd-a6-e6', 3, 'cc6', '…{Nc6}, …{d6}, …{a6} y …{e6}', '…{Nc6}, …{d6}, …{a6} and …{e6}', 'CD a6 Be3', [
  ['e6', 'Sólido.', 'Solid.', 'e6d5'],
  ['Qd2', 'Luego, enroque largo y {g4}.', 'Then castle long and {g4}.', 'd2e3'],
])
S('cd-a6-e5', 3, 'cc6', '…{Nc6}, …{d6}, …{a6} y …{e5}', '…{Nc6}, …{d6}, …{a6} and …{e5}', 'CD a6 Be3', [
  ['e5', 'Echa a tu caballo.', 'They kick your knight.', 'e5d4'],
  ['Nb3', 'Te retiras cerca. {d5} es ahora tu casilla.', 'You step back nearby. {d5} is now your square.', 'c3d5'],
])
S('cd-a6-bd7', 3, 'cc6', '…{Nc6}, …{d6}, …{a6} y …{Bd7}', '…{Nc6}, …{d6}, …{a6} and …{Bd7}', 'CD a6 Be3', [
  ['Bd7', 'Desarrolla sin prisa.', 'They develop slowly.'],
  ['Nd5', 'Caballo al centro, mirando a {b6} y a {c7}.', 'Knight to the centre, eyeing {b6} and {c7}.', 'd5b6'],
])
S('cd-bd7-nf6', 2, 'cc6', '…{Nc6}, …{d6} y …{Bd7}', '…{Nc6}, …{d6} and …{Bd7}', 'CD', [
  ['Bd7', 'Apoya {c6}.', 'They back up {c6}.', 'd7c6'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
  'Nf6',
  ['f3', 'Le quitas {g4} antes de nada.', 'You take {g4} away first.', 'f3g4'],
])
S('cd-bd7-g6', 3, 'cc6', '…{Nc6}, …{d6}, …{Bd7} y …{g6}', '…{Nc6}, …{d6}, …{Bd7} and …{g6}', 'CD Bd7 Be3', [
  ['g6', 'Es un Dragón.', 'It is a Dragon.', 'f8g7'],
  ['Qd2', 'Luego, {Bh6} y {h4}.', '{Bh6} and {h4} come next.', 'e3h6'],
])
S('cd-bd7-e6', 3, 'cc6', '…{Nc6}, …{d6}, …{Bd7} y …{e6}', '…{Nc6}, …{d6}, …{Bd7} and …{e6}', 'CD Bd7 Be3', [
  ['e6', 'Sólido.', 'Solid.', 'e6d5'],
  ['Qd2', 'Luego, enroque largo y {g4}.', 'Then castle long and {g4}.', 'd2e3'],
])
S('cd-e5', 1, 'cc6', '…{Nc6}, …{d6} y …{e5}: salto a {f5}', '…{Nc6}, …{d6} and …{e5}: jump to {f5}', 'CD', [
  ['e5', 'Sin su caballo en {f6}, tiene un agujero.', 'With no knight on {f6}, there is a hole.', 'e5d4'],
  ['Nf5', 'Atacas {d6} y {g7}.', 'You hit {d6} and {g7}.', 'f5d6'],
  'Bxf5',
  ['exf5', 'Tu peón le quita espacio, y {d5} y {e4} son para tus piezas.', 'Your pawn cramps them, and {d5} and {e4} are for your pieces.', 'c3d5'],
])
S('cd-e5-g6', 2, 'cc6', '…{e5}, {Nf5} y …{g6}', '…{e5}, {Nf5} and …{g6}', 'CD e5 Nf5', [
  ['g6', 'Lo echa.', 'They kick it.', 'g6f5'],
  ['Ne3', 'Vuelves mirando a {d5}. Él ha debilitado su rey.', 'You go back, eyeing {d5}. They have weakened their king.', 'e3d5'],
])
S('cd-e5-be6', 3, 'cc6', '…{e5}, {Nf5} y …{Be6}', '…{e5}, {Nf5} and …{Be6}', 'CD e5 Nf5', [
  ['Be6', 'Cuida {d5}.', 'They guard {d5}.', 'e6d5'],
  ['Nd5', 'Entras igual: dos caballos en su campo.', 'You go in anyway: two knights in their camp.', 'd5c7'],
])
S('cd-e5-nf6', 3, 'cc6', '…{e5}, {Nf5} y …{Nf6}', '…{e5}, {Nf5} and …{Nf6}', 'CD e5 Nf5', [
  ['Nf6', 'Desarrolla.', 'They develop.', 'f6e4'],
  ['Bg5', 'Clavas al caballo que cuida {d5}.', 'You pin the knight that guards {d5}.', 'g5f6'],
])
S('cd-e6', 2, 'cc6', '…{Nc6}, …{d6} y …{e6}', '…{Nc6}, …{d6} and …{e6}', 'CD', [
  ['e6', 'Sólido.', 'Solid.', 'e6d5'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
  'Nf6',
  ['f3', 'Sostienes {e4} y preparas {g4}.', 'You hold {e4} and prepare {g4}.', 'f3g4'],
])
S('cx-e5', 1, 'cc6', '…{d6}, cambio en {d4} y …{e5}', '…{d6}, a trade on {d4} and …{e5}', 'CD', [
  ['Nxd4', 'Trae tu dama al centro.', 'They bring your queen to the centre.', 'd4c2'],
  ['Qxd4', 'Aquí nadie puede molestarla.', 'Nobody can bother it here.', 'd4g7'],
  ['e5', 'Eso cree.', 'Or so they hope.', 'e5d4'],
  ['Bb5+', 'Primero el jaque, y luego apartas la dama.', 'Check first, then you move the queen.', 'b5e8'],
  'Bd7',
  ['Bxd7+', 'Cambias su alfil bueno.', 'You trade their good bishop.', 'd7e8'],
])
S('cx-nf6', 2, 'cc6', '…{d6}, cambio y …{Nf6}', '…{d6}, a trade and …{Nf6}', 'CX', [
  ['Nf6', 'Desarrolla.', 'They develop.', 'f6e4'],
  ['Bg5', 'Desarrollas presionando {f6}.', 'You develop and press {f6}.', 'g5f6'],
  'e6',
  ['O-O-O', 'Torre, dama y alfil contra {d6}.', 'Rook, queen and bishop against {d6}.', 'd4d6'],
])
S('cx-a6', 2, 'cc6', '…{d6}, cambio y …{a6}', '…{d6}, a trade and …{a6}', 'CX', [
  ['a6', 'Te quita {b5}.', 'They take {b5} away.', 'a6b5'],
  ['Be3', 'Miras a {b6}. Luego, enroque largo.', 'You eye {b6}. Then castle long.', 'd4b6'],
])
S('cx-e6', 3, 'cc6', '…{d6}, cambio y …{e6}', '…{d6}, a trade and …{e6}', 'CX', [
  ['e6', 'Sólido.', 'Solid.', 'e6d5'],
  ['Be3', 'Miras a {b6}. Luego, enroque largo.', 'You eye {b6}. Then castle long.', 'd4b6'],
])
S('cx-bd7', 3, 'cc6', '…{d6}, cambio y …{Bd7}', '…{d6}, a trade and …{Bd7}', 'CX', [
  ['Bd7', 'Irá a {c6}.', 'It heads for {c6}.', 'd7c6'],
  ['Be3', 'Miras a {b6}. Luego, enroque largo.', 'You eye {b6}. Then castle long.', 'd4b6'],
])
S('vs-principal', 1, 'cc6', 'La Sveshnikov: …{Nf6} y …{e5}', 'The Sveshnikov: …{Nf6} and …{e5}', 'CC', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nc3', 'Lo defiendes desarrollando.', 'You defend it with a new piece.', 'c3e4'],
  ['e5', 'Echa a tu caballo a cambio de {d5} y {d6}.', 'They kick your knight and give up {d5} and {d6}.', 'e5d4'],
  ['Ndb5', 'Amenazas {Nd6+}.', 'You threaten {Nd6+}.', 'b5d6'],
  'd6',
  ['Bg5', 'Vas a por el caballo que cuida {d5}.', 'You go for the knight that guards {d5}.', 'g5f6'],
  'a6',
  ['Na3', 'Te retiras. Parece feo, pero volverás por {c4} o {c2}.', 'You retreat. It looks ugly, but it returns via {c4} or {c2}.', 'a3c4'],
  'b5',
  ['Bxf6', 'Quitas al guardián.', 'You remove the guard.', 'f6d8'],
  'gxf6',
  ['Nd5', '¡Tu casilla!', 'Your square!', 'd5f6'],
  'f5',
  ['Bd3', 'Cuidas {e4} y preparas el enroque.', 'You guard {e4} and prepare to castle.', 'd3e4'],
  'Be6',
  ['O-O', 'Rey a salvo; el suyo ha perdido su refugio.', 'King safe; theirs has lost its shelter.'],
])
S('vs-be7', 2, 'cc6', 'Sveshnikov: …{a6} y …{Be7}', 'Sveshnikov: …{a6} and …{Be7}', 'VS d6 Bg5 a6 Na3', [
  ['Be7', 'Olvida {b5}.', 'They skip {b5}.', 'e7f6'],
  ['Nc4', 'Vuelves enseguida contra {d6} y {b6}.', 'You come straight back against {d6} and {b6}.', 'c4d6'],
])
S('vs-be6', 2, 'cc6', 'Sveshnikov: …{a6} y …{Be6}', 'Sveshnikov: …{a6} and …{Be6}', 'VS d6 Bg5 a6 Na3', [
  ['Be6', 'Cuida {d5}.', 'They guard {d5}.', 'e6d5'],
  ['Nc4', 'Vuelves enseguida contra {d6} y {b6}.', 'You come straight back against {d6} and {b6}.', 'c4d6'],
])
S('vs-be7-ya', 2, 'cc6', 'Sveshnikov: …{Be7} sin …{a6}', 'Sveshnikov: …{Be7} without …{a6}', 'VS d6 Bg5', [
  ['Be7', 'Quita la clavada.', 'They break the pin.', 'e7f6'],
  ['Bxf6', 'Cambias para llegar antes a {d5}.', 'You trade to reach {d5} first.', 'c3d5'],
])
S('vs-be6-ya', 3, 'cc6', 'Sveshnikov: …{Be6} sin …{a6}', 'Sveshnikov: …{Be6} without …{a6}', 'VS d6 Bg5', [
  ['Be6', 'Cuida {d5}.', 'They guard {d5}.', 'e6d5'],
  ['Nd5', 'Entras igual, y miras a {c7}.', 'You go in anyway, eyeing {c7}.', 'd5c7'],
])
S('vs-a6', 1, 'cc6', '…{e5} y …{a6}: jaque en {d6}', '…{e5} and …{a6}: a check on {d6}', 'VS', [
  ['a6', 'Deja entrar al caballo.', 'They let the knight in.', 'a6b5'],
  ['Nd6+', 'Jaque: tendrá que darte su alfil.', 'Check: they must give you the bishop.', 'd6e8'],
  'Bxd6',
  ['Qxd6', 'Tu dama le impide enrocar.', 'Your queen stops them castling.', 'd6f8'],
  'Qe7',
  ['Qxe7+', 'Cambias: te quedan dos alfiles y {d6} débil.', 'You trade: you have both bishops, and {d6} is weak.', 'c3d5'],
])
S('vs-bb4', 2, 'cc6', '…{e5} y …{Bb4}', '…{e5} and …{Bb4}', 'VS', [
  ['Bb4', 'Clava tu caballo.', 'They pin your knight.', 'b4c3'],
  ['a3', 'Que decida.', 'Make them decide.', 'a3b4'],
  'Bxc3+',
  ['Nxc3', 'Par de alfiles y {d6} para ti.', 'The bishop pair, and {d6} is yours.', 'c3d5'],
])
S('vs-h6', 3, 'cc6', '…{e5} y …{h6}', '…{e5} and …{h6}', 'VS', [
  ['h6', 'Evita {Bg5}, pero no lo importante.', 'They stop {Bg5}, but not the main threat.', 'h6g5'],
  ['Nd6+', 'Jaque: tendrá que darte su alfil.', 'Check: they must give you the bishop.', 'd6e8'],
  'Bxd6',
  ['Qxd6', 'Tu dama le impide enrocar.', 'Your queen stops them castling.', 'd6f8'],
])
S('vs-bc5', 3, 'cc6', '…{e5} y …{Bc5}', '…{e5} and …{Bc5}', 'VS', [
  ['Bc5', 'Mira a {f2} y cuida {d6}, pero no basta.', 'They eye {f2} and guard {d6}, but it is not enough.', 'c5f2'],
  ['Nd6+', 'Jaque. Si toma con el alfil, tu dama retoma y le impide enrocar.', 'Check. If the bishop takes, your queen takes back and stops them castling.', 'd6e8'],
  'Ke7',
  ['Nf5+', 'Otro jaque, y {g7} también cae.', 'Another check, and {g7} is hanging too.', 'f5g7'],
])
S('vs-d5', 3, 'cc6', '…{e5} y …{d5}', '…{e5} and …{d5}', 'VS', [
  ['d5', 'Rompe a la desesperada.', 'A desperate break.', 'd5e4'],
  ['exd5', 'Tomas y atacas {c6}.', 'You take and hit {c6}.', 'd5c6'],
])
S('ve-bb4', 1, 'cc6', '…{Nf6} y …{e6}: Cuatro Caballos', '…{Nf6} and …{e6}: Four Knights', 'CF', [
  ['e6', 'Deja {d6} débil.', 'They leave {d6} weak.', 'e6d5'],
  ['Ndb5', 'Directo a {d6}.', 'Straight for {d6}.', 'b5d6'],
  ['Bb4', 'La mejor defensa.', 'The best defence.', 'b4c3'],
  ['a3', 'Que decida.', 'Make them decide.', 'a3b4'],
  'Bxc3+',
  ['Nxc3', 'Tienes los dos alfiles.', 'You have both bishops.', 'c3d5'],
  'd5',
  ['exd5', 'Abres el tablero para tus alfiles.', 'You open the board for your bishops.', 'd5c6'],
  'exd5',
  ['Bd3', 'Ese peón de {d5} será tu objetivo.', 'That {d5} pawn will be your target.', 'd3h7'],
])
S('ve-d6', 1, 'cc6', 'Cuatro Caballos con …{d6}', 'Four Knights with …{d6}', 'VE', [
  ['d6', 'Cierra la entrada.', 'They shut the door.', 'd6e5'],
  ['Bf4', 'Vuelves a atacar {d6}.', 'You hit {d6} again.', 'f4d6'],
  'e5',
  ['Bg5', 'Ha gastado dos turnos en ese peón. Es la Sveshnikov.', 'They spent two moves on that pawn. It is the Sveshnikov.', 'g5f6'],
  'a6',
  ['Na3', 'Te retiras. Parece feo, pero volverás por {c4} o {c2}.', 'You retreat. It looks ugly, but it returns via {c4} or {c2}.', 'a3c4'],
])
S('ve-d6-ne5', 3, 'cc6', 'Cuatro Caballos: …{d6} y …{Ne5}', 'Four Knights: …{d6} and …{Ne5}', 'VE d6 Bf4', [
  ['Ne5', 'Tapa la diagonal.', 'They block the diagonal.', 'e5c4'],
  ['Qd4', 'Atacas el caballo y a {d6} por detrás.', 'You hit the knight, with {d6} behind.', 'd4e5'],
])
S('ve-a6', 2, 'cc6', 'Cuatro Caballos con …{a6}', 'Four Knights with …{a6}', 'VE', [
  ['a6', 'Deja entrar al caballo.', 'They let the knight in.', 'a6b5'],
  ['Nd6+', 'Jaque: tendrá que darte su alfil.', 'Check: they must give you the bishop.', 'd6e8'],
  'Bxd6',
  ['Qxd6', 'Tu dama le impide enrocar.', 'Your queen stops them castling.', 'd6f8'],
])
S('ve-bc5', 2, 'cc6', 'Cuatro Caballos con …{Bc5}', 'Four Knights with …{Bc5}', 'VE', [
  ['Bc5', 'Cuida {d6}.', 'They guard {d6}.', 'c5d6'],
  ['Bf4', 'Otra pieza contra {d6} y {c7}.', 'Another piece against {d6} and {c7}.', 'f4d6'],
])
S('ve-d5', 3, 'cc6', 'Cuatro Caballos con …{d5}', 'Four Knights with …{d5}', 'VE', [
  ['d5', 'Rompe en el centro.', 'A central break.', 'd5e4'],
  ['exd5', 'Abres la columna e, donde está su rey.', 'You open the e-file, where their king sits.', 'd5c6'],
  'exd5',
  ['Bf4', 'Amenazas {Nc7+}.', 'You threaten {Nc7+}.', 'b5c7'],
])
S('cf-g6-ng8', 1, 'cc6', '…{Nf6} y …{g6}: castigo con {e5}', '…{Nf6} and …{g6}: punish it with {e5}', 'CF', [
  ['g6', 'Muy frecuente, y muy arriesgado.', 'Very common, and very risky.', 'f8g7'],
  ['Nxc6', 'Cambias primero.', 'You trade first.', 'c6d8'],
  'bxc6',
  ['e5', 'Y ahora echas al caballo.', 'And now you kick the knight.', 'e5f6'],
  ['Ng8', 'Vuelve a casa.', 'It goes home.', 'g8h6'],
  ['Bc4', 'Todas tus piezas salen; las suyas, no.', 'All your pieces come out; theirs do not.', 'c4f7'],
])
S('cf-g6-nd5', 2, 'cc6', '…{g6}, {e5} y …{Nd5}: ganas un peón', '…{g6}, {e5} and …{Nd5}: you win a pawn', 'CF g6 Nxc6 bxc6 e5', [
  ['Nd5', 'Se ofrece en el centro.', 'It offers itself in the centre.', 'd5c3'],
  ['Nxd5', 'Cambias.', 'You trade.', 'd5c7'],
  'cxd5',
  ['Qxd5', 'Peón ganado, y atacas la torre de {a8}.', 'A pawn won, and you hit the {a8} rook.', 'd5a8'],
  'Rb8',
  ['e6', '¡Remate! Amenazas {f7} y dejas su rey al aire.', 'The finish! You threaten {f7} and expose their king.', 'e6f7'],
])
S('cf-g6-dxc6', 2, 'cc6', '…{g6}, cambio y …{dxc6}', '…{g6}, a trade and …{dxc6}', 'CF g6 Nxc6', [
  ['dxc6', 'Abre la columna d.', 'They open the d-file.', 'c8g4'],
  ['Qxd8+', 'Su rey tiene que tomar y ya no podrá enrocar.', 'Their king must take back and can no longer castle.', 'd8e8'],
  'Kxd8',
  ['Bc4', 'Contra {f7}, que se ha quedado solo.', 'Against {f7}, which is now alone.', 'c4f7'],
])
S('cf-a6-bxc6', 2, 'cc6', '…{Nf6} y …{a6}', '…{Nf6} and …{a6}', 'CF', [
  ['a6', 'Frena {Ndb5}, pero no lo demás.', 'They stop {Ndb5}, but nothing else.', 'a6b5'],
  ['Nxc6', 'La misma idea que contra {g6}.', 'The same idea as against {g6}.', 'c6d8'],
  'bxc6',
  ['e5', 'Y ahora echas al caballo.', 'And now you kick the knight.', 'e5f6'],
  'Nd5',
  ['Nxd5', 'Cambias.', 'You trade.', 'd5c7'],
  'cxd5',
  ['Qxd5', 'Peón ganado, y atacas la torre de {a8}.', 'A pawn won, and you hit the {a8} rook.', 'd5a8'],
])
S('cf-a6-dxc6', 3, 'cc6', '…{a6}, cambio y …{dxc6}', '…{a6}, a trade and …{dxc6}', 'CF a6 Nxc6', [
  ['dxc6', 'Abre la columna d.', 'They open the d-file.', 'c8g4'],
  ['Qxd8+', 'Su rey tiene que tomar y ya no podrá enrocar.', 'Their king must take back and can no longer castle.', 'd8e8'],
  'Kxd8',
  ['Bc4', 'Contra {f7}, que se ha quedado solo.', 'Against {f7}, which is now alone.', 'c4f7'],
])
S('cf-qc7', 2, 'cc6', '…{Nf6} y …{Qc7}', '…{Nf6} and …{Qc7}', 'CF', [
  ['Qc7', 'Dama a tiro de tu caballo.', 'The queen is within your knight’s reach.'],
  ['Ndb5', 'La atacas ganando un turno.', 'You hit it and gain a move.', 'b5c7'],
])
S('cf-qb6', 2, 'cc6', '…{Nf6} y …{Qb6}', '…{Nf6} and …{Qb6}', 'CF', [
  ['Qb6', 'Ataca {d4} y {b2}.', 'They hit {d4} and {b2}.', 'b6b2'],
  ['Be3', 'Defiendes {d4} y ofreces {b2}, envenenado.', 'You defend {d4} and offer {b2}: it is poisoned.', 'e3d4'],
  ['Qxb2', 'Lo toma.', 'They take it.', 'b2c3'],
  ['Ndb5', 'Amenazas {Nc7+}, y su dama está lejos.', 'You threaten {Nc7+}, and their queen is far away.', 'b5c7'],
])
S('cf-nxd4-e6', 2, 'cc6', '…{Nf6}, cambio en {d4} y …{e6}', '…{Nf6}, a trade on {d4} and …{e6}', 'CF', [
  ['Nxd4', 'Trae tu dama al centro.', 'They bring your queen to the centre.', 'd4c2'],
  ['Qxd4', 'Aquí nadie puede molestarla.', 'Nobody can bother it here.', 'd4f6'],
  'e6',
  ['e5', 'Echas al caballo.', 'You kick the knight.', 'e5f6'],
])
S('cf-nxd4-d6', 3, 'cc6', '…{Nf6}, cambio en {d4} y …{d6}', '…{Nf6}, a trade on {d4} and …{d6}', 'CF Nxd4 Qxd4', [
  ['d6', 'Frena {e5}.', 'They stop {e5}.', 'd6e5'],
  ['Bg5', 'Desarrollas presionando {f6}.', 'You develop and press {f6}.', 'g5f6'],
])

// ── 2…Cc6: Kalashnikov, Dragón acelerado y cambios ──
S('kl-be7', 1, 'cc6b', 'La Kalashnikov: …{e5} y …{d6}', 'The Kalashnikov: …{e5} and …{d6}', 'CC', [
  ['e5', 'Lo más frecuente aquí: echa a tu caballo.', 'The most common reply here: they kick your knight.', 'e5d4'],
  ['Nb5', 'Hacia {d6}.', 'Towards {d6}.', 'b5d6'],
  ['d6', 'La única buena.', 'The only good move.', 'd6e5'],
  ['c4', 'Te quedas con {d5} para siempre.', 'You claim {d5} for good.', 'c4d5'],
  'Be7',
  ['N1c3', 'Otra pieza hacia {d5}.', 'Another piece towards {d5}.', 'c3d5'],
  'a6',
  ['Na3', 'Luego {Nc2} y {Ne3}, también hacia {d5}.', 'Then {Nc2} and {Ne3}, also towards {d5}.', 'a3c2'],
])
S('kl-a6-c3', 2, 'cc6b', 'Kalashnikov con …{a6} pronto', 'Kalashnikov with an early …{a6}', 'KL d6 c4', [
  ['a6', 'Echa al caballo.', 'They kick the knight.', 'a6b5'],
  ['N5c3', 'Con este: el otro saldrá por {d2} o {a3}.', 'With this one: the other comes out via {d2} or {a3}.', 'c3d5'],
  'Nf6',
  ['Be2', 'Y enroque corto.', 'Then castle short.'],
])
S('kl-nf6-d6', 2, 'cc6b', 'Kalashnikov con …{Nf6}', 'Kalashnikov with …{Nf6}', 'KL d6 c4', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['N1c3', 'Defiendes {e4} mirando a {d5}.', 'You defend {e4} and eye {d5}.', 'c3d5'],
  'a6',
  ['Na3', 'Luego {Nc2} y {Ne3}, también hacia {d5}.', 'Then {Nc2} and {Ne3}, also towards {d5}.', 'a3c2'],
])
S('lw-qe7', 1, 'cc6b', '…{e5} y …{a6}: entra en {d6}', '…{e5} and …{a6}: go in on {d6}', 'KL', [
  ['a6', 'Muy tentadora para él.', 'A very tempting move for them.', 'a6b5'],
  ['Nd6+', 'Jaque: tendrá que darte su alfil.', 'Check: they must give you the bishop.', 'd6e8'],
  'Bxd6',
  ['Qxd6', 'Tu dama le impide enrocar.', 'Your queen stops them castling.', 'd6f8'],
  'Qe7',
  ['Qxe7+', 'Cambias: te quedan los dos alfiles.', 'You trade: you keep both bishops.', 'e7e8'],
  'Ngxe7',
  ['Nc3', 'Hacia {d5}, y {d6} es una herida abierta.', 'Towards {d5}, and {d6} is an open wound.', 'c3d5'],
])
S('lw-qf6', 2, 'cc6b', '…{e5}, …{a6} y …{Qf6}', '…{e5}, …{a6} and …{Qf6}', 'LW', [
  ['Qf6', 'Ofrece cambiar damas a su manera.', 'They offer queens on their terms.', 'f6d6'],
  ['Qd1', 'No aceptes: guarda los dos alfiles con las damas en juego.', 'Say no: keep both bishops with the queens on.', 'd1d5'],
])
S('lw-nge7', 3, 'cc6b', '…{e5}, …{a6} y …{Nge7}', '…{e5}, …{a6} and …{Nge7}', 'LW', [
  ['Nge7', 'Quiere {d5}.', 'They want {d5}.'],
  ['Nc3', 'La frenas.', 'You stop it.', 'c3d5'],
])
S('lw-nf6', 3, 'cc6b', '…{e5}, …{a6} y …{Nf6}', '…{e5}, …{a6} and …{Nf6}', 'LW', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nc3', 'Lo defiendes desarrollando.', 'You defend it with a new piece.', 'c3e4'],
])
S('kl-nf6', 1, 'cc6b', '…{e5} y …{Nf6}', '…{e5} and …{Nf6}', 'KL', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['N1c3', 'Lo defiendes desarrollando.', 'You defend it with a new piece.', 'c3e4'],
  'd6',
  ['Bg5', 'Y estás en la Sveshnikov.', 'And you are in the Sveshnikov.', 'g5f6'],
])
S('kl-qa5', 3, 'cc6b', '…{e5} y jaque en {a5}', '…{e5} and a check on {a5}', 'KL', [
  ['Qa5+', 'Un jaque sin fondo.', 'A shallow check.', 'a5e1'],
  ['N1c3', 'Tapas desarrollando.', 'You block and develop.', 'c3d5'],
  'Bb4',
  ['Bc4', 'Más piezas: miras a {f7}.', 'More pieces: you eye {f7}.', 'c4f7'],
])
S('kl-bc5', 2, 'cc6b', '…{Nc6}, …{e5} y …{Bc5}', '…{Nc6}, …{e5} and …{Bc5}', 'KL', [
  ['Bc5', 'Cuida {d6} y mira a {f2}.', 'They guard {d6} and eye {f2}.', 'c5f2'],
  ['Be3', 'Cambias a su mejor pieza.', 'You trade their best piece.', 'e3c5'],
])
S('kl-bb4', 3, 'cc6b', '…{e5} y jaque en {b4}', '…{e5} and a check on {b4}', 'KL', [
  ['Bb4+', 'Un jaque que te regala un turno.', 'A check that gives you a free move.', 'b4e1'],
  ['c3', 'Lo echas, y {d6} sigue débil.', 'You kick it, and {d6} is still weak.', 'c3b4'],
])
S('ag-nf6', 1, 'cc6b', 'El Dragón acelerado: …{g6}', 'The Accelerated Dragon: …{g6}', 'CC', [
  ['g6', 'Quiere {d5} de una vez, sin pasar por {d6}.', 'They want {d5} in one go, skipping {d6}.', 'f8g7'],
  ['c4', '¡Lo impides! Mandas en {d5}.', 'You stop it! You rule {d5}.', 'c4d5'],
  'Bg7',
  ['Be3', 'Defiendes {d4}.', 'You defend {d4}.', 'e3d4'],
  'Nf6',
  ['Nc3', 'Defiendes {e4} mirando a {d5}.', 'You defend {e4} and eye {d5}.', 'c3d5'],
  'O-O',
  ['Be2', 'Aquí, enroque corto: tienes espacio, no hace falta correr.', 'Castle short here: you have space, no need to rush.'],
  'd6',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bd7',
  ['Qd2', 'Luego, las torres al centro.', 'Then the rooks come to the centre.', 'd2e3'],
])
S('ag-d6', 2, 'cc6b', 'Acelerado con …{d6}', 'Accelerated with …{d6}', 'AG', [
  ['d6', 'Más lento.', 'Slower.', 'd6e5'],
  ['Nc3', 'Defiendes {e4} mirando a {d5}.', 'You defend {e4} and eye {d5}.', 'c3d5'],
  'Nf6',
  ['Be2', 'Y enroque corto.', 'Then castle short.'],
])
S('ag-e6', 3, 'cc6b', 'Acelerado con …{e6}', 'Accelerated with …{e6}', 'AG', [
  ['e6', 'Deja {d6} sin guardián.', 'They leave {d6} unguarded.', 'e6d5'],
  ['Nb5', 'Directo a {d6}.', 'Straight for {d6}.', 'b5d6'],
])
S('ag-ng4', 3, 'cc6b', 'Acelerado con …{Ng4}', 'Accelerated with …{Ng4}', 'AG Nf6 Nc3', [
  ['Ng4', 'Un truco para cambiar piezas.', 'A trick to trade pieces.', 'g4e3'],
  ['Qxg4', 'Tomas.', 'You take.', 'g4d1'],
  'Nxd4',
  ['Qd1', 'Vuelves y atacas {d4}. Sigues con más espacio.', 'You go back and hit {d4}. You still have more space.', 'd1d4'],
])
S('ag-qb6', 3, 'cc6b', 'Acelerado con …{Qb6}', 'Accelerated with …{Qb6}', 'AG', [
  ['Qb6', 'Ataca {d4} y {b2}.', 'They hit {d4} and {b2}.', 'b6b2'],
  ['Nb5', 'Tu alfil descubre un ataque a su dama.', 'Your bishop uncovers an attack on the queen.', 'e3b6'],
])
S('ag-nxd4', 3, 'cc6b', 'Acelerado: cambia en {d4}', 'Accelerated: a trade on {d4}', 'AG', [
  ['Nxd4', 'Cambia.', 'They trade.', 'd4c2'],
  ['Bxd4', 'Tu alfil se enfrenta al suyo.', 'Your bishop faces theirs.', 'd4g7'],
])
S('ag-nf6-ya', 2, 'cc6b', 'Acelerado: …{Nf6} antes de …{Bg7}', 'Accelerated: …{Nf6} before …{Bg7}', 'CC g6 c4', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nc3', 'Defiendes {e4} mirando a {d5}.', 'You defend {e4} and eye {d5}.', 'c3d5'],
])
S('ag-nxd4-ya', 3, 'cc6b', 'Acelerado: cambio inmediato', 'Accelerated: an immediate trade', 'CC g6 c4', [
  ['Nxd4', 'Cambia.', 'They trade.', 'd4c2'],
  ['Qxd4', 'Atacas la torre de {h8}.', 'You hit the {h8} rook.', 'd4h8'],
])
S('xx-e6-a6', 1, 'cc6b', 'Cambia en {d4} y …{e6}', 'A trade on {d4} and …{e6}', 'CC', [
  ['Nxd4', 'Trae tu dama al centro.', 'They bring your queen to the centre.', 'd4c2'],
  ['Qxd4', 'Aquí nadie puede molestarla.', 'Nobody can bother it here.', 'd4g7'],
  'e6',
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
  'a6',
  ['Be3', 'Miras a {b6}. Luego, enroque largo.', 'You eye {b6}. Then castle long.', 'd4b6'],
])
S('xx-e6-ne7', 2, 'cc6b', 'Cambia en {d4}, …{e6} y …{Ne7}', 'A trade on {d4}, …{e6} and …{Ne7}', 'XE', [
  ['Ne7', 'Va a {c6} a molestar a tu dama.', 'It heads to {c6} to bother your queen.', 'e7c6'],
  ['Be3', 'Desarrollas. Si viene, tu dama se aparta sin problema.', 'You develop. If it comes, your queen simply steps aside.', 'e3d4'],
])
S('xx-e6-nf6', 1, 'cc6b', 'Cambia en {d4}, …{e6} y …{Nf6}', 'A trade on {d4}, …{e6} and …{Nf6}', 'XE', [
  ['Nf6', 'Permite tu mejor jugada.', 'They allow your best move.', 'f6e4'],
  ['e5', 'Echas al caballo.', 'You kick the knight.', 'e5f6'],
])
S('xx-e6-b6', 3, 'cc6b', 'Cambia en {d4}, …{e6} y …{b6}', 'A trade on {d4}, …{e6} and …{b6}', 'XE', [
  ['b6', 'Quiere {Bb7} y {Bc5}.', 'They want {Bb7} and {Bc5}.', 'c8b7'],
  ['Bf4', 'Vigilas {d6} y {b8}.', 'You watch {d6} and {b8}.', 'f4d6'],
])
S('xx-e6-d6', 3, 'cc6b', 'Cambia en {d4}, …{e6} y …{d6}', 'A trade on {d4}, …{e6} and …{d6}', 'XE', [
  ['d6', 'Frena {e5}.', 'They stop {e5}.', 'd6e5'],
  ['Be3', 'Miras a {b6}. Luego, enroque largo.', 'You eye {b6}. Then castle long.', 'd4b6'],
])
S('xx-d6', 2, 'cc6b', 'Cambia en {d4} y …{d6}', 'A trade on {d4} and …{d6}', 'XX', [
  ['d6', 'Frena {e5}.', 'They stop {e5}.', 'd6e5'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
  'Nf6',
  ['Bg5', 'Desarrollas presionando {f6}.', 'You develop and press {f6}.', 'g5f6'],
])
S('xx-nf6', 1, 'cc6b', 'Cambia en {d4} y …{Nf6}', 'A trade on {d4} and …{Nf6}', 'XX', [
  ['Nf6', 'Permite tu mejor jugada.', 'They allow your best move.', 'f6e4'],
  ['e5', 'Echas al caballo.', 'You kick the knight.', 'e5f6'],
  'Ng8',
  ['Nc3', 'Le llevas varios turnos de ventaja. Desarrolla y ataca.', 'You are several moves ahead. Develop and attack.', 'c3d5'],
])
S('xx-a6', 3, 'cc6b', 'Cambia en {d4} y …{a6}', 'A trade on {d4} and …{a6}', 'XX', [
  ['a6', 'Muy lenta.', 'Very slow.', 'a6b5'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
])
S('xx-qb6', 2, 'cc6b', 'Cambia en {d4} y …{Qb6}', 'A trade on {d4} and …{Qb6}', 'XX', [
  ['Qb6', 'Ofrece damas.', 'They offer queens.', 'b6d4'],
  ['Qxb6', 'Cambias: le doblas los peones.', 'You trade: they get doubled pawns.', 'b6d8'],
  'axb6',
  ['Nc3', 'Hacia {b5} y {d5}.', 'Towards {b5} and {d5}.', 'c3b5'],
])
S('xx-e5', 2, 'cc6b', 'Cambia en {d4} y …{e5}: pierde un peón', 'A trade on {d4} and …{e5}: drops a pawn', 'XX', [
  ['e5', 'Ataca tu dama… y la dama come.', 'It hits your queen, but the queen eats it.', 'e5d4'],
  ['Qxe5+', 'Peón y jaque.', 'A pawn, with check.', 'e5e8'],
], bad)
S('xx-b6', 3, 'cc6b', 'Cambia en {d4} y …{b6}', 'A trade on {d4} and …{b6}', 'XX', [
  ['b6', 'Quiere {Bb7}.', 'They want {Bb7}.', 'c8b7'],
  ['Bf4', 'Vigilas {d6} y {b8}.', 'You watch {d6} and {b8}.', 'f4d6'],
])
S('xx-qc7', 3, 'cc6b', 'Cambia en {d4} y …{Qc7}', 'A trade on {d4} and …{Qc7}', 'XX', [
  ['Qc7', 'Mira a {c2}.', 'It eyes {c2}.', 'c7c2'],
  ['Nc3', 'Desarrollas: {Nd5} la atacará.', 'You develop: {Nd5} will hit it.', 'c3d5'],
])
S('cc-qb6', 1, 'cc6b', '…{Nc6} y …{Qb6}', '…{Nc6} and …{Qb6}', 'CC', [
  ['Qb6', 'Ataca {d4}.', 'They hit {d4}.', 'b6d4'],
  ['Nb3', 'Te apartas. Su dama estorba en {b6}.', 'You step aside. Their queen is in the way on {b6}.', 'b3c5'],
  'Nf6',
  ['Nc3', 'Lo defiendes desarrollando.', 'You defend it with a new piece.', 'c3e4'],
  'e6',
  ['Be3', 'Ganas un turno contra la dama.', 'You gain a move on the queen.', 'e3b6'],
  'Qc7',
  ['a3', 'Evitas {Bb4}.', 'You stop {Bb4}.', 'a3b4'],
])
S('cc-qc7', 2, 'cc6b', '…{Nc6} y …{Qc7}', '…{Nc6} and …{Qc7}', 'CC', [
  ['Qc7', 'Dama a tiro de tu caballo.', 'The queen is within your knight’s reach.'],
  ['Nb5', 'La atacas ganando un turno.', 'You hit it and gain a move.', 'b5c7'],
  'Qb8',
  ['c4', 'Espacio, mientras su dama vuelve a casa.', 'Space, while their queen sits at home.', 'c4d5'],
])
S('cc-a6', 2, 'cc6b', '…{Nc6} y …{a6}', '…{Nc6} and …{a6}', 'CC', [
  ['a6', 'Te quita {b5}.', 'They take {b5} away.', 'a6b5'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
  'e6',
  ['Be3', 'Es la Taimanov: tu plan de siempre.', 'It is the Taimanov: your usual plan.', 'e3d4'],
])
S('cc-h6', 3, 'cc6b', '…{Nc6} y …{h6}', '…{Nc6} and …{h6}', 'CC', [
  ['h6', 'Un turno perdido.', 'A wasted move.', 'h6g5'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
])
S('cc-d5', 3, 'cc6b', '…{Nc6} y …{d5}', '…{Nc6} and …{d5}', 'CC', [
  ['d5', 'Rompe pronto.', 'An early break.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.', 'd5c6'],
  'Qxd5',
  ['Be3', 'Defiendes {d4}. {Nc3} echará a su dama.', 'You defend {d4}. {Nc3} will kick their queen.', 'e3d4'],
])
S('cc-ne5', 3, 'cc6b', '…{Nc6} y …{Ne5}', '…{Nc6} and …{Ne5}', 'CC', [
  ['Ne5', 'Mueve dos veces la misma pieza.', 'The same piece moves twice.', 'e5c4'],
  ['Nc3', 'Tú sacas otra. {f4} lo echará.', 'You bring out a new one. {f4} will kick it.', 'f2f4'],
])
S('c-d6', 2, 'cc6b', '…{Nc6} y no cambia: …{d6}', '…{Nc6} and no trade: …{d6}', 'e4 c5 Nf3 Nc6 d4', [
  ['d6', 'Deja que avances.', 'They let you push.', 'd6e5'],
  ['d5', 'Ganas espacio echando al caballo.', 'You gain space and kick the knight.', 'd5c6'],
  'Ne5',
  ['Nxe5', 'Cambias y le doblas los peones.', 'You trade and double their pawns.', 'e5f7'],
  'dxe5',
  ['Nc3', 'Más espacio y mejores piezas.', 'More space and better pieces.', 'c3b5'],
])
S('c-e6', 2, 'cc6b', '…{Nc6} y no cambia: …{e6}', '…{Nc6} and no trade: …{e6}', 'e4 c5 Nf3 Nc6 d4', [
  ['e6', 'Permite el avance.', 'They allow the push.', 'e6d5'],
  ['d5', 'Ganas espacio echando al caballo.', 'You gain space and kick the knight.', 'd5c6'],
  'exd5',
  ['exd5', 'Tu peón le parte la posición en dos.', 'Your pawn splits their position in two.', 'd5c6'],
])
S('c-nf6', 3, 'cc6b', '…{Nc6} y no cambia: …{Nf6}', '…{Nc6} and no trade: …{Nf6}', 'e4 c5 Nf3 Nc6 d4', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['d5', 'Ganas espacio echando al caballo.', 'You gain space and kick the knight.', 'd5c6'],
])
S('c-d5', 3, 'cc6b', '…{Nc6} y no cambia: …{d5}', '…{Nc6} and no trade: …{d5}', 'e4 c5 Nf3 Nc6 d4', [
  ['d5', 'Todo en el centro.', 'Everything in the centre.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.', 'd5c6'],
  'Qxd5',
  ['Nc3', 'Echas a la dama ganando un turno.', 'You kick the queen and gain a move.', 'c3d5'],
])
S('c-nxd4', 2, 'cc6b', '…{Nc6} y toma con el caballo', '…{Nc6} and takes with the knight', 'e4 c5 Nf3 Nc6 d4', [
  ['Nxd4', 'Toma con la pieza equivocada.', 'They take with the wrong piece.', 'd4f3'],
  ['Nxd4', 'Cambias.', 'You trade.', 'd4f5'],
  'cxd4',
  ['Qxd4', 'Tu dama manda en el centro, sin un caballo en {c6} que la eche.', 'Your queen rules the centre, with no knight on {c6} to kick it.', 'd4g7'],
])
S('c-e5', 3, 'cc6b', '…{Nc6} y no cambia: …{e5}', '…{Nc6} and no trade: …{e5}', 'e4 c5 Nf3 Nc6 d4', [
  ['e5', 'Bloquea a medias.', 'A half-hearted block.', 'e5d4'],
  ['dxe5', 'Peón ganado.', 'A pawn won.', 'e5d6'],
])
S('c-b6', 3, 'cc6b', '…{Nc6} y no cambia: …{b6}', '…{Nc6} and no trade: …{b6}', 'e4 c5 Nf3 Nc6 d4', [
  ['b6', 'Apoya {c5}.', 'They back up {c5}.', 'b6c5'],
  ['d5', 'Ganas espacio echando al caballo.', 'You gain space and kick the knight.', 'd5c6'],
])
S('c-g6', 3, 'cc6b', '…{Nc6} y no cambia: …{g6}', '…{Nc6} and no trade: …{g6}', 'e4 c5 Nf3 Nc6 d4', [
  ['g6', 'Pasa por alto {d4}.', 'They ignore {d4}.', 'f8g7'],
  ['d5', 'Ganas espacio echando al caballo.', 'You gain space and kick the knight.', 'd5c6'],
])

// ── 2…e6 ──
S('tq-a6', 1, 'e6', 'La Taimanov: …{e6} y …{Nc6}', 'The Taimanov: …{e6} and …{Nc6}', 'e4 c5 Nf3', [
  ['e6', 'Un centro pequeño y elástico.', 'A small, flexible centre.', 'e6d5'],
  ['d4', 'La misma receta: abres.', 'The same recipe: open up.', 'd4c5'],
  'cxd4',
  ['Nxd4', 'Tu caballo manda en el centro.', 'Your knight rules the centre.', 'd4b5'],
  ['Nc6', 'La Taimanov.', 'The Taimanov.', 'c6d4'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
  'Qc7',
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
  'a6',
  ['Qd2', 'Dama lista.', 'Queen ready.', 'd2e3'],
  'Nf6',
  ['O-O-O', 'Rey al otro lado.', 'King to the other side.'],
  'Bb4',
  ['f3', 'Sostienes {e4} y preparas {g4}.', 'You hold {e4} and prepare {g4}.', 'f3g4'],
  'Ne5',
  ['Nb3', 'Abres la columna d para tu dama y tu torre, y cuidas {c5}.', 'You open the d-file for queen and rook, and cover {c5}.', 'b3c5'],
  'b5',
  ['Kb1', 'Un paso prudente antes de {g4}.', 'One careful step before {g4}.', 'g2g4'],
])
S('tq-nf6', 2, 'e6', 'Taimanov: …{Qc7} y …{Nf6}', 'Taimanov: …{Qc7} and …{Nf6}', 'TQ', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Qd2', 'Luego, enroque largo y {f3}.', 'Then castle long and {f3}.', 'd2e3'],
])
S('ts-qc7', 2, 'e6', 'Taimanov: …{a6} y …{Qc7}', 'Taimanov: …{a6} and …{Qc7}', 'TA', [
  ['a6', 'Te quita {b5}.', 'They take {b5} away.', 'a6b5'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
  'Qc7',
  ['Qd2', 'Dama lista.', 'Queen ready.', 'd2e3'],
  'Nf6',
  ['O-O-O', 'Rey al otro lado.', 'King to the other side.'],
])
S('ts-nf6', 1, 'e6', 'Taimanov: …{a6} y …{Nf6}', 'Taimanov: …{a6} and …{Nf6}', 'TS', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nxc6', 'Cambias para poder avanzar.', 'You trade so you can push.', 'c6d8'],
  'bxc6',
  ['e5', 'Y ahora echas al caballo.', 'And now you kick the knight.', 'e5f6'],
])
S('ts-bb4', 3, 'e6', 'Taimanov: …{a6} y …{Bb4}', 'Taimanov: …{a6} and …{Bb4}', 'TS', [
  ['Bb4', 'Clava tu caballo.', 'They pin your knight.', 'b4c3'],
  ['Nxc6', 'Cambias para poder avanzar.', 'You trade so you can push.', 'c6d8'],
])
S('ts-b5', 2, 'e6', 'Taimanov: …{a6} y …{b5}', 'Taimanov: …{a6} and …{b5}', 'TS', [
  ['b5', 'Avanza sin desarrollar.', 'They push without developing.', 'b5b4'],
  ['Nxc6', 'Cambias: su centro se queda sin caballo.', 'You trade: their centre loses its knight.', 'c6d8'],
])
S('ts-nge7', 3, 'e6', 'Taimanov: …{a6} y …{Nge7}', 'Taimanov: …{a6} and …{Nge7}', 'TS', [
  ['Nge7', 'Quiere cambiar caballos.', 'They want to trade knights.', 'e7g6'],
  ['Qd2', 'Luego, enroque largo.', 'Then castle long.', 'd2e3'],
])
S('ts-d6', 3, 'e6', 'Taimanov: …{a6} y …{d6}', 'Taimanov: …{a6} and …{d6}', 'TS', [
  ['d6', 'Sólido.', 'Solid.', 'd6e5'],
  ['Qd2', 'Luego, enroque largo y {g4}.', 'Then castle long and {g4}.', 'd2e3'],
])
S('ta-bb4', 1, 'e6', 'Taimanov: …{Bb4}', 'Taimanov: …{Bb4}', 'TA', [
  ['Bb4', 'Clava tu caballo.', 'They pin your knight.', 'b4c3'],
  ['Nxc6', 'Cambias primero.', 'You trade first.', 'c6d8'],
  'bxc6',
  ['Qd4', 'Atacas {b4} y {g7} a la vez.', 'You hit {b4} and {g7} at once.', 'd4g7'],
])
S('ta-bb4-bxc3', 2, 'e6', 'Taimanov: …{Bb4} y …{Bxc3+}', 'Taimanov: …{Bb4} and …{Bxc3+}', 'TA Bb4 Nxc6', [
  ['Bxc3+', 'Te dobla los peones.', 'They double your pawns.', 'c3e1'],
  ['bxc3', 'A cambio, los dos alfiles.', 'In return, both bishops.', 'c3d4'],
  'bxc6',
  ['Qd4', 'Atacas {g7}: no le queda alfil para defenderlo.', 'You hit {g7}: no bishop is left to defend it.', 'd4g7'],
])
S('ta-bb4-dxc6', 3, 'e6', 'Taimanov: …{Bb4} y …{dxc6}', 'Taimanov: …{Bb4} and …{dxc6}', 'TA Bb4 Nxc6', [
  ['dxc6', 'Abre la columna d.', 'They open the d-file.', 'c6d5'],
  ['Qxd8+', 'Su rey tiene que tomar y ya no podrá enrocar.', 'Their king must take back and can no longer castle.', 'd8e8'],
  'Kxd8',
  ['Bd2', 'Quitas la clavada y enrocas largo con ventaja.', 'You break the pin and castle long with an edge.', 'd2c3'],
])
S('ta-bc5', 1, 'e6', 'Taimanov: …{Bc5} y cambia', 'Taimanov: …{Bc5} and trades', 'TA', [
  ['Bc5', 'Presiona {d4}.', 'They press {d4}.', 'c5d4'],
  ['Be3', 'Lo defiendes.', 'You defend it.', 'e3d4'],
  'Bxd4',
  ['Bxd4', 'Se queda sin su alfil de casillas negras: {d6} es tuya.', 'They have lost the dark-squared bishop: {d6} is yours.', 'd4g7'],
])
S('tc-qb6', 2, 'e6', 'Taimanov: …{Bc5} y …{Qb6}', 'Taimanov: …{Bc5} and …{Qb6}', 'TC', [
  ['Qb6', 'Tercera pieza contra {d4}.', 'A third piece against {d4}.', 'b6b2'],
  ['Ndb5', 'Te apartas amenazando {Nd6+}, y tu alfil ataca al suyo.', 'You step aside with {Nd6+} in mind, and your bishop hits theirs.', 'b5d6'],
])
S('tc-nf6', 2, 'e6', 'Taimanov: …{Bc5} y …{Nf6}', 'Taimanov: …{Bc5} and …{Nf6}', 'TC', [
  ['Nf6', 'Desarrolla y deja {c5} colgando.', 'They develop and leave {c5} hanging.', 'f6e4'],
  ['Nxc6', '¡Descubres el ataque! Tu alfil mira al de {c5}.', 'A discovered attack! Your bishop eyes the one on {c5}.', 'e3c5'],
])
S('tc-nxd4', 3, 'e6', 'Taimanov: …{Bc5} y …{Nxd4}', 'Taimanov: …{Bc5} and …{Nxd4}', 'TC', [
  ['Nxd4', 'Cambia.', 'They trade.', 'd4c2'],
  ['Bxd4', 'Ofreces cambiar su mejor alfil.', 'You offer to trade their best bishop.', 'd4c5'],
])
S('ta-nxd4', 2, 'e6', 'Taimanov: cambia en {d4}', 'Taimanov: a trade on {d4}', 'TA', [
  ['Nxd4', 'Trae tu dama al centro.', 'They bring your queen to the centre.', 'd4c2'],
  ['Qxd4', 'Aquí nadie puede molestarla.', 'Nobody can bother it here.', 'd4g7'],
])
S('ta-d5', 2, 'e6', 'Taimanov: …{d5}', 'Taimanov: …{d5}', 'TA', [
  ['d5', 'Rompe en el centro.', 'A central break.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.', 'd5c6'],
  'exd5',
  ['Bb5', 'Clavas su caballo.', 'You pin their knight.', 'b5c6'],
  'Bd7',
  ['O-O', 'Rey a salvo, y su peón de {d5} está solo.', 'King safe, and their {d5} pawn is alone.', 'c3d5'],
])
S('ta-nge7', 3, 'e6', 'Taimanov: …{Nge7}', 'Taimanov: …{Nge7}', 'TA', [
  ['Nge7', 'Se tapa el alfil.', 'They block their own bishop.', 'e7g6'],
  ['Ndb5', 'Amenazas {Nd6+}, y ese alfil no puede impedirlo.', 'You threaten {Nd6+}, and that bishop cannot stop it.', 'b5d6'],
])
S('ta-qb6', 3, 'e6', 'Taimanov: …{Qb6}', 'Taimanov: …{Qb6}', 'TA', [
  ['Qb6', 'Ataca {d4}.', 'They hit {d4}.', 'b6d4'],
  ['Ndb5', 'Te apartas, y {Be3} echará a su dama.', 'You step aside, and {Be3} will kick their queen.', 'b5d6'],
])
S('ta-d6', 2, 'e6', 'Taimanov: …{d6}', 'Taimanov: …{d6}', 'TA', [
  ['d6', 'Sólido.', 'Solid.', 'd6e5'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
])
S('ta-g6', 3, 'e6', 'Taimanov: …{g6}', 'Taimanov: …{g6}', 'TA', [
  ['g6', 'Deja {d6} y {f6} débiles.', 'They leave {d6} and {f6} weak.', 'f8g7'],
  ['Ndb5', 'Directo a {d6}.', 'Straight for {d6}.', 'b5d6'],
])
S('ka-nf6', 1, 'e6', 'La Kan: …{e6} y …{a6}', 'The Kan: …{e6} and …{a6}', 'EE', [
  ['a6', 'La Kan: espera con todo guardado.', 'The Kan: they wait with everything at home.', 'a6b5'],
  ['Bd3', 'Flexible: apoyas {e4} y aún puedes jugar {c4}.', 'Flexible: you back up {e4} and can still play {c4}.', 'd3e4'],
  'Nf6',
  ['O-O', 'Aquí, enroque corto y tranquilo.', 'Here you castle short and stay calm.'],
  'Qc7',
  ['Qe2', 'Preparas {c4} y, algún día, {e5}.', 'You prepare {c4} and, one day, {e5}.', 'e2e4'],
  'd6',
  ['c4', 'Le quitas {b5} y {d5}: tiene poco sitio.', 'You take {b5} and {d5}: they have little room.', 'c4d5'],
  'g6',
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
  'Bg7',
  ['Nf3', 'Evitas cambios: con más espacio, quieres más piezas.', 'You avoid trades: with more space, you want more pieces.', 'f3e5'],
])
S('ka-bc5', 1, 'e6', 'Kan: …{Bc5} y …{Ba7}', 'Kan: …{Bc5} and …{Ba7}', 'KA', [
  ['Bc5', 'Ataca tu caballo.', 'They hit your knight.', 'c5d4'],
  ['Nb3', 'Te apartas echando al alfil.', 'You step aside and kick the bishop.', 'b3c5'],
  'Ba7',
  ['Qe2', 'Preparas {Be3} para cambiar ese alfil.', 'You prepare {Be3} to trade that bishop.', 'c1e3'],
  'Nc6',
  ['Be3', 'Lo cambias: era su mejor pieza.', 'You trade it: it was their best piece.', 'e3a7'],
])
S('ka-bc5-be7', 2, 'e6', 'Kan: …{Bc5} y …{Be7}', 'Kan: …{Bc5} and …{Be7}', 'KA Bc5 Nb3', [
  ['Be7', 'Vuelve a casa.', 'It goes home.'],
  ['Qe2', 'Luego, {f4} o {c4}, según lo que haga.', '{f4} or {c4} come next, depending on their set-up.', 'e2e4'],
])
S('ka-nc6', 1, 'e6', 'Kan: …{Nc6}', 'Kan: …{Nc6}', 'KA', [
  ['Nc6', 'Ofrece el cambio.', 'They offer a trade.', 'c6d4'],
  ['Nxc6', 'Tomas: con el alfil en {d3}, nadie más cuida ese caballo.', 'You take: with the bishop on {d3}, nothing else guards that knight.', 'c6d8'],
  'bxc6',
  ['O-O', 'Rey a salvo. Luego, {c4}.', 'King safe. {c4} comes next.', 'c2c4'],
])
S('ka-nc6-dxc6', 3, 'e6', 'Kan: …{Nc6} y …{dxc6}', 'Kan: …{Nc6} and …{dxc6}', 'KA Nc6 Nxc6', [
  ['dxc6', 'Libera su alfil.', 'They free the bishop.', 'e6e5'],
  ['O-O', 'Luego, {f4}: tienes un peón más en el centro.', '{f4} comes next: you have an extra centre pawn.', 'f2f4'],
])
S('ka-qc7', 2, 'e6', 'Kan: …{Qc7}', 'Kan: …{Qc7}', 'KA', [
  ['Qc7', 'Mira la columna c.', 'It eyes the c-file.', 'c7c2'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Nf6',
  ['Qe2', 'Preparas {c4} y, algún día, {e5}.', 'You prepare {c4} and, one day, {e5}.', 'e2e4'],
])
S('ka-b5', 2, 'e6', 'Kan: …{b5}', 'Kan: …{b5}', 'KA', [
  ['b5', 'Gana espacio.', 'They gain space.', 'b5b4'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bb7',
  ['Qe2', 'Sostienes {e4}. {a4} atacará {b5}.', 'You hold {e4}. {a4} will hit {b5}.', 'e2e4'],
])
S('ka-d6', 3, 'e6', 'Kan: …{d6}', 'Kan: …{d6}', 'KA', [
  ['d6', 'Sólido.', 'Solid.', 'd6e5'],
  ['O-O', 'Rey a salvo. Luego, {c4}.', 'King safe. {c4} comes next.', 'c2c4'],
])
S('ka-g6', 3, 'e6', 'Kan: …{g6}', 'Kan: …{g6}', 'KA', [
  ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
  ['O-O', 'Rey a salvo. Luego, {c4}.', 'King safe. {c4} comes next.', 'c2c4'],
])
S('ka-e5', 3, 'e6', 'Kan: …{e5}', 'Kan: …{e5}', 'KA', [
  ['e5', 'Dos turnos con el mismo peón.', 'Two moves with the same pawn.', 'e5d4'],
  ['Nb3', 'Te apartas. {d5} es tuya.', 'You step aside. {d5} is yours.', 'b1c3'],
])
S('ka-d5', 3, 'e6', 'Kan: …{d5}', 'Kan: …{d5}', 'KA', [
  ['d5', 'Rompe en el centro.', 'A central break.', 'd5e4'],
  ['exd5', 'Tomas. Si retoma con el peón, se le queda suelto.', 'You take. If a pawn takes back, it is left alone.', 'd5e6'],
])
S('ka-ne7', 3, 'e6', 'Kan: …{Ne7}', 'Kan: …{Ne7}', 'KA', [
  ['Ne7', 'Se tapa el alfil.', 'They block their own bishop.', 'e7c6'],
  ['O-O', 'Rey a salvo. Luego, {c4}.', 'King safe. {c4} comes next.', 'c2c4'],
])
S('fb-nd5', 1, 'e6', '…{e6}, …{Nf6} y …{Bb4}', '…{e6}, …{Nf6} and …{Bb4}', 'EE', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nc3', 'Lo defiendes desarrollando.', 'You defend it with a new piece.', 'c3e4'],
  ['Bb4', 'Clava al defensor.', 'They pin the defender.', 'b4c3'],
  ['e5', '¡No defiendas: ataca!', 'Do not defend: attack!', 'e5f6'],
  'Nd5',
  ['Bd2', 'Quitas la clavada con lo más sencillo.', 'You break the pin the simple way.', 'd2c3'],
  'Nxc3',
  ['bxc3', 'Echas a su alfil.', 'You kick their bishop.', 'c3b4'],
  'Be7',
  ['Qg4', 'Contra {g7}: su rey no estará cómodo.', 'Against {g7}: their king will not be comfortable.', 'g4g7'],
], { also: { 'EF Bb4 e5 Nd5': ['Qg4'] } })
S('fb-qa5', 2, 'e6', '…{Bb4}, {e5} y …{Qa5}', '…{Bb4}, {e5} and …{Qa5}', 'FB', [
  ['Qa5', 'Ofrece el caballo a cambio de comer mucho.', 'They offer the knight to grab a lot in return.', 'a5e5'],
  ['exf6', 'Tómalo.', 'Take it.', 'f6g7'],
  'Bxc3+',
  ['bxc3', 'Tomas.', 'You take.', 'c3d4'],
  'Qxc3+',
  ['Qd2', 'Das la torre… y su dama se queda encerrada.', 'You give the rook, and their queen ends up trapped.', 'd2c3'],
  'Qxa1',
  ['c3', '¡Encerrada! Ahora, a por ella o a por el rey.', 'Trapped! Now go for it, or for the king.', 'd4b3'],
])
S('fb-ne4', 2, 'e6', '…{Bb4}, {e5} y …{Ne4}', '…{Bb4}, {e5} and …{Ne4}', 'FB', [
  ['Ne4', 'Ataca {c3} otra vez.', 'They hit {c3} again.', 'e4c3'],
  ['Qg4', 'Contraatacas {e4} y {g7} a la vez.', 'You hit {e4} and {g7} at once.', 'g4e4'],
])
S('fb-bxc3', 3, 'e6', '…{Bb4}, {e5} y …{Bxc3+}', '…{Bb4}, {e5} and …{Bxc3+}', 'FB', [
  ['Bxc3+', 'Entrega su alfil de casillas negras.', 'They give up the dark-squared bishop.', 'c3e1'],
  ['bxc3', 'Tomas.', 'You take.', 'c3d4'],
  'Nd5',
  ['Qg4', 'Contra {g7}, sin alfil que lo cuide.', 'Against {g7}, with no bishop to guard it.', 'g4g7'],
])
S('ef-nc6', 2, 'e6', '…{e6}, …{Nf6} y …{Nc6}', '…{e6}, …{Nf6} and …{Nc6}', 'EF', [
  ['Nc6', 'Son los Cuatro Caballos.', 'It is the Four Knights.', 'c6d4'],
  ['Ndb5', 'Directo a {d6}.', 'Straight for {d6}.', 'b5d6'],
])
S('ef-a6', 2, 'e6', '…{e6}, …{Nf6} y …{a6}', '…{e6}, …{Nf6} and …{a6}', 'EF', [
  ['a6', 'Permite tu mejor avance.', 'They allow your best push.', 'a6b5'],
  ['e5', 'Echas al caballo, y {d6} queda débil.', 'You kick the knight, and {d6} is weak.', 'e5f6'],
])
S('ef-bc5', 3, 'e6', '…{e6}, …{Nf6} y …{Bc5}', '…{e6}, …{Nf6} and …{Bc5}', 'EF', [
  ['Bc5', 'Ataca {d4}.', 'They hit {d4}.', 'c5d4'],
  ['e5', 'Echas al caballo.', 'You kick the knight.', 'e5f6'],
])
S('ef-d6', 2, 'e6', '…{e6}, …{Nf6} y …{d6}', '…{e6}, …{Nf6} and …{d6}', 'EF', [
  ['d6', 'La Scheveningen con otro orden.', 'The Scheveningen by another order.', 'd6e5'],
  ['Be3', 'Tu plan de siempre.', 'Your usual plan.', 'e3d4'],
])
S('ef-d5', 3, 'e6', '…{e6}, …{Nf6} y …{d5}', '…{e6}, …{Nf6} and …{d5}', 'EF', [
  ['d5', 'Rompe en el centro.', 'A central break.', 'd5e4'],
  ['exd5', 'Tomas. Si retoma con el peón, se le queda suelto.', 'You take. If a pawn takes back, it is left alone.', 'd5e6'],
])
S('ee-d6', 2, 'e6', '…{e6} y …{d6}', '…{e6} and …{d6}', 'EE', [
  ['d6', 'Sólido.', 'Solid.', 'd6e5'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
])
S('ee-bc5', 1, 'e6', '…{e6} y …{Bc5}', '…{e6} and …{Bc5}', 'EE', [
  ['Bc5', 'Ataca tu caballo.', 'They hit your knight.', 'c5d4'],
  ['Be3', 'Lo defiendes, y amenazas {Nxe6} descubriendo tu alfil.', 'You defend it and threaten {Nxe6}, uncovering your bishop.', 'd4e6'],
  'Nf6',
  ['Nc3', 'Lo defiendes desarrollando.', 'You defend it with a new piece.', 'c3e4'],
])
S('ee-bc5-qb6', 3, 'e6', '…{e6}, …{Bc5} y …{Qb6}', '…{e6}, …{Bc5} and …{Qb6}', 'EE Bc5 Be3', [
  ['Qb6', 'Ataca {d4} y {b2}.', 'They hit {d4} and {b2}.', 'b6b2'],
  ['Nc3', 'Desarrollas: {b2} no se come gratis.', 'You develop: {b2} is not free.', 'c3b5'],
])
S('ee-bb4', 3, 'e6', '…{e6} y jaque en {b4}', '…{e6} and a check on {b4}', 'EE', [
  ['Bb4+', 'Un jaque que te regala un turno.', 'A check that gives you a free move.', 'b4e1'],
  ['c3', 'Lo echas.', 'You kick it.', 'c3b4'],
])
S('ee-qb6', 3, 'e6', '…{e6} y …{Qb6}', '…{e6} and …{Qb6}', 'EE', [
  ['Qb6', 'Ataca {d4}.', 'They hit {d4}.', 'b6d4'],
  ['Nc3', 'Desarrollas. Si {Qxd4}, {Qxd4}.', 'You develop. On {Qxd4}, {Qxd4}.', 'c3b5'],
])
S('ee-d5', 2, 'e6', '…{e6}, cambio y …{d5}', '…{e6}, a trade and …{d5}', 'EE', [
  ['d5', 'Rompe en el centro.', 'A central break.', 'd5e4'],
  ['Bb5+', 'Un jaque molesto antes de nada.', 'An annoying check first.', 'b5e8'],
])
S('ee-ne7', 3, 'e6', '…{e6} y …{Ne7}', '…{e6} and …{Ne7}', 'EE', [
  ['Ne7', 'Se tapa el alfil.', 'They block their own bishop.', 'e7c6'],
  ['Nb5', '{d6} se ha quedado sin guardián.', '{d6} has lost its guard.', 'b5d6'],
])
S('ee-qc7', 3, 'e6', '…{e6} y …{Qc7}', '…{e6} and …{Qc7}', 'EE', [
  ['Qc7', 'Dama a tiro de tu caballo.', 'The queen is within your knight’s reach.', 'c7c2'],
  ['Nb5', 'La atacas ganando un turno.', 'You hit it and gain a move.', 'b5c7'],
])
S('ee-g6', 3, 'e6', '…{e6} y …{g6}', '…{e6} and …{g6}', 'EE', [
  ['g6', 'Deja {d6} y {f6} débiles.', 'They leave {d6} and {f6} weak.', 'f8g7'],
  ['Nc3', 'Desarrollas. {Ndb5} viene después.', 'You develop. {Ndb5} comes next.', 'd4b5'],
])
S('ee-b6', 3, 'e6', '…{e6} y …{b6}', '…{e6} and …{b6}', 'EE', [
  ['b6', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
  ['Nc3', 'Desarrollas.', 'You develop.', 'c3d5'],
])
S('ee-qa5', 3, 'e6', '…{e6} y jaque en {a5}', '…{e6} and a check on {a5}', 'EE', [
  ['Qa5+', 'Un jaque sin fondo.', 'A shallow check.', 'a5e1'],
  ['Nc3', 'Tapas desarrollando.', 'You block and develop.', 'c3d5'],
])
S('e-d5-exd5', 1, 'e6', '…{e6} y …{d5}: parecida a la Francesa', '…{e6} and …{d5}: French-like', 'e4 c5 Nf3 e6 d4', [
  ['d5', 'Se planta en el centro.', 'They stake a claim in the centre.', 'd5e4'],
  ['exd5', 'Lo más sencillo.', 'The simplest way.', 'd5e6'],
  'exd5',
  ['Bb5+', 'Desarrollas con jaque.', 'You develop with check.', 'b5e8'],
  'Nc6',
  ['O-O', 'Vas por delante, y su rey sigue en el centro.', 'You are ahead, and their king is still in the centre.', 'f1e1'],
])
S('e-d5-bd7', 3, 'e6', '…{d5}, jaque y …{Bd7}', '…{d5}, a check and …{Bd7}', 'e4 c5 Nf3 e6 d4 d5 exd5 exd5 Bb5+', [
  ['Bd7', 'Ofrece el cambio.', 'They offer a trade.', 'd7b5'],
  ['Bxd7+', 'Cambias.', 'You trade.', 'd7e8'],
  'Nxd7',
  ['O-O', 'Vas por delante, y su rey sigue en el centro.', 'You are ahead, and their king is still in the centre.', 'f1e1'],
])
S('e-d5-qxd5', 2, 'e6', '…{d5} y …{Qxd5}', '…{d5} and …{Qxd5}', 'e4 c5 Nf3 e6 d4 d5 exd5', [
  ['Qxd5', 'Saca pronto la dama.', 'An early queen.', 'd5f3'],
  ['Nc3', 'Echas a la dama ganando un turno.', 'You kick the queen and gain a move.', 'c3d5'],
])
S('e-a6', 3, 'e6', '…{e6} y no cambia: …{a6}', '…{e6} and no trade: …{a6}', 'e4 c5 Nf3 e6 d4', [
  ['a6', 'Un turno que no hace nada en el centro.', 'A move that does nothing in the centre.', 'a6b5'],
  ['d5', 'Ganas espacio.', 'You gain space.', 'd5e6'],
])
S('e-nc6', 2, 'e6', '…{e6} y no cambia: …{Nc6}', '…{e6} and no trade: …{Nc6}', 'e4 c5 Nf3 e6 d4', [
  ['Nc6', 'Deja que avances.', 'They let you push.', 'c6d4'],
  ['d5', 'Ganas espacio echando al caballo.', 'You gain space and kick the knight.', 'd5c6'],
])
S('e-d6', 3, 'e6', '…{e6} y no cambia: …{d6}', '…{e6} and no trade: …{d6}', 'e4 c5 Nf3 e6 d4', [
  ['d6', 'Deja su centro clavado.', 'Their centre gets stuck.', 'd6e5'],
  ['dxc5', 'Si retoma, cambias damas y su rey no podrá enrocar.', 'If they take back, trade queens and their king cannot castle.', 'c5d6'],
])
S('e-nf6', 3, 'e6', '…{e6} y no cambia: …{Nf6}', '…{e6} and no trade: …{Nf6}', 'e4 c5 Nf3 e6 d4', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['e5', 'Echas al caballo.', 'You kick the knight.', 'e5f6'],
])
S('e-b6', 3, 'e6', '…{e6} y no cambia: …{b6}', '…{e6} and no trade: …{b6}', 'e4 c5 Nf3 e6 d4', [
  ['b6', 'Apoya {c5}.', 'They back up {c5}.', 'b6c5'],
  ['d5', 'Ganas espacio.', 'You gain space.', 'd5e6'],
])
S('e-qc7', 3, 'e6', '…{e6} y no cambia: …{Qc7}', '…{e6} and no trade: …{Qc7}', 'e4 c5 Nf3 e6 d4', [
  ['Qc7', 'Apoya {c5}.', 'They back up {c5}.', 'c7c5'],
  ['d5', 'Ganas espacio.', 'You gain space.', 'd5e6'],
])

// ── Las raras ──
S('g6-nc6', 1, 'raras', '…{g6} en la segunda jugada', '…{g6} on move two', 'e4 c5 Nf3', [
  ['g6', 'Alfil a {g7} cuanto antes.', 'Bishop to {g7} as soon as possible.', 'f8g7'],
  ['d4', 'La misma receta: abres.', 'The same recipe: open up.', 'd4c5'],
  'cxd4',
  ['Nxd4', 'Tu caballo manda en el centro.', 'Your knight rules the centre.', 'd4f5'],
  'Nc6',
  ['c4', '¡Lo impides! Mandas en {d5}.', 'You stop it! You rule {d5}.', 'c4d5'],
  'Bg7',
  ['Be3', 'Ya estás en el Dragón acelerado.', 'You are in the Accelerated Dragon now.', 'e3d4'],
])
S('g6-bg7', 2, 'raras', '…{g6}, cambio y …{Bg7}', '…{g6}, a trade and …{Bg7}', 'e4 c5 Nf3 g6 d4 cxd4 Nxd4', [
  ['Bg7', 'Mira a {d4}.', 'It eyes {d4}.', 'g7d4'],
  ['c4', 'La misma jaula.', 'The same clamp.', 'c4d5'],
  'Nc6',
  ['Be3', 'Ya estás en el Dragón acelerado.', 'You are in the Accelerated Dragon now.', 'e3d4'],
])
S('g6-bg7-nf6', 3, 'raras', '…{g6}, …{Bg7} y …{Nf6}', '…{g6}, …{Bg7} and …{Nf6}', 'e4 c5 Nf3 g6 d4 cxd4 Nxd4 Bg7 c4', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['Nc3', 'Defiendes {e4} mirando a {d5}.', 'You defend {e4} and eye {d5}.', 'c3d5'],
])
S('g6-bg7-qb6', 3, 'raras', '…{g6}, …{Bg7} y …{Qb6}', '…{g6}, …{Bg7} and …{Qb6}', 'e4 c5 Nf3 g6 d4 cxd4 Nxd4 Bg7 c4', [
  ['Qb6', 'Dama y alfil contra {d4}.', 'Queen and bishop against {d4}.', 'b6d4'],
  ['Nb3', 'Te apartas y tapas {b2}.', 'You step aside and cover {b2}.', 'b3c5'],
])
S('g6-bg7-ya', 1, 'raras', '…{g6} y no cambia: …{Bg7}', '…{g6} and no trade: …{Bg7}', 'e4 c5 Nf3 g6 d4', [
  ['Bg7', 'Deja {c5} colgando.', 'They leave {c5} hanging.', 'g7d4'],
  ['dxc5', 'Tómalo.', 'Take it.', 'c5c6'],
  ['Qa5+', 'Lo recupera con jaque.', 'They win it back with check.', 'a5c5'],
  ['c3', 'Tapas la diagonal de su alfil.', 'You block their bishop’s diagonal.', 'c3d4'],
  'Qxc5',
  ['Be3', 'Ganas un turno contra la dama.', 'You gain a move on the queen.', 'e3c5'],
])
S('g6-d6', 3, 'raras', '…{g6} y no cambia: …{d6}', '…{g6} and no trade: …{d6}', 'e4 c5 Nf3 g6 d4', [
  ['d6', 'Deja su centro clavado.', 'Their centre gets stuck.', 'd6e5'],
  ['dxc5', 'Si retoma, cambias damas y su rey no podrá enrocar.', 'If they take back, trade queens and their king cannot castle.', 'c5d6'],
])
S('ok-d5', 1, 'raras', '…{a6}: la O’Kelly, con trampa', '…{a6}: the O’Kelly, with a trap', 'e4 c5 Nf3', [
  ['a6', 'Espera {d4} para contestar luego {e5} con fuerza.', 'They hope for {d4}, to answer later with a strong {e5}.', 'a6b5'],
  ['c3', 'Aquí no abras: juega como en la Alapin.', 'Do not open here: play as in the Alapin.', 'c3d4'],
  'd5',
  ['exd5', 'Tomas.', 'You take.', 'd5e6'],
  'Qxd5',
  ['d4', 'Centro para ti.', 'The centre is yours.', 'd4c5'],
  'Nf6',
  ['Be2', 'Y enroque. Su {a6} aquí no sirve de mucho.', 'Then castle. Their {a6} does little here.'],
])
S('ok-nc6', 2, 'raras', '…{a6}, {c3} y …{Nc6}', '…{a6}, {c3} and …{Nc6}', 'OK', [
  ['Nc6', 'Desarrolla.', 'They develop.', 'c6d4'],
  ['d4', 'Ahora sí.', 'Now yes.', 'd4c5'],
  'cxd4',
  ['cxd4', 'Dos peones en el centro.', 'Two pawns in the centre.', 'd4e5'],
])
S('ok-nc6-d5', 3, 'raras', '…{a6}, {c3}, …{Nc6} y …{d5}', '…{a6}, {c3}, …{Nc6} and …{d5}', 'OK Nc6 d4', [
  ['d5', 'Rompe en el centro.', 'A central break.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.', 'd5c6'],
  'Qxd5',
  ['Be2', 'Y enroque corto.', 'Then castle short.'],
])
S('ok-e6-d5', 2, 'raras', '…{a6}, {c3} y …{e6}', '…{a6}, {c3} and …{e6}', 'OK', [
  ['e6', 'Prepara {d5}.', 'They prepare {d5}.', 'd7d5'],
  ['d4', 'Ahora sí.', 'Now yes.', 'd4c5'],
  'd5',
  ['exd5', 'Tomas.', 'You take.', 'd5e6'],
  'exd5',
  ['Bd3', 'Desarrollas y enrocas pronto.', 'You develop and castle soon.', 'd3h7'],
])
S('ok-e6-cxd4', 3, 'raras', '…{a6}, {c3}, …{e6} y cambio', '…{a6}, {c3}, …{e6} and a trade', 'OK e6 d4', [
  ['cxd4', 'Cambia.', 'They trade.', 'd4c3'],
  ['cxd4', 'Dos peones en el centro.', 'Two pawns in the centre.', 'd4e5'],
])
S('ok-e6-b5', 3, 'raras', '…{a6}, {c3}, …{e6} y …{b5}', '…{a6}, {c3}, …{e6} and …{b5}', 'OK e6 d4', [
  ['b5', 'Gana espacio en un lado y te deja el centro.', 'They gain space on the side and leave you the centre.', 'b5b4'],
  ['Bd3', 'Desarrollas y enrocas pronto.', 'You develop and castle soon.', 'd3e4'],
])
S('ok-d6', 2, 'raras', '…{a6}, {c3} y …{d6}', '…{a6}, {c3} and …{d6}', 'OK', [
  ['d6', 'Tranquila.', 'Quiet.', 'd6e5'],
  ['d4', 'Ahora sí.', 'Now yes.', 'd4c5'],
  'cxd4',
  ['cxd4', 'Dos peones en el centro.', 'Two pawns in the centre.', 'd4e5'],
])
S('ok-b5', 3, 'raras', '…{a6}, {c3} y …{b5}', '…{a6}, {c3} and …{b5}', 'OK', [
  ['b5', 'Gana espacio en un lado y te deja el centro.', 'They gain space on the side and leave you the centre.', 'b5b4'],
  ['d4', 'Pues lo ocupas.', 'So you take it.', 'd4c5'],
])
S('ok-nf6', 2, 'raras', '…{a6}, {c3} y …{Nf6}', '…{a6}, {c3} and …{Nf6}', 'OK', [
  ['Nf6', 'Ataca {e4}.', 'They hit {e4}.', 'f6e4'],
  ['e5', 'Echas al caballo.', 'You kick the knight.', 'e5f6'],
  'Nd5',
  ['d4', 'Centro para ti.', 'The centre is yours.', 'd4c5'],
])
S('ok-g6', 3, 'raras', '…{a6}, {c3} y …{g6}', '…{a6}, {c3} and …{g6}', 'OK', [
  ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
  ['d4', 'Ahora sí.', 'Now yes.', 'd4c5'],
])
S('ni-e6', 2, 'raras', '…{Nf6}: la Nimzowitsch', '…{Nf6}: the Nimzowitsch', 'e4 c5 Nf3', [
  ['Nf6', 'Provoca tu avance.', 'They provoke your push.', 'f6e4'],
  ['e5', 'Acepta: echas al caballo.', 'Accept: you kick the knight.', 'e5f6'],
  'Nd5',
  ['Nc3', 'Lo atacas otra vez.', 'You hit it again.', 'c3d5'],
  'e6',
  ['Nxd5', 'Cambias.', 'You trade.', 'd5e7'],
  'exd5',
  ['d4', 'Abres con más desarrollo.', 'You open up with better development.', 'd4c5'],
  'Nc6',
  ['dxc5', 'Tomas.', 'You take.'],
  'Bxc5',
  ['Qxd5', 'Peón ganado, y atacas el alfil.', 'A pawn won, and you hit the bishop.', 'd5c5'],
])
S('ni-nxc3', 2, 'raras', '…{Nf6}, …{Nd5} y cambio en {c3}', '…{Nf6}, …{Nd5} and a trade on {c3}', 'NI Nd5 Nc3', [
  ['Nxc3', 'Cambia.', 'They trade.', 'c3d1'],
  ['dxc3', 'Con este peón: abres paso a dama y alfil.', 'With this pawn: you free the queen and bishop.', 'c1f4'],
])
S('ni-nb4', 3, 'raras', '…{Nf6}, …{Nd5} y …{Nb4}', '…{Nf6}, …{Nd5} and …{Nb4}', 'NI Nd5 Nc3', [
  ['Nb4', 'Tercera vez que mueve.', 'Its third move.', 'b4c2'],
  ['d4', 'Tú, todo el centro.', 'You take the whole centre.', 'd4c5'],
])
S('ni-nc7', 3, 'raras', '…{Nf6}, …{Nd5} y …{Nc7}', '…{Nf6}, …{Nd5} and …{Nc7}', 'NI Nd5 Nc3', [
  ['Nc7', 'Tercera vez que mueve.', 'Its third move.', 'c7e6'],
  ['d4', 'Tú, todo el centro.', 'You take the whole centre.', 'd4c5'],
])
S('ni-ng8', 2, 'raras', '…{Nf6} y …{Ng8}', '…{Nf6} and …{Ng8}', 'NI', [
  ['Ng8', 'Vuelve a casa.', 'It goes home.', 'g8h6'],
  ['d4', 'Dos turnos gratis: ocupa el centro.', 'Two free moves: take the centre.', 'd4c5'],
])
S('ni-ng4', 2, 'raras', '…{Nf6} y …{Ng4}', '…{Nf6} and …{Ng4}', 'NI', [
  ['Ng4', 'Ataca {e5}.', 'They hit {e5}.', 'g4e5'],
  ['h3', 'Lo echas.', 'You kick it.', 'h3g4'],
  'Nh6',
  ['d4', 'Y si algún día se queda en {h6}, {Bxh6} le parte los peones.', 'And if it stays on {h6}, {Bxh6} will split their pawns.', 'c1h6'],
])
S('dd5-qd8', 2, 'raras', '…{d5} en la segunda jugada', '…{d5} on move two', 'e4 c5 Nf3', [
  ['d5', 'Como una Escandinava con {c5}.', 'Like a Scandinavian with {c5}.', 'd5e4'],
  ['exd5', 'Tomas.', 'You take.', 'd5e6'],
  'Qxd5',
  ['Nc3', 'Echas a la dama ganando un turno.', 'You kick the queen and gain a move.', 'c3d5'],
  'Qd8',
  ['d4', 'Abres con más desarrollo.', 'You open up with better development.', 'd4c5'],
])
S('dd5-qe6', 2, 'raras', '…{d5} y jaque en {e6}', '…{d5} and a check on {e6}', 'e4 c5 Nf3 d5 exd5 Qxd5 Nc3', [
  ['Qe6+', 'Un jaque que tapa sus piezas.', 'A check that blocks their own pieces.', 'e6e1'],
  ['Be2', 'Tapas y enrocas. Luego, {Re1} mirará a su dama.', 'You block and castle. Then {Re1} will face their queen.'],
])
S('dd5-qd7', 3, 'raras', '…{d5} y …{Qd7}', '…{d5} and …{Qd7}', 'e4 c5 Nf3 d5 exd5 Qxd5 Nc3', [
  ['Qd7', 'Tapa a su propio alfil.', 'They block their own bishop.', 'd7d2'],
  ['d4', 'Abres con más desarrollo.', 'You open up with better development.', 'd4c5'],
])
S('dd5-qd6', 3, 'raras', '…{d5} y …{Qd6}', '…{d5} and …{Qd6}', 'e4 c5 Nf3 d5 exd5 Qxd5 Nc3', [
  ['Qd6', 'La dama sigue en medio.', 'The queen is still in the way.', 'd6d2'],
  ['d4', 'Abres con más desarrollo.', 'You open up with better development.', 'd4c5'],
])
S('dd5-nf6', 2, 'raras', '…{d5} y …{Nf6}', '…{d5} and …{Nf6}', 'e4 c5 Nf3 d5 exd5', [
  ['Nf6', 'No retoma todavía.', 'Not taking back yet.', 'f6d5'],
  ['Bb5+', 'Desarrollas con jaque.', 'You develop with check.', 'b5e8'],
  'Bd7',
  ['Bxd7+', 'Cambias. Luego, {c4} para guardar el peón de más.', 'You trade. Then {c4} keeps the extra pawn.', 'd7e8'],
])
S('dd5-e6', 3, 'raras', '…{d5} y …{e6}', '…{d5} and …{e6}', 'e4 c5 Nf3 d5 exd5', [
  ['e6', 'Ofrece un peón.', 'They offer a pawn.', 'e6d5'],
  ['Bb5+', 'Desarrollas con jaque.', 'You develop with check.', 'b5e8'],
])
S('b6-bb7', 2, 'raras', '…{b6} en la segunda jugada', '…{b6} on move two', 'e4 c5 Nf3', [
  ['b6', 'Alfil a {b7}, contra {e4}.', 'Bishop to {b7}, against {e4}.', 'c8b7'],
  ['d4', 'La misma receta: abres.', 'The same recipe: open up.', 'd4c5'],
  'cxd4',
  ['Nxd4', 'Tu caballo manda en el centro.', 'Your knight rules the centre.', 'd4f5'],
  'Bb7',
  ['Nc3', 'Defiendes {e4}.', 'You defend {e4}.', 'c3e4'],
  'Nf6',
  ['Bg5', 'Desarrollas presionando {f6}.', 'You develop and press {f6}.', 'g5f6'],
])
S('b6-a6', 3, 'raras', '…{b6}, …{Bb7} y …{a6}', '…{b6}, …{Bb7} and …{a6}', 'e4 c5 Nf3 b6 d4 cxd4 Nxd4 Bb7 Nc3', [
  ['a6', 'Muchos peones, pocas piezas.', 'Many pawns, few pieces.', 'a6b5'],
  ['Bg5', 'Ahora {e6} perdería la dama: le cuesta salir.', 'Now {e6} would lose the queen: they struggle to get out.', 'g5e7'],
])
S('b6-bb7-ya', 3, 'raras', '…{b6} y no cambia: …{Bb7}', '…{b6} and no trade: …{Bb7}', 'e4 c5 Nf3 b6 d4', [
  ['Bb7', 'Ataca {e4}.', 'They hit {e4}.', 'b7e4'],
  ['d5', 'Le cierras la diagonal.', 'You shut the diagonal.', 'd5c6'],
])
S('b6-e6', 3, 'raras', '…{b6} y no cambia: …{e6}', '…{b6} and no trade: …{e6}', 'e4 c5 Nf3 b6 d4', [
  ['e6', 'Todo en terreno propio.', 'Everything on their own side.', 'e6d5'],
  ['d5', 'Ganas espacio.', 'You gain space.', 'd5e6'],
])
S('e5-qe7', 2, 'raras', '…{e5} en la segunda jugada', '…{e5} on move two', 'e4 c5 Nf3', [
  ['e5', 'Olvida que ese peón está solo.', 'They forget that pawn is alone.', 'e5d4'],
  ['Nxe5', 'Gratis.', 'Free.', 'e5f7'],
  'Qe7',
  ['Nf3', 'Te apartas sin prisa.', 'You step back calmly.', 'f3d4'],
  'Qxe4+',
  ['Be2', 'Lo recupera, pero su dama recibirá golpes de todas tus piezas.', 'They win it back, but every piece of yours will hit that queen.'],
])
S('e5-d6', 3, 'raras', '…{e5}, {Nxe5} y …{d6}', '…{e5}, {Nxe5} and …{d6}', 'e4 c5 Nf3 e5 Nxe5', [
  ['d6', 'Echa al caballo.', 'They kick the knight.', 'd6e5'],
  ['Bb5+', 'Un jaque intermedio: ganas un turno.', 'A check in between: you gain a move.', 'b5e8'],
])
S('e5-nc6', 3, 'raras', '…{e5}, {Nxe5} y …{Nc6}', '…{e5}, {Nxe5} and …{Nc6}', 'e4 c5 Nf3 e5 Nxe5', [
  ['Nc6', 'Ofrece el cambio.', 'They offer a trade.', 'c6e5'],
  ['Nxc6', 'Con un peón de más, cambiar te conviene.', 'A pawn up, trades suit you.', 'c6d8'],
])
S('r-h6', 3, 'raras', '…{h6} en la segunda jugada', '…{h6} on move two', 'e4 c5 Nf3', [
  ['h6', 'Un turno perdido.', 'A wasted move.', 'h6g5'],
  ['d4', 'La misma receta: abres.', 'The same recipe: open up.', 'd4c5'],
  'cxd4',
  ['Nxd4', 'Tu caballo manda en el centro.', 'Your knight rules the centre.', 'd4f5'],
])
S('r-f6', 3, 'raras', '…{f6} en la segunda jugada', '…{f6} on move two', 'e4 c5 Nf3', [
  ['f6', 'Quita la mejor casilla a su caballo.', 'It takes the knight’s best square.', 'f6e5'],
  ['d4', 'La misma receta: abres.', 'The same recipe: open up.', 'd4c5'],
  'cxd4',
  ['Nxd4', 'Tu caballo manda en el centro.', 'Your knight rules the centre.', 'd4f5'],
])
S('r-qc7', 3, 'raras', '…{Qc7} en la segunda jugada', '…{Qc7} on move two', 'e4 c5 Nf3', [
  ['Qc7', 'Saca pronto la dama.', 'An early queen.', 'c7c5'],
  ['d4', 'La misma receta: abres.', 'The same recipe: open up.', 'd4c5'],
  'cxd4',
  ['Nxd4', 'Tu caballo manda en el centro.', 'Your knight rules the centre.', 'd4b5'],
])
S('r-qb6', 3, 'raras', '…{Qb6} en la segunda jugada', '…{Qb6} on move two', 'e4 c5 Nf3', [
  ['Qb6', 'Mira a {b2}.', 'It eyes {b2}.', 'b6b2'],
  ['d4', 'La misma receta: abres.', 'The same recipe: open up.', 'd4c5'],
  'cxd4',
  ['Nxd4', 'Tu caballo manda en el centro.', 'Your knight rules the centre.', 'd4b5'],
])
S('r-qa5', 3, 'raras', '…{Qa5} en la segunda jugada', '…{Qa5} on move two', 'e4 c5 Nf3', [
  ['Qa5', 'Frena {d4} clavando tu peón d.', 'They stop {d4} by pinning your d-pawn.', 'a5d2'],
  ['Nc3', 'Desarrollas. {d4} vendrá igual.', 'You develop. {d4} will come anyway.', 'c3d5'],
])

// ── ¿Y ahora qué? ──
P('plan-carrera', 1, 'La carrera contra la Najdorf', 'The race against the Najdorf', 'NB Be7 Qd2 O-O O-O-O Nbd7 g4', [
  ['g5', 'Echas al caballo de {f6}.', 'You kick the {f6} knight.'],
  ['h4', 'Más peones.', 'More pawns.'],
  ['h5', 'Preparas {g6} para abrir su enroque.', 'You prepare {g6} to crack their castle open.'],
], 'No te pares a comer peones: cada turno cuenta. Tu rey aguanta en {b1}.', 'Do not stop to grab pawns: every move counts. Your king holds on {b1}.')
P('plan-dragon', 1, 'Contra el Dragón: {h4}, {h5} y {Bh6}', 'Against the Dragon: {h4}, {h5} and {Bh6}', 'DC Bd7 O-O-O Rc8 Bb3 Ne5 Kb1', [
  ['h4', 'Vas a abrir la columna h.', 'You are going to open the h-file.'],
  ['Bh6', 'Cambias a su mejor defensor.', 'You trade their best defender.'],
  ['h5', 'Y rompes. Un peón es poco precio.', 'And you break through. A pawn is a small price.'],
], 'Sin el alfil de {g7}, su rey se queda solo: {Qh6} y a por él.', 'Without the {g7} bishop their king is alone: {Qh6} and go for it.')
P('plan-jaula', 2, 'Con {c4}: aprieta sin prisa', 'With {c4}: squeeze, no rush', 'AG Nf6 Nc3 O-O Be2 d6 O-O Bd7 Qd2', [
  ['f3', 'Proteges {e4} para siempre.', 'You protect {e4} for good.'],
  ['Rfd1', 'Torre contra {d6}.', 'Rook against {d6}.'],
  ['Rac1', 'La otra cuida {c4}.', 'The other one guards {c4}.'],
], 'Tienes más espacio: evita cambios de más y espera el salto a {d5}.', 'You have more space: avoid needless trades and wait for the jump to {d5}.')
P('plan-d5', 2, 'Contra …{e5}: la casilla {d5}', 'Against …{e5}: the {d5} square', 'VS d6 Bg5 a6 Na3 b5 Bxf6 gxf6 Nd5 f5 Bd3 Be6 O-O', [
  ['c3', 'Abres sitio al caballo de {a3}.', 'You make room for the {a3} knight.'],
  ['Nc2', 'Vuelve al juego.', 'It comes back into play.'],
  ['Nce3', 'Y sostiene {d5} y mira a {f5}.', 'It supports {d5} and eyes {f5}.'],
], 'Un caballo en {d5} que nadie puede echar vale casi una torre.', 'A knight on {d5} that nobody can chase away is worth almost a rook.')

// ── Lo que no debes hacer ──
V('bg5-ya', 1, 'Sacar el alfil y olvidar {e4}', 'Bringing the bishop out and forgetting {e4}', 'DD Nf6', 'Bg5', 'Nxe4', 'Peón perdido, y tu alfil de {g5} también está atacado.', 'A pawn gone, and your {g5} bishop is under attack too.', 'Nc3', 'Primero {Nc3}. Luego, el alfil.', '{Nc3} first. The bishop comes later.')
V('nf5-kala', 2, 'Saltar a {f5} contra …{Nc6} y …{e5}', 'Jumping to {f5} against …{Nc6} and …{e5}', 'CC e5', 'Nf5', 'd5', 'Aún no hay peón en {d6}: rompe y tu caballo se queda en el aire.', 'There is no pawn on {d6} yet: they break and your knight is left hanging.', 'Nb5', 'A {b5}, mirando a {d6}. A {f5} solo si ya jugó {d6}.', 'To {b5}, eyeing {d6}. {f5} only if {d6} has been played.')
V('be3-qb6', 2, 'Defender con {Be3} contra …{Qb6}', 'Defending with {Be3} against …{Qb6}', 'CC Qb6', 'Be3', 'Qxb2', 'Sin tu caballo en {c3}, ese peón sí es gratis.', 'Without your knight on {c3}, that pawn really is free.', 'Nb3', 'Aparta el caballo y tapa {b2}. {Be3} vendrá después, ganando un turno.', 'Move the knight and cover {b2}. {Be3} comes later, gaining a move.')
V('bd3-taimanov', 2, 'Tapar tu dama contra la Taimanov', 'Blocking your queen against the Taimanov', 'TA Qc7', 'Bd3', 'Nxd4', 'Nadie defendía el caballo de {d4}.', 'Nobody was defending the {d4} knight.', 'Be3', '{Bd3} es contra la Kan, sin su caballo en {c6}. Aquí, {Be3}.', '{Bd3} is for the Kan, with no knight on {c6}. Here, {Be3}.')
V('e5-kan', 3, 'Avanzar {e5} contra la Kan', 'Pushing {e5} against the Kan', 'KA Nf6', 'e5', 'Qa5+', 'Jaque, y cae el peón de {e5}.', 'Check, and the {e5} pawn falls.', 'O-O', 'Enroca primero. {e5} solo cuando esté bien apoyado.', 'Castle first. {e5} only when it is well supported.')

// ── Partidas comentadas ──
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('TS05TIkC', source('TS05TIkC'),
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be7 f3 Be6 Qd2 O-O O-O-O b5 g4 b4 Na4 d5 Bc5 d4 Qxb4 Nc6 Bxe7 Qe8 Qa3 Nxe7 Nbc5 Ng6 c3 Nd7 cxd4 exd4 Kb1 Nxc5 Nxc5 Qc6 Nxe6 fxe6 Rxd4 Ne5 Be2 Rac8 Rd2 Rf7 Qxa6 Nxf3 Rd8+',
  'Garry Kasparov', 'Pablo Ricardi', ['Buenos Aires, simultánea', 'Buenos Aires, simul'], 1997, '1-0',
  ['El plan de la guía en manos de un campeón del mundo, que juega contra varios a la vez.', 'The plan from this guide in the hands of a world champion, playing several games at once.'], [
    [15, 'El plan: {Be3}, {f3}, {Qd2} y enroque largo.', 'The plan: {Be3}, {f3}, {Qd2} and long castling.', 'f3g4'],
    [21, 'Peones contra el rey negro.', 'Pawns against the black king.', 'g4g5'],
    [25, 'Contra la ruptura, un alfil bien plantado.', 'Against the break, a well-placed bishop.', 'c5e7'],
    [27, 'Un peón de más.', 'A pawn up.', 'b4b7'],
    [33, 'Los caballos toman las casillas que dejó el peón c.', 'The knights take the squares the c-pawn left behind.', 'c5e6'],
    [42, 'La dama negra defiende {e6} y ataca {c5}. ¿Qué haces?', 'The black queen guards {e6} and hits {c5}. What do you do?', { bad: true, ask: true }],
    [43, 'Caballo por alfil, y {d4} cae después.', 'Knight for bishop, and {d4} falls next.', 'd1d4'],
    [45, 'Dos peones de más.', 'Two pawns up.', 'd4d8'],
    [52, 'Las negras recuperan uno. ¿Ves el remate?', 'Black wins one back. Do you see the finish?', { bad: true, ask: true }],
    [53, 'Las negras se rinden: la octava fila no tiene defensa.', 'Black resigns: the back rank cannot be defended.', 'd8c8'],
  ])
J('wfuJE4T3', source('wfuJE4T3'),
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 Nc6 Qd2 O-O Bc4 Bd7 O-O-O Rc8 Bb3 Ne5 Kb1 a6 h4 h5 g4 hxg4 h5 Nxh5 Rdg1 Rc5 Bh6 Kh7 Bxg7 Kxg7 f4 Nc4 Bxc4 Rxc4 f5 e5 Nde2 Rh8 b3 Rc6 Rxg4 Nf6 Rgg1 Rxh1 Rxh1 Ng4 Ng3 Kg8 Nd5 Rc5 Ne3 Nxe3 Qxe3 Qf6 Qh6 Qg7 Qg5 f6 Qd2 Rc6 Kb2 gxf5 Qa5 Qe7 Qd5+ Be6 Qd1 Qg7 exf5 Bf7 Ne4 Kf8 Nxd6 Ke7 Nxb7 Qg8 Qd2 Rb6 Rd1 Qc8 Nd6 Qd7 Nxf7 Qxd2 Rxd2 Kxf7 c4 Ke7 Kc3',
  'Veselin Topalov', 'Magnus Carlsen', ['Bilbao, Final de Maestros', 'Bilbao, Grand Slam Final'], 2008, '1-0',
  ['El ataque yugoslavo contra el Dragón de Carlsen.', 'The Yugoslav Attack against Carlsen’s Dragon.'], [
    [13, 'Nunca sin {f3}.', 'Never without {f3}.', 'f3g4'],
    [23, 'La posición de la guía: ahora, los peones.', 'The position from this guide: now, the pawns.', 'h2h4'],
    [27, 'Entrega peones para abrir columnas.', 'He gives pawns to open files.', 'g4h5'],
    [33, 'Cambia al guardián del rey negro.', 'He trades the black king’s guard.', 'h6g7'],
    [46, 'La torre negra ha tenido que irse. ¿Qué peón cae?', 'The black rook had to leave. Which pawn falls?', { bad: true, ask: true }],
    [47, 'Recupera el peón con la columna g abierta.', 'He wins the pawn back with the g-file open.', 'g4g6'],
    [55, 'Un caballo en {d5}, como en toda la guía.', 'A knight on {d5}, as in the whole guide.', 'd5f6'],
    [71, 'La dama domina el centro.', 'The queen rules the centre.', 'd5e6'],
    [79, 'Empieza la cosecha.', 'The harvest begins.', 'd6b7'],
    [91, 'Todas las damas fuera: el final está ganado.', 'The queens come off: the ending is won.', 'd2d8'],
    [95, 'El peón de {c4} ya no tiene quien lo pare. Las negras se rinden.', 'Nothing can stop the {c4} pawn now. Black resigns.', 'c4c5'],
  ])
J('8kRwmsw0', source('8kRwmsw0'),
  'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Bxf6 gxf6 Nd5 f5 Bd3 Be6 O-O Bxd5 exd5 Ne7 c3 Bg7 Qh5 e4 Bc2 O-O Rae1 Qc8 Bb3 a5 Qg5 Qb7 f3 h6 Qg3 a4 Bc2 b4 Nc4 Qxd5 fxe4 Qxc4 exf5 Nd5 f6 Nxf6 Rxf6 Rae8 Ref1 Re2 Bd3 Qc5+ Kh1 Re3 R6f3 Rxf3 Qxf3 bxc3 bxc3 Qe5 c4 Kh8 Bc2 Qa5 Qd3 f5 Qxd6 Qc3 Bd3 Qd2 c5 Qxa2 c6 Rg8 Qg6 Rf8 c7 Qg8 Qc6 Rc8 Ba6',
  'Alexei Shirov', 'Vladimir Kramnik', ['Wijk aan Zee (Países Bajos)', 'Wijk aan Zee (Netherlands)'], 2003, '1-0',
  ['La Sveshnikov contra el campeón del mundo del momento.', 'The Sveshnikov against the reigning world champion.'], [
    [11, 'El caballo salta hacia {d6}.', 'The knight heads for {d6}.', 'b5d6'],
    [19, 'La casilla de la guía: {d5}.', 'The square from this guide: {d5}.', 'd5f6'],
    [23, 'Enroca, y el rey negro ha perdido su refugio.', 'He castles, and the black king has lost its shelter.'],
    [29, 'La dama entra por el lado débil.', 'The queen comes in on the weak side.', 'h5f5'],
    [45, 'Deja que le tomen el caballo para abrir la columna f.', 'He lets the knight go to open the f-file.', 'f3e4'],
    [50, 'Las negras quieren {f6}. ¿Quién llega antes?', 'Black wants {f6}. Who gets there first?', { ask: true }],
    [51, 'El peón entra y amenaza mate en {g7}.', 'The pawn goes in and threatens mate on {g7}.', 'g3g7'],
    [53, 'Ha recuperado la pieza y manda en la columna f.', 'He has won the piece back and rules the f-file.', 'f6d6'],
    [73, 'Un peón más, y {c4} listo para correr.', 'Another pawn, and {c4} is ready to run.', 'c4c5'],
    [76, 'La dama negra ataca. ¿Defiendes o corres?', 'The black queen attacks. Defend or run?', { ask: true }],
    [77, '¡Corre! Ese peón vale más que {a2}.', 'Run! That pawn is worth more than {a2}.', 'c5c6'],
    [83, 'A una casilla de coronar.', 'One square from queening.', 'c7c8'],
    [87, 'Las negras se rinden: el peón corona.', 'Black resigns: the pawn will queen.', 'a6c8'],
  ])

save({
  id: 'abierta', name: ['Siciliana abierta', 'Open Sicilian'], eco: 'B27', color: 'white', start: 'e4 c5 Nf3',
  lead: ['Abres con {d4} y atacas con más piezas. Contra casi todo, un solo plan: {Be3}, {f3}, {Qd2} y enroque largo.', 'You open with {d4} and attack with more pieces. Against most set-ups, one plan: {Be3}, {f3}, {Qd2} and long castling.'],
  honest: ['Es la que más promete y la que más estudio pide: hay muchas Sicilianas. Si tienes poco tiempo, la Alapin es más sencilla y también es buena.', 'It promises the most and asks for the most study: there are many Sicilians. If you are short of time, the Alapin is simpler and also good.'],
}, [
  ['najdorf', 'Contra …{d6}: Najdorf y Scheveningen', 'Against …{d6}: Najdorf and Scheveningen'],
  ['dragon', 'Contra …{d6}: el Dragón', 'Against …{d6}: the Dragon'],
  ['cc6', 'Contra …{Nc6}: con …{Nf6} o …{d6}', 'Against …{Nc6}: with …{Nf6} or …{d6}'],
  ['cc6b', 'Contra …{Nc6}: …{e5}, …{g6} y cambios', 'Against …{Nc6}: …{e5}, …{g6} and trades'],
  ['e6', 'Contra …{e6}: Taimanov, Kan y más', 'Against …{e6}: Taimanov, Kan and more'],
  ['d6', 'Contra …{d6}: todo lo demás', 'Against …{d6}: everything else'],
  ['raras', 'Las menos vistas', 'The less common ones'],
])
