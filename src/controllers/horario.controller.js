const horarioService = require('../services/horario.service');

class HorarioController {
    async obtener(req, res) {
        res.json({ success: true, data: await horarioService.obtener() });
    }
    async guardarSemanal(req, res) {
        res.json({ success: true, data: await horarioService.guardarSemanal(req.body?.dias) });
    }
    async guardarEspecial(req, res) {
        res.json({ success: true, data: await horarioService.guardarEspecial(req.body) });
    }
    async eliminarEspecial(req, res) {
        await horarioService.eliminarEspecial(req.params.fecha);
        res.status(204).end();
    }
}

module.exports = new HorarioController();