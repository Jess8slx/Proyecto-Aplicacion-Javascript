const reservaRepository = require('../repositories/reserva.repository');
const espacioService = require('./espacio.service');
const { crearError, parsearFechaUTC } = require('../utils/validaciones');
const horarioService = require('./horario.service');


// Constantes
const MS_HORA = 60 * 60 * 1000;
const MS_DIA = 24 * MS_HORA;
const TIPO_HORA = 1;
const TIPO_DIA = 2;
const ESPACIO_ACTIVO = 1;
const RESERVA_CANCELADA = 2;
const ROL_ADMIN = 1;
const MAX_DIAS_OCUPACION = 62;
const MAX_DIAS_ESTADISTICAS = 366;




class ReservaService {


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

        const calendario = await horarioService.obtenerCalendario(inicio, fin);
        calendario.validarReserva(inicio, fin, datos.tipo === TIPO_DIA);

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


    async listar(filtros) {
        return await reservaRepository.findAll({
            id_espacio: filtros.id_espacio,
            id_usuario: filtros.id_usuario
        });
    }

    async listarPorUsuario(idUsuario) {
        return await reservaRepository.findAll({ id_usuario: idUsuario });
    }


    async cancelar(id, usuario) {
        const reserva = await reservaRepository.findById(id);
        if (!reserva) {
            throw crearError('Reserva no encontrada', 404);
        }

        const esDueno = reserva.id_usuario === usuario.id;
        const esAdmin = usuario.rol === ROL_ADMIN;
        if (!esDueno && !esAdmin) {
            throw crearError('No tienes permiso para cancelar esta reserva', 403);
        }

        if (reserva.estado === RESERVA_CANCELADA) {
            throw crearError('La reserva ya está cancelada', 409);
        }

        if (reserva.inicio <= new Date()) {
            throw crearError('No se puede cancelar una reserva que ya comenzó', 400);
        }

        return await reservaRepository.update(id, { estado: RESERVA_CANCELADA });
    }

    async ocupacion(idEspacio, desdeTexto, hastaTexto) {
        const desde = parsearFechaUTC(desdeTexto, 'desde');
        const hasta = parsearFechaUTC(hastaTexto, 'hasta');

        if (hasta <= desde) {
            throw crearError('"hasta" debe ser posterior a "desde"', 400);
        }
        if (hasta - desde > MAX_DIAS_OCUPACION * MS_DIA) {
            throw crearError(`El rango no puede superar ${MAX_DIAS_OCUPACION} días`, 400);
        }

        await espacioService.obtenerPorId(idEspacio);
        return await reservaRepository.findOcupacion(idEspacio, desde, hasta);
    }

    async estadisticas(desdeTexto, hastaTexto) {
        const desde = parsearFechaUTC(desdeTexto, 'desde');
        const hasta = parsearFechaUTC(hastaTexto, 'hasta');

        if (hasta <= desde) {
            throw crearError('"hasta" debe ser posterior a "desde"', 400);
        }
        if (hasta - desde > MAX_DIAS_ESTADISTICAS * MS_DIA) {
            throw crearError(`El período no puede superar ${MAX_DIAS_ESTADISTICAS} días`, 400);
        }

        const [espacios, reservas] = await Promise.all([
            espacioService.listarResumen(),
            reservaRepository.findParaEstadisticas(desde, hasta)
        ]);

        const calendario = await horarioService.obtenerCalendario(desde, hasta);
        const horasDelPeriodo = calendario.horasAbiertas(desde.getTime(), hasta.getTime());

        const filas = new Map(espacios.map((espacio) => [
            espacio.id_espacio,
            { id_espacio: espacio.id_espacio, nombre: espacio.nombre, tipo: espacio.tipo, estado: espacio.estado, reservas: 0, canceladas: 0, horas: 0, ingresos: 0 }
        ]));

        let canceladas = 0;
        for (const reserva of reservas) {
            if (reserva.estado === RESERVA_CANCELADA) {
                canceladas += 1;
                const filaCancelada = filas.get(reserva.id_espacio);
                if (filaCancelada) filaCancelada.canceladas += 1;
                continue;
            }

            const fila = filas.get(reserva.id_espacio);
            if (!fila) continue;

            // Solo cuenta la parte de la reserva que cae dentro del período
            const desdeEfectivo = Math.max(reserva.inicio.getTime(), desde.getTime());
            const hastaEfectivo = Math.min(reserva.fin.getTime(), hasta.getTime());

            fila.reservas += 1;
            fila.horas += calendario.horasAbiertas(desdeEfectivo, hastaEfectivo);
            fila.ingresos += Number(reserva.precio_total);
        }

        const redondear = (valor, decimales) => Number(valor.toFixed(decimales));

        const lista = [...filas.values()]
            .map((fila) => ({
                ...fila,
                horas: redondear(fila.horas, 1),
                ingresos: redondear(fila.ingresos, 2),
                ocupacion: horasDelPeriodo === 0 ? 0 : redondear((fila.horas / horasDelPeriodo) * 100, 1)
            }))
            .sort((a, b) => b.ocupacion - a.ocupacion || a.nombre.localeCompare(b.nombre));

        const horasTotales = [...filas.values()].reduce((suma, fila) => suma + fila.horas, 0);

        return {
            periodo: { desde, hasta },
            resumen: {
                reservas: lista.reduce((suma, fila) => suma + fila.reservas, 0),
                canceladas,
                ingresos: redondear(lista.reduce((suma, fila) => suma + fila.ingresos, 0), 2),
                ocupacion: espacios.length === 0 || horasDelPeriodo === 0
                    ? 0
                    : redondear((horasTotales / (horasDelPeriodo * espacios.length)) * 100, 1)
            },
            espacios: lista
        };
    }
}

module.exports = new ReservaService();