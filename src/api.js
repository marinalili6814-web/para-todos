// Todo lo que habla con el backend (AWS) pasa por aquí.
// Si VITE_API_URL está vacía, usamos datos de ejemplo para poder trabajar sin AWS.
// Formato acordado: sección 6 del PLAN.md. Todas las llamadas mandan "idioma" (ver src/idiomas.js).
import ejemploEs from './datos/ejemplo-explicacion.json'
import ejemploEn from './datos/ejemplo-explicacion-en.json'
import ejemploPt from './datos/ejemplo-explicacion-pt.json'
import ejemploQu from './datos/ejemplo-explicacion-qu.json'
import ejemploNah from './datos/ejemplo-explicacion-nah.json'
import ejemploYua from './datos/ejemplo-explicacion-yua.json'
import { textosPara } from './idioma'
import { crucigramaLocal } from './datos/crucigramas'

// Ejemplos para trabajar sin AWS. Si un idioma no tiene ejemplo, se usa el de español.
const ejemplos = { es: ejemploEs, en: ejemploEn, pt: ejemploPt, qu: ejemploQu, nah: ejemploNah, yua: ejemploYua }

const API = import.meta.env.VITE_API_URL // ej: https://abc123.execute-api.us-east-1.amazonaws.com
export const usandoEjemplo = !API

const MINIMO = 10
const MAXIMO = 4000

const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

// Mensaje amable en el idioma de la persona (textos en src/textos.js -> errores)
const errorAmable = (error, idioma, clave = error) => ({ ok: false, error, mensaje: textosPara(idioma).errores[clave] })

// Revisa el texto antes de mandarlo (también lo revisa el backend)
export function revisarTexto(texto, idioma = 'es') {
  const t = texto.trim()
  if (t.length < MINIMO) return errorAmable('TEXTO_VACIO', idioma)
  if (t.length > MAXIMO) return errorAmable('TEXTO_MUY_LARGO', idioma)
  return null
}

// POST /explicar
export async function explicar(texto, acompanante, idioma = 'es') {
  const problema = revisarTexto(texto, idioma)
  if (problema) return problema

  if (usandoEjemplo) {
    await esperar(2500) // simulamos que la IA está pensando
    return ejemplos[idioma] || ejemplos.es
  }

  try {
    const respuesta = await fetch(`${API}/explicar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto: texto.trim(), acompanante, idioma }),
    })
    const datos = await respuesta.json()
    if (typeof datos.ok !== 'boolean') throw new Error('Respuesta rara')
    return datos
  } catch {
    return errorAmable('ERROR_INTERNO', idioma)
  }
}

// POST /preguntar: una duda sobre un paso
export async function preguntar({ texto, paso, pregunta, acompanante, idioma = 'es' }) {
  const p = pregunta.trim()
  if (p.length < 3) return errorAmable('PREGUNTA_VACIA', idioma)
  if (p.length > 500) return errorAmable('PREGUNTA_MUY_LARGA', idioma)

  if (usandoEjemplo) {
    await esperar(1500)
    return { ok: true, respuesta: textosPara(idioma).respuestaEjemplo(paso) }
  }

  try {
    const r = await fetch(`${API}/preguntar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto, paso, pregunta: p, acompanante, idioma }),
    })
    const datos = await r.json()
    if (typeof datos.ok !== 'boolean') throw new Error('Respuesta rara')
    return datos
  } catch {
    return errorAmable('ERROR_INTERNO', idioma)
  }
}

// POST /logros  (logro = { texto, nombre, acompanante, idioma })
export async function guardarLogro(logro) {
  if (usandoEjemplo) {
    const lista = JSON.parse(localStorage.getItem('logros') || '[]')
    const nuevo = { ...logro, id: crypto.randomUUID().slice(0, 8), fecha: new Date().toISOString() }
    localStorage.setItem('logros', JSON.stringify([nuevo, ...lista].slice(0, 30)))
    return { ok: true, id: nuevo.id, fecha: nuevo.fecha }
  }
  try {
    const r = await fetch(`${API}/logros`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logro),
    })
    return await r.json()
  } catch {
    return errorAmable('ERROR_INTERNO', logro.idioma, 'ERROR_LOGRO')
  }
}

// Logros de ejemplo para que el muro no se vea vacío mientras no hay AWS
const haceDias = (d) => new Date(Date.now() - d * 86400000).toISOString()
const logrosDeEjemplo = [
  { id: 'e1', texto: 'entendió la carta de su banco', nombre: 'Marta', acompanante: 'rosa', fecha: haceDias(0) },
  { id: 'e2', texto: 'sacó su cita médica por internet', nombre: 'Jorge', acompanante: 'lucho', fecha: haceDias(1) },
  { id: 'e3', texto: 'pagó su planilla de agua', nombre: 'Alguien', acompanante: 'rosa', fecha: haceDias(2) },
  { id: 'e4', texto: 'entendió cómo tomar su receta', nombre: 'Luz', acompanante: 'lucho', fecha: haceDias(3) },
]

// GET /logros
export async function leerLogros() {
  if (usandoEjemplo) {
    const propios = JSON.parse(localStorage.getItem('logros') || '[]')
    return { ok: true, logros: [...propios, ...logrosDeEjemplo] }
  }
  try {
    const r = await fetch(`${API}/logros`)
    return await r.json()
  } catch {
    return { ok: true, logros: [] }
  }
}

// POST /crucigrama: la IA inventa palabras y pistas nuevas (así siempre hay variedad).
// Devuelve { titulo, palabras: [{ palabra, pista }] }. El frontend las acomoda en la grilla.
// Sin AWS, o si la IA falla o manda algo raro, usamos un crucigrama de respaldo (src/datos/crucigramas.js).
export async function crucigrama(tema, idioma = 'es', anterior) {
  if (!usandoEjemplo) {
    try {
      const r = await fetch(`${API}/crucigrama`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tema, idioma }),
      })
      const datos = await r.json()
      const palabras = (datos.palabras || []).filter((p) => typeof p.palabra === 'string' && typeof p.pista === 'string')
      if (datos.ok && palabras.length >= 4) return { titulo: datos.titulo || '', palabras, deLaIA: true }
    } catch {
      // seguimos con el de respaldo
    }
  } else {
    await esperar(600) // un ratito, para que se vea "Armando tu crucigrama…"
  }
  return crucigramaLocal(tema, idioma, anterior)
}
