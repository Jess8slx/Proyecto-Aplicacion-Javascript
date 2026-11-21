import { peticion } from './api';

export function listarEspacios(pagina, limite) {
    return peticion(`/api/espacios?page=${pagina}&limit=${limite}`);
}

export function obtenerEspacio(id) {
    return peticion(`/api/espacios/${id}`);
}

export function obtenerOcupacion(id, desde, hasta) {
    const consulta = new URLSearchParams({ desde, hasta });
    return peticion(`/api/espacios/${id}/ocupacion?${consulta}`);
}