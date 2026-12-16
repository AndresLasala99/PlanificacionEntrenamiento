import mongoose from "mongoose";
import { diagramaSchema } from "./diagrama.schema.js";
import { CATEGORIAS } from "./ejercicio.model.js";

// Cada bloque guarda una copia del ejercicio: si después se cambia en la
// biblioteca, la sesión ya planificada no se modifica.
const bloqueSchema = new mongoose.Schema({
    fase: { type: String, trim: true, default: "" }, // ej "Entrada en calor", "Parte principal"
    duracion: { type: Number, min: 0, max: 180, default: 0 },
    notas: { type: String, trim: true, default: "" },
    ejercicio: {
        nombre: { type: String, trim: true, default: "" },
        categoria: { type: String, enum: [...CATEGORIAS, ""], default: "" },
        jugadores: { type: String, trim: true, default: "" },
        espacio: { type: String, trim: true, default: "" },
        objetivos: { type: String, trim: true, default: "" },
        descripcion: { type: String, trim: true, default: "" },
        diagrama: { type: diagramaSchema, default: () => ({}) },
        origenId: { type: mongoose.Schema.Types.ObjectId, ref: "Ejercicio", default: null },
    },
});

const sesionSchema = new mongoose.Schema(
    {
        fecha: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
        turno: { type: String, enum: ["manana", "tarde"], required: true },
        titulo: { type: String, trim: true, default: "" },
        objetivo: { type: String, trim: true, default: "" },
        bloques: { type: [bloqueSchema], default: [] },
    },
    { timestamps: true }
);
sesionSchema.index({ fecha: 1, turno: 1 }, { unique: true });

export default mongoose.model("Sesion", sesionSchema);
