// Pantalla 1: Inicio
import { acompanantes } from '../acompanantes'
import { IconoFlechaDerecha } from '../iconos'
import { FlechaMano, Nota, DoodleLetra, DoodleVoz, DoodleEscalera, DoodleEstrella, DoodleCorazon, DoodleBurbuja } from '../dibujos'

import { useTextos } from '../idioma'

// Los textos están en src/textos.js (inicio.pasos e inicio.cosas), aquí solo el orden y los dibujos
const ROMANOS = ['I', 'II', 'III', 'IV']
const DIBUJOS = [DoodleLetra, DoodleVoz, DoodleEscalera, DoodleCorazon, DoodleBurbuja, DoodleEstrella]

export default function Inicio({ alEmpezar, alVerMuro }) {
  const t = useTextos().inicio
  const pasos = t.pasos.map((texto, i) => ({ numero: ROMANOS[i], texto }))
  const cosasBonitas = t.cosas.map((texto, i) => ({ Dibujo: DIBUJOS[i % DIBUJOS.length], texto }))
  return (
    <>
      {/* ---- Portada: texto a la izquierda, acompañantes a la derecha ---- */}
      <section className="portada">
        <div className="portada-texto">
          <Nota className="nota-saludo">{t.notaSaludo}</Nota>
          <h1 className="titulo-grande">{t.titulo}</h1>

          <p className="bajada">
            {t.bajada} <Nota className="nota-junto">{t.notaJunto}</Nota>
          </p>

          <div className="acciones">
            <button className="pildora pildora-grande" onClick={alEmpezar}>
              {t.empezar} <IconoFlechaDerecha />
            </button>
          </div>
          <p className="aviso">{t.aviso}</p>
          <button className="enlace-muro" onClick={alVerMuro}>{t.verMuro}</button>
        </div>

        <div className="portada-dibujo" aria-hidden="true">
          <div className="sticker sticker-grande" style={{ background: acompanantes.rosa.colorFondo }}>
            <img src={acompanantes.rosa.imagen} alt="" />
          </div>
          <div className="sticker sticker-chico" style={{ background: acompanantes.lucho.colorFondo }}>
            <img src={acompanantes.lucho.imagen} alt="" />
          </div>
          <Nota className="nota-dibujo">{t.notaDibujo}</Nota>
          <FlechaMano className="flecha-dibujo" girar={20} />
        </div>
      </section>

      {/* ---- Tarjeta con los pasos en números romanos ---- */}
      <section className="tarjeta-lista">
        <h2 className="tarjeta-titulo">
          {t.tarjetaTitulo} <span className="acento">{t.tarjetaAcento}</span>
        </h2>
        <ol className="lista-romana">
          {pasos.map((p) => (
            <li key={p.numero}>
              <span>{p.texto}</span>
              <span className="romano" aria-hidden="true">{p.numero}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* ---- Doodles dispersos con notas a mano ---- */}
      <section className="doodles">
        <h2 className="doodles-titulo">
          <Nota className="nota-centro">{t.notaMas}</Nota>
          {t.doodlesTitulo}
        </h2>
        <ul className="doodles-lista">
          {cosasBonitas.map(({ Dibujo, texto }, i) => (
            <li key={texto} className={'doodle doodle-' + i}>
              <Dibujo />
              <span className="doodle-texto">{texto}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
