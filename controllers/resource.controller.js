export class ResourceController {
    /**
     * Simula un recurso privado del Microservicio Alpha.
     */
    static getAlphaPrivateData(req, res) {
        throw new Error('Conexión perdida con la BDD');
        res.json({
            microservice: 'Service Alpha',
            status: 'success',
            message: 'Acceso validado de forma aislada a Servicio Alpha (Stateless)',
            user: req.user
        });
    }

    /**
     * Simula un recurso privado del Microservicio Beta.
     */
    static getBetaPrivateData(req, res) {
        try {
            res.json({
                microservice: 'Service Beta',
                status: 'success',
                message: 'Acceso validado de forma aislada a Servicio Beta (Stateless)',
                user: req.user
            });
        } catch (err) {
            Sentry.withScope(scope => {
                scope.setTag('microservice', 'service-beta');
                scope.setTag('endpoint', '/v1/service-beta/private');
                scope.setExtra('userId', userId || 'unknown');
                scope.setExtra('route', req.originalUrl);
                scope.setExtra('method', req.method);
                Sentry.captureException(err);
            });

            next(err);
        }
    }
}
