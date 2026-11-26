const horarioRepository = require('../repositories/horario.repository');
const { crearError } = require('../utils/validaciones');

const HORA_VALIDA = /^([01]\d|2[0-3]):[0-5]\d$/;
const FECHA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;

// Las columnas TIME son Date en 1970; el frontend trabaja con "HH:MM"
const aTiempo = (texto) => new Date(`1970-01-01T${texto}:00.000Z`);
const aHHMM = (fecha) => (fecha ? fecha.toISOString().slice(11, 16) : null);
const MS_HORA = 60 * 60 * 1000;
const MS_DIA = 24 * MS_HORA;
const OFFSET_HORARIO_MS = 0; // el sistema trabaja en UTC; para hora local de Guatemala sería -6 * MS_HORA

const aMinutos = (fecha) => fecha.getUTCHours() * 60 + fecha.getUTCMinutes();
// Inicio (en ms UTC) del día al que pertenece un instante
const inicioDia = (ms) => Math.floor((ms + OFFSET_HORARIO_MS) / MS_DIA) * MS_DIA - OFFSET_HORARIO_MS;

function crearCalendario(semanal, especiales) {
    const configurado = semanal.length > 0;
    const porDia = new Map(semanal.map((d) => [d.dia_semana, d]));
    const porFecha = new Map(especiales.map((e) => [e.fecha.toISOString().slice(0, 10), e]));

    // Un día especial tiene prioridad sobre el horario semanal
    const reglaDe = (inicio) => {
        const local = new Date(inicio + OFFSET_HORARIO_MS);
        const fecha = local.toISOString().slice(0, 10);
        return { fecha, regla: porFecha.get(fecha) ?? porDia.get(local.getUTCDay()) };
    };
    const ventana = (inicio, regla) => [
        inicio + aMinutos(regla.hora_apertura) * 60000,
        inicio + aMinutos(regla.hora_cierre) * 60000
    ];

    return {
        // Horas abiertas dentro de [a, b]. Sin horario configurado, cuenta el día completo
        horasAbiertas(a, b) {
            let total = 0;
            for (let s = inicioDia(a); s < b; s += MS_DIA) {
                let [ini, fin] = [s, s + MS_DIA];
                if (configurado) {
                    const { regla } = reglaDe(s);
                    if (!regla || regla.cerrado) continue;
                    [ini, fin] = ventana(s, regla);
                }
                total += Math.max(0, Math.min(fin, b) - Math.max(ini, a));
            }
            return total / MS_HORA;
        },

        // Lanza 400 si la reserva toca un día cerrado o sale del horario
        validarReserva(inicio, fin, esDiaCompleto) {
            if (!configurado) return;
            for (let s = inicioDia(inicio.getTime()); s < fin.getTime(); s += MS_DIA) {
                const { fecha, regla } = reglaDe(s);
                if (!regla || regla.cerrado) {
                    throw crearError(`El establecimiento está cerrado el ${fecha}`, 400);
                }
                if (esDiaCompleto) continue;

                const [abre, cierra] = ventana(s, regla);
                const tramoInicio = Math.max(inicio.getTime(), s);
                const tramoFin = Math.min(fin.getTime(), s + MS_DIA);
                if (tramoInicio < abre || tramoFin > cierra) {
                    throw crearError(
                        `El ${fecha} el horario es de ${aHHMM(regla.hora_apertura)} a ${aHHMM(regla.hora_cierre)}`,
                        400
                    );
                }
            }
        }
    };
}

function validarRango(apertura, cierre) {
    if (!HORA_VALIDA.test(apertura) || !HORA_VALIDA.test(cierre)) {
        throw crearError('Las horas deben tener el formato HH:MM', 400);
    }
    if (cierre <= apertura) {
        throw crearError('La hora de cierre debe ser posterior a la de apertura', 400);
    }
}

class HorarioService {
    async obtener() {
        const [semanal, especiales] = await Promise.all([
            horarioRepository.findSemanal(),
            horarioRepository.findEspeciales()
        ]);
        return {
            semanal: semanal.map((d) => ({
                dia_semana: d.dia_semana,
                cerrado: d.cerrado,
                hora_apertura: aHHMM(d.hora_apertura),
                hora_cierre: aHHMM(d.hora_cierre)
            })),
            especiales: especiales.map((d) => ({
                fecha: d.fecha.toISOString().slice(0, 10),
                cerrado: d.cerrado,
                hora_apertura: aHHMM(d.hora_apertura),
                hora_cierre: aHHMM(d.hora_cierre),
                motivo: d.motivo
            }))
        };
    }

    async obtenerCalendario(desde, hasta) {
        const semanal = await horarioRepository.findSemanal();
        const especiales = semanal.length
            ? await horarioRepository.findEspecialesEnRango(
                new Date(inicioDia(desde.getTime()) + OFFSET_HORARIO_MS),
                new Date(inicioDia(hasta.getTime()) + OFFSET_HORARIO_MS)
            )
            : [];
        return crearCalendario(semanal, especiales);
    }

    async guardarSemanal(dias) {
        if (!Array.isArray(dias) || dias.length !== 7) {
            throw crearError('Se esperaba el horario de los 7 días de la semana', 400);
        }
        const vistos = new Set();
        const filas = dias.map((d) => {
            if (!Number.isInteger(d?.dia_semana) || d.dia_semana < 0 || d.dia_semana > 6 || vistos.has(d.dia_semana)) {
                throw crearError('Cada día (0 = domingo a 6 = sábado) debe aparecer una sola vez', 400);
            }
            vistos.add(d.dia_semana);
            const cerrado = d.cerrado === true;
            if (!cerrado) validarRango(d.hora_apertura, d.hora_cierre);
            return {
                dia_semana: d.dia_semana,
                cerrado,
                hora_apertura: aTiempo(cerrado ? '00:00' : d.hora_apertura),
                hora_cierre: aTiempo(cerrado ? '00:00' : d.hora_cierre)
            };
        });
        await horarioRepository.reemplazarSemanal(filas);
        return await this.obtener();
    }

    async guardarEspecial(datos) {
        if (!FECHA_VALIDA.test(datos?.fecha ?? '') || Number.isNaN(Date.parse(datos.fecha))) {
            throw crearError('La fecha debe tener el formato AAAA-MM-DD', 400);
        }
        const cerrado = datos.cerrado !== false; // por defecto el día queda cerrado
        if (!cerrado) validarRango(datos.hora_apertura, datos.hora_cierre);
        const motivo = datos.motivo ? String(datos.motivo).trim().slice(0, 120) : null;

        await horarioRepository.guardarEspecial({
            fecha: new Date(`${datos.fecha}T00:00:00.000Z`),
            cerrado,
            hora_apertura: cerrado ? null : aTiempo(datos.hora_apertura),
            hora_cierre: cerrado ? null : aTiempo(datos.hora_cierre),
            motivo
        });
        return await this.obtener();
    }

    async eliminarEspecial(fecha) {
        if (!FECHA_VALIDA.test(fecha)) throw crearError('La fecha debe tener el formato AAAA-MM-DD', 400);
        const borrados = await horarioRepository.eliminarEspecial(new Date(`${fecha}T00:00:00.000Z`));
        if (!borrados) throw crearError('Ese día especial no existe', 404);
    }
}

module.exports = new HorarioService();