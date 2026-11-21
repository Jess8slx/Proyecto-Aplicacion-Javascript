import { peticion } from './api';

export function listarFacilidades() {
    return peticion('/api/facilidades');
}