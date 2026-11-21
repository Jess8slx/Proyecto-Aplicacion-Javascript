export function nombreCompleto(usuario) {
    return [usuario?.nombre, usuario?.apellido].filter(Boolean).join(' ');
}

export function iniciales(usuario) {
    const palabras = nombreCompleto(usuario).split(/\s+/).filter(Boolean);
    return palabras.slice(0, 2).map((palabra) => palabra[0]).join('').toUpperCase() || '?';
}