const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const usuarioService = require('./usuario.service');
const usuarioRepository = require('../repositories/usuario.repository');
const refreshTokenRepository = require('../repositories/refreshToken.repository');
const { crearError } = require('../utils/validaciones');

const MS_DIA = 24 * 60 * 60 * 1000;

const hashear = (token) => crypto.createHash('sha256').update(token).digest('hex');

function firmarAccessToken(usuario) {
    return jwt.sign(
        { id: usuario.id_usuario, rol: usuario.rol },
        process.env.JWT_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRES || '15m' }
    );
}

function generarRefreshToken() {
    const dias = Number(process.env.REFRESH_TOKEN_DAYS) || 7;
    const token = crypto.randomBytes(48).toString('base64url');
    return { token, hash: hashear(token), expiraEn: new Date(Date.now() + dias * MS_DIA) };
}

class AuthService {

    async login(correo, password) {
        if (typeof correo !== 'string' || typeof password !== 'string' || !correo || !password) {
            throw crearError('Correo y contraseña son obligatorios', 400);
        }

        const usuario = await usuarioService.login(correo, password);

        const refresh = generarRefreshToken();
        await refreshTokenRepository.crear({
            id_usuario: usuario.id_usuario,
            token_hash: refresh.hash,
            expira_en: refresh.expiraEn
        });

        return { usuario, accessToken: firmarAccessToken(usuario), refreshToken: refresh.token };
    }

    async refrescar(refreshToken) {
        if (typeof refreshToken !== 'string' || !refreshToken) {
            throw crearError('Falta el refresh token', 400);
        }

        const registro = await refreshTokenRepository.findByHash(hashear(refreshToken));
        if (!registro) {
            throw crearError('Refresh token inválido', 401);
        }

        // Un token ya rotado que vuelve a aparecer es señal de robo: se cierran todas las sesiones
        if (registro.revocado_en) {
            await refreshTokenRepository.revocarTodos(registro.id_usuario);
            throw crearError('Refresh token inválido', 401);
        }

        if (registro.expira_en <= new Date()) {
            throw crearError('Refresh token vencido', 401);
        }

        // Se vuelve a leer al usuario: si cambió su rol, el token nuevo ya lo refleja
        const usuario = await usuarioRepository.findById(registro.id_usuario);
        if (!usuario) {
            throw crearError('Refresh token inválido', 401);
        }

        const nuevo = generarRefreshToken();
        const rotado = await refreshTokenRepository.rotar(registro.id_token, {
            id_usuario: usuario.id_usuario,
            token_hash: nuevo.hash,
            expira_en: nuevo.expiraEn
        });

        // Si dos peticiones usan el mismo token a la vez, solo una gana la rotación
        if (!rotado) {
            await refreshTokenRepository.revocarTodos(registro.id_usuario);
            throw crearError('Refresh token inválido', 401);
        }

        return { accessToken: firmarAccessToken(usuario), refreshToken: nuevo.token };
    }

    async cerrarSesion(refreshToken) {
        if (typeof refreshToken !== 'string' || !refreshToken) return;

        const registro = await refreshTokenRepository.findByHash(hashear(refreshToken));
        if (registro) {
            await refreshTokenRepository.revocarTodos(registro.id_usuario);
        }
    }
}

module.exports = new AuthService();