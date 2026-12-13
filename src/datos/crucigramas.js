// Crucigramas de respaldo (se usan sin AWS o si la IA falla).
// Por idioma y por tema. Cada palabra: [palabra, pista]. Las tildes no importan (se quitan solas).
// Los idiomas que no están aquí usan los de español.

export const TEMAS = ['comida', 'animales', 'refranes', 'tramites']

export const crucigramas = {
  es: {
    comida: [
      { titulo: 'En la cocina', palabras: [
        ['arroz', 'Grano blanco que acompaña casi todo'], ['pan', 'Se compra en la panadería'],
        ['sopa', 'Plato caliente que se toma con cuchara'], ['queso', 'Se hace con leche'],
        ['papa', 'Crece bajo la tierra y se hace puré'], ['huevo', 'Lo pone la gallina'], ['limón', 'Fruta verde y ácida'],
      ] },
      { titulo: 'Frutas del mercado', palabras: [
        ['mango', 'Fruta dulce, amarilla por dentro'], ['piña', 'Fruta con corona'], ['uva', 'Pequeña y viene en racimos'],
        ['plátano', 'Largo y amarillo'], ['naranja', 'Fruta y también un color'], ['mora', 'Pequeña y morada'], ['coco', 'Tiene agua adentro'],
      ] },
      { titulo: 'El desayuno', palabras: [
        ['café', 'Bebida caliente de la mañana'], ['leche', 'Blanca, viene de la vaca'], ['azúcar', 'Endulza el café'],
        ['jugo', 'Se hace exprimiendo fruta'], ['avena', 'Cereal para el desayuno'], ['té', 'Hojas en agua caliente'], ['pan', 'Va con mantequilla'],
      ] },
    ],
    animales: [
      { titulo: 'En la granja', palabras: [
        ['vaca', 'Nos da leche'], ['gallina', 'Pone huevos'], ['cerdo', 'También le dicen chancho'],
        ['caballo', 'Se puede montar'], ['perro', 'El mejor amigo'], ['gato', 'Dice miau'], ['oveja', 'Nos da lana'],
      ] },
      { titulo: 'Animales de nuestra tierra', palabras: [
        ['cóndor', 'Ave grande de los Andes'], ['llama', 'Pariente de la alpaca'], ['colibrí', 'Ave pequeñita que vuela muy rápido'],
        ['tortuga', 'Lleva su casa encima'], ['jaguar', 'Felino de la selva'], ['loro', 'Ave que repite palabras'], ['mono', 'Salta entre los árboles'],
      ] },
    ],
    refranes: [
      { titulo: 'Completa el refrán', palabras: [
        ['ayuda', 'Al que madruga, Dios lo ___'], ['ladra', 'Perro que ___ no muerde'], ['cien', 'Más vale pájaro en mano que ___ volando'],
        ['pardos', 'De noche, todos los gatos son ___'], ['agua', 'Nunca digas: de esta ___ no beberé'], ['roma', 'Preguntando se llega a ___'],
      ] },
      { titulo: 'Más refranes', palabras: [
        ['tarde', 'Más vale ___ que nunca'], ['corazón', 'Ojos que no ven, ___ que no siente'], ['diente', 'A caballo regalado no se le mira el ___'],
        ['tortas', 'A falta de pan, buenas son ___'], ['mañana', 'No dejes para ___ lo que puedes hacer hoy'], ['moscas', 'En boca cerrada no entran ___'],
      ] },
    ],
    tramites: [
      { titulo: 'Papeles y trámites', palabras: [
        ['cédula', 'Documento con tu foto y tu número'], ['firma', 'Tu nombre escrito a tu manera'], ['banco', 'Ahí guardas tu dinero'],
        ['fila', 'Se hace para esperar el turno'], ['recibo', 'Papel que prueba que pagaste'], ['turno', 'El número que te toca'],
      ] },
      { titulo: 'Cuentas de la casa', palabras: [
        ['agua', 'Sale de la llave'], ['luz', 'Prende el foco'], ['planilla', 'Papel con lo que debes pagar'], ['fecha', 'Día límite para pagar'],
        ['monto', 'Cuánto hay que pagar'], ['multa', 'Se cobra si pagas tarde'], ['código', 'Número de cliente en la planilla'],
      ] },
      { titulo: 'En el centro de salud', palabras: [
        ['cita', 'Se pide para ver al médico'], ['receta', 'Papel con los remedios que te tocan'], ['médico', 'Te revisa cuando estás mal'],
        ['farmacia', 'Ahí compras los remedios'], ['fiebre', 'Cuando el cuerpo está muy caliente'], ['pastilla', 'Remedio pequeño que se traga'],
      ] },
    ],
  },
  en: {
    comida: [{ titulo: 'In the kitchen', palabras: [
      ['bread', 'You buy it at the bakery'], ['rice', 'White grain that goes with almost everything'], ['soup', 'Hot dish you eat with a spoon'],
      ['cheese', 'It is made from milk'], ['egg', 'The hen lays it'], ['apple', 'Red or green fruit'], ['milk', 'White drink from the cow'],
    ] }],
    animales: [{ titulo: 'On the farm', palabras: [
      ['cow', 'It gives us milk'], ['horse', 'You can ride it'], ['dog', 'Our best friend'], ['cat', 'It says meow'],
      ['sheep', 'It gives us wool'], ['chicken', 'It lays eggs'], ['pig', 'Pink farm animal'],
    ] }],
    refranes: [{ titulo: 'Finish the saying', palabras: [
      ['late', 'Better ___ than never'], ['two', 'A bird in the hand is worth ___ in the bush'], ['home', "There's no place like ___"],
      ['day', 'An apple a ___ keeps the doctor away'], ['gold', 'Silence is ___'], ['rome', "___ wasn't built in a day"],
    ] }],
    tramites: [{ titulo: 'Paperwork', palabras: [
      ['bank', 'Where you keep your money'], ['bill', 'Paper with what you have to pay'], ['line', 'You wait in it for your turn'],
      ['receipt', 'Paper that proves you paid'], ['date', 'Last day to pay'], ['code', 'Customer number on the bill'],
    ] }],
  },
  pt: {
    comida: [{ titulo: 'Na cozinha', palabras: [
      ['arroz', 'Grão branco que acompanha quase tudo'], ['feijão', 'Vai junto com o arroz'], ['pão', 'Se compra na padaria'],
      ['queijo', 'É feito de leite'], ['ovo', 'A galinha bota'], ['leite', 'Bebida branca da vaca'], ['banana', 'Fruta amarela e comprida'],
    ] }],
    animales: [{ titulo: 'Na fazenda', palabras: [
      ['vaca', 'Nos dá leite'], ['galinha', 'Bota ovos'], ['porco', 'Animal rosado da fazenda'], ['cavalo', 'Dá para montar'],
      ['cachorro', 'O melhor amigo'], ['gato', 'Faz miau'], ['ovelha', 'Nos dá lã'],
    ] }],
    refranes: [{ titulo: 'Complete o ditado', palabras: [
      ['cedo', 'Deus ajuda quem ___ madruga'], ['boca', 'Quem tem ___ vai a Roma'], ['mão', 'Mais vale um pássaro na ___ do que dois voando'],
      ['tarde', 'Antes ___ do que nunca'], ['gatos', 'À noite, todos os ___ são pardos'], ['fura', 'Água mole em pedra dura, tanto bate até que ___'],
    ] }],
    tramites: [{ titulo: 'Papéis e trâmites', palabras: [
      ['banco', 'Onde você guarda seu dinheiro'], ['conta', 'Papel com o valor a pagar'], ['fila', 'Você espera nela a sua vez'],
      ['recibo', 'Papel que prova que você pagou'], ['data', 'Último dia para pagar'], ['código', 'Número do cliente na conta'],
    ] }],
  },
}

// Elige uno al azar del tema (o de cualquier tema si es "sorpresa"), sin repetir el anterior si se puede
export function crucigramaLocal(tema, idioma, anterior) {
  const delIdioma = crucigramas[idioma] || crucigramas.es
  const lista = tema in delIdioma ? delIdioma[tema] : Object.values(delIdioma).flat()
  const opciones = lista.length > 1 ? lista.filter((c) => c.titulo !== anterior) : lista
  const elegido = opciones[Math.floor(Math.random() * opciones.length)]
  return { titulo: elegido.titulo, palabras: elegido.palabras.map(([palabra, pista]) => ({ palabra, pista })) }
}
