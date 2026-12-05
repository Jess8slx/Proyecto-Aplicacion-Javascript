const jwt = require('jsonwebtoken');
const usuarioService = require('../services/usuario.service');



class UsuarioController {

    async registrar(req, res) {
        const datosRegistro = req.body
        const usuario = await usuarioService.registrar(datosRegistro);
        const { password_hash, ...usuarioSinPassword } = usuario;
        res.status(201).json({ success: true, data: usuarioSinPassword, });
    }

    async login(req, res) {
        const credenciales = req.body;
        const usuario = await usuarioService.login(credenciales.correo, credenciales.password);
        const { password_hash, ...usuarioSinPassword } = usuario;

        const token = jwt.sign(
            { id: usuario.id_usuario, rol: usuario.rol },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );
        res.json({ success: true, data: { usuario: usuarioSinPassword, token: token } });

    }

    async actualizarPerfil(req, res) {
        const nuevosDatos = req.body;
        const usuario = await usuarioService.actualizarPerfil(req.params.id, nuevosDatos, req.usuario);
        const { password_hash, ...usuarioSinPassword } = usuario;
        res.json({ success: true, data: usuarioSinPassword });
    }

    async listar(req, res) {
        const usuarios = await usuarioService.listar({
            busqueda: req.query.busqueda,
            rol: req.query.rol
        });
        res.json({ success: true, data: usuarios });
    }

    async cambiarRol(req, res) {
        const usuario = await usuarioService.cambiarRol(req.params.id, req.body.rol, req.usuario.id);
        res.json({ success: true, data: usuario });
    }
}

module.exports = new UsuarioController();