// Solo se devuelve el mensaje y el campo (no el valor enviado, que puede ser una contraseña).
const detalles = (error) => error.details.map((d) => ({ message: d.message, path: d.path }));

export const validateBodyMiddleware = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
        return res.status(400).json({ message: "Error de validación", error: detalles(error) });
    }
    req.body = value;
    next();
};

export const validateQueryMiddleware = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.query, { abortEarly: false });
    if (error) {
        return res.status(400).json({ message: "Error de validación", error: detalles(error) });
    }
    req.filtros = value;
    next();
};
