import 'react'

// Elementos propios de chessground usados por las miniaturas del tablero (MiniBoard).
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'cg-board': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>
    }
  }
}
