import {
    obtenerMicrocicloService,
    guardarPlanDiaService,
    guardarPlanesService,
    eliminarPlanDiaService,
} from "../services/microciclos.services.js";

export const obtenerMicrociclo = async (req, res) => {
    const microciclo = await obtenerMicrocicloService(req.filtros.fecha);
    res.json({ message: "Microciclo.", microciclo });
};

export const guardarPlanDia = async (req, res) => {
    const plan = await guardarPlanDiaService(req.params.fecha, req.body);
    res.json({ message: "Plan del día guardado.", plan });
};

export const guardarPlanes = async (req, res) => {
    const planes = await guardarPlanesService(req.body.planes);
    res.json({ message: "Planes guardados.", planes });
};

export const eliminarPlanDia = async (req, res) => {
    await eliminarPlanDiaService(req.params.fecha);
    res.json({ message: "Plan del día eliminado." });
};
