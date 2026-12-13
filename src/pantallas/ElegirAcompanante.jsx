// Pantalla 2: Elige tu acompañante
import { useState } from 'react'
import { acompanantes } from '../acompanantes'
import { IconoFlechaIzquierda, IconoCheck, IconoFlechaDerecha } from '../iconos'
import { FlechaMano, Nota } from '../dibujos'
import { useTextos } from '../idioma'

export default function ElegirAcompanante({ elegidoAntes, alConfirmar, alVolver }) {
  const [elegido, setElegido] = useState(elegidoAntes)
  const todos = useTextos()
  const t = todos.elegir

  return (
    <>
      <button className="pildora pildora-chica" onClick={alVolver}>
        <IconoFlechaIzquierda /> {todos.volver}
      </button>

      <Nota className="nota-saludo">{t.nota}</Nota>
      <h1 className="titulo-grande">{t.titulo}</h1>
      <p className="bajada">{t.bajada}</p>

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
            <span className="frase-acompanante">“{todos.acompanantes[a.id].presentacion}”</span>
            {elegido === a.id && (
              <span className="marca-elegida"><IconoCheck /> {a.id === 'rosa' ? t.elegida : t.elegido}</span>
            )}
          </button>
        ))}
      </div>

      {elegido && (
        <div className="confirmar">
          <button className="pildora pildora-grande" onClick={() => alConfirmar(elegido)}>
            {t.seguirCon(acompanantes[elegido].nombre)} <IconoFlechaDerecha />
          </button>
          <span className="confirmar-nota" aria-hidden="true">
            <FlechaMano girar={200} />
            <Nota>{t.vamos}</Nota>
          </span>
        </div>
      )}
    </>
  )
}
