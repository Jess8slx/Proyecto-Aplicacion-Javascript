import { peticion } from './api';

export function obtenerReporte(desde, hasta, token) {
    const consulta = new URLSearchParams({ desde, hasta });
    return peticion(`/api/reportes/resumen?${consulta}`, { token });
}