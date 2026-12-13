// Pantalla 3: ¿Quieres que te lea en voz alta?
import { useEffect } from 'react'
import { acompanantes } from '../acompanantes'
import { hablar } from '../voz'
import { IconoAltavoz, IconoAltavozApagado, IconoFlechaIzquierda } from '../iconos'
import { Nota } from '../dibujos'

export default function Narracion({ acompanante, alElegir, alVolver }) {
  const a = acompanantes[acompanante]

  // La pregunta se lee en voz alta una vez, por si a la persona le cuesta leer
  useEffect(() => { hablar(a.frases.preguntaVoz) }, [a])

  return (
    <>
      <button className="pildora pildora-chica" onClick={alVolver}>
        <IconoFlechaIzquierda /> Volver
      </button>

      <div className="habla">
        <span className="sticker sticker-mini" style={{ background: a.colorFondo }}>
          <img src={a.imagen} alt="" />
        </span>
        <Nota className="nota-saludo">{a.nombre.toLowerCase()} pregunta,</Nota>
      </div>

      <h1 className="titulo-grande">¿quieres que te lea en voz alta?</h1>
      <p className="bajada">Puedes cambiarlo cuando quieras con el botón de arriba.</p>

      <div className="acciones">
        <button className="pildora pildora-grande" onClick={() => alElegir(true)}>
          <IconoAltavoz /> Sí, léeme en voz alta
        </button>
        <button className="pildora pildora-grande" onClick={() => alElegir(false)}>
          <IconoAltavozApagado /> No, prefiero leer
        </button>
      </div>
    </>
  )
}
