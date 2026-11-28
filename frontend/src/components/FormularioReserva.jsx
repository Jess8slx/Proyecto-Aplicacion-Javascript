import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../context/useAuth';
import { crearReserva } from '../services/reservaService';
import { formatearPrecio } from '../utils/precios';
import { MS_DIA, formatearFecha, formatearHora, inicioDelDia, solapa, sumarDias } from '../utils/fechas';
import { horaTexto, horarioDelDia } from '../utils/horario';

const TIPO_HORA = 1;
const TIPO_DIA = 2;
const MAX_HORAS = 8;
const MAX_DIAS = 7;

const conCeros = (hora) => `${String(hora).padStart(2, '0')}:00`;

function describirReserva({ tipo, inicio, fin }) {
    const desde = new Date(inicio);
    const hasta = new Date(fin);

    if (tipo === TIPO_DIA) {
        const dias = Math.round((hasta - desde) / MS_DIA);
        return `${formatearFecha(desde)}, ${dias} ${dias === 1 ? 'día' : 'días'}`;
    }
    return `${formatearFecha(desde)}, de ${formatearHora(desde)} a ${formatearHora(hasta)}`;
}

function calcularRango({ dia, esPorHora, horaInicio, horas, dias, cierre }) {
    if (esPorHora) {
        const maxHoras = Math.min(MAX_HORAS, Math.floor(cierre - horaInicio));
        const cantidad = Math.min(horas, maxHoras);
        return {
            inicio: new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), horaInicio),
            fin: new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), horaInicio + cantidad),
            cantidad,
            maxHoras
        };
    }

    const inicio = inicioDelDia(dia);
    return { inicio, fin: sumarDias(inicio, dias), cantidad: dias };
}

export default function FormularioReserva({ espacio, dia, reservas, horario, ahora, alCambiar }) {
    const { estaAutenticado, token, cerrarSesion } = useAuth();
    const location = useLocation();

    const [tipo, setTipo] = useState(espacio.permite_hora ? TIPO_HORA : TIPO_DIA);
    const [horaInicio, setHoraInicio] = useState(0);
    const [horas, setHoras] = useState(1);
    const [dias, setDias] = useState(1);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');
    const [confirmada, setConfirmada] = useState(null);

    if (confirmada) {
        return (
            <div className="reserva-confirmada" role="status">
                <h3>Reserva confirmada</h3>
                <p>{describirReserva(confirmada)}</p>
                <p>Total: <strong>{formatearPrecio(confirmada.precio_total)}</strong></p>
                <button type="button" className="boton boton-secundario" onClick={() => setConfirmada(null)}>
                    Hacer otra reserva
                </button>
            </div>
        );
    }

    if (!dia) {
        return <p className="reserva-vacia">Elige un día en el calendario para ver horarios y calcular el precio.</p>;
    }

    const infoDia = horarioDelDia(dia, horario);

    if (infoDia.cerrado) {
        return (
            <p className="reserva-vacia" role="status">
                {infoDia.motivo
                    ? `El ${formatearFecha(dia)} estamos cerrados: ${infoDia.motivo}.`
                    : `El ${formatearFecha(dia)} estamos cerrados.`} Elige otro día.
            </p>
        );
    }

    const esPorHora = tipo === TIPO_HORA;

    // Horas de inicio posibles: dentro del horario de apertura de ese día y todavía en el futuro
    const primeraHora = Math.ceil(infoDia.apertura);
    const ultimaHora = Math.floor(infoDia.cierre) - 1;
    const horasDelDia = Array.from(
        { length: Math.max(0, ultimaHora - primeraHora + 1) },
        (_, i) => primeraHora + i
    );

    const opcionesInicio = esPorHora
        ? horasDelDia.filter((hora) => new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), hora) > ahora)
        : [];
    const horaElegida = opcionesInicio.includes(horaInicio) ? horaInicio : opcionesInicio[0];

    const sinHorarios = esPorHora && horaElegida === undefined;
    const rango = sinHorarios
        ? null
        : calcularRango({ dia, esPorHora, horaInicio: horaElegida, horas, dias, cierre: infoDia.cierre });
    const total = rango
        ? Number(esPorHora ? espacio.precio_hora : espacio.precio_dia) * rango.cantidad
        : 0;

    const enPasado = Boolean(rango) && rango.inicio < ahora;
    const ocupado = Boolean(rango) && reservas.some((r) => solapa(rango.inicio, rango.fin, r.inicio, r.fin));
    const cruzaDiaCerrado =
        Boolean(rango) && !esPorHora &&
        Array.from({ length: rango.cantidad }, (_, i) => sumarDias(rango.inicio, i))
            .some((fecha) => horarioDelDia(fecha, horario).cerrado);

    let aviso = '';
    if (sinHorarios) {
        aviso = 'Ya no quedan horarios para este día. Elige otro.';
    } else if (enPasado) {
        aviso = 'El day pass debe empezar a partir de mañana.';
    } else if (cruzaDiaCerrado) {
        aviso = 'Alguno de esos días el establecimiento está cerrado. Reduce la cantidad de días o elige otra fecha.';
    } else if (ocupado) {
        aviso = esPorHora
            ? 'Ese horario ya está ocupado. Intenta con otra hora.'
            : 'Alguno de esos días ya está reservado.';
    }

    const confirmar = async () => {
        setError('');
        setEnviando(true);
        try {
            const respuesta = await crearReserva(
                {
                    id_espacio: espacio.id_espacio,
                    tipo,
                    inicio: rango.inicio.toISOString(),
                    fin: rango.fin.toISOString()
                },
                token
            );
            setConfirmada(respuesta.data);
            alCambiar();
        } catch (err) {
            if (err.status === 401) {
                cerrarSesion();
                setError('Tu sesión venció. Inicia sesión de nuevo para reservar.');
            } else {
                setError(err.message);
                if (err.status === 409) alCambiar();
            }
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div>
            <h3>Tu reserva</h3>
            <p className="nota-zona">
                {infoDia.especial ? 'Horario especial' : 'Horario'}:{' '}
                {horaTexto(infoDia.apertura)} a {horaTexto(infoDia.cierre)}
                {infoDia.motivo ? ` (${infoDia.motivo})` : ''}
            </p>

            {espacio.permite_hora && espacio.permite_dia && (
                <div className="modalidades" role="group" aria-label="Tipo de reserva">
                    <button type="button" className="modalidad" aria-pressed={esPorHora} onClick={() => setTipo(TIPO_HORA)}>
                        Por hora <small>{formatearPrecio(espacio.precio_hora)}</small>
                    </button>
                    <button type="button" className="modalidad" aria-pressed={!esPorHora} onClick={() => setTipo(TIPO_DIA)}>
                        Day pass <small>{formatearPrecio(espacio.precio_dia)}</small>
                    </button>
                </div>
            )}

            {esPorHora && !sinHorarios && (
                <div className="campos">
                    <label>
                        Hora de inicio
                        <select value={horaElegida} onChange={(e) => setHoraInicio(Number(e.target.value))}>
                            {opcionesInicio.map((hora) => (
                                <option key={hora} value={hora}>{conCeros(hora)}</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Duración
                        <select value={rango.cantidad} onChange={(e) => setHoras(Number(e.target.value))}>
                            {Array.from({ length: rango.maxHoras }, (_, i) => i + 1).map((n) => (
                                <option key={n} value={n}>{n} {n === 1 ? 'hora' : 'horas'}</option>
                            ))}
                        </select>
                    </label>
                </div>
            )}

            {!esPorHora && (
                <div className="campos">
                    <label>
                        Cantidad de días
                        <select value={dias} onChange={(e) => setDias(Number(e.target.value))}>
                            {Array.from({ length: MAX_DIAS }, (_, i) => i + 1).map((n) => (
                                <option key={n} value={n}>{n} {n === 1 ? 'día' : 'días'}</option>
                            ))}
                        </select>
                    </label>
                </div>
            )}

            {rango && (
                <dl className="resumen">
                    <div>
                        <dt>Espacio</dt>
                        <dd>{espacio.nombre}</dd>
                    </div>
                    <div>
                        <dt>Cuándo</dt>
                        <dd>{describirReserva({ tipo, inicio: rango.inicio, fin: rango.fin })}</dd>
                    </div>
                    <div className="resumen-total">
                        <dt>Total</dt>
                        <dd>{formatearPrecio(total)}</dd>
                    </div>
                </dl>
            )}

            {aviso && <p className="aviso" role="status">{aviso}</p>}
            {error && <p className="aviso" role="alert">{error}</p>}

            {estaAutenticado ? (
                <button
                    type="button"
                    className="boton boton-ancho"
                    disabled={Boolean(aviso) || !rango || enviando}
                    onClick={confirmar}
                >
                    {enviando ? 'Confirmando...' : 'Confirmar reserva'}
                </button>
            ) : (
                <Link to="/login" state={{ desde: location.pathname }} className="boton boton-ancho">
                    Iniciar sesión para reservar
                </Link>
            )}

            <p className="nota-zona">Los horarios se muestran en tu hora local.</p>
        </div>
    );
}