const NAMES: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

/** Tablero estático y ligero (sin chessground) para miniaturas: solo dibuja la posición del FEN. */
export default function MiniBoard({ fen, orientation = 'white', size = 96, className = '' }: { fen: string; orientation?: 'white' | 'black'; size?: number; className?: string }) {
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
  return (
    <div className={`cg-wrap mini-board shrink-0 ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      {/* <piece> no es una etiqueta HTML conocida (React avisa): se escribe como marcado; las clases salen de NAMES. */}
      <cg-board
        dangerouslySetInnerHTML={{
          __html: pieces.map((p) => `<piece class="${p.cls}" style="transform:translate(${p.x * 100}%,${p.y * 100}%)"></piece>`).join(''),
        }}
      />
    </div>
  )
}
