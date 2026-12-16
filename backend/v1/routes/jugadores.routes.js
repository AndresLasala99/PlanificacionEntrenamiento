import express from "express";
import { validateBodyMiddleware } from "../middlewares/validateBody.middleware.js";
import { crearJugadorSchema, modificarJugadorSchema, lesionSchema, modificarLesionSchema, importarSchema } from "../validators/jugadores.validators.js";
import * as c from "../controllers/jugadores.controllers.js";

const router = express.Router({ mergeParams: true });

router.get("/", c.obtenerJugadores);
router.post("/", validateBodyMiddleware(crearJugadorSchema), c.crearJugador);
router.post("/importar", validateBodyMiddleware(importarSchema), c.importar);
router.get("/:id", c.obtenerJugadorPorId);
router.patch("/:id", validateBodyMiddleware(modificarJugadorSchema), c.actualizarJugador);
router.delete("/:id", c.eliminarJugador);
router.post("/:id/lesiones", validateBodyMiddleware(lesionSchema), c.agregarLesion);
router.patch("/:id/lesiones/:lesionId", validateBodyMiddleware(modificarLesionSchema), c.actualizarLesion);
router.delete("/:id/lesiones/:lesionId", c.eliminarLesion);

export default router;
