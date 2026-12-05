const reporteService = require('../services/reporte.service');

class ReporteController {

    async resumen(req, res) {
        const datos = await reporteService.resumen({
            desde: req.query.desde,
            hasta: req.query.hasta,
            limite: req.query.limite
        });
        res.json({ success: true, data: datos });
    }

}

module.exports = new ReporteController();