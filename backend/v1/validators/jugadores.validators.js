import Joi from "joi";
import { POSICIONES, PIERNAS, ESTADOS } from "../model/jugador.model.js";

const fecha = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).messages({
    "string.pattern.base": "La fecha debe tener formato AAAA-MM-DD.",
});

const datosJugador = {
    dorsal: Joi.number().integer().min(1).max(99).messages({ "number.min": "El dorsal va de 1 a 99.", "number.max": "El dorsal va de 1 a 99." }),
    nombre: Joi.string().trim().min(1).max(60),
    apellido: Joi.string().trim().max(60).allow(""),
    posicion: Joi.string().valid(...POSICIONES, ""),
    piernaHabil: Joi.string().valid(...PIERNAS, ""),
    fechaNacimiento: fecha.allow(null, ""),
    estado: Joi.string().valid(...ESTADOS),
};

export const crearJugadorSchema = Joi.object({
    ...datosJugador,
    dorsal: datosJugador.dorsal.required(),
    nombre: datosJugador.nombre.required(),
});

export const modificarJugadorSchema = Joi.object(datosJugador).min(1);

export const lesionSchema = Joi.object({
    nombre: Joi.string().trim().min(1).max(80).required(),
    inicio: fecha.required(),
    altaEstimada: fecha.allow(null, "").default(null),
    altaReal: fecha.allow(null, "").default(null),
    notas: Joi.string().trim().max(300).allow("").default(""),
});

export const modificarLesionSchema = Joi.object({
    nombre: Joi.string().trim().min(1).max(80),
    inicio: fecha,
    altaEstimada: fecha.allow(null, ""),
    altaReal: fecha.allow(null, ""),
    notas: Joi.string().trim().max(300).allow(""),
}).min(1);

export const minutosSchema = Joi.object({
    fecha: fecha.required(),
    torneo: Joi.string().trim().max(60).allow("").default(""),
    rival: Joi.string().trim().min(1).max(80).required(),
    minutos: Joi.number().integer().min(0).max(130).required(),
    titular: Joi.boolean().default(false),
});

// Lo que manda la pantalla de importación después de leer el Excel.
export const importarSchema = Joi.object({
    jugadores: Joi.array().items(Joi.object({ ...datosJugador, dorsal: datosJugador.dorsal.required(), nombre: datosJugador.nombre.required() })).max(80).default([]),
    minutos: Joi.array().items(minutosSchema.keys({ dorsal: datosJugador.dorsal.required() })).max(5000).default([]),
    lesiones: Joi.array().items(lesionSchema.keys({ dorsal: datosJugador.dorsal.required() })).max(2000).default([]),
});
