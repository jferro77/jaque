

/** Tablero a la izquierda (arriba en móvil) y el texto del paso al lado. */
export default function Layout({ board, children }: { board?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,520px)_1fr]">
      {board ?? <div />}
      <div className="space-y-4 md:pt-1">{children}</div>
    </div>
  )
}
