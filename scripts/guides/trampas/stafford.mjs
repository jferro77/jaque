const B = 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6'
export default [
  {
    id: 'cxf2-dama', title: ['El caballo en {f2}', 'The knight on {f2}'],
    after: `${B} Nc3 Bc5 Bc4 Ng4 O-O Qh4 h3`, bait: 'Nxf2', best: 'Bxf2+', cost: 25, arrow: 'd1f3',
    text: ['Entras con el caballo y atacas su dama. Moverla parece lo único que importa.', 'Your knight breaks in and hits the queen. Moving her seems to be all that matters.'],
    fall: 'Qf3 Nxh3+ Kh1 Nf2+ Kg1 Qh1#', win: ['Jaque doble tras jaque doble, y mate en el rincón.', 'Double check after double check, and mate in the corner.'],
    dodge: 'Bxf7+ Kf8 Qh5 Nxe4+', safe: ['Si defienden bien, quedas peor… como en todo el Stafford, pero sigues atacando.', 'If they defend well you are worse… as always in the Stafford, but still attacking.'],
  },
]
