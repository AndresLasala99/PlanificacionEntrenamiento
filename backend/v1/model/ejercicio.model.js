import mongoose from "mongoose";
import { diagramaSchema } from "./diagrama.schema.js";

export const CATEGORIAS = ["tactico", "tecnico", "fisico", "juego-reducido", "pelota-parada", "activacion"];

// Ejercicio guardado en la biblioteca para reutilizar en las sesiones.
const ejercicioSchema = new mongoose.Schema(
    {
        nombre: { type: String, trim: true, required: true },
        categoria: { type: String, enum: CATEGORIAS, default: "tactico" },
        duracion: { type: Number, min: 0, max: 180, default: 0 }, // minutos sugeridos
        jugadores: { type: String, trim: true, default: "" }, // ej "8v8 + 2 comodines"
        espacio: { type: String, trim: true, default: "" }, // ej "40 x 30 m"
        objetivos: { type: String, trim: true, default: "" },
        descripcion: { type: String, trim: true, default: "" },
        diagrama: { type: diagramaSchema, default: () => ({}) },
    },
    { timestamps: true }
);

export default mongoose.model("Ejercicio", ejercicioSchema);
