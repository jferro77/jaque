import { useState } from 'react'
import { CoachText } from '../visual'

/** Paso «explain»: explicación a bocadillos: los botones de paso salen cuando ya se ha leído todo (un solo botón cada vez). */
export default function Explain({ text, onDone, footer }: { text: string; onDone: () => void; footer: React.ReactNode }) {
  const [all, setAll] = useState(false)
  return (
    <>
      <CoachText
        text={text}
        onAllShown={() => {
          setAll(true)
          onDone()
        }}
      />
      {all && footer}
    </>
  )
}
