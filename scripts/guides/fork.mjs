// La horquilla del peón (…Nxe4 y, si retoma, …d5) sale con 2.Ac4 y con 2.Cc3: las mismas jugadas y los mismos textos en las dos guías.
// `F`: abreviatura de la posición tras …Nxe4. `more`: todas las respuestas (guía del Alfil) o solo las que más salen (la de la Vienesa).
export function forkLines({ S }, g, more) {
  const full = (d) => (more ? d : 3)
  S('fork-bxd5', 1, g, '{Nxe4} y cambia en {d5}', '{Nxe4} and a trade on {d5}', 'F', [
    ['Nxe4', 'Te come el caballo. Pero mira su alfil y su caballo: en la misma fila.', 'They take your knight. But look at the bishop and the knight: on the same rank.'],
    ['d5', '¡La horquilla! Un peón ataca al alfil y al caballo.', 'The fork! One pawn hits the bishop and the knight.', 'd5e4'],
    ['Bxd5', 'Da el alfil a cambio del peón.', 'They give the bishop for the pawn.'],
    ['Qxd5', 'Retomas: material igual, tu dama manda y ahora atacas el caballo.', 'You take back: material is level, your queen rules and the knight is under attack.', 'd5e4'],
    ['Qf3', 'Lo defiende con la dama.', 'The queen defends it.', 'f3e4'],
    ['Qe6', 'No cambies damas: la tuya está mejor. Y tienes los dos alfiles.', 'Do not trade queens: yours is better placed. And you have both bishops.', 'e6e5'],
  ])
  S('fork-d3', 2, g, 'Cambia en {d5} y juega {d3}', 'Trades on {d5}, then {d3}', 'F Nxe4 d5 Bxd5 Qxd5', [
    ['d3', 'Defiende el caballo con el peón.', 'A pawn defends the knight.', 'd3e4'],
    ['Nc6', 'Sacas pieza y defiendes {e5}.', 'You develop and defend {e5}.', 'c6e5'],
    ['Nf3', 'Ataca {e5}.', 'They hit {e5}.', 'f3e5'],
    ['Bg4', 'Clavas el caballo a su dama.', 'You pin the knight to the queen.', 'g4f3'],
  ])
  S('fork-nc3', 2, g, 'Ataca tu dama con {Nc3}: error', 'Hits your queen with {Nc3}: a mistake', 'F Nxe4 d5 Bxd5 Qxd5', [
    ['Nc3', 'Parece ganar un turno, pero ya nadie defiende {g2}.', 'It seems to gain a move, but nobody defends {g2} any more.', 'c3d5'],
    ['Qxg2', 'Peón de más, y su torre está atacada.', 'A pawn up, and the rook is hit.', 'g2h1'],
    ['Qf3', 'Defiende la torre ofreciendo damas.', 'They save the rook by offering queens.', 'f3g2'],
    ['Qxf3', 'Cambias: con un peón más, los cambios te gustan.', 'You trade: a pawn up, you like trades.'],
    'Nxf3',
    ['Nc6', 'Defiendes {e5}. Peón de más y los dos alfiles.', 'You defend {e5}. A pawn up with both bishops.', 'c6e5'],
  ], { mistake: 0 })
  S('fork-bd3', 1, g, '{Nxe4} y defiende con {Bd3}', '{Nxe4} and {Bd3} defends', 'F Nxe4 d5', [
    ['Bd3', 'Salva el alfil y defiende el caballo. Es lo mejor.', 'It saves the bishop and defends the knight. Their best.', 'd3e4'],
    ['dxe4', 'Te comes el caballo.', 'You take the knight.'],
    ['Bxe4', 'Y retoma con el alfil.', 'And the bishop takes back.'],
    ['Bd6', 'Defiendes {e5}. Material igual y nada que temer.', 'You defend {e5}. Material is level and there is nothing to fear.', 'd6e5'],
    'd3',
    ['O-O', 'Rey a salvo. Ahora {f5} echará al alfil.', 'King safe. Now {f5} will kick the bishop.', 'f7f5'],
  ])
  S('fork-bd3-nf3', 3, g, '{Bd3} y ataca {e5} con {Nf3}', '{Bd3}, then {Nf3} hits {e5}', 'F Nxe4 d5 Bd3 dxe4 Bxe4 Bd6', [
    ['Nf3', 'Ataca {e5}, pero sus dos piezas quedan a tiro de tus peones.', 'It hits {e5}, but both pieces are now in range of your pawns.', 'f3e5'],
    ['f5', 'Echas al alfil.', 'You kick the bishop.', 'f5e4'],
    ['Bd5', 'Se aparta y no te deja enrocar.', 'It steps away and stops you castling.', 'd5g8'],
    ['e4', 'Y ahora al caballo. Tus peones mandan.', 'And now the knight. Your pawns rule.', 'e4f3'],
  ])
  S('fork-bb5', 2, g, '{Nxe4} y jaque en {b5}', '{Nxe4} and a check on {b5}', 'F Nxe4 d5', [
    ['Bb5+', 'Jaque para ganar tiempo.', 'A check to gain time.', 'b5e8'],
    ['c6', 'Tapas atacando: ahora hay dos piezas suyas colgando.', 'You block with a threat: now two of their pieces are hanging.', 'c6b5'],
    ['Bd3', 'Defiende el caballo.', 'It defends the knight.', 'd3e4'],
    ['dxe4', 'Te comes el caballo.', 'You take the knight.'],
    'Bxe4',
    ['Bd6', 'Lo de siempre: defiendes {e5} y preparas el enroque.', 'As usual: you defend {e5} and prepare to castle.', 'd6e5'],
  ])
  S('fork-bb5-ng3', 3, g, 'Jaque en {b5} y se lleva el caballo: error', 'Check on {b5} and the knight runs: a mistake', 'F Nxe4 d5 Bb5+ c6', [
    ['Ng3', 'Salva el caballo, pero deja el alfil.', 'It saves the knight but leaves the bishop.'],
    ['cxb5', 'Te comes el alfil. Recuperas la pieza y te queda un peón de más.', 'You take the bishop. You have your piece back and an extra pawn.'],
  ], { mistake: 0 })
  if (more) {
    S('fork-bb3', 3, g, 'Retira el alfil a {b3}: error', 'Retreats the bishop to {b3}: a mistake', 'F Nxe4 d5', [
      ['Bb3', 'Salva una pieza y pierde la otra.', 'It saves one piece and loses the other.'],
      ['dxe4', 'Recuperas la pieza y te queda un peón de más. Eso hace una horquilla.', 'You have your piece back and an extra pawn. That is what a fork does.'],
    ], { mistake: 0 })
    S('fork-ng3', 3, g, 'Retira el caballo a {g3}: error', 'Retreats the knight to {g3}: a mistake', 'F Nxe4 d5', [
      ['Ng3', 'Salva el caballo y pierde el alfil.', 'It saves the knight and loses the bishop.'],
      ['dxc4', 'Peón de más, y los dos alfiles.', 'A pawn up, with both bishops.'],
    ], { mistake: 0 })
  }
  S('fork-bxf7', 1, g, 'Primero come en {f7} con jaque', 'Takes on {f7} with check first', 'F', [
    ['Bxf7+', 'Da el alfil para que tu rey no pueda enrocar.', 'They give the bishop so your king cannot castle.', 'f7e8'],
    ['Kxf7', 'Cómelo. Tu rey estará bien ahí.', 'Take it. Your king will be fine there.'],
    ['Nxe4', 'Recupera la pieza: material igual.', 'They win the piece back: material is level.'],
    ['d5', 'Echas al caballo y te quedas el centro. Tienes los dos alfiles.', 'You kick the knight and take the centre. You have both bishops.', 'd5e4'],
    ['Nc3', 'Vuelve, mirando a {d5}.', 'It goes back, eyeing {d5}.', 'c3d5'],
    ['c6', 'Defiendes {d5}: el centro es tuyo.', 'You defend {d5}: the centre is yours.', 'c6d5'],
  ])
  S('fork-bxf7-ng3', 2, g, 'Come en {f7} y lleva el caballo a {g3}', 'Takes on {f7}, then knight to {g3}', 'F Bxf7+ Kxf7 Nxe4 d5', [
    ['Ng3', 'Se aparta hacia tu rey.', 'It steps towards your king.'],
    ['Nc6', 'Sacas pieza y defiendes {e5}. Tu rey puede volver a {g8} cuando quiera.', 'You develop and defend {e5}. Your king can go back to {g8} at any time.', 'c6e5'],
  ])
  S('fork-bxf7-qh5', full(2), g, 'Come en {f7} y jaque en {h5}', 'Takes on {f7}, then a check on {h5}', 'F Bxf7+ Kxf7 Nxe4 d5', [
    ['Qh5+', 'Jaque, y mira a {e5}.', 'Check, with an eye on {e5}.', 'h5f7'],
    ['Kg8', 'A casa. Si la dama come en {e5}, tú te comes el caballo.', 'Home. If the queen takes on {e5}, you take the knight.', 'd5e4'],
    ['Ng3', 'Salva el caballo.', 'It saves the knight.'],
    ['Nc6', 'Defiendes {e5} y ya está: se acabaron los jaques.', 'You defend {e5} and that is it: no more checks.', 'c6e5'],
  ])
  S('fork-bxf7-qf3', full(2), g, 'Come en {f7} y jaque en {f3}', 'Takes on {f7}, then a check on {f3}', 'F Bxf7+ Kxf7 Nxe4 d5', [
    ['Qf3+', 'Jaque, con el caballo atacado.', 'Check, with the knight still hanging.', 'f3f7'],
    ['Kg8', 'La misma casilla de siempre. Su caballo sigue atacado.', 'The usual square. Their knight is still under attack.', 'd5e4'],
    ['Ng3', 'Lo salva.', 'It gets away.'],
    ['Nc6', 'Pieza nueva y {e5} defendido.', 'A new piece, and {e5} is defended.', 'c6e5'],
  ])
  if (more) {
    S('fork-bxf7-ng5', 3, g, 'Come en {f7} y jaque de caballo: error', 'Takes on {f7}, then a knight check: a mistake', 'F Bxf7+ Kxf7 Nxe4 d5', [
      ['Ng5+', 'Un jaque de más: nadie defiende ese caballo.', 'One check too many: nobody defends that knight.', 'g5f7'],
      ['Qxg5', 'Pieza limpia.', 'A clean piece.', 'g5g2'],
    ], { mistake: 0 })
    S('fork-bxf7-qh5-antes', 3, g, 'Come en {f7} y jaque antes de recuperar: error', 'Takes on {f7} and checks before taking back: a mistake', 'F Bxf7+ Kxf7', [
      ['Qh5+', 'Olvida recuperar su pieza.', 'They forget to win the piece back.', 'h5f7'],
      ['g6', 'Aquí sí: tapas echando a la dama.', 'Here it works: you block and kick the queen.', 'g6h5'],
      ['Qxe5', 'Ataca tu torre de {h8}.', 'It hits your rook on {h8}.', 'e5h8'],
      ['Nf6', 'Tapas el camino a la torre. Pieza de más.', 'You block the way to the rook. A piece up.'],
    ], { mistake: 0 })
  }
  S('fork-qh5', full(2), g, 'Contesta con la dama a {h5}', 'Answers with the queen on {h5}', 'F', [
    ['Qh5', 'Amenaza mate en {f7}, como en el mate del pastor.', 'It threatens mate on {f7}, just like the scholar’s mate.', 'h5f7'],
    ['Nd6', 'Defiendes {f7} y atacas el alfil. No comas en {c3}: sería mate.', 'You defend {f7} and hit the bishop. Do not take on {c3}: it would be mate.', 'd6c4'],
    ['Qxe5+', 'Recupera el peón con jaque.', 'They win the pawn back with check.', 'e5e8'],
    ['Qe7', 'Ofreces damas: sin ellas no hay ataque.', 'You offer queens: without them there is no attack.', 'e7e5'],
    'Qxe7+',
    ['Bxe7', 'Material igual y tu alfil ya está fuera.', 'Material is level and your bishop is already out.'],
  ])
  if (more) {
    S('fork-qh5-bb3', 3, g, 'Dama a {h5} y alfil a {b3}', 'Queen to {h5}, bishop to {b3}', 'F Qh5 Nd6', [
      ['Bb3', 'Guarda el alfil y mantiene la dama delante.', 'It saves the bishop and keeps the queen out.', 'h5e5'],
      ['Be7', 'Preparas el enroque. {e5} puede caer: lo primero es el rey.', 'You prepare to castle. {e5} may fall: the king comes first.'],
      ['Nf3', 'Otra pieza contra {e5}.', 'One more piece against {e5}.', 'f3e5'],
      ['Nc6', 'Lo defiendes sacando pieza.', 'You defend it with a new piece.', 'c6e5'],
      ['Nxe5', 'Come, y vuelve a amenazar {f7}.', 'It takes, and {f7} is under threat again.', 'h5f7'],
      ['g6', 'Echas a la dama y cierras el paso.', 'You kick the queen and shut the door.', 'g6h5'],
      'Nxc6',
      ['dxc6', 'Material igual. Su dama tiene que irse y tus alfiles salen solos.', 'Material is level. Their queen must leave, and your bishops come out easily.', 'c8h3'],
    ])
    S('fork-qh5-qxe5', 3, g, 'Dama a {h5}, alfil a {b3} y come en {e5}', 'Queen to {h5}, bishop to {b3}, then takes on {e5}', 'F Qh5 Nd6 Bb3 Be7', [
      ['Qxe5', 'Recupera el peón, pero la dama se queda en medio.', 'They win the pawn back, but the queen stays in the middle.', 'e5g7'],
      ['O-O', 'Rey a salvo, y pronto {Re8} apuntará a la dama.', 'King safe, and soon {Re8} will aim at the queen.', 'f8e8'],
    ])
  }
  S('fork-nf3', full(2), g, 'No recupera: caballo a {f3}', 'Does not take back: knight to {f3}', 'F', [
    ['Nf3', 'Ofrece un peón a cambio de sacar piezas rápido.', 'They offer a pawn for quick development.', 'f3e5'],
    ['Nxc3', 'Cambias un caballo: menos peligro.', 'You trade a knight: less danger.'],
    ['dxc3', 'Retoma y amenaza comer en {e5}.', 'They take back and threaten {e5}.', 'f3e5'],
    ['f6', 'Feo pero firme: tapa {e5} y también {g5}.', 'Ugly but solid: it guards {e5} and {g5} too.', 'f6e5'],
  ])
  if (more) {
    S('fork-d3-pronto', 3, g, 'Ataca tu caballo con {d3}: error', 'Hits your knight with {d3}: a mistake', 'F', [
      ['d3', 'Cree que el caballo se irá.', 'They expect the knight to run.', 'd3e4'],
      ['Nxc3', 'Antes de irte, te llevas el suyo.', 'Before leaving, it takes theirs.'],
      'bxc3',
      ['d5', 'Peón de más, y atacas el alfil.', 'A pawn up, and you hit the bishop.', 'd5c4'],
    ], { mistake: 0 })
    S('fork-qf3', 3, g, 'Contesta con la dama a {f3}', 'Answers with the queen on {f3}', 'F', [
      ['Qf3', 'Ataca {e4} y {f7} a la vez.', 'It hits {e4} and {f7} at once.', 'f3f7'],
      ['Nf6', 'Vuelves y tapas {f7}. Con un peón de más.', 'You go back and cover {f7}. A pawn up.'],
    ])
    S('fork-qe2', 3, g, 'Contesta con la dama a {e2}', 'Answers with the queen on {e2}', 'F', [
      ['Qe2', 'Ataca el caballo y mira a {e5}.', 'It hits the knight and eyes {e5}.', 'e2e4'],
      ['Nxc3', 'Te llevas el suyo.', 'You take theirs.'],
      ['Qxe5+', 'Recupera el peón con jaque.', 'They win the pawn back with check.', 'e5e8'],
      ['Qe7', 'Ofreces damas otra vez.', 'You offer queens once more.', 'e7e5'],
      'Qxe7+',
      ['Bxe7', 'Tu caballo caerá en {c3}, pero ya te has llevado el suyo: todo igual.', 'Your knight will fall on {c3}, but you already took theirs: all level.'],
    ])
  }
}
