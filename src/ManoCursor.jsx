// Mano dibujada que sigue al mouse (solo en computadora).
// - La punta del dedo es el punto exacto donde se hace clic.
// - Sobre algo que se puede tocar, la mano crece y aparecen rayitas de "toque".
// - No bloquea clics (pointer-events: none) y se esconde al usar el teclado.
import { useEffect, useRef } from 'react'

// Medidas del dibujo: la punta del dedo está en (PUNTA_X, PUNTA_Y) píxeles
const ANCHO = 88
const ALTO = 100.6
const PUNTA_X = 37.7
const PUNTA_Y = 15.7

const CLICABLE = 'button, a, [role="button"], select, label, summary'
const DE_TEXTO = 'input, textarea, [contenteditable="true"]'

const hayMouse = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

export default function ManoCursor({ activa }) {
  const mano = useRef(null)

  useEffect(() => {
    if (!activa || !hayMouse()) return
    const el = mano.current
    document.documentElement.classList.add('con-mano')

    function mover(e) {
      el.style.transform = `translate3d(${e.clientX - PUNTA_X}px, ${e.clientY - PUNTA_Y}px, 0)`
      const sobreTexto = e.target.closest?.(DE_TEXTO)
      el.classList.toggle('escondida', Boolean(sobreTexto))
      el.classList.toggle('sobre-boton', Boolean(e.target.closest?.(CLICABLE)))
    }
    function salir(e) { if (!e.relatedTarget) el.classList.add('escondida') }
    function apretar() { el.classList.add('apretando') }
    function soltar() { el.classList.remove('apretando') }
    function teclado(e) { if (e.key === 'Tab') el.classList.add('escondida') }

    window.addEventListener('mousemove', mover)
    document.addEventListener('mouseout', salir)
    window.addEventListener('mousedown', apretar)
    window.addEventListener('mouseup', soltar)
    window.addEventListener('keydown', teclado)
    return () => {
      document.documentElement.classList.remove('con-mano')
      window.removeEventListener('mousemove', mover)
      document.removeEventListener('mouseout', salir)
      window.removeEventListener('mousedown', apretar)
      window.removeEventListener('mouseup', soltar)
      window.removeEventListener('keydown', teclado)
    }
  }, [activa])

  if (!activa || !hayMouse()) return null

  return (
    <div ref={mano} className="mano-cursor escondida" aria-hidden="true"
      style={{ width: ANCHO, height: ALTO, transformOrigin: `${PUNTA_X}px ${PUNTA_Y}px` }}>
      <svg className="mano-dibujo" viewBox="-8 -8 56 64" width={ANCHO} height={ALTO}
        style={{ transformOrigin: `${PUNTA_X}px ${PUNTA_Y}px` }}
        fill="none" stroke="#171717" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* rayitas de "toque" alrededor de la punta del dedo */}
        <g className="mano-toque" stroke="#b84506" strokeWidth="2.4">
          <path d="M9 -1 L4.5 -5.5" /><path d="M16 -2.5 L16 -7.5" /><path d="M23 -1 L27.5 -5.5" />
        </g>
        {/* la mano */}
        <path fill="#fdfbf9" d="M12 30 L12 6 C12 3.5 14 2 16 2 C18 2 20 3.5 20 6 L20 21
          C20 19 22 18 24 18 C26 18 27.5 19.5 27.5 21.5 L27.5 23
          C27.5 21 29 20 31 20 C33 20 34.5 21.5 34.5 23.5 L34.5 25
          C34.5 23 36 22 38 22 C40 22 41.5 23.5 41.5 25.5 L41.5 36
          C41.5 46 36 53 27 53 L22 53 C16 53 12.5 50 10 45 L4.5 35
          C3 32 4 29.5 6.5 28.5 C8.5 27.8 10.5 28.6 12 30 Z" />
        <path d="M20 21 L20 29" /><path d="M27.5 23 L27.5 30" /><path d="M34.5 25 L34.5 31" />
        <path d="M14.5 7 C15 5.5 16 5 17 5" strokeWidth="1.4" />
      </svg>
    </div>
  )
}
