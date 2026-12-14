// Íconos simples de línea (en vez de emojis). Toman el color del texto.
function Icono({ children, tamano = '1.3em' }) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

export const IconoLapiz = () => (
  <Icono><path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" /><path d="M14 7l3 3" /></Icono>
)
export const IconoMicrofono = () => (
  <Icono><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v3" /></Icono>
)
export const IconoFlechaDerecha = () => (
  <Icono><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></Icono>
)
export const IconoFlechaIzquierda = () => (
  <Icono tamano="1em"><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></Icono>
)
export const IconoCheck = () => (
  <Icono tamano="1em"><path d="M5 12l5 5 9-10" /></Icono>
)
export const IconoAltavoz = () => (
  <Icono><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16.5 9a4 4 0 0 1 0 6" /><path d="M19 6.5a7.5 7.5 0 0 1 0 11" /></Icono>
)
export const IconoAltavozApagado = () => (
  <Icono><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M17 9.5l5 5" /><path d="M22 9.5l-5 5" /></Icono>
)
export const IconoCalendario = () => (
  <Icono><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17" /><path d="M8 3v4" /><path d="M16 3v4" /></Icono>
)
export const IconoMonto = () => (
  <Icono><circle cx="12" cy="12" r="8.5" /><path d="M14.8 9.2c-.5-1-1.6-1.5-2.8-1.5-1.6 0-2.8.8-2.8 2.1 0 2.8 5.8 1.6 5.8 4.4 0 1.3-1.3 2.1-3 2.1-1.3 0-2.4-.6-2.9-1.6" /><path d="M12 6v1.7" /><path d="M12 16.3V18" /></Icono>
)
export const IconoTelefono = () => (
  <Icono><path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" /></Icono>
)
export const IconoAlerta = () => (
  <Icono><path d="M12 4 2.8 19.5h18.4z" /><path d="M12 10v4.5" /><path d="M12 17.3v.2" /></Icono>
)
export const IconoPin = () => (
  <Icono><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></Icono>
)
export const IconoGlobo = () => (
  <Icono tamano="1.1em"><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18z" /></Icono>
)

// Íconos de los temas del crucigrama
export const IconoComida = () => (
  <Icono><path d="M3 11h18a9 9 0 0 1-18 0z" /><path d="M8 20h8" /><path d="M9 3c-1 1.5 1 2.5 0 4" /><path d="M14 3c-1 1.5 1 2.5 0 4" /></Icono>
)
export const IconoAnimales = () => (
  <Icono><ellipse cx="12" cy="16" rx="4.5" ry="3.8" /><circle cx="5.5" cy="10.5" r="1.8" /><circle cx="9.5" cy="6.5" r="1.8" /><circle cx="14.5" cy="6.5" r="1.8" /><circle cx="18.5" cy="10.5" r="1.8" /></Icono>
)
export const IconoRefranes = () => (
  <Icono><path d="M4 5h16v11H10l-5 4v-4H4z" /><path d="M9 9v2.5" /><path d="M12 9v2.5" /></Icono>
)
export const IconoTramites = () => (
  <Icono><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 11h6" /><path d="M9 15l2 2 4-4" /></Icono>
)
export const IconoSorpresa = () => (
  <Icono><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 16v4" /><path d="M17 18h4" /></Icono>
)
