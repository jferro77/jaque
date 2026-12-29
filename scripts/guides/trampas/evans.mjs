export default [
  {
    id: 'ae7-dd5', title: ['El peón de {c3} envenenado', 'The poisoned {c3} pawn'],
    after: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Be7 d4 exd4', bait: 'O-O', best: 'cxd4', cost: 60, arrow: 'd4c3',
    text: ['Otro peón de regalo. Si se lo comen, tu dama entra por {d5}.', 'Another free pawn. If they take it, your queen comes in on {d5}.'],
    fall: 'dxc3 Qd5', win: ['Mate en {f7} a la vista: solo lo paran entregando una pieza.', 'Mate on {f7} is coming: they can only stop it by giving up a piece.'],
    dodge: 'Nf6 Re1', safe: ['Tienes dos peones menos y todas las piezas listas: ataca.', 'You are down pawns with every piece ready: attack.'],
  },
]
