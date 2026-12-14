// Pantalla 4: Cuéntame (escribir, pegar o dictar)
import { useEffect, useRef, useState } from 'react'
import { useAcompanante, useIdioma, useTextos } from '../idioma'
import { hablar, callar, hayDictado, empezarDictado, unirTexto } from '../voz'
import { IconoAltavoz, IconoMicrofono, IconoFlechaIzquierda, IconoFlechaDerecha } from '../iconos'
import { revisarTexto } from '../api'

export default function Cuentame({ acompanante, narracion, texto, setTexto, alExplicar, alVolver }) {
  const a = useAcompanante(acompanante)
  const idioma = useIdioma()
  const todos = useTextos()
  const t = todos.cuentame
  const [aviso, setAviso] = useState('')
  const [escuchando, setEscuchando] = useState(false)
  const dictado = useRef(null)

  // Al entrar: instrucción cortita, en voz alta si la narración está prendida
  useEffect(() => {
    if (narracion) hablar(a.frases.instruccion)
    return () => { callar(); dictado.current?.parar() }
  }, [a, narracion])

  function pedirExplicacion() {
    dictado.current?.parar()
    const problema = revisarTexto(texto, idioma)
    if (problema) {
      setAviso(problema.mensaje)
      if (narracion) hablar(problema.mensaje)
      return
    }
    setAviso('')
    alExplicar()
  }

  function microfono() {
    if (escuchando) { dictado.current?.parar(); return }
    callar() // que no se escuche la voz mientras la persona habla
    const antes = texto
    setAviso('')
    dictado.current = empezarDictado({
      alCambiar: (dicho, enProceso) => setTexto(unirTexto(antes, unirTexto(dicho, enProceso))),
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

  return (
    <>
      <button className="pildora pildora-chica" onClick={alVolver}>
        <IconoFlechaIzquierda /> {todos.volver}
      </button>

      {/* El acompañante da la instrucción en un globito */}
      <div className="habla">
        <span className="sticker sticker-mini" style={{ background: a.colorFondo }}>
          <img src={a.imagen} alt="" />
        </span>
        <h1 className="globo">{a.frases.instruccion}</h1>
        <button className="pildora pildora-chica" onClick={() => hablar(a.frases.instruccion)}
          aria-label={t.escucharInstruccion}>
          <IconoAltavoz /> {todos.escuchar}
        </button>
      </div>

      <label className="etiqueta" htmlFor="texto">{t.etiqueta}</label>
      <textarea id="texto" className="caja-texto" rows={6} value={texto}
        onChange={(e) => { setTexto(e.target.value); setAviso('') }}
        aria-describedby="aviso-texto" aria-invalid={aviso ? true : undefined}
        placeholder={t.ejemplo} />

      <p id="aviso-texto" className="aviso-amable" role="alert">{aviso}</p>

      <div className="acciones fila">
        <button className="pildora pildora-grande pildora-principal" onClick={pedirExplicacion}>
          {t.explicame} <IconoFlechaDerecha />
        </button>
        {hayDictado() && (
          <button className={escuchando ? 'pildora pildora-grande escuchando' : 'pildora pildora-grande'}
            onClick={microfono} aria-pressed={escuchando}>
            <IconoMicrofono /> <span className="dos-etiquetas">
              <span aria-hidden={escuchando}>{t.microfono}</span>
              <span aria-hidden={!escuchando}>{t.escuchando}</span>
            </span>
          </button>
        )}
      </div>
    </>
  )
}
