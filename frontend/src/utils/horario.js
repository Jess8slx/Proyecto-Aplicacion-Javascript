import { HORA_APERTURA, HORA_CIERRE, fechaATexto } from './fechas';

const aHoras = (texto) => {
    const [horas, minutos] = texto.split(':').map(Number);
    return horas + minutos / 60;
};

// 7 -> '07:00', 7.5 -> '07:30'
export const horaTexto = (horas) => {
    const h = Math.floor(horas);
    const m = Math.round((horas - h) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

// Horario que aplica a un día: el especial pesa más que el semanal.
// Si el horario aún no cargó (o falló), se usan las horas de siempre: el servidor valida igual.
export function horarioDelDia(dia, horario) {
    const sinConfigurar = {
        cerrado: false, apertura: HORA_APERTURA, cierre: HORA_CIERRE, especial: false, motivo: null
    };
    if (!horario) return sinConfigurar;

    const especial = horario.especiales.find((e) => e.fecha === fechaATexto(dia));
    const regla = especial ?? horario.semanal.find((s) => s.dia_semana === dia.getDay());
    if (!regla) return sinConfigurar;

    const comun = { especial: Boolean(especial), motivo: especial?.motivo ?? null };
    if (regla.cerrado) return { ...comun, cerrado: true, apertura: 0, cierre: 0 };

    return {
        ...comun,
        cerrado: false,
        apertura: aHoras(regla.hora_apertura),
        cierre: aHoras(regla.hora_cierre)
    };
}

// Texto que explica el estado de un día
export function notaDelDia(estado, info) {
    if (estado === 'pasado') return 'Este día ya pasó';
    if (estado === 'cerrado') return info.motivo ? `Cerrado: ${info.motivo}` : 'Cerrado ese día';

    const etiqueta = { libre: 'Libre', parcial: 'Con reservas', ocupado: 'Sin horarios disponibles' }[estado];
    const horas = `${horaTexto(info.apertura)} a ${horaTexto(info.cierre)}`;
    const horario = info.especial
        ? `Horario especial${info.motivo ? ` (${info.motivo})` : ''}: ${horas}`
        : `Horario: ${horas}`;

    return `${etiqueta}. ${horario}`;
}