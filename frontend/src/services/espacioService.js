import { peticion } from './api';

export function listarEspacios(pagina, limite) {
    return peticion(`/api/espacios?page=${pagina}&limit=${limite}`);
}