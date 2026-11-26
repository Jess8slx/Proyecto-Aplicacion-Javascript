const authService = require('../services/auth.service');

const sinPassword = ({ password_hash, ...resto }) => resto;

class AuthController {

    async login(req, res) {
        const { correo, password } = req.body ?? {};
        const { usuario, accessToken, refreshToken } = await authService.login(correo, password);
        res.json({ success: true, data: { usuario: sinPassword(usuario), accessToken, refreshToken } });
    }

    async refresh(req, res) {
        const par = await authService.refrescar(req.body?.refreshToken);
        res.json({ success: true, data: par });
    }

    async logout(req, res) {
        await authService.cerrarSesion(req.body?.refreshToken);
        res.status(204).send();
    }
}

module.exports = new AuthController();