// Pantalla 7: un paso por pantalla
import { useEffect, useState } from 'react'
import { useAcompanante, useTextos } from '../idioma'
import { hablar, callar } from '../voz'
import { Nota } from '../dibujos'
import Duda from './Duda'
import { IconoAltavoz, IconoFlechaDerecha, IconoFlechaIzquierda, IconoCheck } from '../iconos'

const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

export default function PasoAPaso({ acompanante, narracion, pasos, textoOriginal, alVolver, alTerminar }) {
  const a = useAcompanante(acompanante)
  const todos = useTextos()
  const t = todos.pasos
  const [i, setI] = useState(0)
  const paso = pasos[i]
  const esUltimo = i === pasos.length - 1
  const paraLeer = `${t.paso(i + 1)}. ${paso.titulo}. ${paso.texto}`

  useEffect(() => {
    if (narracion) hablar(paraLeer)
    return callar
  }, [narracion, paraLeer])

  return (
    <>
      <button className="pildora pildora-chica" onClick={alVolver}>
        <IconoFlechaIzquierda /> {t.volver}
      </button>

      <div className="pasos-layout">
        {/* Lista de todos los pasos, con números romanos */}
        <nav className="tarjeta-lista pasos-lista" aria-label={t.todos}>
          <h2 className="tarjeta-titulo">{t.loHaremos} <span className="acento">{t.nPasos(pasos.length)}</span></h2>
          <ol className="lista-romana">
            {pasos.map((p, n) => (
              <li key={n} className={n === i ? 'actual' : n < i ? 'hecho' : ''}>
                <button className="lista-boton" onClick={() => setI(n)} aria-current={n === i ? 'step' : undefined}>
                  <span>{n < i && <IconoCheck />} {p.titulo}</span>
                  <span className="romano" aria-hidden="true">{ROMANOS[n] || n + 1}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* El paso actual, grande */}
        <section className="paso-actual" key={i} aria-live="polite">
          <Nota className="nota-saludo">{t.pasoDe(i + 1, pasos.length)}</Nota>
          <div className="barra-progreso" role="progressbar" aria-valuemin={1} aria-valuemax={pasos.length}
            aria-valuenow={i + 1} aria-label={t.avance}>
            <span style={{ width: `${((i + 1) / pasos.length) * 100}%` }} />
          </div>
          <h1 className="titulo-grande">{paso.titulo.toLowerCase()}</h1>
          <p className="paso-texto">{paso.texto}</p>

          {i > 0 && (
            <div className="habla habla-chica">
              <span className="sticker sticker-micro" style={{ background: a.colorFondo }}>
                <img src={a.imagen} alt="" />
              </span>
              <p className="globo globo-chico">{a.frases.animo}</p>
            </div>
          )}

          <div className="acciones fila">
            {esUltimo ? (
              <button className="pildora pildora-grande pildora-principal" onClick={alTerminar}>
                <IconoCheck /> {t.yaLoHice}
              </button>
            ) : (
              <button className="pildora pildora-grande pildora-principal" onClick={() => setI(i + 1)}>
                {t.siguiente} <IconoFlechaDerecha />
              </button>
            )}
            {i > 0 && (
              <button className="pildora pildora-grande" onClick={() => setI(i - 1)}>
                <IconoFlechaIzquierda /> {t.anterior}
              </button>
            )}
            <button className="pildora pildora-grande" onClick={() => hablar(paraLeer)}>
              <IconoAltavoz /> {todos.escuchar}
            </button>
          </div>

          {/* Si se quedó atrancada: puede preguntar sobre este paso */}
          <Duda acompanante={acompanante} narracion={narracion} textoOriginal={textoOriginal} paso={paso} />
        </section>
      </div>
    </>
  )
}
