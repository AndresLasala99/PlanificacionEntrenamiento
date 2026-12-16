export const TIPOS_DIA = [
  { valor: "recuperacion", nombre: "Recuperación" },
  { valor: "compensatorio", nombre: "Compensatorio" },
  { valor: "fuerza", nombre: "Fuerza" },
  { valor: "resistencia", nombre: "Resistencia" },
  { valor: "velocidad", nombre: "Velocidad" },
  { valor: "activacion", nombre: "Activación" },
  { valor: "libre", nombre: "Libre" },
]

export const nombreTipoDia = (valor) => TIPOS_DIA.find((t) => t.valor === valor)?.nombre ?? valor

export const nivelCarga = (carga) => {
  if (carga <= 3) return "Baja"
  if (carga <= 6) return "Media"
  return "Alta"
}

export const formatearNumero = (n) => n.toLocaleString("es-UY")
