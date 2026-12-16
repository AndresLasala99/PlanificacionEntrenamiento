import * as s from "../services/auth.services.js";

export const estado = async (req, res) => res.json(await s.estadoService());
export const registro = async (req, res) => res.status(201).json({ message: "Cuenta creada.", ...(await s.registroService(req.body)) });
export const login = async (req, res) => res.json({ message: "Bienvenido.", ...(await s.loginService(req.body)) });
export const yo = async (req, res) => res.json({ usuario: await s.yoService(req.decoded.id) });
export const cambiarPassword = async (req, res) => {
    await s.cambiarPasswordService(req.decoded.id, req.body);
    res.json({ message: "Contraseña actualizada." });
};
