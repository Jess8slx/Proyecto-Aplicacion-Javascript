import { peticion } from './api';

export function login(correo, password) {
    return peticion('/api/usuarios/login', { metodo: 'POST', cuerpo: { correo, password } });
}

export function registrar(datos) {
    return peticion('/api/usuarios/registrar', { metodo: 'POST', cuerpo: datos });
}