// Pantalla 1: Inicio
import { acompanantes } from '../acompanantes'
import { IconoFlechaDerecha } from '../iconos'
import { FlechaMano, Nota, DoodleLetra, DoodleVoz, DoodleEscalera, DoodleEstrella, DoodleCorazon, DoodleBurbuja } from '../dibujos'

const pasos = [
  { numero: 'I', texto: 'Me cuentas qué te llegó' },
  { numero: 'II', texto: 'Te lo explico con palabras sencillas' },
  { numero: 'III', texto: 'Lo hacemos paso a paso' },
  { numero: 'IV', texto: 'Celebramos tu logro' },
]

const cosasBonitas = [
  { Dibujo: DoodleLetra, texto: 'letra grandota, si la necesitas' },
  { Dibujo: DoodleVoz, texto: 'te lo leo en voz alta' },
  { Dibujo: DoodleEscalera, texto: 'un pasito a la vez' },
  { Dibujo: DoodleCorazon, texto: 'sin juicio, con cariño' },
  { Dibujo: DoodleBurbuja, texto: 'palabras sencillas, nada de enredos' },
  { Dibujo: DoodleEstrella, texto: 'celebramos cada logro' },
]

export default function Inicio({ alEmpezar, alVerMuro }) {
  return (
    <>
      {/* ---- Portada: texto a la izquierda, acompañantes a la derecha ---- */}
      <section className="portada">
        <div className="portada-texto">
          <Nota className="nota-saludo">para ti, que vas sin prisa,</Nota>
          <h1 className="titulo-grande">lo vemos juntos</h1>

          <p className="bajada">
            Ese papel del banco, de la luz o del médico que no entiendes, te lo explico con
            palabras sencillas <Nota className="nota-junto">¡de verdad!</Nota>
          </p>

          <div className="acciones">
            <button className="pildora pildora-grande" onClick={alEmpezar}>
              Empezar <IconoFlechaDerecha />
            </button>
          </div>
          <p className="aviso">Puedes escribirme o hablarme. Gratis, sin registrarte y sin apuro.</p>
          <button className="enlace-muro" onClick={alVerMuro}>Ver el muro de logros</button>
        </div>

        <div className="portada-dibujo" aria-hidden="true">
          <div className="sticker sticker-grande" style={{ background: acompanantes.rosa.colorFondo }}>
            <img src={acompanantes.rosa.imagen} alt="" />
          </div>
          <div className="sticker sticker-chico" style={{ background: acompanantes.lucho.colorFondo }}>
            <img src={acompanantes.lucho.imagen} alt="" />
          </div>
          <Nota className="nota-dibujo">¡hola, vecina!</Nota>
          <FlechaMano className="flecha-dibujo" girar={20} />
        </div>
      </section>

      {/* ---- Tarjeta con los pasos en números romanos ---- */}
      <section className="tarjeta-lista">
        <h2 className="tarjeta-titulo">
          Es como una amiga que <span className="acento">te acompaña</span>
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
          <Nota className="nota-centro">y hay más</Nota>
          Pensado para que nadie se quede atrás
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
