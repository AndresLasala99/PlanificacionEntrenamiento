import jwt from "jsonwebtoken";

export const authenticateMiddleware = (req, res, next) => {
    const [tipo, token] = (req.headers.authorization ?? "").split(" ");
    if (tipo !== "Bearer" || !token) {
        return res.status(401).json({ message: "Tenés que ingresar para usar la app." });
    }
    jwt.verify(token, process.env.SECRET_KEY, (err, decoded) => {
        if (err) return res.status(401).json({ message: "La sesión venció. Ingresá de nuevo." });
        req.decoded = decoded;
        next();
    });
};
