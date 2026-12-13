// Pantalla 5: el acompañante "lee" con calma mientras la IA responde
import { useEffect } from 'react'
import { acompanantes } from '../acompanantes'
import { hablar } from '../voz'

export default function Pensando({ acompanante, narracion }) {
  const a = acompanantes[acompanante]
  useEffect(() => { if (narracion) hablar(a.frases.espera) }, [a, narracion])

  return (
    <div className="pensando" role="status" aria-live="polite">
      <span className="sticker sticker-pensando" style={{ background: a.colorFondo }}>
        <img src={a.imagen} alt="" />
      </span>
      <h1 className="titulo-grande">{a.frases.espera}</h1>
      <div className="puntitos" aria-hidden="true"><span /><span /><span /></div>
    </div>
  )
}
