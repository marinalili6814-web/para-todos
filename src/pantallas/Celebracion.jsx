// Pantalla 8: ¡Lo lograste! + guardar el logro en el muro
import { useEffect, useState } from 'react'
import { useAcompanante, useIdioma, useTextos } from '../idioma'
import { hablar, callar } from '../voz'
import { guardarLogro } from '../api'
import { Nota, DoodleEstrella } from '../dibujos'
import { IconoFlechaDerecha } from '../iconos'

export default function Celebracion({ acompanante, narracion, logro, despedida, alVerMuro }) {
  const a = useAcompanante(acompanante)
  const idioma = useIdioma()
  const t = useTextos().celebracion
  const [nombre, setNombre] = useState('')
  const [guardando, setGuardando] = useState(false)
  const quien = nombre.trim() || t.alguien

  useEffect(() => {
    if (narracion) hablar(despedida || a.frases.celebracion)
    return callar
  }, [a, narracion, despedida])

  async function guardar() {
    setGuardando(true)
    await guardarLogro({ texto: logro, nombre: quien, acompanante, idioma })
    alVerMuro()
  }

  return (
    <div className="celebracion">
      {/* Papelitos de colores (decoración) */}
      <div className="confeti" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, n) => <span key={n} />)}
      </div>

      <span className="sticker sticker-pensando celebra" style={{ background: a.colorFondo }}>
        <img src={a.imagen} alt="" />
      </span>
      <Nota className="nota-centro">{t.dice(a.nombre.toLowerCase())}</Nota>
      <h1 className="titulo-grande">{t.titulo}</h1>
      <p className="bajada centrada">{despedida || a.frases.celebracion}</p>

      {/* Vista previa de la tarjetita */}
      <div className="postit vista-previa" style={{ '--giro': '-3deg' }}>
        <span className="postit-dibujo"><DoodleEstrella /></span>
        <p className="postit-texto"><strong>{t.hoy(quien)}</strong> {logro}</p>
        <span className="postit-con">{t.con(a.nombre)}</span>
      </div>

      <label className="etiqueta" htmlFor="nombre">{t.comoTeLlamas}</label>
      <input id="nombre" className="caja-texto caja-nombre" value={nombre} maxLength={20}
        autoComplete="given-name" placeholder={t.soloNombre}
        onChange={(e) => setNombre(e.target.value)} />

      <div className="acciones fila centradas">
        <button className="pildora pildora-grande pildora-principal" onClick={guardar} disabled={guardando}>
          {guardando ? t.guardando : t.ponerEnMuro} <IconoFlechaDerecha />
        </button>
        <button className="pildora pildora-grande" onClick={alVerMuro}>{t.verSinGuardar}</button>
      </div>
    </div>
  )
}
