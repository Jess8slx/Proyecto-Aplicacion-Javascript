const express = require('express');
const router = express.Router();
const UsuarioController = require('../controllers/usuario.controller');
const { asyncHandler } = require('../middlewares/asyncHandler');

router.post('/registrar', asyncHandler((req, res) => UsuarioController.registrar(req, res)));
router.post('/login', asyncHandler((req, res) => UsuarioController.login(req, res)));
router.put('/:id', asyncHandler((req, res) => UsuarioController.actualizarPerfil(req, res)));

module.exports = router;