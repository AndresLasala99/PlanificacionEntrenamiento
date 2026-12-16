import {
    obtenerEventosService,
    obtenerEventoPorIdService,
    crearEventoService,
    actualizarEventoService,
    eliminarEventoService,
} from "../services/eventos.services.js";

export const obtenerEventos = async (req, res) => {
    const eventos = await obtenerEventosService(req.filtros);
    res.json({ message: "Eventos del calendario.", eventos });
};

export const obtenerEventoPorId = async (req, res) => {
    const evento = await obtenerEventoPorIdService(req.params.id);
    res.json({ message: "Evento encontrado.", evento });
};

export const crearEvento = async (req, res) => {
    const evento = await crearEventoService(req.body);
    res.status(201).json({ message: "Evento creado correctamente.", evento });
};

export const actualizarEvento = async (req, res) => {
    const evento = await actualizarEventoService(req.params.id, req.body);
    res.json({ message: "Evento actualizado.", evento });
};

export const eliminarEvento = async (req, res) => {
    await eliminarEventoService(req.params.id);
    res.json({ message: "Evento eliminado correctamente." });
};
