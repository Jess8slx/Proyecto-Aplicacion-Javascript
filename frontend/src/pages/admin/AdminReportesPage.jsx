import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import Metrica from '../../components/Metrica';
import RadarSemana from '../../components/RadarSemana';
import MapaCalor from '../../components/MapaCalor';
import { obtenerReporte } from '../../services/reporteService';
import { formatearPrecio } from '../../utils/precios';
import { etiquetaSingular, tonoDelTipo } from '../../utils/tipos';
import { Download } from 'lucide-react';
import { descargarCsv } from '../../utils/csv';
import { filasDelReporte } from '../../utils/reporteCsv';
import { fechaATexto, inicioDelDia, primerDiaDelMes, sumarDias } from '../../utils/fechas';

const PERIODOS = [
    { clave: '7d', texto: 'Últimos 7 días' },
    { clave: '30d', texto: 'Últimos 30 días' },
    { clave: '90d', texto: 'Últimos 90 días' },
    { clave: 'mes', texto: 'Este mes' },
    { clave: 'anterior', texto: 'Mes anterior' }
];

const entero = (valor) => Math.round(valor);
const horasTexto = (valor) => `${valor.toLocaleString('es-GT', { maximumFractionDigits: 1 })} h`;
const etiquetaReservas = (cantidad) => `${cantidad} ${cantidad === 1 ? 'reserva' : 'reservas'}`;


const fechaLarga = (fecha) =>
    fecha.toLocaleDateString('es-GT', { day: 'numeric', month: 'long', year: 'numeric' });

// Todos los periodos empiezan a medianoche local y terminan (sin incluir) a la medianoche siguiente
function rangoDelPeriodo(clave, hoy) {
    const inicioHoy = inicioDelDia(hoy);
    const manana = sumarDias(inicioHoy, 1);

    switch (clave) {
        case '7d':
            return { desde: sumarDias(inicioHoy, -6), hasta: manana };
        case '30d':
            return { desde: sumarDias(inicioHoy, -29), hasta: manana };
        case '90d':
            return { desde: sumarDias(inicioHoy, -89), hasta: manana };
        case 'anterior':
            return { desde: new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1), hasta: primerDiaDelMes(hoy) };
        default:
            return { desde: primerDiaDelMes(hoy), hasta: new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1) };
    }
}

export default function AdminReportesPage() {
    const { token, cerrarSesion } = useAuth();

    const [hoy] = useState(() => new Date());
    const [periodo, setPeriodo] = useState('30d');
    const [resultado, setResultado] = useState({ periodo: null, datos: null, error: '' });
    const [sesionVencida, setSesionVencida] = useState(false);
    const [descargado, setDescargado] = useState(null);

    const rango = rangoDelPeriodo(periodo, hoy);
    const cargando = resultado.periodo !== periodo;
    const datos = resultado.periodo === periodo ? resultado.datos : null;
    const error = resultado.periodo === periodo ? resultado.error : '';

    useEffect(() => {
        const { desde, hasta } = rangoDelPeriodo(periodo, hoy);
        let cancelado = false;

        obtenerReporte(desde.toISOString(), hasta.toISOString(), token)
            .then((respuesta) => {
                if (!cancelado) setResultado({ periodo, datos: respuesta.data, error: '' });
            })
            .catch((err) => {
                if (cancelado) return;
                if (err.status === 401) setSesionVencida(true);
                else setResultado({ periodo, datos: null, error: err.message });
            });

        return () => {
            cancelado = true;
        };
    }, [periodo, hoy, token]);

    useEffect(() => {
        if (sesionVencida) cerrarSesion();
    }, [sesionVencida, cerrarSesion]);

    const textoRango = `Del ${fechaLarga(rango.desde)} al ${fechaLarga(sumarDias(rango.hasta, -1))}`;
    const maximoReservas = datos ? Math.max(1, ...datos.populares.map((espacio) => espacio.reservas)) : 1;

    const descargar = () => {
        const ultimoDia = sumarDias(rango.hasta, -1);
        descargarCsv(
            `reporte-reservas_${fechaATexto(rango.desde)}_a_${fechaATexto(ultimoDia)}.csv`,
            filasDelReporte(datos, textoRango)
        );
        setDescargado(periodo);
    };

    return (
        <>
            <header className="admin-cabecera">
                <div>
                    <h1>Reportes</h1>
                    <p>Cómo se reparten las reservas en el tiempo y qué espacios se reservan más.</p>
                </div>
                <button type="button" className="boton boton-secundario" onClick={descargar} disabled={!datos}>
                    <Download size={18} aria-hidden="true" />
                    Descargar CSV
                </button>
            </header>

            <div className="admin-filtros reportes-periodos" role="group" aria-label="Periodo del reporte">
                {PERIODOS.map(({ clave, texto }) => (
                    <button
                        key={clave}
                        type="button"
                        className="filtro-tipo"
                        aria-pressed={periodo === clave}
                        onClick={() => setPeriodo(clave)}
                    >
                        {texto}
                    </button>
                ))}
            </div>
            <p className="reportes-rango">{textoRango}</p>
            {datos && descargado === periodo && <p className="mensaje-ok" role="status">Reporte descargado.</p>}

            {cargando && !sesionVencida && <p className="admin-estado" role="status">Preparando el reporte…</p>}

            {error && (
                <div className="admin-error" role="alert">
                    <p>{error}</p>
                </div>
            )}

            {datos && (
                <>
                    <section className="metricas" aria-label="Resumen del periodo">
                        <Metrica
                            titulo="Reservas confirmadas"
                            valor={datos.resumen.reservas}
                            formato={entero}
                            nota={`${datos.resumen.canceladas} canceladas, no se cuentan`}
                        />
                        <Metrica
                            titulo="Horas reservadas"
                            valor={datos.resumen.horas}
                            formato={horasTexto}
                            nota="Solo reservas por hora"
                        />
                        <Metrica
                            titulo="Day pass"
                            valor={datos.resumen.dayPasses}
                            formato={entero}
                            nota="Reservas de día completo"
                        />
                        <Metrica
                            titulo="Ingresos"
                            valor={datos.resumen.ingresos}
                            formato={formatearPrecio}
                            nota="De las reservas confirmadas"
                        />
                    </section>

                    {datos.resumen.reservas === 0 ? (
                        <section className="admin-panel">
                            <p className="aviso-suave">No hay reservas confirmadas en este periodo.</p>
                        </section>
                    ) : (
                        <>
                            <div className="reportes-graficas">
                                <section className="admin-panel">
                                    <h2>Reservas por día de la semana</h2>
                                    <RadarSemana datos={datos.porDiaSemana} />
                                </section>

                                <section className="admin-panel">
                                    <h2>Horas más reservadas</h2>
                                    <MapaCalor calor={datos.calor} />
                                </section>
                            </div>

                            <section className="admin-panel">
                                <h2>Espacios más populares</h2>
                                <ul className="barras" key={periodo}>
                                    {datos.populares.map((espacio, indice) => (
                                        <li
                                            key={espacio.id_espacio}
                                            className="barra-fila"
                                            style={{ '--retraso': `${indice * 70}ms` }}
                                        >
                                            <div className="barra-titulo">
                                                <span className="ranking-puesto">{indice + 1}</span>
                                                <span className="barra-nombre">{espacio.nombre}</span>
                                                <span className={`barra-tipo tono-${tonoDelTipo(espacio.tipo)}`}>
                                                    {etiquetaSingular(espacio.tipo)}
                                                </span>
                                            </div>

                                            <div
                                                className="barra-pista"
                                                role="img"
                                                aria-label={`${espacio.nombre}: ${etiquetaReservas(espacio.reservas)}`}
                                            >
                                                <div
                                                    className="barra-relleno"
                                                    style={{ width: `${(espacio.reservas / maximoReservas) * 100}%` }}
                                                />
                                            </div>

                                            <p className="barra-datos">
                                                <strong>{etiquetaReservas(espacio.reservas)}</strong>
                                                {' · '}{horasTexto(espacio.horas)}
                                                {' · '}{formatearPrecio(espacio.ingresos)}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        </>
                    )}
                </>
            )}
        </>
    );
}