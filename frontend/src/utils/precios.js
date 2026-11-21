const MONEDA = 'Q';

export const formatearPrecio = (valor) => `${MONEDA} ${Number(valor).toFixed(2)}`;