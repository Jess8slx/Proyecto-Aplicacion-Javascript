export const FILTROS_VACIOS = {
    capacidad_min: '',
    modalidad: '',
    precio_min: '',
    precio_max: '',
    facilidades: [],
    desde: '',
    hasta: ''
};

const CAMPOS_SIMPLES = ['capacidad_min', 'modalidad', 'precio_min', 'precio_max', 'desde', 'hasta'];

export function leerFiltros(params) {
    return {
        capacidad_min: params.get('capacidad_min') ?? '',
        modalidad: params.get('modalidad') ?? '',
        precio_min: params.get('precio_min') ?? '',
        precio_max: params.get('precio_max') ?? '',
        facilidades: (params.get('facilidades') ?? '').split(',').filter(Boolean),
        desde: params.get('desde') ?? '',
        hasta: params.get('hasta') ?? ''
    };
}

export function filtrosAParams(filtros) {
    const params = new URLSearchParams();
    CAMPOS_SIMPLES.forEach((campo) => {
        if (filtros[campo]) params.set(campo, filtros[campo]);
    });
    if (filtros.facilidades.length > 0) params.set('facilidades', filtros.facilidades.join(','));
    return params;
}

export function contarFiltros(filtros) {
    const simples = [filtros.capacidad_min, filtros.modalidad, filtros.precio_min, filtros.precio_max].filter(Boolean).length;
    const amenidades = filtros.facilidades.length > 0 ? 1 : 0;
    const fechas = filtros.desde || filtros.hasta ? 1 : 0;
    return simples + amenidades + fechas;
}
