// Voz del navegador: leer en voz alta (gratis, sin AWS).
// Funciona mejor en Chrome y Edge.

function elegirVoz() {
  const voces = window.speechSynthesis.getVoices()
  return (
    voces.find((v) => v.lang === 'es-EC') ||
    voces.find((v) => v.lang === 'es-US') ||
    voces.find((v) => v.lang === 'es-MX') ||
    voces.find((v) => v.lang.startsWith('es'))
  )
}

export const hayVoz = () => typeof window !== 'undefined' && 'speechSynthesis' in window

export function hablar(texto) {
  if (!hayVoz() || !texto) return
  window.speechSynthesis.cancel() // corta lo anterior para no encimar
  const frase = new SpeechSynthesisUtterance(texto)
  frase.lang = 'es-ES'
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
  r.lang = 'es-EC'
  r.continuous = true
  r.interimResults = false
  return r
}
