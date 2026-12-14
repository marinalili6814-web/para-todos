// Voz: leer en voz alta y dictado.
// - Por defecto usa la voz del navegador (gratis, sin AWS). Funciona mejor en Edge y Chrome.
// - Tía Rosa habla con voz de mujer y Don Lucho con voz de hombre, en el idioma elegido.
// - Si Alex activa Amazon Polly (PLAN.md 6.7), se usa Polly y el navegador queda de respaldo.
// App.jsx avisa el idioma y el acompañante con usarIdiomaDeVoz() y usarAcompananteDeVoz().
import { infoIdioma } from './idiomas'

let idiomaActual = infoIdioma('es')
let acompananteActual = null // 'rosa' | 'lucho' | null (todavía no eligió)

export function usarIdiomaDeVoz(codigo) {
  idiomaActual = infoIdioma(codigo)
}
export function usarAcompananteDeVoz(id) {
  acompananteActual = id || null
}

// ---------- Elegir la voz del navegador ----------

// Qué voz busca cada acompañante, y el tono de respaldo si no hay voz de ese género
const GENERO = { rosa: 'mujer', lucho: 'hombre' }
const TONO_RESPALDO = { rosa: 1.2, lucho: 0.75 } // 1 = normal; más alto = más agudo

// Nombres de voces conocidas (Edge "Natural", Windows, Mac, Android, Google).
// Si una voz no está aquí, igual puede salir elegida por idioma, solo que sin saber su género.
const NOMBRES = {
  mujer: [
    // español
    'dalia', 'sabina', 'helena', 'laura', 'elvira', 'paloma', 'andrea', 'paulina', 'monica', 'marisol',
    'lupe', 'mia', 'penelope', 'conchita', 'lucia', 'elena', 'salome', 'renata', 'larissa', 'beatriz',
    'camila', 'carlota', 'catalina', 'ximena', 'valentina', 'karla', 'marta', 'hilda', 'abril', 'irene',
    'nuria', 'teresa', 'veronica', 'yolanda', 'belkys', 'tania', 'sofia',
    // inglés
    'zira', 'jenny', 'aria', 'samantha', 'karen', 'victoria', 'susan', 'hazel', 'emma', 'ava', 'allison',
    'joanna', 'salli', 'kimberly', 'michelle', 'moira', 'tessa', 'fiona', 'kendra', 'ivy', 'libby', 'sonia',
    // portugués
    'francisca', 'maria', 'luciana', 'vitoria', 'thalita', 'brenda', 'leila', 'manuela', 'giovanna', 'fernanda',
    'female', 'mujer', 'femenina',
  ],
  hombre: [
    // español
    'jorge', 'raul', 'pablo', 'alvaro', 'alonso', 'luis', 'gonzalo', 'tomas', 'juan', 'diego', 'carlos',
    'enrique', 'miguel', 'andres', 'pedro', 'gerardo', 'cecilio', 'emilio', 'federico', 'mateo', 'arnau',
    'dario', 'elias', 'saul', 'sergio', 'jose', 'rodrigo', 'jaime', 'yago', 'liberto',
    // inglés
    'david', 'guy', 'mark', 'alex', 'daniel', 'fred', 'tom', 'george', 'matthew', 'joey', 'justin',
    'christopher', 'eric', 'ryan', 'aaron', 'oliver', 'arthur', 'rishi', 'brian', 'roger', 'steffan',
    // portugués
    'antonio', 'thiago', 'felipe', 'ricardo', 'fabio', 'humberto', 'julio', 'nicolau', 'valerio', 'donato',
    'male', 'hombre', 'masculina',
  ],
}

// "Microsoft Dalia Online (Natural) - Spanish (Mexico)" -> ['microsoft', 'dalia', 'online', ...]
const palabras = (nombre) =>
  nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z]+/).filter(Boolean)

export function generoDeVoz(voz) {
  const p = palabras(voz.name)
  if (p.some((x) => NOMBRES.mujer.includes(x))) return 'mujer'
  if (p.some((x) => NOMBRES.hombre.includes(x))) return 'hombre'
  // Las voces de Google sin "Male" en el nombre (Google español, Google US English...) son de mujer
  if (p[0] === 'google') return 'mujer'
  return null
}

// Da puntos a cada voz del idioma y se queda con la mejor.
// Lo más importante es el género del acompañante; después que suene natural; después el país.
export function elegirVoz(voces, idioma = idiomaActual, acompanante = acompananteActual) {
  const prefijo = idioma.voz.slice(0, 2)
  const quiero = GENERO[acompanante]
  let mejor = null
  let puntos = -1
  for (const v of voces) {
    const lang = v.lang.replace('_', '-')
    if (!lang.toLowerCase().startsWith(prefijo)) continue
    let p = 0
    if (quiero && generoDeVoz(v) === quiero) p += 100
    if (/natural|online|neural|premium|enhanced/i.test(v.name)) p += 20
    if (lang === idioma.voz) p += 8
    else if (prefijo === 'es' && /^es-(US|MX|419|CO|EC|PE)/i.test(lang)) p += 4 // español latino
    if (p > puntos) { mejor = v; puntos = p }
  }
  return mejor
}

// ---------- Hablar ----------

const API = import.meta.env.VITE_API_URL
// Polly se activa solo si Alex hace la ruta POST /voz y se pone VITE_VOZ_POLLY=si en el .env
const usarPolly = Boolean(API) && import.meta.env.VITE_VOZ_POLLY === 'si'
let audio = null // audio de Polly que está sonando
let turno = 0 // para no encimar si se pide hablar dos veces seguidas

export const hayVoz = () => typeof window !== 'undefined' && ('speechSynthesis' in window || usarPolly)

export function hablar(texto) {
  if (!texto || !hayVoz()) return
  callar()
  const miTurno = turno
  if (usarPolly) {
    hablarConPolly(texto, miTurno).catch(() => { if (miTurno === turno) hablarConNavegador(texto) })
  } else {
    hablarConNavegador(texto)
  }
}

function hablarConNavegador(texto) {
  if (!('speechSynthesis' in window)) return
  const frase = new SpeechSynthesisUtterance(texto)
  frase.lang = idiomaActual.voz
  const voz = elegirVoz(window.speechSynthesis.getVoices())
  if (voz) {
    frase.voice = voz
    frase.lang = voz.lang
  }
  // Respaldo: si no encontramos voz del género del acompañante, cambiamos el tono
  const quiero = GENERO[acompananteActual]
  frase.pitch = quiero && (!voz || generoDeVoz(voz) !== quiero) ? TONO_RESPALDO[acompananteActual] : 1
  frase.rate = 0.9 // un poquito más lento
  window.speechSynthesis.speak(frase)
}

// POST /voz -> { ok: true, audio: "<mp3 en base64>" }  (ver PLAN.md 6.7)
async function hablarConPolly(texto, miTurno) {
  const r = await fetch(`${API}/voz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texto, acompanante: acompananteActual || 'rosa', idioma: idiomaActual.codigo }),
  })
  const datos = await r.json()
  if (!datos.ok || !datos.audio) throw new Error('Sin audio')
  if (miTurno !== turno) return // mientras llegaba, se pidió otra cosa o se calló
  audio = new Audio(`data:audio/mpeg;base64,${datos.audio}`)
  await audio.play()
}

export function callar() {
  turno++
  if (audio) { audio.pause(); audio = null }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
}

// Algunos navegadores cargan las voces un ratito después: pedirlas temprano las deja listas
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices()
  window.speechSynthesis.addEventListener?.('voiceschanged', () => window.speechSynthesis.getVoices())
}

// ---------- Dictado: convertir lo que dice la persona en texto ----------

export const hayDictado = () =>
  typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)

const unir = (a, b) => (a && b ? a + ' ' + b : a || b)

// En Android el modo continuo repite frases, así que ahí escuchamos frase por frase
// y volvemos a empezar solos.
const esAndroid = () => typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent)

// Escucha hasta que la persona toca "terminar". El navegador corta solo después de un
// silencio o de cada frase; cuando pasa, volvemos a prender el micrófono sin perder lo dicho.
// alCambiar(dicho, enProceso): dicho = frases ya seguras, enProceso = lo que todavía está oyendo.
export function empezarDictado({ alCambiar, alTerminar, alError }) {
  const Reconocer = window.SpeechRecognition || window.webkitSpeechRecognition
  let activo = true
  let terminado = false
  let dicho = ''
  let silencios = 0
  let r = null

  function terminar() {
    if (terminado) return
    terminado = true
    activo = false
    alTerminar?.()
  }

  function arrancar() {
    r = new Reconocer()
    r.lang = idiomaActual.dictado
    r.continuous = !esAndroid()
    r.interimResults = true
    r.onresult = (e) => {
      silencios = 0
      let enProceso = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const frase = e.results[i][0].transcript.trim()
        if (e.results[i].isFinal) dicho = unir(dicho, frase)
        else enProceso = unir(enProceso, frase)
      }
      alCambiar(dicho, enProceso)
    }
    r.onstart = () => console.info('[dictado] escuchando en', r.lang)
    r.onerror = (e) => {
      console.warn('[dictado] error:', e.error, e.message || '')
      if (e.error === 'no-speech') { silencios++; return }
      if (e.error === 'aborted') return
      activo = false
      alError?.(e.error)
    }
    r.onend = () => {
      alCambiar(dicho, '')
      // Si la persona no dijo nada en un buen rato (unos 3 cortes seguidos), paramos.
      if (activo && silencios < 3) {
        setTimeout(() => {
          if (!activo) return terminar()
          try { arrancar() } catch { terminar() }
        }, 120)
      } else {
        terminar()
      }
    }
    r.start()
  }

  try { arrancar() } catch { terminar(); alError?.('start') }
  return {
    parar() {
      activo = false
      try { r?.stop() } catch { terminar() }
    },
  }
}

export { unir as unirTexto }
