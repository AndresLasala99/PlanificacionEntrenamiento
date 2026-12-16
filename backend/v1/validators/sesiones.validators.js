import Joi from "joi";
import { TIPOS_ELEMENTO, TIPOS_CAMPO } from "../model/diagrama.schema.js";
import { CATEGORIAS } from "../model/ejercicio.model.js";

const fecha = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).messages({ "string.pattern.base": "La fecha debe tener formato AAAA-MM-DD." });
const coord = Joi.number().min(-10).max(120);
const texto = (max) => Joi.string().trim().max(max).allow("");

export const diagramaSchema = Joi.object({
    campo: Joi.string().valid(...TIPOS_CAMPO).default("completa"),
    elementos: Joi.array().items(Joi.object({
        tipo: Joi.string().valid(...TIPOS_ELEMENTO).required(),
        x: coord.required(),
        y: coord.required(),
        x2: coord.allow(null),
        y2: coord.allow(null),
        etiqueta: texto(4),
    })).max(150).default([]),
});

const camposEjercicio = {
    nombre: Joi.string().trim().min(1).max(80),
    categoria: Joi.string().valid(...CATEGORIAS),
    duracion: Joi.number().integer().min(0).max(180),
    jugadores: texto(60),
    espacio: texto(40),
    objetivos: texto(300),
    descripcion: texto(1500),
    diagrama: diagramaSchema,
};

export const crearEjercicioSchema = Joi.object({ ...camposEjercicio, nombre: camposEjercicio.nombre.required() });
export const modificarEjercicioSchema = Joi.object(camposEjercicio).min(1);
export const filtroEjerciciosSchema = Joi.object({ categoria: Joi.string().valid(...CATEGORIAS), q: Joi.string().trim().max(60).allow("") });

const bloque = Joi.object({
    _id: Joi.string().hex().length(24),
    fase: texto(40),
    duracion: Joi.number().integer().min(0).max(180).default(0),
    notas: texto(500),
    ejercicio: Joi.object({
        nombre: texto(80),
        categoria: Joi.string().valid(...CATEGORIAS, ""),
        jugadores: texto(60),
        espacio: texto(40),
        objetivos: texto(300),
        descripcion: texto(1500),
        diagrama: diagramaSchema,
        origenId: Joi.string().hex().length(24).allow(null),
    }).default({}),
});

export const crearSesionSchema = Joi.object({
    fecha: fecha.required(),
    turno: Joi.string().valid("manana", "tarde").required(),
    titulo: texto(80),
    objetivo: texto(300),
    bloques: Joi.array().items(bloque).max(15).default([]),
});

export const modificarSesionSchema = Joi.object({
    titulo: texto(80),
    objetivo: texto(300),
    bloques: Joi.array().items(bloque).max(15),
}).min(1);

export const rangoSchema = Joi.object({ desde: fecha.required(), hasta: fecha.required() });
