import { peticion } from './api';
import { rangoUTC } from '../utils/fechas';

export function listarEspacios(pagina, limite, filtros = {}) {
    const consulta = new URLSearchParams({ page: pagina, limit: limite });

    if (filtros.capacidad_min) consulta.set('capacidad_min', filtros.capacidad_min);
    if (filtros.modalidad) consulta.set('modalidad', filtros.modalidad);
    if (filtros.precio_min) consulta.set('precio_min', filtros.precio_min);
    if (filtros.precio_max) consulta.set('precio_max', filtros.precio_max);
    if (filtros.facilidades?.length) consulta.set('facilidades', filtros.facilidades.join(','));

    // El usuario elige días; el servidor recibe el rango exacto en UTC
    const rango = rangoUTC(filtros.desde, filtros.hasta);
    if (rango) {
        consulta.set('desde', rango.desde);
        consulta.set('hasta', rango.hasta);
    }

    return peticion(`/api/espacios?${consulta}`);
}

export function obtenerEspacio(id) {
    return peticion(`/api/espacios/${id}`);
}

export function obtenerOcupacion(id, desde, hasta) {
    const consulta = new URLSearchParams({ desde, hasta });
    return peticion(`/api/espacios/${id}/ocupacion?${consulta}`);
}