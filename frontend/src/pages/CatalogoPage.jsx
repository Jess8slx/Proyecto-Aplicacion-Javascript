import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { listarEspacios } from '../services/espacioService';
import EspacioCard from '../components/EspacioCard';
import Paginacion from '../components/Paginacion';
import QueOfrecemos from '../components/QueOfrecemos';
import { TIPOS } from '../utils/tipos';

const LIMITE = 3;

export default function CatalogoPage() {
    const [params, setParams] = useSearchParams();
    const { hash } = useLocation();
    const pagina = Math.max(parseInt(params.get('page')) || 1, 1);

    const [resultado, setResultado] = useState({ pagina: null, espacios: [], meta: null, error: '' });

    useEffect(() => {
        let cancelado = false;

        listarEspacios(pagina, LIMITE)
            .then((respuesta) => {
                if (!cancelado) {
                    setResultado({ pagina, espacios: respuesta.data, meta: respuesta.meta, error: '' });
                }
            })
            .catch((err) => {
                if (!cancelado) {
                    setResultado({ pagina, espacios: [], meta: null, error: err.message });
                }
            });

        return () => {
            cancelado = true;
        };
    }, [pagina]);

    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    }, [hash]);

    const cargando = resultado.pagina !== pagina;

    const cambiarPagina = (nueva) => {
        setParams({ page: nueva });
        document.getElementById('espacios')?.scrollIntoView();
    };

    return (
        <main className="contenido">
            <section className="portada">
                <div>
                    <h1>Reservá un lugar para trabajar</h1>
                    <p className="portada-subtitulo">Oficinas, salas y áreas comunes, por hora o por día.</p>
                    <a href="#espacios" className="boton">Ver espacios</a>
                </div>
                <div>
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
            </section>

            <section id="espacios" className="seccion-espacios">
                <h2>Espacios disponibles</h2>

                {cargando && <p>Cargando espacios...</p>}
                {!cargando && resultado.error && <p role="alert">{resultado.error}</p>}
                {!cargando && !resultado.error && resultado.espacios.length === 0 && (
                    <p>No hay espacios en esta página. <Link to="/">Volver al inicio del catálogo</Link></p>
                )}

                {!cargando && resultado.espacios.length > 0 && (
                    <>
                        <div className="rejilla">
                            {resultado.espacios.map((espacio) => (
                                <EspacioCard key={espacio.id_espacio} espacio={espacio} />
                            ))}
                        </div>
                        <Paginacion
                            pagina={resultado.meta.page}
                            totalPaginas={resultado.meta.totalPages}
                            alCambiar={cambiarPagina}
                        />
                    </>
                )}
            </section>

            <QueOfrecemos />
        </main>
    );
}