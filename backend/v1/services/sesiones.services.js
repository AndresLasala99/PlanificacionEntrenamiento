import Sesion from "../model/sesion.model.js";

const error = (status, message) => Object.assign(new Error(message), { status });

export const obtenerSesionesService = async ({ desde, hasta }) => {
    const sesiones = await Sesion.find({ fecha: { $gte: desde, $lte: hasta } }).sort({ fecha: 1, turno: 1 }).lean();
    // En la lista no hace falta el dibujo de cada bloque
    return sesiones.map((s) => ({
        _id: s._id, fecha: s.fecha, turno: s.turno, titulo: s.titulo, objetivo: s.objetivo,
        bloques: s.bloques.length,
        duracion: s.bloques.reduce((t, b) => t + b.duracion, 0),
        ejercicios: s.bloques.map((b) => b.ejercicio?.nombre).filter(Boolean),
    }));
};

export const obtenerSesionPorIdService = async (id) => {
    const s = await Sesion.findById(id).lean();
    if (!s) throw error(404, "No se encontró la sesión.");
    return s;
};

export const crearSesionService = async (datos) => {
    const existe = await Sesion.findOne({ fecha: datos.fecha, turno: datos.turno }).lean();
    if (existe) throw Object.assign(error(409, "Ya hay una sesión para ese entrenamiento."), { details: { id: existe._id } });
    return (await Sesion.create(datos)).toObject();
};

export const actualizarSesionService = async (id, cambios) => {
    const s = await Sesion.findByIdAndUpdate(id, cambios, { new: true, runValidators: true }).lean();
    if (!s) throw error(404, "No se encontró la sesión.");
    return s;
};

export const eliminarSesionService = async (id) => {
    const s = await Sesion.findByIdAndDelete(id);
    if (!s) throw error(404, "No se encontró la sesión.");
};
