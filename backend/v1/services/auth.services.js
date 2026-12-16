import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Usuario from "../model/usuario.model.js";

const error = (status, message) => Object.assign(new Error(message), { status });
const DURACION_TOKEN = "30d"; // el DT no tiene que volver a entrar cada día en el celular

const firmar = (u) => jwt.sign({ id: u._id, rol: u.rol }, process.env.SECRET_KEY, { expiresIn: DURACION_TOKEN });
const publico = (u) => ({ _id: u._id, nombre: u.nombre, email: u.email, rol: u.rol });

// La primera vez que se abre la app no hay cuenta: se crea la del DT.
export const estadoService = async () => ({ hayCuenta: (await Usuario.countDocuments()) > 0 });

export const registroService = async ({ nombre, email, password }) => {
    if ((await Usuario.countDocuments()) > 0) throw error(403, "La cuenta del DT ya fue creada. Ingresá con tu email y contraseña.");
    // Si está configurado DT_EMAIL, solo ese email puede crear la cuenta (evita que otro la cree primero)
    const permitido = process.env.DT_EMAIL?.trim().toLowerCase();
    if (permitido && email !== permitido) throw error(403, "Ese email no está habilitado para crear la cuenta del DT.");
    const usuario = await Usuario.create({ nombre, email, password: await bcrypt.hash(password, 12) });
    return { token: firmar(usuario), usuario: publico(usuario) };
};

export const loginService = async ({ email, password }) => {
    const usuario = await Usuario.findOne({ email }).select("+password");
    // Mismo mensaje si no existe el email o la contraseña no coincide
    if (!usuario || !(await bcrypt.compare(password, usuario.password))) throw error(401, "Email o contraseña incorrectos.");
    return { token: firmar(usuario), usuario: publico(usuario) };
};

export const yoService = async (id) => {
    const usuario = await Usuario.findById(id);
    if (!usuario) throw error(401, "La sesión ya no es válida. Ingresá de nuevo.");
    return publico(usuario);
};

export const cambiarPasswordService = async (id, { actual, nueva }) => {
    const usuario = await Usuario.findById(id).select("+password");
    if (!usuario || !(await bcrypt.compare(actual, usuario.password))) throw error(400, "La contraseña actual no es correcta.");
    usuario.password = await bcrypt.hash(nueva, 12);
    await usuario.save();
};
