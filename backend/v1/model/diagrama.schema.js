import mongoose from "mongoose";

export const TIPOS_ELEMENTO = ["equipoA", "equipoB", "comodin", "cono", "pelota", "arco", "pase", "movimiento", "conduccion"];
export const TIPOS_CAMPO = ["completa", "mitad", "libre"];

// Dibujo de un ejercicio sobre la cancha. Coordenadas en metros (cancha de 105 x 68).
// Los elementos de punto usan x,y; las flechas usan x,y (inicio) y x2,y2 (fin).
const elementoSchema = new mongoose.Schema(
    {
        tipo: { type: String, enum: TIPOS_ELEMENTO, required: true },
        x: { type: Number, required: true },
        y: { type: Number, required: true },
        x2: { type: Number, default: null },
        y2: { type: Number, default: null },
        etiqueta: { type: String, default: "" },
    },
    { _id: false }
);

export const diagramaSchema = new mongoose.Schema(
    {
        campo: { type: String, enum: TIPOS_CAMPO, default: "completa" },
        elementos: { type: [elementoSchema], default: [] },
    },
    { _id: false }
);
