const prisma = require('../config/prisma');

class HorarioRepository {
    async findSemanal() {
        return await prisma.horarioSemanal.findMany({ orderBy: { dia_semana: 'asc' } });
    }

    async reemplazarSemanal(filas) {
        await prisma.$transaction([
            prisma.horarioSemanal.deleteMany(),
            prisma.horarioSemanal.createMany({ data: filas })
        ]);
        return await this.findSemanal();
    }

    async findEspeciales() {
        return await prisma.diaEspecial.findMany({ orderBy: { fecha: 'asc' } });
    }

    async guardarEspecial(datos) {
        return await prisma.diaEspecial.upsert({
            where: { fecha: datos.fecha },
            create: datos,
            update: datos
        });
    }

    async findEspecialesEnRango(desde, hasta) {
        return await prisma.diaEspecial.findMany({
            where: { fecha: { gte: desde, lte: hasta } }
        });
    }

    async eliminarEspecial(fecha) {
        const { count } = await prisma.diaEspecial.deleteMany({ where: { fecha } });
        return count;
    }
}

module.exports = new HorarioRepository();