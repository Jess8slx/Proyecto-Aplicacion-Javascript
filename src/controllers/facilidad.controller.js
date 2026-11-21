const facilidadService = require('../services/facilidad.service');

class FacilidadController {

    async listar(req, res) {
        const facilidades = await facilidadService.listar();
        res.json({ success: true, data: facilidades });
    }

    async crear(req, res) {
        const facilidad = await facilidadService.crear(req.body?.nombre);
        res.status(201).json({ success: true, data: facilidad });
    }

    async actualizar(req, res) {
        const facilidad = await facilidadService.actualizar(req.params.id, req.body?.nombre);
        res.json({ success: true, data: facilidad });
    }

    async eliminar(req, res) {
        await facilidadService.eliminar(req.params.id, req.query.forzar === 'true');
        res.status(204).send();
    }
}

module.exports = new FacilidadController();