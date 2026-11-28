export const HORA_APERTURA = 7;
export const HORA_CIERRE = 21;
export const MS_DIA = 24 * 60 * 60 * 1000;

export const inicioDelDia = (fecha) =>
    new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());

export const sumarDias = (fecha, dias) =>
    new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + dias);

export const primerDiaDelMes = (fecha) =>
    new Date(fecha.getFullYear(), fecha.getMonth(), 1);

export const mismoDia = (a, b) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// Dos rangos chocan si cada uno empieza antes de que termine el otro
export const solapa = (inicioA, finA, inicioB, finB) => inicioA < finB && finA > inicioB;

export const formatearHora = (fecha) =>
    fecha.toLocaleTimeString('es-GT', { hour: '2-digit', minute: '2-digit', hour12: false });

export const formatearFecha = (fecha) =>
    fecha.toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' });

// Partes de las reservas que caen dentro de un día local
export function tramosDelDia(dia, reservas) {
    const inicioDia = inicioDelDia(dia);
    const finDia = sumarDias(inicioDia, 1);

    return reservas
        .filter((r) => solapa(r.inicio, r.fin, inicioDia, finDia))
        .map((r) => ({
            desde: r.inicio > inicioDia ? r.inicio : inicioDia,
            hasta: r.fin < finDia ? r.fin : finDia
        }));
}

const MS_HORA = 60 * 60 * 1000;

// 'libre', 'parcial' (alguna reserva) u 'ocupado' (cubre todo el horario abierto de ese día)
export function estadoDelDia(dia, reservas, apertura = HORA_APERTURA, cierre = HORA_CIERRE) {
    const tramos = tramosDelDia(dia, reservas);
    if (tramos.length === 0) return 'libre';

    const base = inicioDelDia(dia).getTime();
    const ventanaInicio = base + apertura * MS_HORA;
    const ventanaFin = base + cierre * MS_HORA;

    let msOcupados = 0;
    for (const tramo of tramos) {
        const desde = Math.max(tramo.desde, ventanaInicio);
        const hasta = Math.min(tramo.hasta, ventanaFin);
        if (hasta > desde) msOcupados += hasta - desde;
    }

    return msOcupados >= ventanaFin - ventanaInicio ? 'ocupado' : 'parcial';
}

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

// '2026-11-25' -> Date a medianoche local. Devuelve null si el texto no es una fecha real
export function textoAFechaLocal(texto) {
    if (typeof texto !== 'string' || !FORMATO_FECHA.test(texto)) return null;
    const [anio, mes, dia] = texto.split('-').map(Number);
    const fecha = new Date(anio, mes - 1, dia);
    return fecha.getMonth() === mes - 1 ? fecha : null;
}

export function fechaATexto(fecha) {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// Dos días elegidos (ambos incluidos) -> rango en UTC desde el inicio del primero hasta el final del último
export function rangoUTC(desdeTexto, hastaTexto) {
    const desde = textoAFechaLocal(desdeTexto);
    const hasta = textoAFechaLocal(hastaTexto);
    if (!desde || !hasta || hasta < desde) return null;
    return { desde: desde.toISOString(), hasta: sumarDias(hasta, 1).toISOString() };
}

// '2026-11' -> del primer día local del mes al primer día local del mes siguiente, en UTC
export function rangoMesUTC(texto) {
    if (typeof texto !== 'string' || !/^\d{4}-\d{2}$/.test(texto)) return null;
    const [anio, mes] = texto.split('-').map(Number);
    if (mes < 1 || mes > 12) return null;
    return {
        desde: new Date(anio, mes - 1, 1).toISOString(),
        hasta: new Date(anio, mes, 1).toISOString()
    };
}

export function mesATexto(fecha) {
    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
}