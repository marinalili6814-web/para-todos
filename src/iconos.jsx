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
