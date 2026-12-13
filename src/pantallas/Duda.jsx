// "Tengo una duda": la persona pregunta sobre el paso y el acompañante responde
import { useRef, useState } from 'react'
import { acompanantes } from '../acompanantes'
import { preguntar } from '../api'
import { hablar, callar, hayDictado, crearDictado } from '../voz'
import { IconoAltavoz, IconoMicrofono, IconoFlechaDerecha } from '../iconos'

export default function Duda({ acompanante, narracion, textoOriginal, paso }) {
  const a = acompanantes[acompanante]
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
    dictado.current?.stop()
    setPensando(true)
    setAviso('')
    const r = await preguntar({ texto: textoOriginal, paso, pregunta, acompanante })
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
    if (escuchando) { dictado.current?.stop(); return }
    callar()
    const r = crearDictado()
    r.onresult = (e) => {
      const nuevo = Array.from(e.results).slice(e.resultIndex).map((x) => x[0].transcript).join(' ')
      setPregunta((t) => (t ? t + ' ' : '') + nuevo.trim())
    }
    r.onend = () => setEscuchando(false)
    r.onerror = () => setEscuchando(false)
    dictado.current = r
    r.start()
    setEscuchando(true)
  }

  if (!abierta) {
    return (
      <button className="pildora pildora-grande boton-duda" onClick={abrir}>
        Tengo una duda con este paso
      </button>
    )
  }

  return (
    <section className="duda" aria-label="Preguntar sobre este paso">
      {!respuesta ? (
        <>
          <label className="etiqueta" htmlFor="pregunta">¿Qué parte no entendiste?</label>
          <textarea id="pregunta" ref={caja} className="caja-texto" rows={3} value={pregunta}
            onChange={(e) => { setPregunta(e.target.value); setAviso('') }}
            placeholder="Por ejemplo: ¿dónde encuentro el código de cliente?"
            aria-describedby="aviso-duda" />
          <p id="aviso-duda" className="aviso-amable" role="alert">{aviso}</p>
          <div className="acciones fila">
            <button className="pildora pildora-grande pildora-principal" onClick={enviar} disabled={pensando}>
              {pensando ? `${a.nombre} está pensando…` : 'Preguntar'} {!pensando && <IconoFlechaDerecha />}
            </button>
            {hayDictado() && (
              <button className={escuchando ? 'pildora pildora-grande escuchando' : 'pildora pildora-grande'}
                onClick={microfono} aria-pressed={escuchando}>
                <IconoMicrofono /> {escuchando ? 'Te escucho… toca para terminar' : 'Preguntar con mi voz'}
              </button>
            )}
            <button className="pildora pildora-grande" onClick={() => { callar(); setAbierta(false) }}>Cerrar</button>
          </div>
        </>
      ) : (
        <>
          <p className="duda-pregunta"><span className="etiqueta-chica">Tu pregunta:</span> {pregunta}</p>
          <div className="habla">
            <span className="sticker sticker-mini" style={{ background: a.colorFondo }}>
              <img src={a.imagen} alt="" />
            </span>
            <p className="globo" aria-live="polite">{respuesta}</p>
          </div>
          <div className="acciones fila">
            <button className="pildora pildora-grande" onClick={() => hablar(respuesta)}>
              <IconoAltavoz /> Escuchar
            </button>
            <button className="pildora pildora-grande" onClick={otraPregunta}>Preguntar otra cosa</button>
            <button className="pildora pildora-grande pildora-principal" onClick={() => { callar(); setAbierta(false) }}>
              Ya entendí
            </button>
          </div>
        </>
      )}
    </section>
  )
}
