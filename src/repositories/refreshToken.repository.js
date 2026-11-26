const prisma = require('../config/prisma');

class RefreshTokenRepository {

    async crear(datos) {
        return await prisma.refreshToken.create({ data: datos });
    }

    async findByHash(hash) {
        return await prisma.refreshToken.findUnique({ where: { token_hash: hash } });
    }

    // Revoca el token viejo y crea el nuevo en una sola transacción.
    // Devuelve null si el token viejo ya no estaba activo.
    async rotar(idViejo, datosNuevo) {
        return await prisma.$transaction(async (tx) => {
            const { count } = await tx.refreshToken.updateMany({
                where: { id_token: idViejo, revocado_en: null, expira_en: { gt: new Date() } },
                data: { revocado_en: new Date() }
            });
            if (count !== 1) return null;

            const nuevo = await tx.refreshToken.create({ data: datosNuevo });
            await tx.refreshToken.update({
                where: { id_token: idViejo },
                data: { reemplazado_por: nuevo.id_token }
            });
            return nuevo;
        });
    }

    async revocarTodos(idUsuario) {
        return await prisma.refreshToken.updateMany({
            where: { id_usuario: idUsuario, revocado_en: null },
            data: { revocado_en: new Date() }
        });
    }
}

module.exports = new RefreshTokenRepository();