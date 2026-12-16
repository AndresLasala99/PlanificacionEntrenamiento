import mongoose from "mongoose";

// Cuenta del cuerpo técnico. Por ahora hay una sola: la del DT.
const usuarioSchema = new mongoose.Schema(
    {
        nombre: { type: String, trim: true, required: true },
        email: { type: String, trim: true, lowercase: true, required: true, unique: true },
        password: { type: String, required: true, select: false }, // hash bcrypt
        rol: { type: String, enum: ["dt"], default: "dt" },
    },
    { timestamps: true }
);

export default mongoose.model("Usuario", usuarioSchema);
