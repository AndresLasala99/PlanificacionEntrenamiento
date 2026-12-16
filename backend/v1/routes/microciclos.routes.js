import express from "express";
import { validateBodyMiddleware, validateQueryMiddleware } from "../middlewares/validateBody.middleware.js";
import { fechaQuerySchema, planDiaSchema, planesSchema } from "../validators/microciclos.validators.js";
import { obtenerMicrociclo, guardarPlanDia, guardarPlanes, eliminarPlanDia } from "../controllers/microciclos.controllers.js";

const router = express.Router({ mergeParams: true });

const validarFechaParam = (req, res, next) =>
    /^\d{4}-\d{2}-\d{2}$/.test(req.params.fecha)
        ? next()
        : res.status(400).json({ message: "La fecha debe tener formato AAAA-MM-DD." });

// GET /v1/microciclos?fecha=AAAA-MM-DD -> microciclo que contiene esa fecha
router.get("/", validateQueryMiddleware(fechaQuerySchema), obtenerMicrociclo);
// Planes de cada día
router.put("/planes", validateBodyMiddleware(planesSchema), guardarPlanes);
router.put("/planes/:fecha", validarFechaParam, validateBodyMiddleware(planDiaSchema), guardarPlanDia);
router.delete("/planes/:fecha", validarFechaParam, eliminarPlanDia);

export default router;
