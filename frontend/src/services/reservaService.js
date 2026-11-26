import { peticion } from './api';

export function crearReserva(datos, token) {
    return peticion('/api/reservas', { metodo: 'POST', cuerpo: datos, token });
}

export function listarMisReservas(token) {
    return peticion('/api/reservas/mias', { token });
}

export function cancelarReserva(id, token) {
    return peticion(`/api/reservas/${id}/cancelar`, { metodo: 'PATCH', token });
}

export function obtenerEstadisticas(desde, hasta, token) {
    const consulta = new URLSearchParams({ desde, hasta });
    return peticion(`/api/reservas/estadisticas?${consulta}`, { token });
}