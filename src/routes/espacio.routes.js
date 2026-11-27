const express = require('express');
const router = express.Router();
const espacioController = require('../controllers/espacio.controller');
const reservaController = require('../controllers/reserva.controller');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { verificarToken } = require('../middlewares/auth.middleware');
const { verificarRol } = require('../middlewares/rol.middleware');
const { upload } = require('../middlewares/upload.middleware');

router.get('/', asyncHandler((req, res) => espacioController.listar(req, res)));
router.get('/admin/todos', verificarToken, verificarRol(1), asyncHandler((req, res) => espacioController.listarTodos(req, res)));
router.get('/:id/ocupacion', asyncHandler((req, res) => reservaController.ocupacion(req, res)));
router.get('/:id', asyncHandler((req, res) => espacioController.obtenerPorId(req, res)));
router.post('/', verificarToken, verificarRol(1), upload.array('imagenes', 5), asyncHandler((req, res) => espacioController.crear(req, res)));
router.put('/:id', verificarToken, verificarRol(1), asyncHandler((req, res) => espacioController.actualizar(req, res)));
router.put('/:id/facilidades', verificarToken, verificarRol(1), asyncHandler((req, res) => espacioController.asignarFacilidades(req, res)));
router.post('/:id/imagenes', verificarToken, verificarRol(1), upload.array('imagenes', 5), asyncHandler((req, res) => espacioController.agregarImagenes(req, res)));
router.delete('/:id/imagenes/:idImagen', verificarToken, verificarRol(1), asyncHandler((req, res) => espacioController.eliminarImagen(req, res)));

module.exports = router;