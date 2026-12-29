export default [
  {
    id: 'cc6-e5', title: ['El peón que te quita el centro', 'The pawn that takes your centre'], theirs: true,
    after: 'e4 e5 Nc3 Nf6', bait: 'f4', arrow: 'f4e5',
    text: ['Atacan {e5} y defenderlo con {Nc6} parece lógico.', 'They hit {e5} and defending it with {Nc6} seems logical.'],
    fall: 'Nc6 fxe5 Nxe5 d4', win: ['Te echan los dos caballos a empujones y se quedan el centro.', 'They push both your knights around and own the centre.'],
    dodge: 'd5 fxe5 Nxe4', safe: ['Contestas en el centro y tu caballo se planta en {e4}.', 'You hit back in the centre and your knight lands on {e4}.'],
  },
]
