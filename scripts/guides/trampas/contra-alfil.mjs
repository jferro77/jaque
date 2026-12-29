export default [
  {
    id: 'cf3-d5', title: ['Come tú también', 'Take one yourself'],
    after: 'e4 e5 Bc4 Nf6 Nf3 Nxe4 Nxe5', bait: 'd5', best: 'd5', cost: 0, arrow: 'e5f7',
    text: ['Atacas al alfil y dejas que su caballo entre en {f7}. Parece que gana él.', 'You hit the bishop and let their knight into {f7}. It looks good for them.'],
    fall: 'Nxf7 Qe7', win: ['Tu dama descubre un ataque en la columna del rey: se queda sin tiempo para la torre.', 'Your queen lines up with their king: there is no time to enjoy the rook.'],
    dodge: 'Be2 Bd6', safe: ['Tienes el centro y piezas activas.', 'You have the centre and active pieces.'],
  },
  {
    id: 'cf3-e5', title: ['Copiar el alfil', 'Copying the bishop'], theirs: true,
    after: 'e4 e5 Bc4 Nf6', bait: 'Nf3', arrow: 'f3e5',
    text: ['No defienden {e4}… pero tú tampoco has defendido {e5}.', 'They do not defend {e4}… but you have not defended {e5} either.'],
    fall: 'Bc5 Nxe5', win: ['Pierdes el peón, y {f7} queda en el aire.', 'You lose the pawn, and {f7} is left hanging.'],
    dodge: 'Nc6 d3 Bc5', safe: ['Defiendes {e5} con el caballo y todo queda en orden.', 'You defend {e5} with the knight and all is in order.'],
  },
]
