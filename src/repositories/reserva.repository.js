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
        // Todo lo que sigue ocurre en UNA transacción: o se completa entero, o no se guarda nada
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
}

module.exports = new ReservaRepository();