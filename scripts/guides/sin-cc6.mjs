// Con blancas, 1.e4 e5 2.Cf3 sin 2…Cc6: la Philidor ({d6}) y la Petrov ({Nf6}), igual en la Italiana y en la Escocesa.
export function withoutNc6({ S }, g) {
  S('no-d6', 1, g, 'Segunda jugada: {d6}', 'Second move: {d6}', 'e4 e5 Nf3', [
    ['d6', 'Sólido, pero pasivo.', 'Solid, but passive.', 'd6e5'],
    ['d4', 'La misma regla de siempre: al centro.', 'The same rule as always: go for the centre.', 'd4e5'],
    ['exd4', 'Cambia.', 'They trade.'],
    ['Nxd4', 'Retomas en el centro.', 'You take back in the centre.', 'd4f5'],
    'Nf6',
    ['Nc3', 'Defiendes {e4} sacando pieza.', 'You defend {e4} and develop.', 'c3e4'],
  ])
  S('no-d6-bg4', 2, g, 'Segunda jugada {d6} y clava con {Bg4}: error', 'Second move {d6}, then {Bg4}: a mistake', 'e4 e5 Nf3 d6 d4', [
    ['Bg4', 'Clava el caballo para defender {e5} de lejos.', 'They pin the knight to protect {e5} from afar.', 'g4f3'],
    ['dxe5', 'Tomas: si retoma, cambiáis damas y cae {e5}.', 'You take: if they take back, queens come off and {e5} falls.', 'e5d6'],
    ['Bxf3', 'Tiene que cambiar.', 'They have to trade.'],
    ['Qxf3', 'La dama retoma.', 'The queen takes back.'],
    'dxe5',
    ['Bc4', 'Dama y alfil contra {f7}: amenazas mate.', 'Queen and bishop against {f7}: you threaten mate.', 'c4f7'],
  ], { mistake: 0 })
  S('no-petrov', 1, g, 'La Petrov: {Nf6}', 'The Petrov: {Nf6}', 'e4 e5 Nf3', [
    ['Nf6', 'La defensa Petrov: ataca {e4} en vez de defender.', 'The Petrov Defence: it attacks {e4} instead of defending.', 'f6e4'],
    ['Nxe5', 'Comes el peón.', 'You take the pawn.', 'e5f7'],
    ['d6', 'Echa al caballo antes de comer.', 'They kick the knight before taking.', 'd6e5'],
    ['Nf3', 'Vuelves a casa.', 'You go back home.'],
    'Nxe4',
    ['d4', 'Tu peón al centro. Después, {Bd3} y enroque.', 'Your pawn takes the centre. Next, {Bd3} and castling.'],
  ])
  S('no-petrov-nxe4', 2, g, 'La Petrov y come enseguida', 'The Petrov, taking at once', 'e4 e5 Nf3 Nf6 Nxe5', [
    ['Nxe4', 'Come sin echar antes a tu caballo.', 'They take without kicking your knight first.', 'e4f2'],
    ['Qe2', 'Atacas el caballo. Si se va, {Nc6+} destapa un jaque y cae su dama.', 'You hit the knight. If it leaves, {Nc6+} uncovers a check and wins the queen.', 'e2e4'],
  ])
}

// La Petrov que más se ve entre aficionados: el Gambito Stafford.
export function againstStafford({ S }, g) {
  S('no-stafford', 2, g, 'La Petrov y el Gambito Stafford', 'The Petrov and the Stafford Gambit', 'e4 e5 Nf3 Nf6 Nxe5', [
    ['Nc6', 'El Gambito Stafford: ofrece un peón a cambio de trampas.', 'The Stafford Gambit: a pawn in exchange for traps.', 'c6e5'],
    ['Nxc6', 'Acepta: cambias caballos y te quedas el peón.', 'Accept: you trade knights and keep the pawn.', 'c6d8'],
    ['dxc6', 'Abre paso a sus piezas.', 'It opens the way for their pieces.', 'c6d5'],
    ['d3', 'Defiendes {e4} y no abres nada. La guía contra el Stafford te enseña el resto.', 'You defend {e4} and open nothing. The guide against the Stafford shows you the rest.', 'd3e4'],
  ])
}
