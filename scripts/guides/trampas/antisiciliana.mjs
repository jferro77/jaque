export default [
  {
    id: 'clavar-dama', title: ['La dama clavada', 'The pinned queen'],
    after: 'e4 c5 d4 cxd4 Qxd4 Nc6 Qc3', bait: 'e5', best: 'Nf6', cost: 35, arrow: 'f8b4',
    text: ['Parece que solo ocupas el centro. En realidad abres la diagonal del alfil hacia su dama.', 'It looks like a simple centre grab. In fact you open your bishop’s diagonal towards their queen.'],
    fall: 'Nf3 Bb4', win: ['La dama está clavada delante del rey: cae por un alfil.', 'The queen is pinned to the king: she falls for a bishop.'],
    dodge: 'Qg3 Nf6', safe: ['Si aparta la dama, desarrollas con más centro.', 'If the queen steps away, you develop with more of the centre.'],
  },
  {
    id: 'f4-e5', title: ['El peón que abre {h4}', 'The pawn that opens {h4}'],
    after: 'e4 c5 f4', bait: 'e5', best: 'd5', cost: 35, arrow: 'd8h4',
    text: ['Ofreces un peón. Con {f4} jugado, a su rey le falta la puerta.', 'You offer a pawn. With {f4} played, their king has lost its front door.'],
    fall: 'fxe5 Qh4+ Ke2 Qxe4+', win: ['Jaque, el rey sale a pasear y tú recuperas el peón con otro jaque.', 'Check, the king goes for a walk and you regain the pawn with another check.'],
    dodge: 'Nf3 exf4', safe: ['Te quedas con el peón de {f4} y la partida sigue igualada.', 'You take on {f4} and the game stays level.'],
  },
]
