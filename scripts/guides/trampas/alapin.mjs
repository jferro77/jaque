const B = 'e4 c5 c3 Nc6 d4 cxd4 cxd4 d5 exd5 Qxd5 Nf3 Bg4'
export default [
  {
    id: 'cc3-d5', title: ['Echa a la dama… y avanza', 'Kick the queen… and push'],
    after: B, bait: 'Nc3', best: 'Be2', cost: 0, arrow: 'c3d5',
    text: ['Atacas a la dama y dejas {f3} sin arreglar. Lo natural es llevarla a casa.', 'You hit the queen and leave {f3} loose. Taking her home is the natural reply.'],
    fall: 'Qd8 d5 Ne5 Nxe5 Bxd1 Bb5+ Qd7 Bxd7+', win: ['Si el caballo salta a {e5}, entregas la dama con jaque y sales con una pieza de más.', 'If the knight jumps to {e5}, you give up your queen with check to follow and come out a piece ahead.'],
    dodge: 'Bxf3 gxf3 Qxd4 Qxd4 Nxd4 Nb5', safe: ['Cambiáis damas y tu caballo salta a {b5}: hay juego de sobra.', 'Queens come off and your knight jumps to {b5}: plenty of play.'],
  },
  {
    id: 'jaque-b5', title: ['El peón de {d4} cuesta la dama', 'The {d4} pawn costs a queen'],
    after: 'e4 c5 c3 e6 d4 d5 e5 Nc6 Nf3 cxd4 cxd4 Qb6', bait: 'Bd3', best: 'a3', cost: 75, arrow: 'b6d4',
    text: ['Dejas {d4} atacado dos veces y defendido una. Pero el alfil esconde un jaque.', 'You leave {d4} attacked twice and defended once. But the bishop hides a check.'],
    fall: 'Nxd4 Nxd4 Qxd4 Bb5+', win: ['Jaque a la descubierta: tu dama se come la suya.', 'Discovered check: your queen takes theirs.'],
    dodge: 'Bd7 Be2', safe: ['Ahora sí amenaza {d4}: retiras el alfil y sigues bien.', 'Now {d4} really is hanging: drop the bishop back and you are fine.'],
  },
]
