// "Para despejarte": un crucigrama cortito, con palabras fáciles.
// Las palabras y pistas vienen de la IA (POST /crucigrama) o de los de respaldo, y aquí se acomodan.
import { useEffect, useMemo, useRef, useState } from 'react'
import { crucigrama as pedirCrucigrama } from '../api'
import { armarCrucigrama, casillasDe, celdasDe, normalizar } from '../crucigrama/armar'
import { crucigramaLocal, TEMAS } from '../datos/crucigramas'
import { useAcompanante, useIdioma, useTextos } from '../idioma'
import { hablar, callar } from '../voz'
import { Nota } from '../dibujos'
import {
  IconoAltavoz, IconoFlechaIzquierda, IconoFlechaDerecha,
  IconoComida, IconoAnimales, IconoRefranes, IconoTramites, IconoSorpresa,
} from '../iconos'

const ICONOS_TEMA = {
  comida: <IconoComida />,
  animales: <IconoAnimales />,
  refranes: <IconoRefranes />,
  tramites: <IconoTramites />,
  sorpresa: <IconoSorpresa />,
}

export default function Crucigrama({ acompanante, narracion, alVolver }) {
  const a = useAcompanante(acompanante || 'rosa')
  const idioma = useIdioma()
  const t = useTextos().crucigrama
  const escuchar = useTextos().escuchar

  const [tema, setTema] = useState(null)
  const [juego, setJuego] = useState(null) // { titulo, filas, columnas, palabras, casillas }
  const [letras, setLetras] = useState({})
  const [activa, setActiva] = useState(0)
  const [reveladas, setReveladas] = useState(() => new Set())
  const inputs = useRef({})
  const yaEstabaAhi = useRef(false) // para saber si se tocó dos veces la misma casilla

  useEffect(() => callar, [])

  async function empezar(nuevoTema) {
    callar()
    setTema(nuevoTema)
    setJuego(null)
    const c = await pedirCrucigrama(nuevoTema, idioma, juego?.titulo)
    // Si lo que mandó la IA no se puede acomodar, usamos uno de respaldo
    const armado = armarCrucigrama(c.palabras) || armarCrucigrama(crucigramaLocal(nuevoTema, idioma).palabras)
    setJuego({ titulo: c.titulo, ...armado, casillas: casillasDe(armado) })
    setLetras({})
    setReveladas(new Set())
    setActiva(0)
  }

  const palabra = juego?.palabras[activa]
  const celdasActivas = useMemo(() => (palabra ? celdasDe(palabra) : []), [palabra])
  const llenas = juego && [...juego.casillas.keys()].every((k) => letras[k])
  const completo = llenas && [...juego.casillas].every(([k, c]) => letras[k] === c.letra)

  // Al completar: el acompañante felicita
  useEffect(() => {
    if (completo && narracion) hablar(a.frases.celebracion)
  }, [completo, narracion, a])

  // Si todo está lleno pero algo no calza, marcamos esas casillas
  const malas = new Set(llenas && !completo ? [...juego.casillas].filter(([k, c]) => letras[k] !== c.letra).map(([k]) => k) : [])

  const enfocar = (k) => inputs.current[k]?.focus()

  function elegirPalabra(i) {
    setActiva(i)
    const celdas = celdasDe(juego.palabras[i])
    enfocar(celdas.find((k) => !letras[k]) || celdas[0])
  }

  // Al tocar una casilla: si es parte de dos palabras, cambia entre horizontal y vertical
  function alEnfocar(k) {
    // Usamos la palabra activa más reciente (no la de este dibujo, que puede estar atrasada)
    setActiva((actual) => {
      const p = juego.palabras[actual]
      if (celdasDe(p).includes(k)) return actual
      const mismaDir = juego.palabras.findIndex((x) => x.dir === p.dir && celdasDe(x).includes(k))
      return mismaDir >= 0 ? mismaDir : juego.palabras.findIndex((x) => celdasDe(x).includes(k))
    })
  }
  function alTocar(k) {
    if (!yaEstabaAhi.current) return
    const otra = juego.palabras.findIndex((p, i) => i !== activa && celdasDe(p).includes(k))
    if (otra >= 0 && celdasActivas.includes(k)) setActiva(otra)
  }

  function escribir(k, valor) {
    const letra = normalizar(valor).slice(-1)
    setLetras((l) => ({ ...l, [k]: letra }))
    if (letra) {
      const i = celdasActivas.indexOf(k)
      if (i >= 0 && i < celdasActivas.length - 1) enfocar(celdasActivas[i + 1])
    }
  }

  function tecla(k, e) {
    const i = celdasActivas.indexOf(k)
    if (e.key === 'Backspace' && !letras[k] && i > 0) {
      e.preventDefault()
      const atras = celdasActivas[i - 1]
      setLetras((l) => ({ ...l, [atras]: '' }))
      enfocar(atras)
      return
    }
    const mover = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key]
    if (!mover) return
    e.preventDefault()
    let [f, c] = k.split(',').map(Number)
    for (let paso = 0; paso < 12; paso++) {
      f += mover[0]; c += mover[1]
      if (juego.casillas.has(`${f},${c}`)) { enfocar(`${f},${c}`); return }
    }
  }

  // "Dame una pista": pone la primera letra que falta (o que está mal) de la palabra elegida
  function darPista() {
    const lista = celdasActivas.length ? celdasActivas : [...juego.casillas.keys()]
    const k = lista.find((x) => letras[x] !== juego.casillas.get(x).letra)
    if (!k) return
    setLetras((l) => ({ ...l, [k]: juego.casillas.get(k).letra }))
    setReveladas((r) => new Set(r).add(k))
    enfocar(k)
  }

  const textoPista = (p) => `${t.pistaDe(p.numero, t[p.dir])}: ${p.pista}`

  // ---- Elegir tema ----
  if (!tema) {
    return (
      <>
        <button className="pildora pildora-chica" onClick={alVolver}>
          <IconoFlechaIzquierda /> {t.volver}
        </button>
        <Nota className="nota-saludo">{t.nota}</Nota>
        <h1 className="titulo-grande">{t.titulo}</h1>
        <p className="bajada">{t.bajada}</p>
        <div className="acciones fila temas-crucigrama">
          {[...TEMAS, 'sorpresa'].map((id) => (
            <button key={id} className="pildora pildora-grande" onClick={() => empezar(id)}>
              {ICONOS_TEMA[id]} {t.temas[id]}
            </button>
          ))}
        </div>
      </>
    )
  }

  // ---- Armando ----
  if (!juego) {
    return (
      <div className="pensando" role="status" aria-live="polite">
        <span className="sticker sticker-pensando" style={{ background: a.colorFondo }}>
          <img src={a.imagen} alt="" />
        </span>
        <h1 className="titulo-grande">{t.armando}</h1>
        <div className="puntitos" aria-hidden="true"><span /><span /><span /></div>
      </div>
    )
  }

  // ---- Jugando ----
  return (
    <>
      <button className="pildora pildora-chica" onClick={() => setTema(null)}>
        <IconoFlechaIzquierda /> {t.cambiarTema}
      </button>

      <Nota className="nota-saludo">{t.nota}</Nota>
      <h1 className="titulo-grande">{(juego.titulo || t.titulo).toLowerCase()}</h1>

      {completo ? (
        <div className="habla crucigrama-listo" role="status">
          <span className="sticker sticker-mini" style={{ background: a.colorFondo }}>
            <img src={a.imagen} alt="" />
          </span>
          <p className="globo"><strong>{t.completo}</strong> {a.frases.celebracion}</p>
        </div>
      ) : (
        <div className="pista-actual" aria-live="polite">
          <p>{palabra && textoPista(palabra)}</p>
          <button className="pildora pildora-chica" onClick={() => hablar(palabra?.pista)} aria-label={t.escucharPista}>
            <IconoAltavoz /> {escuchar}
          </button>
        </div>
      )}

      <div className="crucigrama-layout">
        <div className="grilla" style={{ '--columnas': juego.columnas }} role="group" aria-label={juego.titulo || t.titulo}>
          {Array.from({ length: juego.filas * juego.columnas }, (_, n) => {
            const k = `${Math.floor(n / juego.columnas)},${n % juego.columnas}`
            const casilla = juego.casillas.get(k)
            if (!casilla) return <span key={k} className="celda-vacia" aria-hidden="true" />
            const enActiva = celdasActivas.includes(k)
            const clases = ['celda', enActiva && 'en-activa', reveladas.has(k) && 'revelada', malas.has(k) && 'mala', completo && 'bien']
            return (
              <label key={k} className={clases.filter(Boolean).join(' ')}>
                {casilla.numero && <span className="celda-numero" aria-hidden="true">{casilla.numero}</span>}
                <input
                  ref={(el) => { inputs.current[k] = el }}
                  value={letras[k] || ''}
                  onChange={(e) => escribir(k, e.target.value)}
                  onKeyDown={(e) => tecla(k, e)}
                  onFocus={() => alEnfocar(k)}
                  onPointerDown={() => { yaEstabaAhi.current = document.activeElement === inputs.current[k] }}
                  onClick={() => alTocar(k)}
                  disabled={completo}
                  maxLength={2}
                  autoComplete="off" autoCorrect="off" autoCapitalize="characters" spellCheck={false}
                  aria-invalid={malas.has(k) || undefined}
                  aria-label={enActiva ? t.casilla(palabra.numero, t[palabra.dir], celdasActivas.indexOf(k) + 1, celdasActivas.length) : undefined}
                />
              </label>
            )
          })}
        </div>

        <div className="pistas">
          {['h', 'v'].map((dir) => (
            <section key={dir}>
              <h2 className="pistas-titulo">{dir === 'h' ? t.horizontales : t.verticales}</h2>
              <ol className="pistas-lista">
                {juego.palabras.map((p, i) => p.dir === dir && (
                  <li key={i}>
                    <button className={i === activa ? 'pista activa' : 'pista'} onClick={() => elegirPalabra(i)}
                      aria-current={i === activa || undefined}>
                      <strong>{p.numero}.</strong> {p.pista}
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>

      {malas.size > 0 && !completo && <p className="aviso-amable" role="alert">{t.casi}</p>}

      <div className="acciones fila">
        {!completo && (
          <button className="pildora pildora-grande" onClick={darPista}>{t.darPista}</button>
        )}
        <button className={completo ? 'pildora pildora-grande pildora-principal' : 'pildora pildora-grande'} onClick={() => empezar(tema)}>
          {t.otro} <IconoFlechaDerecha />
        </button>
        <button className="pildora pildora-grande" onClick={alVolver}>
          <IconoFlechaIzquierda /> {t.volver}
        </button>
      </div>
    </>
  )
}
