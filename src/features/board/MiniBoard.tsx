const NAMES: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

/** Tablero estático y ligero (sin chessground) para miniaturas: solo dibuja la posición del FEN. */
export default function MiniBoard({ fen, orientation = 'white', size = 96, className = '', marks = [] }: { fen: string; orientation?: 'white' | 'black'; size?: number; className?: string; /** Casillas resaltadas («e4»). */ marks?: string[] }) {
  const pieces: { cls: string; x: number; y: number }[] = []
  fen
    .split(' ')[0]
    .split('/')
    .forEach((row, r) => {
      let f = 0
      for (const ch of row) {
        if (/\d/.test(ch)) f += Number(ch)
        else {
          const x = orientation === 'white' ? f : 7 - f
          const y = orientation === 'white' ? r : 7 - r
          pieces.push({ cls: `${NAMES[ch.toLowerCase()]} ${ch === ch.toUpperCase() ? 'white' : 'black'}`, x, y })
          f++
        }
      }
    })
  const squares = marks.map((sq) => {
    const f = sq.charCodeAt(0) - 97
    const r = 8 - Number(sq[1])
    return `<i style="left:${(orientation === 'white' ? f : 7 - f) * 12.5}%;top:${(orientation === 'white' ? r : 7 - r) * 12.5}%"></i>`
  })
  return (
    <div className={`cg-wrap mini-board shrink-0 ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      {/* <piece> no es una etiqueta HTML conocida (React avisa): se escribe como marcado; las clases salen de NAMES. */}
      <cg-board
        dangerouslySetInnerHTML={{
          __html: squares.join('') + pieces.map((p) => `<piece class="${p.cls}" style="transform:translate(${p.x * 100}%,${p.y * 100}%)"></piece>`).join(''),
        }}
      />
    </div>
  )
}
