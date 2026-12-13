// Pantalla 9: Muro de logros
import { useEffect, useState } from 'react'
import { acompanantes } from '../acompanantes'
import { leerLogros } from '../api'
import { Nota, DoodleEstrella, DoodleCorazon, DoodleChispa, DoodleCheck } from '../dibujos'
import pasto from '../assets/pasto.svg'
import { IconoFlechaIzquierda, IconoFlechaDerecha } from '../iconos'

// Colores de los post-its (claros e intensos, alternados)
const COLORES = ['#ffdf5e', '#c92a7f', '#9cc9ff', '#ff6f1e', '#1d7a44', '#b98cf0', '#ff9ad5', '#2f6fdb', '#9be3a8', '#6b3fb5']

// Elige letra blanca o café oscuro, la que se lea mejor sobre el fondo (contraste WCAG)
function luz(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const contraste = (a, b) => (Math.max(luz(a), luz(b)) + 0.05) / (Math.min(luz(a), luz(b)) + 0.05)
const letraPara = (fondo) => (contraste(fondo, '#ffffff') > contraste(fondo, '#2b1a07') ? '#ffffff' : '#2b1a07')

// Cada post-it va un poquito girado y algunos llevan un dibujito
const GIROS = [-3, 2.5, -1.5, 3.5, -2.5, 1.5]
const DIBUJOS = [DoodleChispa, null, DoodleCorazon, DoodleEstrella, null, DoodleCheck]

function cuando(fecha) {
  const d = new Date(fecha)
  const hoy = new Date()
  const ayer = new Date(Date.now() - 86400000)
  if (d.toDateString() === hoy.toDateString()) return 'hoy'
  if (d.toDateString() === ayer.toDateString()) return 'ayer'
  return d.toLocaleDateString('es', { day: 'numeric', month: 'long' })
}

export default function Muro({ alOtroPapel, alInicio }) {
  const [logros, setLogros] = useState(null)

  useEffect(() => { leerLogros().then((r) => setLogros(r.logros || [])) }, [])

  return (
    <>
      <Nota className="nota-saludo">mira todo lo que se logró,</Nota>
      <h1 className="titulo-grande">Muro de logros</h1>
      <p className="bajada">Personas como tú que entendieron su trámite y lo hicieron. Sin nombres completos ni datos personales.</p>

      {logros === null && <p role="status">Cargando…</p>}
      {logros?.length === 0 && <p className="bajada">Todavía no hay logros. ¡El tuyo puede ser el primero!</p>}

      <div className="muro-jardin">
        <ul className="muro">
          {logros?.map((l, n) => {
            const a = acompanantes[l.acompanante]
            const Dibujo = DIBUJOS[n % DIBUJOS.length]
            const dia = cuando(l.fecha)
            const fondo = COLORES[n % COLORES.length]
            return (
              <li key={l.id} className="postit"
                style={{ '--giro': `${GIROS[n % GIROS.length]}deg`, '--fondo': fondo, '--letra': letraPara(fondo) }}>
                {Dibujo && <span className="postit-dibujo"><Dibujo /></span>}
                <p className="postit-texto">
                  <strong>{dia === 'hoy' ? 'Hoy' : dia === 'ayer' ? 'Ayer' : `El ${dia}`}, {l.nombre}</strong>{' '}
                  {l.texto}
                </p>
                {a && <span className="postit-con">con {a.nombre}</span>}
              </li>
            )
          })}
        </ul>
        <div className="pasto" style={{ backgroundImage: `url(${pasto})` }} aria-hidden="true" />
      </div>

      <div className="acciones fila">
        <button className="pildora pildora-grande pildora-principal" onClick={alOtroPapel}>
          Ayudarme con otro papel <IconoFlechaDerecha />
        </button>
        <button className="pildora pildora-grande" onClick={alInicio}>
          <IconoFlechaIzquierda /> Volver al inicio
        </button>
      </div>
    </>
  )
}
