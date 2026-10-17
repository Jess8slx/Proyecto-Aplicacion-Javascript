const API_URL = import.meta.env.VITE_API_URL;

export function urlImagen(ruta) {
    return `${API_URL}${ruta}`;
}

export async function peticion(ruta, { metodo = 'GET', cuerpo, token } = {}) {
    const headers = {};
    if (cuerpo) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;

    const respuesta = await fetch(`${API_URL}${ruta}`, {
        method: metodo,
        headers,
        body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });

    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
        const error = new Error(datos?.error || 'Error en la petición');
        error.status = respuesta.status;
        throw error;
    }

    return datos;
}