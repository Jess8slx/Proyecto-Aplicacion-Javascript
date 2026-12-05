import { etiquetaSingular } from './tipos';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const horaTexto = (hora) => `${String(hora).padStart(2, '0')}:00`;

export function filasDelReporte(datos, textoRango) {
    const { resumen, porDiaSemana, calor, populares } = datos;

    const filas = [
        ['Reporte de reservas'],
        ['Periodo', textoRango],
        ['Generado', new Date().toLocaleString('es-GT')],
        [],
        ['Resumen'],
        ['Reservas confirmadas', resumen.reservas],
        ['Reservas canceladas', resumen.canceladas],
        ['Horas reservadas (solo reservas por hora)', resumen.horas],
        ['Day pass', resumen.dayPasses],
        ['Ingresos (Q)', resumen.ingresos],
        [],
        ['Reservas por día de la semana'],
        ['Día', 'Reservas'],
        ...porDiaSemana.map(({ dia, reservas }) => [DIAS[dia], reservas]),
        [],
        ['Espacios más populares'],
        ['Posición', 'Espacio', 'Tipo', 'Reservas', 'Horas', 'Ingresos (Q)'],
        ...populares.map((espacio, indice) => [
            indice + 1,
            espacio.nombre,
            etiquetaSingular(espacio.tipo),
            espacio.reservas,
            espacio.horas,
            espacio.ingresos
        ])
    ];

    // Mapa de calor: solo las horas entre la primera y la última con actividad
    const horasConDatos = calor.flatMap((fila) => fila.flatMap((valor, hora) => (valor > 0 ? [hora] : [])));

    if (horasConDatos.length > 0) {
        const primera = Math.min(...horasConDatos);
        const ultima = Math.max(...horasConDatos);
        const horas = Array.from({ length: ultima - primera + 1 }, (_, i) => primera + i);

        filas.push(
            [],
            ['Reservas por hora según el día (solo reservas por hora)'],
            ['Día', ...horas.map(horaTexto)],
            ...calor.map((fila, dia) => [DIAS[dia], ...horas.map((hora) => fila[hora])])
        );
    }

    return filas;
}