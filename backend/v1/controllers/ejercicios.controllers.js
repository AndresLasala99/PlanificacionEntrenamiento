import * as s from "../services/ejercicios.services.js";

export const obtenerEjercicios = async (req, res) => res.json({ message: "Biblioteca de ejercicios.", ejercicios: await s.obtenerEjerciciosService(req.filtros) });
export const obtenerEjercicioPorId = async (req, res) => res.json({ message: "Ejercicio.", ejercicio: await s.obtenerEjercicioPorIdService(req.params.id) });
export const crearEjercicio = async (req, res) => res.status(201).json({ message: "Ejercicio guardado.", ejercicio: await s.crearEjercicioService(req.body) });
export const actualizarEjercicio = async (req, res) => res.json({ message: "Ejercicio actualizado.", ejercicio: await s.actualizarEjercicioService(req.params.id, req.body) });
export const eliminarEjercicio = async (req, res) => {
    await s.eliminarEjercicioService(req.params.id);
    res.json({ message: "Ejercicio eliminado." });
};
