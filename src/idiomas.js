// Lista de idiomas de la app.
// Para agregar uno nuevo (por ejemplo náhuatl "nah" o guaraní "gn"):
//   1. Agrega una entrada aquí abajo.
//   2. Agrega sus textos en src/textos.js (lo que falte se muestra en español).
//   3. (Opcional) Agrega un ejemplo en src/datos/ para el modo sin AWS.
//   4. Avísale a Alex para que el backend también lo acepte (PLAN.md 6.6).
//
// codigo:   lo que se manda al backend en "idioma"
// nombre:   cómo se llama el idioma en ese mismo idioma (así lo reconoce quien lo habla)
// voz:      idioma de la voz del navegador para leer en voz alta
// dictado:  idioma del micrófono (reconocimiento de voz del navegador)
// vozPropia: false si el navegador no tiene voz para ese idioma (se usa la más parecida)
// borrador: true si la traducción todavía no la revisó un hablante

export const IDIOMAS = [
  { codigo: 'es', nombre: 'Español', voz: 'es-EC', dictado: 'es-EC', vozPropia: true, borrador: false },
  { codigo: 'en', nombre: 'English', voz: 'en-US', dictado: 'en-US', vozPropia: true, borrador: false },
  { codigo: 'pt', nombre: 'Português', voz: 'pt-BR', dictado: 'pt-BR', vozPropia: true, borrador: false },
  // Kichwa de Ecuador (Kichwa unificado). Los navegadores no traen voz ni dictado en kichwa:
  // usamos la voz en español, que suena parecido porque el alfabeto unificado se lee casi igual.
  { codigo: 'qu', nombre: 'Kichwa (Runa Shimi)', voz: 'es-EC', dictado: 'es-EC', vozPropia: false, borrador: true },
  // Náhuatl y maya yucateco (México). Tampoco hay voz ni dictado: usamos el español de México.
  { codigo: 'nah', nombre: 'Náhuatl (Nawatlahtolli)', voz: 'es-MX', dictado: 'es-MX', vozPropia: false, borrador: true },
  { codigo: 'yua', nombre: "Maya (Maayat'aan)", voz: 'es-MX', dictado: 'es-MX', vozPropia: false, borrador: true },
]

export const IDIOMA_BASE = 'es'

export const infoIdioma = (codigo) => IDIOMAS.find((i) => i.codigo === codigo) || IDIOMAS[0]

// Primera visita: usamos el idioma del navegador si lo tenemos; si no, español
export function idiomaInicial() {
  const guardado = localStorage.getItem('idioma')
  if (guardado && IDIOMAS.some((i) => i.codigo === guardado)) return guardado
  const delNavegador = (navigator.language || '').slice(0, 2).toLowerCase()
  return IDIOMAS.some((i) => i.codigo === delNavegador) ? delNavegador : IDIOMA_BASE
}
