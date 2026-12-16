// Utilidades de fechas. Todo se maneja como texto "AAAA-MM-DD" en hora local,
// así un evento del día 20 es del 20 sin importar la zona horaria.

export const DIAS_CORTOS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]
export const DIAS_LARGOS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
export const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]

const dosDigitos = (n) => String(n).padStart(2, "0")

export const aISO = (fecha) =>
  `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`

export const desdeISO = (iso) => {
  const [a, m, d] = iso.split("-").map(Number)
  return new Date(a, m - 1, d)
}

export const hoyISO = () => aISO(new Date())

export const sumarDias = (iso, dias) => {
  const f = desdeISO(iso)
  f.setDate(f.getDate() + dias)
  return aISO(f)
}

export const sumarMeses = (iso, meses) => {
  const f = desdeISO(iso)
  return aISO(new Date(f.getFullYear(), f.getMonth() + meses, 1))
}

// Lunes = 0 … Domingo = 6
export const diaDeSemana = (iso) => (desdeISO(iso).getDay() + 6) % 7

export const inicioDeSemana = (iso) => sumarDias(iso, -diaDeSemana(iso))

export const diasDeSemana = (iso) => {
  const lunes = inicioDeSemana(iso)
  return Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i))
}

// Grilla del mes completa en semanas (de lunes a domingo).
export const diasDeGrillaMensual = (iso) => {
  const f = desdeISO(iso)
  const primero = aISO(new Date(f.getFullYear(), f.getMonth(), 1))
  const ultimo = aISO(new Date(f.getFullYear(), f.getMonth() + 1, 0))
  const desde = inicioDeSemana(primero)
  const hasta = sumarDias(inicioDeSemana(ultimo), 6)
  const dias = []
  for (let d = desde; d <= hasta; d = sumarDias(d, 1)) dias.push(d)
  return dias
}

export const mismoMes = (a, b) => a.slice(0, 7) === b.slice(0, 7)

export const numeroDia = (iso) => Number(iso.slice(8, 10))

export const tituloMes = (iso) => {
  const f = desdeISO(iso)
  return `${MESES[f.getMonth()]} ${f.getFullYear()}`
}

export const tituloSemana = (iso) => {
  const dias = diasDeSemana(iso)
  const a = desdeISO(dias[0])
  const b = desdeISO(dias[6])
  if (a.getMonth() === b.getMonth()) {
    return `${a.getDate()} – ${b.getDate()} ${MESES[b.getMonth()].slice(0, 3)}`
  }
  return `${a.getDate()} ${MESES[a.getMonth()].slice(0, 3)} – ${b.getDate()} ${MESES[b.getMonth()].slice(0, 3)}`
}

export const fechaLarga = (iso) => {
  const f = desdeISO(iso)
  return `${DIAS_LARGOS[diaDeSemana(iso)]} ${f.getDate()} de ${MESES[f.getMonth()].toLowerCase()}`
}
