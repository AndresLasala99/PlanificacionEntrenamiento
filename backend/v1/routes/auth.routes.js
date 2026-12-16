import express from "express";
import { validateBodyMiddleware } from "../middlewares/validateBody.middleware.js";
import { authenticateMiddleware } from "../middlewares/authenticate.middleware.js";
import { limiterLogin } from "../middlewares/limiter.middleware.js";
import { loginSchema, registroSchema, cambiarPasswordSchema } from "../validators/auth.validators.js";
import * as c from "../controllers/auth.controllers.js";

const router = express.Router({ mergeParams: true });

router.get("/estado", c.estado);
router.post("/registro", limiterLogin, validateBodyMiddleware(registroSchema), c.registro);
router.post("/login", limiterLogin, validateBodyMiddleware(loginSchema), c.login);
router.get("/yo", authenticateMiddleware, c.yo);
router.patch("/password", authenticateMiddleware, limiterLogin, validateBodyMiddleware(cambiarPasswordSchema), c.cambiarPassword);

export default router;
