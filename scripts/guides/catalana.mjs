// Catalana con blancas (1.d4 y 2.c4, con {g3} contra {e6}). node scripts/guides/catalana.mjs
import { maker } from './maker.mjs'
import { aceptado, contragolpes, indias, primeras } from './d4-blancas.mjs'
const k = maker([
  // Las que se apoyan en otra van antes que ella.
  ['CA', 'CB a6 Qxc4'],
  ['CB', 'C Be7 O-O O-O Qc2'],
  ['CC', 'C c5 O-O'],
  ['CN', 'C Nc6 Qa4'],
  ['CJ', 'C Bb4+ Bd2'],
  ['C', 'K dxc4 Bg2'],
  ['KQ', 'KB Nbd7 Qc2'],
  ['KB', 'K Be7 Bg2 O-O O-O'],
  ['KE', 'KX Be7 Bg2 O-O O-O'],
  ['KD', 'KX Bxd2+ Nbxd2'],
  ['KX', 'K Bb4+ Bd2'],
  ['K', 'Q Nf6 g3'],
  ['TT', 'TA Nc6 Bg2'],
  ['TA', 'Q c5 cxd5 exd5 g3'],
  ['Q', 'd4 d5 c4 e6 Nf3'],
  ['SM', 'SN dxc4 a4'],
  ['SE', 'SN e6 e3'],
  ['SN', 'SL Nf6 Nc3'],
  ['SB', 'SL Bf5 cxd5 cxd5 Qb3'],
  ['SL', 'd4 d5 c4 c6 Nf3'],
  ['TB', 'T b6 Nf3'],
  ['TC', 'T c5 d5'],
  ['TJ', 'T Bb4+ Bd2'],
  ['T', 'I e6 g3'],
  ['RO', 'RB O-O Nf3'],
  ['RB', 'R Bg7 Bg2'],
  ['GX', 'G Nxd5 Bg2 Bg7 Nf3 O-O O-O'],
  ['G', 'R d5 cxd5'],
  ['R', 'I g6 g3'],
  ['AE', 'A Nf6 e3 e6 Bxc4'],
  ['A', 'd4 d5 c4 dxc4 Nf3'],
  ['NX', 'N Nxd5 Nf3'],
  ['N', 'd4 d5 c4 Nf6 cxd5'],
  ['BF', 'd4 d5 c4 Bf5 cxd5'],
  ['AD', 'AL d4 Nf3 Nc6 g3'],
  ['AL', 'd4 d5 c4 e5 dxe5'],
  ['CH', 'd4 d5 c4 Nc6 Nc3'],
  ['C5', 'd4 d5 c4 c5 cxd5'],
  ['BE', 'I c5 d5'],
  ['BG', 'I e5 dxe5'],
  ['I', 'd4 Nf6 c4'],
  ['EG', 'd4 e5 dxe5'],
  ['BN', 'd4 c5 d5'],
  ['HN', 'H Nf6 Bg2'],
  ['H', 'd4 f5 g3'],
])
const { S, P, V, J, save } = k
const bad = { mistake: 0 }

// ── La abierta: toma en {c4} ──
S('principal', 1, 'abierta', 'La Catalana, de principio a fin', 'The Catalan, from start to finish', '', [
  ['d4', 'Ocupas el centro.', 'You take the centre.'],
  ['d5', 'Él también.', 'So do they.'],
  ['c4', 'El Gambito de Dama: atacas su peón. No regalas nada: si toma, lo recuperas.', 'The Queen’s Gambit: you hit the pawn. You give nothing away: if they take, you win it back.', 'c4d5'],
  ['e6', 'Lo sostiene, pero encierra a su alfil de {c8}.', 'They support it, but shut in the {c8} bishop.', 'e6d5'],
  ['Nf3', 'Sacas pieza y cuidas {e5}.', 'You develop and guard {e5}.', 'f3e5'],
  ['Nf6', 'Otro defensor.', 'One more defender.', 'f6d5'],
  ['g3', 'La Catalana: tu alfil va a la diagonal larga.', 'The Catalan: your bishop goes to the long diagonal.', 'f1g2'],
  ['dxc4', 'Se lo come. No corras a por él.', 'They grab it. Do not rush after it.', 'c4b3'],
  ['Bg2', 'Primero tu gran pieza: cuando tu caballo salte, mirará a {b7} y a su torre.', 'Your great piece first: once your knight jumps, it eyes {b7} and the rook.'],
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['O-O', 'El suyo también.', 'Theirs too.'],
  ['Qc2', 'Ahora sí: a por {c4}.', 'Now you go for {c4}.', 'c2c4'],
  ['a6', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
  ['Qxc4', 'Peón recuperado.', 'Pawn won back.'],
  ['b5', 'Gana tiempo con tu dama, pero debilita {c5} y {c6}.', 'They gain time on your queen, but weaken {c5} and {c6}.', 'b5c4'],
  ['Qc2', 'Vuelve y mira a la columna c: {c7} quedará atrasado.', 'She steps back and eyes the c-file: {c7} will be backward.', 'c2c7'],
  ['Bb7', 'Alfil contra alfil en la diagonal.', 'Bishop against bishop on the diagonal.'],
  ['Bd2', 'Prepara {Ba5}: ata {c7} y frena {c5}.', 'You prepare {Ba5}: it ties {c7} down and holds back {c5}.', 'd2a5'],
  ['Be4', 'Persigue a tu dama.', 'They chase your queen.', 'e4c2'],
  ['Qc1', 'Tranquila aquí. {c5} es tu gran casilla.', 'Calm here. {c5} is your key square.', 'c1c5'],
])
S('ca-nc6', 2, 'abierta', 'La abierta, {Bb7} y {Nc6}', 'The Open, {Bb7} and {Nc6}', 'CA b5 Qc2 Bb7 Bd2', [
  ['Nc6', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4'],
  ['e3', 'Lo sostienes.', 'You support it.', 'e3d4'],
])
S('ca-nbd7', 1, 'abierta', 'La abierta, {Bb7} y {Nbd7}', 'The Open, {Bb7} and {Nbd7}', 'CA b5 Qc2 Bb7 Bd2', [
  ['Nbd7', 'Prepara {c5}.', 'They prepare {c5}.', 'c7c5'],
  ['Ba5', 'No le dejas: {c7} se queda atado.', 'You do not allow it: {c7} is tied down.', 'a5c7'],
])
S('ca-c5', 1, 'abierta', 'La abierta, {Bb7} y {c5}', 'The Open, {Bb7} and {c5}', 'CA b5 Qc2 Bb7 Bd2', [
  ['c5', 'Consigue su golpe.', 'They get their strike in.', 'c5d4'],
  ['dxc5', 'Tomas: ahora tus torres quieren la columna c.', 'You take: now your rooks want the c-file.', 'f1c1'],
])
S('ca-nbd7-pronto', 2, 'abierta', 'La abierta: {Nbd7} antes de {Bb7}: error', 'The Open: {Nbd7} before {Bb7}: a mistake', 'CA b5 Qc2', [
  ['Nbd7', 'Olvida la diagonal: su torre de {a8} no tiene quien la tape.', 'They forget the diagonal: nothing shields the {a8} rook.', 'd7c5'],
  ['Ne5', '¡Abres la diagonal! Tu alfil ataca {a8} y tu caballo mira a {c6}.', 'You open the diagonal! Your bishop hits {a8} and your knight eyes {c6}.', 'g2a8'],
], bad)
S('ca-solo-nc6', 2, 'abierta', 'La abierta: {a6} y {Nc6}', 'The Open: {a6} and {Nc6}', 'CA', [
  ['Nc6', 'Tapa su peón c.', 'It blocks the c-pawn.', 'c6d4'],
  ['Nc3', 'Sacas pieza y preparas {e4}.', 'You develop and prepare {e4}.', 'c3e4'],
])
S('ca-solo-nbd7', 2, 'abierta', 'La abierta: {a6} y {Nbd7}', 'The Open: {a6} and {Nbd7}', 'CA', [
  ['Nbd7', 'Prepara {b5} o {c5}.', 'They prepare {b5} or {c5}.', 'b7b5'],
  ['Qc2', 'Te apartas antes de que te echen.', 'You step away before being chased.', 'c2c7'],
])
S('ca-b6', 2, 'abierta', 'La abierta: {a6} y {b6}', 'The Open: {a6} and {b6}', 'CA', [
  ['b6', 'Quiere el alfil en {b7}.', 'They want the bishop on {b7}.', 'c8b7'],
  ['Ne5', 'La diagonal, abierta: ataca {a8}.', 'The diagonal is open: it hits {a8}.', 'g2a8'],
])
S('cb-b5', 1, 'abierta', 'La abierta: defiende {c4} con {b5}', 'The Open: holds {c4} with {b5}', 'CB', [
  ['b5', 'Quiere quedarse el peón.', 'They want to keep the pawn.', 'b5c4'],
  ['a4', 'Golpeas la cadena enseguida.', 'You hit the chain at once.', 'a4b5'],
  'c6',
  ['axb5', 'Cambias.', 'You trade.'],
  'cxb5',
  ['Ng5', '¡Doble amenaza! Mate en {h7} y tu alfil se come {a8}.', 'A double threat! Mate on {h7}, and your bishop takes on {a8}.', 'g2a8'],
])
S('cb-b5-b4', 2, 'abierta', 'La abierta: {b5} y {b4}', 'The Open: {b5} and {b4}', 'CB b5 a4', [
  ['b4', 'Suelta {c4}.', 'They let go of {c4}.', 'b4b3'],
  ['Nfd2', 'Ataca {c4} y abre la diagonal contra {a8}.', 'It hits {c4} and opens the diagonal towards {a8}.', 'g2a8'],
])
S('cb-c5', 1, 'abierta', 'La abierta: golpea con {c5}', 'The Open: strikes with {c5}', 'CB', [
  ['c5', 'Golpea tu centro.', 'They hit your centre.', 'c5d4'],
  ['Qxc4', 'Recuperas el peón con calma.', 'You calmly win the pawn back.', 'c4c5'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['cb-nc6', 'Nc6', 1, 'La abierta: {Nc6} sin {a6}', 'The Open: {Nc6} without {a6}', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4'],
  ['cb-c6', 'c6', 2, 'La abierta: {c6}', 'The Open: {c6}', 'Tapa tu diagonal.', 'They block your diagonal.', 'b7b5'],
  ['cb-nbd7', 'Nbd7', 1, 'La abierta: {Nbd7} sin {a6}', 'The Open: {Nbd7} without {a6}', 'Prepara {c5}.', 'They prepare {c5}.', 'c7c5'],
  ['cb-bd7', 'Bd7', 2, 'La abierta: {Bd7}', 'The Open: {Bd7}', 'Va a {c6}, a discutir la diagonal.', 'It heads for {c6}, to fight for the diagonal.', 'd7c6'],
  ['cb-nd5', 'Nd5', 3, 'La abierta: {Nd5}', 'The Open: {Nd5}', 'Tapa tu diagonal.', 'They block your diagonal.', 'd5b4'],
])
  S(id, d, 'abierta', es, en, 'CB', [
    [mv, tes, ten, ar],
    ['Qxc4', 'Recuperas el peón con calma.', 'You calmly win the pawn back.', { 'cb-nd5': 'c4d5', 'cb-nc6': 'c4c6', 'cb-c6': 'c4c6' }[id] ?? 'c4c7'],
  ])
S('cb-b6', 2, 'abierta', 'La abierta: {b6} sin {a6}', 'The Open: {b6} without {a6}', 'CB', [
  ['b6', 'Quiere el alfil en {b7}, pero abre tu diagonal.', 'They want the bishop on {b7}, but they open your diagonal.', 'c8b7'],
  ['Ne5', 'Tu alfil ataca {a8}, y tu caballo mira a {c6}.', 'Your bishop hits {a8}, and your knight eyes {c6}.', 'g2a8'],
])
S('cc', 1, 'abierta', 'La abierta: {c5} enseguida', 'The Open: {c5} at once', 'C', [
  ['c5', 'Golpea tu centro sin enrocar.', 'They hit your centre before castling.', 'c5d4'],
  ['O-O', 'Rey a salvo primero.', 'King safe first.'],
  ['Nc6', 'Más presión sobre {d4}.', 'More pressure on {d4}.', 'c6d4'],
  ['Qa4', 'Clavas su caballo y miras a {c4}.', 'You pin the knight and eye {c4}.', 'a4c6'],
  ['cxd4', 'Acepta la pelea.', 'They accept the fight.', 'd4d3'],
  ['Nxd4', '¡Con todo! El caballo de {c6} está clavado.', 'All in! The {c6} knight is pinned.', 'd4c6'],
  'Qxd4',
  ['Bxc6+', 'Jaque: su enroque se complica.', 'Check: castling gets awkward for them.', 'c6e8'],
  'Bd7',
  ['Rd1', 'Ganas tiempo con su dama: todas tus piezas entran.', 'You gain time on the queen: all your pieces join in.', 'd1d4'],
])
S('cc-bd7', 2, 'abierta', 'La abierta: {c5}, {Nc6} y {Bd7}', 'The Open: {c5}, {Nc6} and {Bd7}', 'CC Nc6 Qa4', [
  ['Bd7', 'Deshace la clavada.', 'They break the pin.', 'd7c6'],
  ['Qxc4', 'Recuperas el peón y atacas {c5}.', 'You win the pawn back and hit {c5}.', 'c4c5'],
])
S('cc-nd7', 2, 'abierta', 'La abierta: {c5}, {Nc6} y {Nd7}', 'The Open: {c5}, {Nc6} and {Nd7}', 'CC Nc6 Qa4', [
  ['Nd7', 'Va a {b6}, a por tu dama.', 'It heads for {b6}, after your queen.', 'd7b6'],
  ['dxc5', 'Tomas: su caballo tendrá que gastar otro turno.', 'You take: the knight has to spend another move.', 'c5b6'],
])
S('cc-cxd4', 1, 'abierta', 'La abierta: {c5} y cambia en {d4}', 'The Open: {c5} and a trade on {d4}', 'CC', [
  ['cxd4', 'Cambia.', 'They trade.', 'd4d3'],
  ['Qxd4', 'Retomas con la dama. Si cambia damas, {c4} cae y tu alfil manda.', 'The queen takes back. If they trade queens, {c4} falls and your bishop rules.', 'd4c4'],
])
S('cc-be7', 2, 'abierta', 'La abierta: {c5} y {Be7}', 'The Open: {c5} and {Be7}', 'CC', [
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['dxc5', 'Tomas: si retoma, cambia damas y ataca {c4}.', 'You take: if they take back, trade queens and go for {c4}.', 'c5c6'],
])
S('cn', 1, 'abierta', 'La abierta: {Nc6} enseguida', 'The Open: {Nc6} at once', 'C', [
  ['Nc6', 'Quiere {a6} y {b5}, o atacar {d4}.', 'They want {a6} and {b5}, or to hit {d4}.', 'c6d4'],
  ['Qa4', 'Clavas su caballo y miras a {c4}.', 'You pin the knight and eye {c4}.', 'a4c6'],
  ['Bb4+', 'Un jaque para ganar tiempo.', 'A check to gain time.', 'b4e1'],
  ['Bd2', 'Tapas atacando el alfil.', 'You block, hitting the bishop.', 'd2b4'],
  ['Nd5', 'Lo defiende otra vez.', 'They defend it again.', 'd5b4'],
  ['Bxb4', 'Cambias.', 'You trade.'],
  'Nxb4',
  ['O-O', 'Rey a salvo. {c4} no se escapa.', 'King safe. {c4} is going nowhere.'],
])
S('cn-bxd2', 2, 'abierta', 'La abierta: {Nc6}, jaque y cambia', 'The Open: {Nc6}, a check and a trade', 'CN Bb4+ Bd2', [
  ['Bxd2+', 'Cambia alfiles.', 'They trade bishops.'],
  ['Nbxd2', 'Otra pieza contra {c4}.', 'Another piece against {c4}.', 'd2c4'],
])
S('cn-bd7', 1, 'abierta', 'La abierta: {Nc6} y {Bd7}', 'The Open: {Nc6} and {Bd7}', 'CN', [
  ['Bd7', 'Deshace la clavada.', 'They break the pin.', 'd7c6'],
  ['Qxc4', 'Peón recuperado.', 'Pawn won back.', 'c4c6'],
])
S('cn-nd7', 2, 'abierta', 'La abierta: {Nc6} y {Nd7}', 'The Open: {Nc6} and {Nd7}', 'CN', [
  ['Nd7', 'Va a {b6}, a por tu dama.', 'It heads for {b6}, after your queen.', 'd7b6'],
  ['Qxc4', 'Peón recuperado.', 'Pawn won back.', 'c4c6'],
])
S('cj', 1, 'abierta', 'La abierta: jaque en {b4}', 'The Open: a check on {b4}', 'C', [
  ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
  ['Bd2', 'Tapas atacando el alfil.', 'You block, hitting the bishop.', 'd2b4'],
  ['Bxd2+', 'Cambia alfiles.', 'They trade bishops.'],
  ['Nbxd2', 'Otra pieza contra {c4}.', 'Another piece against {c4}.', 'd2c4'],
  'O-O',
  ['Nxc4', 'Peón recuperado, y con el caballo en su sitio.', 'Pawn won back, with the knight well placed.', 'c4e5'],
])
S('cj-b5', 2, 'abierta', 'La abierta: jaque, cambia y {b5}', 'The Open: a check, a trade and {b5}', 'CJ Bxd2+ Nbxd2', [
  ['b5', 'Quiere quedarse el peón.', 'They want to keep the pawn.', 'b5c4'],
  ['a4', 'Golpeas la cadena enseguida.', 'You hit the chain at once.', 'a4b5'],
])
S('cj-a5', 1, 'abierta', 'La abierta: jaque y {a5}', 'The Open: a check and {a5}', 'CJ', [
  ['a5', 'Sostiene su alfil.', 'They support the bishop.', 'a5b4'],
  ['Qc2', 'A por {c4}. Así jugó Anand en el Mundial que ganó.', 'Going for {c4}. This is how Anand played in the World Championship he won.', 'c2c4'],
])
S('cj-be7', 1, 'abierta', 'La abierta: jaque y vuelve a {e7}', 'The Open: a check and back to {e7}', 'CJ', [
  ['Be7', 'Vuelve. Tu alfil en {d2} estorba un poco: eso buscaba.', 'Back it goes. Your {d2} bishop is slightly in the way: that was the point.'],
  ['Qc2', 'A por {c4}.', 'Going for {c4}.', 'c2c4'],
])
S('cj-c5', 2, 'abierta', 'La abierta: jaque y {c5}', 'The Open: a check and {c5}', 'CJ', [
  ['c5', 'Lo sostiene con el peón.', 'They support it with the pawn.', 'c5b4'],
  ['Bxb4', 'Cambias: sus peones quedan doblados.', 'You trade: their pawns get doubled.'],
  'cxb4',
  ['Ne5', 'Abres la diagonal y atacas {c4}.', 'You open the diagonal and hit {c4}.', 'e5c4'],
])
S('cj-nc6', 3, 'abierta', 'La abierta: jaque y {Nc6}', 'The Open: a check and {Nc6}', 'CJ', [
  ['Nc6', 'Lo defiende sacando pieza.', 'They defend it while developing.', 'c6b4'],
  ['Bxb4', 'Cambias. Si retoma, {Qa4+} ataca rey y caballo.', 'You trade. If they take back, {Qa4+} hits king and knight.'],
])
S('cj-oo', 2, 'abierta', 'La abierta: jaque y enroca: error', 'The Open: a check and castling: a mistake', 'CJ', [
  ['O-O', 'Enroca y se olvida del alfil.', 'They castle and forget the bishop.'],
  ['Bxb4', 'Una pieza gratis: nadie lo defendía.', 'A free piece: nobody was defending it.', 'b4f8'],
], bad)
S('c-b5', 1, 'abierta', 'La abierta: {b5} enseguida', 'The Open: {b5} at once', 'C', [
  ['b5', 'Quiere quedarse el peón.', 'They want to keep the pawn.', 'b5c4'],
  ['a4', 'Golpeas la cadena enseguida.', 'You hit the chain at once.', 'a4b5'],
  'c6',
  ['Ne5', 'Tu alfil se despierta: {c6} y {a8} tiemblan.', 'Your bishop wakes up: {c6} and {a8} are shaking.', 'g2c6'],
])
S('c-b5-b4', 2, 'abierta', 'La abierta: {b5} enseguida y {b4}', 'The Open: {b5} at once and {b4}', 'C b5 a4', [
  ['b4', 'Suelta {c4}.', 'They let go of {c4}.', 'b4b3'],
  ['Ne5', 'Tu alfil ataca {a8}, y tu caballo mira a {c6}.', 'Your bishop hits {a8}, and your knight eyes {c6}.', 'g2a8'],
])
S('c-c6', 1, 'abierta', 'La abierta: {c6} enseguida', 'The Open: {c6} at once', 'C', [
  ['c6', 'Tapa tu diagonal y prepara {b5}.', 'They block your diagonal and prepare {b5}.', 'b7b5'],
  ['a4', 'No le dejas. Así entró Anand en la partida que verás.', 'You do not allow it. Anand did the same in the game you will see.', 'a4b5'],
])
S('c-a6', 1, 'abierta', 'La abierta: {a6} enseguida', 'The Open: {a6} at once', 'C', [
  ['a6', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
  ['O-O', 'Rey a salvo primero.', 'King safe first.'],
  'b5',
  ['Ne5', 'Tu alfil ataca {a8}, y tu caballo mira a {c6}.', 'Your bishop hits {a8}, and your knight eyes {c6}.', 'g2a8'],
])
S('c-a6-nc6', 2, 'abierta', 'La abierta: {a6} y luego {Nc6}', 'The Open: {a6} and then {Nc6}', 'C a6 O-O', [
  ['Nc6', 'Vigila {e5} y prepara {b5}.', 'They watch {e5} and prepare {b5}.', 'c6e5'],
  ['e3', 'Sostienes {d4}. {Qe2} irá a por {c4}.', 'You support {d4}. {Qe2} will go for {c4}.', 'd1e2'],
])
S('c-bd6', 2, 'abierta', 'La abierta: {Bd6}', 'The Open: {Bd6}', 'C', [
  ['Bd6', 'Mira a {e5}.', 'It eyes {e5}.', 'd6e5'],
  ['O-O', 'Rey a salvo. Luego {Nbd2} o {Qc2} contra {c4}.', 'King safe. Then {Nbd2} or {Qc2} against {c4}.'],
])
S('c-nbd7', 2, 'abierta', 'La abierta: {Nbd7}', 'The Open: {Nbd7}', 'C', [
  ['Nbd7', 'Quiere {b5} o {c5}.', 'They want {b5} or {c5}.', 'b7b5'],
  ['O-O', 'Rey a salvo. Luego {Qc2} contra {c4}.', 'King safe. Then {Qc2} against {c4}.', 'd1c2'],
])
S('c-bd7', 2, 'abierta', 'La abierta: {Bd7} enseguida', 'The Open: {Bd7} at once', 'C', [
  ['Bd7', 'Va a {c6}, a discutir la diagonal.', 'It heads for {c6}, to fight for the diagonal.', 'd7c6'],
  ['Ne5', 'Se lo impides, y atacas {c4}.', 'You stop that, and hit {c4}.', 'e5c4'],
])

// ── La cerrada: aguanta en {d5} ──
S('cerrada', 1, 'cerrada', 'La cerrada: aguanta con {c6}', 'The Closed: holds with {c6}', 'K', [
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
  'O-O',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nbd7', 'Tranquilo. {c4} sigue en juego.', 'Quiet. {c4} is still there.', 'c7c5'],
  ['Qc2', 'Defiendes {c4} y preparas {e4}.', 'You defend {c4} and prepare {e4}.', 'c2c4'],
  ['c6', 'Un muro contra tu alfil.', 'A wall against your bishop.', 'c6d5'],
  ['Nbd2', 'Otro apoyo para {e4}.', 'More support for {e4}.', 'd2e4'],
  ['b6', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
  ['e4', 'La ruptura de esta apertura.', 'This opening’s key break.', 'e4d5'],
  'Bb7',
  ['e5', 'Echas al caballo y ganas sitio junto a su rey. Lo verás en la partida de Howell.', 'You kick the knight and gain space near their king. You will see it in Howell’s game.', 'e5f6'],
])
S('kq-re8', 2, 'cerrada', 'La cerrada: {c6} y {Re8}', 'The Closed: {c6} and {Re8}', 'KQ c6 Nbd2', [
  ['Re8', 'Espera.', 'They wait.'],
  ['e4', 'La ruptura de esta apertura.', 'This opening’s key break.', 'e4d5'],
])
S('kq-b5', 2, 'cerrada', 'La cerrada: {c6} y {b5}', 'The Closed: {c6} and {b5}', 'KQ c6 Nbd2', [
  ['b5', 'Te obliga a decidir.', 'They force you to decide.', 'b5c4'],
  ['c5', 'Cierras: luego {e4}, y el sitio es tuyo.', 'You close it: then {e4}, and the space is yours.', 'e2e4'],
])
S('kq-c5-tarde', 3, 'cerrada', 'La cerrada: {c6} y {c5} después', 'The Closed: {c6} and a later {c5}', 'KQ c6 Nbd2', [
  ['c5', 'Dos turnos para un paso.', 'Two moves for one step.', 'c5d4'],
  ['cxd5', 'Abres tu diagonal.', 'You open your diagonal.'],
])
S('kq-c5', 1, 'cerrada', 'La cerrada: {Nbd7} y {c5}', 'The Closed: {Nbd7} and {c5}', 'KQ', [
  ['c5', 'Golpea tu centro.', 'They hit your centre.', 'c5d4'],
  ['cxd5', 'Abres tu diagonal.', 'You open your diagonal.'],
])
S('kq-b6', 1, 'cerrada', 'La cerrada: {Nbd7} y {b6}', 'The Closed: {Nbd7} and {b6}', 'KQ', [
  ['b6', 'Natural, pero deja un agujero en {c6}.', 'Natural, but it leaves a hole on {c6}.', 'c8b7'],
  ['cxd5', 'Abres tu diagonal.', 'You open your diagonal.'],
  'exd5',
  ['Qc6', '¡Dentro! La dama ataca la torre de {a8} y molesta a todos.', 'In she goes! The queen hits the {a8} rook and bothers everyone.', 'c6a8'],
])
S('kq-dxc4', 1, 'cerrada', 'La cerrada: {Nbd7} y toma tarde', 'The Closed: {Nbd7} and a late capture', 'KQ', [
  ['dxc4', 'Toma ahora.', 'They take now.', 'c4b3'],
  ['Qxc4', 'Peón recuperado.', 'Pawn won back.', 'c4c7'],
])
for (const [id, mv, es, en, tes, ten, ar, m, w1, w2, a2] of [
  ['kq-re8-ya', 'Re8', 'La cerrada: {Nbd7} y {Re8}', 'The Closed: {Nbd7} and {Re8}', 'Espera.', 'They wait.', undefined, 'Nbd2', 'Los mismos pasos: {e4} viene detrás.', 'The same steps: {e4} comes next.', 'e2e4'],
  ['kq-a5', 'a5', 'La cerrada: {Nbd7} y {a5}', 'The Closed: {Nbd7} and {a5}', 'Gana sitio en su izquierda.', 'They gain space on that side.', 'a5a4', 'Nbd2', 'Los mismos pasos: {e4} viene detrás.', 'The same steps: {e4} comes next.', 'e2e4'],
  ['kq-ne4', 'Ne4', 'La cerrada: {Nbd7} y {Ne4}', 'The Closed: {Nbd7} and {Ne4}', 'Planta un caballo en el centro.', 'They plant a knight in the centre.', 'e4c3', 'Nc3', 'Lo desafías.', 'You challenge it.', 'c3e4'],
])
  S(id, 2, 'cerrada', es, en, 'KQ', [ar ? [mv, tes, ten, ar] : [mv, tes, ten], [m, w1, w2, a2]])
S('kb-dxc4', 1, 'cerrada', 'Enroca y toma en {c4}', 'Castles and takes on {c4}', 'KB', [
  ['dxc4', 'Es la abierta por otro camino.', 'It is the Open by another road.', 'c4b3'],
  ['Qc2', 'Ahora sí: a por {c4}.', 'Now you go for {c4}.', 'c2c4'],
])
S('kb-c6', 1, 'cerrada', 'La cerrada: {c6} antes de {Nbd7}', 'The Closed: {c6} before {Nbd7}', 'KB', [
  ['c6', 'Un muro contra tu alfil.', 'A wall against your bishop.', 'c6d5'],
  ['Qc2', 'Defiendes {c4} y preparas {e4}.', 'You defend {c4} and prepare {e4}.', 'c2c4'],
  'b6',
  ['Nbd2', 'Otro apoyo para {e4}.', 'More support for {e4}.', 'd2e4'],
])
S('kb-b6', 1, 'cerrada', 'La cerrada: {b6}', 'The Closed: {b6}', 'KB', [
  ['b6', 'Discute la diagonal.', 'They fight for the diagonal.', 'c8b7'],
  ['cxd5', 'Fijas {d5}: su alfil de {b7} mirará a su propio peón.', 'You fix {d5}: the bishop on {b7} will stare at its own pawn.'],
  'exd5',
  ['Nc3', 'Presionas {d5}. Luego {Bf4} o {Ne5}.', 'You press {d5}. Then {Bf4} or {Ne5}.', 'c3d5'],
])
S('kb-b6-nxd5', 2, 'cerrada', 'La cerrada: {b6} y retoma con el caballo: error', 'The Closed: {b6}, taking back with the knight: a mistake', 'KB b6 cxd5', [
  ['Nxd5', 'Evita encerrarse, pero te da el centro.', 'They avoid shutting themselves in, but hand you the centre.', 'd5b4'],
  ['e4', 'El centro entero, y con ataque.', 'The whole centre, with an attack.', 'e4d5'],
], bad)
S('kb-c5', 1, 'cerrada', 'La cerrada: {c5}', 'The Closed: {c5}', 'KB', [
  ['c5', 'Golpea tu centro.', 'They hit your centre.', 'c5d4'],
  ['cxd5', 'Abres tu diagonal.', 'You open your diagonal.'],
  'exd5',
  ['Nc3', 'Presionas {d5}: es la Tarrasch.', 'You press {d5}: it is the Tarrasch.', 'c3d5'],
])
S('kb-c5-nxd5', 2, 'cerrada', 'La cerrada: {c5} y retoma con el caballo', 'The Closed: {c5}, taking back with the knight', 'KB c5 cxd5', [
  ['Nxd5', 'Sin peón aislado.', 'No isolated pawn.', 'd5b4'],
  ['dxc5', 'Tomas: tu diagonal queda abierta de par en par.', 'You take: your diagonal is wide open.'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['kb-nc6', 'Nc6', 2, 'La cerrada: {Nc6}', 'The Closed: {Nc6}', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4'],
  ['kb-a5', 'a5', 2, 'La cerrada: {a5}', 'The Closed: {a5}', 'Gana sitio en su izquierda.', 'They gain space on that side.', 'a5a4'],
  ['kb-a6', 'a6', 2, 'La cerrada: {a6}', 'The Closed: {a6}', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
  ['kb-h6', 'h6', 2, 'La cerrada: {h6}', 'The Closed: {h6}', 'Te quita {g5}.', 'They take {g5} away.', 'h6g5'],
  ['kb-re8', 'Re8', 2, 'La cerrada: {Re8}', 'The Closed: {Re8}', 'Espera.', 'They wait.'],
  ['kb-ne4', 'Ne4', 2, 'La cerrada: {Ne4}', 'The Closed: {Ne4}', 'Planta un caballo en el centro.', 'They plant a knight in the centre.', 'e4c3'],
  ['kb-bd7', 'Bd7', 3, 'La cerrada: {Bd7}', 'The Closed: {Bd7}', 'Va a {c6}, a discutir la diagonal.', 'It heads for {c6}, to fight for the diagonal.', 'd7c6'],
])
  S(id, d, 'cerrada', es, en, 'KB', [
    ar ? [mv, tes, ten, ar] : [mv, tes, ten],
    ['Qc2', 'Defiendes {c4} y preparas {e4}.', 'You defend {c4} and prepare {e4}.', 'c2c4'],
  ])
S('kx', 1, 'cerrada', 'La cerrada con jaque en {b4}', 'The Closed with a check on {b4}', 'K', [
  ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
  ['Bd2', 'Tapas atacando el alfil.', 'You block, hitting the bishop.', 'd2b4'],
  ['Be7', 'Vuelve. Tu alfil en {d2} estorba un poco: eso buscaba.', 'Back it goes. Your {d2} bishop is slightly in the way: that was the point.'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
  'O-O',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['c6', 'Un muro contra tu alfil.', 'A wall against your bishop.', 'c6d5'],
  ['Qc2', 'Defiendes {c4} y preparas {e4}.', 'You defend {c4} and prepare {e4}.', 'c2c4'],
  ['b6', 'Alfil a {b7} o {a6}.', 'Bishop to {b7} or {a6}.', 'c8a6'],
  ['Bf4', 'El alfil encuentra casa y libera {d2} para el caballo.', 'The bishop finds a home and frees {d2} for the knight.', 'f4b8'],
])
S('ke-c6-nbd7', 1, 'cerrada', 'La cerrada con jaque: {c6} y {Nbd7}', 'The Closed with a check: {c6} and {Nbd7}', 'KE c6 Qc2', [
  ['Nbd7', 'Tranquilo.', 'Quiet.', 'f6e4'],
  ['Bf4', 'El alfil encuentra casa y libera {d2} para el caballo.', 'The bishop finds a home and frees {d2} for the knight.', 'f4b8'],
])
S('ke-nbd7', 2, 'cerrada', 'La cerrada con jaque: {Nbd7}', 'The Closed with a check: {Nbd7}', 'KE', [
  ['Nbd7', 'Tranquilo.', 'Quiet.', 'c7c5'],
  ['Qc2', 'Defiendes {c4} y preparas {e4}.', 'You defend {c4} and prepare {e4}.', 'c2c4'],
])
S('ke-dxc4', 2, 'cerrada', 'La cerrada con jaque: toma en {c4}', 'The Closed with a check: takes on {c4}', 'KE', [
  ['dxc4', 'Toma ahora.', 'They take now.', 'c4b3'],
  ['Qc2', 'A por {c4}.', 'Going for {c4}.', 'c2c4'],
])
S('ke-b6', 2, 'cerrada', 'La cerrada con jaque: {b6}', 'The Closed with a check: {b6}', 'KE', [
  ['b6', 'Discute la diagonal.', 'They fight for the diagonal.', 'c8b7'],
  ['cxd5', 'Fijas {d5}: su alfil de {b7} mirará a su propio peón.', 'You fix {d5}: the bishop on {b7} will stare at its own pawn.'],
])
S('kx-be7-c6', 2, 'cerrada', 'La cerrada con jaque: {c6} sin enrocar', 'The Closed with a check: {c6} before castling', 'KX Be7 Bg2', [
  ['c6', 'Otro orden.', 'Another order.', 'c6d5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('kd', 1, 'cerrada', 'Jaque y cambia alfiles', 'A check and a trade of bishops', 'KX', [
  ['Bxd2+', 'Cambia alfiles.', 'They trade bishops.'],
  ['Nbxd2', 'Defiendes {c4} y preparas {e4}.', 'You defend {c4} and prepare {e4}.', 'd2e4'],
  'O-O',
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
  ['b6', 'Discute la diagonal.', 'They fight for the diagonal.', 'c8b7'],
  ['O-O', 'Rey a salvo. Luego {Rc1} y {Ne5}.', 'King safe. Then {Rc1} and {Ne5}.', 'a1c1'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['kd-nbd7', 'Nbd7', 2, 'Jaque, cambia y {Nbd7}', 'A check, a trade and {Nbd7}', 'Tranquilo.', 'Quiet.', 'c7c5'],
  ['kd-c6-oo', 'c6', 1, 'Jaque, cambia, enroca y {c6}', 'A check, a trade, castling and {c6}', 'Un muro contra tu alfil.', 'A wall against your bishop.', 'c6d5'],
  ['kd-nc6-oo', 'Nc6', 2, 'Jaque, cambia, enroca y {Nc6}', 'A check, a trade, castling and {Nc6}', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4'],
])
  S(id, d, 'cerrada', es, en, 'KD O-O Bg2', [[mv, tes, ten, ar], ['O-O', 'Rey a salvo. Luego {Rc1} y {Ne5}.', 'King safe. Then {Rc1} and {Ne5}.', 'a1c1']])
S('kd-c6', 2, 'cerrada', 'Jaque, cambia y {c6} sin enrocar', 'A check, a trade and {c6} before castling', 'KD', [
  ['c6', 'Un muro contra tu alfil.', 'A wall against your bishop.', 'c6d5'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
])
S('kd-nc6', 2, 'cerrada', 'Jaque, cambia y {Nc6} sin enrocar', 'A check, a trade and {Nc6} before castling', 'KD', [
  ['Nc6', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
])
S('kd-dxc4', 1, 'cerrada', 'Jaque, cambia y toma en {c4}', 'A check, a trade and a capture on {c4}', 'KD', [
  ['dxc4', 'Toma ahora.', 'They take now.', 'c4b3'],
  ['Nxc4', 'Peón recuperado, y con el caballo en su sitio.', 'Pawn won back, with the knight well placed.', 'c4e5'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['kx-nc6', 'Nc6', 1, 'Jaque y {Nc6}', 'A check and {Nc6}', 'Lo defiende sacando pieza.', 'They defend it while developing.', 'c6b4'],
  ['kx-a5', 'a5', 2, 'Jaque y {a5}', 'A check and {a5}', 'Sostiene su alfil.', 'They support the bishop.', 'a5b4'],
  ['kx-bd6', 'Bd6', 2, 'Jaque y {Bd6}', 'A check and {Bd6}', 'Mira a {e5}.', 'It eyes {e5}.', 'd6e5'],
  ['kx-qe7', 'Qe7', 2, 'Jaque y {Qe7}', 'A check and {Qe7}', 'Lo defiende con la dama.', 'The queen defends it.', 'e7b4'],
])
  S(id, d, 'cerrada', es, en, 'KX', [[mv, tes, ten, ar], ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.']])
S('kx-c5', 2, 'cerrada', 'Jaque y {c5}', 'A check and {c5}', 'KX', [
  ['c5', 'Lo sostiene con el peón.', 'They support it with the pawn.', 'c5b4'],
  ['Bxb4', 'Cambias: sus peones quedan doblados.', 'You trade: their pawns get doubled.'],
  'cxb4',
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
])
S('kx-oo', 1, 'cerrada', 'Jaque y enroca: error', 'A check and castling: a mistake', 'KX', [
  ['O-O', 'Enroca y se olvida del alfil.', 'They castle and forget the bishop.'],
  ['Bxb4', 'Una pieza gratis: nadie lo defendía.', 'A free piece: nobody was defending it.', 'b4f8'],
], bad)
S('k-c5', 1, 'cerrada', '{c5} contra la Catalana', '{c5} against the Catalan', 'K', [
  ['c5', 'Golpea tu centro.', 'They hit your centre.', 'c5d4'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
  ['Nc6', 'Más presión sobre {d4}.', 'More pressure on {d4}.', 'c6d4'],
  ['cxd5', 'Abres tu diagonal.', 'You open your diagonal.'],
  'Nxd5',
  ['O-O', 'Rey a salvo. Luego {e4} o {Nc3}.', 'King safe. Then {e4} or {Nc3}.', 'e2e4'],
])
S('k-c5-cxd4', 1, 'cerrada', '{c5} y cambia en {d4}', '{c5} and a trade on {d4}', 'K c5 Bg2', [
  ['cxd4', 'Cambia.', 'They trade.', 'd4d3'],
  ['Nxd4', 'Tu caballo manda en el centro, y tu alfil lo ve todo.', 'Your knight rules the centre, and your bishop sees everything.', 'g2d5'],
])
S('k-c5-be7', 2, 'cerrada', '{c5} y {Be7}', '{c5} and {Be7}', 'K c5 Bg2', [
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['cxd5', 'Abres tu diagonal.', 'You open your diagonal.'],
])
S('k-c5-dxc4', 2, 'cerrada', '{c5} y toma en {c4}', '{c5} and a capture on {c4}', 'K c5 Bg2', [
  ['dxc4', 'Es la abierta por otro camino.', 'It is the Open by another road.', 'c4b3'],
  ['O-O', 'Rey a salvo primero.', 'King safe first.'],
])
for (const [id, base, mv, d, es, en, tes, ten, ar] of [
  ['k-c6-be7', 'K c6 Bg2', 'Be7', 1, '{c6} y {Be7}', '{c6} and {Be7}', 'Va a enrocar.', 'They are about to castle.'],
  ['k-c6-bd6', 'K c6 Bg2', 'Bd6', 1, '{c6} y {Bd6}', '{c6} and {Bd6}', 'Mira a {e5}.', 'It eyes {e5}.', 'd6e5'],
  ['k-c6-nbd7', 'K c6 Bg2', 'Nbd7', 1, '{c6} y {Nbd7}', '{c6} and {Nbd7}', 'Tranquilo.', 'Quiet.', 'f6e4'],
  ['k-nbd7-be7', 'K Nbd7 Bg2', 'Be7', 2, '{Nbd7} y {Be7}', '{Nbd7} and {Be7}', 'Va a enrocar.', 'They are about to castle.'],
  ['k-nbd7-bd6', 'K Nbd7 Bg2', 'Bd6', 3, '{Nbd7} y {Bd6}', '{Nbd7} and {Bd6}', 'Mira a {e5}.', 'It eyes {e5}.', 'd6e5'],
  ['k-nc6-be7', 'K Nc6 Bg2', 'Be7', 2, '{Nc6} y {Be7}', '{Nc6} and {Be7}', 'Va a enrocar.', 'They are about to castle.'],
  ['k-nc6-bd6', 'K Nc6 Bg2', 'Bd6', 2, '{Nc6} y {Bd6}', '{Nc6} and {Bd6}', 'Mira a {e5}.', 'It eyes {e5}.', 'd6e5'],
  ['k-bd6', 'K Bd6 Bg2', 'O-O', 2, '{Bd6} y enroca', '{Bd6} and castles', 'Rey a salvo.', 'King safe.'],
])
  S(id, d, 'cerrada', es, en, base, [ar ? [mv, tes, ten, ar] : [mv, tes, ten], ['O-O', id === 'k-bd6' ? 'Tú también. Los pasos de siempre: {Qc2} y {e4}.' : 'Rey a salvo. Los pasos de siempre: {Qc2} y {e4}.', id === 'k-bd6' ? 'You too. The usual steps: {Qc2} and {e4}.' : 'King safe. The usual steps: {Qc2} and {e4}.', 'd1c2']])
S('k-c6-dxc4', 2, 'cerrada', '{c6} y toma en {c4}', '{c6} and a capture on {c4}', 'K c6 Bg2', [
  ['dxc4', 'Es la abierta por otro camino.', 'It is the Open by another road.', 'b7b5'],
  ['a4', 'No le dejas jugar {b5}.', 'You do not allow {b5}.', 'a4b5'],
])
S('k-b6', 1, 'cerrada', '{b6} contra la Catalana', '{b6} against the Catalan', 'K', [
  ['b6', 'Discute la diagonal.', 'They fight for the diagonal.', 'c8b7'],
  ['cxd5', 'Fijas {d5}: su alfil de {b7} mirará a su propio peón.', 'You fix {d5}: the bishop on {b7} will stare at its own pawn.'],
  'exd5',
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
])
S('k-b6-nxd5', 3, 'cerrada', '{b6} y retoma con el caballo', '{b6}, taking back with the knight', 'K b6 cxd5', [
  ['Nxd5', 'Evita encerrarse, pero te da el centro.', 'They avoid shutting themselves in, but hand you the centre.', 'd5b4'],
  ['Bg2', 'Primero el alfil. Luego, {e4}.', 'The bishop first. Then {e4}.', 'e2e4'],
])
S('k-nc6', 1, 'cerrada', '{Nc6} contra la Catalana', '{Nc6} against the Catalan', 'K', [
  ['Nc6', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
  'Bb4+',
  ['Bd2', 'Tapas atacando el alfil.', 'You block, hitting the bishop.', 'd2b4'],
  'O-O',
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('k-nc6-bxd2', 2, 'cerrada', '{Nc6}, jaque y cambia', '{Nc6}, a check and a trade', 'K Nc6 Bg2 Bb4+ Bd2', [
  ['Bxd2+', 'Cambia alfiles.', 'They trade bishops.'],
  ['Nbxd2', 'Defiendes {c4} y preparas {e4}.', 'You defend {c4} and prepare {e4}.', 'd2e4'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['k-a6', 'a6', 2, '{a6} contra la Catalana', '{a6} against the Catalan', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
  ['k-h6', 'h6', 2, '{h6} contra la Catalana', '{h6} against the Catalan', 'Te quita {g5}.', 'They take {g5} away.', 'h6g5'],
  ['k-bd7', 'Bd7', 3, '{Bd7} contra la Catalana', '{Bd7} against the Catalan', 'Va a {c6}, a discutir la diagonal.', 'It heads for {c6}, to fight for the diagonal.', 'd7c6'],
  ['k-ne4', 'Ne4', 3, '{Ne4} contra la Catalana', '{Ne4} against the Catalan', 'Planta un caballo en el centro.', 'They plant a knight in the centre.', 'e4d2'],
])
  S(id, d, 'cerrada', es, en, 'K', [[mv, tes, ten, ar], ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.']])

// ── Otras terceras tras 1.d4 d5 2.c4 e6 3.Cf3 ──
S('tar', 1, 'terceras', 'La Tarrasch: golpea con {c5}', 'The Tarrasch: strikes with {c5}', 'Q', [
  ['c5', 'La Tarrasch: acepta un peón aislado a cambio de piezas libres.', 'The Tarrasch: they accept an isolated pawn for free pieces.', 'c5d4'],
  ['cxd5', 'Se lo creas.', 'You create it.'],
  'exd5',
  ['g3', 'El alfil irá a {g2}: directo contra {d5}.', 'The bishop goes to {g2}: straight at {d5}.', 'f1g2'],
  'Nc6',
  ['Bg2', 'Ahí está.', 'There it is.'],
  'Nf6',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Be7',
  ['Nc3', 'Otro atacante contra {d5}.', 'Another attacker on {d5}.', 'c3d5'],
  'O-O',
  ['Bg5', 'Vas a por el caballo que defiende {d5}.', 'You go for the knight that guards {d5}.', 'g5f6'],
  ['cxd4', 'Cambia antes de que sea tarde.', 'They trade before it is too late.', 'd4c3'],
  ['Nxd4', 'Tu caballo se planta delante del peón aislado.', 'Your knight sits right in front of the isolated pawn.', 'd4c6'],
])
S('tar-c4', 2, 'terceras', 'La Tarrasch: avanza {c4}', 'The Tarrasch: pushes {c4}', 'TT Nf6 O-O Be7 Nc3 O-O Bg5', [
  ['c4', 'Gana sitio, pero suelta {d4}.', 'They gain space, but let go of {d4}.', 'c4b3'],
  ['Ne5', 'Tu caballo ocupa el centro, y {d5} sigue débil.', 'Your knight takes the centre, and {d5} is still weak.', 'e5c6'],
])
S('tar-be6', 2, 'terceras', 'La Tarrasch con {Be6}', 'The Tarrasch with {Be6}', 'TT Nf6 O-O', [
  ['Be6', 'Defiende {d5} con el alfil.', 'The bishop defends {d5}.', 'e6d5'],
  ['Nc3', 'Otro atacante contra {d5}.', 'Another attacker on {d5}.', 'c3d5'],
])
S('tar-cxd4', 1, 'terceras', 'La Tarrasch y cambia pronto en {d4}', 'The Tarrasch with an early trade on {d4}', 'TT', [
  ['cxd4', 'Suelta la tensión.', 'They release the tension.', 'd4d3'],
  ['Nxd4', 'Tu caballo se planta delante del peón aislado.', 'Your knight sits right in front of the isolated pawn.', 'd4c6'],
])
S('tar-cxd4-ya', 2, 'terceras', 'La Tarrasch: cambia antes de {Nc6}', 'The Tarrasch: trades before {Nc6}', 'TA', [
  ['cxd4', 'Suelta la tensión.', 'They release the tension.', 'd4d3'],
  ['Nxd4', 'Tu caballo se planta delante del peón aislado.', 'Your knight sits right in front of the isolated pawn.', 'd4b5'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['tar-bg4', 'Bg4', 3, 'La Tarrasch con {Bg4}', 'The Tarrasch with {Bg4}', 'Presiona tu caballo.', 'They press your knight.', 'g4f3'],
  ['tar-c4-ya', 'c4', 2, 'La Tarrasch: {c4} enseguida', 'The Tarrasch: {c4} at once', 'Gana sitio, pero suelta {d4}.', 'They gain space, but let go of {d4}.', 'c4b3'],
  ['tar-nf6', 'Nf6', 1, 'La Tarrasch con {Nf6} antes', 'The Tarrasch with {Nf6} first', 'Otro orden.', 'Another order.', 'f6e4'],
])
  S(id, d, 'terceras', es, en, 'TA', [[mv, tes, ten, ar], ['Bg2', 'Ahí está.', 'There it is.']])
S('tar-qxd5', 1, 'terceras', '{c5} y toma con la dama', '{c5} and takes with the queen', 'Q c5 cxd5', [
  ['Qxd5', 'La dama sale demasiado pronto.', 'The queen comes out too early.', 'd5d4'],
  ['Nc3', 'Sacas pieza atacándola.', 'You develop and hit it.', 'c3d5'],
])
S('tar-gambito', 2, 'terceras', '{c5} y toma en {d4}: error', '{c5} and takes on {d4}: a mistake', 'Q c5 cxd5', [
  ['cxd4', 'Da un peón por rapidez.', 'A pawn for speed.', 'd4d3'],
  ['dxe6', '¡Este! Ataca {f7}.', 'This one! It hits {f7}.', 'e6f7'],
  'Bxe6',
  ['Nxd4', 'Y también este. Peón de más.', 'And this one too. A pawn up.', 'd4e6'],
], bad)
S('tar-nf6-gambito', 2, 'terceras', '{c5} y {Nf6} sin retomar', '{c5} and {Nf6} without taking back', 'Q c5 cxd5', [
  ['Nf6', 'Quiere retomar con el caballo.', 'They want to take back with the knight.', 'f6d5'],
  ['dxe6', 'No le dejas: tomas tú.', 'You do not allow it: you take.', 'e6f7'],
])
S('q-bb4', 1, 'terceras', 'Jaque en {b4} en la tercera', 'A check on {b4} on move three', 'Q', [
  ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
  ['Bd2', 'Tapas atacando el alfil.', 'You block, hitting the bishop.', 'd2b4'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['q-be7', 'Be7', 1, '{Be7} antes que {Nf6}', '{Be7} before {Nf6}', 'Otro orden.', 'Another order.', 'e7b4'],
  ['q-bd6', 'Bd6', 2, '{Bd6} en la tercera', '{Bd6} on move three', 'Mira a {e5}.', 'It eyes {e5}.', 'd6e5'],
  ['q-f5', 'f5', 2, 'El Muro de Piedra: {e6} y {f5}', 'The Stonewall: {e6} and {f5}', 'Agarra {e4}, pero regala {e5}.', 'They grab {e4}, but give up {e5}.', 'f5e4'],
  ['q-nc6', 'Nc6', 2, '{Nc6} en la tercera', '{Nc6} on move three', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4'],
  ['q-a6', 'a6', 3, '{a6} en la tercera', '{a6} on move three', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
  ['q-h6', 'h6', 3, '{h6} en la tercera', '{h6} on move three', 'Te quita {g5}.', 'They take {g5} away.', 'h6g5'],
])
  S(id, d, 'terceras', es, en, 'Q', [[mv, tes, ten, ar], ['g3', 'El mismo plan.', 'The same plan.', 'f1g2']])
S('q-b6', 1, 'terceras', '{b6} en la tercera', '{b6} on move three', 'Q', [
  ['b6', 'Discute la diagonal.', 'They fight for the diagonal.', 'c8b7'],
  ['cxd5', 'Fijas {d5}: su alfil de {b7} mirará a su propio peón.', 'You fix {d5}: the bishop on {b7} will stare at its own pawn.'],
  'exd5',
  ['g3', 'El mismo plan.', 'The same plan.', 'f1g2'],
])
S('q-c6', 1, 'terceras', '{e6} y {c6}: mejor con {e3}', '{e6} and {c6}: better with {e3}', 'Q', [
  ['c6', 'Un muro entero: tu alfil no tendría vistas en {g2}.', 'A full wall: your bishop would see nothing from {g2}.', 'c6d5'],
  ['e3', 'Cambias de plan: el alfil irá a {d3}. Es la Semieslava.', 'You change plans: the bishop goes to {d3}. It is the Semi-Slav.', 'f1d3'],
  'Bd6',
  ['Bd3', 'Ahí está: mira a {h7}.', 'There it is: it eyes {h7}.', 'd3h7'],
])
S('q-c6-f5', 2, 'terceras', '{e6}, {c6} y {f5}: otro muro', '{e6}, {c6} and {f5}: another wall', 'Q c6 e3', [
  ['f5', 'Agarra {e4}, pero regala {e5}.', 'They grab {e4}, but give up {e5}.', 'f5e4'],
  ['Bd3', 'Vigilas {e4}. Tu caballo irá a {e5}.', 'You watch {e4}. Your knight will land on {e5}.', 'd3e4'],
])

// ── 1…Cf6 2.c4 e6 3.g3 ──
S('t-d5', 1, 'sind5', 'La Catalana desde {Nf6}', 'The Catalan from {Nf6}', '', [
  'd4',
  ['Nf6', 'Frena {e4}.', 'They hold back {e4}.', 'f6e4'],
  ['c4', 'Lo mismo de siempre.', 'The same as always.', 'c4d5'],
  ['e6', 'Prepara {d5} o el jaque en {b4}.', 'They prepare {d5} or the check on {b4}.', 'd7d5'],
  ['g3', 'La Catalana sin esperar a {d5}.', 'The Catalan, without waiting for {d5}.', 'f1g2'],
  ['d5', 'Ahora sí es la de siempre.', 'Now it is the usual one.', 'd5c4'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
  'dxc4',
  ['Nf3', 'Y es la abierta: misma posición, otro camino.', 'And it is the Open: same position, another road.', 'f3e5'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['t-d5-be7', 'Be7', 1, 'Desde {Nf6}: {d5} y {Be7}', 'From {Nf6}: {d5} and {Be7}', 'Va a enrocar.', 'They are about to castle.'],
  ['t-d5-c6', 'c6', 1, 'Desde {Nf6}: {d5} y {c6}', 'From {Nf6}: {d5} and {c6}', 'Un muro contra tu alfil.', 'A wall against your bishop.', 'c6d5'],
  ['t-d5-c5', 'c5', 1, 'Desde {Nf6}: {d5} y {c5}', 'From {Nf6}: {d5} and {c5}', 'Golpea tu centro.', 'They hit your centre.', 'c5d4'],
  ['t-d5-nc6', 'Nc6', 2, 'Desde {Nf6}: {d5} y {Nc6}', 'From {Nf6}: {d5} and {Nc6}', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4'],
  ['t-d5-b6', 'b6', 2, 'Desde {Nf6}: {d5} y {b6}', 'From {Nf6}: {d5} and {b6}', 'Discute la diagonal.', 'They fight for the diagonal.', 'c8b7'],
  ['t-d5-nbd7', 'Nbd7', 2, 'Desde {Nf6}: {d5} y {Nbd7}', 'From {Nf6}: {d5} and {Nbd7}', 'Tranquilo.', 'Quiet.', 'c7c5'],
])
  S(id, d, 'sind5', es, en, 'T d5 Bg2', [ar ? [mv, tes, ten, ar] : [mv, tes, ten], ['Nf3', 'La misma posición de siempre.', 'The same position as always.', 'f3e5']])
S('t-d5-bb4', 1, 'sind5', 'Desde {Nf6}: {d5} y jaque', 'From {Nf6}: {d5} and a check', 'T d5 Bg2', [
  ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
  ['Bd2', 'Tapas atacando el alfil.', 'You block, hitting the bishop.', 'd2b4'],
])
S('tj', 1, 'sind5', 'Sin {d5}: jaque en {b4}', 'Without {d5}: a check on {b4}', 'T', [
  ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
  ['Bd2', 'Tapas atacando el alfil.', 'You block, hitting the bishop.', 'd2b4'],
  ['Be7', 'Vuelve. Tu alfil en {d2} estorba un poco: eso buscaba.', 'Back it goes. Your {d2} bishop is slightly in the way: that was the point.'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
  'd5',
  ['Nf3', 'La misma posición de siempre.', 'The same position as always.', 'f3e5'],
])
S('tj-oo', 2, 'sind5', 'Jaque, vuelve y enroca', 'A check, back again and castling', 'TJ Be7 Bg2', [
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3e5'],
])
S('tj-bxd2', 1, 'sind5', 'Jaque y cambia, sin {d5}', 'A check and a trade, without {d5}', 'TJ', [
  ['Bxd2+', 'Cambia alfiles.', 'They trade bishops.'],
  ['Nxd2', 'Con el caballo: apoya {e4}.', 'With the knight: it supports {e4}.', 'd2e4'],
])
for (const [id, mv, es, en, tes, ten, ar] of [
  ['tj-qe7', 'Qe7', 'Jaque y {Qe7}, sin {d5}', 'A check and {Qe7}, without {d5}', 'Lo defiende con la dama.', 'The queen defends it.', 'e7b4'],
  ['tj-a5', 'a5', 'Jaque y {a5}, sin {d5}', 'A check and {a5}, without {d5}', 'Sostiene su alfil.', 'They support the bishop.', 'a5b4'],
])
  S(id, 2, 'sind5', es, en, 'TJ', [[mv, tes, ten, ar], ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.']])
S('tj-c5', 2, 'sind5', 'Jaque y {c5}, sin {d5}', 'A check and {c5}, without {d5}', 'TJ', [
  ['c5', 'Lo sostiene con el peón.', 'They support it with the pawn.', 'c5b4'],
  ['Bxb4', 'Cambias: sus peones quedan doblados.', 'You trade: their pawns get doubled.'],
  'cxb4',
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
])
S('tc', 1, 'sind5', 'Sin {d5}: la Benoni Moderna', 'Without {d5}: the Modern Benoni', 'T', [
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['d5', 'Avanza: ganas sitio.', 'Push: you gain space.', 'd5e6'],
  'exd5',
  ['cxd5', 'Tu peón de {d5} les quita sitio.', 'Your {d5} pawn takes their space.', 'd5c6'],
  'd6',
  ['Nc3', 'Lo defiendes.', 'You defend it.', 'c3d5'],
  'g6',
  ['Bg2', 'Y tu alfil también lo cuida.', 'And your bishop looks after it too.', 'g2d5'],
  'Bg7',
  ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3d2'],
  'O-O',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Re8', 'La torre, a la columna abierta.', 'The rook takes the open file.', 'e8e2'],
  ['Bf4', 'Atacas {d6}. Tu caballo irá a {d2} y {c4}, a por lo mismo.', 'You hit {d6}. Your knight goes to {d2} and {c4}, after the same target.', 'f4d6'],
])
S('tc-a6', 2, 'sind5', 'La Benoni Moderna con {a6}', 'The Modern Benoni with {a6}', 'TC exd5 cxd5 d6 Nc3 g6 Bg2 Bg7 Nf3 O-O O-O', [
  ['a6', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
  ['a4', 'No le dejas.', 'You do not allow it.', 'a4b5'],
])
S('tc-b5', 2, 'sind5', 'Sin {d5}: {c5} y {b5}: error', 'Without {d5}: {c5} and {b5}: a mistake', 'TC', [
  ['b5', 'Un gambito: el Blumenfeld.', 'A gambit: the Blumenfeld.', 'b5c4'],
  ['dxe6', 'Tomas aquí.', 'You take here.', 'e6f7'],
  'fxe6',
  ['Bg2', '{b5} dejó la diagonal abierta: atacas {a8}.', '{b5} left the diagonal open: you hit {a8}.', 'g2a8'],
], bad)
S('tc-d6', 2, 'sind5', 'Sin {d5}: {c5} y {d6}', 'Without {d5}: {c5} and {d6}', 'TC', [
  ['d6', 'Aguanta la tensión.', 'They keep the tension.'],
  ['Nc3', 'Lo defiendes.', 'You defend it.', 'c3d5'],
])
S('tb', 1, 'sind5', 'Sin {d5}: {b6} y alfil a {b7}', 'Without {d5}: {b6} and bishop to {b7}', 'T', [
  ['b6', 'Discute la diagonal.', 'They fight for the diagonal.', 'c8b7'],
  ['Nf3', 'Tapas la diagonal hasta que tu alfil llegue.', 'You block the diagonal until your bishop arrives.', 'f3e5'],
  'Bb7',
  ['Bg2', 'Alfil contra alfil.', 'Bishop against bishop.'],
  'Be7',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['Nc3', 'Preparas {e4}.', 'You prepare {e4}.', 'c3e4'],
  ['Ne4', 'Lo frena.', 'They stop it.', 'e4c3'],
  ['Qc2', 'Atacas el caballo.', 'You hit the knight.', 'c2e4'],
  'Nxc3',
  ['Qxc3', 'Retomas con la dama: más sitio para ti.', 'The queen takes back: more space for you.', 'c3d4'],
])
S('tb-d5', 2, 'sind5', 'Sin {d5} al principio: {b6} y {d5} después', 'No {d5} at first: {b6} and a later {d5}', 'TB Bb7 Bg2 Be7 O-O O-O Nc3', [
  ['d5', 'Ocupa el centro.', 'They take the centre.', 'd5c4'],
  ['cxd5', 'Fijas {d5}: su alfil de {b7} mirará a su propio peón.', 'You fix {d5}: the bishop on {b7} will stare at its own pawn.'],
])
S('tb-bb4', 1, 'sind5', 'Sin {d5}: {b6}, {Bb7} y jaque', 'Without {d5}: {b6}, {Bb7} and a check', 'TB Bb7 Bg2', [
  ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
  ['Bd2', 'Tapas atacando el alfil.', 'You block, hitting the bishop.', 'd2b4'],
])
S('tb-c5', 2, 'sind5', 'Sin {d5}: {b6}, {Bb7} y {c5}', 'Without {d5}: {b6}, {Bb7} and {c5}', 'TB Bb7 Bg2', [
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['d5', 'Le cierras la diagonal en las narices.', 'You shut the diagonal in their face.', 'd5e6'],
])
S('tb-ba6', 1, 'sind5', 'Sin {d5}: {b6} y {Ba6}', 'Without {d5}: {b6} and {Ba6}', 'TB', [
  ['Ba6', 'Ataca {c4}.', 'They hit {c4}.', 'a6c4'],
  ['b3', 'Lo defiendes.', 'You defend it.', 'b3c4'],
])
S('tb-bb4-ya', 2, 'sind5', 'Sin {d5}: {b6} y jaque', 'Without {d5}: {b6} and a check', 'TB', [
  ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
  ['Bd2', 'Tapas atacando el alfil.', 'You block, hitting the bishop.', 'd2b4'],
])
S('t-be7', 1, 'sind5', 'Sin {d5}: {Be7} y {d6}', 'Without {d5}: {Be7} and {d6}', 'T', [
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
  'O-O',
  ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3e5'],
  'd6',
  ['O-O', 'Rey a salvo. Luego {Nc3} y {e4}.', 'King safe. Then {Nc3} and {e4}.', 'b1c3'],
])
S('t-be7-d5', 2, 'sind5', 'Sin {d5}: {Be7} y {d5} después', 'No {d5} at first: {Be7} and a later {d5}', 'T Be7 Bg2', [
  ['d5', 'Ahora sí es la de siempre.', 'Now it is the usual one.', 'd5c4'],
  ['Nf3', 'La misma posición de siempre.', 'The same position as always.', 'f3e5'],
])
for (const [id, mv, d, es, en, tes, ten, ar, m, w1, w2, a2] of [
  ['t-nc6', 'Nc6', 2, 'Sin {d5}: {Nc6}', 'Without {d5}: {Nc6}', 'Mira a {d4}, pero tapa su peón c.', 'It eyes {d4}, but blocks the c-pawn.', 'c6d4', 'Nf3', 'Lo defiendes.', 'You defend it.', 'f3d4'],
  ['t-d6', 'd6', 2, 'Sin {d5}: {d6}', 'Without {d5}: {d6}', 'Muy tranquilo.', 'Very quiet.', 'd6e5', 'Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
  ['t-g6', 'g6', 3, 'Sin {d5}: {e6} y {g6}', 'Without {d5}: {e6} and {g6}', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7', 'Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
])
  S(id, d, 'sind5', es, en, 'T', [[mv, tes, ten, ar], a2 ? [m, w1, w2, a2] : [m, w1, w2]])

S('k-be7-b6', 2, 'cerrada', '{Be7} y {b6} sin enrocar', '{Be7} and {b6} before castling', 'K Be7 Bg2', [
  ['b6', 'Discute la diagonal.', 'They fight for the diagonal.', 'c8b7'],
  ['cxd5', 'Fijas {d5}: su alfil de {b7} mirará a su propio peón.', 'You fix {d5}: the bishop on {b7} will stare at its own pawn.'],
])
S('k-c6-bb4', 2, 'cerrada', '{c6} y jaque en {b4}', '{c6} and a check on {b4}', 'K c6 Bg2', [
  ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
  ['Bd2', 'Tapas atacando el alfil.', 'You block, hitting the bishop.', 'd2b4'],
])
S('t-c6', 2, 'sind5', 'Desde {Nf6}: {e6} y {c6}', 'From {Nf6}: {e6} and {c6}', 'T', [
  ['c6', 'Prepara {d5}.', 'They prepare {d5}.', 'd7d5'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.'],
])
S('t-d5-bd6', 2, 'sind5', 'Desde {Nf6}: {d5} y {Bd6}', 'From {Nf6}: {d5} and {Bd6}', 'T d5 Bg2', [
  ['Bd6', 'Mira a {e5}.', 'It eyes {e5}.', 'd6e5'],
  ['Nf3', 'La misma posición de siempre.', 'The same position as always.', 'f3e5'],
])
S('tb-d5-pronto', 2, 'sind5', 'Sin {d5}: {b6}, {Bb7} y ahora {d5}', 'No {d5} at first: {b6}, {Bb7} and now {d5}', 'TB Bb7 Bg2', [
  ['d5', 'Ocupa el centro.', 'They take the centre.', 'd5c4'],
  ['cxd5', 'Fijas {d5}: su alfil de {b7} mirará a su propio peón.', 'You fix {d5}: the bishop on {b7} will stare at its own pawn.'],
])
S('tb-d6', 2, 'sind5', 'Sin {d5}: {b6}, {Be7} y {d6}', 'Without {d5}: {b6}, {Be7} and {d6}', 'TB Bb7 Bg2 Be7 O-O', [
  ['d6', 'Muy tranquilo.', 'Very quiet.', 'd6e5'],
  ['Nc3', 'Preparas {e4}.', 'You prepare {e4}.', 'c3e4'],
])
S('tb-d6-oo', 2, 'sind5', 'Sin {d5}: {b6}, enroca y {d6}', 'Without {d5}: {b6}, castles and {d6}', 'TB Bb7 Bg2 Be7 O-O O-O Nc3', [
  ['d6', 'Muy tranquilo.', 'Very quiet.', 'd6e5'],
  ['Qc2', 'Otro apoyo: {e4} llega igual.', 'One more helper: {e4} comes anyway.', 'c2e4'],
])

// ── 2…c6: la Eslava ──
S('esl', 1, 'eslava', 'Contra la Eslava no hay Catalana', 'No Catalan against the Slav', '', [
  'd4',
  'd5',
  'c4',
  ['c6', 'La Eslava: sostiene {d5} sin encerrar a su alfil.', 'The Slav: it supports {d5} without shutting in the bishop.', 'c6d5'],
  ['Nf3', 'Aquí tu alfil no tendría vistas en {g2}. Juegas normal.', 'Your bishop would see nothing from {g2} here. You play normally.', 'f3e5'],
  'Nf6',
  ['Nc3', 'Más presión sobre {d5}.', 'More pressure on {d5}.', 'c3d5'],
  ['dxc4', 'Toma, y prepara {b5}.', 'They take, and prepare {b5}.', 'b7b5'],
  ['a4', 'No le dejas.', 'You do not allow it.', 'a4b5'],
  ['Bf5', 'Alfil fuera.', 'Bishop out.', 'f5e4'],
  ['e3', 'A por {c4}.', 'Going for {c4}.', 'f1c4'],
  'e6',
  ['Bxc4', 'Peón recuperado.', 'Pawn won back.'],
  'Bb4',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['Qe2', 'Preparas {e4}: ganas el centro y molestas a su alfil.', 'You prepare {e4}: you win the centre and bother the bishop.', 'e3e4'],
])
S('sm-nbd7', 2, 'eslava', 'La Eslava: {Bb4} y {Nbd7}', 'The Slav: {Bb4} and {Nbd7}', 'SM Bf5 e3 e6 Bxc4 Bb4 O-O', [
  ['Nbd7', 'Tranquilo.', 'Quiet.', 'f6e4'],
  ['Qe2', 'Preparas {e4}: ganas el centro y molestas a su alfil.', 'You prepare {e4}: you win the centre and bother the bishop.', 'e3e4'],
])
S('sm-be7', 1, 'eslava', 'La Eslava con {Be7}', 'The Slav with {Be7}', 'SM Bf5 e3 e6 Bxc4', [
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('sm-na6', 2, 'eslava', 'La Eslava con {Na6}', 'The Slav with {Na6}', 'SM Bf5 e3', [
  ['Na6', 'Va a {b4}: tu {a4} la dejó libre.', 'It heads for {b4}: your {a4} left it free.', 'a6b4'],
  ['Bxc4', 'Peón recuperado.', 'Pawn won back.'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['sm-e6', 'e6', 1, 'La Eslava: toma y {e6}', 'The Slav: takes and {e6}', 'Encierra a su alfil de {c8}.', 'They shut in the {c8} bishop.', 'e6d5'],
  ['sm-a5', 'a5', 2, 'La Eslava: toma y {a5}', 'The Slav: takes and {a5}', 'Frena tu peón y quiere {b4}.', 'They stop your pawn and want {b4}.', 'a5b4'],
  ['sm-nd5', 'Nd5', 2, 'La Eslava: toma y {Nd5}', 'The Slav: takes and {Nd5}', 'Se ofrece al cambio.', 'They offer a trade.', 'd5c3'],
])
  S(id, d, 'eslava', es, en, 'SM', [[mv, tes, ten, ar], ['e4', 'El centro entero.', 'The whole centre.', id === 'sm-nd5' ? 'e4d5' : 'e4e5']])
S('sm-bg4', 1, 'eslava', 'La Eslava: toma y {Bg4}', 'The Slav: takes and {Bg4}', 'SM', [
  ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['Ne5', 'Saltas: atacas el alfil y {c4}.', 'You jump: hitting the bishop and {c4}.', 'e5g4'],
])
S('se', 1, 'eslava', 'La Semieslava: {c6} y {e6}', 'The Semi-Slav: {c6} and {e6}', 'SN', [
  ['e6', 'Encierra a su alfil de {c8}.', 'They shut in the {c8} bishop.', 'e6d5'],
  ['e3', 'Tu alfil irá a {d3}.', 'Your bishop will go to {d3}.', 'f1d3'],
  ['Nbd7', 'Prepara {e5} o {c5}.', 'They prepare {e5} or {c5}.', 'e6e5'],
  ['Qc2', 'Esperas con una jugada útil, y apoyas {e4}.', 'A useful waiting move that supports {e4}.', 'c2e4'],
  'Bd6',
  ['Bd3', 'Ahora sí.', 'Now it goes there.', 'd3h7'],
  'O-O',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['dxc4', 'Toma para avanzar {b5} o {e5}.', 'They take in order to push {b5} or {e5}.', 'b7b5'],
  ['Bxc4', 'Peón recuperado.', 'Pawn won back.', 'c4e6'],
])
for (const [id, base, mv, d, es, en, tes, ten, ar] of [
  ['se-n-be7', 'SE Nbd7 Qc2', 'Be7', 2, 'Semieslava: {Nbd7} y {Be7}', 'Semi-Slav: {Nbd7} and {Be7}', 'Va a enrocar.', 'They are about to castle.'],
  ['se-n-bb4', 'SE Nbd7 Qc2', 'Bb4', 2, 'Semieslava: {Nbd7} y {Bb4}', 'Semi-Slav: {Nbd7} and {Bb4}', 'Clava tu caballo.', 'They pin your knight.', 'b4c3'],
  ['se-n-b6', 'SE Nbd7 Qc2', 'b6', 2, 'Semieslava: {Nbd7} y {b6}', 'Semi-Slav: {Nbd7} and {b6}', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
  ['se-be7', 'SE', 'Be7', 1, 'Semieslava: {Be7}', 'Semi-Slav: {Be7}', 'Va a enrocar.', 'They are about to castle.'],
  ['se-bb4', 'SE', 'Bb4', 1, 'Semieslava: {Bb4}', 'Semi-Slav: {Bb4}', 'Clava tu caballo.', 'They pin your knight.', 'b4c3'],
  ['se-bd6', 'SE', 'Bd6', 1, 'Semieslava: {Bd6}', 'Semi-Slav: {Bd6}', 'Mira a {e5}.', 'It eyes {e5}.', 'd6e5'],
  ['se-b6', 'SE', 'b6', 2, 'Semieslava: {b6}', 'Semi-Slav: {b6}', 'Alfil a {b7}.', 'Bishop to {b7}.', 'c8b7'],
  ['se-a6', 'SE', 'a6', 2, 'Semieslava: {a6}', 'Semi-Slav: {a6}', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
])
  S(id, d, 'eslava', es, en, base, [ar ? [mv, tes, ten, ar] : [mv, tes, ten], ['Bd3', 'Los mismos pasos: enroque y {e4}.', 'The same steps: castling and {e4}.', 'd3h7']])
for (const [id, base, d, es, en] of [
  ['se-n-dxc4', 'SE Nbd7 Qc2', 2, 'Semieslava: {Nbd7} y toma en {c4}', 'Semi-Slav: {Nbd7} and takes on {c4}'],
  ['se-dxc4', 'SE', 1, 'Semieslava: toma en {c4} enseguida', 'Semi-Slav: takes on {c4} at once'],
])
  S(id, d, 'eslava', es, en, base, [
    ['dxc4', 'Toma para avanzar {b5}.', 'They take in order to push {b5}.', 'b7b5'],
    ['Bxc4', 'Peón recuperado.', 'Pawn won back.', 'c4e6'],
  ])
S('sn-bf5', 1, 'eslava', 'La Eslava: {Bf5} sin tomar', 'The Slav: {Bf5} without taking', 'SN', [
  ['Bf5', 'Alfil fuera, y {b7} solo.', 'Bishop out, and {b7} alone.', 'f5e4'],
  ['cxd5', 'Cambias.', 'You trade.'],
  'cxd5',
  ['Qb3', 'Doble ataque: {b7} y {d5}.', 'A double attack: {b7} and {d5}.', 'b3b7'],
])
S('sn-bf5-nxd5', 2, 'eslava', 'La Eslava: {Bf5} y retoma con el caballo', 'The Slav: {Bf5}, taking back with the knight', 'SN Bf5 cxd5', [
  ['Nxd5', 'Con el caballo.', 'With the knight.', 'd5c3'],
  ['Qb3', 'Doble ataque: {b7} y {d5}.', 'A double attack: {b7} and {d5}.', 'b3b7'],
])
S('sn-bg4', 1, 'eslava', 'La Eslava: {Bg4} sin tomar', 'The Slav: {Bg4} without taking', 'SN', [
  ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['Ne5', 'Saltas y atacas el alfil.', 'You jump and hit the bishop.', 'e5g4'],
  ['Bh5', 'Se aparta, y {b7} se queda solo.', 'It steps aside, and {b7} is left alone.'],
  ['Qb3', 'Doble ataque: {b7} y {d5}.', 'A double attack: {b7} and {d5}.', 'b3b7'],
])
for (const [id, mv, es, en, tes, ten, ar] of [
  ['sn-bg4-bf5', 'Bf5', 'La Eslava: {Bg4} y {Bf5}', 'The Slav: {Bg4} and {Bf5}', 'Frena {e4}.', 'They hold back {e4}.', 'f5e4'],
  ['sn-bg4-be6', 'Be6', 'La Eslava: {Bg4} y {Be6}', 'The Slav: {Bg4} and {Be6}', 'Defiende {d5}, pero se encierra.', 'It defends {d5}, but shuts itself in.', 'e6d5'],
])
  S(id, 2, 'eslava', es, en, 'SN Bg4 Ne5', [[mv, tes, ten, ar], ['cxd5', 'Cambias: {d5} y {b7} serán tus blancos.', 'You trade: {d5} and {b7} will be your targets.', 'd1b3']])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['sn-g6', 'g6', 1, 'La Eslava con {g6}', 'The Slav with {g6}', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
  ['sn-nbd7', 'Nbd7', 2, 'La Eslava con {Nbd7}', 'The Slav with {Nbd7}', 'Tranquilo.', 'Quiet.', 'f6e4'],
])
  S(id, d, 'eslava', es, en, 'SN', [[mv, tes, ten, ar], ['cxd5', 'Cambias. Luego {Bf4} y {e3}.', 'You trade. Then {Bf4} and {e3}.', 'c1f4']])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['sn-a6', 'a6', 1, 'La Eslava con {a6}', 'The Slav with {a6}', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
  ['sn-h6', 'h6', 3, 'La Eslava con {h6}', 'The Slav with {h6}', 'Te quita {g5}.', 'They take {g5} away.', 'h6g5'],
])
  S(id, d, 'eslava', es, en, 'SN', [[mv, tes, ten, ar], ['e3', 'Sostienes {c4}. Tu alfil irá a {d3}.', 'You support {c4}. Your bishop will go to {d3}.', 'f1d3']])
S('sl-e6', 2, 'eslava', 'Semieslava: {e6} antes de {Nf6}', 'Semi-Slav: {e6} before {Nf6}', 'SL', [
  ['e6', 'Encierra a su alfil de {c8}.', 'They shut in the {c8} bishop.', 'e6d5'],
  ['e3', 'Tu alfil irá a {d3}.', 'Your bishop will go to {d3}.', 'f1d3'],
  'Nf6',
  ['Nc3', 'Más presión sobre {d5}.', 'More pressure on {d5}.', 'c3d5'],
])
S('sb', 1, 'eslava', 'La Eslava: {Bf5} antes de {Nf6}: error', 'The Slav: {Bf5} before {Nf6}: a mistake', 'SL', [
  ['Bf5', 'Alfil fuera, y {b7} solo.', 'Bishop out, and {b7} alone.', 'f5e4'],
  ['cxd5', 'Cambias.', 'You trade.'],
  'cxd5',
  ['Qb3', 'Doble ataque: {b7} y {d5}.', 'A double attack: {b7} and {d5}.', 'b3b7'],
  ['Qb6', 'Ofrece el cambio.', 'They offer the trade.', 'b6b3'],
  ['Qxd5', '¡No cambies! {d5} es gratis, y ataca {f5}.', 'Do not trade! {d5} is free, and you hit {f5}.', 'd5f5'],
], bad)
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['sb-b6', 'b6', 2, 'La Eslava: {Bf5} y {b6}', 'The Slav: {Bf5} and {b6}', 'Defiende {b7}, y se olvida de {d5}.', 'They cover {b7}, and forget {d5}.', 'c8b7'],
  ['sb-qc8', 'Qc8', 2, 'La Eslava: {Bf5} y {Qc8}', 'The Slav: {Bf5} and {Qc8}', 'Defiende {b7}, y suelta {d5}.', 'They defend {b7}, and let go of {d5}.', 'c8b7'],
  ['sb-nc6', 'Nc6', 2, 'La Eslava: {Bf5} y {Nc6}', 'The Slav: {Bf5} and {Nc6}', 'Da {b7} por sacar piezas.', 'They give {b7} to get pieces out.', 'c6d4'],
])
  S(id, d, 'eslava', es, en, 'SB', [id === 'sb-b6' ? [mv, tes, ten] : [mv, tes, ten, ar], ['Nc3', 'Sin prisa: otra pieza contra {d5}.', 'No rush: another piece against {d5}.', 'c3d5']])
S('sb-qd7', 2, 'eslava', 'La Eslava: {Bf5} y {Qd7}', 'The Slav: {Bf5} and {Qd7}', 'SB', [
  ['Qd7', 'Defiende los dos, pero la dama queda a tiro.', 'It defends both, but the queen is in range.', 'd7b7'],
  ['Ne5', '¡Salto contra la dama!', 'A jump at the queen!', 'e5d7'],
])
S('sl-bf5-qxd5', 2, 'eslava', 'La Eslava: {Bf5} y toma con la dama', 'The Slav: {Bf5} and takes with the queen', 'SL Bf5 cxd5', [
  ['Qxd5', 'La dama sale demasiado pronto.', 'The queen comes out too early.', 'd5d4'],
  ['Nc3', 'Sacas pieza atacándola.', 'You develop and hit it.', 'c3d5'],
])
S('sl-bg4', 1, 'eslava', 'La Eslava: {Bg4} antes de {Nf6}: error', 'The Slav: {Bg4} before {Nf6}: a mistake', 'SL', [
  ['Bg4', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['Ne5', 'Saltas y atacas el alfil.', 'You jump and hit the bishop.', 'e5g4'],
  ['Bh5', 'Se aparta, y {b7} se queda solo.', 'It steps aside, and {b7} is left alone.'],
  ['Qb3', 'Doble ataque: {b7} y {d5}.', 'A double attack: {b7} and {d5}.', 'b3b7'],
], bad)
for (const [id, mv, es, en, tes, ten, ar] of [
  ['sl-bg4-bf5', 'Bf5', 'La Eslava: {Bg4}, {Ne5} y {Bf5}', 'The Slav: {Bg4}, {Ne5} and {Bf5}', 'Frena {e4}.', 'They hold back {e4}.', 'f5e4'],
  ['sl-bg4-be6', 'Be6', 'La Eslava: {Bg4}, {Ne5} y {Be6}', 'The Slav: {Bg4}, {Ne5} and {Be6}', 'Defiende {d5}, pero se encierra.', 'It defends {d5}, but shuts itself in.', 'e6d5'],
])
  S(id, 2, 'eslava', es, en, 'SL Bg4 Ne5', [[mv, tes, ten, ar], ['cxd5', 'Cambias: {d5} y {b7} serán tus blancos.', 'You trade: {d5} and {b7} will be your targets.', 'd1b3']])
S('sl-dxc4', 1, 'eslava', 'La Eslava: toma antes de {Nf6}', 'The Slav: takes before {Nf6}', 'SL', [
  ['dxc4', 'Toma, y prepara {b5}.', 'They take, and prepare {b5}.', 'b7b5'],
  ['e3', 'A por {c4}.', 'Going for {c4}.', 'f1c4'],
  'b5',
  ['a4', 'Golpeas la cadena enseguida.', 'You hit the chain at once.', 'a4b5'],
])
for (const [id, mv, es, en, tes, ten, ar] of [
  ['sl-dxc4-bg4', 'Bg4', 'La Eslava: toma pronto y {Bg4}', 'The Slav: takes early and {Bg4}', 'Clava tu caballo.', 'They pin your knight.', 'g4f3'],
  ['sl-dxc4-nf6', 'Nf6', 'La Eslava: toma pronto y {Nf6}', 'The Slav: takes early and {Nf6}', 'Suelta el peón.', 'They let the pawn go.', 'f6e4'],
])
  S(id, 2, 'eslava', es, en, 'SL dxc4 e3', [[mv, tes, ten, ar], ['Bxc4', 'Peón recuperado.', 'Pawn won back.', 'c4f7']])
S('sl-g6', 2, 'eslava', 'La Eslava: {g6} antes de {Nf6}', 'The Slav: {g6} before {Nf6}', 'SL', [
  ['g6', 'Alfil a {g7}.', 'Bishop to {g7}.', 'f8g7'],
  ['Nc3', 'Más presión sobre {d5}.', 'More pressure on {d5}.', 'c3d5'],
])
for (const [id, mv, es, en, tes, ten, ar] of [
  ['sl-a6', 'a6', 'La Eslava: {a6} antes de {Nf6}', 'The Slav: {a6} before {Nf6}', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
  ['sl-nd7', 'Nd7', 'La Eslava: {Nd7}', 'The Slav: {Nd7}', 'Tranquilo.', 'Quiet.', 'd7f6'],
  ['sl-h6', 'h6', 'La Eslava: {h6}', 'The Slav: {h6}', 'Te quita {g5}.', 'They take {g5} away.', 'h6g5'],
])
  S(id, 3, 'eslava', es, en, 'SL', [[mv, tes, ten, ar], ['cxd5', 'Cambias. Luego {Nc3} y {Bf4}.', 'You trade. Then {Nc3} and {Bf4}.', 'b1c3']])

// ── Lo demás tras 1.d4 d5 2.c4 ──
aceptado(k, false)
contragolpes(k, false)

// ── India de Rey, Grünfeld y Benoni ──
S('kid', 1, 'indias', 'La India de Rey, con tu alfil en {g2}', 'The King’s Indian, with your bishop on {g2}', 'I', [
  ['g6', 'Alfil a {g7}: te deja el centro para atacarlo después.', 'Bishop to {g7}: they leave you the centre, to hit it later.', 'f8g7'],
  ['g3', 'Tu alfil, frente al suyo.', 'Your bishop, facing theirs.', 'f1g2'],
  'Bg7',
  ['Bg2', 'Tu rey tendrá la mejor defensa contra su ataque.', 'Your king gets the best shield against their attack.', 'g2b7'],
  'O-O',
  ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3e5'],
  ['d6', 'Prepara {e5}.', 'They prepare {e5}.', 'd6e5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nc6', 'Presiona {d4}.', 'They press {d4}.', 'c6d4'],
  ['Nc3', 'Sacas pieza.', 'You develop.', 'c3d5'],
  ['a6', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
  ['d5', 'Echas al caballo.', 'You kick the knight.', 'd5c6'],
  'Na5',
  ['Nd2', 'Defiendes {c4}, y su caballo queda mal en el borde.', 'You defend {c4}, and the knight is badly placed on the edge.', 'd2c4'],
  'c5',
  ['Qc2', 'Todo defendido. Luego {b3} y {Bb2}.', 'Everything is guarded. Then {b3} and {Bb2}.'],
])
S('kid-e5', 1, 'indias', 'India de Rey: {Nc6} y {e5}', 'King’s Indian: {Nc6} and {e5}', 'RO d6 O-O Nc6 Nc3', [
  ['e5', 'Su golpe.', 'Their strike.', 'e5d4'],
  ['d5', 'Echas al caballo.', 'You kick the knight.', 'd5c6'],
  'Ne7',
  ['e4', 'Más sitio, y tu rey bien tapado.', 'More space, and your king well covered.', 'e4d5'],
])
S('kid-rb8', 2, 'indias', 'India de Rey: {Nc6} y {Rb8}', 'King’s Indian: {Nc6} and {Rb8}', 'RO d6 O-O Nc6 Nc3', [
  ['Rb8', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
  ['d5', 'Echas al caballo.', 'You kick the knight.', 'd5c6'],
])
S('kid-nc6-bg4', 2, 'indias', 'India de Rey: {Nc6} y {Bg4}', 'King’s Indian: {Nc6} and {Bg4}', 'RO d6 O-O Nc6 Nc3', [
  ['Bg4', 'Presiona tu caballo.', 'They press your knight.', 'g4f3'],
  ['d5', 'Echas al caballo.', 'You kick the knight.', 'd5c6'],
])
S('kid-nbd7', 1, 'indias', 'India de Rey: {Nbd7}', 'King’s Indian: {Nbd7}', 'RO d6 O-O', [
  ['Nbd7', 'Prepara {e5}.', 'They prepare {e5}.', 'e7e5'],
  ['Nc3', 'Sacas pieza.', 'You develop.', 'c3d5'],
  'e5',
  ['e4', 'Sostienes tu centro.', 'You hold your centre.', 'd4e5'],
])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['kid-c6', 'c6', 1, 'India de Rey: {c6}', 'King’s Indian: {c6}', 'Tapa tu diagonal.', 'They block your diagonal.', 'd8a5'],
  ['kid-c5', 'c5', 1, 'India de Rey: {c5}', 'King’s Indian: {c5}', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['kid-bg4', 'Bg4', 2, 'India de Rey: {Bg4}', 'King’s Indian: {Bg4}', 'Presiona tu caballo.', 'They press your knight.', 'g4f3'],
  ['kid-a6', 'a6', 3, 'India de Rey: {a6}', 'King’s Indian: {a6}', 'Prepara {b5}.', 'They prepare {b5}.', 'b7b5'],
])
  S(id, d, 'indias', es, en, 'RO d6 O-O', [[mv, tes, ten, ar], ['Nc3', 'Sacas pieza.', 'You develop.', 'c3d5']])
S('ro-d5', 1, 'indias', 'La Grünfeld después de enrocar', 'The Grünfeld after castling', 'RO', [
  ['d5', 'Golpea tu centro.', 'They hit your centre.', 'd5c4'],
  ['cxd5', 'Tomas.', 'You take.'],
  'Nxd5',
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('ro-c5', 2, 'indias', 'India de Rey: {c5} sin {d6}', 'King’s Indian: {c5} without {d6}', 'RO', [
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['d5', 'Avanza: ganas sitio.', 'Push: you gain space.', 'd5c6'],
])
S('ro-c6', 2, 'indias', 'India de Rey: {c6} sin {d6}', 'King’s Indian: {c6} without {d6}', 'RO', [
  ['c6', 'Prepara {d5}.', 'They prepare {d5}.', 'd7d5'],
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('rb-d6', 2, 'indias', 'India de Rey: {d6} y {Nc6} sin enrocar', 'King’s Indian: {d6} and {Nc6} before castling', 'RB', [
  ['d6', 'Otro orden.', 'Another order.', 'd6e5'],
  ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3e5'],
  'Nc6',
  ['O-O', 'Rey a salvo.', 'King safe.'],
])
S('rb-d5', 1, 'indias', 'La Grünfeld antes de enrocar', 'The Grünfeld before castling', 'RB', [
  ['d5', 'Golpea tu centro.', 'They hit your centre.', 'd5c4'],
  ['cxd5', 'Tomas.', 'You take.'],
  'Nxd5',
  ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3e5'],
])
S('rb-c5', 2, 'indias', '{g6}, {Bg7} y {c5}', '{g6}, {Bg7} and {c5}', 'RB', [
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['d5', 'Avanza: ganas sitio.', 'Push: you gain space.', 'd5c6'],
])
for (const [id, mv, es, en, tes, ten, ar] of [
  ['rb-c6', 'c6', '{g6}, {Bg7} y {c6}', '{g6}, {Bg7} and {c6}', 'Prepara {d5}.', 'They prepare {d5}.', 'd7d5'],
  ['rb-nc6', 'Nc6', '{g6}, {Bg7} y {Nc6}', '{g6}, {Bg7} and {Nc6}', 'Presiona {d4}.', 'They press {d4}.', 'c6d4'],
])
  S(id, 2, 'indias', es, en, 'RB', [[mv, tes, ten, ar], ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3d4']])
S('gru', 1, 'indias', 'La Grünfeld, con tu alfil en {g2}', 'The Grünfeld, with your bishop on {g2}', 'R', [
  ['d5', 'Golpea tu centro.', 'They hit your centre.', 'd5c4'],
  ['cxd5', 'Tomas.', 'You take.'],
  'Nxd5',
  ['Bg2', 'Miras a su caballo y a {b7}.', 'You eye the knight and {b7}.', 'g2d5'],
  'Bg7',
  ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3e5'],
  'O-O',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  ['Nb6', 'Se aparta de {e4}.', 'It steps away from {e4}.', 'b6c4'],
  ['Nc3', 'Sacas pieza.', 'You develop.', 'c3e4'],
  ['Nc6', 'Presiona {d4}.', 'They press {d4}.', 'c6d4'],
  ['e3', 'Lo sostienes. Es sólido, y tu alfil sigue mirando.', 'You support it. Solid, and your bishop keeps watching.', 'e3d4'],
])
for (const [id, mv, d, es, en, tes, ten, ar, m, w1, w2, a2] of [
  ['gx-nc6', 'Nc6', 2, 'La Grünfeld: {Nc6} sin apartarse', 'The Grünfeld: {Nc6} without stepping aside', 'Presiona {d4}.', 'They press {d4}.', 'c6d4', 'e4', 'El centro entero, y con ataque.', 'The whole centre, with an attack.', 'e4d5'],
  ['gx-c6', 'c6', 2, 'La Grünfeld: {c6}', 'The Grünfeld: {c6}', 'Sostiene el caballo.', 'They support the knight.', 'c6d5', 'e4', 'El centro entero, y con ataque.', 'The whole centre, with an attack.', 'e4d5'],
  ['gx-c5', 'c5', 1, 'La Grünfeld: {c5}', 'The Grünfeld: {c5}', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4', 'dxc5', 'Tomas: tendrá que perder tiempo para recuperarlo.', 'You take: they must spend time winning it back.', 'c5c6'],
])
  S(id, d, 'indias', es, en, 'GX', [[mv, tes, ten, ar], [m, w1, w2, a2]])
for (const [id, mv, d, es, en, tes, ten, ar] of [
  ['g-nb6', 'Nb6', 2, 'La Grünfeld: {Nb6} enseguida', 'The Grünfeld: {Nb6} at once', 'Se aparta de {e4}.', 'It steps away from {e4}.', 'b6c4'],
  ['g-nf6', 'Nf6', 3, 'La Grünfeld: vuelve a {f6}', 'The Grünfeld: back to {f6}', 'Vuelve: tres turnos con la misma pieza.', 'It goes back: three moves with the same piece.', 'f6e4'],
])
  S(id, d, 'indias', es, en, 'G Nxd5 Bg2', [[mv, tes, ten, ar], ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3e5']])
S('g-qxd5', 1, 'indias', 'La Grünfeld: toma con la dama', 'The Grünfeld: takes with the queen', 'G', [
  ['Qxd5', 'Ataca tu torre de {h1}.', 'It hits your {h1} rook.', 'd5h1'],
  ['Nf3', 'Tapas sacando pieza. Luego {Nc3}, y la dama se irá.', 'You block while developing. Then {Nc3}, and the queen must go.', 'b1c3'],
])
S('r-d6', 1, 'indias', '{g6} y {d6} contra {g3}', '{g6} and {d6} against {g3}', 'R', [
  ['d6', 'Otro orden.', 'Another order.', 'd6e5'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.', 'g2b7'],
])
S('r-c6', 2, 'indias', '{g6}, {c6} y {d5}', '{g6}, {c6} and {d5}', 'R', [
  ['c6', 'Prepara {d5}.', 'They prepare {d5}.', 'd7d5'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.', 'g2c6'],
  'd5',
  ['cxd5', 'Cambias. Luego {Nf3} y enroque.', 'You trade. Then {Nf3} and castling.', 'g1f3'],
])
S('r-c5', 2, 'indias', '{g6} y {c5} contra {g3}', '{g6} and {c5} against {g3}', 'R', [
  ['c5', 'Golpea {d4}.', 'They hit {d4}.', 'c5d4'],
  ['d5', 'Avanza: ganas sitio.', 'Push: you gain space.', 'd5c6'],
])
S('ben', 1, 'indias', 'La Benoni Moderna, con tu alfil en {g2}', 'The Modern Benoni, with your bishop on {g2}', 'BE', [
  ['e6', 'Ataca {d5}.', 'They hit {d5}.', 'e6d5'],
  ['Nc3', 'Lo defiendes.', 'You defend it.', 'c3d5'],
  'exd5',
  ['cxd5', 'Tu peón de {d5} les quita sitio.', 'Your {d5} pawn takes their space.', 'd5c6'],
  'd6',
  ['Nf3', 'Sacas pieza y cuidas {e5}.', 'You develop and guard {e5}.', 'f3e5'],
  'g6',
  ['g3', 'El alfil, a {g2}: el mismo plan.', 'The bishop goes to {g2}: the same plan.', 'f1g2'],
  'Bg7',
  ['Bg2', 'Y tu alfil también lo cuida.', 'And your bishop looks after it too.'],
  'O-O',
  ['O-O', 'Rey a salvo. Es la misma Benoni de antes.', 'King safe. It is the same Benoni as before.'],
])
S('ben-be7', 2, 'indias', 'La Benoni con {Be7}', 'The Benoni with {Be7}', 'BE e6 Nc3 exd5 cxd5 d6 Nf3', [
  ['Be7', 'Más modesto.', 'More modest.', 'e7f6'],
  ['e4', 'Aprovecha: el centro entero.', 'Make use of it: the whole centre.', 'e4e5'],
])
S('ben-g6-pronto', 2, 'indias', 'La Benoni: {g6} antes de {d6}', 'The Benoni: {g6} before {d6}', 'BE e6 Nc3 exd5 cxd5', [
  ['g6', 'Alfil a {g7}, pero se salta {d6}.', 'Bishop to {g7}, but they skip {d6}.', 'f8g7'],
  ['d6', 'Pues te cuelas tú: su alfil de {c8} y su dama se quedan sin sitio.', 'So you sneak in: their {c8} bishop and queen have no room.'],
])
S('ben-bd6', 3, 'indias', 'La Benoni con el alfil en {d6}', 'The Benoni with the bishop on {d6}', 'BE e6 Nc3 exd5 cxd5', [
  ['Bd6', 'Frena {e5}, pero tapa su propio peón.', 'It stops {e5}, but blocks its own pawn.', 'd6e5'],
  ['Nf3', 'Sacas pieza y cuidas {e5}.', 'You develop and guard {e5}.', 'f3e5'],
])
S('ben-e6-d6', 2, 'indias', 'La Benoni: {e6} y {d6} sin cambiar', 'The Benoni: {e6} and {d6}, no trade', 'BE e6 Nc3', [
  ['d6', 'Aguanta la tensión.', 'They keep the tension.'],
  ['Nf3', 'Sacas pieza y cuidas {e5}.', 'You develop and guard {e5}.', 'f3e5'],
])
indias(k, false)

// ── 1.d4 y otra cosa ──
primeras(k, false)
S('hol', 1, 'primeras', 'La Holandesa: {f5}', 'The Dutch: {f5}', '', [
  'd4',
  ['f5', 'La Holandesa: agarra {e4}, pero destapa a su rey.', 'The Dutch: they grab {e4}, but expose the king.', 'f5e4'],
  ['g3', 'Lo tuyo: el alfil a {g2}, que vigila {e4}.', 'Your thing: the bishop to {g2}, watching {e4}.', 'f1g2'],
  'Nf6',
  ['Bg2', 'Ahí está.', 'There it is.'],
  'e6',
  ['c4', 'Y ahora, tu golpe de siempre.', 'And now, your usual strike.', 'c4d5'],
  ['d5', 'Muro de peones: {e5} se queda sin guardia.', 'A wall of pawns: {e5} has no guard.', 'd5e4'],
  ['Nf3', 'Tu caballo mira a {e5}.', 'Your knight eyes {e5}.', 'f3e5'],
  'c6',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'Bd6',
  ['b3', 'Luego {Ba3}: cambias su alfil bueno, y {e5} es tuya.', 'Then {Ba3}: you trade off the good bishop, and {e5} is yours.', 'c1a3'],
])
S('hol-be7', 1, 'primeras', 'La Holandesa con {e6} y {Be7}', 'The Dutch with {e6} and {Be7}', 'HN e6 c4', [
  ['Be7', 'Va a enrocar.', 'They are about to castle.'],
  ['Nf3', 'Sacas pieza y enrocas. Luego {Nc3} y {e4}.', 'You develop and castle. Then {Nc3} and {e4}.', 'b1c3'],
])
S('hol-bb4', 2, 'primeras', 'La Holandesa con jaque en {b4}', 'The Dutch with a check on {b4}', 'HN e6 c4', [
  ['Bb4+', 'Un jaque natural.', 'A natural check.', 'b4e1'],
  ['Bd2', 'Tapas atacando el alfil.', 'You block, hitting the bishop.', 'd2b4'],
])
S('hol-g6', 1, 'primeras', 'La Holandesa con {g6}', 'The Dutch with {g6}', 'HN', [
  ['g6', 'La Leningrado: alfil a {g7}.', 'The Leningrad: bishop to {g7}.', 'f8g7'],
  ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3e5'],
  'Bg7',
  ['O-O', 'Rey a salvo.', 'King safe.'],
  'O-O',
  ['c4', 'Y ahora, tu golpe de siempre.', 'And now, your usual strike.', 'c4d5'],
  'd6',
  ['Nc3', 'Preparas {e4}: si lo consigues, ganas la batalla.', 'You prepare {e4}: get it in and you win the battle.', 'c3e4'],
])
for (const [id, base, mv, d, es, en, tes, ten, ar] of [
  ['hol-d6', 'HN', 'd6', 2, 'La Holandesa con {d6}', 'The Dutch with {d6}', 'Vigila {e5}.', 'They watch {e5}.', 'd6e5'],
  ['hol-d5', 'HN', 'd5', 2, 'La Holandesa con {d5}', 'The Dutch with {d5}', 'Muro de peones: {e5} se queda sin guardia.', 'A wall of pawns: {e5} has no guard.', 'd5e4'],
])
  S(id, d, 'primeras', es, en, base, [[mv, tes, ten, ar], ['Nf3', 'Tu caballo mira a {e5}.', 'Your knight eyes {e5}.', 'f3e5']])
S('hol-e6', 1, 'primeras', 'La Holandesa con {e6} antes de {Nf6}', 'The Dutch with {e6} before {Nf6}', 'H', [
  ['e6', 'Otro orden.', 'Another order.', 'e6d5'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.', 'g2e4'],
  'd5',
  ['Nf3', 'Tu caballo mira a {e5}.', 'Your knight eyes {e5}.', 'f3e5'],
])
S('hol-g6-ya', 2, 'primeras', 'La Holandesa con {g6} antes de {Nf6}', 'The Dutch with {g6} before {Nf6}', 'H', [
  ['g6', 'Otro orden.', 'Another order.', 'f8g7'],
  ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.', 'g2e4'],
  'Bg7',
  ['Nf3', 'Sacas pieza y enrocas.', 'You develop and castle.', 'f3e5'],
])
for (const [id, mv, es, en, tes, ten, ar] of [
  ['hol-d5-ya', 'd5', 'La Holandesa con {d5} antes de {Nf6}', 'The Dutch with {d5} before {Nf6}', 'Muro de peones: {e5} se queda sin guardia.', 'A wall of pawns: {e5} has no guard.', 'd5e4'],
  ['hol-d6-ya', 'd6', 'La Holandesa con {d6} antes de {Nf6}', 'The Dutch with {d6} before {Nf6}', 'Vigila {e5}.', 'They watch {e5}.', 'd6e5'],
])
  S(id, 2, 'primeras', es, en, 'H', [[mv, tes, ten, ar], ['Bg2', 'Tu gran pieza, a su diagonal.', 'Your great piece, on its diagonal.', 'g2e4']])
S('p-e6-d5', 1, 'primeras', '{e6} y {d5}: la Catalana de siempre', '{e6} and {d5}: the usual Catalan', 'd4 e6 c4', [
  ['d5', 'La misma posición que con {d5} primero.', 'The same position as with {d5} first.', 'd5c4'],
  ['Nf3', 'Sacas pieza y cuidas {e5}. Luego, {g3}.', 'You develop and guard {e5}. Then {g3}.', 'f3e5'],
])
S('p-e6-nf6', 1, 'primeras', '{e6} y {Nf6}: también Catalana', '{e6} and {Nf6}: also a Catalan', 'd4 e6 c4', [
  ['Nf6', 'La misma posición que con {Nf6} primero.', 'The same position as with {Nf6} first.', 'f6e4'],
  ['g3', 'El mismo plan.', 'The same plan.', 'f1g2'],
])
S('p-e6-f5', 2, 'primeras', '{e6} y {f5}: la Holandesa', '{e6} and {f5}: the Dutch', 'd4 e6 c4', [
  ['f5', 'La Holandesa por otro camino.', 'The Dutch by another road.', 'f5e4'],
  ['g3', 'El mismo plan.', 'The same plan.', 'f1g2'],
  'Nf6',
  ['Bg2', 'Ahí está.', 'There it is.'],
])

// ── Planes ──
P('presion', 1, 'Exprimir la columna c y la diagonal', 'Squeezing the c-file and the diagonal', 'CA b5 Qc2 Bb7 Bd2 Be4 Qc1', [
  ['Rd1', 'La torre sostiene {d4}.', 'The rook supports {d4}.'],
  ['Ba5', 'Aprieta {c7}: no puede avanzar.', 'It squeezes {c7}: it cannot advance.'],
  ['Nbd2', 'El caballo mira a {e4} y a {b3}.', 'The knight eyes {e4} and {b3}.'],
  ['Nb3', 'Y {c5} es tuya.', 'And {c5} is yours.'],
], 'No hay mate rápido: hay una presión que no se va. Muchas Catalanas se ganan en el final.', 'No quick mate here: just pressure that never goes away. Many Catalans are won in the endgame.')
P('e4', 1, 'La ruptura {e4}', 'The {e4} break', 'KQ c6 Nbd2', [
  ['e4', 'Todo estaba preparado para esto.', 'Everything was getting ready for this.'],
  ['e5', 'Si no toma, avanzas y ganas sitio.', 'If they do not take, you push and gain space.'],
  ['Re1', 'La torre sostiene la punta.', 'The rook supports the tip.'],
  ['h4', 'Y el otro peón se acerca a su rey.', 'And the other pawn walks towards their king.'],
], 'Con el centro cerrado juegas por su rey. Es lo que hace Howell en su partida.', 'With the centre closed you play against the king. That is what Howell does in his game.')
P('aislado', 2, 'Contra un peón aislado', 'Against an isolated pawn', 'TT Nf6 O-O Be7 Nc3 O-O Bg5 cxd4 Nxd4', [
  ['Rc1', 'La torre, a la columna abierta.', 'The rook takes the open file.'],
  ['Nxc6', 'Cambias: menos piezas, peón más débil.', 'You trade: fewer pieces, a weaker pawn.'],
  ['Na4', 'A por {c5}, la casilla delante de sus peones.', 'Going for {c5}, the square in front of the pawns.'],
  ['Be3', 'Y el alfil ayuda a tenerla.', 'And the bishop helps you hold it.'],
], 'Tu alfil de {g2} apunta a {d5} toda la partida. Bloquea y ataca.', 'Your {g2} bishop aims at {d5} all game long. Block and attack.')
P('benoni', 2, 'Benoni: a por {d6}', 'Benoni: go for {d6}', 'TC exd5 cxd5 d6 Nc3 g6 Bg2 Bg7 Nf3 O-O O-O Re8 Bf4', [
  ['Nd2', 'El caballo rodea.', 'The knight goes around.'],
  ['Nc4', 'Y ataca {d6} con el alfil.', 'And joins the bishop against {d6}.'],
  ['a4', 'Sin {b5}, nadie lo echa.', 'No {b5}: nobody can kick it.'],
], 'Mientras defienda {d6}, no puede atacar.', 'As long as they are guarding {d6}, they cannot attack.')

// ── Lo que no debes hacer ──
V('diagonal', 1, 'Olvidar que tu caballo tapa a tu alfil', 'Forgetting that your knight blocks your bishop', 'C a6 O-O b5', 'Nbd2', 'Bb7', 'Su alfil llega a tiempo: cierra la diagonal y se queda el peón.', 'Their bishop arrives in time: it shuts the diagonal and they keep the pawn.', 'Ne5', 'Con {b5} jugado y {b7} vacía, salta: tu alfil ataca {a8}.', 'With {b5} played and {b7} empty, jump: your bishop hits {a8}.')
V('b3', 1, 'Golpear la cadena por el lado malo', 'Hitting the chain on the wrong side', 'CB b5', 'b3', 'cxb3', 'Toma y ya está: peón de más y ninguna molestia.', 'They just take: a pawn up and no trouble at all.', 'a4', 'La cadena se golpea por su base: {b5}.', 'Hit the chain at its base: {b5}.')
V('albin-e3', 1, 'Atacar la cuña del Albin con {e3}', 'Hitting the Albin wedge with {e3}', 'AL d4', 'e3', 'Bb4+ Bd2 dxe3', 'Si te comes el alfil, {exf2+} y su peón corona con una torre de regalo.', 'If you take the bishop, {exf2+} and the pawn promotes, winning a rook on the way.', 'Nf3', 'Primero el caballo. Luego, {g3} y {Bg2}.', 'The knight first. Then {g3} and {Bg2}.')
V('englund', 1, 'Caer en la trampa del Englund', 'Falling for the Englund trap', 'EG Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2', 'Bc3', 'Bb4', 'Clava tu alfil: pierdes la pieza, y detrás viene mate en {c1}.', 'It pins your bishop: you lose the piece, with mate on {c1} to follow.', 'Nc3', 'El caballo tapa y ataca a la vez.', 'The knight blocks and attacks at once.')

// ── Partidas ──
const trap = { bad: true, ask: true }
const source = (id) => `https://explorer.lichess.ovh/masters/pgn/${id}`
J('Hio8l2pu', source('Hio8l2pu'),
  'd4 Nf6 c4 e6 Nf3 d5 g3 dxc4 Bg2 Bb4+ Bd2 a5 Qc2 Bxd2+ Qxd2 c6 a4 b5 Na3 Bd7 Ne5 Nd5 e4 Nb4 O-O O-O Rfd1 Be8 d5 Qd6 Ng4 Qc5 Ne3 N8a6 dxc6 bxa4 Naxc4 Bxc6 Rac1 h6 Nd6 Qa7 Ng4 Rad8 Nxh6+ gxh6 Qxh6 f6 e5 Bxg2 exf6 Rxd6 Rxd6 Be4 Rxe6 Nd3 Rc2 Qh7 f7+ Qxf7 Rxe4 Qf5 Re7',
  'Viswanathan Anand', 'Veselin Topalov', ['Sofía, Mundial', 'Sofia, World Championship'], 2010, '1-0', ['Por el título mundial: un peón entregado, y todas las piezas contra el rey negro.', 'For the world title: a pawn given up, and every piece against the black king.'], [
    [9, 'La Catalana abierta.', 'The Open Catalan.'],
    [13, 'Contra {a5}, la dama va a por {c4}, como en la guía.', 'Against {a5}, the queen goes for {c4}, as in the guide.', 'c2c4'],
    [18, 'Se queda el peón. Anand no corre a recuperarlo.', 'He keeps the pawn. Anand does not rush to win it back.', 'b5c4'],
    [21, 'Abre la diagonal: {c6} y {b5} se tambalean.', 'The diagonal opens: {c6} and {b5} wobble.', 'g2c6'],
    [28, 'El negro lo defiende todo. ¿Cómo abres la posición?', 'Black guards everything. How do you open things up?', { ask: true }],
    [29, 'El centro se abre, y las piezas negras están amontonadas.', 'The centre opens, and Black’s pieces are piled up.', 'd5e6'],
    [37, 'Peón recuperado. Ahora el caballo irá a {d6}.', 'Pawn won back. Next the knight goes to {d6}.', 'c4d6'],
    [44, 'Topalov juega {Rad8} y se equivoca. ¿Ves el golpe?', 'Topalov plays {Rad8}, a mistake. Can you see the blow?', trap],
    [45, '¡Caballo por el rey! Si toma, la dama entra en {h6}.', 'A knight for the king! If he takes, the queen gets in on {h6}.', 'd2h6'],
    [49, 'Otro ariete: abre la diagonal del alfil y ataca {f6}.', 'Another battering ram: it opens the bishop’s diagonal and hits {f6}.', 'e5f6'],
    [51, '¡Ni retoma el alfil! Amenaza mate en {g7}.', 'He does not even take the bishop back! Mate on {g7} is the threat.', 'h6g7'],
    [63, 'Amenaza mate en {h7}. Topalov se rindió.', 'Mate on {h7} is the threat. Topalov resigned.', 'e7h7'],
  ])
J('tLDwgdCw', source('tLDwgdCw'),
  'c4 e6 g3 d5 Bg2 Nf6 Nf3 Be7 O-O O-O d4 Nbd7 Qc2 c6 Nbd2 b6 e4 Bb7 e5 Ne8 cxd5 cxd5 Re1 Rc8 Qd1 Qc7 Nb1 b5 Bf1 b4 a3 a5 axb4 axb4 Bd3 Qb6 Bf4 Nc7 Nbd2 Ra8 Rc1 Rfc8 h4 Ba6 Bb1 Nb5 Nb3 Rxc1 Bxc1 Rc8 Ng5 Nf8 Qh5 Bxg5 Bxg5 Nxd4 Be3 Be2 Bxd4 Qxd4 Qxe2 Qb6 Qe3 Qb8 h5 Nd7 Kg2 h6 Nd4 Qa7',
  'David Howell', 'Varuzhan Akobian', ['Douglas', 'Douglas'], 2019, '1-0', ['La cerrada: {e4}, {e5} y a por el rey, aunque el alfil tenga que cambiar de casa.', 'The Closed: {e4}, {e5} and at the king, even if the bishop has to move house.'], [
    [15, 'La posición de la guía, por otro orden.', 'The guide’s position, by another order.', 'd2e4'],
    [17, 'La ruptura.', 'The break.', 'e4d5'],
    [19, 'Avanza: el caballo negro pierde su mejor casilla.', 'He pushes: Black’s knight loses its best square.', 'e5f6'],
    [29, 'El centro está cerrado: el alfil cambia de diagonal.', 'The centre is closed: the bishop changes diagonals.', 'f1d3'],
    [35, 'Aquí apunta a {h7}.', 'Here it aims at {h7}.', 'd3h7'],
    [43, 'El peón se une al ataque.', 'The pawn joins the attack.', 'h4h5'],
    [50, 'Akobian mira al otro lado. Su rey tiene pocos amigos.', 'Akobian is looking the other way. His king has few friends.'],
    [51, 'Amenaza en {h7}. La dama viene a {h5}.', 'It threatens {h7}. The queen is coming to {h5}.', 'g5h7'],
    [56, 'Toma en {d4}: parece ganar un peón. ¿Qué ha dejado?', 'He takes on {d4}: it looks like a free pawn. What has he left?', trap],
    [57, 'El caballo queda clavado a su dama. Caerá una pieza.', 'The knight is pinned to the queen. A piece will fall.', 'e3d4'],
    [70, 'Con una pieza de más y el rey seguro, Howell ganó.', 'A piece up and with a safe king, Howell won.'],
  ])
J('Z2s8lLk9', source('Z2s8lLk9'),
  'd4 Nf6 c4 e6 g3 d5 Bg2 Bb4+ Bd2 Be7 Nf3 c6 O-O O-O Qc2 Nbd7 Rd1 Ne4 Bf4 g5 Be3 f5 Nc3 Nd6 b3 Bf6 Qc1 h6 h4 Nf7 hxg5 hxg5 Na4 Qe7 Nb2 b6 Nd3 Bb7 Rb1 a5 Nde5 Ndxe5 dxe5 Nxe5 Nxe5 Bxe5 Bxg5 Bf6 Bxf6 Rxf6 Qe3 Kf7 Qxb6 Ra6 Qe3 Ra8 Rd4 Rh8 cxd5 cxd5 Rc1 Rfh6 Qe5 Rc8 Rxc8 Bxc8 Rd3 Bd7 Rc3 Rh8 Qxh8',
  'Anish Giri', 'Magnus Carlsen', ['Lovaina, relámpago', 'Leuven, blitz'], 2017, '1-0', ['Hasta Carlsen se equivoca: ataca con sus peones y destapa a su propio rey.', 'Even Carlsen goes wrong: he attacks with his pawns and uncovers his own king.'], [
    [15, 'La cerrada con jaque, tal como en la guía.', 'The Closed with a check, just as in the guide.', 'c2c4'],
    [20, 'Carlsen lanza sus peones contra tu alfil.', 'Carlsen throws his pawns at the bishop.', 'g5f4'],
    [29, 'Giri golpea esa cadena enseguida.', 'Giri hits that chain at once.', 'h4g5'],
    [37, 'El caballo da tres pasos para llegar a {e5}.', 'The knight takes three steps to reach {e5}.', 'd3e5'],
    [42, 'Cambian en {e5}. ¿Con qué retomas?', 'They trade on {e5}. What do you take back with?', { ask: true }],
    [43, 'Con el peón: echa al alfil y abre la torre.', 'With the pawn: it kicks the bishop and opens the rook’s file.', 'e5f6'],
    [46, 'Una pieza por otra. ¿Qué se quedó sin defensa?', 'A piece for a piece. What was left undefended?', { ask: true }],
    [47, 'El peón de {g5}, con ataque a la dama.', 'The {g5} pawn, hitting the queen.', 'g5e7'],
    [53, 'Otro peón. El rey negro está solo.', 'Another pawn. The black king is alone.', 'b6b7'],
    [63, 'La dama en el centro lo ve todo.', 'The queen in the centre sees everything.', 'e5h8'],
    [71, 'Y se lleva la torre. Carlsen se rindió.', 'And she takes the rook. Carlsen resigned.', 'h8h1'],
  ])

save(
  {
    id: 'catalana', eco: 'E01', color: 'white', start: 'd4 Nf6 c4 e6 g3', starts: ['d4 d5 c4 e6 Nf3 Nf6 g3'], reachFrom: 1,
    name: ['Catalana', 'Catalan'],
    lead: ['Peones a {d4} y {c4}, y el alfil a {g2}: una diagonal que molesta toda la partida.', 'Pawns to {d4} and {c4}, and the bishop to {g2}: a diagonal that nags all game long.'],
    honest: ['Solo sale contra {e6}: para lo demás, aquí tienes otra respuesta. Pide paciencia, y a tu nivel casi nadie la juega: hay pocas partidas para sacar cuentas.', 'You only get it against {e6}: for the rest, there is another answer here. It takes patience, and few play it at your level: there are not many games to count.'],
  },
  [['abierta', 'La abierta: toma en {c4}', 'The Open: takes on {c4}'], ['cerrada', 'La cerrada: aguanta en {d5}', 'The Closed: holds on {d5}'], ['terceras', 'Otras defensas con {e6}', 'Other {e6} defences'], ['sind5', '{Nf6} y {e6}, sin {d5}', '{Nf6} and {e6}, without {d5}'], ['eslava', 'La Eslava: {c6}', 'The Slav: {c6}'], ['aceptado', 'El Aceptado: toma en {c4} ya', 'Accepted: takes on {c4} at once'], ['raras', 'Contragolpes en la segunda', 'Counter-strikes on move two'], ['indias', 'Las otras indias', 'The other Indians'], ['primeras', 'Otras primeras jugadas', 'Other first moves']],
)
