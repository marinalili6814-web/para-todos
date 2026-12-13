// Pantalla 3: ¿Quieres que te lea en voz alta?
import { useEffect } from 'react'
import { useAcompanante, useTextos } from '../idioma'
import { hablar } from '../voz'
import { IconoAltavoz, IconoAltavozApagado, IconoFlechaIzquierda } from '../iconos'
import { Nota } from '../dibujos'

export default function Narracion({ acompanante, alElegir, alVolver }) {
  const a = useAcompanante(acompanante)
  const todos = useTextos()
  const t = todos.narracion

  // La pregunta se lee en voz alta una vez, por si a la persona le cuesta leer
  useEffect(() => { hablar(a.frases.preguntaVoz) }, [a])

  return (
    <>
      <button className="pildora pildora-chica" onClick={alVolver}>
        <IconoFlechaIzquierda /> {todos.volver}
      </button>

      <div className="habla">
        <span className="sticker sticker-mini" style={{ background: a.colorFondo }}>
          <img src={a.imagen} alt="" />
        </span>
        <Nota className="nota-saludo">{t.nota(a.nombre.toLowerCase())}</Nota>
      </div>

      <h1 className="titulo-grande">{t.titulo}</h1>
      <p className="bajada">{t.bajada}</p>

      <div className="acciones">
        <button className="pildora pildora-grande" onClick={() => alElegir(true)}>
          <IconoAltavoz /> {t.si}
        </button>
        <button className="pildora pildora-grande" onClick={() => alElegir(false)}>
          <IconoAltavozApagado /> {t.no}
        </button>
      </div>
    </>
  )
}
