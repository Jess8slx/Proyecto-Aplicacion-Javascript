
function verificarRol(...rolesPermitidos) {
    return function (req, res, next) {
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            const error = new Error('No autorizado');
            error.statusCode = 403;
            return next(error);
        }
        return next();
    };
}

module.exports = { verificarRol };