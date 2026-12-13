import { useState } from 'react'

function App() {
  const [grande, setGrande] = useState(false)

  return (
    <div className={grande ? 'pagina grande' : 'pagina'}>
      <header className="barra">
        <span className="marca">💛 Para todos</span>
        <button className="boton-chico" onClick={() => setGrande(!grande)}
          aria-pressed={grande} aria-label="Agrandar la letra">
          A+ Letra grande
        </button>
      </header>

      <main className="contenido">
        <h1 className="titulo">Hola, estoy aquí para ayudarte</h1>
        <p className="subtitulo">
          ¿Qué trámite o mensaje no entiendes? Lo vemos juntos, <span className="resaltado">sin prisa</span>.
        </p>

        <button className="boton">
          <span className="icono" aria-hidden="true">✍️</span> Escribir o pegar el texto
        </button>
        <button className="boton">
          <span className="icono" aria-hidden="true">🎤</span> Contarlo con mi voz
        </button>
      </main>

      <footer className="pie">Nadie se queda atrás 🌱</footer>
    </div>
  )
}
export default App
