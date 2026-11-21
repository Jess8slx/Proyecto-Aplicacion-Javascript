const prisma = require('../config/prisma');

class FacilidadRepository {

    async findAll() {
        const facilidades = await prisma.facilidad.findMany({
            orderBy: { nombre: 'asc' },
            include: { _count: { select: { espacios: true } } }
        });
        return facilidades.map(({ _count, ...facilidad }) => ({ ...facilidad, usos: _count.espacios }));
    }

    async findById(id) {
        return await prisma.facilidad.findUnique({ where: { id_facilidad: id } });
    }

    async findByIds(ids) {
        return await prisma.facilidad.findMany({ where: { id_facilidad: { in: ids } } });
    }

    async findByNombre(nombre) {
        return await prisma.facilidad.findFirst({
            where: { nombre: { equals: nombre, mode: 'insensitive' } }
        });
    }

    async contarUsos(id) {
        return await prisma.espacioFacilidad.count({ where: { id_facilidad: id } });
    }

    async create(nombre) {
        return await prisma.facilidad.create({ data: { nombre } });
    }

    async update(id, nombre) {
        return await prisma.facilidad.update({ where: { id_facilidad: id }, data: { nombre } });
    }

    async delete(id) {
        await prisma.facilidad.delete({ where: { id_facilidad: id } });
    }
}

module.exports = new FacilidadRepository();