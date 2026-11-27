const prisma = require('../config/prisma');

const incluirRelaciones = {
    imagenes: { select: { id_imagen: true, url: true, orden: true }, orderBy: { orden: 'asc' } },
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
    async contarImagenes(idEspacio) {
        return await prisma.imagen.count({ where: { id_espacio: idEspacio } });
    }

    async agregarImagenes(idEspacio, urls) {
        const ultima = await prisma.imagen.aggregate({
            where: { id_espacio: idEspacio },
            _max: { orden: true }
        });
        const inicio = (ultima._max.orden ?? -1) + 1;
        await prisma.imagen.createMany({
            data: urls.map((url, i) => ({ id_espacio: idEspacio, url, orden: inicio + i }))
        });
        return await this.findById(idEspacio);
    }

    async findImagen(idEspacio, idImagen) {
        return await prisma.imagen.findFirst({ where: { id_imagen: idImagen, id_espacio: idEspacio } });
    }

    async deleteImagen(idImagen) {
        await prisma.imagen.delete({ where: { id_imagen: idImagen } });
    }

    async findTodos() {
        const datos = await prisma.espacio.findMany({
            orderBy: { nombre: 'asc' },
            include: incluirRelaciones
        });
        return datos.map(aplanar);
    }

    async delete(id) {
        await prisma.espacio.delete({ where: { id_espacio: id } });
    }
}

module.exports = new EspacioRepository();