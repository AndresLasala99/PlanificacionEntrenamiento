import Ejercicio from "../model/ejercicio.model.js";

const error = (status, message) => Object.assign(new Error(message), { status });
const escapar = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const obtenerEjerciciosService = async ({ categoria, q }) => {
    const filtro = {};
    if (categoria) filtro.categoria = categoria;
    if (q) filtro.$or = [{ nombre: { $regex: escapar(q), $options: "i" } }, { objetivos: { $regex: escapar(q), $options: "i" } }];
    return Ejercicio.find(filtro).sort({ updatedAt: -1 }).lean();
};

export const obtenerEjercicioPorIdService = async (id) => {
    const e = await Ejercicio.findById(id).lean();
    if (!e) throw error(404, "No se encontró el ejercicio.");
    return e;
};

export const crearEjercicioService = async (datos) => (await Ejercicio.create(datos)).toObject();

export const actualizarEjercicioService = async (id, cambios) => {
    const e = await Ejercicio.findByIdAndUpdate(id, cambios, { new: true, runValidators: true }).lean();
    if (!e) throw error(404, "No se encontró el ejercicio.");
    return e;
};

export const eliminarEjercicioService = async (id) => {
    const e = await Ejercicio.findByIdAndDelete(id);
    if (!e) throw error(404, "No se encontró el ejercicio.");
};
