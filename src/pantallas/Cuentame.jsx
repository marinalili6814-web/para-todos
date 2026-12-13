// Pantalla 4: Cuéntame (escribir, pegar o dictar)
import { useEffect, useRef, useState } from 'react'
import { acompanantes } from '../acompanantes'
import { hablar, callar, hayDictado, crearDictado } from '../voz'
import { IconoAltavoz, IconoMicrofono, IconoFlechaIzquierda, IconoFlechaDerecha } from '../iconos'
import { revisarTexto } from '../api'

export default function Cuentame({ acompanante, narracion, texto, setTexto, alExplicar, alVolver }) {
  const a = acompanantes[acompanante]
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
    const problema = revisarTexto(texto)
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
        <IconoFlechaIzquierda /> Volver
      </button>

      {/* El acompañante da la instrucción en un globito */}
      <div className="habla">
        <span className="sticker sticker-mini" style={{ background: a.colorFondo }}>
          <img src={a.imagen} alt="" />
        </span>
        <h1 className="globo">{a.frases.instruccion}</h1>
        <button className="pildora pildora-chica" onClick={() => hablar(a.frases.instruccion)}
          aria-label="Escuchar la instrucción otra vez">
          <IconoAltavoz /> Escuchar
        </button>
      </div>

      <label className="etiqueta" htmlFor="texto">Lo que te llegó o lo que necesitas</label>
      <textarea id="texto" className="caja-texto" rows={6} value={texto}
        onChange={(e) => { setTexto(e.target.value); setAviso('') }}
        aria-describedby="aviso-texto" aria-invalid={aviso ? true : undefined}
        placeholder="Por ejemplo: me llegó un mensaje del banco que dice que tengo un saldo vencido" />

      <p id="aviso-texto" className="aviso-amable" role="alert">{aviso}</p>

      <div className="acciones fila">
        <button className="pildora pildora-grande pildora-principal" onClick={pedirExplicacion}>
          Explícame <IconoFlechaDerecha />
        </button>
        {hayDictado() && (
          <button className={escuchando ? 'pildora pildora-grande escuchando' : 'pildora pildora-grande'}
            onClick={microfono} aria-pressed={escuchando}>
            <IconoMicrofono /> {escuchando ? 'Te escucho… toca para terminar' : 'Hablar con el micrófono'}
          </button>
        )}
      </div>
    </>
  )
}
