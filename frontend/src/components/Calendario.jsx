import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
    estadoDelDia, formatearFecha, formatearHora, inicioDelDia,
    mismoDia, sumarDias, tramosDelDia
} from '../utils/fechas';
import { horaTexto, horarioDelDia, notaDelDia } from '../utils/horario';

const DIAS_SEMANA = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
const BLOQUEADOS = ['pasado', 'cerrado', 'ocupado'];

export default function Calendario({
    mes, hoy, reservas, horario, cargando, seleccionado, puedeRetroceder, alSeleccionar, alCambiarMes
}) {
    const [aviso, setAviso] = useState('');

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
    const infoSeleccion = seleccionado ? horarioDelDia(seleccionado, horario) : null;

    const cambiarMes = (delta) => {
        setAviso('');
        alCambiarMes(delta);
    };

    const pulsar = (dia, bloqueado, texto) => {
        if (cargando) return;
        if (bloqueado) {
            setAviso(texto);
            return;
        }
        setAviso('');
        alSeleccionar(dia);
    };

    return (
        <div className="calendario">
            <div className="calendario-encabezado">
                <button
                    type="button"
                    className="boton boton-secundario boton-icono"
                    onClick={() => cambiarMes(-1)}
                    disabled={!puedeRetroceder}
                    aria-label="Mes anterior"
                >
                    <ChevronLeft size={20} aria-hidden="true" />
                </button>
                <h3 aria-live="polite">{titulo}</h3>
                <button
                    type="button"
                    className="boton boton-secundario boton-icono"
                    onClick={() => cambiarMes(1)}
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
                    const info = horarioDelDia(dia, horario);

                    let estado;
                    if (pasado) estado = 'pasado';
                    else if (info.cerrado) estado = 'cerrado';
                    else estado = estadoDelDia(dia, reservas, info.apertura, info.cierre);

                    const bloqueado = BLOQUEADOS.includes(estado);
                    const elegido = Boolean(seleccionado) && mismoDia(dia, seleccionado);
                    const fechaCorta = dia.toLocaleDateString('es-GT', { day: 'numeric', month: 'long' });
                    const nota = notaDelDia(estado, info);

                    // Los tooltips de los bordes se abren hacia adentro para no salirse de la tarjeta
                    const columna = indice % 7;
                    const lado = columna <= 1 ? 'izq' : columna >= 5 ? 'der' : undefined;

                    const clases = ['dia', `dia-${estado}`];
                    if (info.especial && !pasado) clases.push('dia-especial');
                    if (mismoDia(dia, hoy)) clases.push('dia-hoy');

                    return (
                        <button
                            key={dia.getTime()}
                            type="button"
                            className={clases.join(' ')}
                            aria-disabled={bloqueado || cargando}
                            aria-pressed={bloqueado ? undefined : elegido}
                            aria-label={`${fechaCorta}. ${nota}`}
                            data-nota={nota}
                            data-lado={lado}
                            onClick={() => pulsar(dia, bloqueado, `${fechaCorta}: ${nota}`)}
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
                <li><span className="leyenda-muestra leyenda-cerrado" /> Cerrado</li>
                <li><span className="leyenda-muestra leyenda-especial" /> Horario especial</li>
                <li><span className="leyenda-muestra leyenda-pasado" /> Pasado</li>
            </ul>

            {aviso && <p className="calendario-aviso" role="status">{aviso}</p>}

            {seleccionado && (
                <div className="calendario-detalle">
                    <p className="calendario-detalle-titulo">{formatearFecha(seleccionado)}</p>
                    <p>
                        {infoSeleccion.especial ? 'Horario especial' : 'Horario'}:{' '}
                        {horaTexto(infoSeleccion.apertura)} a {horaTexto(infoSeleccion.cierre)}
                        {infoSeleccion.motivo ? ` (${infoSeleccion.motivo})` : ''}
                    </p>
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