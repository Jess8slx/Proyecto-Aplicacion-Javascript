const express = require('express');
const router = express.Router();
const reservaController = require('../controllers/reserva.controller');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { verificarToken } = require('../middlewares/auth.middleware');
const { verificarRol } = require('../middlewares/rol.middleware');

router.post('/', verificarToken, asyncHandler((req, res) => reservaController.crear(req, res)));
router.get('/mias', verificarToken, asyncHandler((req, res) => reservaController.listarMias(req, res)));
router.get('/estadisticas', verificarToken, verificarRol(1), asyncHandler((req, res) => reservaController.estadisticas(req, res)));
router.get('/', verificarToken, verificarRol(1), asyncHandler((req, res) => reservaController.listar(req, res)));
router.patch('/:id/cancelar', verificarToken, asyncHandler((req, res) => reservaController.cancelar(req, res)));

module.exports = router;