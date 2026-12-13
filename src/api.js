// Todo lo que habla con el backend (AWS) pasa por aquí.
// Si VITE_API_URL está vacía, usamos datos de ejemplo para poder trabajar sin AWS.
// Formato acordado: sección 6 del PLAN.md.
import ejemplo from './datos/ejemplo-explicacion.json'

const API = import.meta.env.VITE_API_URL // ej: https://abc123.execute-api.us-east-1.amazonaws.com
export const usandoEjemplo = !API

const MINIMO = 10
const MAXIMO = 4000

const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

const errorAmable = (error, mensaje) => ({ ok: false, error, mensaje })

// Revisa el texto antes de mandarlo (también lo revisa el backend)
export function revisarTexto(texto) {
  const t = texto.trim()
  if (t.length < MINIMO) {
    return errorAmable('TEXTO_VACIO', 'Cuéntame un poquito más, así te puedo ayudar mejor.')
  }
  if (t.length > MAXIMO) {
    return errorAmable('TEXTO_MUY_LARGO', 'Es bastante texto. ¿Me pegas solo la parte que no entiendes?')
  }
  return null
}

// POST /explicar
export async function explicar(texto, acompanante, idioma = 'es') {
  const problema = revisarTexto(texto)
  if (problema) return problema

  if (usandoEjemplo) {
    await esperar(2500) // simulamos que la IA está pensando
    return ejemplo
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
    return errorAmable('ERROR_INTERNO', 'Uy, se me fue la señal un momentito. ¿Probamos otra vez?')
  }
}

// POST /preguntar: una duda sobre un paso
export async function preguntar({ texto, paso, pregunta, acompanante, idioma = 'es' }) {
  const p = pregunta.trim()
  if (p.length < 3) {
    return errorAmable('PREGUNTA_VACIA', 'Cuéntame qué parte no entendiste, con tus palabras.')
  }
  if (p.length > 500) {
    return errorAmable('PREGUNTA_MUY_LARGA', '¿Me lo preguntas un poquito más corto?')
  }

  if (usandoEjemplo) {
    await esperar(1500)
    return {
      ok: true,
      respuesta: `Claro, te lo explico de otra forma. En este paso solo tienes que hacer esto: ${paso.texto} Si algo sigue sin quedar claro, pregúntame otra vez, sin pena.`,
    }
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
    return errorAmable('ERROR_INTERNO', 'Uy, se me fue la señal un momentito. ¿Me preguntas otra vez?')
  }
}

// POST /logros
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
    return errorAmable('ERROR_INTERNO', 'No pude guardar tu logro, pero igual lo lograste.')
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
