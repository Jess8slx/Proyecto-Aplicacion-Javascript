const reporteRepository = require('../repositories/reporte.repository');

const ESTADO_CONFIRMADA = 1;
const TIPO_HORA = 1;

const MS_HORA = 60 * 60 * 1000;
const MS_DIA = 24 * MS_HORA;


const OFFSET_LOCAL_MS = -6 * MS_HORA;

const MAX_DIAS_PERIODO = 366;
const LIMITE_POR_DEFECTO = 5;
const LIMITE_MAXIMO = 20;

function crearError(mensaje, statusCode) {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
}

function leerFecha(texto, nombre) {
    const fecha = typeof texto === 'string' ? new Date(texto) : null;
    if (!fecha || Number.isNaN(fecha.getTime())) {
        throw crearError(`El parámetro "${nombre}" debe ser una fecha válida`, 400);
    }
    return fecha;
}

function leerLimite(texto) {
    if (texto === undefined || texto === '') return LIMITE_POR_DEFECTO;
    const limite = Number(texto);
    if (!Number.isInteger(limite) || limite < 1 || limite > LIMITE_MAXIMO) {
        throw crearError(`El límite debe ser un entero entre 1 y ${LIMITE_MAXIMO}`, 400);
    }
    return limite;
}

const redondear = (valor) => Math.round(valor * 100) / 100;

// Día (0 = lunes ... 6 = domingo) y hora (0 a 23) en hora de Guatemala
function aHoraLocal(ms) {
    const local = new Date(ms + OFFSET_LOCAL_MS);
    return { dia: (local.getUTCDay() + 6) % 7, hora: local.getUTCHours() };
}

class ReporteService {

    async resumen({ desde, hasta, limite }) {
        const inicioPeriodo = leerFecha(desde, 'desde');
        const finPeriodo = leerFecha(hasta, 'hasta');
        const cantidadPopulares = leerLimite(limite);

        if (finPeriodo <= inicioPeriodo) {
            throw crearError('La fecha final debe ser posterior a la inicial', 400);
        }
        if (finPeriodo - inicioPeriodo > MAX_DIAS_PERIODO * MS_DIA) {
            throw crearError(`El periodo no puede superar ${MAX_DIAS_PERIODO} días`, 400);
        }

        const reservas = await reporteRepository.findReservasDelPeriodo(inicioPeriodo, finPeriodo);

        const totales = { reservas: 0, canceladas: 0, horas: 0, dayPasses: 0, ingresos: 0 };
        const porDiaSemana = Array.from({ length: 7 }, (_, dia) => ({ dia, reservas: 0 }));
        const calor = Array.from({ length: 7 }, () => Array(24).fill(0));
        const espacios = new Map();

        for (const reserva of reservas) {
            if (reserva.estado !== ESTADO_CONFIRMADA) {
                totales.canceladas += 1;
                continue;
            }

            const inicio = reserva.inicio.getTime();
            const fin = reserva.fin.getTime();
            const esPorHora = reserva.tipo === TIPO_HORA;
            const horas = esPorHora ? (fin - inicio) / MS_HORA : 0;
            const ingreso = Number(reserva.precio_total);

            totales.reservas += 1;
            totales.horas += horas;
            totales.ingresos += ingreso;
            if (!esPorHora) totales.dayPasses += 1;

            porDiaSemana[aHoraLocal(inicio).dia].reservas += 1;

            if (esPorHora) {
                for (let momento = inicio; momento < fin; momento += MS_HORA) {
                    const { dia, hora } = aHoraLocal(momento);
                    calor[dia][hora] += 1;
                }
            }

            const fila = espacios.get(reserva.id_espacio) ?? {
                id_espacio: reserva.id_espacio,
                nombre: reserva.espacio.nombre,
                tipo: reserva.espacio.tipo,
                reservas: 0,
                horas: 0,
                ingresos: 0
            };
            fila.reservas += 1;
            fila.horas += horas;
            fila.ingresos += ingreso;
            espacios.set(reserva.id_espacio, fila);
        }

        const populares = [...espacios.values()]
            .sort((a, b) => b.reservas - a.reservas || b.ingresos - a.ingresos)
            .slice(0, cantidadPopulares)
            .map((fila) => ({ ...fila, horas: redondear(fila.horas), ingresos: redondear(fila.ingresos) }));

        return {
            periodo: { desde: inicioPeriodo.toISOString(), hasta: finPeriodo.toISOString() },
            resumen: { ...totales, horas: redondear(totales.horas), ingresos: redondear(totales.ingresos) },
            porDiaSemana,
            calor,
            populares
        };
    }

}

module.exports = new ReporteService();