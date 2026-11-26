export const TIPOS = [
    { clave: 'oficina', singular: 'Oficina', plural: 'Oficinas', tono: 'lavanda' },
    { clave: 'sala_reunion', singular: 'Sala de reunión', plural: 'Salas de reunión', tono: 'celeste' },
    { clave: 'area_comun', singular: 'Área común', plural: 'Áreas comunes', tono: 'durazno' },
    { clave: 'escritorio', singular: 'Escritorio', plural: 'Escritorios', tono: 'menta' }
];

const TONO_POR_DEFECTO = 'rosa';

const buscarTipo = (clave) => TIPOS.find((tipo) => tipo.clave === clave);

export const tonoDelTipo = (clave) => buscarTipo(clave)?.tono ?? TONO_POR_DEFECTO;

export const etiquetaSingular = (clave) => buscarTipo(clave)?.singular ?? clave.replaceAll('_', ' ');

export const etiquetaPlural = (clave) => buscarTipo(clave)?.plural ?? etiquetaSingular(clave);