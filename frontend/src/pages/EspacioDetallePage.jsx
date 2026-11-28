import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Check, ChevronLeft } from 'lucide-react';
import { obtenerEspacio, obtenerOcupacion } from '../services/espacioService';
import { urlImagen } from '../services/api';
import Calendario from '../components/Calendario';
import FormularioReserva from '../components/FormularioReserva';
import { etiquetaSingular, tonoDelTipo } from '../utils/tipos';
import { formatearPrecio } from '../utils/precios';
import { inicioDelDia, primerDiaDelMes, sumarDias } from '../utils/fechas';
import { obtenerHorario } from '../services/horarioService';


const DIAS_VENTANA = 60;
const ESPACIO_ACTIVO = 1;

export default function EspacioDetallePage() {
    const { id } = useParams();

    const [ahora] = useState(() => new Date());
    const [mes, setMes] = useState(() => primerDiaDelMes(ahora));
    const [dia, setDia] = useState(null);
    const [indiceFoto, setIndiceFoto] = useState(0);
    const [refrescos, setRefrescos] = useState(0);

    const [datos, setDatos] = useState({ id: null, espacio: null, error: '' });
    const [ocupacion, setOcupacion] = useState({ clave: null, reservas: [], error: false });
    const [horario, setHorario] = useState(null);

    useEffect(() => {
        let cancelado = false;

        obtenerEspacio(id)
            .then((respuesta) => {
                if (!cancelado) setDatos({ id, espacio: respuesta.data, error: '' });
            })
            .catch((err) => {
                if (!cancelado) setDatos({ id, espacio: null, error: err.message });
            });

        return () => {
            cancelado = true;
        };
    }, [id]);

    useEffect(() => {
        let cancelado = false;

        obtenerHorario()
            .then((respuesta) => {
                const datos = respuesta?.data ?? respuesta;
                if (!cancelado && datos?.semanal && datos?.especiales) setHorario(datos);
            })
            .catch(() => {
                // Sin horario el calendario usa las horas de siempre; el servidor valida al reservar
            });

        return () => {
            cancelado = true;
        };
    }, []);

    const claveOcupacion = `${id}|${mes.getTime()}|${refrescos}`;

    useEffect(() => {
        let cancelado = false;
        const hasta = sumarDias(mes, DIAS_VENTANA);

        obtenerOcupacion(id, mes.toISOString(), hasta.toISOString())
            .then((respuesta) => {
                if (cancelado) return;
                const reservas = respuesta.data.map((r) => ({ inicio: new Date(r.inicio), fin: new Date(r.fin) }));
                setOcupacion({ clave: claveOcupacion, reservas, error: false });
            })
            .catch(() => {
                if (!cancelado) setOcupacion({ clave: claveOcupacion, reservas: [], error: true });
            });

        return () => {
            cancelado = true;
        };
    }, [id, mes, claveOcupacion]);

    const cargandoEspacio = datos.id !== id;
    const ocupacionLista = ocupacion.clave === claveOcupacion;

    const cambiarMes = (delta) => {
        setMes(new Date(mes.getFullYear(), mes.getMonth() + delta, 1));
        setDia(null);
    };

    if (cargandoEspacio) {
        return <main className="contenido"><p>Cargando espacio...</p></main>;
    }

    if (datos.error) {
        return (
            <main className="contenido">
                <p role="alert">{datos.error}</p>
                <Link to="/">Volver a los espacios</Link>
            </main>
        );
    }

    const { espacio } = datos;
    const imagenActual = espacio.imagenes[indiceFoto];

    return (
        <main className="contenido detalle">
            <Link to="/" className="volver">
                <ChevronLeft size={18} aria-hidden="true" /> Volver a los espacios
            </Link>

            <div className="detalle-superior">
                <div className="galeria">
                    <div className="galeria-principal">
                        {imagenActual ? (
                            <img src={urlImagen(imagenActual.url)} alt={`${espacio.nombre}, foto ${indiceFoto + 1}`} />
                        ) : (
                            <div className="sin-foto">Sin fotos</div>
                        )}
                    </div>
                    {espacio.imagenes.length > 1 && (
                        <div className="galeria-miniaturas">
                            {espacio.imagenes.map((imagen, i) => (
                                <button
                                    key={imagen.url}
                                    type="button"
                                    className="galeria-miniatura"
                                    aria-current={i === indiceFoto}
                                    aria-label={`Ver foto ${i + 1} de ${espacio.imagenes.length}`}
                                    onClick={() => setIndiceFoto(i)}
                                >
                                    <img src={urlImagen(imagen.url)} alt="" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="detalle-info">
                    <span className={`etiqueta-tipo tono-${tonoDelTipo(espacio.tipo)}`}>
                        {etiquetaSingular(espacio.tipo)}
                    </span>
                    <h1>{espacio.nombre}</h1>
                    <p className="detalle-capacidad">
                        Para {espacio.capacidad} {espacio.capacidad === 1 ? 'persona' : 'personas'}
                    </p>
                    {espacio.descripcion && <p>{espacio.descripcion}</p>}

                    <h2 className="subtitulo">Facilidades</h2>
                    {espacio.facilidades.length === 0 ? (
                        <p>Este espacio todavía no tiene facilidades registradas.</p>
                    ) : (
                        <ul className="facilidades">
                            {espacio.facilidades.map((facilidad) => (
                                <li key={facilidad.id_facilidad}>
                                    <Check size={16} aria-hidden="true" />
                                    {facilidad.nombre}
                                </li>
                            ))}
                        </ul>
                    )}

                    <h2 className="subtitulo">Tarifas</h2>
                    <dl className="detalle-tarifas">
                        {espacio.permite_hora && (
                            <div>
                                <dt>Por hora</dt>
                                <dd>{formatearPrecio(espacio.precio_hora)}</dd>
                            </div>
                        )}
                        {espacio.permite_dia && (
                            <div>
                                <dt>Day pass</dt>
                                <dd>{formatearPrecio(espacio.precio_dia)}</dd>
                            </div>
                        )}
                    </dl>
                </div>
            </div>

            <section className="reserva">
                <h2>Disponibilidad y reserva</h2>
                <div className="reserva-columnas">
                    <div>
                        <Calendario
                            mes={mes}
                            hoy={inicioDelDia(ahora)}
                            reservas={ocupacion.reservas}
                            horario={horario}
                            cargando={!ocupacionLista}
                            seleccionado={dia}
                            puedeRetroceder={mes.getTime() > primerDiaDelMes(ahora).getTime()}
                            alSeleccionar={setDia}
                            alCambiarMes={cambiarMes}
                        />
                        {ocupacionLista && ocupacion.error && (
                            <p className="aviso" role="alert">
                                No pudimos cargar la disponibilidad. El sistema igual valida el horario al reservar.
                            </p>
                        )}
                    </div>

                    <div className="reserva-panel">
                        {espacio.estado === ESPACIO_ACTIVO ? (
                            <FormularioReserva
                                key={espacio.id_espacio}
                                espacio={espacio}
                                dia={dia}
                                reservas={ocupacion.reservas}
                                horario={horario}
                                ahora={ahora}
                                alCambiar={() => setRefrescos((n) => n + 1)}
                            />
                        ) : (
                            <p>Este espacio no está disponible por ahora.</p>
                        )}
                    </div>
                </div>
            </section>
        </main>
    );
}