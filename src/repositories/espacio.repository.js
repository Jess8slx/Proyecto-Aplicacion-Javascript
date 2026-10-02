const prisma = require('../config/prisma');

class EspacioRepository {

    async findAll() {
        return await prisma.espacio.findMany({ orderBy: { nombre: 'asc' } });
    }

    async findById(id) {
        return await prisma.espacio.findUnique({ where: { id_espacio: id } });
    }

    async findByNombre(nombre) {
        return await prisma.espacio.findUnique({ where: { nombre } });
    }

    async create(datos) {
        return await prisma.espacio.create({ data: datos });
    }

    async update(id, datos) {
        return await prisma.espacio.update({
            where: { id_espacio: id },
            data: datos
        });
    }

    async delete(id) {
        await prisma.espacio.delete({ where: { id_espacio: id } });
    }
}

module.exports = new EspacioRepository();