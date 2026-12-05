const usuarioRepository = require('../repositories/usuario.repository');
const bcrypt = require('bcrypt');

const ROL_ADMIN = 1;
const ROL_CLIENTE = 2;
const ROLES_VALIDOS = [ROL_ADMIN, ROL_CLIENTE];

function crearError(mensaje, statusCode) {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
}

class UsuarioService {

    async registrar(datos) {

        const existente = await usuarioRepository.findByCorreo(datos.correo);
        if (existente) {
            throw crearError('Correo ya registrado', 409);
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
            rol: ROL_CLIENTE
        }

        return await usuarioRepository.create(nuevoUsuario);

    }

    async login(correo, password) {
        const usuario = await usuarioRepository.findByCorreo(correo);
        if (!usuario) {
            throw crearError('Credenciales inválidas', 401);
        }
        const validacion = await bcrypt.compare(password, usuario.password_hash);
        if (!validacion) {
            throw crearError('Credenciales inválidas', 401);
        }
        return usuario
    }

    // Solo el dueño de la cuenta o un administrador pueden modificar un perfil
    async actualizarPerfil(id, datos, solicitante) {
        if (solicitante.id !== id && solicitante.rol !== ROL_ADMIN) {
            throw crearError('No tienes permiso para modificar este perfil', 403);
        }

        const usuario = await usuarioRepository.findById(id);
        if (!usuario) {
            throw crearError('Usuario no encontrado', 404);
        }
        const camposPermitidos = {
            nombre: datos.nombre,
            apellido: datos.apellido,
            telefono: datos.telefono,
            foto_perfil: datos.foto_perfil
        }

        return await usuarioRepository.update(id, camposPermitidos);
    }

    async listar({ busqueda, rol } = {}) {
        const texto = typeof busqueda === 'string' ? busqueda.trim() : '';
        const filtroRol = rol === undefined || rol === '' ? undefined : Number(rol);

        if (filtroRol !== undefined && !ROLES_VALIDOS.includes(filtroRol)) {
            throw crearError('El filtro de rol no es válido', 400);
        }

        return await usuarioRepository.findAll({ busqueda: texto || undefined, rol: filtroRol });
    }

    // No se puede cambiar el rol propio
    async cambiarRol(idObjetivo, nuevoRol, idSolicitante) {
        const rol = Number(nuevoRol);
        if (!ROLES_VALIDOS.includes(rol)) {
            throw crearError('El rol no es válido. Usa 1 (administrador) o 2 (cliente)', 400);
        }
        if (idObjetivo === idSolicitante) {
            throw crearError('No puedes cambiar tu propio rol', 403);
        }

        const usuario = await usuarioRepository.findById(idObjetivo);
        if (!usuario) {
            throw crearError('Usuario no encontrado', 404);
        }

        return await usuarioRepository.cambiarRol(idObjetivo, rol);
    }

}

module.exports = new UsuarioService();