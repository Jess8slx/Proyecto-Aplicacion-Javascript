export const SECCIONES = [
    { id: 'ofrecemos', nombre: 'Qué ofrecemos' },
    { id: 'espacios', nombre: 'Espacios' },
    { id: 'modalidades', nombre: 'Modalidades' },
    { id: 'facilidades', nombre: 'Facilidades' },
    { id: 'preguntas', nombre: 'Q&A' }
];

export const IDS_SECCIONES = SECCIONES.map((seccion) => seccion.id);

export const irAlListado = () => document.getElementById('listado')?.scrollIntoView();