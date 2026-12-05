const prisma = require('../config/prisma');

class ReporteRepository {

    // Reservas cuyo inicio cae dentro del periodo, con el espacio al que pertenecen
    async findReservasDelPeriodo(desde, hasta) {
        return await prisma.reserva.findMany({
            where: { inicio: { gte: desde, lt: hasta } },
            select: {
                id_espacio: true,
                inicio: true,
                fin: true,
                tipo: true,
                estado: true,
                precio_total: true,
                espacio: { select: { nombre: true, tipo: true } }
            }
        });
    }

}

module.exports = new ReporteRepository();