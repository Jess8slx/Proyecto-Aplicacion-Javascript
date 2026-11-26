const express = require('express');
const router = express.Router();
const horarioController = require('../controllers/horario.controller');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { verificarToken } = require('../middlewares/auth.middleware');
const { verificarRol } = require('../middlewares/rol.middleware');

// Público: el calendario de reservas necesita saber qué días abre el local
router.get('/', asyncHandler((req, res) => horarioController.obtener(req, res)));
router.put('/semanal', verificarToken, verificarRol(1), asyncHandler((req, res) => horarioController.guardarSemanal(req, res)));
router.post('/especiales', verificarToken, verificarRol(1), asyncHandler((req, res) => horarioController.guardarEspecial(req, res)));
router.delete('/especiales/:fecha', verificarToken, verificarRol(1), asyncHandler((req, res) => horarioController.eliminarEspecial(req, res)));

module.exports = router;