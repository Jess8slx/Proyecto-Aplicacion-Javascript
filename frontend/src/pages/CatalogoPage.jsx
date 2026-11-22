import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { listarEspacios } from '../services/espacioService';
import { listarFacilidades } from '../services/facilidadService';
import CarruselEspacios from '../components/CarruselEspacios';
import FacilidadesSeccion from '../components/FacilidadesSeccion';
import FiltrosEspacios from '../components/FiltrosEspacios';
import Modalidades from '../components/Modalidades';
import PreguntasFrecuentes from '../components/PreguntasFrecuentes';
import QueOfrecemos from '../components/QueOfrecemos';
import Seccion from '../components/Seccion';
import SubNav from '../components/SubNav';
import { useSeccionActiva } from '../hooks/useSeccionActiva';
import { contarFiltros, filtrosAParams, leerFiltros } from '../utils/filtros';
import { IDS_SECCIONES } from '../utils/secciones';
import { TIPOS } from '../utils/tipos';

const LIMITE = 4;

export default function CatalogoPage() {
    const [params, setParams] = useSearchParams();
    const { hash } = useLocation();
    const seccionActiva = useSeccionActiva(IDS_SECCIONES);

    const consulta = params.toString();
    const filtros = leerFiltros(params);
    const claveFiltros = filtrosAParams(filtros).toString();
    const hayFiltros = contarFiltros(filtros) > 0;
    const pagina = Math.max(parseInt(params.get('page')) || 1, 1);

    // paginas guarda cada grupo ya cargado: { 1: [...], 2: [...] }
    const [estado, setEstado] = useState({ clave: null, paginas: {}, meta: null, error: '' });
    const [catalogo, setCatalogo] = useState([]);

    useEffect(() => {
        let cancelado = false;
        const actuales = new URLSearchParams(consulta);
        const filtrosActuales = leerFiltros(actuales);
        const clave = filtrosAParams(filtrosActuales).toString();
        const numero = Math.max(parseInt(actuales.get('page')) || 1, 1);

        const traer = (n) =>
            listarEspacios(n, LIMITE, filtrosActuales).then((respuesta) => {
                if (!cancelado) {
                    setEstado((previo) => ({
                        clave,
                        paginas: { ...(previo.clave === clave ? previo.paginas : {}), [n]: respuesta.data },
                        meta: respuesta.meta,
                        error: ''
                    }));
                }
                return respuesta;
            });

        traer(numero)
            .then((respuesta) => {
                // Deja listo el siguiente grupo para que el deslizamiento no espere al servidor
                if (!cancelado && numero < respuesta.meta.totalPages) traer(numero + 1).catch(() => { });
            })
            .catch((err) => {
                if (!cancelado) setEstado({ clave, paginas: {}, meta: null, error: err.message });
            });

        return () => {
            cancelado = true;
        };
    }, [consulta]);

    useEffect(() => {
        let cancelado = false;

        listarFacilidades()
            .then((respuesta) => {
                if (!cancelado) setCatalogo(respuesta.data);
            })
            .catch(() => { });

        return () => {
            cancelado = true;
        };
    }, []);

    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    }, [hash]);

    const buscando = estado.clave !== claveFiltros;
    const total = estado.meta?.total ?? 0;

    const aplicarFiltros = (nuevos) => {
        setParams(filtrosAParams(nuevos));
        document.getElementById('listado')?.scrollIntoView();
    };

    const limpiarFiltros = () => setParams({});

    const cambiarPagina = (nueva) => {
        const siguientes = new URLSearchParams(params);
        siguientes.set('page', nueva);
        setParams(siguientes);
    };

    let resumen = 'Buscando espacios...';
    if (!buscando) {
        resumen = estado.error
            ? ''
            : `${total} ${total === 1 ? 'espacio' : 'espacios'}${hayFiltros ? ' con esos filtros' : ''}`;
    }

    return (
        <main>
            <section className="hero">
                <div className="hero-interior">
                    <div>
                        <h1>Reserva un lugar para trabajar</h1>
                        <p className="hero-subtitulo">Oficinas, salas y áreas comunes, por hora o por día.</p>
                        <div className="hero-acciones">
                            <a href="#espacios" className="boton boton-grande">
                                Ver espacios <ArrowRight size={18} aria-hidden="true" />
                            </a>
                            <a href="#modalidades" className="boton boton-grande boton-secundario">Cómo funciona</a>
                        </div>
                    </div>
                    <div className="hero-tarjeta">
                        <h2>Escoge según como trabajas</h2>
                        <ul className="tipos">
                            {TIPOS.map((tipo) => (
                                <li key={tipo.clave} className={`tono-${tipo.tono}`}>
                                    <span className="muestra" aria-hidden="true" />
                                    {tipo.plural}
                                </li>
                            ))}
                        </ul>
                        <p className="portada-nota">El color de cada tarjeta indica el tipo de espacio.</p>
                    </div>
                </div>
            </section>

            <SubNav activa={seccionActiva} />

            <QueOfrecemos />

            <Seccion
                id="espacios"
                numero="02"
                etiqueta="Espacios"
                titulo="Espacios disponibles"
                descripcion="Encuentra el que se ajuste a tu equipo, tu presupuesto y tu calendario."
                variante="suave"
            >
                <FiltrosEspacios
                    key={claveFiltros}
                    resumen={resumen}
                    aplicados={filtros}
                    facilidades={catalogo}
                    alAplicar={aplicarFiltros}
                    alLimpiar={limpiarFiltros}
                />

                {!buscando && estado.error && <p role="alert">{estado.error}</p>}

                {!buscando && !estado.error && total === 0 && (
                    <div className="catalogo-vacio">
                        <p>
                            {hayFiltros
                                ? 'Ningún espacio cumple con esos filtros. Prueba con otro período o quita alguna facilidad.'
                                : 'Todavía no hay espacios publicados.'}
                        </p>
                        {hayFiltros && (
                            <button type="button" className="boton boton-secundario" onClick={limpiarFiltros}>
                                Limpiar filtros
                            </button>
                        )}
                    </div>
                )}

                {!buscando && !estado.error && total > 0 && (
                    <CarruselEspacios
                        paginas={estado.paginas}
                        totalPaginas={estado.meta.totalPages}
                        pagina={pagina}
                        alCambiar={cambiarPagina}
                    />
                )}
            </Seccion>

            <Modalidades />
            <FacilidadesSeccion facilidades={catalogo} />
            <PreguntasFrecuentes />
        </main>
    );
}