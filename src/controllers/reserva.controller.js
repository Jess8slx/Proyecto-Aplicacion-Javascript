const reservaService = require('../services/reserva.service');

class ReservaController {

    async crear(req, res) {
        const { id_espacio, tipo, inicio, fin } = req.body ?? {};
        const reserva = await reservaService.crear(req.usuario.id, { id_espacio, tipo, inicio, fin });
        res.status(201).json({ success: true, data: reserva });
    }

    async listarMias(req, res) {
        const reservas = await reservaService.listarPorUsuario(req.usuario.id);
        res.json({ success: true, data: reservas });
    }

    async listar(req, res) {
        const reservas = await reservaService.listar({
            id_espacio: req.query.id_espacio,
            id_usuario: req.query.id_usuario
        });
        res.json({ success: true, data: reservas });
    }

    async cancelar(req, res) {
        const reserva = await reservaService.cancelar(req.params.id, req.usuario);
        res.json({ success: true, data: reserva });
    }

    async ocupacion(req, res) {
        const ocupacion = await reservaService.ocupacion(req.params.id, req.query.desde, req.query.hasta);
        res.json({ success: true, data: ocupacion });
    }

    async estadisticas(req, res) {
        const datos = await reservaService.estadisticas(req.query.desde, req.query.hasta);
        res.json({ success: true, data: datos });
    }
}

module.exports = new ReservaController();