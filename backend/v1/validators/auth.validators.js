import Joi from "joi";

const email = Joi.string().trim().lowercase().email({ tlds: { allow: false } }).max(120).required().messages({
    "string.email": "El email no es válido.",
    "any.required": "Falta el email.",
    "string.empty": "Falta el email.",
});

export const loginSchema = Joi.object({
    email,
    password: Joi.string().max(128).required().messages({ "any.required": "Falta la contraseña.", "string.empty": "Falta la contraseña." }),
});

export const registroSchema = Joi.object({
    nombre: Joi.string().trim().min(2).max(60).required().messages({ "string.min": "Poné tu nombre.", "string.empty": "Poné tu nombre." }),
    email,
    password: Joi.string().min(8).max(128).required().messages({
        "string.min": "La contraseña tiene que tener al menos 8 caracteres.",
        "string.empty": "Falta la contraseña.",
    }),
});

export const cambiarPasswordSchema = Joi.object({
    actual: Joi.string().max(128).required(),
    nueva: Joi.string().min(8).max(128).required().messages({ "string.min": "La contraseña nueva tiene que tener al menos 8 caracteres." }),
});
