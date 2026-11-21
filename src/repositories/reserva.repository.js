const prisma = require('../config/prisma');

class ReservaRepository {

    async findAll(filtros = {}) {
        return await prisma.reserva.findMany({
            where: {
                id_espacio: filtros.id_espacio,
                id_usuario: filtros.id_usuario
            },
            include: {
                espacio: { select: { nombre: true } },
                usuario: { select: { nombre: true, apellido: true } }
            },
            orderBy: { inicio: 'desc' }
        });
    }

    async findById(id) {
        return await prisma.reserva.findUnique({ where: { id_reserva: id } });
    }

    async crearSiLibre(datos) {

        return await prisma.$transaction(async (tx) => {

            // 1. Bloqueo: se toma la fila del espacio con FOR UPDATE.
            //    Cualquier otra reserva sobre el MISMO espacio espera acá hasta que esta termine.
            await tx.$queryRaw`SELECT id_espacio FROM espacios WHERE id_espacio = ${datos.id_espacio} FOR UPDATE`;

            // 2. Con el bloqueo tomado, se cuentan las reservas confirmadas que se solapan.
            //    Dos rangos chocan si cada uno empieza antes de que el otro termine.
            const solapadas = await tx.reserva.count({
                where: {
                    id_espacio: datos.id_espacio,
                    estado: 1,
                    inicio: { lt: datos.fin },
                    fin: { gt: datos.inicio }
                }
            });

            // 3. Si hay choque, se rechaza sin guardar nada
            if (solapadas > 0) return null;

            // 4. Si está libre, se guarda dentro de la misma transacción
            return await tx.reserva.create({ data: datos });
        });
    }
    async update(id, datos) {
        return await prisma.reserva.update({
            where: { id_reserva: id },
            data: datos
        });
    }

    async findParaEstadisticas(desde, hasta) {
        return await prisma.reserva.findMany({
            where: { inicio: { lt: hasta }, fin: { gt: desde } },
            select: { id_espacio: true, inicio: true, fin: true, estado: true, precio_total: true }
        });
    }

    async findOcupacion(idEspacio, desde, hasta) {
        return await prisma.reserva.findMany({
            where: {
                id_espacio: idEspacio,
                estado: 1,
                inicio: { lt: hasta },
                fin: { gt: desde }
            },
            select: { inicio: true, fin: true },
            orderBy: { inicio: 'asc' }
        });
    }
}

module.exports = new ReservaRepository();