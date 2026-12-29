const B = 'e4 e5 d4 exd4 c3 d5 exd5 Qxd5 cxd4 Nc6'
export default [
  {
    id: 'dxd4-jaque', title: ['El peón de {d4} está servido', 'The {d4} pawn is on a plate'], theirs: true,
    after: `${B} Nf3 Bg4 Be2 Bb4+ Nc3 Bxf3`, bait: 'Bxf3', arrow: 'd5d4',
    text: ['Atacan tu dama y {d4} parece suelto. Antes, mira quién da jaque.', 'Your queen is hit and {d4} looks loose. First check who can give check.'],
    fall: 'Qxd4 Bxc6+ bxc6 Qxd4', win: ['El alfil da jaque y su dama se come la tuya.', 'The bishop checks and their queen takes yours.'],
    dodge: 'Qc4 Qb3 Qxb3 axb3 Nge7', safe: ['La dama impide el enroque y luego se cambia: posición cómoda.', 'The queen stops them castling and then comes off: a comfortable position.'],
  },
]
