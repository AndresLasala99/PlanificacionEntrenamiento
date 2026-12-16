import Joi from "joi";
import { TIPOS_DIA } from "../model/planDia.model.js";

const fecha = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).messages({
    "string.pattern.base": "La fecha debe tener formato AAAA-MM-DD.",
});

export const fechaQuerySchema = Joi.object({ fecha: fecha.required() });

export const planDiaSchema = Joi.object({
    tipoDia: Joi.string().valid(...TIPOS_DIA).required(),
    carga: Joi.number().integer().min(0).max(10).required(),
    duracion: Joi.number().integer().min(0).max(300).default(0),
    objetivos: Joi.string().trim().max(500).allow("").default(""),
});

export const planesSchema = Joi.object({
    planes: Joi.array().items(planDiaSchema.keys({ fecha: fecha.required() })).min(1).max(31).required(),
});
