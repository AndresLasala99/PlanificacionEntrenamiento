// eslint-disable-next-line no-unused-vars
export const errorMiddleware = (err, req, res, next) => {
    if (process.env.NODE_ENV !== "production") console.error(err.stack);
    // Id de Mongo mal formado
    if (err.name === "CastError") {
        return res.status(400).json({ message: "Identificador inválido.", details: null });
    }
    res.status(err.status || 500).json({
        message: err.message || "Error interno del servidor",
        details: err.details || null,
    });
};
