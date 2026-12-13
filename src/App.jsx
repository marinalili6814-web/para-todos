import { useState } from 'react'

function App() {
  const [grande, setGrande] = useState(false)
  const t = grande ? 1.4 : 1

  const boton = {
    fontSize: 28 * t, padding: '24px 32px', margin: 12, width: '90%', maxWidth: 420,
    borderRadius: 24, border: 'none', background: '#E07A1F', color: 'white', cursor: 'pointer',
  }

  return (
    <main  style={{ textAlign: 'center', padding: 24 }}>
      <button onClick={() => setGrande(!grande)} aria-label="Cambiar tamaño de letra"
        style={{ fontSize: 20, padding: '8px 16px', borderRadius: 12, float: 'right' }}>
        A+ Letra grande
      </button>
      <h1 style={{ fontSize: 44 * t, marginTop: 60 }}>Hola, estoy aquí para ayudarte 💛</h1>
      <p style={{ fontSize: 26 * t }}>¿Qué documento no entiendes? Lo vemos juntos, sin prisa.</p>
      <div>
        <button style={boton}>📷 Tomar foto</button><br />
        <button style={boton}>📁 Subir archivo</button><br />
        <button style={boton}>🎤 Contarlo con mi voz</button>
      </div>
    </main>
  )
}
export default App