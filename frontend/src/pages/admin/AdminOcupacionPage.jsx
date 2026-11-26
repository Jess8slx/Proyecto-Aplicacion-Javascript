import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import { useNumeroAnimado } from '../../hooks/useNumeroAnimado';
import { obtenerEstadisticas } from '../../services/reservaService';
import { mesATexto, rangoMesUTC } from '../../utils/fechas';
import { formatearPrecio } from '../../utils/precios';
import { TIPOS, etiquetaPlural, etiquetaSingular, tonoDelTipo } from '../../utils/tipos';

const ESPACIO_ACTIVO = 1;

const porcentaje = (valor) => `${valor.toLocaleString('es-GT', { maximumFractionDigits: 1 })} %`;
const horasTexto = (valor) => `${valor.toLocaleString('es-GT', { maximumFractionDigits: 1 })} h`;
const entero = (valor) => Math.round(valor);

const posicionDelTipo = (clave) => {
    const indice = TIPOS.findIndex((tipo) => tipo.clave === clave);
    return indice === -1 ? TIPOS.length : indice;
};

// Todos los espacios comparten el mismo período, así que la ocupación general
// es el promedio de la ocupación de cada espacio
function resumir(lista) {
    const suma = (campo) => lista.reduce((total, espacio) => total + espacio[campo], 0);
    return {
        reservas: suma('reservas'),
        canceladas: suma('canceladas'),
        ingresos: suma('ingresos'),
        ocupacion: lista.length === 0 ? 0 : suma('ocupacion') / lista.length
    };
}

function Metrica({ titulo, valor, formato, nota }) {
    const mostrado = useNumeroAnimado(valor);

    return (
        <div className="metrica">
            <p className="metrica-titulo">{titulo}</p>
            <p className="metrica-valor">{formato(mostrado)}</p>
            <p className="metrica-nota">{nota}</p>
        </div>
    );
}

export default function AdminOcupacionPage() {
    const { token, cerrarSesion } = useAuth();
    const [mes, setMes] = useState(() => mesATexto(new Date()));
    const [tipo, setTipo] = useState('todos');
    const [resultado, setResultado] = useState({ mes: null, datos: null, error: '', sesionVencida: false });

    const valido = Boolean(rangoMesUTC(mes));
    const cargando = valido && resultado.mes !== mes;
    const datos = resultado.mes === mes ? resultado.datos : null;

    useEffect(() => {
        const rango = rangoMesUTC(mes);
        if (!rango) return;

        let cancelado = false;

        obtenerEstadisticas(rango.desde, rango.hasta, token)
            .then((respuesta) => {
                if (!cancelado) setResultado({ mes, datos: respuesta.data, error: '', sesionVencida: false });
            })
            .catch((err) => {
                if (cancelado) return;
                const vencida = err.status === 401;
                setResultado({ mes, datos: null, error: vencida ? '' : err.message, sesionVencida: vencida });
            });

        return () => {
            cancelado = true;
        };
    }, [mes, token]);

    useEffect(() => {
        if (resultado.sesionVencida) cerrarSesion();
    }, [resultado.sesionVencida, cerrarSesion]);

    const resultadoActual = resultado.mes === mes ? resultado : null;

    // Todo lo que sigue se deriva de "datos" y "tipo": no hay más estado que guardar
    const tiposPresentes = datos
        ? [...new Set(datos.espacios.map((espacio) => espacio.tipo))].sort((a, b) => posicionDelTipo(a) - posicionDelTipo(b))
        : [];
    const tipoActivo = tiposPresentes.includes(tipo) ? tipo : 'todos';
    const visibles = datos
        ? datos.espacios.filter((espacio) => tipoActivo === 'todos' || espacio.tipo === tipoActivo)
        : [];
    const resumen = resumir(visibles);
    const cantidadTexto = `${visibles.length} ${visibles.length === 1 ? 'espacio' : 'espacios'}`;

    return (
        <>
            <header className="admin-cabecera">
                <div>
                    <h1>Ocupación</h1>
                    <p>Cómo se usan los espacios durante el mes elegido.</p>
                </div>
                <label className="admin-periodo">
                    Mes
                    <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
                </label>
            </header>

            {!valido && <p>Elegí un mes para ver las estadísticas.</p>}
            {cargando && <p>Calculando estadísticas...</p>}
            {resultadoActual?.error && <p role="alert">{resultadoActual.error}</p>}

            {datos && (
                <>
                    <div className="admin-filtros" role="group" aria-label="Filtrar por tipo de espacio">
                        <button
                            type="button"
                            className="filtro-tipo"
                            aria-pressed={tipoActivo === 'todos'}
                            onClick={() => setTipo('todos')}
                        >
                            Todos
                            <span className="filtro-tipo-cantidad">{datos.espacios.length}</span>
                        </button>

                        {tiposPresentes.map((clave) => (
                            <button
                                key={clave}
                                type="button"
                                className={`filtro-tipo tono-${tonoDelTipo(clave)}`}
                                aria-pressed={tipoActivo === clave}
                                onClick={() => setTipo(clave)}
                            >
                                <span className="muestra" aria-hidden="true" />
                                {etiquetaPlural(clave)}
                                <span className="filtro-tipo-cantidad">
                                    {datos.espacios.filter((espacio) => espacio.tipo === clave).length}
                                </span>
                            </button>
                        ))}
                    </div>

                    <section className="metricas" aria-label="Resumen del mes">
                        <Metrica
                            titulo="Ocupación general"
                            valor={resumen.ocupacion}
                            formato={porcentaje}
                            nota={`Promedio de ${cantidadTexto}`}
                        />
                        <Metrica
                            titulo="Reservas confirmadas"
                            valor={resumen.reservas}
                            formato={entero}
                            nota="Que tocan este mes"
                        />
                        <Metrica
                            titulo="Reservas canceladas"
                            valor={resumen.canceladas}
                            formato={entero}
                            nota="No cuentan en la ocupación"
                        />
                        <Metrica
                            titulo="Ingresos"
                            valor={resumen.ingresos}
                            formato={formatearPrecio}
                            nota="De las reservas confirmadas"
                        />
                    </section>

                    <section className="admin-panel">
                        <h2>
                            {tipoActivo === 'todos' ? 'Ocupación por espacio' : `Ocupación: ${etiquetaPlural(tipoActivo)}`}
                        </h2>

                        {visibles.length === 0 ? (
                            <p>Todavía no hay espacios registrados.</p>
                        ) : (
                            <ul className="barras" key={tipoActivo}>
                                {visibles.map((espacio, indice) => {
                                    const activo = espacio.estado === ESPACIO_ACTIVO;
                                    return (
                                        <li
                                            key={espacio.id_espacio}
                                            className={activo ? 'barra-fila' : 'barra-fila barra-inactiva'}
                                            style={{ '--retraso': `${indice * 70}ms` }}
                                        >
                                            <div className="barra-titulo">
                                                <span className="barra-nombre">{espacio.nombre}</span>
                                                <span className={`barra-tipo tono-${tonoDelTipo(espacio.tipo)}`}>
                                                    {etiquetaSingular(espacio.tipo)}
                                                </span>
                                                {!activo && <span className="barra-estado">Inactivo</span>}
                                            </div>

                                            <div
                                                className="barra-pista"
                                                role="img"
                                                aria-label={`Ocupación de ${espacio.nombre}: ${porcentaje(espacio.ocupacion)}`}
                                            >
                                                <div className="barra-relleno" style={{ width: `${Math.min(espacio.ocupacion, 100)}%` }} />
                                            </div>

                                            <p className="barra-datos">
                                                <strong>{porcentaje(espacio.ocupacion)}</strong>
                                                {' · '}{espacio.reservas} {espacio.reservas === 1 ? 'reserva' : 'reservas'}
                                                {' · '}{horasTexto(espacio.horas)}
                                                {' · '}{formatearPrecio(espacio.ingresos)}
                                            </p>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        <p className="admin-nota">
                            La ocupación se calcula sobre las 24 horas de cada día, porque los horarios de apertura
                            de cada espacio todavía no están conectados al sistema.
                        </p>
                    </section>
                </>
            )}
        </>
    );
}