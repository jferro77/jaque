export default [
  {
    id: 'rey-paseo', title: ['El rey sale de paseo', 'The king goes for a walk'],
    after: 'e4 e5 f4 exf4 d4', bait: 'd5', best: 'Qh4+', cost: 15, arrow: 'd8h4',
    text: ['Invitas a cerrar el centro con {e5}. Justo entonces llega el jaque.', 'You invite them to close the centre with {e5}. That is when the check comes.'],
    fall: 'e5 Qh4+ Kd2 Nc6', win: ['Su rey tapa a todas sus piezas y tú conservas el peón de {f4}.', 'Their king blocks all their own pieces and you keep the {f4} pawn.'],
    dodge: 'exd5 Qh4+ Kd2 Nf6', safe: ['El jaque funciona igual: su rey se queda en medio y desarrollas deprisa.', 'The check still works: their king is stuck in the middle and you develop fast.'],
  },
]
