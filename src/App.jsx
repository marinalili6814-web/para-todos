import { useEffect, useState } from 'react'
import Inicio from './pantallas/Inicio'
import ElegirAcompanante from './pantallas/ElegirAcompanante'
import Narracion from './pantallas/Narracion'
import Cuentame from './pantallas/Cuentame'
import Pensando from './pantallas/Pensando'
import Explicacion from './pantallas/Explicacion'
import PasoAPaso from './pantallas/PasoAPaso'
import Celebracion from './pantallas/Celebracion'
import Muro from './pantallas/Muro'
import Crucigrama from './pantallas/Crucigrama'
import { explicar } from './api'
import Tutorial from './Tutorial'
import { BotonVoz, BotonesLetra, BotonMano, SelectorIdioma } from './Controles'
import { NIVELES_LETRA, NIVEL_NORMAL } from './letra'
import { hayVoz, callar, usarIdiomaDeVoz, usarAcompananteDeVoz } from './voz'
import { idiomaInicial, infoIdioma } from './idiomas'
import { IdiomaContext, textosPara } from './idioma'
import ManoCursor from './ManoCursor'
import logoManos from './assets/logo-manos.svg'

function App() {
  // Tamaño de letra (A– / A+): se recuerda aunque se cierre la página
  const [nivel, setNivel] = useState(() => {
    const n = Number(localStorage.getItem('nivelLetra'))
    return Number.isInteger(n) && n >= 0 && n < NIVELES_LETRA.length && localStorage.getItem('nivelLetra') !== null ? n : NIVEL_NORMAL
  })
  // Idioma de la app ('es', 'en', 'pt', 'qu'...). Se recuerda. La lista está en src/idiomas.js
  const [idioma, setIdioma] = useState(idiomaInicial)
  const t = textosPara(idioma)
  usarIdiomaDeVoz(idioma)

  // Avisamos al navegador (y a los lectores de pantalla) en qué idioma está la página
  useEffect(() => { document.documentElement.lang = idioma }, [idioma])

  function cambiarIdioma(codigo) {
    callar()
    localStorage.setItem('idioma', codigo)
    setIdioma(codigo)
  }

  // Lo que escribió la persona y lo que respondió la IA
  const [texto, setTexto] = useState('')
  const [resultado, setResultado] = useState(null)

  // ¿Se está mostrando el mini tutorial?
  const [tutorial, setTutorial] = useState(false)
  // En qué pantalla estamos: 'inicio' | 'elegir' | 'narracion' | 'cuentame' | 'pensando' | 'explicacion' | 'pasos' | 'logro' | 'muro' | 'crucigrama'
  const [pantalla, setPantalla] = useState('inicio')
  // A qué pantalla vuelve el crucigrama (se puede abrir desde el inicio o desde el muro)
  const [volverDesdeCrucigrama, setVolverDesdeCrucigrama] = useState('inicio')
  function abrirCrucigrama(desde) {
    setVolverDesdeCrucigrama(desde)
    setPantalla('crucigrama')
  }

  // 'rosa' o 'lucho' (se recuerda para la próxima vez)
  const [acompanante, setAcompanante] = useState(localStorage.getItem('acompanante'))
  // La voz cambia según quién acompaña: Tía Rosa = voz de mujer, Don Lucho = voz de hombre
  usarAcompananteDeVoz(acompanante)

  // Leer en voz alta: null = todavía no preguntamos, true = sí, false = no
  const guardada = localStorage.getItem('narracion')
  const [narracion, setNarracion] = useState(guardada === null ? null : guardada === 'si')

  function elegirNarracion(si) {
    localStorage.setItem('narracion', si ? 'si' : 'no')
    setNarracion(si)
    if (!si) callar()
  }

  // Mano que sigue al mouse (solo en computadora). Prendida por defecto.
  const [mano, setMano] = useState(localStorage.getItem('mano') !== 'no')

  function cambiarMano() {
    localStorage.setItem('mano', mano ? 'no' : 'si')
    setMano(!mano)
  }

  function cambiarLetra(n) {
    const nuevo = Math.min(Math.max(n, 0), NIVELES_LETRA.length - 1) // con límites
    localStorage.setItem('nivelLetra', String(nuevo))
    setNivel(nuevo)
  }

  async function pedirExplicacion() {
    setPantalla('pensando')
    const r = await explicar(texto, acompanante, idioma)
    setResultado(r)
    setPantalla('explicacion')
  }

  function empezar() {
    // El tutorial solo se muestra la primera vez
    if (localStorage.getItem('tutorialVisto') === 'si') setPantalla('elegir')
    else setTutorial(true)
  }

  const hayMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches

  // Pasos del tutorial: qué botón se muestra, qué se explica y a dónde vuela
  const pasosTutorial = [
    {
      destino: 'control-idioma',
      titulo: t.tutorial.idiomaTitulo,
      texto: t.tutorial.idiomaTexto,
      copia: <SelectorIdioma idioma={idioma} />,
    },
    hayVoz() && {
      destino: 'control-voz',
      titulo: t.tutorial.vozTitulo,
      texto: t.tutorial.vozTexto,
      copia: <BotonVoz prendida={narracion === true} />,
    },
    {
      destino: 'control-letra',
      titulo: t.tutorial.letraTitulo,
      texto: t.tutorial.letraTexto,
      copia: <BotonesLetra nivel={nivel} />,
    },
    hayMouse && {
      destino: 'control-mano',
      titulo: t.tutorial.manoTitulo,
      texto: t.tutorial.manoTexto,
      copia: <BotonMano prendida={mano} />,
    },
  ].filter(Boolean)

  return (
    <IdiomaContext.Provider value={idioma}>
    <div className="pagina" style={{ fontSize: NIVELES_LETRA[nivel] }}>
      <header className={tutorial ? 'barra encima' : 'barra'}>
        <span className="marca">
          <img className="marca-logo" src={logoManos} alt="" aria-hidden="true" />
          para todos
        </span>
        <div className="barra-botones">
          <SelectorIdioma id="control-idioma" idioma={idioma} alCambiar={cambiarIdioma} />
          {hayVoz() && (
            <BotonVoz id="control-voz" prendida={narracion === true}
              alCambiar={() => elegirNarracion(narracion !== true)} />
          )}
          <BotonMano id="control-mano" prendida={mano} alCambiar={cambiarMano} />
          <BotonesLetra id="control-letra" nivel={nivel} alCambiar={cambiarLetra} />
        </div>
      </header>
      {/* Aviso honesto si la voz o el micrófono no existen en este idioma (ej. kichwa) */}
      {!infoIdioma(idioma).vozPropia && t.avisoIdioma && <p className="aviso-idioma">{t.avisoIdioma}</p>}

      <main className="contenido" key={pantalla}>
        {pantalla === 'inicio' && (
          <Inicio alEmpezar={empezar} alVerMuro={() => setPantalla('muro')} alCrucigrama={() => abrirCrucigrama('inicio')} />
        )}

        {pantalla === 'elegir' && (
          <ElegirAcompanante
            elegidoAntes={acompanante}
            alVolver={() => setPantalla('inicio')}
            alConfirmar={(id) => {
              localStorage.setItem('acompanante', id)
              setAcompanante(id)
              // La primera vez preguntamos por la voz; después ya se recuerda
              setPantalla(narracion === null && hayVoz() ? 'narracion' : 'cuentame')
            }}
          />
        )}

        {pantalla === 'narracion' && (
          <Narracion
            acompanante={acompanante}
            alVolver={() => setPantalla('elegir')}
            alElegir={(si) => { elegirNarracion(si); setPantalla('cuentame') }}
          />
        )}

        {pantalla === 'cuentame' && (
          <Cuentame
            acompanante={acompanante}
            narracion={narracion === true}
            texto={texto}
            setTexto={setTexto}
            alExplicar={pedirExplicacion}
            alVolver={() => setPantalla('elegir')}
          />
        )}

        {pantalla === 'pensando' && (
          <Pensando acompanante={acompanante} narracion={narracion === true} />
        )}

        {pantalla === 'explicacion' && resultado && (
          <Explicacion
            acompanante={acompanante}
            narracion={narracion === true}
            resultado={resultado}
            alCorregir={() => setPantalla('cuentame')}
            alPasoAPaso={() => setPantalla('pasos')}
          />
        )}

        {pantalla === 'pasos' && resultado?.ok && (
          <PasoAPaso
            acompanante={acompanante}
            narracion={narracion === true}
            pasos={resultado.pasos}
            textoOriginal={texto}
            alVolver={() => setPantalla('explicacion')}
            alTerminar={() => setPantalla('logro')}
          />
        )}

        {pantalla === 'logro' && resultado?.ok && (
          <Celebracion
            acompanante={acompanante}
            narracion={narracion === true}
            logro={resultado.logroSugerido}
            despedida={resultado.despedida}
            alVerMuro={() => setPantalla('muro')}
          />
        )}

        {pantalla === 'muro' && (
          <Muro
            alOtroPapel={() => { setTexto(''); setResultado(null); setPantalla(acompanante ? 'cuentame' : 'elegir') }}
            alInicio={() => setPantalla('inicio')}
            alCrucigrama={() => abrirCrucigrama('muro')}
          />
        )}

        {pantalla === 'crucigrama' && (
          <Crucigrama
            acompanante={acompanante}
            narracion={narracion === true}
            alVolver={() => setPantalla(volverDesdeCrucigrama)}
          />
        )}
      </main>

      <footer className="pie">{t.pie}</footer>

      {tutorial && (
        <Tutorial
          pasos={pasosTutorial}
          narracion={narracion === true}
          alTerminar={() => { setTutorial(false); setPantalla('elegir') }}
        />
      )}

      <ManoCursor activa={mano} />
    </div>
    </IdiomaContext.Provider>
  )
}
export default App
