// "Tengo una duda": la persona pregunta sobre el paso y el acompañante responde
import { useRef, useState } from 'react'
import { useAcompanante, useIdioma, useTextos } from '../idioma'
import { preguntar } from '../api'
import { hablar, callar, hayDictado, empezarDictado, unirTexto } from '../voz'
import { IconoAltavoz, IconoMicrofono, IconoFlechaDerecha } from '../iconos'

export default function Duda({ acompanante, narracion, textoOriginal, paso }) {
  const a = useAcompanante(acompanante)
  const idioma = useIdioma()
  const todos = useTextos()
  const t = todos.duda
  const [abierta, setAbierta] = useState(false)
  const [pregunta, setPregunta] = useState('')
  const [respuesta, setRespuesta] = useState('')
  const [aviso, setAviso] = useState('')
  const [pensando, setPensando] = useState(false)
  const [escuchando, setEscuchando] = useState(false)
  const dictado = useRef(null)
  const caja = useRef(null)

  function abrir() {
    callar()
    setAbierta(true)
    setTimeout(() => caja.current?.focus(), 50)
  }

  async function enviar() {
    dictado.current?.parar()
    setPensando(true)
    setAviso('')
    const r = await preguntar({ texto: textoOriginal, paso, pregunta, acompanante, idioma })
    setPensando(false)
    if (!r.ok) {
      setAviso(r.mensaje)
      if (narracion) hablar(r.mensaje)
      return
    }
    setRespuesta(r.respuesta)
    if (narracion) hablar(r.respuesta)
  }

  function otraPregunta() {
    callar()
    setPregunta('')
    setRespuesta('')
    setTimeout(() => caja.current?.focus(), 50)
  }

  function microfono() {
    if (escuchando) { dictado.current?.parar(); return }
    callar() // que no se escuche la voz mientras la persona habla
    const antes = pregunta
    setAviso('')
    dictado.current = empezarDictado({
      alCambiar: (dicho, enProceso) => setPregunta(unirTexto(antes, unirTexto(dicho, enProceso))),
      alTerminar: () => setEscuchando(false),
      alError: (error) => {
        setEscuchando(false)
        const m = todos.cuentame
        if (error === 'not-allowed' || error === 'service-not-allowed' || error === 'audio-capture') setAviso(m.sinMicrofono)
        else setAviso(m.dictadoFallo)
      },
    })
    setEscuchando(true)
  }

  if (!abierta) {
    return (
      <button className="pildora pildora-grande boton-duda" onClick={abrir}>
        {t.boton}
      </button>
    )
  }

  return (
    <section className="duda" aria-label={t.aria}>
      {!respuesta ? (
        <>
          <label className="etiqueta" htmlFor="pregunta">{t.pregunta}</label>
          <textarea id="pregunta" ref={caja} className="caja-texto" rows={3} value={pregunta}
            onChange={(e) => { setPregunta(e.target.value); setAviso('') }}
            placeholder={t.ejemplo}
            aria-describedby="aviso-duda" />
          <p id="aviso-duda" className="aviso-amable" role="alert">{aviso}</p>
          <div className="acciones fila">
            <button className="pildora pildora-grande pildora-principal" onClick={enviar} disabled={pensando}>
              {pensando ? t.pensando(a.nombre) : t.preguntar} {!pensando && <IconoFlechaDerecha />}
            </button>
            {hayDictado() && (
              <button className={escuchando ? 'pildora pildora-grande escuchando' : 'pildora pildora-grande'}
                onClick={microfono} aria-pressed={escuchando}>
                <IconoMicrofono /> <span className="dos-etiquetas">
              <span aria-hidden={escuchando}>{t.conMiVoz}</span>
              <span aria-hidden={!escuchando}>{todos.cuentame.escuchando}</span>
            </span>
              </button>
            )}
            <button className="pildora pildora-grande" onClick={() => { callar(); setAbierta(false) }}>{t.cerrar}</button>
          </div>
        </>
      ) : (
        <>
          <p className="duda-pregunta"><span className="etiqueta-chica">{t.tuPregunta}</span> {pregunta}</p>
          <div className="habla">
            <span className="sticker sticker-mini" style={{ background: a.colorFondo }}>
              <img src={a.imagen} alt="" />
            </span>
            <p className="globo" aria-live="polite">{respuesta}</p>
          </div>
          <div className="acciones fila">
            <button className="pildora pildora-grande" onClick={() => hablar(respuesta)}>
              <IconoAltavoz /> {todos.escuchar}
            </button>
            <button className="pildora pildora-grande" onClick={otraPregunta}>{t.otraCosa}</button>
            <button className="pildora pildora-grande pildora-principal" onClick={() => { callar(); setAbierta(false) }}>
              {t.yaEntendi}
            </button>
          </div>
        </>
      )}
    </section>
  )
}
