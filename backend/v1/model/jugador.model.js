import mongoose from "mongoose";

export const POSICIONES = ["Arquero", "Defensa central", "Lateral derecho", "Lateral izquierdo", "Volante central", "Volante interno", "Mediapunta", "Extremo", "Delantero"];
export const PIERNAS = ["Derecha", "Izquierda", "Ambas"];
export const ESTADOS = ["disponible", "dudoso", "baja"];

const fecha = { type: String, match: /^\d{4}-\d{2}-\d{2}$/ };

const minutosSchema = new mongoose.Schema({
    fecha: { ...fecha, required: true },
    torneo: { type: String, trim: true, default: "" },
    rival: { type: String, trim: true, required: true },
    minutos: { type: Number, min: 0, max: 130, required: true },
    titular: { type: Boolean, default: false },
});

const lesionSchema = new mongoose.Schema({
    nombre: { type: String, trim: true, required: true },
    inicio: { ...fecha, required: true },
    altaEstimada: { ...fecha, default: null },
    altaReal: { ...fecha, default: null }, // null = sigue lesionado
    notas: { type: String, trim: true, default: "" },
});

const jugadorSchema = new mongoose.Schema(
    {
        dorsal: { type: Number, min: 1, max: 99, required: true, unique: true },
        nombre: { type: String, trim: true, required: true },
        apellido: { type: String, trim: true, default: "" },
        posicion: { type: String, enum: [...POSICIONES, ""], default: "" },
        piernaHabil: { type: String, enum: [...PIERNAS, ""], default: "" },
        fechaNacimiento: { ...fecha, default: null },
        estado: { type: String, enum: ESTADOS, default: "disponible" },
        minutos: { type: [minutosSchema], default: [] },
        lesiones: { type: [lesionSchema], default: [] },
    },
    { timestamps: true }
);

export default mongoose.model("Jugador", jugadorSchema);
