const express = require('express');
const router = express.Router();
const facilidadController = require('../controllers/facilidad.controller');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { verificarToken } = require('../middlewares/auth.middleware');
const { verificarRol } = require('../middlewares/rol.middleware');

router.get('/', asyncHandler((req, res) => facilidadController.listar(req, res)));
router.post('/', verificarToken, verificarRol(1), asyncHandler((req, res) => facilidadController.crear(req, res)));
router.put('/:id', verificarToken, verificarRol(1), asyncHandler((req, res) => facilidadController.actualizar(req, res)));
router.delete('/:id', verificarToken, verificarRol(1), asyncHandler((req, res) => facilidadController.eliminar(req, res)));

module.exports = router;