// Lee la plantilla de Excel del plantel (hojas Jugadores, Minutos y Lesiones)
// y la convierte en lo que espera POST /v1/jugadores/importar.
import readExcelFile from "read-excel-file/universal"

export const POSICIONES = ["Arquero", "Defensa central", "Lateral derecho", "Lateral izquierdo", "Volante central", "Volante interno", "Mediapunta", "Extremo", "Delantero"]
const PIERNAS = ["Derecha", "Izquierda", "Ambas"]

const normal = (t) => String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase()
const texto = (v) => (v === null || v === undefined ? "" : String(v).trim())

const dosDigitos = (n) => String(n).padStart(2, "0")
const aFecha = (v) => {
  if (v === null || v === undefined || v === "") return null
  if (v instanceof Date && !isNaN(v)) return v.toISOString().slice(0, 10)
  const s = String(v).trim()
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10)
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/)
  if (m) {
    const anio = m[3].length === 2 ? `20${m[3]}` : m[3]
    return `${anio}-${dosDigitos(m[2])}-${dosDigitos(m[1])}`
  }
  if (typeof v === "number") { // número de serie de Excel
    const d = new Date(Date.UTC(1899, 11, 30) + v * 86400000)
    return d.toISOString().slice(0, 10)
  }
  return undefined // inválida
}

const elegir = (valor, opciones) => opciones.find((o) => normal(o) === normal(valor))

// Convierte las filas de una hoja en objetos usando los títulos de la fila 1.
const filas = (hoja, columnas) => {
  if (!hoja) return []
  const [titulos, ...resto] = hoja.data
  const indice = {}
  for (const [clave, titulo] of Object.entries(columnas)) {
    indice[clave] = titulos.findIndex((t) => normal(t) === normal(titulo))
  }
  return resto.map((fila, i) => {
    const obj = { _fila: i + 2 }
    for (const [clave, idx] of Object.entries(indice)) obj[clave] = idx >= 0 ? fila[idx] : null
    return obj
  })
}

// Fila vacía o la fila de ejemplo (dorsal 0) -> se saltea
const saltear = (f) => f.dorsal === null || f.dorsal === "" || Number(f.dorsal) === 0

export const leerPlantilla = async (archivo) => {
  const hojas = await readExcelFile(archivo)
  const hoja = (nombre) => hojas.find((h) => normal(h.sheet) === normal(nombre))
  const errores = []
  const error = (hojaNombre, fila, mensaje) => errores.push({ hoja: hojaNombre, fila, mensaje })

  if (!hoja("Jugadores") && !hoja("Minutos") && !hoja("Lesiones")) {
    throw new Error("El archivo no tiene las hojas de la plantilla (Jugadores, Minutos, Lesiones).")
  }

  const dorsal = (hojaNombre, f) => {
    const n = Number(f.dorsal)
    if (!Number.isInteger(n) || n < 1 || n > 99) { error(hojaNombre, f._fila, `Dorsal "${texto(f.dorsal)}" no válido.`); return null }
    return n
  }
  const fecha = (hojaNombre, f, campo, nombre, obligatoria) => {
    const v = aFecha(f[campo])
    if (v === undefined) { error(hojaNombre, f._fila, `${nombre} no es una fecha válida.`); return false }
    if (!v && obligatoria) { error(hojaNombre, f._fila, `Falta ${nombre.toLowerCase()}.`); return false }
    return v
  }

  const jugadores = []
  const vistos = new Set()
  for (const f of filas(hoja("Jugadores"), { dorsal: "Dorsal", nombre: "Nombre", apellido: "Apellido", posicion: "Posición", pierna: "Pierna hábil", nacimiento: "Fecha de nacimiento", estado: "Estado" })) {
    if (saltear(f)) continue
    const d = dorsal("Jugadores", f); if (d === null) continue
    if (vistos.has(d)) { error("Jugadores", f._fila, `El dorsal ${d} está repetido.`); continue }
    if (!texto(f.nombre)) { error("Jugadores", f._fila, "Falta el nombre."); continue }
    const nac = fecha("Jugadores", f, "nacimiento", "Fecha de nacimiento", false); if (nac === false) continue
    const posicion = texto(f.posicion) ? elegir(f.posicion, POSICIONES) : ""
    if (posicion === undefined) { error("Jugadores", f._fila, `Posición "${texto(f.posicion)}" no está en la lista.`); continue }
    const pierna = texto(f.pierna) ? elegir(f.pierna, PIERNAS) : ""
    if (pierna === undefined) { error("Jugadores", f._fila, `Pierna "${texto(f.pierna)}" no válida.`); continue }
    const estado = texto(f.estado) ? normal(f.estado) : "disponible"
    if (!["disponible", "dudoso", "baja"].includes(estado)) { error("Jugadores", f._fila, `Estado "${texto(f.estado)}" no válido.`); continue }
    vistos.add(d)
    jugadores.push({ dorsal: d, nombre: texto(f.nombre), apellido: texto(f.apellido), posicion, piernaHabil: pierna, fechaNacimiento: nac, estado })
  }

  const minutos = []
  for (const f of filas(hoja("Minutos"), { dorsal: "Dorsal", fecha: "Fecha", torneo: "Torneo", rival: "Rival", minutos: "Minutos", titular: "Titular" })) {
    if (saltear(f)) continue
    const d = dorsal("Minutos", f); if (d === null) continue
    const fe = fecha("Minutos", f, "fecha", "Fecha", true); if (!fe) continue
    if (!texto(f.rival)) { error("Minutos", f._fila, "Falta el rival."); continue }
    const min = Number(f.minutos)
    if (f.minutos === null || !Number.isInteger(min) || min < 0 || min > 130) { error("Minutos", f._fila, "Minutos no válidos (0 a 130)."); continue }
    minutos.push({ dorsal: d, fecha: fe, torneo: texto(f.torneo), rival: texto(f.rival), minutos: min, titular: ["si", "s", "x", "true", "1"].includes(normal(f.titular)) })
  }

  const lesiones = []
  for (const f of filas(hoja("Lesiones"), { dorsal: "Dorsal", nombre: "Lesión", inicio: "Inicio", altaEstimada: "Alta estimada", altaReal: "Alta real", notas: "Notas" })) {
    if (saltear(f)) continue
    const d = dorsal("Lesiones", f); if (d === null) continue
    if (!texto(f.nombre)) { error("Lesiones", f._fila, "Falta el nombre de la lesión."); continue }
    const inicio = fecha("Lesiones", f, "inicio", "Inicio", true); if (!inicio) continue
    const est = fecha("Lesiones", f, "altaEstimada", "Alta estimada", false); if (est === false) continue
    const real = fecha("Lesiones", f, "altaReal", "Alta real", false); if (real === false) continue
    lesiones.push({ dorsal: d, nombre: texto(f.nombre), inicio, altaEstimada: est, altaReal: real, notas: texto(f.notas) })
  }

  return { jugadores, minutos, lesiones, errores }
}
