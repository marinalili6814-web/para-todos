// Pantalla 9: Muro de logros
import { useEffect, useState } from 'react'
import { acompanantes } from '../acompanantes'
import { leerLogros } from '../api'
import { useIdioma, useTextos } from '../idioma'
import { infoIdioma } from '../idiomas'
import { Nota, DoodleEstrella, DoodleCorazon, DoodleChispa, DoodleCheck, DoodleCrucigrama } from '../dibujos'
import TarjetaExtra from '../TarjetaExtra'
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

// "Hoy", "Ayer" o "El 3 de diciembre", en el idioma elegido
function cuando(fecha, t, idioma) {
  const d = new Date(fecha)
  const hoy = new Date()
  const ayer = new Date(Date.now() - 86400000)
  if (d.toDateString() === hoy.toDateString()) return t.hoy
  if (d.toDateString() === ayer.toDateString()) return t.ayer
  // El navegador no sabe fechas en kichwa, náhuatl ni maya: usamos el idioma de su voz (español)
  return t.elDia(d.toLocaleDateString(infoIdioma(idioma).voz, { day: 'numeric', month: 'long' }))
}

export default function Muro({ alOtroPapel, alInicio, alCrucigrama }) {
  const [logros, setLogros] = useState(null)
  const idioma = useIdioma()
  const todos = useTextos()
  const t = todos.muro

  useEffect(() => { leerLogros().then((r) => setLogros(r.logros || [])) }, [])

  return (
    <>
      <Nota className="nota-saludo">{t.nota}</Nota>
      <h1 className="titulo-grande">{t.titulo}</h1>
      <p className="bajada">{t.bajada}</p>

      {logros === null && <p role="status">{t.cargando}</p>}
      {logros?.length === 0 && <p className="bajada">{t.vacio}</p>}

      <div className="muro-jardin">
        <ul className="muro">
          {logros?.map((l, n) => {
            const a = acompanantes[l.acompanante]
            const Dibujo = DIBUJOS[n % DIBUJOS.length]
            const dia = cuando(l.fecha, t, idioma)
            const fondo = COLORES[n % COLORES.length]
            return (
              <li key={l.id} className="postit"
                style={{ '--giro': `${GIROS[n % GIROS.length]}deg`, '--fondo': fondo, '--letra': letraPara(fondo) }}>
                {Dibujo && <span className="postit-dibujo"><Dibujo /></span>}
                <p className="postit-texto">
                  <strong>{dia}, {l.nombre}</strong>{' '}
                  {l.texto}
                </p>
                {a && <span className="postit-con">{todos.celebracion.con(a.nombre)}</span>}
              </li>
            )
          })}
        </ul>
        <div className="pasto" style={{ backgroundImage: `url(${pasto})` }} aria-hidden="true" />
      </div>

      <div className="acciones fila">
        <button className="pildora pildora-grande pildora-principal" onClick={alOtroPapel}>
          {t.otroPapel} <IconoFlechaDerecha />
        </button>
        <button className="pildora pildora-grande" onClick={alInicio}>
          <IconoFlechaIzquierda /> {t.volverInicio}
        </button>
      </div>

      {/* Algo para relajarse después del trámite */}
      <div className="tarjetas-extra">
        <TarjetaExtra Dibujo={DoodleCrucigrama} fondo="#d9f2df" titulo={todos.crucigrama.enlace}
          texto={todos.crucigrama.enlaceTexto} alTocar={alCrucigrama} />
      </div>
    </>
  )
}
