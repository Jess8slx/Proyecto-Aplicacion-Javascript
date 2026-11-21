import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
    estadoDelDia, formatearFecha, formatearHora, inicioDelDia,
    mismoDia, sumarDias, tramosDelDia
} from '../utils/fechas';

const DIAS_SEMANA = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
const ETIQUETA_ESTADO = { libre: 'libre', parcial: 'con reservas', ocupado: 'ocupado' };

export default function Calendario({
    mes, hoy, reservas, cargando, seleccionado, puedeRetroceder, alSeleccionar, alCambiarMes
}) {
    const anio = mes.getFullYear();
    const numeroMes = mes.getMonth();
    const desplazamiento = (new Date(anio, numeroMes, 1).getDay() + 6) % 7;
    const diasEnMes = new Date(anio, numeroMes + 1, 0).getDate();
    const titulo = mes.toLocaleDateString('es-GT', { month: 'long', year: 'numeric' });

    const celdas = [
        ...Array.from({ length: desplazamiento }, () => null),
        ...Array.from({ length: diasEnMes }, (_, i) => new Date(anio, numeroMes, i + 1))
    ];

    const tramos = seleccionado ? tramosDelDia(seleccionado, reservas) : [];
    const inicioSeleccion = seleccionado ? inicioDelDia(seleccionado) : null;
    const finSeleccion = seleccionado ? sumarDias(inicioSeleccion, 1) : null;

    return (
        <div className="calendario">
            <div className="calendario-encabezado">
                <button
                    type="button"
                    className="boton boton-secundario boton-icono"
                    onClick={() => alCambiarMes(-1)}
                    disabled={!puedeRetroceder}
                    aria-label="Mes anterior"
                >
                    <ChevronLeft size={20} aria-hidden="true" />
                </button>
                <h3 aria-live="polite">{titulo}</h3>
                <button
                    type="button"
                    className="boton boton-secundario boton-icono"
                    onClick={() => alCambiarMes(1)}
                    aria-label="Mes siguiente"
                >
                    <ChevronRight size={20} aria-hidden="true" />
                </button>
            </div>

            <div className="calendario-rejilla">
                {DIAS_SEMANA.map((nombre) => (
                    <span key={nombre} className="calendario-semana">{nombre}</span>
                ))}

                {celdas.map((dia, indice) => {
                    if (!dia) return <span key={`vacio-${indice}`} />;

                    const pasado = dia < hoy;
                    const estado = pasado ? 'libre' : estadoDelDia(dia, reservas);
                    const elegido = Boolean(seleccionado) && mismoDia(dia, seleccionado);
                    const fechaCorta = dia.toLocaleDateString('es-GT', { day: 'numeric', month: 'long' });

                    const clases = ['dia', `dia-${estado}`];
                    if (pasado) clases.push('dia-pasado');
                    if (mismoDia(dia, hoy)) clases.push('dia-hoy');

                    return (
                        <button
                            key={dia.getTime()}
                            type="button"
                            className={clases.join(' ')}
                            disabled={pasado || cargando || estado === 'ocupado'}
                            aria-pressed={elegido}
                            aria-label={`${fechaCorta}, ${pasado ? 'fecha pasada' : ETIQUETA_ESTADO[estado]}`}
                            onClick={() => alSeleccionar(dia)}
                        >
                            {dia.getDate()}
                        </button>
                    );
                })}
            </div>

            <ul className="calendario-leyenda">
                <li><span className="leyenda-muestra" /> Libre</li>
                <li><span className="leyenda-muestra leyenda-parcial" /> Con reservas</li>
                <li><span className="leyenda-muestra leyenda-ocupado" /> Ocupado</li>
            </ul>

            {seleccionado && (
                <div className="calendario-detalle">
                    <p className="calendario-detalle-titulo">{formatearFecha(seleccionado)}</p>
                    {tramos.length === 0 ? (
                        <p>Sin reservas ese día.</p>
                    ) : (
                        <>
                            <p>Horarios ocupados:</p>
                            <ul className="tramos">
                                {tramos.map((tramo) => {
                                    const todoElDia =
                                        tramo.desde.getTime() === inicioSeleccion.getTime() &&
                                        tramo.hasta.getTime() === finSeleccion.getTime();
                                    return (
                                        <li key={tramo.desde.getTime()}>
                                            {todoElDia
                                                ? 'Todo el día'
                                                : `${formatearHora(tramo.desde)} a ${formatearHora(tramo.hasta)}`}
                                        </li>
                                    );
                                })}
                            </ul>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}