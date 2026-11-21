const prisma = require('../config/prisma');

const incluirRelaciones = {
    imagenes: { select: { url: true, orden: true }, orderBy: { orden: 'asc' } },
    facilidades: { select: { facilidad: { select: { id_facilidad: true, nombre: true } } } }
};

const aplanar = (espacio) => espacio && {
    ...espacio,
    facilidades: espacio.facilidades
        .map((relacion) => relacion.facilidad)
        .sort((a, b) => a.nombre.localeCompare(b.nombre))
};

class EspacioRepository {

    async findAll({ skip, take, where }) {
        const [datos, total] = await prisma.$transaction([
            prisma.espacio.findMany({ where, skip, take, orderBy: { nombre: 'asc' }, include: incluirRelaciones }),
            prisma.espacio.count({ where })
        ]);
        return { datos: datos.map(aplanar), total };
    }

    async findResumen() {
        return await prisma.espacio.findMany({
            select: { id_espacio: true, nombre: true, tipo: true, estado: true },
            orderBy: { nombre: 'asc' }
        });
    }

    async findById(id) {
        const espacio = await prisma.espacio.findUnique({ where: { id_espacio: id }, include: incluirRelaciones });
        return aplanar(espacio);
    }

    async findByNombre(nombre) {
        return await prisma.espacio.findUnique({ where: { nombre } });
    }

    async create(datos) {
        const espacio = await prisma.espacio.create({ data: datos, include: incluirRelaciones });
        return aplanar(espacio);
    }

    async update(id, datos) {
        const espacio = await prisma.espacio.update({
            where: { id_espacio: id },
            data: datos,
            include: incluirRelaciones
        });
        return aplanar(espacio);
    }

    async reemplazarFacilidades(idEspacio, idsFacilidades) {
        await prisma.$transaction([
            prisma.espacioFacilidad.deleteMany({ where: { id_espacio: idEspacio } }),
            prisma.espacioFacilidad.createMany({
                data: idsFacilidades.map((id_facilidad) => ({ id_espacio: idEspacio, id_facilidad }))
            })
        ]);
        return await this.findById(idEspacio);
    }

    async delete(id) {
        await prisma.espacio.delete({ where: { id_espacio: id } });
    }
}

module.exports = new EspacioRepository();