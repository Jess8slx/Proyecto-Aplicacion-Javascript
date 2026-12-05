const express = require('express');
const router = express.Router();
const reporteController = require('../controllers/reporte.controller');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { verificarToken } = require('../middlewares/auth.middleware');
const { verificarRol } = require('../middlewares/rol.middleware');

router.get('/resumen', verificarToken, verificarRol(1), asyncHandler((req, res) => reporteController.resumen(req, res)));

module.exports = router;