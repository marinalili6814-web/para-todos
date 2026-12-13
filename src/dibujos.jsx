// Dibujos "a mano": flechita, notas manuscritas y doodles en línea negra.

// Flecha curva dibujada a mano (para señalar desde una nota)
export function FlechaMano({ className = '', girar = 0 }) {
  return (
    <svg className={'flecha-mano ' + className} viewBox="0 0 60 40" width="60" height="40"
      style={{ transform: `rotate(${girar}deg)` }} aria-hidden="true" focusable="false"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6 C 18 2, 34 8, 42 30" />
      <path d="M34 26 L 42 31 L 46 22" />
    </svg>
  )
}

// Nota manuscrita en naranja (tipo plumón)
export function Nota({ children, className = '' }) {
  return <span className={'nota ' + className}>{children}</span>
}

// Doodle: base para todos los dibujitos
function Doodle({ children }) {
  return (
    <svg viewBox="0 0 48 48" width="72" height="72" aria-hidden="true" focusable="false"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

export const DoodleLetra = () => (
  <Doodle>
    <path d="M6 38 L17 9 L28 38" /><path d="M10.5 27 C 15 26.5, 19 26.8, 23.5 27.2" />
    <path d="M40 30 C 36 27, 31 29, 32 34 C 33 38, 38 38, 40 34" /><path d="M40 28 C 40.5 32, 40.3 35, 41 38.5" />
  </Doodle>
)
export const DoodleVoz = () => (
  <Doodle>
    <path d="M6 19 L13 19 L23 10 L23.5 38 L13 29.5 L6 29.6 Z" />
    <path d="M30 18 C 33 21, 33 27, 30 30.5" /><path d="M35 13 C 41 19, 41 30, 35 35.5" />
  </Doodle>
)
export const DoodleEscalera = () => (
  <Doodle>
    <path d="M5 41 L15 41 L15 32 L24.5 32 L24.5 23 L33.5 23 L33.5 14 L43 14" />
    <path d="M36 6 C 37 4.5, 39 4.5, 40 6 C 41 7.5, 39.5 9, 38 9" />
  </Doodle>
)
export const DoodleEstrella = () => (
  <Doodle>
    <path d="M24 5 L29.5 17 L42.5 18.2 L32.5 26.8 L35.6 39.6 L24 32.8 L12.5 39.8 L15.4 27 L5.4 18.3 L18.5 17 Z" />
    <path d="M41 5 L41 10" /><path d="M38.5 7.5 L43.5 7.5" />
  </Doodle>
)
export const DoodleCorazon = () => (
  <Doodle>
    <path d="M24 40 C 11 31, 6 24, 8 16 C 10 9.5, 19 8.5, 24 15.5 C 28.5 8.8, 38 9.5, 40 16 C 42 24, 36.5 31, 24 40 Z" />
    <path d="M14 16.5 C 14.5 14.5, 16 13.5, 18 13.5" />
  </Doodle>
)
export const DoodleBurbuja = () => (
  <Doodle>
    <path d="M8 10 C 8 7, 10 6, 13 6 L 36 6.5 C 39 6.5, 41 8, 41 11 L 40.5 26 C 40.5 29, 38.5 30.5, 35.5 30.5 L 20 30.5 L 11 39 L 13 30.5 L 12 30.5 C 9.5 30.5, 8 29, 8 26 Z" />
    <path d="M15 15 L 33 15.4" /><path d="M15 22 L 27 22.2" />
  </Doodle>
)
export const DoodleChispa = () => (
  <Doodle>
    <path d="M18 8 C 19 16, 21 18, 29 19 C 21 20, 19 22, 18 30 C 17 22, 15 20, 7 19 C 15 18, 17 16, 18 8 Z" />
    <path d="M35 28 C 35.5 32, 36.5 33, 40 33.5 C 36.5 34, 35.5 35, 35 39 C 34.5 35, 33.5 34, 30 33.5 C 33.5 33, 34.5 32, 35 28 Z" />
  </Doodle>
)
export const DoodleCheck = () => (
  <Doodle>
    <path d="M9 25 C 13 28, 16 32, 19 37 C 24 26, 31 16, 41 9" />
  </Doodle>
)
// Dos post-its encimados con una estrellita (muro de logros)
export const DoodlePostits = () => (
  <Doodle>
    <path d="M6 13 L27 9.5 L30.5 30 L9.5 33.5 Z" />
    <path d="M17 17 L40.5 16 L41.5 39.5 L18 40.5 Z" fill="var(--papel)" />
    <path d="M29.5 21.5 L31.6 26 L36.4 26.4 L32.7 29.5 L33.8 34.2 L29.5 31.7 L25.3 34.2 L26.4 29.5 L22.7 26.4 L27.5 26 Z" />
    <path d="M10 17.5 L20 16" />
  </Doodle>
)
// Cuadrícula de crucigrama con un lápiz (para despejarte)
export const DoodleCrucigrama = () => (
  <Doodle>
    <path d="M6 8 L15 8 L15 17 L6 17 Z" /><path d="M15 8 L24 8 L24 17 L15 17" /><path d="M24 8 L33 8 L33 17 L24 17" />
    <path d="M15 17 L15 26 L24 26 L24 17" /><path d="M15 26 L15 35 L24 35 L24 26" />
    <path d="M8.5 14 L10.5 11 L12.5 14" /><path d="M17.5 23 L19.5 20 L21.5 23 M18.3 21.8 L20.7 21.8" />
    <path d="M44 22 L30 40 L26 42 L27 37.5 L41 19.5 Z" /><path d="M38.5 22.5 L41.5 25" />
  </Doodle>
)
