const express = require('express');
const router = express.Router();
const UsuarioController = require('../controllers/usuario.controller');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { verificarToken } = require('../middlewares/auth.middleware');
const { verificarRol } = require('../middlewares/rol.middleware');

router.post('/registrar', asyncHandler((req, res) => UsuarioController.registrar(req, res)));
router.post('/login', asyncHandler((req, res) => UsuarioController.login(req, res)));
router.get('/', verificarToken, verificarRol(1), asyncHandler((req, res) => UsuarioController.listar(req, res)));
router.patch('/:id/rol', verificarToken, verificarRol(1), asyncHandler((req, res) => UsuarioController.cambiarRol(req, res)));
router.put('/:id', verificarToken, asyncHandler((req, res) => UsuarioController.actualizarPerfil(req, res)));

module.exports = router;