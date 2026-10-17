import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { listarEspacios } from '../services/espacioService';
import EspacioCard from '../components/EspacioCard';
import Paginacion from '../components/Paginacion';

const LIMITE = 3;

export default function CatalogoPage() {
    const [params, setParams] = useSearchParams();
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

    const cargando = resultado.pagina !== pagina;

    const cambiarPagina = (nueva) => {
        setParams({ page: nueva });
        window.scrollTo({ top: 0 });
    };

    return (
        <main className="contenido">
            <div className="encabezado-catalogo">
                <h1>Espacios disponibles</h1>
                <p>Cada espacio indica si se renta por hora, por día o de las dos formas.</p>
            </div>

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
        </main>
    );
}