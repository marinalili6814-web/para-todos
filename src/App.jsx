import { useState } from 'react'
import Inicio from './pantallas/Inicio'
import ElegirAcompanante from './pantallas/ElegirAcompanante'
import Narracion from './pantallas/Narracion'
import Cuentame from './pantallas/Cuentame'
import Tutorial from './Tutorial'
import { BotonVoz, BotonesLetra, BotonMano } from './Controles'
import { NIVELES_LETRA, NIVEL_NORMAL } from './letra'
import { hayVoz, callar } from './voz'
import ManoCursor from './ManoCursor'

function App() {
  // Tamaño de letra (A– / A+): se recuerda aunque se cierre la página
  const [nivel, setNivel] = useState(() => {
    const n = Number(localStorage.getItem('nivelLetra'))
    return Number.isInteger(n) && n >= 0 && n < NIVELES_LETRA.length && localStorage.getItem('nivelLetra') !== null ? n : NIVEL_NORMAL
  })
  // ¿Se está mostrando el mini tutorial?
  const [tutorial, setTutorial] = useState(false)
  // En qué pantalla estamos: 'inicio' | 'elegir' | 'narracion' | 'cuentame'
  const [pantalla, setPantalla] = useState('inicio')
  // 'rosa' o 'lucho' (se recuerda para la próxima vez)
  const [acompanante, setAcompanante] = useState(localStorage.getItem('acompanante'))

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

  function empezar() {
    // El tutorial solo se muestra la primera vez
    if (localStorage.getItem('tutorialVisto') === 'si') setPantalla('elegir')
    else setTutorial(true)
  }

  const hayMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches

  // Pasos del tutorial: qué botón se muestra, qué se explica y a dónde vuela
  const pasosTutorial = [
    hayVoz() && {
      destino: 'control-voz',
      titulo: 'te leo en voz alta',
      texto: 'Toca este botón para que te lea todo en voz alta. Tócalo otra vez para apagarlo.',
      copia: <BotonVoz prendida={narracion === true} />,
    },
    {
      destino: 'control-letra',
      titulo: 'letra más grande o más chica',
      texto: 'Con A+ la letra crece. Con A– se achica. Úsalo cuando quieras.',
      copia: <BotonesLetra nivel={nivel} />,
    },
    hayMouse && {
      destino: 'control-mano',
      titulo: 'una manito te acompaña',
      texto: 'La mano sigue a tu mouse para que veas dónde vas a tocar. Si no te gusta, quítala aquí.',
      copia: <BotonMano prendida={mano} />,
    },
  ].filter(Boolean)

  return (
    <div className="pagina" style={{ fontSize: NIVELES_LETRA[nivel] }}>
      <header className={tutorial ? 'barra encima' : 'barra'}>
        <span className="marca">para todos</span>
        <div className="barra-botones">
          {hayVoz() && (
            <BotonVoz id="control-voz" prendida={narracion === true}
              alCambiar={() => elegirNarracion(narracion !== true)} />
          )}
          <BotonMano id="control-mano" prendida={mano} alCambiar={cambiarMano} />
          <BotonesLetra id="control-letra" nivel={nivel} alCambiar={cambiarLetra} />
        </div>
      </header>

      <main className="contenido" key={pantalla}>
        {pantalla === 'inicio' && (
          <Inicio alEmpezar={empezar} />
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
            alVolver={() => setPantalla('elegir')}
          />
        )}
      </main>

      <footer className="pie">Nadie se queda atrás</footer>

      {tutorial && (
        <Tutorial
          pasos={pasosTutorial}
          narracion={narracion === true}
          alTerminar={() => { setTutorial(false); setPantalla('elegir') }}
        />
      )}

      <ManoCursor activa={mano} />
    </div>
  )
}
export default App
