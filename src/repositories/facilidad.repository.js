const prisma = require('../config/prisma');

class FacilidadRepository {

    async findAll() {
        return await prisma.facilidad.findMany({ orderBy: { nombre: 'asc' } });
    }

    async findById(id) {
        return await prisma.facilidad.findUnique({ where: { id_facilidad: id } });
    }

    async findByNombre(nombre) {
        return await prisma.facilidad.findUnique({ where: { nombre } });
    }

    async create(nombre) {
        return await prisma.facilidad.create({ data: { nombre } });
    }

    async update(id, nombre) {
        return await prisma.facilidad.update({
            where: { id_facilidad: id },
            data: { nombre }
        });
    }

    async delete(id) {
        await prisma.facilidad.delete({ where: { id_facilidad: id } });
    }
}

module.exports = new FacilidadRepository();