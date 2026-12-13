// Pantalla 4: Cuéntame (escribir, pegar o dictar)
import { useEffect, useRef, useState } from 'react'
import { useAcompanante, useIdioma, useTextos } from '../idioma'
import { hablar, callar, hayDictado, crearDictado } from '../voz'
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
    return () => { callar(); dictado.current?.stop() }
  }, [a, narracion])

  function pedirExplicacion() {
    dictado.current?.stop()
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
    if (escuchando) { dictado.current?.stop(); return }
    callar() // que no se escuche la voz mientras la persona habla
    const r = crearDictado()
    r.onresult = (e) => {
      const nuevo = Array.from(e.results).slice(e.resultIndex).map((x) => x[0].transcript).join(' ')
      setTexto((t) => (t ? t + ' ' : '') + nuevo.trim())
    }
    r.onend = () => setEscuchando(false)
    r.onerror = () => setEscuchando(false)
    dictado.current = r
    r.start()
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
            <IconoMicrofono /> {escuchando ? t.escuchando : t.microfono}
          </button>
        )}
      </div>
    </>
  )
}
