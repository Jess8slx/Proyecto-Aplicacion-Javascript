function errorHandler(err, req, res, next) {
    console.error(err);
    if (err.name === 'MulterError') {
        err.statusCode = 400;
    }
    const statusCode = err.statusCode || 500;
    const mensaje = err.statusCode ? err.message : 'Error interno del servidor';
    res.status(statusCode).json({ success: false, error: mensaje });
}

module.exports = { errorHandler };