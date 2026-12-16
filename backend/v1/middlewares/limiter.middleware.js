import { rateLimit } from "express-rate-limit";

// Frena a quien intente adivinar la contraseña: 10 intentos cada 15 minutos por IP.
export const limiterLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: { message: "Demasiados intentos. Esperá unos minutos y probá de nuevo." },
});
