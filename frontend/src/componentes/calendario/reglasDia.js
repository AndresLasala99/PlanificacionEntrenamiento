// Mismas reglas que valida la API, para mostrar u ocultar botones.
export const TURNOS = [
  { valor: "manana", nombre: "Mañana" },
  { valor: "tarde", nombre: "Tarde" },
]

export const opcionesDelDia = (eventos = [], excluirId = null) => {
  const otros = eventos.filter((e) => e._id !== excluirId)
  const esLibre = otros.some((e) => e.tipo === "libre")
  const turnosOcupados = otros.filter((e) => e.tipo === "entrenamiento").map((e) => e.turno)
  const turnosLibres = TURNOS.filter((t) => !turnosOcupados.includes(t.valor))
  return {
    entrenamiento: !esLibre && turnosLibres.length > 0,
    turnosLibres,
    partido: !esLibre && !otros.some((e) => e.tipo === "partido"),
    libre: otros.length === 0,
  }
}

export const nombreTurno = (turno) => TURNOS.find((t) => t.valor === turno)?.nombre ?? ""

// Texto corto para la grilla mensual
export const etiquetaCorta = (e) => {
  if (e.tipo === "partido") return `${e.partido?.condicion === "local" ? "vs" : "@"} ${e.partido?.rival ?? ""}`
  if (e.tipo === "libre") return "Libre"
  return e.titulo || (e.turno === "manana" ? "Entr. AM" : "Entr. PM")
}
