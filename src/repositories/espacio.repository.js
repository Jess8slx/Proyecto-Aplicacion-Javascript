const prisma = require('../config/prisma');

const incluirImagenes = {
    imagenes: { select: { url: true, orden: true }, orderBy: { orden: 'asc' } }
};

class EspacioRepository {

    async findAll({ skip, take }) {
        const [datos, total] = await prisma.$transaction([
            prisma.espacio.findMany({ skip, take, orderBy: { nombre: 'asc' }, include: incluirImagenes }),
            prisma.espacio.count()
        ]);
        return { datos, total };
    }

    async findById(id) {
        return await prisma.espacio.findUnique({ where: { id_espacio: id }, include: incluirImagenes });
    }

    async findByNombre(nombre) {
        return await prisma.espacio.findUnique({ where: { nombre } });
    }

    async create(datos) {
        return await prisma.espacio.create({ data: datos, include: incluirImagenes });
    }

    async update(id, datos) {
        return await prisma.espacio.update({
            where: { id_espacio: id },
            data: datos,
            include: incluirImagenes
        });
    }

    async delete(id) {
        await prisma.espacio.delete({ where: { id_espacio: id } });
    }
}

module.exports = new EspacioRepository();