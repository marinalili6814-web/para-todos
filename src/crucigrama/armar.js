// Acomoda una lista de palabras en un crucigrama (sin cuadros negros: solo casillas con letra).
// Entrada: [{ palabra, pista }]. Salida: { filas, columnas, palabras: [{ palabra, pista, fila, col, dir, numero }] }
// dir: 'h' = horizontal, 'v' = vertical.

// "Limón" -> "LIMON", "piña" -> "PIÑA" (quitamos tildes pero dejamos la Ñ)
export function normalizar(texto) {
  return String(texto)
    .toUpperCase()
    .replace(/Ñ/g, '#')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/#/g, 'Ñ')
    .replace(/[^A-ZÑ]/g, '')
}

const clave = (f, c) => `${f},${c}`
const ANCHO_MAXIMO = 9
const ALTO_MAXIMO = 11

// Un intento de armar con un orden de palabras dado
function intentar(lista) {
  const letras = new Map() // "f,c" -> letra
  const sentidos = new Map() // "f,c" -> 'h' | 'v' | 'hv'
  const puestas = []

  function cabe(w, f, c, dir) {
    const df = dir === 'v' ? 1 : 0
    const dc = dir === 'h' ? 1 : 0
    // Antes y después de la palabra tiene que haber espacio
    if (letras.has(clave(f - df, c - dc)) || letras.has(clave(f + df * w.length, c + dc * w.length))) return -1
    let cruces = 0
    for (let i = 0; i < w.length; i++) {
      const ff = f + df * i
      const cc = c + dc * i
      const l = letras.get(clave(ff, cc))
      if (l) {
        if (l !== w[i] || sentidos.get(clave(ff, cc)).includes(dir)) return -1
        cruces++
      } else if (letras.has(clave(ff + dc, cc + df)) || letras.has(clave(ff - dc, cc - df))) {
        return -1 // no puede quedar pegada a otra palabra
      }
    }
    return cruces
  }

  function poner(p, f, c, dir) {
    const w = p.limpia
    for (let i = 0; i < w.length; i++) {
      const k = clave(f + (dir === 'v' ? i : 0), c + (dir === 'h' ? i : 0))
      letras.set(k, w[i])
      sentidos.set(k, (sentidos.get(k) || '') + dir)
    }
    puestas.push({ ...p, fila: f, col: c, dir })
  }

  // Alto y ancho que quedaría el crucigrama con estas casillas extra
  function medidas(extra) {
    let [f0, f1, c0, c1] = [Infinity, -Infinity, Infinity, -Infinity]
    for (const k of [...letras.keys(), ...extra]) {
      const [f, c] = k.split(',').map(Number)
      f0 = Math.min(f0, f); f1 = Math.max(f1, f); c0 = Math.min(c0, c); c1 = Math.max(c1, c)
    }
    return { alto: f1 - f0 + 1, ancho: c1 - c0 + 1 }
  }

  let pendientes = [...lista]
  poner(pendientes.shift(), 0, 0, 'h')
  // Dos vueltas: lo que no entró en la primera, se prueba otra vez al final
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    const quedan = []
    for (const p of pendientes) {
      const w = p.limpia
      let mejor = null
      for (const [k, l] of letras) {
        const [f, c] = k.split(',').map(Number)
        for (let i = 0; i < w.length; i++) {
          if (w[i] !== l) continue
          for (const dir of ['h', 'v']) {
            const ff = dir === 'v' ? f - i : f
            const cc = dir === 'h' ? c - i : c
            const cruces = cabe(w, ff, cc, dir)
            if (cruces < 1) continue
            const celdas = Array.from(w, (_, j) => clave(ff + (dir === 'v' ? j : 0), cc + (dir === 'h' ? j : 0)))
            const { alto, ancho } = medidas(celdas)
            // En celular el ancho es lo que más importa: máximo 9 casillas de ancho y 11 de alto
            if (ancho > ANCHO_MAXIMO || alto > ALTO_MAXIMO) continue
            const puntos = cruces * 10 - ancho * 3 - alto // más cruces y más compacto = mejor
            if (!mejor || puntos > mejor.puntos) mejor = { f: ff, c: cc, dir, puntos }
          }
        }
      }
      if (mejor) poner(p, mejor.f, mejor.c, mejor.dir)
      else quedan.push(p)
    }
    pendientes = quedan
  }
  return puestas
}

// Baraja una copia (para probar distintos órdenes)
function barajar(lista, azar) {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function armarCrucigrama(lista, { maximo = 6, intentos = 40, azar = Math.random } = {}) {
  const vistas = new Set()
  const limpias = lista
    .map((p) => ({ palabra: p.palabra, pista: p.pista, limpia: normalizar(p.palabra) }))
    .filter((p) => p.limpia.length >= 2 && p.limpia.length <= 10 && p.pista && !vistas.has(p.limpia) && vistas.add(p.limpia))
  if (limpias.length < 2) return null

  // Probamos varios órdenes y nos quedamos con el que tenga más palabras y sea más angosto
  const ancho = (ps) => Math.max(...ps.map((p) => p.col + (p.dir === 'h' ? p.limpia.length : 1))) - Math.min(...ps.map((p) => p.col))
  let mejor = []
  for (let n = 0; n < intentos; n++) {
    // La primera vez, la palabra más larga primero; luego órdenes al azar
    const orden = n === 0 ? [...limpias].sort((a, b) => b.limpia.length - a.limpia.length) : barajar(limpias, azar)
    if (orden[0].limpia.length > ANCHO_MAXIMO) continue
    const puestas = intentar(orden).slice(0, maximo)
    if (puestas.length > mejor.length || (puestas.length === mejor.length && ancho(puestas) < ancho(mejor))) mejor = puestas
  }
  if (mejor.length < 3) return null

  // Pasamos todo a coordenadas desde 0 y numeramos (de arriba a abajo, de izquierda a derecha)
  const f0 = Math.min(...mejor.map((p) => p.fila))
  const c0 = Math.min(...mejor.map((p) => p.col))
  const palabras = mejor.map((p) => ({ ...p, fila: p.fila - f0, col: p.col - c0 }))
  const filas = Math.max(...palabras.map((p) => p.fila + (p.dir === 'v' ? p.limpia.length : 1)))
  const columnas = Math.max(...palabras.map((p) => p.col + (p.dir === 'h' ? p.limpia.length : 1)))
  const inicios = [...new Set(palabras.map((p) => clave(p.fila, p.col)))]
    .map((k) => k.split(',').map(Number))
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map(([f, c]) => clave(f, c))
  for (const p of palabras) p.numero = inicios.indexOf(clave(p.fila, p.col)) + 1
  palabras.sort((a, b) => a.numero - b.numero || (a.dir === 'h' ? -1 : 1))
  return { filas, columnas, palabras }
}

// Lista de casillas: "f,c" -> { letra, numero? }
export function casillasDe(crucigrama) {
  const casillas = new Map()
  for (const p of crucigrama.palabras) {
    for (let i = 0; i < p.limpia.length; i++) {
      const k = clave(p.fila + (p.dir === 'v' ? i : 0), p.col + (p.dir === 'h' ? i : 0))
      const actual = casillas.get(k) || { letra: p.limpia[i] }
      if (i === 0) actual.numero = p.numero
      casillas.set(k, actual)
    }
  }
  return casillas
}

// Las casillas de una palabra, en orden
export const celdasDe = (p) =>
  Array.from(p.limpia, (_, i) => clave(p.fila + (p.dir === 'v' ? i : 0), p.col + (p.dir === 'h' ? i : 0)))
