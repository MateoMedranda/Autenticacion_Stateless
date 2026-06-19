import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';


export class JwtService {
    /**
     * Firma un token JWT basándose en el algoritmo configurado.
     * @param {Object} user - Los datos del usuario a incluir en el token.
     * @returns {string} El token JWT generado.
     */
    static signToken(user) {
        const ONE_MINUTE_IN_SEC = 60;
        
        const payload = {
            sub: user.id || user.sub,
            name: user.name || user.fullname,
            exp: Math.floor(Date.now() / 1000) + ONE_MINUTE_IN_SEC, 
        };

        if (config.ALGORITHM === 'RS256' && config.PRIVATE_KEY) {
            return jwt.sign(payload, config.PRIVATE_KEY, { algorithm: 'RS256' });
        } else {
            return jwt.sign(payload, config.JWT_SECRET);
        }
    }

    /**
     * Verifica un token JWT basándose en el algoritmo configurado.
     * @param {string} token - El token JWT a verificar.
     * @returns {Object|null} El payload decodificado o null si es inválido.
     */
    static verifyToken(token) {
        try {
            if (config.ALGORITHM === 'RS256' && config.PUBLIC_KEY) {
                return jwt.verify(token, config.PUBLIC_KEY, { algorithms: ['RS256'] });
            } else {
                return jwt.verify(token, config.JWT_SECRET);
            }
        } catch (error) {
            return null;
        }
    }
}
