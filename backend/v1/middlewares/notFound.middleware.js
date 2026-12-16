export const notFoundMiddleware = (req, res) => {
    res.status(404).json({ message: "¡No se pudo encontrar!" });
};
