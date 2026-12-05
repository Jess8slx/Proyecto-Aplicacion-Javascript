const prisma = require('../config/prisma');

const ESTADO_CONFIRMADA = 1;

const SELECT_PUBLICO = {
    id_usuario: true,
    nombre: true,
    apellido: true,
    correo: true,
    telefono: true,
    rol: true,
    created_at: true,
    _count: { select: { reservas: { where: { estado: ESTADO_CONFIRMADA } } } }
};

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

    async findAll({ busqueda, rol } = {}) {
        return await prisma.usuario.findMany({
            where: {
                rol,
                OR: busqueda
                    ? [
                        { nombre: { contains: busqueda, mode: 'insensitive' } },
                        { apellido: { contains: busqueda, mode: 'insensitive' } },
                        { correo: { contains: busqueda, mode: 'insensitive' } }
                    ]
                    : undefined
            },
            select: SELECT_PUBLICO,
            orderBy: { created_at: 'desc' }
        });
    }

    // Cambia el rol y cierra las sesiones renovables del usuario en la misma transacción
    async cambiarRol(id, rol) {
        const [usuario] = await prisma.$transaction([
            prisma.usuario.update({
                where: { id_usuario: id },
                data: { rol },
                select: SELECT_PUBLICO
            }),
            prisma.refreshToken.updateMany({
                where: { id_usuario: id, revocado_en: null },
                data: { revocado_en: new Date() }
            })
        ]);
        return usuario;
    }

}

module.exports = new UsuarioRepository();