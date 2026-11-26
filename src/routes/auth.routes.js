const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { asyncHandler } = require('../middlewares/asyncHandler');

router.post('/login', asyncHandler((req, res) => authController.login(req, res)));
router.post('/refresh', asyncHandler((req, res) => authController.refresh(req, res)));
router.post('/logout', asyncHandler((req, res) => authController.logout(req, res)));

module.exports = router;