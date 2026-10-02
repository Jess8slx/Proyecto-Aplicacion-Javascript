const espacioService = require('../services/espacio.service');

class EspacioController {
    async listar(req, res) {
        const espacios = await espacioService.listar();
        res.json({ success: true, data: espacios });
    }

    async obtenerPorId(req, res) {
        const espacio = await espacioService.obtenerPorId(req.params.id);
        res.json({ success: true, data: espacio });
    }

    async crear(req, res) {
        const datosEspacio = req.body;
        const espacio = await espacioService.crear(datosEspacio);
        res.status(201).json({ success: true, data: espacio });
    }

    async actualizar(req, res) {
        const datosEspacio = req.body;
        const espacio = await espacioService.actualizar(req.params.id, datosEspacio);
        res.json({ success: true, data: espacio });
    }


}

module.exports = new EspacioController();
