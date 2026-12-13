// Datos de los acompañantes: nombre, dibujo y color.
// Lo que dicen (presentación y frases) está en src/textos.js, en cada idioma.
import tiaRosa from './assets/tia-rosa.svg'
import donLucho from './assets/don-lucho.svg'

export const acompanantes = {
  rosa: {
    id: 'rosa',
    nombre: 'Tía Rosa',
    imagen: tiaRosa,
    colorFondo: '#ffd6f1', // rosado suave, tipo sticker
  },
  lucho: {
    id: 'lucho',
    nombre: 'Don Lucho',
    imagen: donLucho,
    colorFondo: '#cfe2ff', // celeste suave, tipo sticker
  },
}
