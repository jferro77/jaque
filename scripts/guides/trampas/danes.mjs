export default [
  {
    id: 'bb4-torre', title: ['El alfil que se queda mirando', 'The bishop left staring'],
    after: 'e4 e5 d4 exd4 c3 dxc3 Bc4 Bb4', bait: 'bxc3', best: 'Nxc3', cost: 15, arrow: 'd1d5',
    text: ['Echas al alfil con un peón. Casi todos lo guardan en {a5}.', 'You kick the bishop with a pawn. Almost everyone tucks it away on {a5}.'],
    fall: 'Ba5 Qd5', win: ['Amenazas mate en {f7} y el alfil de {a5} a la vez.', 'You threaten mate on {f7} and the {a5} bishop at the same time.'],
    dodge: 'Qf6 cxb4 Qxa1 Qb3', safe: ['Si se comen la torre, su dama se queda atrapada en el rincón y tú atacas.', 'If they grab the rook, their queen is stuck in the corner and you attack.'],
  },
]
