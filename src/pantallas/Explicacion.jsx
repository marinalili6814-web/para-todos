// Pantalla 6: la explicación sencilla (o un error amable)
import { useEffect } from 'react'
import { useAcompanante, useTextos } from '../idioma'
import { hablar, callar } from '../voz'
import { Nota } from '../dibujos'
import {
  IconoAltavoz, IconoFlechaDerecha, IconoFlechaIzquierda,
  IconoCalendario, IconoMonto, IconoTelefono, IconoAlerta, IconoPin,
} from '../iconos'

const iconoPorTipo = {
  fecha: IconoCalendario,
  monto: IconoMonto,
  contacto: IconoTelefono,
  alerta: IconoAlerta,
  otro: IconoPin,
}

export default function Explicacion({ acompanante, narracion, resultado, alPasoAPaso, alCorregir }) {
  const a = useAcompanante(acompanante)
  const todos = useTextos()
  const t = todos.explicacion

  const paraLeer = resultado.ok
    ? [resultado.saludo, resultado.resumen, ...resultado.datosClave.map((d) => `${d.etiqueta}: ${d.valor}.`)].join(' ')
    : resultado.mensaje

  useEffect(() => {
    if (narracion) hablar(paraLeer)
    return callar
  }, [narracion, paraLeer])

  // Si algo salió mal: mensaje amable y volver a intentar
  if (!resultado.ok) {
    return (
      <>
        <div className="habla">
          <span className="sticker sticker-mini" style={{ background: a.colorFondo }}>
            <img src={a.imagen} alt="" />
          </span>
          <h1 className="globo">{resultado.mensaje}</h1>
        </div>
        <button className="pildora pildora-grande" onClick={alCorregir}>
          <IconoFlechaIzquierda /> {t.intentarOtraVez}
        </button>
      </>
    )
  }

  return (
    <>
      <div className="habla">
        <span className="sticker sticker-mini" style={{ background: a.colorFondo }}>
          <img src={a.imagen} alt="" />
        </span>
        <p className="globo">{resultado.saludo}</p>
        <button className="pildora pildora-chica" onClick={() => hablar(paraLeer)}>
          <IconoAltavoz /> {todos.escuchar}
        </button>
      </div>

      <Nota className="nota-saludo">{t.notaEsTu}</Nota>
      <h1 className="titulo-grande">{resultado.tipoDocumento.toLowerCase()}</h1>
      <p className="bajada resumen">{resultado.resumen}</p>

      {resultado.datosClave.length > 0 && (
        <ul className="datos-clave">
          {resultado.datosClave.map((d, i) => {
            const Icono = iconoPorTipo[d.tipo] || IconoPin
            return (
              <li key={i} className={'dato dato-' + d.tipo}>
                <span className="dato-icono"><Icono /></span>
                <span className="dato-etiqueta">{d.etiqueta}</span>
                <span className="dato-valor">{d.valor}</span>
              </li>
            )
          })}
        </ul>
      )}

      <div className="acciones fila">
        <button className="pildora pildora-grande" onClick={alPasoAPaso}>
          {t.vamosPasoAPaso} <IconoFlechaDerecha />
        </button>
        <button className="pildora" onClick={alCorregir}>
          <IconoFlechaIzquierda /> {t.cambiarTexto}
        </button>
      </div>
    </>
  )
}
