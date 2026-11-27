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

// Solo admin: incluye los espacios inactivos
export function listarEspaciosAdmin(token) {
    return peticion('/api/espacios/admin/todos', { token });
}

// Solo admin. "formulario" es un FormData (con las fotos en el campo "imagenes")
export function crearEspacio(formulario, token) {
    return peticion('/api/espacios', { metodo: 'POST', cuerpo: formulario, token });
}

export function actualizarEspacio(id, datos, token) {
    return peticion(`/api/espacios/${id}`, { metodo: 'PUT', cuerpo: datos, token });
}

export function asignarFacilidadesEspacio(id, facilidades, token) {
    return peticion(`/api/espacios/${id}/facilidades`, { metodo: 'PUT', cuerpo: { facilidades }, token });
}

export function subirImagenes(id, formulario, token) {
    return peticion(`/api/espacios/${id}/imagenes`, { metodo: 'POST', cuerpo: formulario, token });
}

export function eliminarImagenEspacio(id, idImagen, token) {
    return peticion(`/api/espacios/${id}/imagenes/${idImagen}`, { metodo: 'DELETE', token });
}