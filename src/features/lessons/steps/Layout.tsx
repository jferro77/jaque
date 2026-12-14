/**
 * Tablero a la izquierda (arriba en móvil) y el texto del paso al lado.
 * En móvil el tablero se queda fijo bajo la cabecera (M-13): los bocadillos hablan de casillas y no deben
 * empujarlo fuera de la vista. Se limita su alto para que quede sitio para el texto.
 */
export default function Layout({ board, children }: { board?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,520px)_1fr]">
      {board ? (
        <div className="sticky top-[calc(3.25rem+env(safe-area-inset-top))] z-10 -mx-4 bg-gray-900 px-4 pb-2 pt-1 sm:-mx-6 sm:px-6 md:static md:mx-0 md:bg-transparent md:p-0">
          <div className="mx-auto w-full max-w-[min(100%,38dvh)] md:max-w-none" data-testid="lesson-board">
            {board}
          </div>
        </div>
      ) : (
        <div />
      )}
      <div className="space-y-4 md:pt-1">{children}</div>
    </div>
  )
}
