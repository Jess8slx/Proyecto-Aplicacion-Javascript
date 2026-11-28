import { ChevronLeft, ChevronRight } from 'lucide-react';
import { mesATexto } from '../utils/fechas';

// '2026-11' + 1 -> '2026-12'
function desplazar(texto, delta) {
    const [anio, mes] = texto.split('-').map(Number);
    return mesATexto(new Date(anio, mes - 1 + delta, 1));
}

export default function SelectorMes({ valor, alCambiar }) {
    const [anio, mes] = valor.split('-').map(Number);
    const etiqueta = new Date(anio, mes - 1, 1).toLocaleDateString('es-GT', { month: 'long', year: 'numeric' });
    const titulo = etiqueta.charAt(0).toUpperCase() + etiqueta.slice(1);
    const mesActual = mesATexto(new Date());

    return (
        <div className="selector-mes" role="group" aria-label="Mes de las estadísticas">
            <button
                type="button"
                className="selector-mes-flecha"
                onClick={() => alCambiar(desplazar(valor, -1))}
                aria-label="Mes anterior"
            >
                <ChevronLeft size={20} aria-hidden="true" />
            </button>

            <p className="selector-mes-etiqueta" aria-live="polite">{titulo}</p>

            <button
                type="button"
                className="selector-mes-flecha"
                onClick={() => alCambiar(desplazar(valor, 1))}
                aria-label="Mes siguiente"
            >
                <ChevronRight size={20} aria-hidden="true" />
            </button>

            <button
                type="button"
                className="selector-mes-hoy"
                onClick={() => alCambiar(mesActual)}
                disabled={valor === mesActual}
            >
                Este mes
            </button>
        </div>
    );
}