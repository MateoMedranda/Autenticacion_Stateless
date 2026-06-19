import { JwtService } from '../services/jwt.service.js';

export const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Acceso denegado: Token no proveído o malformado' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = JwtService.verifyToken(token);

        if (!decoded) {
            return res.status(403).json({ error: 'Acceso prohibido: Token expirado o firma inválida' });
        }

        req.user = decoded;
        next();
    } catch (error) {
        return res.status(500).json({ error: 'Error interno en el middleware de autenticación' });
    }
};
