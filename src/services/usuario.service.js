const usuarioRepository = require('../repositories/usuario.repository');
const bcrypt = require('bcrypt');


class UsuarioService {

    async registrar(datos) {

        const existente = await usuarioRepository.findByCorreo(datos.correo);
        if (existente) {
            const error = new Error('Correo ya registrado');
            error.statusCode = 409;
            throw error;
        }

        const password_hash = await bcrypt.hash(datos.password, 10);

        const nuevoUsuario = {
            nombre: datos.nombre,
            apellido: datos.apellido,
            correo: datos.correo,
            telefono: datos.telefono,
            password_hash: password_hash,
            fecha_nacimiento: datos.fecha_nacimiento,
            foto_perfil: datos.foto_perfil,
            rol: datos.rol

        }

        return await usuarioRepository.create(nuevoUsuario);

    }

    async login(correo, password) {
        const usuario = await usuarioRepository.findByCorreo(correo);
        if (!usuario) {
            const error = new Error('Credenciales inválidas');
            error.statusCode = 401;
            throw error;
        }
        const validacion = await bcrypt.compare(password, usuario.password_hash);
        if (!validacion) {
            const error = new Error('Credenciales inválidas')
            error.statusCode = 401;
            throw error;
        }
        return usuario
    }

    async actualizarPerfil(id, datos) {
        const usuario = await usuarioRepository.findById(id);
        if (!usuario) {
            const error = new Error('Usuario no encontrado');
            error.statusCode = 404;
            throw error;
        }
        const camposPermitidos = {
            nombre: datos.nombre,
            apellido: datos.apellido,
            telefono: datos.telefono,
            foto_perfil: datos.foto_perfil
        }

        return await usuarioRepository.update(id, camposPermitidos);
    }

}

module.exports = new UsuarioService();