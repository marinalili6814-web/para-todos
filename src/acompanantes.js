// Datos de los acompañantes. Aquí cambias nombres, frases y colores.
import tiaRosa from './assets/tia-rosa.svg'
import donLucho from './assets/don-lucho.svg'

export const acompanantes = {
  rosa: {
    id: 'rosa',
    nombre: 'Tía Rosa',
    imagen: tiaRosa,
    colorFondo: '#ffd6f1', // rosado suave, tipo sticker
    presentacion: 'Tranquila, mijita, lo vemos juntas.',
    frases: {
      saludo: '¡Hola, mijita! Cuéntame qué te llegó.',
      preguntaVoz: 'Mijita, ¿quieres que te lea todo en voz alta?',
      instruccion: 'Escribe aquí lo que necesitas, o toca el micrófono y háblame.',
      espera: 'Déjame leerlo con calma, un momentito…',
      animo: '¡Muy bien! Vamos con el siguiente.',
      celebracion: '¡Lo hiciste muy bien! Estoy orgullosa de ti.',
    },
  },
  lucho: {
    id: 'lucho',
    nombre: 'Don Lucho',
    imagen: donLucho,
    colorFondo: '#cfe2ff', // celeste suave, tipo sticker
    presentacion: 'A ver, vamos con calma, paso por paso.',
    frases: {
      saludo: 'Buenas, buenas. A ver, ¿qué tenemos aquí?',
      preguntaVoz: '¿Quiere que le lea todo en voz alta?',
      instruccion: 'Escriba aquí lo que necesita, o toque el micrófono y hábleme.',
      espera: 'Vamos con calma, ya casi lo tengo…',
      animo: 'Eso es. Un paso más.',
      celebracion: '¡Listo! Ya ve que sí podía.',
    },
  },
}
