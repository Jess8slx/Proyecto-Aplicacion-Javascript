import { peticion } from './api';

export function crearReserva(datos, token) {
    return peticion('/api/reservas', { metodo: 'POST', cuerpo: datos, token });
}