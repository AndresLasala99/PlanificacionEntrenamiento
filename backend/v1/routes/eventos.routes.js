import express from "express";
import { validateBodyMiddleware, validateQueryMiddleware } from "../middlewares/validateBody.middleware.js";
import { crearEventoSchema, modificarEventoSchema, rangoSchema } from "../validators/eventos.validators.js";
import {
    obtenerEventos,
    obtenerEventoPorId,
    crearEvento,
    actualizarEvento,
    eliminarEvento,
} from "../controllers/eventos.controllers.js";

const router = express.Router({ mergeParams: true });

router.get("/", validateQueryMiddleware(rangoSchema), obtenerEventos);
router.get("/:id", obtenerEventoPorId);
router.post("/", validateBodyMiddleware(crearEventoSchema), crearEvento);
router.patch("/:id", validateBodyMiddleware(modificarEventoSchema), actualizarEvento);
router.delete("/:id", eliminarEvento);

export default router;
