// El idioma elegido se comparte con todas las pantallas por medio de un "contexto" de React.
// En cada pantalla: const t = useTextos()  ->  t.inicio.titulo, t.volver, etc.
import { createContext, useContext, useMemo } from 'react'
import { textos } from './textos'
import { acompanantes } from './acompanantes'
import { IDIOMA_BASE } from './idiomas'

export const IdiomaContext = createContext(IDIOMA_BASE)

export const useIdioma = () => useContext(IdiomaContext)

// Junta los textos del idioma con los de español: lo que falte, sale en español
function juntar(base, propio) {
  if (!propio) return base
  const r = { ...base }
  for (const k of Object.keys(propio)) {
    const b = base[k]
    const p = propio[k]
    r[k] = b && p && typeof b === 'object' && typeof p === 'object' && !Array.isArray(b) ? juntar(b, p) : p
  }
  return r
}

const cache = {}
export function textosPara(idioma) {
  if (!cache[idioma]) cache[idioma] = juntar(textos[IDIOMA_BASE], textos[idioma])
  return cache[idioma]
}

export const useTextos = () => textosPara(useIdioma())

// Acompañante con sus frases en el idioma elegido.
// useMemo: el objeto solo cambia si cambia el acompañante o el idioma
// (así las pantallas no vuelven a hablar en cada tecla que se escribe).
export function useAcompanante(id) {
  const t = useTextos()
  return useMemo(() => acompanantes[id] && { ...acompanantes[id], ...t.acompanantes[id] }, [id, t])
}
