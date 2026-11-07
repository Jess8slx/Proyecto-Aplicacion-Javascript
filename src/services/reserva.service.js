const reservaRepository = require('../repositories/reserva.repository');
const espacioService = require('./espacio.service');

// Constantes
const MS_HORA = 60 * 60 * 1000;
const MS_DIA = 24 * MS_HORA;
const TIPO_HORA = 1;
const TIPO_DIA = 2;
const ESPACIO_ACTIVO = 1;
const RESERVA_CANCELADA = 2;
const ROL_ADMIN = 1;

function crearError(mensaje, statusCode) {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
}

function parsearFechaUTC(valor, nombreCampo) {
    if (typeof valor !== 'string' || !valor.endsWith('Z')) {
        throw crearError(`"${nombreCampo}" debe ser una fecha ISO en UTC (terminar en Z)`, 400);
    }
    const fecha = new Date(valor);
    if (isNaN(fecha.getTime())) {
        throw crearError(`"${nombreCampo}" no es una fecha válida`, 400);
    }
    return fecha;
}

class ReservaService {

    // (D) Crear una reserva
    async crear(idUsuario, datos) {
        const inicio = parsearFechaUTC(datos.inicio, 'inicio');
        const fin = parsearFechaUTC(datos.fin, 'fin');

        if (fin <= inicio) {
            throw crearError('La fecha de fin debe ser posterior a la de inicio', 400);
        }
        if (inicio < new Date()) {
            throw crearError('No se puede reservar en el pasado', 400);
        }

        if (!datos.id_espacio) {
            throw crearError('Falta el espacio a reservar', 400);
        }
        const espacio = await espacioService.obtenerPorId(datos.id_espacio);
        if (espacio.estado !== ESPACIO_ACTIVO) {
            throw crearError('El espacio no está disponible', 400);
        }

        const duracion = fin.getTime() - inicio.getTime();
        let total;

        if (datos.tipo === TIPO_HORA) {
            if (!espacio.permite_hora) {
                throw crearError('Este espacio no permite reservas por hora', 400);
            }
            if (duracion % MS_HORA !== 0) {
                throw crearError('La reserva por hora debe durar un número exacto de horas', 400);
            }
            total = espacio.precio_hora.mul(duracion / MS_HORA);
        } else if (datos.tipo === TIPO_DIA) {
            if (!espacio.permite_dia) {
                throw crearError('Este espacio no permite day pass', 400);
            }
            if (duracion % MS_DIA !== 0) {
                throw crearError('El day pass debe cubrir días completos', 400);
            }
            total = espacio.precio_dia.mul(duracion / MS_DIA);
        } else {
            throw crearError('Tipo de reserva inválido (1 = por hora, 2 = day pass)', 400);
        }

        const reserva = await reservaRepository.crearSiLibre({
            id_usuario: idUsuario,
            id_espacio: espacio.id_espacio,
            inicio,
            fin,
            tipo: datos.tipo,
            precio_total: total
        });

        if (!reserva) {
            throw crearError('El espacio ya está reservado en ese horario', 409);
        }

        return reserva;
    }

    // (E) Listados
    async listar(filtros) {
        return await reservaRepository.findAll({
            id_espacio: filtros.id_espacio,
            id_usuario: filtros.id_usuario
        });
    }

    async listarPorUsuario(idUsuario) {
        return await reservaRepository.findAll({ id_usuario: idUsuario });
    }

    // (F) Cancelar
    async cancelar(id, usuario) {
        const reserva = await reservaRepository.findById(id);
        if (!reserva) {
            throw crearError('Reserva no encontrada', 404);
        }

        const esDueno = reserva.id_usuario === usuario.id;
        const esAdmin = usuario.rol === ROL_ADMIN;
        if (!esDueno && !esAdmin) {
            throw crearError('No tenés permiso para cancelar esta reserva', 403);
        }

        if (reserva.estado === RESERVA_CANCELADA) {
            throw crearError('La reserva ya está cancelada', 409);
        }

        // Regla que agregué yo, borrala si no la querés
        if (reserva.inicio <= new Date()) {
            throw crearError('No se puede cancelar una reserva que ya comenzó', 400);
        }

        return await reservaRepository.update(id, { estado: RESERVA_CANCELADA });
    }
}

module.exports = new ReservaService();