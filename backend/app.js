import "dotenv/config";
import express from "express";
import cors from "cors";
import v1Router from "./v1/v1.routes.js";
import { notFoundMiddleware } from "./v1/middlewares/notFound.middleware.js";
import { errorMiddleware } from "./v1/middlewares/error.middleware.js";

const app = express();

// Detrás del proxy del hosting, para que el límite de intentos vea la IP real
app.set("trust proxy", 1);

// En producción solo se aceptan pedidos desde la web publicada (CORS_ORIGIN, separadas por coma).
const origenes = (process.env.CORS_ORIGIN ?? "").split(",").map((o) => o.trim()).filter(Boolean);
app.use(cors(origenes.length ? { origin: origenes } : undefined));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.json({ ok: true, app: "API Planificación de Entrenamientos" });
});

app.use("/v1", v1Router);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
