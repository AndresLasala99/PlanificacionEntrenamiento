import Joi from "joi";
import { TIPOS_EVENTO, TURNOS, CONDICIONES } from "../model/evento.model.js";

const fecha = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).messages({
    "string.pattern.base": "La fecha debe tener formato AAAA-MM-DD.",
});
const hora = Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).allow("").messages({
    "string.pattern.base": "La hora debe tener formato HH:mm.",
});

const partido = Joi.object({
    rival: Joi.string().trim().min(1).max(80).required().messages({ "any.required": "El rival es obligatorio." }),
    condicion: Joi.string().valid(...CONDICIONES).required(),
    torneo: Joi.string().trim().max(80).allow(""),
});

const camposComunes = {
    hora,
    titulo: Joi.string().trim().max(80).allow(""),
    notas: Joi.string().trim().max(500).allow(""),
};

export const crearEventoSchema = Joi.object({
    fecha: fecha.required(),
    tipo: Joi.string().valid(...TIPOS_EVENTO).required(),
    ...camposComunes,
    turno: Joi.when("tipo", {
        is: "entrenamiento",
        then: Joi.string().valid(...TURNOS).required(),
        otherwise: Joi.valid(null).default(null),
    }),
    partido: Joi.when("tipo", {
        is: "partido",
        then: partido.required(),
        otherwise: Joi.valid(null).default(null),
    }),
});

// Al editar se puede cambiar cualquier campo (incluso el tipo); el servicio
// vuelve a validar el resultado final con crearEventoSchema.
export const modificarEventoSchema = Joi.object({
    fecha,
    tipo: Joi.string().valid(...TIPOS_EVENTO),
    ...camposComunes,
    turno: Joi.string().valid(...TURNOS).allow(null),
    partido: partido.allow(null),
}).min(1);

export const rangoSchema = Joi.object({
    desde: fecha.required(),
    hasta: fecha.required(),
});
