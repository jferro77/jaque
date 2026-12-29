// Lo que pasa con 1.e4 c5 2.Cf3 d6 (Najdorf y Dragón) antes de que se separen: el rival no abre, abre a medias o no juega 5.Cc3. Igual en las dos guías.
// `own`: la quinta jugada de cada una ([jugada, es, en, flecha]), para quien llega a la abierta por otro orden.
import { secondMoves } from './sin-abierta-e6.mjs'
const bad = { mistake: 0 }

/** Grupos `noabre`, `cerrada` (con Cc3) y `quinta` (abre, pero no juega 5.Cc3). */
export function notOpenD6(api, own) {
  const { S } = api
  const c5 = 'e4 c5'
  const d6 = 'e4 c5 Nf3 d6'
  secondMoves(api)

  // ── 3.Ac4 ──
  S('y-bc4-d3', 1, 'noabre', '{Nf3} y luego {Bc4}', '{Nf3} and then {Bc4}', d6, [
    ['Bc4', 'Mira a {f7}. Es lo más habitual si no abre con {d4}.', 'It eyes {f7}. The most common choice if they skip {d4}.', 'c4f7'],
    ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
    ['d3', 'Lo defiende y juega tranquilo.', 'They defend it and play quietly.', 'd3e4'],
    ['e6', 'Le cierras la diagonal al alfil.', 'You close the bishop’s diagonal.', 'e6d5'],
    'O-O',
    ['Be7', 'Y enroque. Después, {Nc6} y el golpe {d5}.', 'Then castle. Later, {Nc6} and the {d5} break.', 'd6d5'],
  ])
  S('y-bc4-d3-nc3', 2, 'noabre', '{Nf3}, {Bc4}, {d3} y {Nc3}', '{Nf3}, {Bc4}, {d3} and {Nc3}', d6 + ' Bc4 Nf6 d3 e6', [
    ['Nc3', 'Vigila {d5}.', 'It watches {d5}.', 'c3d5'],
    ['Be7', 'Enroca pronto. Luego, {a6} y {b5} molestarán a su alfil.', 'Castle soon. Then {a6} and {b5} will bother their bishop.', 'a7a6'],
  ])
  S('y-bc4-d3-bg5', 2, 'noabre', '{Nf3}, {Bc4}, {d3} y {Bg5}', '{Nf3}, {Bc4}, {d3} and {Bg5}', d6 + ' Bc4 Nf6 d3 e6', [
    ['Bg5', 'Clava tu caballo a la dama.', 'They pin your knight to the queen.', 'g5f6'],
    ['Be7', 'Se acabó la clavada.', 'The pin is over.', 'e7f6'],
  ])
  S('y-bc4-d3-c3', 3, 'noabre', '{Nf3}, {Bc4}, {d3} y {c3}', '{Nf3}, {Bc4}, {d3} and {c3}', d6 + ' Bc4 Nf6 d3 e6', [
    ['c3', 'Prepara {d4}.', 'They prepare {d4}.', 'c3d4'],
    ['Be7', 'Tú, a enrocar. {d5} llegará con todo listo.', 'You get ready to castle. {d5} comes when you are set.', 'd6d5'],
  ])
  S('y-bc4-d3-a3', 3, 'noabre', '{Nf3}, {Bc4}, {d3} y {a3}', '{Nf3}, {Bc4}, {d3} and {a3}', d6 + ' Bc4 Nf6 d3 e6', [
    ['a3', 'Guarda {a2} para el alfil.', 'They keep {a2} for the bishop.', 'c4a2'],
    ['Be7', 'Ha gastado un turno. Enroca y prepara {d5}.', 'They spent a move. Castle and prepare {d5}.', 'd6d5'],
  ])
  S('y-bc4-nc3', 1, 'noabre', '{Nf3}, {Bc4} y {Nc3}', '{Nf3}, {Bc4} and {Nc3}', d6 + ' Bc4 Nf6', [
    ['Nc3', 'Defiende {e4} con el caballo.', 'The knight defends {e4}.', 'c3e4'],
    ['e6', 'La misma idea: el alfil se queda sin diagonal.', 'The same idea: the bishop loses its diagonal.', 'e6d5'],
    'd3',
    ['Be7', 'Preparas el enroque.', 'You prepare to castle.'],
  ])
  S('y-bc4-nc3-d4', 2, 'noabre', '{Nf3}, {Bc4}, {Nc3} y {d4}', '{Nf3}, {Bc4}, {Nc3} and {d4}', d6 + ' Bc4 Nf6 Nc3 e6', [
    ['d4', 'Abre un poco tarde.', 'They open a little late.', 'd4c5'],
    ['cxd4', 'Tomas.', 'You take.'],
    'Nxd4',
    ['a6', 'Preparas {b5}: ganarás un turno contra el alfil.', 'You prepare {b5}: you will gain a move on the bishop.', 'b7b5'],
  ])
  S('y-bc4-nc3-oo', 3, 'noabre', '{Nf3}, {Bc4}, {Nc3} y enroca', '{Nf3}, {Bc4}, {Nc3} and castles', d6 + ' Bc4 Nf6 Nc3 e6', [
    ['O-O', 'Enroca.', 'They castle.'],
    ['Be7', 'Y tú, en la próxima.', 'And you will, next move.'],
  ])
  S('y-bc4-ng5', 1, 'noabre', '{Nf3}, {Bc4} y {Ng5}', '{Nf3}, {Bc4} and {Ng5}', d6 + ' Bc4 Nf6', [
    ['Ng5', 'Caballo y alfil contra {f7}.', 'Knight and bishop against {f7}.', 'g5f7'],
    ['e6', 'Cierras el paso al alfil y se acabó el ataque. {h6} echará al caballo.', 'You shut the bishop out and the attack is over. {h6} will kick the knight.', 'h7h6'],
  ])
  S('y-bc4-oo', 1, 'noabre', '{Nf3}, {Bc4} y enroca: deja {e4}', '{Nf3}, {Bc4} and castles: leaves {e4}', d6 + ' Bc4 Nf6', [
    ['O-O', 'Enroca y olvida {e4}.', 'They castle and forget {e4}.'],
    ['Nxe4', 'Peón de más. Si {Re1}, el caballo vuelve a {f6}.', 'A pawn up. On {Re1}, the knight goes back to {f6}.', 'e4f6'],
  ])
  S('y-bc4-e5', 2, 'noabre', '{Nf3}, {Bc4} y {e5}', '{Nf3}, {Bc4} and {e5}', d6 + ' Bc4 Nf6', [
    ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
    ['dxe5', 'Tomas.', 'You take.', 'e5e4'],
    ['Nxe5', 'Recupera el peón y mira a {f7}.', 'They win the pawn back and eye {f7}.', 'e5f7'],
    ['e6', 'Cierras el paso al alfil: en {f7} no hay nada.', 'You shut the bishop out: there is nothing on {f7}.', 'e6d5'],
  ])
  S('y-bc4-d4', 2, 'noabre', '{Nf3}, {Bc4} y {d4}: pierde {e4}', '{Nf3}, {Bc4} and {d4}: {e4} falls', d6 + ' Bc4 Nf6', [
    ['d4', 'Abre, pero nadie defiende {e4}.', 'They open up, but nobody defends {e4}.', 'd4c5'],
    ['Nxe4', 'Peón de más.', 'A pawn up.', 'e4f2'],
  ])
  S('y-bc4-qe2', 3, 'noabre', '{Nf3}, {Bc4} y {Qe2}', '{Nf3}, {Bc4} and {Qe2}', d6 + ' Bc4 Nf6', [
    ['Qe2', 'Defiende {e4} con la dama.', 'The queen defends {e4}.', 'e2e4'],
    ['Nc6', 'Desarrollas. {e6} cerrará la diagonal.', 'You develop. {e6} will close the diagonal.', 'e7e6'],
  ])
  S('y-bc4-bxf7', 2, 'noabre', '{Nf3}, {Bc4} y {Bxf7+}: regala el alfil', '{Nf3}, {Bc4} and {Bxf7+}: gives the bishop away', d6 + ' Bc4 Nf6', [
    ['Bxf7+', 'Entrega el alfil para mover a tu rey.', 'They give up the bishop to move your king.', 'f7e8'],
    ['Kxf7', 'Cómelo. Si {Ng5+}, el rey se aparta: pieza por un peón.', 'Take it. On {Ng5+}, the king steps away: a piece for a pawn.'],
  ], bad)

  // ── 3.c3 ──
  S('y-c3-be2', 1, 'noabre', '{Nf3}, {c3} y {Be2}: una trampa', '{Nf3}, {c3} and {Be2}: a trap', d6, [
    ['c3', 'La Alapin con un turno de retraso.', 'The Alapin a move later.', 'c3d4'],
    ['Nf6', 'Lo mismo de siempre: atacas {e4}.', 'The same as always: you hit {e4}.', 'f6e4'],
    ['Be2', '¿Regala {e4}? No: si tomas, {Qa4+} gana el caballo.', 'A free pawn on {e4}? No: if you take, {Qa4+} wins the knight.', 'd1a4'],
    ['Nbd7', 'Cierras ese jaque. Ahora sí amenazas {e4}.', 'You shut out that check. Now {e4} really is under threat.', 'f6e4'],
    'd3',
    ['g6', 'Haces sitio al alfil en la diagonal larga.', 'You make room for the bishop on the long diagonal.', 'f8g7'],
    'O-O',
    ['Bg7', 'Y enroque. Cómodo y sin prisas.', 'Then castle. Comfortable, no hurry.'],
  ])
  S('y-c3-e5', 1, 'noabre', '{Nf3}, {c3} y {e5}', '{Nf3}, {c3} and {e5}', d6 + ' c3 Nf6', [
    ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
    ['dxe5', 'Tomas.', 'You take.', 'e5e4'],
    'Nxe5',
    ['Nbd7', 'Le ofreces cambiar su única pieza activa.', 'You offer to trade their only active piece.', 'd7e5'],
  ])
  S('y-c3-d3', 1, 'noabre', '{Nf3}, {c3} y {d3}', '{Nf3}, {c3} and {d3}', d6 + ' c3 Nf6', [
    ['d3', 'Defiende {e4} sin ambición.', 'They defend {e4} modestly.', 'd3e4'],
    ['g6', 'El alfil, a la diagonal larga.', 'The bishop heads for the long diagonal.', 'f8g7'],
    'Be2',
    ['Bg7', 'Ya puedes enrocar.', 'Now you can castle.'],
  ])
  S('y-c3-d4', 1, 'noabre', '{Nf3}, {c3} y {d4}: regala {e4}', '{Nf3}, {c3} and {d4}: gives {e4} away', d6 + ' c3 Nf6', [
    ['d4', 'Nadie defiende {e4}.', 'Nobody defends {e4}.', 'd4c5'],
    ['Nxe4', 'Peón de más. Aquí {Qa4+} no gana nada: su peón de {d4} tapa la fila.', 'A pawn up. Here {Qa4+} wins nothing: the {d4} pawn blocks the rank.', 'e4f2'],
  ])
  S('y-c3-bd3', 2, 'noabre', '{Nf3}, {c3} y {Bd3}', '{Nf3}, {c3} and {Bd3}', d6 + ' c3 Nf6', [
    ['Bd3', 'Defiende, pero tapa a su peón d.', 'It defends but blocks its d-pawn.', 'd3e4'],
    ['g6', 'Sin prisa: alfil a {g7} y enroque.', 'No hurry: bishop to {g7}, then castle.', 'f8g7'],
  ])
  S('y-c3-qc2', 2, 'noabre', '{Nf3}, {c3} y {Qc2}', '{Nf3}, {c3} and {Qc2}', d6 + ' c3 Nf6', [
    ['Qc2', 'Defiende con la dama.', 'The queen defends.', 'c2e4'],
    ['g6', 'Tu plan de siempre: alfil a {g7} y enroque.', 'Your usual plan: bishop to {g7}, then castle.', 'f8g7'],
  ])
  S('y-c3-bc4', 2, 'noabre', '{Nf3}, {c3} y {Bc4}: regala {e4}', '{Nf3}, {c3} and {Bc4}: gives {e4} away', d6 + ' c3 Nf6', [
    ['Bc4', 'Olvida {e4}.', 'They forget {e4}.', 'c4f7'],
    ['Nxe4', 'Tómalo: tras {Qa4+}, su propio alfil tapa la fila.', 'Take it: after {Qa4+}, their own bishop blocks the rank.', 'e4f2'],
  ])
  S('y-c3-bb5', 3, 'noabre', '{Nf3}, {c3} y jaque en {b5}', '{Nf3}, {c3} and a check on {b5}', d6 + ' c3 Nf6', [
    ['Bb5+', 'Jaque.', 'Check.', 'b5e8'],
    ['Bd7', 'Tapas y ofreces el cambio.', 'You block and offer a trade.', 'd7b5'],
  ])

  // ── 3.Ab5+ ──
  S('y-bb5-oo', 1, 'noabre', 'El jaque: {Bb5+}, cambio y enroque', 'The check: {Bb5+}, a trade and castling', d6, [
    ['Bb5+', 'Jaque para cambiar alfiles y enrocar pronto.', 'A check to trade bishops and castle early.', 'b5e8'],
    ['Bd7', 'Tapas ofreciendo el cambio: lo más sencillo.', 'You block and offer a trade: the simplest way.', 'd7b5'],
    ['Bxd7+', 'Cambia.', 'They trade.', 'd7e8'],
    ['Qxd7', 'Con la dama: tu caballo irá a {c6}.', 'With the queen: your knight goes to {c6}.', 'b8c6'],
    'O-O',
    ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
    ['Qe2', 'Lo defiende.', 'They defend it.', 'e2e4'],
    ['Nc6', 'Otra pieza que mira a {d4}.', 'Another piece watching {d4}.', 'c6d4'],
    'c3',
    ['e6', 'Preparas {d5}.', 'You prepare {d5}.', 'd6d5'],
    'd4',
    ['cxd4', 'Cambias.', 'You trade.'],
    'cxd4',
    ['d5', 'Fijas su centro. Su peón de {d4} será tu objetivo.', 'You fix their centre. The {d4} pawn will be your target.', 'd5e4'],
  ])
  S('y-bb5-c4', 2, 'noabre', '{Bb5+}, cambio y {c4}', '{Bb5+}, a trade and {c4}', d6 + ' Bb5+ Bd7 Bxd7+ Qxd7', [
    ['c4', 'Frena {d5}.', 'It holds {d5} back.', 'c4d5'],
    ['Nc6', 'Miras a {d4}.', 'You eye {d4}.', 'c6d4'],
    'Nc3',
    ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
    'O-O',
    ['g6', 'Alfil a la diagonal larga, contra {d4}.', 'Bishop to the long diagonal, against {d4}.', 'f8g7'],
    'd4',
    ['cxd4', 'Cambias.', 'You trade.'],
    'Nxd4',
    ['Bg7', 'Y enroque. Espera el momento de {b5}.', 'Then castle. Wait for the right time for {b5}.'],
  ])
  S('y-bb5-re1', 2, 'noabre', '{Bb5+}, cambio, enroque y {Re1}', '{Bb5+}, a trade, castling and {Re1}', d6 + ' Bb5+ Bd7 Bxd7+ Qxd7 O-O Nf6', [
    ['Re1', 'Defiende {e4} con la torre.', 'The rook defends {e4}.', 'e1e4'],
    ['Nc6', 'Desarrollas.', 'You develop.', 'c6d4'],
    'c3',
    ['e6', 'Lo mismo: {d5} viene después.', 'The same: {d5} comes next.', 'd6d5'],
  ])
  S('y-bb5-e5', 2, 'noabre', '{Bb5+}, cambio, enroque y {e5}', '{Bb5+}, a trade, castling and {e5}', d6 + ' Bb5+ Bd7 Bxd7+ Qxd7 O-O Nf6', [
    ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
    ['dxe5', 'Tomas.', 'You take.', 'e5e4'],
    ['Nxe5', 'Recupera el peón y ataca tu dama.', 'They win the pawn back and hit your queen.', 'e5d7'],
    ['Qc7', 'La dama se aparta atacando el caballo.', 'The queen steps aside and hits the knight.', 'c7e5'],
  ])
  S('y-bb5-nc3', 2, 'noabre', '{Bb5+}, cambio y {Nc3}', '{Bb5+}, a trade and {Nc3}', d6 + ' Bb5+ Bd7 Bxd7+ Qxd7', [
    ['Nc3', 'Desarrolla.', 'They develop.', 'c3d5'],
    ['Nf6', 'La misma colocación de siempre.', 'The usual set-up.', 'f6e4'],
  ])
  S('y-bb5-d3', 3, 'noabre', '{Bb5+}, cambio y {d3}', '{Bb5+}, a trade and {d3}', d6 + ' Bb5+ Bd7 Bxd7+ Qxd7', [
    ['d3', 'Todo tranquilo.', 'All quiet.', 'd3e4'],
    ['Nf6', 'Desarrollas. Luego, {Nc6} y {e6}.', 'You develop. {Nc6} and {e6} come next.', 'b8c6'],
  ])
  S('y-bb5-d4', 3, 'noabre', '{Bb5+}, cambio y {d4}', '{Bb5+}, a trade and {d4}', d6 + ' Bb5+ Bd7 Bxd7+ Qxd7', [
    ['d4', 'Ahora sí abre.', 'Now they open.', 'd4c5'],
    ['cxd4', 'Tomas. Si {Qxd4}, {Nc6} gana un turno.', 'You take. On {Qxd4}, {Nc6} gains a move.', 'b8c6'],
  ])
  S('y-bb5-sin', 2, 'noabre', '{Bb5+} y {Nc3} sin cambiar', '{Bb5+} and {Nc3} without trading', d6 + ' Bb5+ Bd7', [
    ['Nc3', 'Defiende el alfil con el caballo.', 'The knight defends the bishop.', 'c3b5'],
    ['Bxb5', 'Cambias tú.', 'You make the trade.'],
    'Nxb5',
    ['a6', 'Y echas al caballo ganando un turno.', 'And you kick the knight, gaining a move.', 'a6b5'],
  ])
  S('y-bb5-bc4', 3, 'noabre', '{Bb5+} y se va a {c4}', '{Bb5+} and off to {c4}', d6 + ' Bb5+ Bd7', [
    ['Bc4', 'Ha movido el alfil dos veces.', 'The bishop has moved twice.', 'c4f7'],
    ['Nf6', 'Un turno de regalo: atacas {e4}.', 'A free move: you hit {e4}.', 'f6e4'],
  ])
  S('y-bb5-qe2', 3, 'noabre', '{Bb5+} y {Qe2}', '{Bb5+} and {Qe2}', d6 + ' Bb5+ Bd7', [
    ['Qe2', 'Defiende el alfil con la dama.', 'The queen defends the bishop.', 'e2b5'],
    ['Nf6', 'Desarrollas.', 'You develop.', 'f6e4'],
  ])
  S('y-bb5-a4', 3, 'noabre', '{Bb5+} y {a4}', '{Bb5+} and {a4}', d6 + ' Bb5+ Bd7', [
    ['a4', 'Sujeta el alfil con el peón.', 'A pawn holds the bishop.', 'a4b5'],
    ['Nf6', 'Sin prisa: desarrollas y atacas {e4}.', 'No hurry: you develop and hit {e4}.', 'f6e4'],
  ])
  S('y-bb5-c4-antes', 3, 'noabre', '{Bb5+} y {c4} sin cambiar', '{Bb5+} and {c4} without trading', d6 + ' Bb5+ Bd7', [
    ['c4', 'Sujeta el alfil y frena {d5}.', 'It holds the bishop and stops {d5}.', 'c4d5'],
    ['Nf6', 'Atacas {e4}, que se ha quedado solo.', 'You hit {e4}, which is left alone.', 'f6e4'],
  ])

  // ── 3.Cc3 y otras terceras ──
  S('y-nc3-d4', 1, 'cerrada', '{Nf3}, {Nc3} y luego {d4}', '{Nf3}, {Nc3} and then {d4}', d6, [
    ['Nc3', 'Un orden distinto.', 'A different order.', 'c3d5'],
    ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
    ['d4', 'Y ahora abre.', 'And now they open.', 'd4c5'],
    ['cxd4', 'Tomas.', 'You take.'],
    'Nxd4',
    own,
  ])
  S('y-nc3-bc4', 1, 'cerrada', '{Nf3}, {Nc3} y {Bc4}', '{Nf3}, {Nc3} and {Bc4}', d6 + ' Nc3 Nf6', [
    ['Bc4', 'El alfil, hacia {f7}.', 'The bishop heads for {f7}.', 'c4f7'],
    ['e6', 'Le cierras el paso, como siempre.', 'You shut it out, as always.', 'e6d5'],
  ])
  S('y-nc3-d3', 2, 'cerrada', '{Nf3}, {Nc3} y {d3}', '{Nf3}, {Nc3} and {d3}', d6 + ' Nc3 Nf6', [
    ['d3', 'No abre.', 'They do not open.', 'd3e4'],
    ['g6', 'Alfil a {g7}: mandará en la diagonal larga.', 'Bishop to {g7}: it will rule the long diagonal.', 'f8g7'],
    'Be2',
    ['Bg7', 'Y enroque.', 'Then castle.'],
  ])
  S('y-nc3-d3-bg5', 3, 'cerrada', '{Nf3}, {Nc3}, {d3} y {Bg5}', '{Nf3}, {Nc3}, {d3} and {Bg5}', d6 + ' Nc3 Nf6 d3 g6', [
    ['Bg5', 'Molesta a tu caballo.', 'They bother your knight.', 'g5f6'],
    ['Bg7', 'Lo defiendes sacando pieza.', 'You defend it with a new piece.', 'g7f6'],
  ])
  S('y-nc3-bb5', 2, 'cerrada', '{Nf3}, {Nc3} y jaque en {b5}', '{Nf3}, {Nc3} and a check on {b5}', d6 + ' Nc3 Nf6', [
    ['Bb5+', 'Jaque.', 'Check.', 'b5e8'],
    ['Bd7', 'Tapas y ofreces el cambio.', 'You block and offer a trade.', 'd7b5'],
    'Bxd7+',
    ['Qxd7', 'Con la dama, y {Nc6} después.', 'With the queen, and {Nc6} next.', 'b8c6'],
  ])
  S('y-nc3-h3', 3, 'cerrada', '{Nf3}, {Nc3} y {h3}', '{Nf3}, {Nc3} and {h3}', d6 + ' Nc3 Nf6', [
    ['h3', 'Una jugada de espera.', 'A waiting move.', 'h3g4'],
    ['g6', 'Alfil a {g7} y enroque.', 'Bishop to {g7}, then castle.', 'f8g7'],
  ])
  S('y-nc3-be2', 3, 'cerrada', '{Nf3}, {Nc3} y {Be2}', '{Nf3}, {Nc3} and {Be2}', d6 + ' Nc3 Nf6', [
    ['Be2', 'Tranquilo.', 'Quiet.'],
    ['g6', 'Lo mismo: alfil a {g7} y enroque.', 'The same: bishop to {g7}, then castle.', 'f8g7'],
  ])
  S('y-d3', 2, 'noabre', '{Nf3}, {d3} y {g3}', '{Nf3}, {d3} and {g3}', d6, [
    ['d3', 'Quiere {g3}, {Bg2} y atacar despacio.', 'They want {g3}, {Bg2} and a slow attack.', 'd3e4'],
    ['Nc6', 'Desarrollas mirando a {d4}.', 'You develop and watch {d4}.', 'c6d4'],
    'g3',
    ['g6', 'Haces lo mismo: tu alfil también va a la diagonal larga.', 'You do the same: your bishop takes the long diagonal too.', 'f8g7'],
    'Bg2',
    ['Bg7', 'Vigila {d4}.', 'It watches {d4}.', 'g7d4'],
    'O-O',
    ['e5', 'Cierras {d4}. {Nge7} y enroque vienen después.', 'You lock {d4}. {Nge7} and castling come next.', 'g8e7'],
  ])
  S('y-d3-be2', 3, 'noabre', '{Nf3}, {d3} y {Be2}', '{Nf3}, {d3} and {Be2}', d6 + ' d3 Nc6', [
    ['Be2', 'Tranquilo.', 'Quiet.'],
    ['g6', 'Alfil a la diagonal larga.', 'Bishop on the long diagonal.', 'f8g7'],
  ])
  S('y-h3', 3, 'noabre', '{Nf3} y luego {h3}', '{Nf3} and then {h3}', d6, [
    ['h3', 'Evita {Bg4}, que todavía no amenazaba nada.', 'They stop {Bg4}, which was no threat yet.', 'h3g4'],
    ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
    'Nc3',
    ['g6', 'Alfil a {g7} y enroque.', 'Bishop to {g7}, then castle.', 'f8g7'],
  ])
  S('y-c4', 3, 'noabre', '{Nf3} y luego {c4}', '{Nf3} and then {c4}', d6, [
    ['c4', 'Frena {d5}.', 'It holds {d5} back.', 'c4d5'],
    ['Nc6', 'Miras a {d4}, que ya no puede cuidar ningún peón suyo de lado.', 'You look at {d4}, which no side pawn can guard any more.', 'c6d4'],
  ])
  S('y-be2', 3, 'noabre', '{Nf3} y luego {Be2}', '{Nf3} and then {Be2}', d6, [
    ['Be2', 'Muy tranquilo.', 'Very quiet.'],
    ['Nf6', 'Atacas {e4}. Pero no lo tomes si juega {c3}: {Qa4+}.', 'You hit {e4}. But do not take it if they play {c3}: {Qa4+}.', 'f6e4'],
    'd3',
    ['g6', 'Alfil a {g7} y enroque.', 'Bishop to {g7}, then castle.', 'f8g7'],
  ])

  // ── 4.Dxd4 y otras cuartas ──
  S('y-qxd4-bb5', 1, 'noabre', '{d4} y toma con la dama', '{d4} and takes with the queen', d6 + ' d4 cxd4', [
    ['Qxd4', 'Con la dama, no con el caballo.', 'With the queen, not the knight.', 'd4a7'],
    ['Nc6', 'Desarrollas atacándola.', 'You develop and hit it.', 'c6d4'],
    ['Bb5', 'Clava el caballo para que la dama se quede.', 'They pin the knight so the queen can stay.', 'b5c6'],
    ['Bd7', 'Quitas la clavada. Ahora la dama sí está atacada.', 'You break the pin. Now the queen really is under attack.', 'c6d4'],
    'Bxc6',
    ['Bxc6', 'Tienes los dos alfiles, y este mira a {e4}.', 'You have both bishops, and this one eyes {e4}.', 'c6e4'],
    'Nc3',
    ['Nf6', 'Atacas {e4} otra vez.', 'You hit {e4} again.', 'f6e4'],
    'Bg5',
    ['e6', 'Abres paso al otro alfil.', 'You open the way for the other bishop.', 'f8e7'],
    'O-O-O',
    ['Be7', 'Y enroque. Tus alfiles hablarán en el final.', 'Then castle. Your bishops will have their say later.'],
  ])
  S('y-qxd4-bb5-oo', 2, 'noabre', '{d4}, {Qxd4}, {Bb5} y enroca', '{d4}, {Qxd4}, {Bb5} and castles', d6 + ' d4 cxd4 Qxd4 Nc6 Bb5 Bd7 Bxc6 Bxc6', [
    ['O-O', 'Enroca corto.', 'They castle short.'],
    ['Nf6', 'La misma jugada: contra {e4}.', 'The same move: against {e4}.', 'f6e4'],
  ])
  S('y-qxd4-qd1', 1, 'noabre', '{d4}, {Qxd4} y la dama a casa', '{d4}, {Qxd4} and the queen goes home', d6 + ' d4 cxd4 Qxd4 Nc6', [
    ['Qd1', 'Vuelve a casa.', 'It goes home.'],
    ['Nf6', 'Vas por delante. Atacas {e4}.', 'You are ahead. You hit {e4}.', 'f6e4'],
    'Nc3',
    ['g6', 'Alfil a {g7} y enroque: juegas con un turno de más.', 'Bishop to {g7}, then castle: you are a move ahead.', 'f8g7'],
  ])
  S('y-qxd4-qe3', 2, 'noabre', '{d4}, {Qxd4} y dama a {e3}', '{d4}, {Qxd4} and queen to {e3}', d6 + ' d4 cxd4 Qxd4 Nc6', [
    ['Qe3', 'Tapa a su alfil.', 'It blocks its own bishop.', 'e3e4'],
    ['Nf6', 'Desarrollas. {Ng4} la volverá a atacar.', 'You develop. {Ng4} will hit it again.', 'f6g4'],
  ])
  S('y-qxd4-qd3', 2, 'noabre', '{d4}, {Qxd4} y dama a {d3}', '{d4}, {Qxd4} and queen to {d3}', d6 + ' d4 cxd4 Qxd4 Nc6', [
    ['Qd3', 'Defiende {e4}.', 'They defend {e4}.', 'd3e4'],
    ['Nf6', 'Presionas {e4}. {Nb4} o {Ne5} podrán echarla.', 'You press {e4}. {Nb4} or {Ne5} may kick it.', 'c6b4'],
  ])
  S('y-qxd4-qc4', 3, 'noabre', '{d4}, {Qxd4} y dama a {c4}', '{d4}, {Qxd4} and queen to {c4}', d6 + ' d4 cxd4 Qxd4 Nc6', [
    ['Qc4', 'Sigue a la vista de tus piezas.', 'It stays in sight of your pieces.', 'c4c6'],
    ['Nf6', 'Desarrollas. {Be6} la atacará.', 'You develop. {Be6} will hit it.', 'c8e6'],
  ])
  S('y-qxd4-qa4', 3, 'noabre', '{d4}, {Qxd4} y dama a {a4}', '{d4}, {Qxd4} and queen to {a4}', d6 + ' d4 cxd4 Qxd4 Nc6', [
    ['Qa4', 'Mira a {c6}.', 'It eyes {c6}.', 'a4c6'],
    ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
  ])
  S('y-d4-c3', 2, 'noabre', '{d4} y {c3}: gambito', '{d4} and {c3}: a gambit', d6 + ' d4 cxd4', [
    ['c3', 'Parecido al Smith-Morra: ofrece un peón.', 'Much like the Smith-Morra: they offer a pawn.', 'c3d4'],
    ['Nf6', 'Tu respuesta de siempre a {c3}: contra {e4}.', 'Your usual answer to {c3}: against {e4}.', 'f6e4'],
    'Qxd4',
    ['Nc6', 'La echas ganando un turno.', 'You kick it and gain a move.', 'c6d4'],
  ])
  S('y-d4-c3-bd3', 3, 'noabre', '{d4}, {c3} y {Bd3}', '{d4}, {c3} and {Bd3}', d6 + ' d4 cxd4 c3 Nf6', [
    ['Bd3', 'Defiende {e4} y se tapa la dama.', 'They defend {e4} and block the queen.', 'd3e4'],
    ['dxc3', 'Ahora sí: tomas el peón sin miedo.', 'Now yes: take the pawn without fear.', 'c3b2'],
  ])
  S('y-d4-c3-e5', 3, 'noabre', '{d4}, {c3} y {e5}', '{d4}, {c3} and {e5}', d6 + ' d4 cxd4 c3 Nf6', [
    ['e5', 'Ataca tu caballo.', 'They hit your knight.', 'e5f6'],
    ['dxe5', 'Tomas.', 'You take.', 'e5e4'],
    'Nxe5',
    ['e6', 'Cierras el camino a {f7}. Sigues con un peón de más por ahora.', 'You close the road to {f7}. You are still a pawn up for now.', 'e6d5'],
  ])
  S('y-d4-bc4', 2, 'noabre', '{d4} y {Bc4}', '{d4} and {Bc4}', d6 + ' d4 cxd4', [
    ['Bc4', 'Deja el peón para luego.', 'They leave the pawn for later.', 'c4f7'],
    ['Nf6', 'Desarrollas contra {e4}.', 'You develop against {e4}.', 'f6e4'],
    'Qxd4',
    ['Nc6', 'La dama vuelve a perder un turno.', 'The queen loses a move again.', 'c6d4'],
  ])
  S('y-d4-bc4-oo', 3, 'noabre', '{d4}, {Bc4} y enroca', '{d4}, {Bc4} and castles', d6 + ' d4 cxd4 Bc4 Nf6', [
    ['O-O', 'Enroca con dos peones en el aire.', 'They castle with two pawns loose.'],
    ['Nxe4', 'Dos peones de más.', 'Two pawns up.', 'e4f2'],
  ])
  S('y-d4-ng5', 3, 'noabre', '{d4} y {Ng5}: error', '{d4} and {Ng5}: a mistake', d6 + ' d4 cxd4', [
    ['Ng5', 'Va a por {f7} y olvida el peón.', 'They go for {f7} and forget the pawn.', 'g5f7'],
    ['Nc6', 'Defiendes {d4}: un peón de más.', 'You defend {d4}: a pawn up.', 'c6d4'],
  ], bad)

  // ── Tras 4.Cxd4 Cf6, sin 5.Cc3 ──
  const F = d6 + ' d4 cxd4 Nxd4 Nf6'
  S('f-bd3-nxc6', 1, 'quinta', '{Bd3} y cambia en {c6}', '{Bd3} and trades on {c6}', F, [
    ['Bd3', 'Defiende {e4}, pero tapa a la dama.', 'It defends {e4} but blocks the queen.', 'd3e4'],
    ['Nc6', 'Ahora sí: el alfil de {d3} ya no deja a la dama defender {d4}.', 'Now it is right: the {d3} bishop stops the queen from guarding {d4}.', 'c6d4'],
    ['Nxc6', 'Cambia.', 'They trade.', 'c6d8'],
    ['bxc6', 'Con el peón b: refuerzas el centro.', 'With the b-pawn: you strengthen the centre.', 'c6d5'],
    'O-O',
    ['e5', 'Paras {e5} y preparas {d5}.', 'You stop {e5} and prepare {d5}.', 'd6d5'],
  ])
  S('f-bd3-oo', 1, 'quinta', '{Bd3} y enroca: pierde el caballo', '{Bd3} and castles: the knight drops', F + ' Bd3 Nc6', [
    ['O-O', 'Enroca sin mirar {d4}.', 'They castle without checking {d4}.'],
    ['Nxd4', 'Su alfil de {d3} tapa a la dama: nadie lo defendía.', 'The {d3} bishop blocks the queen: nobody defended it.', 'd4c2'],
  ], bad)
  S('f-bd3-be3', 2, 'quinta', '{Bd3} y {Be3}', '{Bd3} and {Be3}', F + ' Bd3 Nc6', [
    ['Be3', 'Defiende el caballo.', 'They defend the knight.', 'e3d4'],
    ['g6', 'Alfil a {g7}, contra {d4}.', 'Bishop to {g7}, against {d4}.', 'f8g7'],
  ])
  S('f-bd3-c3', 3, 'quinta', '{Bd3} y {c3}', '{Bd3} and {c3}', F + ' Bd3 Nc6', [
    ['c3', 'Lo defiende con el peón.', 'A pawn defends it.', 'c3d4'],
    ['g6', 'Alfil a {g7} y enroque.', 'Bishop to {g7}, then castle.', 'f8g7'],
  ])
  S('f-bd3-nf3', 3, 'quinta', '{Bd3} y el caballo vuelve', '{Bd3} and the knight goes back', F + ' Bd3 Nc6', [
    ['Nf3', 'Da un paso atrás.', 'A step back.', 'f3e5'],
    ['g6', 'Tú sigues adelante.', 'You move ahead.', 'f8g7'],
  ])
  S('f-bd3-nb3', 3, 'quinta', '{Bd3} y el caballo se va a {b3}', '{Bd3} and the knight goes to {b3}', F + ' Bd3 Nc6', [
    ['Nb3', 'Evita el cambio.', 'They avoid the trade.', 'b3c5'],
    ['g6', 'Alfil a {g7} y enroque.', 'Bishop to {g7}, then castle.', 'f8g7'],
  ])
  S('f-f3', 1, 'quinta', '{f3} y jaque en {b5}', '{f3} and a check on {b5}', F, [
    ['f3', 'Defiende {e4} para jugar {c4} después.', 'They defend {e4}, planning {c4} next.', 'f3e4'],
    ['e5', 'Rápido: atacas el caballo y preparas {d5}.', 'Quick: you hit the knight and prepare {d5}.', 'e5d4'],
    ['Bb5+', 'Jaque antes de mover el caballo.', 'A check before moving the knight.', 'b5e8'],
    ['Bd7', 'Tapas.', 'You block.', 'd7b5'],
    'Bxd7+',
    ['Qxd7', 'Con la dama: apoya {d5}.', 'With the queen: it supports {d5}.', 'd7d6'],
    'Nf5',
    ['d5', '¡El golpe! Abres el centro con su rey en medio.', 'The break! You open the centre with their king in the middle.', 'd5e4'],
  ])
  S('f-f3-nb3', 2, 'quinta', '{f3} y el caballo a {b3}', '{f3} and the knight to {b3}', F + ' f3 e5', [
    ['Nb3', 'Se aparta.', 'It steps aside.', 'b3c5'],
    ['d5', 'Enseguida: es el momento.', 'At once: this is the moment.', 'd5e4'],
  ])
  S('f-f3-ne2', 3, 'quinta', '{f3} y el caballo a {e2}', '{f3} and the knight to {e2}', F + ' f3 e5', [
    ['Ne2', 'Estorba a su propio alfil.', 'It gets in the way of its own bishop.', 'e2c3'],
    ['d5', 'Abres antes de que se ordene.', 'You open up before they get organised.', 'd5e4'],
  ])
  S('f-bc4', 2, 'quinta', '{Bc4} sin sacar el caballo', '{Bc4} before the knight', F, [
    ['Bc4', 'Deja {e4} solo, pero tiene truco: si lo tomas, {Qh5} complica todo.', 'It leaves {e4} alone, but there is a trick: if you take, {Qh5} gets messy.', 'd1h5'],
    ['e6', 'Lo sencillo: le cierras la diagonal.', 'The simple way: you close its diagonal.', 'e6d5'],
    'Nc3',
    ['a6', 'Quitas {b5} a sus piezas y preparas {b5} tú.', 'You take {b5} from their pieces and prepare {b5} yourself.', 'b7b5'],
  ])
  S('f-bc4-be3', 3, 'quinta', '{Bc4} y {Be3}: regala {e4}', '{Bc4} and {Be3}: gives {e4} away', F + ' Bc4 e6', [
    ['Be3', 'Otra vez olvida {e4}.', 'They forget {e4} again.', 'e3d4'],
    ['Nxe4', 'Ahora sí: con {e6} jugado no hay truco.', 'Now yes: with {e6} played there is no trick.', 'e4f2'],
  ])
  S('f-bg5', 2, 'quinta', '{Bg5}: regala {e4}', '{Bg5}: gives {e4} away', F, [
    ['Bg5', 'Nadie defiende {e4}.', 'Nobody defends {e4}.', 'g5f6'],
    ['Nxe4', 'Peón de más, y atacas el alfil.', 'A pawn up, and you hit the bishop.', 'e4g5'],
  ], bad)
  S('f-bb5', 2, 'quinta', '{Bb5+} y cambia', '{Bb5+} and trades', F, [
    ['Bb5+', 'Jaque.', 'Check.', 'b5e8'],
    ['Bd7', 'Tapas y ofreces el cambio.', 'You block and offer a trade.', 'd7b5'],
    'Bxd7+',
    ['Nbxd7', 'Con el caballo: irá a {c5} o a {e5}, y {e4} sigue atacado.', 'With the knight: it heads for {c5} or {e5}, and {e4} is still hit.', 'f6e4'],
  ])
  S('f-e5', 2, 'quinta', '{e5}: pierde el peón', '{e5}: the pawn falls', F, [
    ['e5', 'Avanza sin apoyo.', 'They push without support.', 'e5f6'],
    ['dxe5', 'Peón de más, y atacas el caballo.', 'A pawn up, and you hit the knight.', 'e5d4'],
  ], bad)
  S('f-be3', 2, 'quinta', '{Be3}: regala {e4}', '{Be3}: gives {e4} away', F, [
    ['Be3', 'Desarrolla y olvida {e4}.', 'They develop and forget {e4}.', 'e3d4'],
    ['Nxe4', 'Tómalo.', 'Take it.', 'e4c3'],
  ])
  S('f-c3', 3, 'quinta', '{c3}: regala {e4}', '{c3}: gives {e4} away', F, [
    ['c3', 'Defiende lo que ya estaba defendido.', 'It defends what was already defended.', 'c3d4'],
    ['Nxe4', 'Peón de más.', 'A pawn up.', 'e4f2'],
  ], bad)

  // ── 2.Cc3: la Cerrada ──
  const nc3 = 'e4 c5 Nc3 d6'
  S('cc-nf3', 1, 'cerrada', '{Nc3} y {Nf3}: la abierta con otro orden', '{Nc3} and {Nf3}: the open by another order', c5, [
    ['Nc3', 'Desarrolla. Aún puede abrir con {d4} o quedarse quieto.', 'They develop. They can still open with {d4} or stay quiet.', 'c3d5'],
    ['d6', 'Tu jugada de siempre: frena {e5}.', 'Your usual move: it stops {e5}.', 'd6e5'],
    ['Nf3', 'Todavía puede jugar {d4}.', 'They can still play {d4}.', 'f3d4'],
    ['Nf6', 'Atacas {e4}.', 'You hit {e4}.', 'f6e4'],
    'd4',
    ['cxd4', 'Tomas.', 'You take.'],
    'Nxd4',
    [own[0], 'Y ya estás en tu Siciliana.', 'And you are in your Sicilian.', own[3]],
  ])
  S('cc-f4-bb5', 1, 'cerrada', 'La Cerrada con {f4} y {Bb5}', 'The Closed Sicilian with {f4} and {Bb5}', nc3, [
    ['f4', 'Quiere {Nf3} y atacar a tu rey.', 'They want {Nf3} and an attack on your king.', 'f4f5'],
    ['Nc6', 'Vigilas {d4} y {e5}.', 'You watch {d4} and {e5}.', 'c6d4'],
    'Nf3',
    ['g6', 'Tu alfil, a la diagonal larga.', 'Your bishop takes the long diagonal.', 'f8g7'],
    'Bb5',
    ['Bd7', 'Quitas la clavada y evitas que te doble los peones.', 'You break the pin and avoid doubled pawns.', 'd7c6'],
    'O-O',
    ['Bg7', 'Miras a {d4} y {b2}.', 'You eye {d4} and {b2}.', 'g7d4'],
    'd3',
    ['Nf6', 'Y enroque. Tu ataque va por el otro lado: {a6} y {b5}.', 'Then castle. You attack on the other side: {a6} and {b5}.', 'a7a6'],
  ])
  S('cc-f4-bc4', 2, 'cerrada', 'La Cerrada con {f4} y {Bc4}', 'The Closed Sicilian with {f4} and {Bc4}', nc3 + ' f4 Nc6 Nf3 g6', [
    ['Bc4', 'Apunta a {f7}.', 'It aims at {f7}.', 'c4f7'],
    ['Bg7', 'Desarrollas.', 'You develop.', 'g7d4'],
    'O-O',
    ['e6', 'Le cierras la diagonal. {Nge7} y enroque.', 'You close its diagonal. {Nge7} and castle.', 'g8e7'],
  ])
  S('cc-f4-d4', 3, 'cerrada', 'La Cerrada con {f4} y {d4}', 'The Closed Sicilian with {f4} and {d4}', nc3 + ' f4 Nc6 Nf3 g6', [
    ['d4', 'Acaba abriendo.', 'They open after all.', 'd4c5'],
    ['cxd4', 'Tomas.', 'You take.'],
    'Nxd4',
    ['Bg7', 'Tu alfil ataca {d4} desde lejos.', 'Your bishop hits {d4} from afar.', 'g7d4'],
  ])
  S('cc-f4-d3', 3, 'cerrada', 'La Cerrada con {f4} y {d3}', 'The Closed Sicilian with {f4} and {d3}', nc3 + ' f4 Nc6 Nf3 g6', [
    ['d3', 'Sostiene {e4}.', 'They hold {e4}.', 'd3e4'],
    ['Bg7', 'Y enroque por el lado corto.', 'Then castle short.', 'g7d4'],
  ])
  S('cc-f4-bb5-ya', 2, 'cerrada', 'La Cerrada con {f4} y {Bb5} enseguida', 'The Closed Sicilian with {f4} and {Bb5} at once', nc3 + ' f4 Nc6', [
    ['Bb5', 'Clava tu caballo.', 'They pin your knight.', 'b5c6'],
    ['Bd7', 'La quitas.', 'You break it.', 'd7c6'],
    'Nf3',
    ['g6', 'Llegas a la misma posición.', 'You reach the same position.', 'f8g7'],
  ])
  S('cc-bc4', 1, 'cerrada', 'La Cerrada con {Bc4}', 'The Closed Sicilian with {Bc4}', nc3, [
    ['Bc4', 'Mira a {f7}.', 'It eyes {f7}.', 'c4f7'],
    ['e6', 'Le cierras el paso.', 'You shut it out.', 'e6d5'],
    'd3',
    ['a6', 'Preparas {b5}, contra el alfil.', 'You prepare {b5}, against the bishop.', 'b7b5'],
  ])
  S('cc-bc4-nf3', 2, 'cerrada', 'La Cerrada con {Bc4} y {Nf3}', 'The Closed Sicilian with {Bc4} and {Nf3}', nc3 + ' Bc4 e6', [
    ['Nf3', 'Desarrolla.', 'They develop.', 'f3d4'],
    ['a6', 'Lo mismo: {b5} viene después.', 'The same: {b5} comes next.', 'b7b5'],
  ])
  S('cc-bc4-qf3', 2, 'cerrada', 'La Cerrada con {Bc4} y {Qf3}', 'The Closed Sicilian with {Bc4} and {Qf3}', nc3 + ' Bc4 e6', [
    ['Qf3', 'Sueña con el mate en {f7}.', 'Dreaming of mate on {f7}.', 'f3f7'],
    ['Nf6', 'Tapas la columna f y desarrollas.', 'You block the f-file and develop.', 'f6e4'],
  ])
  S('cc-bc4-d4', 3, 'cerrada', 'La Cerrada con {Bc4} y {d4}', 'The Closed Sicilian with {Bc4} and {d4}', nc3 + ' Bc4 e6', [
    ['d4', 'Abre el centro.', 'They open the centre.', 'd4c5'],
    ['cxd4', 'Tomas.', 'You take.'],
    'Qxd4',
    ['Nc6', 'Y ganas un turno.', 'And you gain a move.', 'c6d4'],
  ])
  S('cc-bc4-f4', 3, 'cerrada', 'La Cerrada con {Bc4} y {f4}', 'The Closed Sicilian with {Bc4} and {f4}', nc3 + ' Bc4 e6', [
    ['f4', 'Quiere {f5} para abrir la diagonal.', 'They want {f5} to open the diagonal.', 'f4f5'],
    ['a6', 'Preparas {b5} para echar al alfil.', 'You prepare {b5} to kick the bishop.', 'b7b5'],
  ])
  S('cc-g3', 1, 'cerrada', 'La Cerrada con {g3}', 'The Closed Sicilian with {g3}', nc3, [
    ['g3', 'Alfil a {g2}, la forma clásica.', 'Bishop to {g2}, the classic way.', 'f1g2'],
    ['Nc6', 'Te quedas {d4}.', 'You take control of {d4}.', 'c6d4'],
    'Bg2',
    ['g6', 'Haces lo mismo que él.', 'You do the same as them.', 'f8g7'],
    'd3',
    ['Bg7', 'Tu alfil mira a {d4} y {b2}.', 'Your bishop eyes {d4} and {b2}.', 'g7d4'],
    'Be3',
    ['e5', 'Cierras {d4}: su {Be3} y {Qd2} ya no abren nada.', 'You lock {d4}: their {Be3} and {Qd2} open nothing now.', 'c6d4'],
    'Qd2',
    ['Nge7', 'Y enroque. {Nd4} será tu gran casilla.', 'Then castle. {Nd4} will be your great square.', 'c6d4'],
  ])
  S('cc-g3-f4', 2, 'cerrada', 'La Cerrada con {g3} y {f4}', 'The Closed Sicilian with {g3} and {f4}', nc3 + ' g3 Nc6 Bg2 g6 d3 Bg7', [
    ['f4', 'Prepara el ataque de peones.', 'They prepare a pawn storm.', 'f4f5'],
    ['e6', 'Frenas {f5}. Luego, {Nge7} y enroque.', 'You hold {f5} back. {Nge7} and castling come next.', 'g8e7'],
  ])
  S('cc-g3-nge2', 3, 'cerrada', 'La Cerrada con {g3} y {Nge2}', 'The Closed Sicilian with {g3} and {Nge2}', nc3 + ' g3 Nc6 Bg2 g6', [
    ['Nge2', 'Deja libre el peón f.', 'They keep the f-pawn free.', 'e2d4'],
    ['Bg7', 'Vigilas {d4}.', 'You watch {d4}.', 'g7d4'],
  ])
  S('cc-d3', 2, 'cerrada', 'La Cerrada con {d3}', 'The Closed Sicilian with {d3}', nc3, [
    ['d3', 'Muy tranquilo.', 'Very quiet.', 'd3e4'],
    ['Nc6', 'Desarrollas contra {d4}.', 'You develop against {d4}.', 'c6d4'],
    'g3',
    ['g6', 'La colocación de siempre.', 'The usual set-up.', 'f8g7'],
  ])
  S('cc-bb5', 2, 'cerrada', 'La Cerrada con jaque en {b5}', 'The Closed Sicilian with a check on {b5}', nc3, [
    ['Bb5+', 'Jaque.', 'Check.', 'b5e8'],
    ['Bd7', 'Tapas y ofreces el cambio.', 'You block and offer a trade.', 'd7b5'],
    'Bxd7+',
    ['Qxd7', 'Con la dama: {c6} queda para el caballo.', 'With the queen: {c6} is kept for the knight.', 'b8c6'],
    'Nf3',
    ['Nf6', 'La colocación que ya conoces.', 'The set-up you already know.', 'f6e4'],
  ])
  S('cc-bb5-bc4', 3, 'cerrada', 'Jaque en {b5} y se va a {c4}', 'A check on {b5}, then off to {c4}', nc3 + ' Bb5+ Bd7', [
    ['Bc4', 'Dos turnos con la misma pieza.', 'Two moves with the same piece.', 'c4f7'],
    ['Nf6', 'Desarrollas y sigues a lo tuyo.', 'You develop and carry on.', 'f6e4'],
  ])
  S('cc-d4', 1, 'cerrada', '{Nc3}, {d4} y toma con la dama', '{Nc3}, {d4} and takes with the queen', nc3, [
    ['d4', 'Abre sin haber sacado el otro caballo.', 'They open before the other knight is out.', 'd4c5'],
    ['cxd4', 'Tomas.', 'You take.'],
    'Qxd4',
    ['Nc6', 'Y ganas un turno.', 'And you gain a move.', 'c6d4'],
  ])
  S('trasp-d4', 1, 'noabre', '{d4} primero y {Nf3} después', '{d4} first and {Nf3} later', 'e4 c5 d4 cxd4', [
    ['Nf3', 'Llega a la abierta por otro camino.', 'The Open Sicilian by another road.', 'f3d4'],
    ['d6', 'Tu jugada de siempre.', 'Your usual move.', 'd6e5'],
    'Nxd4',
    ['Nf6', 'Atacas {e4}, como en la guía.', 'You hit {e4}, as in this guide.', 'f6e4'],
  ])
}
