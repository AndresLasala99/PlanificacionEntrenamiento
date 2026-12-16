import mongoose from "mongoose";

export const TIPOS_EVENTO = ["entrenamiento", "partido", "libre"];
export const TURNOS = ["manana", "tarde"];
export const CONDICIONES = ["local", "visitante"];

// Un evento es lo que el DT carga en una casilla del calendario.
// La fecha se guarda como texto "YYYY-MM-DD" para evitar corrimientos por zona horaria.
const partidoSchema = new mongoose.Schema(
    {
        rival: { type: String, required: true, trim: true },
        condicion: { type: String, enum: CONDICIONES, required: true },
        torneo: { type: String, trim: true, default: "" },
    },
    { _id: false }
);

const eventoSchema = new mongoose.Schema(
    {
        fecha: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, index: true },
        tipo: { type: String, enum: TIPOS_EVENTO, required: true },
        hora: { type: String, default: "" }, // "HH:mm"
        turno: { type: String, enum: [...TURNOS, null], default: null }, // solo entrenamientos
        titulo: { type: String, trim: true, default: "" },
        notas: { type: String, trim: true, default: "" },
        partido: { type: partidoSchema, default: null },
    },
    { timestamps: true }
);

export default mongoose.model("Evento", eventoSchema);
