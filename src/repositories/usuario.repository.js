const prisma = require('../config/prisma');

class UsuarioRepository {

    async findById(id) {
        return await prisma.usuario.findUnique({ where: { id_usuario: id } });
    }
    async findByCorreo(correo) {
        return await prisma.usuario.findUnique({ where: { correo } });
    }

    async create(datos) {
        return await prisma.usuario.create({ data: datos });
    }

    async update(id, datos) {
        return await prisma.usuario.update({
            where: { id_usuario: id },
            data: datos
        });
    }

}

module.exports = new UsuarioRepository();