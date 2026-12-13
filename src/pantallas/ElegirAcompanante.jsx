// Pantalla 2: Elige tu acompañante
import { useState } from 'react'
import { acompanantes } from '../acompanantes'
import { IconoFlechaIzquierda, IconoCheck, IconoFlechaDerecha } from '../iconos'
import { FlechaMano, Nota } from '../dibujos'

export default function ElegirAcompanante({ elegidoAntes, alConfirmar, alVolver }) {
  const [elegido, setElegido] = useState(elegidoAntes)

  return (
    <>
      <button className="pildora pildora-chica" onClick={alVolver}>
        <IconoFlechaIzquierda /> Volver
      </button>

      <Nota className="nota-saludo">elige con el corazón,</Nota>
      <h1 className="titulo-grande">¿quién te acompaña hoy?</h1>
      <p className="bajada">Toca a la persona con la que te sientas más a gusto.</p>

      <div className="lista-acompanantes">
        {Object.values(acompanantes).map((a) => (
          <button
            key={a.id}
            className={elegido === a.id ? 'tarjeta-acompanante elegida' : 'tarjeta-acompanante'}
            aria-pressed={elegido === a.id}
            onClick={() => setElegido(a.id)}
          >
            <span className="sticker" style={{ background: a.colorFondo }}>
              <img src={a.imagen} alt="" />
            </span>
            <span className="nombre-acompanante">{a.nombre.toLowerCase()}</span>
            <span className="frase-acompanante">“{a.presentacion}”</span>
            {elegido === a.id && (
              <span className="marca-elegida"><IconoCheck /> {a.id === 'rosa' ? 'elegida' : 'elegido'}</span>
            )}
          </button>
        ))}
      </div>

      {elegido && (
        <div className="confirmar">
          <button className="pildora pildora-grande" onClick={() => alConfirmar(elegido)}>
            Seguir con {acompanantes[elegido].nombre} <IconoFlechaDerecha />
          </button>
          <span className="confirmar-nota" aria-hidden="true">
            <FlechaMano girar={200} />
            <Nota>¡vamos!</Nota>
          </span>
        </div>
      )}
    </>
  )
}
