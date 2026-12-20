// «Adivina la jugada del maestro» en inglés (NEW-010): id de la partida de src/content/masters.json → apodo, nombres
// que cambian y la idea de cada momento clave. El validador (`npm run validate:content`) comprueba que está completo.
import type { MasterTranslation } from '../../lib/masters.ts'

const masters: MasterTranslation = {
  'morphy-opera-1858': {
    name: 'The Opera Game',
    black: 'Duke of Brunswick and Count Isouard',
    place: 'Paris',
    keys: {
      '7.Qb3': 'Queen and bishop hit f7 and b7 at the same time: two targets with one move.',
      '9.Bg5': 'One more piece joins in. The f6 knight is pinned and Black still has pieces at home.',
      '10.Nxb5': 'A knight for two pawns and an open diagonal towards the king, still stuck in the centre.',
      '12.O-O-O': 'Castling long puts the rook straight onto the d-file, right where the pin is.',
      '13.Rxd7': 'Giving up the exchange to remove a defender. Every piece that falls leaves the king more alone.',
      '16.Qb8+': 'Queen sacrifice! It drags the knight away from d7 and frees the d-file for the rook.',
      '17.Rd8#': 'Mate with the last two pieces: rook and bishop. Quick development and open files.',
    },
  },
  'reti-tartakower-1910': {
    name: 'A Caro-Kann trap',
    place: 'Vienna',
    keys: {
      '7.Bd2': 'Blocking the check while developing a piece. This bishop will have the last word.',
      '8.O-O-O': 'The rook lands on d1, behind the queen on d3. The e4 knight looks like a gift…',
      '9.Qd8+': 'The queen is given away! The king must take it and ends up on the rook’s file.',
      '10.Bg5+': 'Double check: bishop and rook at once. The king can only move.',
      '11.Bd8#': 'The bishop closes the last exit. Mate in the centre with barely three pieces.',
    },
  },
  'lasker-thomas-1912': {
    name: 'The king hunt',
    place: 'London',
    keys: {
      '11.Qxh7+': 'The queen for a pawn! In return the king leaves its shelter and can never go back.',
      '12.Nxf6+': 'Double check: knight and bishop. The king has to step towards White’s camp.',
      '13.Neg4+': 'Each check pushes the king one rank further. No time to defend.',
      '14.h4+': 'Even the pawns give check: the black king is surrounded by White’s pieces.',
      '15.g3+': 'The net tightens: the king has fewer and fewer squares.',
      '17.Rh2+': 'The rook joins in from its home square: the king reaches the first rank.',
      '18.Kd2#': 'Mate with a king move! It uncovers the a1 rook. The black king crossed the whole board.',
    },
  },
  'anderssen-dufresne-1852': {
    name: 'The Evergreen Game',
    place: 'Berlin',
    keys: {
      '12.Qxb5': 'The pawn falls and the queen still watches the centre. The black king hasn’t castled yet.',
      '15.Ne4': 'Every white piece points at the kingside: the knight is heading for f6.',
      '16.Bxd3': 'The bishop wins the pawn back and looks at the king again. One more attacker.',
      '20.Rxe7+': 'The rook is given so the c6 knight leaves its defensive post. See the mate, not the material.',
      '21.Qxd7+': 'Queen for a pawn! The king must take and is left to the mercy of the two bishops.',
      '22.Bf5+': 'Double check with the bishop and the d1 rook: the king can neither block nor capture.',
      '24.Bxe7#': 'Mate by the two bishops. Black had more material, but no piece was defending.',
    },
  },
  'anderssen-kieseritzky-1851': {
    name: 'The Immortal Game',
    place: 'London',
    keys: {
      '12.h4': 'The pawns chase the queen: every move with a threat gains time for development.',
      '13.h5': 'The black queen still has no quiet square. White keeps pushing.',
      '14.Qf3': 'It prepares the capture on f4 hitting the queen, which is running out of squares. The black knight retreats to g8 to free f6.',
      '15.Bxf4': 'Wins the pawn back and develops the bishop with an attack on the queen.',
      '21.Nxg7+': 'Two rooks down, the knight opens fire: the king has to run to d8.',
      '22.Qf6+': 'The queen is given to deflect the g8 knight. The e7 square is now free.',
      '23.Be7#': 'Mate with three minor pieces. Activity mattered, not material.',
    },
  },
  'paulsen-morphy-1857': {
    name: 'Morphy’s queen sacrifice',
    place: 'New York',
    keys: {
      '12...Qd3': 'The queen plants itself on d3: the d-pawn can’t advance and the c1 bishop can’t get out.',
      '13...Bb6': 'The bishop retreats without leaving its diagonal: it still aims at f2.',
      '17...Qxf3': 'The queen for the bishop! White’s castled king loses its defenders and the rooks come in.',
      '18...Rg6+': 'The rook takes the newly opened g-file: the white king is stuck in the corner.',
      '19...Bh3': 'It threatens a check on g2 that weaves a mating net. The white king has no air.',
      '20...Bg2+': 'The bishop’s checks pick up pawns without giving White time to defend.',
      '24...Bxf2': 'The other bishop joins with a mating threat: the white queen has to come back to defend.',
    },
  },
  'rotlewi-rubinstein-1907': {
    name: 'Rubinstein’s Immortal',
    keys: {
      '15...Ne5': 'The knight clears the long diagonal for the b7 bishop and trades itself for the f3 knight, a defender of the white king.',
      '19...Bb6+': 'The bishop settles on the white king’s diagonal with check: it will stay there.',
      '20...Ng4': 'The knight jumps towards h2. More and more black pieces aim at the king.',
      '21...Qh4': 'Threatens mate on h2. White must weaken the castled position with g3.',
      '22...Rxc3': 'Leaves the queen hanging! The rook removes the knight that defended the e4 bishop.',
      '23...Rd2': 'The other rook deflects the white queen. Both bishops now aim at the king together.',
    },
  },
  'bernstein-capablanca-1914': {
    name: 'The queen that lands on b2',
    place: 'Moscow',
    keys: {
      '17...Bb4': 'The bishop presses the c3 knight, which guards the centre and the c-pawn’s advance.',
      '19...dxc4': 'Now the c4 pawn is passed: isolated, yes, but backed by every black piece.',
      '20...Bxc3': 'Trading off the blocker so the black knight can reach d5.',
      '21...Nd5': 'From d5 the knight watches c3 and supports the passed pawn’s advance.',
      '22...c3': 'The passed pawn advances and ties White’s pieces to defending it.',
      '27...Nxc3': 'A trade that looks routine… but it sets up a surprise on White’s back rank.',
      '29...Qb2': 'The queen is offered on b2! It hits the queen and the rook, and taking it opens White’s back rank.',
    },
  },
  'steinitz-bardeleben-1895': {
    name: 'The rook nobody can touch',
    keys: {
      '14.Re1': 'The rook on the e-file pins the e7 knight to the king, which is still in the centre.',
      '17.d5': 'Giving up the isolated pawn opens the centre and frees d4 for the knight.',
      '18.Nd4': 'The knight heads for e6, the weak square left by the f6 pawn.',
      '19.Ne6': 'A knight on e6 is a thorn: it watches c7, d8, f8 and g7.',
      '20.Qg4': 'Leaves the c1 rook hanging! It hits g7 and Black has no time to grab the rook.',
      '22.Rxe7+': 'The rook reaches the seventh and can’t be touched: if it is taken, White’s checks win everything.',
      '23.Rf7+': 'The rook chases the king along the seventh rank. White can repeat and pick the moment.',
    },
  },
  'levitsky-marshall-1912': {
    name: 'The shower of gold',
    keys: {
      '10...Bxc5': 'Winning the pawn back with the bishop aimed at f2. The isolated d5 pawn gives the pieces play.',
      '12...Qd6': 'The queen eyes h2 and connects the rooks. The f-file, opened by the trade, will be key.',
      '15...Rxf6': 'Recapturing with the rook: it is already on the f-file, ready to attack.',
      '19...Nd4': 'The knight jumps to the centre with threats. The rook taking on d5 doesn’t matter.',
      '20...Ref8': 'Doubling rooks on the f-file: f2 is under fire.',
      '21...Rh6': 'The rook switches files to hit the queen and the h3 bishop.',
      '23...Qg3': 'The queen is offered on g3! However it is taken, it costs mate or material.',
    },
  },
}

export default masters
