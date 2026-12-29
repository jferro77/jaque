// Lo que te pueden jugar con 1.e4 e5 antes de llegar a la Italiana: la primera respuesta, igual en las dos guías de negras (Dos Caballos y Giuoco Piano).
export function beforeItalian(api, g) {
  const { S } = api
  S('a-bb5', 1, g, 'La Española: {Bb5}', 'The Ruy Lopez: {Bb5}', 'e4 e5 Nf3 Nc6', [
    ['Bb5', 'La Española: ataca al caballo que defiende {e5}.', 'The Ruy Lopez: it hits the knight that defends {e5}.', 'b5c6'],
    ['a6', 'Le preguntas: ¿cambias o te vas?', 'You ask: trade or leave?', 'a6b5'],
    ['Ba4', 'Se queda mirando al caballo.', 'It keeps an eye on the knight.', 'a4c6'],
    ['Nf6', 'Sacas pieza y atacas {e4}. {b5} lo echará cuando quieras.', 'You develop and hit {e4}. {b5} will kick it whenever you like.', 'f6e4'],
  ], { also: { 'e4 e5 Nf3 Nc6 Bb5': ['Nf6'] } })
  S('a-bb5-bxc6', 2, g, 'La Española y cambia en {c6}', 'The Ruy Lopez, trading on {c6}', 'e4 e5 Nf3 Nc6 Bb5 a6', [
    ['Bxc6', 'Te da el alfil por el caballo.', 'They give the bishop for the knight.'],
    ['dxc6', 'Con el peón d: abres paso a tu alfil y a tu dama. {e5} no se pierde: {Qd4} lo recupera.', 'With the d-pawn: you open the way for bishop and queen. {e5} is not lost: {Qd4} wins it back.', 'd8d4'],
  ])
  beforeSpanish(api, g)
}

// Lo mismo sin la Española: lo usa también la Berlinesa. `scotch` sigue la Escocesa un poco más.
export function beforeSpanish({ S }, g, scotch = false) {
  S('a-d4', 1, g, 'La Escocesa: {d4}', 'The Scotch: {d4}', 'e4 e5 Nf3 Nc6', [
    ['d4', 'La Escocesa: abre el centro.', 'The Scotch: they open the centre.', 'd4e5'],
    ['exd4', 'Tomas.', 'You take.'],
    ['Nxd4', 'Retoma.', 'They take back.', 'd4c6'],
    ['Nf6', 'Sacas pieza y atacas {e4}.', 'You develop and hit {e4}.', 'f6e4'],
    ...(scotch
      ? [
          ['Nc3', 'Defiende {e4}.', 'It defends {e4}.', 'c3e4'],
          ['Bb4', 'Clavas al defensor.', 'You pin the defender.', 'b4c3'],
        ]
      : []),
  ])
  S('a-d4-bc4', 2, g, '{d4} y deja el peón: {Bc4}', '{d4} and leaves the pawn: {Bc4}', 'e4 e5 Nf3 Nc6 d4 exd4', [
    ['Bc4', 'El gambito escocés: no recupera el peón todavía.', 'The Scotch Gambit: they do not take the pawn back yet.', 'c4f7'],
    ['Nf6', 'La misma jugada: atacas {e4}.', 'The same move: you hit {e4}.', 'f6e4'],
  ])
  S('a-d4-ng5', 3, g, '{d4} y salta a {g5}: error', '{d4} and a jump to {g5}: a mistake', 'e4 e5 Nf3 Nc6 d4 exd4', [
    ['Ng5', 'Va a por {f7} sin haber sacado el alfil.', 'They go for {f7} before bringing the bishop.', 'g5f7'],
    ['d5', 'Atacas en el centro y destapas tu alfil: el caballo de {g5} está solo.', 'You strike in the centre and open your bishop: the {g5} knight is on its own.', 'd5e4'],
  ], { mistake: 0 })
  S('a-nc3', 1, g, 'Los Cuatro Caballos: {Nc3}', 'The Four Knights: {Nc3}', 'e4 e5 Nf3 Nc6', [
    ['Nc3', 'Los Cuatro Caballos: defiende {e4}.', 'The Four Knights: it defends {e4}.', 'c3e4'],
    ['Nf6', 'Haces lo mismo. Sigue en «Contra la Vienesa».', 'You do the same. It goes on in “Against the Vienna Game”.', 'f6e4'],
  ])
  S('a-c3', 2, g, 'La Ponziani: {c3}', 'The Ponziani: {c3}', 'e4 e5 Nf3 Nc6', [
    ['c3', 'Prepara {d4}, pero nadie defiende {e4}.', 'They prepare {d4}, but nobody defends {e4}.', 'c3d4'],
    ['Nf6', 'Atacas {e4} enseguida.', 'You hit {e4} at once.', 'f6e4'],
  ])
  S('a-2bc4', 1, g, 'El alfil antes que el caballo', 'The bishop before the knight', 'e4 e5', [
    ['Bc4', 'La apertura del Alfil. Muchas veces acaba igual que la Italiana.', 'The Bishop’s Opening. It often ends up just like the Italian.', 'c4f7'],
    ['Nf6', 'Atacas {e4}. Sigue en «Contra la apertura del Alfil».', 'You hit {e4}. It goes on in “Against the Bishop’s Opening”.', 'f6e4'],
  ])
  S('a-2nc3', 1, g, 'La Vienesa: {Nc3}', 'The Vienna: {Nc3}', 'e4 e5', [
    ['Nc3', 'La Vienesa.', 'The Vienna Game.', 'c3e4'],
    ['Nf6', 'Tu caballo sale igual. Sigue en «Contra la Vienesa».', 'Your knight comes out all the same. It goes on in “Against the Vienna Game”.', 'f6e4'],
  ])
  S('a-2d4', 1, g, 'Abre el centro ya: {d4}', 'Opens the centre at once: {d4}', 'e4 e5', [
    ['d4', 'Abre el centro antes de sacar piezas.', 'They open the centre before developing.', 'd4e5'],
    ['exd4', 'Tomas. Si pone {c3}, es el gambito danés: tienes su defensa.', 'You take. If they play {c3}, it is the Danish Gambit: you have its defence.'],
  ])
  S('a-2f4', 1, g, 'El gambito de Rey: {f4}', 'The King’s Gambit: {f4}', 'e4 e5', [
    ['f4', 'El gambito de Rey: te ofrece un peón.', 'The King’s Gambit: they offer you a pawn.', 'f4e5'],
    ['exf4', 'Tomas. Sigue en «Contra el gambito de Rey».', 'You take. It goes on in “Against the King’s Gambit”.'],
  ])
}
