import { POSICIONES } from "../../utils/importarExcel.js"

export { POSICIONES }
export const PIERNAS = ["Derecha", "Izquierda", "Ambas"]

export const ESTADOS = [
  { valor: "disponible", nombre: "Disponible" },
  { valor: "dudoso", nombre: "Dudoso" },
  { valor: "baja", nombre: "Baja" },
]
export const nombreEstado = (e) => ESTADOS.find((x) => x.valor === e)?.nombre ?? e

export const LINEAS = [
  { nombre: "Arqueros", posiciones: ["Arquero"] },
  { nombre: "Defensas", posiciones: ["Defensa central", "Lateral derecho", "Lateral izquierdo"] },
  { nombre: "Mediocampistas", posiciones: ["Volante central", "Volante interno", "Mediapunta"] },
  { nombre: "Delanteros", posiciones: ["Extremo", "Delantero"] },
  { nombre: "Sin posición", posiciones: [""] },
]

export const edad = (fechaNacimiento) => {
  if (!fechaNacimiento) return null
  const [a, m, d] = fechaNacimiento.split("-").map(Number)
  const hoy = new Date()
  let e = hoy.getFullYear() - a
  if (hoy.getMonth() + 1 < m || (hoy.getMonth() + 1 === m && hoy.getDate() < d)) e--
  return e
}

export const nombreCompleto = (j) => `${j.nombre} ${j.apellido ?? ""}`.trim()

export const fechaCorta = (iso) => {
  if (!iso) return ""
  const [a, m, d] = iso.split("-")
  return `${d}/${m}/${a.slice(2)}`
}

export const textoPierna = (p) => ({ Derecha: "Diestro", Izquierda: "Zurdo", Ambas: "Ambidiestro" })[p] ?? ""
