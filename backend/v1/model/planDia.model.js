import mongoose from "mongoose";

export const TIPOS_DIA = ["recuperacion", "fuerza", "resistencia", "velocidad", "activacion", "compensatorio", "libre"];

// Lo que el DT planifica para un día del microciclo.
// El microciclo en sí no se guarda: se calcula a partir de los partidos del calendario.
const planDiaSchema = new mongoose.Schema(
    {
        fecha: { type: String, required: true, unique: true, match: /^\d{4}-\d{2}-\d{2}$/ },
        tipoDia: { type: String, enum: TIPOS_DIA, required: true },
        carga: { type: Number, min: 0, max: 10, required: true }, // escala 0–10 (RPE planificado)
        duracion: { type: Number, min: 0, max: 300, default: 0 }, // minutos
        objetivos: { type: String, trim: true, default: "" },
    },
    { timestamps: true }
);

export default mongoose.model("PlanDia", planDiaSchema);
