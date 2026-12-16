// Tipos de elementos que se pueden dibujar sobre la cancha.
export const HERRAMIENTAS = [
  { valor: "mover", nombre: "Mover" },
  { valor: "equipoA", nombre: "Azul", punto: true },
  { valor: "equipoB", nombre: "Rojo", punto: true },
  { valor: "comodin", nombre: "Comodín", punto: true },
  { valor: "cono", nombre: "Cono", punto: true },
  { valor: "pelota", nombre: "Pelota", punto: true },
  { valor: "arco", nombre: "Arco", punto: true },
  { valor: "pase", nombre: "Pase", flecha: true },
  { valor: "movimiento", nombre: "Desmarque", flecha: true },
  { valor: "conduccion", nombre: "Conducción", flecha: true },
]

export const esFlecha = (tipo) => ["pase", "movimiento", "conduccion"].includes(tipo)
export const esJugador = (tipo) => ["equipoA", "equipoB", "comodin"].includes(tipo)

export const CAMPOS = [
  { valor: "completa", nombre: "Cancha entera", vista: [-4, -4, 113, 76] },
  { valor: "mitad", nombre: "Media cancha", vista: [48.5, -4, 60.5, 76] },
  { valor: "libre", nombre: "Espacio reducido", vista: [-2, -2, 44, 30] },
]
export const vistaDe = (campo) => (CAMPOS.find((c) => c.valor === campo) ?? CAMPOS[0]).vista

export const CATEGORIAS = [
  { valor: "tactico", nombre: "Táctico" },
  { valor: "tecnico", nombre: "Técnico" },
  { valor: "fisico", nombre: "Físico" },
  { valor: "juego-reducido", nombre: "Juego reducido" },
  { valor: "pelota-parada", nombre: "Pelota parada" },
  { valor: "activacion", nombre: "Activación" },
]
export const nombreCategoria = (c) => CATEGORIAS.find((x) => x.valor === c)?.nombre ?? ""

export const diagramaVacio = () => ({ campo: "completa", elementos: [] })
