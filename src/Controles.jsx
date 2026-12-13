// Los botones de la barra de arriba. Se usan en la barra y también en el tutorial
// (allí se muestran grandes en el centro y luego "vuelan" a su lugar).
import { IconoAltavoz, IconoAltavozApagado } from './iconos'
import { NIVELES_LETRA } from './letra'


export function BotonVoz({ prendida, alCambiar, id }) {
  return (
    <button id={id} className="pildora pildora-chica" onClick={alCambiar} aria-pressed={prendida}
      aria-label={prendida ? 'Lectura en voz alta prendida. Tocar para apagar' : 'Lectura en voz alta apagada. Tocar para prender'}>
      {prendida ? <><IconoAltavoz /> Voz: sí</> : <><IconoAltavozApagado /> Voz: no</>}
    </button>
  )
}

export function BotonesLetra({ nivel, alCambiar, id }) {
  return (
    <div id={id} className="control-letra" role="group" aria-label="Tamaño de la letra">
      <button className="boton-letra" onClick={() => alCambiar(nivel - 1)} disabled={nivel <= 0}
        aria-label="Achicar la letra">A–</button>
      <span className="control-letra-texto" aria-hidden="true">letra</span>
      <button className="boton-letra boton-letra-grande" onClick={() => alCambiar(nivel + 1)}
        disabled={nivel >= NIVELES_LETRA.length - 1} aria-label="Agrandar la letra">A+</button>
    </div>
  )
}

export function BotonMano({ prendida, alCambiar, id }) {
  return (
    <button id={id} className="pildora pildora-chica solo-compu" onClick={alCambiar} aria-pressed={prendida}>
      {prendida ? 'Quitar la mano' : 'Poner la mano'}
    </button>
  )
}
