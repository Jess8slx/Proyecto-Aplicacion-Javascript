import { useState } from 'react';
import { AuthContext } from './AuthContext';

const CLAVE_SESION = 'sesion';
const ROL_ADMIN = 1;

function leerSesion() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_SESION));
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [sesion, setSesion] = useState(leerSesion);

    const iniciarSesion = (token, usuario) => {
        const nueva = { token, usuario };
        localStorage.setItem(CLAVE_SESION, JSON.stringify(nueva));
        setSesion(nueva);
    };

    const cerrarSesion = () => {
        localStorage.removeItem(CLAVE_SESION);
        setSesion(null);
    };

    const valor = {
        usuario: sesion?.usuario ?? null,
        token: sesion?.token ?? null,
        estaAutenticado: Boolean(sesion?.token),
        esAdmin: sesion?.usuario?.rol === ROL_ADMIN,
        iniciarSesion,
        cerrarSesion
    };

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}