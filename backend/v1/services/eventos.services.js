import Evento from "../model/evento.model.js";
import { crearEventoSchema } from "../validators/eventos.validators.js";

const MAX_ENTRENAMIENTOS_POR_DIA = 2; // doble turno

const error = (status, message) => Object.assign(new Error(message), { status });

// Reglas de una casilla del calendario:
//  - "Día libre" no se combina con nada más.
//  - Como máximo un partido por día.
//  - Como máximo dos entrenamientos (doble turno), uno por turno.
const validarReglasDelDia = async (evento, idExcluido = null) => {
    const filtro = { fecha: evento.fecha };
    if (idExcluido) filtro._id = { $ne: idExcluido };
    const delDia = await Evento.find(filtro).lean();

    if (evento.tipo === "libre" && delDia.length > 0) {
        throw error(409, "Ese día ya tiene actividades. Borralas antes de marcarlo como libre.");
    }
    if (delDia.some((e) => e.tipo === "libre")) {
        throw error(409, "Ese día está marcado como libre.");
    }
    if (evento.tipo === "partido" && delDia.some((e) => e.tipo === "partido")) {
        throw error(409, "Ya hay un partido cargado ese día.");
    }
    if (evento.tipo === "entrenamiento") {
        const entrenamientos = delDia.filter((e) => e.tipo === "entrenamiento");
        if (entrenamientos.length >= MAX_ENTRENAMIENTOS_POR_DIA) {
            throw error(409, "Ese día ya tiene doble turno.");
        }
        if (entrenamientos.some((e) => e.turno === evento.turno)) {
            const nombre = evento.turno === "manana" ? "la mañana" : "la tarde";
            throw error(409, `Ya hay un entrenamiento a ${nombre} ese día.`);
        }
    }
};

export const obtenerEventosService = async ({ desde, hasta }) => {
    if (desde > hasta) throw error(400, "El rango de fechas es inválido.");
    return Evento.find({ fecha: { $gte: desde, $lte: hasta } }).sort({ fecha: 1, turno: 1, hora: 1 }).lean();
};

export const obtenerEventoPorIdService = async (id) => {
    const evento = await Evento.findById(id).lean();
    if (!evento) throw error(404, "No se encontró el evento.");
    return evento;
};

export const crearEventoService = async (datos) => {
    await validarReglasDelDia(datos);
    return Evento.create(datos);
};

export const actualizarEventoService = async (id, cambios) => {
    const actual = await obtenerEventoPorIdService(id);
    const { _id, createdAt, updatedAt, __v, ...base } = actual;
    // Si cambia el tipo, los datos propios del tipo anterior (turno / partido) se descartan.
    if (cambios.tipo && cambios.tipo !== base.tipo) {
        base.turno = null;
        base.partido = null;
    }
    const { error: errValidacion, value } = crearEventoSchema.validate({ ...base, ...cambios }, { abortEarly: false, stripUnknown: true });
    if (errValidacion) {
        throw Object.assign(error(400, "Error de validación"), { details: errValidacion.details });
    }
    await validarReglasDelDia(value, id);
    return Evento.findByIdAndUpdate(id, value, { new: true, runValidators: true }).lean();
};

export const eliminarEventoService = async (id) => {
    const eliminado = await Evento.findByIdAndDelete(id);
    if (!eliminado) throw error(404, "No se encontró el evento.");
};
