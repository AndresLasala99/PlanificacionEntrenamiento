// Modo demo: la app funciona sin servidor, guardando todo en este navegador.
// Imita la API (/eventos y /microciclos) con las mismas reglas que el backend.
import { aISO, desdeISO, diaDeSemana, hoyISO, sumarDias } from "../utils/fechas.js"

const CLAVE = "demo-planificacion-v1"

const leer = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE))
    if (guardado) return guardado
  } catch { /* sin almacenamiento: se usa memoria */ }
  return null
}
let datos = leer() ?? datosDeEjemplo()
if (!datos.jugadores) datos.jugadores = plantelDeEjemplo(datos)
if (!datos.ejercicios) datos.ejercicios = ejerciciosDeEjemplo()
if (!datos.sesiones) datos.sesiones = sesionesDeEjemplo(datos)
const guardar = () => {
  try { localStorage.setItem(CLAVE, JSON.stringify(datos)) } catch { /* nada */ }
}
guardar()

function datosDeEjemplo() {
  let n = 0
  const id = () => `demo${++n}`
  const hoy = hoyISO()
  const proximoDomingo = sumarDias(hoy, 6 - diaDeSemana(hoy) || 7)
  const domingoPasado = sumarDias(proximoDomingo, -7)
  const eventos = []
  const partido = (fecha, rival, condicion, hora) =>
    eventos.push({ _id: id(), fecha, tipo: "partido", hora, turno: null, titulo: "", notas: "", partido: { rival, condicion, torneo: "Clausura" } })
  const entr = (fecha, turno, hora, titulo) =>
    eventos.push({ _id: id(), fecha, tipo: "entrenamiento", hora, turno, titulo, notas: "", partido: null })

  partido(domingoPasado, "Atlético Norte", "visitante", "18:00")
  partido(proximoDomingo, "Club del Puerto", "local", "16:00")
  partido(sumarDias(proximoDomingo, 7), "Deportivo Sur", "visitante", "20:00")
  eventos.push({ _id: id(), fecha: sumarDias(domingoPasado, 1), tipo: "libre", hora: "", turno: null, titulo: "", notas: "", partido: null })
  entr(sumarDias(domingoPasado, 2), "manana", "09:30", "Regenerativo")
  entr(sumarDias(domingoPasado, 3), "manana", "09:00", "Fuerza")
  entr(sumarDias(domingoPasado, 3), "tarde", "16:00", "Táctico")
  entr(sumarDias(domingoPasado, 4), "manana", "09:00", "Juego colectivo")
  entr(sumarDias(domingoPasado, 5), "manana", "09:00", "Velocidad")
  entr(sumarDias(domingoPasado, 6), "manana", "10:00", "Activación")

  const planes = [
    { fecha: sumarDias(domingoPasado, 2), tipoDia: "compensatorio", carga: 4, duracion: 60, objetivos: "Compensatorio para suplentes" },
    { fecha: sumarDias(domingoPasado, 3), tipoDia: "fuerza", carga: 7, duracion: 80, objetivos: "Espacios reducidos 4v4, alta intensidad" },
    { fecha: sumarDias(domingoPasado, 4), tipoDia: "resistencia", carga: 8, duracion: 90, objetivos: "Juego 11v11, presión tras pérdida" },
  ]
  const base = { eventos, planes, n }
  base.jugadores = plantelDeEjemplo(base)
  return base
}

// Biblioteca de ejemplo
function ejerciciosDeEjemplo() {
  const j = (tipo, x, y, etiqueta = "") => ({ tipo, x, y, x2: null, y2: null, etiqueta })
  const f = (tipo, x, y, x2, y2) => ({ tipo, x, y, x2, y2, etiqueta: "" })
  return [
    {
      _id: "e1", nombre: "Rondo 5v2 con transición", categoria: "tecnico", duracion: 15, jugadores: "5v2", espacio: "15 x 15 m",
      objetivos: "Circulación rápida, perfil corporal", descripcion: "Los 5 de afuera mantienen la posesión a 2 toques. Si los del medio recuperan, salen conduciendo por la línea.",
      diagrama: { campo: "libre", elementos: [
        j("equipoA", 8, 4, "1"), j("equipoA", 22, 4, "2"), j("equipoA", 26, 14, "3"), j("equipoA", 15, 23, "4"), j("equipoA", 4, 15, "5"),
        j("equipoB", 13, 11, "1"), j("equipoB", 18, 15, "2"), j("pelota", 9.5, 5.5), j("cono", 2, 2), j("cono", 28, 2), j("cono", 28, 24), j("cono", 2, 24),
        f("pase", 9, 5, 21, 5), f("pase", 22, 5, 25.5, 12.5),
      ] },
    },
    {
      _id: "e2", nombre: "Salida desde el fondo 6v4", categoria: "tactico", duracion: 20, jugadores: "6v4 + arquero", espacio: "Media cancha",
      objetivos: "Salida limpia ante presión alta", descripcion: "El arquero inicia. Los defensores buscan superar la primera línea de presión y llegar a los mini arcos.",
      diagrama: { campo: "completa", elementos: [
        j("equipoA", 4, 34, "1"), j("equipoA", 14, 22, "2"), j("equipoA", 14, 46, "6"), j("equipoA", 24, 10, "4"), j("equipoA", 24, 58, "3"), j("equipoA", 30, 34, "5"),
        j("equipoB", 22, 30, "9"), j("equipoB", 22, 40, "10"), j("equipoB", 34, 20, "7"), j("equipoB", 34, 48, "11"),
        j("pelota", 6, 34), j("arco", 46, 18), j("arco", 46, 50), f("pase", 5, 33, 13, 23), f("movimiento", 30, 34, 36, 30), f("conduccion", 14, 46, 24, 46),
      ] },
    },
    {
      _id: "e3", nombre: "Córner ofensivo: bloqueo al primer palo", categoria: "pelota-parada", duracion: 10, jugadores: "Titulares", espacio: "Área",
      objetivos: "Liberar al cabeceador del segundo palo", descripcion: "El 2 bloquea a su marca, el 9 ataca el primer palo y el 6 entra desde atrás al segundo palo.",
      diagrama: { campo: "mitad", elementos: [
        j("equipoA", 104, 1, "10"), j("pelota", 103, 2), j("equipoA", 88, 30, "9"), j("equipoA", 86, 40, "6"), j("equipoA", 92, 36, "2"),
        j("equipoB", 95, 30, "4"), j("equipoB", 93, 40, "5"), j("equipoB", 101, 32, "1"),
        f("pase", 103, 3, 99, 40), f("movimiento", 88, 31, 98, 29), f("movimiento", 86, 41, 97, 42),
      ] },
    },
    {
      _id: "e4", nombre: "Activación con circuito de conos", categoria: "activacion", duracion: 12, jugadores: "Todo el plantel", espacio: "30 x 20 m",
      objetivos: "Movilidad, frecuencia y cambios de dirección", descripcion: "Skipping entre conos, cambio de dirección y pique corto de 10 m al final.",
      diagrama: { campo: "libre", elementos: [
        j("cono", 6, 6), j("cono", 10, 10), j("cono", 14, 6), j("cono", 18, 10), j("cono", 22, 6), j("equipoA", 3, 6),
        f("conduccion", 4, 8, 22, 8), f("movimiento", 24, 8, 36, 8),
      ] },
    },
  ]
}

function sesionesDeEjemplo(d) {
  const ent = d.eventos.filter((e) => e.tipo === "entrenamiento" && e.titulo === "Fuerza")[0]
  if (!ent) return []
  const ej = (id) => { const { _id, duracion, ...resto } = d.ejercicios.find((e) => e._id === id); return { ...resto, origenId: _id } }
  return [{
    _id: "s1", fecha: ent.fecha, turno: ent.turno, titulo: "Fuerza y presión tras pérdida", objetivo: "Espacios reducidos, alta intensidad",
    bloques: [
      { _id: "b1", fase: "Activación", duracion: 12, notas: "", ejercicio: ej("e4") },
      { _id: "b2", fase: "Entrada en calor", duracion: 15, notas: "2 series de 6'", ejercicio: ej("e1") },
      { _id: "b3", fase: "Parte principal", duracion: 25, notas: "3 x 7' con 1' de pausa", ejercicio: ej("e2") },
    ],
  }]
}

// Plantel ficticio con minutos de los últimos partidos y algunas lesiones.
function plantelDeEjemplo(d) {
  const lista = [
    [1, "Martín", "Silva", "Arquero", "Derecha", "1993-04-12"], [12, "Joaquín", "Rivero", "Arquero", "Derecha", "2002-09-30"],
    [2, "Bruno", "Cabrera", "Defensa central", "Derecha", "1997-01-22"], [6, "Diego", "Ferreira", "Defensa central", "Izquierda", "1995-06-03"],
    [13, "Nicolás", "Píriz", "Defensa central", "Derecha", "2001-11-15"], [4, "Facundo", "Méndez", "Lateral derecho", "Derecha", "1999-03-08"],
    [3, "Agustín", "Acosta", "Lateral izquierdo", "Izquierda", "1998-08-19"], [16, "Matías", "Olivera", "Lateral izquierdo", "Izquierda", "2003-02-27"],
    [5, "Santiago", "Núñez", "Volante central", "Derecha", "1996-05-14"], [8, "Federico", "Castro", "Volante interno", "Derecha", "1998-12-01"],
    [14, "Rodrigo", "Sosa", "Volante central", "Ambas", "2000-07-21"], [10, "Gonzalo", "Pereyra", "Mediapunta", "Izquierda", "1997-10-09"],
    [20, "Emiliano", "Rodríguez", "Volante interno", "Derecha", "2004-01-17"], [7, "Lucas", "Gómez", "Extremo", "Derecha", "2001-04-02"],
    [11, "Thiago", "Benítez", "Extremo", "Izquierda", "2003-06-25"], [9, "Maximiliano", "Correa", "Delantero", "Derecha", "1995-09-11"],
    [19, "Ignacio", "Suárez", "Delantero", "Izquierda", "2002-12-05"],
  ]
  const partidos = d.eventos.filter((e) => e.tipo === "partido" && e.fecha < hoyISO()).map((e) => ({ fecha: e.fecha, rival: e.partido.rival, torneo: e.partido.torneo }))
  for (let i = 1; i <= 7; i++) {
    const f = sumarDias(partidos[0]?.fecha ?? hoyISO(), -7 * i)
    partidos.push({ fecha: f, rival: ["Racing Oeste", "Unión Central", "Sportivo Llano", "Real Cerro", "Atlético Este", "Juventud Sur", "Liverpool Norte"][i - 1], torneo: i <= 4 ? "Clausura" : "Apertura" })
  }
  const titulares = [1, 2, 6, 4, 3, 5, 8, 10, 7, 11, 9]
  return lista.map(([dorsal, nombre, apellido, posicion, piernaHabil, fechaNacimiento], idx) => {
    const minutos = []
    partidos.forEach((p, k) => {
      const tit = titulares.includes(dorsal) && !(dorsal === 7 && k === 2)
      const sale = tit && (dorsal === 9 || dorsal === 11) ? 70 + ((k * 7) % 15) : 90
      if (tit) minutos.push({ _id: `m${dorsal}-${k}`, ...p, minutos: sale, titular: true })
      else if ([14, 19, 16, 20, 13].includes(dorsal) && (k + idx) % 2 === 0) minutos.push({ _id: `m${dorsal}-${k}`, ...p, minutos: 10 + ((k * 13 + dorsal) % 30), titular: false })
    })
    const lesiones = []
    let estado = "disponible"
    if (dorsal === 6) {
      lesiones.push({ _id: "l1", nombre: "Desgarro isquiotibial grado 1", inicio: sumarDias(hoyISO(), -5), altaEstimada: sumarDias(hoyISO(), 12), altaReal: null, notas: "" })
      estado = "baja"
    }
    if (dorsal === 8) lesiones.push({ _id: "l2", nombre: "Esguince de tobillo", inicio: sumarDias(hoyISO(), -60), altaEstimada: sumarDias(hoyISO(), -45), altaReal: sumarDias(hoyISO(), -47), notas: "Volvió antes de lo previsto" })
    if (dorsal === 10) estado = "dudoso"
    return { _id: `j${dorsal}`, dorsal, nombre, apellido, posicion, piernaHabil, fechaNacimiento, estado, minutos, lesiones }
  })
}

const error = (status, message) => {
  const e = new Error(message)
  e.response = { status, data: { message } }
  return e
}
const nuevoId = () => `demo${++datos.n}`

// ---------- Eventos (mismas reglas que eventos.services.js) ----------
const validarReglasDelDia = (evento, idExcluido) => {
  const delDia = datos.eventos.filter((e) => e.fecha === evento.fecha && e._id !== idExcluido)
  if (evento.tipo === "libre" && delDia.length) throw error(409, "Ese día ya tiene actividades. Borralas antes de marcarlo como libre.")
  if (delDia.some((e) => e.tipo === "libre")) throw error(409, "Ese día está marcado como libre.")
  if (evento.tipo === "partido" && delDia.some((e) => e.tipo === "partido")) throw error(409, "Ya hay un partido cargado ese día.")
  if (evento.tipo === "entrenamiento") {
    const ent = delDia.filter((e) => e.tipo === "entrenamiento")
    if (ent.length >= 2) throw error(409, "Ese día ya tiene doble turno.")
    if (ent.some((e) => e.turno === evento.turno)) throw error(409, `Ya hay un entrenamiento a ${evento.turno === "manana" ? "la mañana" : "la tarde"} ese día.`)
  }
}
const normalizar = (e) => ({
  fecha: e.fecha, tipo: e.tipo, hora: e.hora ?? "", titulo: e.titulo ?? "", notas: e.notas ?? "",
  turno: e.tipo === "entrenamiento" ? e.turno : null,
  partido: e.tipo === "partido" ? e.partido : null,
})

// ---------- Microciclo (mismo cálculo que microciclos.services.js) ----------
const SUGERENCIAS = {
  "MD+1": { tipoDia: "recuperacion", carga: 3, duracion: 45, objetivos: "Regenerativo titulares / compensatorio suplentes" },
  "MD+2": { tipoDia: "compensatorio", carga: 4, duracion: 60, objetivos: "" },
  "MD-6": { tipoDia: "resistencia", carga: 6, duracion: 75, objetivos: "" },
  "MD-5": { tipoDia: "fuerza", carga: 6, duracion: 75, objetivos: "" },
  "MD-4": { tipoDia: "fuerza", carga: 7, duracion: 80, objetivos: "Espacios reducidos, alta intensidad" },
  "MD-3": { tipoDia: "resistencia", carga: 8, duracion: 90, objetivos: "Espacios amplios, juego colectivo" },
  "MD-2": { tipoDia: "velocidad", carga: 5, duracion: 60, objetivos: "Velocidad, táctica de partido" },
  "MD-1": { tipoDia: "activacion", carga: 3, duracion: 45, objetivos: "Activación y pelota parada" },
}
const diferencia = (a, b) => Math.round((desdeISO(b) - desdeISO(a)) / 86400000)
const etiquetaMD = (d, r) => (r === 0 ? "MD" : d !== null && d <= 2 && d < r ? `MD+${d}` : `MD-${r}`)
const resumenPartido = (e) => e && { _id: e._id, fecha: e.fecha, hora: e.hora, ...e.partido }

const microciclo = (fecha) => {
  const partidos = datos.eventos.filter((e) => e.tipo === "partido").sort((a, b) => a.fecha.localeCompare(b.fecha))
  const siguiente = partidos.find((p) => p.fecha >= fecha)
  const anterior = [...partidos].reverse().find((p) => p.fecha < (siguiente?.fecha ?? fecha))
  if (!siguiente) return { anterior: resumenPartido(anterior), siguiente: null, dias: [], resumen: null }
  let desde = anterior ? sumarDias(anterior.fecha, 1) : sumarDias(siguiente.fecha, -6)
  if (diferencia(desde, siguiente.fecha) >= 21) desde = sumarDias(siguiente.fecha, -20)
  const dias = []
  for (let f = desde; f <= siguiente.fecha; f = sumarDias(f, 1)) {
    const etiqueta = etiquetaMD(anterior ? diferencia(anterior.fecha, f) : null, diferencia(f, siguiente.fecha))
    const eventos = datos.eventos.filter((e) => e.fecha === f)
      .sort((a, b) => (a.turno ?? "").localeCompare(b.turno ?? "") || a.hora.localeCompare(b.hora))
    const esLibre = eventos.some((e) => e.tipo === "libre")
    dias.push({
      fecha: f, etiqueta, eventos, esLibre,
      plan: datos.planes.find((p) => p.fecha === f) ?? null,
      sugerencia: etiqueta === "MD" || esLibre ? null : (SUGERENCIAS[etiqueta] ?? { tipoDia: "resistencia", carga: 5, duracion: 60, objetivos: "" }),
    })
  }
  const conPlan = dias.filter((d) => d.plan && d.etiqueta !== "MD")
  return {
    anterior: resumenPartido(anterior), siguiente: resumenPartido(siguiente), dias,
    resumen: {
      diasPlanificados: conPlan.length,
      diasEntrenables: dias.filter((d) => d.sugerencia).length,
      minutos: conPlan.reduce((s, d) => s + d.plan.duracion, 0),
      cargaTotal: conPlan.reduce((s, d) => s + d.plan.carga * d.plan.duracion, 0),
    },
  }
}

const guardarPlan = (fecha, p) => {
  const plan = { fecha, tipoDia: p.tipoDia, carga: Number(p.carga), duracion: Number(p.duracion) || 0, objetivos: p.objetivos ?? "" }
  datos.planes = datos.planes.filter((x) => x.fecha !== fecha).concat(plan)
  return plan
}

// ---------- Ruteo ----------
const responder = (config) => {
  const metodo = config.method.toUpperCase()
  const url = config.url.split("?")[0]
  const body = typeof config.data === "string" ? JSON.parse(config.data) : config.data
  const params = config.params ?? {}
  let m

  if (url === "/eventos" && metodo === "GET") {
    return { eventos: datos.eventos.filter((e) => e.fecha >= params.desde && e.fecha <= params.hasta) }
  }
  if (url === "/eventos" && metodo === "POST") {
    if (body.tipo === "partido" && !body.partido?.rival) throw error(400, "El rival es obligatorio.")
    const evento = normalizar(body)
    validarReglasDelDia(evento)
    const nuevo = { _id: nuevoId(), ...evento }
    datos.eventos.push(nuevo)
    return { evento: nuevo }
  }
  if ((m = url.match(/^\/eventos\/(.+)$/))) {
    const actual = datos.eventos.find((e) => e._id === m[1])
    if (!actual) throw error(404, "No se encontró el evento.")
    if (metodo === "DELETE") {
      datos.eventos = datos.eventos.filter((e) => e._id !== m[1])
      return {}
    }
    const base = { ...actual }
    if (body.tipo && body.tipo !== actual.tipo) { base.turno = null; base.partido = null }
    const evento = normalizar({ ...base, ...body })
    validarReglasDelDia(evento, actual._id)
    Object.assign(actual, evento)
    return { evento: actual }
  }
  if (url === "/microciclos" && metodo === "GET") return { microciclo: microciclo(params.fecha) }
  if (url === "/microciclos/planes" && metodo === "PUT") return { planes: body.planes.map((p) => guardarPlan(p.fecha, p)) }
  if ((m = url.match(/^\/microciclos\/planes\/(.+)$/))) {
    if (metodo === "DELETE") {
      datos.planes = datos.planes.filter((p) => p.fecha !== m[1])
      return {}
    }
    return { plan: guardarPlan(m[1], body) }
  }
  if (url.startsWith("/jugadores")) return jugadores(metodo, url, body)
  if (url.startsWith("/ejercicios")) return coleccion("ejercicios", "ejercicio", metodo, url, body, params)
  if (url.startsWith("/sesiones")) return coleccion("sesiones", "sesion", metodo, url, body, params)
  throw error(404, "¡No se pudo encontrar!")
}

// ---------- Ejercicios y sesiones ----------
function coleccion(nombre, singular, metodo, url, body, params) {
  const id = url.split("/")[2]
  if (!id && metodo === "GET") {
    if (nombre === "ejercicios") return { ejercicios: [...datos.ejercicios] }
    return {
      sesiones: datos.sesiones.filter((s) => s.fecha >= params.desde && s.fecha <= params.hasta)
        .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.turno.localeCompare(b.turno))
        .map((s) => ({ _id: s._id, fecha: s.fecha, turno: s.turno, titulo: s.titulo, objetivo: s.objetivo, bloques: s.bloques.length,
          duracion: s.bloques.reduce((t, b) => t + b.duracion, 0), ejercicios: s.bloques.map((b) => b.ejercicio?.nombre).filter(Boolean) })),
    }
  }
  const conIds = (o) => (o.bloques ? { ...o, bloques: o.bloques.map((b) => ({ _id: b._id ?? nuevoId(), ...b })) } : o)
  if (!id && metodo === "POST") {
    if (nombre === "sesiones" && datos.sesiones.some((s) => s.fecha === body.fecha && s.turno === body.turno)) throw error(409, "Ya hay una sesión para ese entrenamiento.")
    const nuevo = conIds({ _id: nuevoId(), ...(nombre === "sesiones" ? { titulo: "", objetivo: "", bloques: [] } : {}), ...body })
    datos[nombre].unshift(nuevo)
    return { [singular]: nuevo }
  }
  const item = datos[nombre].find((x) => x._id === id)
  if (!item) throw error(404, nombre === "sesiones" ? "No se encontró la sesión." : "No se encontró el ejercicio.")
  if (metodo === "GET") return { [singular]: item }
  if (metodo === "DELETE") { datos[nombre] = datos[nombre].filter((x) => x !== item); return {} }
  Object.assign(item, conIds(body))
  return { [singular]: item }
}

// ---------- Plantel (mismas reglas que jugadores.services.js) ----------
const activa = (j) => j.lesiones.find((l) => !l.altaReal && l.inicio <= hoyISO()) ?? null
const resumenJugador = (j) => ({
  ...j, minutos: undefined, lesiones: undefined,
  partidos: j.minutos.length, minutosTotales: j.minutos.reduce((a, m) => a + m.minutos, 0), lesionActiva: activa(j),
})
const ordenarJugador = (j) => {
  j.minutos.sort((a, b) => b.fecha.localeCompare(a.fecha))
  j.lesiones.sort((a, b) => b.inicio.localeCompare(a.inicio))
  return j
}
const ajustarEstado = (j, antes) => {
  const ahora = activa(j)
  if (ahora && !antes) j.estado = "baja"
  if (!ahora && antes && j.estado === "baja") j.estado = "disponible"
}
const nullSiVacio = (v) => (v === "" ? null : v)
const validarDorsal = (dorsal, idExcluido) => {
  const otro = datos.jugadores.find((j) => j.dorsal === dorsal && j._id !== idExcluido)
  if (otro) throw error(409, `El dorsal ${dorsal} ya es de ${otro.nombre} ${otro.apellido}.`.trim())
}
const validarLesion = (l) => {
  if (l.altaReal && l.altaReal < l.inicio) throw error(400, "El alta real no puede ser antes del inicio.")
  if (l.altaEstimada && l.altaEstimada < l.inicio) throw error(400, "El alta estimada no puede ser antes del inicio.")
}

function jugadores(metodo, url, body) {
  const partes = url.split("/").filter(Boolean) // ["jugadores", id?, "lesiones"?, lesionId?]
  if (partes.length === 1 && metodo === "GET") return { jugadores: [...datos.jugadores].sort((a, b) => a.dorsal - b.dorsal).map(resumenJugador) }
  if (partes.length === 1 && metodo === "POST") {
    validarDorsal(body.dorsal)
    const j = { _id: nuevoId(), apellido: "", posicion: "", piernaHabil: "", estado: "disponible", ...body, fechaNacimiento: nullSiVacio(body.fechaNacimiento ?? null), minutos: [], lesiones: [] }
    datos.jugadores.push(j)
    return { jugador: j }
  }
  if (partes[1] === "importar") return { resultado: importar(body) }
  const j = datos.jugadores.find((x) => x._id === partes[1])
  if (!j) throw error(404, "No se encontró el jugador.")
  if (partes.length === 2) {
    if (metodo === "GET") return { jugador: ordenarJugador(j) }
    if (metodo === "DELETE") { datos.jugadores = datos.jugadores.filter((x) => x !== j); return {} }
    if (body.dorsal && body.dorsal !== j.dorsal) validarDorsal(body.dorsal, j._id)
    Object.assign(j, body, "fechaNacimiento" in body ? { fechaNacimiento: nullSiVacio(body.fechaNacimiento) } : {})
    return { jugador: ordenarJugador(j) }
  }
  const antes = activa(j)
  if (partes.length === 3 && metodo === "POST") {
    const l = { _id: nuevoId(), notas: "", ...body, altaEstimada: nullSiVacio(body.altaEstimada ?? null), altaReal: nullSiVacio(body.altaReal ?? null) }
    validarLesion(l)
    j.lesiones.push(l)
  } else {
    const l = j.lesiones.find((x) => x._id === partes[3])
    if (!l) throw error(404, "No se encontró la lesión.")
    if (metodo === "DELETE") j.lesiones = j.lesiones.filter((x) => x !== l)
    else {
      const nueva = { ...l, ...body }
      for (const k of ["altaEstimada", "altaReal"]) if (k in body) nueva[k] = nullSiVacio(body[k])
      validarLesion(nueva)
      Object.assign(l, nueva)
    }
  }
  ajustarEstado(j, antes)
  return { jugador: ordenarJugador(j) }
}

function importar({ jugadores: js = [], minutos = [], lesiones = [] }) {
  const res = { jugadoresNuevos: 0, jugadoresActualizados: 0, minutos: 0, lesiones: 0, avisos: [] }
  for (const d of js) {
    const ex = datos.jugadores.find((j) => j.dorsal === d.dorsal)
    if (ex) { Object.assign(ex, d); res.jugadoresActualizados++ }
    else { datos.jugadores.push({ _id: nuevoId(), ...d, minutos: [], lesiones: [] }); res.jugadoresNuevos++ }
  }
  const sin = new Set()
  for (const { dorsal, ...m } of minutos) {
    const j = datos.jugadores.find((x) => x.dorsal === dorsal)
    if (!j) { sin.add(dorsal); continue }
    const p = j.minutos.find((x) => x.fecha === m.fecha)
    if (p) Object.assign(p, m); else j.minutos.push({ _id: nuevoId(), ...m })
    res.minutos++
  }
  for (const { dorsal, ...l } of lesiones) {
    const j = datos.jugadores.find((x) => x.dorsal === dorsal)
    if (!j) { sin.add(dorsal); continue }
    const antes = activa(j)
    const p = j.lesiones.find((x) => x.inicio === l.inicio && x.nombre.toLowerCase() === l.nombre.toLowerCase())
    if (p) Object.assign(p, l); else j.lesiones.push({ _id: nuevoId(), ...l })
    ajustarEstado(j, antes)
    res.lesiones++
  }
  if (sin.size) res.avisos.push(`No hay jugador con dorsal ${[...sin].sort((a, b) => a - b).join(", ")}: esas filas no se importaron.`)
  return res
}

export const adaptadorDemo = async (config) => {
  await new Promise((r) => setTimeout(r, 120))
  const data = responder(config)
  if (config.method !== "get") guardar()
  return { data: JSON.parse(JSON.stringify(data)), status: 200, statusText: "OK", headers: {}, config }
}

export const reiniciarDemo = () => {
  try { localStorage.removeItem(CLAVE) } catch { /* nada */ }
  location.reload()
}

export const hoyDemo = () => aISO(new Date())
