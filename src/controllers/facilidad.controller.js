const facilidadService = require('../services/facilidad.service');

class FacilidadController {
    async listar(req, res) {
        const facilidades = await facilidadService.listar();
        res.json({ success: true, data: facilidades });
    }

    async crear(req, res) {
        const { nombre } = req.body;
        const facilidad = await facilidadService.crear(nombre);
        res.status(201).json({ success: true, data: facilidad });
    }

    async actualizar(req, res) {
        const { nombre } = req.body;
        const facilidad = await facilidadService.actualizar(req.params.id, nombre);
        res.json({ success: true, data: facilidad });
    }

    async eliminar(req, res) {
        await facilidadService.eliminar(req.params.id);
        res.status(204).send();
    }
}

module.exports = new FacilidadController();
