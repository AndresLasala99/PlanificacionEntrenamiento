import * as s from "../services/jugadores.services.js";

export const obtenerJugadores = async (req, res) => {
    res.json({ message: "Plantel.", jugadores: await s.obtenerJugadoresService() });
};
export const obtenerJugadorPorId = async (req, res) => {
    res.json({ message: "Jugador.", jugador: await s.obtenerJugadorPorIdService(req.params.id) });
};
export const crearJugador = async (req, res) => {
    res.status(201).json({ message: "Jugador creado.", jugador: await s.crearJugadorService(req.body) });
};
export const actualizarJugador = async (req, res) => {
    res.json({ message: "Jugador actualizado.", jugador: await s.actualizarJugadorService(req.params.id, req.body) });
};
export const eliminarJugador = async (req, res) => {
    await s.eliminarJugadorService(req.params.id);
    res.json({ message: "Jugador eliminado." });
};
export const agregarLesion = async (req, res) => {
    res.status(201).json({ message: "Lesión cargada.", jugador: await s.agregarLesionService(req.params.id, req.body) });
};
export const actualizarLesion = async (req, res) => {
    res.json({ message: "Lesión actualizada.", jugador: await s.actualizarLesionService(req.params.id, req.params.lesionId, req.body) });
};
export const eliminarLesion = async (req, res) => {
    res.json({ message: "Lesión eliminada.", jugador: await s.eliminarLesionService(req.params.id, req.params.lesionId) });
};
export const importar = async (req, res) => {
    res.json({ message: "Importación terminada.", resultado: await s.importarService(req.body) });
};
