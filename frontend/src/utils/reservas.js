import { MS_DIA, formatearFecha, formatearHora } from './fechas';

export const TIPO_HORA = 1;
export const TIPO_DIA = 2;

export function describirReserva({ tipo, inicio, fin }) {
    const desde = new Date(inicio);
    const hasta = new Date(fin);

    if (tipo === TIPO_DIA) {
        const dias = Math.round((hasta - desde) / MS_DIA);
        return `${formatearFecha(desde)}, ${dias} ${dias === 1 ? 'día' : 'días'}`;
    }
    return `${formatearFecha(desde)}, de ${formatearHora(desde)} a ${formatearHora(hasta)}`;
}