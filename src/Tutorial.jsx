// Mini tutorial: cada botón de arriba aparece grande en el centro con una
// explicación corta, y al tocar "Siguiente" vuela a su lugar real en la barra.
import { useEffect, useRef, useState } from 'react'
import { hablar, callar } from './voz'
import { IconoAltavoz, IconoFlechaDerecha } from './iconos'
import { Nota } from './dibujos'
import { useTextos } from './idioma'

const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Tutorial({ pasos, narracion, alTerminar }) {
  const [paso, setPaso] = useState(0)
  const [volando, setVolando] = useState(false)
  const [saliendo, setSaliendo] = useState(false)
  const copia = useRef(null)
  const botonSiguiente = useRef(null)
  const actual = pasos[paso]
  const t = useTextos().tutorial
  const escuchar = useTextos().escuchar

  // En cada paso: foco en "Siguiente" y, si la voz está prendida, leer la explicación
  useEffect(() => {
    botonSiguiente.current?.focus()
    if (narracion) hablar(actual.titulo + '. ' + actual.texto)
  }, [paso, narracion, actual])

  // Los botones de arriba que todavía no se explicaron quedan escondidos,
  // así se ve cómo cada uno "llega" a su lugar
  useEffect(() => {
    pasos.forEach((p, i) => document.getElementById(p.destino)?.classList.toggle('por-ubicar', i >= paso))
  }, [paso, pasos])
  useEffect(() => () => {
    pasos.forEach((p) => document.getElementById(p.destino)?.classList.remove('por-ubicar'))
  }, [pasos])

  // Escape = saltar el tutorial
  useEffect(() => {
    const tecla = (e) => { if (e.key === 'Escape') terminar() }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  })

  function terminar() {
    callar()
    localStorage.setItem('tutorialVisto', 'si')
    if (sinMovimiento()) { alTerminar(); return }
    setSaliendo(true)
    setTimeout(alTerminar, 450)
  }

  async function siguiente() {
    if (volando) return
    const destino = document.getElementById(actual.destino)
    const origen = copia.current
    setVolando(true)

    // Calculamos cuánto tiene que moverse desde el centro hasta su lugar arriba
    if (destino && origen && !sinMovimiento()) {
      const a = origen.getBoundingClientRect()
      const b = destino.getBoundingClientRect()
      const dx = b.left + b.width / 2 - (a.left + a.width / 2)
      const dy = b.top + b.height / 2 - (a.top + a.height / 2)
      await origen.animate(
        [
          { transform: 'translate(0, 0) scale(2.2)' },
          { transform: `translate(${dx}px, ${dy}px) scale(1)` },
        ],
        { duration: 800, easing: 'cubic-bezier(.55, 0, .2, 1)', fill: 'forwards' },
      ).finished
    }

    // Al llegar, el botón real brilla un momento para que se vea dónde quedó
    if (destino) {
      destino.classList.remove('por-ubicar')
      destino.classList.add('recien-llegado')
      setTimeout(() => destino.classList.remove('recien-llegado'), 1400)
    }

    setVolando(false)
    if (paso + 1 < pasos.length) setPaso(paso + 1)
    else terminar()
  }

  return (
    <div className={saliendo ? 'tutorial saliendo' : 'tutorial'} role="dialog" aria-modal="true"
      aria-labelledby="tutorial-titulo" aria-describedby="tutorial-texto">
      <div className="tutorial-tarjeta" key={paso}>
        <Nota className="tutorial-contador">{t.contador(paso + 1, pasos.length)}</Nota>

        <div className="tutorial-escenario">
          {/* Copia del botón, sin funcionar, solo para mostrar */}
          <div ref={copia} className={volando ? 'tutorial-copia volando' : 'tutorial-copia'} inert>
            {actual.copia}
          </div>
        </div>

        <h2 id="tutorial-titulo" className="tutorial-titulo">{actual.titulo}</h2>
        <p id="tutorial-texto" className="tutorial-texto">{actual.texto}</p>

        <div className="tutorial-botones">
          <button ref={botonSiguiente} className="pildora pildora-grande" onClick={siguiente} disabled={volando}>
            {paso + 1 < pasos.length ? t.siguiente : t.listo} <IconoFlechaDerecha />
          </button>
          <button className="pildora" onClick={() => hablar(actual.titulo + '. ' + actual.texto)}>
            <IconoAltavoz /> {escuchar}
          </button>
          <button className="pildora" onClick={terminar}>{t.saltar}</button>
        </div>
      </div>
    </div>
  )
}
