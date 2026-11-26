import { peticion } from './api';

export function listarFacilidades() {
    return peticion('/api/facilidades');
}

export function crearFacilidad(nombre, token) {
    return peticion('/api/facilidades', { metodo: 'POST', cuerpo: { nombre }, token });
}

export function renombrarFacilidad(id, nombre, token) {
    return peticion(`/api/facilidades/${id}`, { metodo: 'PUT', cuerpo: { nombre }, token });
}

export function eliminarFacilidad(id, forzar, token) {
    const consulta = forzar ? '?forzar=true' : '';
    return peticion(`/api/facilidades/${id}${consulta}`, { metodo: 'DELETE', token });
}