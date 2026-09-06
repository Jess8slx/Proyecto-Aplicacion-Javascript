const express = require('express');
const router = express.Router();
const facilidadController = require('../controllers/facilidad.controller');
const { asyncHandler } = require('../middlewares/asyncHandler');

router.get('/', asyncHandler((req, res) => facilidadController.listar(req, res)));
router.post('/', asyncHandler((req, res) => facilidadController.crear(req, res)));
router.put('/:id', asyncHandler((req, res) => facilidadController.actualizar(req, res)));
router.delete('/:id', asyncHandler((req, res) => facilidadController.eliminar(req, res)));

module.exports = router;