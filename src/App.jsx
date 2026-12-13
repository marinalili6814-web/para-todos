import { useState } from 'react'
import Inicio from './pantallas/Inicio'
import ElegirAcompanante from './pantallas/ElegirAcompanante'
import { acompanantes } from './acompanantes'
import { IconoFlechaIzquierda } from './iconos'

function App() {
  // A+ : se recuerda aunque se cierre la página
  const [grande, setGrande] = useState(localStorage.getItem('grande') === 'si')
  // En qué pantalla estamos: 'inicio' | 'elegir' | 'cuentame'
  const [pantalla, setPantalla] = useState('inicio')
  // 'escribir' o 'voz' (lo que tocó en el inicio)
  const [modo, setModo] = useState('escribir')
  // 'rosa' o 'lucho' (se recuerda para la próxima vez)
  const [acompanante, setAcompanante] = useState(localStorage.getItem('acompanante'))

  function cambiarTamano() {
    localStorage.setItem('grande', grande ? 'no' : 'si')
    setGrande(!grande)
  }

  return (
    <div className={grande ? 'pagina grande' : 'pagina'}>
      <header className="barra">
        <span className="marca">para todos</span>
        <button className="pildora pildora-chica" onClick={cambiarTamano}
          aria-pressed={grande} aria-label="Agrandar la letra">
          A+ Letra grande
        </button>
      </header>

      <main className="contenido">
        {pantalla === 'inicio' && (
          <Inicio alElegirModo={(m) => { setModo(m); setPantalla('elegir') }} />
        )}

        {pantalla === 'elegir' && (
          <ElegirAcompanante
            elegidoAntes={acompanante}
            alVolver={() => setPantalla('inicio')}
            alConfirmar={(id) => {
              localStorage.setItem('acompanante', id)
              setAcompanante(id)
              setPantalla('cuentame')
            }}
          />
        )}

        {pantalla === 'cuentame' && (
          // Pantalla 3 (la hacemos en el siguiente paso)
          <>
            <button className="pildora pildora-chica" onClick={() => setPantalla('elegir')}><IconoFlechaIzquierda /> Volver</button>
            <h1 className="titulo-grande">{acompanantes[acompanante].frases.saludo}</h1>
            <p className="bajada">Aquí irá la pantalla para {modo === 'voz' ? 'contarlo con tu voz' : 'escribir o pegar el texto'}.</p>
          </>
        )}
      </main>

      <footer className="pie">Nadie se queda atrás</footer>
    </div>
  )
}
export default App
