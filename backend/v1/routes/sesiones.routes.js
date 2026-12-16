import express from "express";
import { validateBodyMiddleware, validateQueryMiddleware } from "../middlewares/validateBody.middleware.js";
import { crearSesionSchema, modificarSesionSchema, rangoSchema } from "../validators/sesiones.validators.js";
import * as c from "../controllers/sesiones.controllers.js";

const router = express.Router({ mergeParams: true });
router.get("/", validateQueryMiddleware(rangoSchema), c.obtenerSesiones);
router.get("/:id", c.obtenerSesionPorId);
router.post("/", validateBodyMiddleware(crearSesionSchema), c.crearSesion);
router.patch("/:id", validateBodyMiddleware(modificarSesionSchema), c.actualizarSesion);
router.delete("/:id", c.eliminarSesion);
export default router;
