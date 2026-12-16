import * as s from "../services/sesiones.services.js";

export const obtenerSesiones = async (req, res) => res.json({ message: "Sesiones.", sesiones: await s.obtenerSesionesService(req.filtros) });
export const obtenerSesionPorId = async (req, res) => res.json({ message: "Sesión.", sesion: await s.obtenerSesionPorIdService(req.params.id) });
export const crearSesion = async (req, res) => res.status(201).json({ message: "Sesión creada.", sesion: await s.crearSesionService(req.body) });
export const actualizarSesion = async (req, res) => res.json({ message: "Sesión guardada.", sesion: await s.actualizarSesionService(req.params.id, req.body) });
export const eliminarSesion = async (req, res) => {
    await s.eliminarSesionService(req.params.id);
    res.json({ message: "Sesión eliminada." });
};
