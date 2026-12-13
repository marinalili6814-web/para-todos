// Los botones de la barra de arriba. Se usan en la barra y también en el tutorial
// (allí se muestran grandes en el centro y luego "vuelan" a su lugar).
import { IconoAltavoz, IconoAltavozApagado, IconoGlobo } from './iconos'
import { NIVELES_LETRA } from './letra'
import { IDIOMAS } from './idiomas'
import { useTextos } from './idioma'

export function BotonVoz({ prendida, alCambiar, id }) {
  const t = useTextos()
  return (
    <button id={id} className="pildora pildora-chica" onClick={alCambiar} aria-pressed={prendida}
      aria-label={prendida ? t.vozAriaSi : t.vozAriaNo}>
      {prendida ? <><IconoAltavoz /> {t.vozSi}</> : <><IconoAltavozApagado /> {t.vozNo}</>}
    </button>
  )
}

export function BotonesLetra({ nivel, alCambiar, id }) {
  const t = useTextos()
  return (
    <div id={id} className="control-letra" role="group" aria-label={t.letraGrupo}>
      <button className="boton-letra" onClick={() => alCambiar(nivel - 1)} disabled={nivel <= 0}
        aria-label={t.achicar}>A–</button>
      <span className="control-letra-texto" aria-hidden="true">{t.letra}</span>
      <button className="boton-letra boton-letra-grande" onClick={() => alCambiar(nivel + 1)}
        disabled={nivel >= NIVELES_LETRA.length - 1} aria-label={t.agrandar}>A+</button>
    </div>
  )
}

export function BotonMano({ prendida, alCambiar, id }) {
  const t = useTextos()
  return (
    <button id={id} className="pildora pildora-chica solo-compu" onClick={alCambiar} aria-pressed={prendida}>
      {prendida ? t.quitarMano : t.ponerMano}
    </button>
  )
}

// Selector de idioma. Los idiomas salen de src/idiomas.js (agregar uno = una línea allí)
export function SelectorIdioma({ idioma, alCambiar, id }) {
  const t = useTextos()
  return (
    <label id={id} className="pildora pildora-chica selector-idioma">
      <IconoGlobo />
      <span className="solo-lector">{t.idioma}</span>
      <select value={idioma} onChange={(e) => alCambiar?.(e.target.value)}>
        {IDIOMAS.map((i) => (
          <option key={i.codigo} value={i.codigo} lang={i.codigo}>{i.nombre}</option>
        ))}
      </select>
    </label>
  )
}
