// Botón grande tipo tarjeta (más chico que "Empezar"): dibujito, título y una línea corta.
// Se usa para el muro de logros y el crucigrama. Cada una tiene su color de fondo (fondo).
import { IconoFlechaDerecha } from './iconos'

export default function TarjetaExtra({ Dibujo, fondo, titulo, texto, alTocar }) {
  return (
    <button className="tarjeta-extra" onClick={alTocar} style={{ '--fondo': fondo }}>
      <span className="tarjeta-extra-dibujo"><Dibujo /></span>
      <span className="tarjeta-extra-textos">
        <span className="tarjeta-extra-titulo">{titulo}</span>
        {texto && <span className="tarjeta-extra-texto">{texto}</span>}
      </span>
      <span className="tarjeta-extra-flecha" aria-hidden="true"><IconoFlechaDerecha /></span>
    </button>
  )
}
