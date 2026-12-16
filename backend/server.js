import app from "./app.js";
import connectDB from "./v1/config/db.config.js";

const PORT = process.env.PORT || 3000;

if (!process.env.SECRET_KEY || process.env.SECRET_KEY.length < 32) {
    console.error("Falta SECRET_KEY en el .env (al menos 32 caracteres).");
    process.exit(1);
}

await connectDB();

app.listen(PORT, () => {
    console.log(`API escuchando en http://localhost:${PORT}`);
});
