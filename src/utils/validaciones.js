function crearError(mensaje, statusCode) {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
}

function parsearFechaUTC(valor, nombreCampo) {
    if (typeof valor !== 'string' || !valor.endsWith('Z')) {
        throw crearError(`"${nombreCampo}" debe ser una fecha ISO en UTC (terminar en Z)`, 400);
    }
    const fecha = new Date(valor);
    if (isNaN(fecha.getTime())) {
        throw crearError(`"${nombreCampo}" no es una fecha válida`, 400);
    }
    return fecha;
}

module.exports = { crearError, parsearFechaUTC };