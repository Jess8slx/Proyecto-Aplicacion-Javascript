import { peticion } from './api';

// Acepta que peticion devuelva { success, data } o directamente los datos
const aDatos = (respuesta) => respuesta?.data ?? respuesta;

export async function obtenerHorario() {
    return aDatos(await peticion('/api/horario'));
}

export async function guardarSemanal(dias, token) {
    return aDatos(await peticion('/api/horario/semanal', { metodo: 'PUT', cuerpo: { dias }, token }));
}

export async function guardarEspecial(datos, token) {
    return aDatos(await peticion('/api/horario/especiales', { metodo: 'POST', cuerpo: datos, token }));
}

export function eliminarEspecial(fecha, token) {
    return peticion(`/api/horario/especiales/${fecha}`, { metodo: 'DELETE', token });
}