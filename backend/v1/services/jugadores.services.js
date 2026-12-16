import Jugador from "../model/jugador.model.js";

const error = (status, message) => Object.assign(new Error(message), { status });
const vacioANull = (v) => (v === "" ? null : v);
const hoy = () => new Date().toISOString().slice(0, 10);

const lesionActiva = (j) => j.lesiones.find((l) => !l.altaReal && l.inicio <= hoy()) ?? null;

// Para la lista: sin el detalle de minutos/lesiones, con totales.
const resumen = (j) => ({
    _id: j._id,
    dorsal: j.dorsal,
    nombre: j.nombre,
    apellido: j.apellido,
    posicion: j.posicion,
    piernaHabil: j.piernaHabil,
    fechaNacimiento: j.fechaNacimiento,
    estado: j.estado,
    partidos: j.minutos.length,
    minutosTotales: j.minutos.reduce((s, m) => s + m.minutos, 0),
    lesionActiva: lesionActiva(j),
});

const ordenar = (j) => {
    j.minutos.sort((a, b) => b.fecha.localeCompare(a.fecha));
    j.lesiones.sort((a, b) => b.inicio.localeCompare(a.inicio));
    return j;
};

const buscar = async (id) => {
    const jugador = await Jugador.findById(id);
    if (!jugador) throw error(404, "No se encontró el jugador.");
    return jugador;
};

const dorsalLibre = async (dorsal, idExcluido = null) => {
    const otro = await Jugador.findOne({ dorsal, ...(idExcluido && { _id: { $ne: idExcluido } }) }).lean();
    if (otro) throw error(409, `El dorsal ${dorsal} ya es de ${otro.nombre} ${otro.apellido}.`.trim());
};

export const obtenerJugadoresService = async () => {
    const jugadores = await Jugador.find().sort({ dorsal: 1 }).lean();
    return jugadores.map(resumen);
};

export const obtenerJugadorPorIdService = async (id) => ordenar((await buscar(id)).toObject());

export const crearJugadorService = async (datos) => {
    await dorsalLibre(datos.dorsal);
    const jugador = await Jugador.create({ ...datos, fechaNacimiento: vacioANull(datos.fechaNacimiento) });
    return ordenar(jugador.toObject());
};

export const actualizarJugadorService = async (id, cambios) => {
    const jugador = await buscar(id);
    if (cambios.dorsal && cambios.dorsal !== jugador.dorsal) await dorsalLibre(cambios.dorsal, id);
    if ("fechaNacimiento" in cambios) cambios.fechaNacimiento = vacioANull(cambios.fechaNacimiento);
    jugador.set(cambios);
    await jugador.save();
    return ordenar(jugador.toObject());
};

export const eliminarJugadorService = async (id) => {
    const eliminado = await Jugador.findByIdAndDelete(id);
    if (!eliminado) throw error(404, "No se encontró el jugador.");
};

// --- Lesiones: al cargar una lesión activa el jugador pasa a "baja";
// al darle el alta real (y no tener otra activa) vuelve a "disponible".
const ajustarEstadoPorLesion = (jugador, antesActiva) => {
    const ahoraActiva = lesionActiva(jugador);
    if (ahoraActiva && !antesActiva) jugador.estado = "baja";
    if (!ahoraActiva && antesActiva && jugador.estado === "baja") jugador.estado = "disponible";
};

const limpiarLesion = (l) => ({
    ...l,
    ...("altaEstimada" in l && { altaEstimada: vacioANull(l.altaEstimada) }),
    ...("altaReal" in l && { altaReal: vacioANull(l.altaReal) }),
});

const validarFechasLesion = (l) => {
    if (l.altaReal && l.altaReal < l.inicio) throw error(400, "El alta real no puede ser antes del inicio.");
    if (l.altaEstimada && l.altaEstimada < l.inicio) throw error(400, "El alta estimada no puede ser antes del inicio.");
};

export const agregarLesionService = async (id, datos) => {
    const jugador = await buscar(id);
    const antes = lesionActiva(jugador);
    const lesion = limpiarLesion(datos);
    validarFechasLesion(lesion);
    jugador.lesiones.push(lesion);
    ajustarEstadoPorLesion(jugador, antes);
    await jugador.save();
    return ordenar(jugador.toObject());
};

export const actualizarLesionService = async (id, lesionId, cambios) => {
    const jugador = await buscar(id);
    const lesion = jugador.lesiones.id(lesionId);
    if (!lesion) throw error(404, "No se encontró la lesión.");
    const antes = lesionActiva(jugador);
    lesion.set(limpiarLesion(cambios));
    validarFechasLesion(lesion);
    ajustarEstadoPorLesion(jugador, antes);
    await jugador.save();
    return ordenar(jugador.toObject());
};

export const eliminarLesionService = async (id, lesionId) => {
    const jugador = await buscar(id);
    const lesion = jugador.lesiones.id(lesionId);
    if (!lesion) throw error(404, "No se encontró la lesión.");
    const antes = lesionActiva(jugador);
    lesion.deleteOne();
    ajustarEstadoPorLesion(jugador, antes);
    await jugador.save();
    return ordenar(jugador.toObject());
};

// --- Importación desde la plantilla de Excel ---
// Jugadores: se actualizan por dorsal (o se crean). Minutos: uno por jugador y fecha.
// Lesiones: una por jugador, nombre e inicio. Importar dos veces no duplica.
export const importarService = async ({ jugadores, minutos, lesiones }) => {
    const res = { jugadoresNuevos: 0, jugadoresActualizados: 0, minutos: 0, lesiones: 0, avisos: [] };

    for (const datos of jugadores) {
        const existente = await Jugador.findOne({ dorsal: datos.dorsal });
        const limpio = { ...datos, fechaNacimiento: vacioANull(datos.fechaNacimiento) };
        if (existente) {
            existente.set(limpio);
            await existente.save();
            res.jugadoresActualizados++;
        } else {
            await Jugador.create(limpio);
            res.jugadoresNuevos++;
        }
    }

    const porDorsal = new Map((await Jugador.find()).map((j) => [j.dorsal, j]));
    const sinJugador = new Set();
    const tocados = new Set();

    for (const { dorsal, ...m } of minutos) {
        const j = porDorsal.get(dorsal);
        if (!j) { sinJugador.add(dorsal); continue; }
        const previo = j.minutos.find((x) => x.fecha === m.fecha);
        if (previo) previo.set(m); else j.minutos.push(m);
        tocados.add(j); res.minutos++;
    }

    for (const { dorsal, ...l } of lesiones) {
        const j = porDorsal.get(dorsal);
        if (!j) { sinJugador.add(dorsal); continue; }
        const limpia = limpiarLesion(l);
        const previa = j.lesiones.find((x) => x.inicio === limpia.inicio && x.nombre.toLowerCase() === limpia.nombre.toLowerCase());
        const antes = lesionActiva(j);
        if (previa) previa.set(limpia); else j.lesiones.push(limpia);
        ajustarEstadoPorLesion(j, antes);
        tocados.add(j); res.lesiones++;
    }

    for (const j of tocados) await j.save();
    if (sinJugador.size) {
        res.avisos.push(`No hay jugador con dorsal ${[...sinJugador].sort((a, b) => a - b).join(", ")}: esas filas no se importaron.`);
    }
    return res;
};
