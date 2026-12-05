import { peticion } from './api';

export function listarUsuarios(token) {
    return peticion('/api/usuarios', { token });
}

export function cambiarRolUsuario(id, rol, token) {
    return peticion(`/api/usuarios/${id}/rol`, { metodo: 'PATCH', cuerpo: { rol }, token });
}