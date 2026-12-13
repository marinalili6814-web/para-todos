// Voz del navegador: leer en voz alta y dictado (gratis, sin AWS).
// Funciona mejor en Chrome y Edge.
// El idioma lo pone App.jsx con usarIdiomaDeVoz() (ver src/idiomas.js).
import { infoIdioma } from './idiomas'

let actual = infoIdioma('es')

export function usarIdiomaDeVoz(codigo) {
  actual = infoIdioma(codigo)
}

// Busca la voz del idioma: primero la exacta (es-EC), luego cualquiera del mismo idioma (es-*)
function elegirVoz() {
  const voces = window.speechSynthesis.getVoices()
  const prefijo = actual.voz.slice(0, 2)
  return (
    voces.find((v) => v.lang === actual.voz) ||
    (prefijo === 'es' && (voces.find((v) => v.lang === 'es-US') || voces.find((v) => v.lang === 'es-MX'))) ||
    voces.find((v) => v.lang.startsWith(prefijo))
  )
}

export const hayVoz = () => typeof window !== 'undefined' && 'speechSynthesis' in window

export function hablar(texto) {
  if (!hayVoz() || !texto) return
  window.speechSynthesis.cancel() // corta lo anterior para no encimar
  const frase = new SpeechSynthesisUtterance(texto)
  frase.lang = actual.voz
  const voz = elegirVoz()
  if (voz) frase.voice = voz
  frase.rate = 0.9 // un poquito más lento
  window.speechSynthesis.speak(frase)
}

export function callar() {
  if (hayVoz()) window.speechSynthesis.cancel()
}

// Dictado: convertir lo que dice la persona en texto
export const hayDictado = () =>
  typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)

export function crearDictado() {
  const Reconocer = window.SpeechRecognition || window.webkitSpeechRecognition
  const r = new Reconocer()
  r.lang = actual.dictado
  r.continuous = true
  r.interimResults = false
  return r
}
