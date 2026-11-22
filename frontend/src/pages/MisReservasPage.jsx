import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/useAuth';
import { cancelarReserva, listarMisReservas } from '../services/reservaService';
import { describirReserva } from '../utils/reservas';
import { formatearPrecio } from '../utils/precios';

const CONFIRMADA = 1;
const CANCELADA = 2;

function FilaReserva({ reserva, ahora, confirmando = false, cancelando = false, alPedir, alDescartar, alConfirmar }) {
    const cancelada = reserva.estado === CANCELADA;
    const enCurso = !cancelada && reserva.inicio <= ahora && reserva.fin > ahora;
    const puedeCancelar = !cancelada && reserva.inicio > ahora;

    let estado = 'Finalizada';
    if (cancelada) estado = 'Cancelada';
    else if (enCurso) estado = 'En curso';

    return (
        <li className={cancelada ? 'reserva-fila reserva-cancelada' : 'reserva-fila'}>
            <div>
                <h3><Link to={`/espacios/${reserva.id_espacio}`}>{reserva.espacio?.nombre ?? 'Espacio'}</Link></h3>
                <p>{describirReserva(reserva)}</p>
            </div>

            <span className="reserva-total">{formatearPrecio(reserva.precio_total)}</span>

            {puedeCancelar ? (
                <button type="button" className="boton boton-secundario" onClick={alPedir} disabled={cancelando}>
                    Cancelar reserva
                </button>
            ) : (
                <span className="reserva-estado">{estado}</span>
            )}

            {confirmando && (
                <div className="reserva-confirmar">
                    <p>¿Cancelar esta reserva? El horario quedará libre para otras personas.</p>
                    <button type="button" className="boton" onClick={alConfirmar} disabled={cancelando}>
                        {cancelando ? 'Cancelando...' : 'Sí, cancelar'}
                    </button>
                    <button type="button" className="boton boton-secundario" onClick={alDescartar} disabled={cancelando}>
                        Conservar reserva
                    </button>
                </div>
            )}
        </li>
    );
}

export default function MisReservasPage() {
    const { token, cerrarSesion } = useAuth();
    const [ahora] = useState(() => new Date());
    const [datos, setDatos] = useState({ cargado: false, reservas: [], error: '', sesionVencida: false });
    const [confirmando, setConfirmando] = useState(null);
    const [cancelando, setCancelando] = useState(false);
    const [errorAccion, setErrorAccion] = useState('');
    const [mensaje, setMensaje] = useState('');

    useEffect(() => {
        let cancelado = false;

        listarMisReservas(token)
            .then((respuesta) => {
                if (cancelado) return;
                const reservas = respuesta.data.map((r) => ({ ...r, inicio: new Date(r.inicio), fin: new Date(r.fin) }));
                setDatos({ cargado: true, reservas, error: '', sesionVencida: false });
            })
            .catch((err) => {
                if (cancelado) return;
                const vencida = err.status === 401;
                setDatos({ cargado: true, reservas: [], error: vencida ? '' : err.message, sesionVencida: vencida });
            });

        return () => {
            cancelado = true;
        };
    }, [token]);

    useEffect(() => {
        if (datos.sesionVencida) cerrarSesion();
    }, [datos.sesionVencida, cerrarSesion]);

    const cancelar = async (id) => {
        setErrorAccion('');
        setCancelando(true);
        try {
            await cancelarReserva(id, token);
            setDatos((actual) => ({
                ...actual,
                reservas: actual.reservas.map((r) => (r.id_reserva === id ? { ...r, estado: CANCELADA } : r))
            }));
            setConfirmando(null);
            setMensaje('Reserva cancelada. El horario quedó libre.');
        } catch (err) {
            if (err.status === 401) {
                setDatos((actual) => ({ ...actual, sesionVencida: true }));
            } else {
                setErrorAccion(err.message);
            }
        } finally {
            setCancelando(false);
        }
    };

    const esProxima = (r) => r.estado === CONFIRMADA && r.fin > ahora;
    const proximas = datos.reservas.filter(esProxima).sort((a, b) => a.inicio - b.inicio);
    const historial = datos.reservas.filter((r) => !esProxima(r)).sort((a, b) => b.inicio - a.inicio);

    return (
        <main className="contenido pagina-reservas">
            <h1>Mis reservas</h1>

            {mensaje && <p className="mensaje-ok" role="status">{mensaje}</p>}
            {errorAccion && <p role="alert">{errorAccion}</p>}
            {!datos.cargado && <p>Cargando tus reservas...</p>}
            {datos.cargado && datos.error && <p role="alert">{datos.error}</p>}

            {datos.cargado && !datos.error && (
                <>
                    <section>
                        <h2>Próximas</h2>
                        {proximas.length === 0 ? (
                            <div className="catalogo-vacio">
                                <p>No tienes reservas próximas. Elige un espacio para reservar.</p>
                                <Link to="/" className="boton">Ver espacios</Link>
                            </div>
                        ) : (
                            <ul className="lista-reservas">
                                {proximas.map((reserva) => (
                                    <FilaReserva
                                        key={reserva.id_reserva}
                                        reserva={reserva}
                                        ahora={ahora}
                                        confirmando={confirmando === reserva.id_reserva}
                                        cancelando={cancelando}
                                        alPedir={() => {
                                            setMensaje('');
                                            setErrorAccion('');
                                            setConfirmando(reserva.id_reserva);
                                        }}
                                        alDescartar={() => setConfirmando(null)}
                                        alConfirmar={() => cancelar(reserva.id_reserva)}
                                    />
                                ))}
                            </ul>
                        )}
                    </section>

                    {historial.length > 0 && (
                        <section>
                            <h2>Historial</h2>
                            <ul className="lista-reservas">
                                {historial.map((reserva) => (
                                    <FilaReserva key={reserva.id_reserva} reserva={reserva} ahora={ahora} />
                                ))}
                            </ul>
                        </section>
                    )}
                </>
            )}
        </main>
    );
}
