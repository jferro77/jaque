export default [
  {
    id: 'cd4-e5', title: ['El caballo que salta a {d4}', 'The knight that jumps to {d4}'],
    after: 'e4 e5 Nf3 Nc6 d4 Nf6', bait: 'd5', best: 'dxe5', cost: 0, arrow: 'c6d4',
    text: ['Echas al caballo. El centro de {d4} le llama… y deja {e5} suelto.', 'You kick the knight. The {d4} square calls it… and {e5} is left loose.'],
    fall: 'Nd4 Nxe5', win: ['Su caballo de {d4} no tiene quien lo defienda: tú sí comes gratis.', 'Their {d4} knight has nobody to defend it: you are the one taking for free.'],
    dodge: 'Ne7 Nxe5', safe: ['También te llevas {e5}: un peón de más.', 'You still take {e5}: a pawn up.'],
  },
  {
    id: 'ac5-dama', title: ['Defender el caballo de {e4}', 'Saving the {e4} knight'],
    after: 'e4 e5 Nf3 Nc6 d4 Nf6 dxe5 Nxe4', bait: 'Bc4', best: 'Qd5', cost: 20, arrow: 'd1d5',
    text: ['Dejas que ataquen {f2} con el alfil. Tu dama llega antes.', 'You let their bishop hit {f2}. Your queen gets there first.'],
    fall: 'Bc5 Qd5', win: ['Mate en {f7} y caballo de {e4} a la vez: algo cae.', 'Mate on {f7} and the {e4} knight at once: something falls.'],
    dodge: 'd6 Bxf7+ Kxf7 Qd5+', safe: ['Otro jaque doble te devuelve el caballo y mandas tú.', 'Another double hit wins the knight back and you are in charge.'],
  },
  {
    id: 'f6-dh5', title: ['El peón de {f6} no defiende', 'The {f6} pawn does not defend'],
    after: 'e4 e5 Nf3 Nc6 d4 f6', bait: 'dxe5', best: 'Bc4', cost: 10, arrow: 'c6e5',
    text: ['Cambias en el centro. Comer con el caballo parece lo más natural.', 'You trade in the centre. Taking with the knight looks most natural.'],
    fall: 'Nxe5 Nxe5 fxe5 Qh5+ g6 Qxe5+', win: ['El jaque llega por la diagonal abierta y te llevas el peón y la torre de {h8}.', 'The check comes through the open diagonal and you win the pawn and the {h8} rook.'],
    dodge: 'fxe5 Bc4', safe: ['Su rey ya no puede enrocar tranquilo. Sigues mejor.', 'Their king can no longer castle in peace. You are still better.'],
  },
]
