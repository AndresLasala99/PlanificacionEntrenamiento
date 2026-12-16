import express from "express";
import authRouter from "./routes/auth.routes.js";
import { authenticateMiddleware } from "./middlewares/authenticate.middleware.js";
import eventosRouter from "./routes/eventos.routes.js";
import microciclosRouter from "./routes/microciclos.routes.js";
import jugadoresRouter from "./routes/jugadores.routes.js";
import sesionesRouter from "./routes/sesiones.routes.js";
import ejerciciosRouter from "./routes/ejercicios.routes.js";

const router = express.Router({ mergeParams: true });

// Rutas abiertas
router.use("/auth", authRouter);

// Todo lo demás necesita estar logueado
router.use(authenticateMiddleware);

router.use("/eventos", eventosRouter);
router.use("/microciclos", microciclosRouter);
router.use("/jugadores", jugadoresRouter);
router.use("/sesiones", sesionesRouter);
router.use("/ejercicios", ejerciciosRouter);

export default router;
