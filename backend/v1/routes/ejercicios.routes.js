import express from "express";
import { validateBodyMiddleware, validateQueryMiddleware } from "../middlewares/validateBody.middleware.js";
import { crearEjercicioSchema, modificarEjercicioSchema, filtroEjerciciosSchema } from "../validators/sesiones.validators.js";
import * as c from "../controllers/ejercicios.controllers.js";

const router = express.Router({ mergeParams: true });
router.get("/", validateQueryMiddleware(filtroEjerciciosSchema), c.obtenerEjercicios);
router.get("/:id", c.obtenerEjercicioPorId);
router.post("/", validateBodyMiddleware(crearEjercicioSchema), c.crearEjercicio);
router.patch("/:id", validateBodyMiddleware(modificarEjercicioSchema), c.actualizarEjercicio);
router.delete("/:id", c.eliminarEjercicio);
export default router;
