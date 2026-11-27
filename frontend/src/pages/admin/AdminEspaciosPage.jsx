import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Building2, Plus, Users } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { listarEspaciosAdmin } from '../../services/espacioService';
import { urlImagen } from '../../services/api';
import { etiquetaSingular, tonoDelTipo } from '../../utils/tipos';

const ESTADO_ACTIVO = 1;
const FILTROS = [
    { clave: 'todos', texto: 'Todos' },
    { clave: 'activos', texto: 'Activos' },
    { clave: 'inactivos', texto: 'Inactivos' }
];

const quetzales = (valor) => `Q${Number(valor).toFixed(2)}`;
// Compara sin importar mayúsculas ni tildes
const normalizar = (texto) => texto.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

function precios(espacio) {
    const partes = [];
    if (espacio.permite_hora && espacio.precio_hora) partes.push(`${quetzales(espacio.precio_hora)} por hora`);
    if (espacio.permite_dia && espacio.precio_dia) partes.push(`${quetzales(espacio.precio_dia)} por día`);
    return partes.length ? partes.join(' · ') : 'Sin modalidades activas';
}

export default function AdminEspaciosPage() {
    const { token } = useAuth();
    const [estado, setEstado] = useState({ cargando: true, error: '' });
    const [intento, setIntento] = useState(0);
    const [espacios, setEspacios] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [filtro, setFiltro] = useState('todos');

    useEffect(() => {
        let activo = true;
        listarEspaciosAdmin(token)
            .then((respuesta) => {
                if (!activo) return;
                setEspacios(respuesta.data);
                setEstado({ cargando: false, error: '' });
            })
            .catch((error) => {
                if (activo) setEstado({ cargando: false, error: error.message });
            });
        return () => { activo = false; };
    }, [token, intento]);

    function reintentar() {
        setEstado({ cargando: true, error: '' });
        setIntento((n) => n + 1);
    }

    const cantidades = useMemo(() => ({
        todos: espacios.length,
        activos: espacios.filter((e) => e.estado === ESTADO_ACTIVO).length,
        inactivos: espacios.filter((e) => e.estado !== ESTADO_ACTIVO).length
    }), [espacios]);

    const visibles = useMemo(() => {
        const texto = normalizar(busqueda.trim());
        return espacios.filter((e) => {
            if (filtro === 'activos' && e.estado !== ESTADO_ACTIVO) return false;
            if (filtro === 'inactivos' && e.estado === ESTADO_ACTIVO) return false;
            return !texto || normalizar(e.nombre).includes(texto);
        });
    }, [espacios, busqueda, filtro]);

    return (
        <>
            <header className="admin-cabecera admin-cabecera-acciones">
                <div>
                    <h1>Espacios</h1>
                    <p>Crea y edita los espacios: fotos, precios, modalidades y facilidades.</p>
                </div>
                <Link to="/admin/espacios/nuevo" className="boton">
                    <Plus size={18} aria-hidden="true" />
                    Nuevo espacio
                </Link>
            </header>

            {estado.cargando && <p className="admin-estado" role="status">Cargando espacios…</p>}

            {estado.error && (
                <div className="admin-error" role="alert">
                    <p>No se pudieron cargar los espacios: {estado.error}</p>
                    <button type="button" className="boton boton-secundario boton-chico" onClick={reintentar}>
                        Reintentar
                    </button>
                </div>
            )}

            {!estado.cargando && !estado.error && espacios.length === 0 && (
                <section className="admin-panel">
                    <h2>Aún no hay espacios</h2>
                    <p className="aviso-suave">Crea el primero para que aparezca en el catálogo y se pueda reservar.</p>
                    <Link to="/admin/espacios/nuevo" className="boton">
                        <Plus size={18} aria-hidden="true" />
                        Crear espacio
                    </Link>
                </section>
            )}

            {!estado.cargando && !estado.error && espacios.length > 0 && (
                <>
                    <section className="admin-panel espacios-barra" aria-label="Filtros">
                        <input
                            type="text"
                            aria-label="Buscar espacio por nombre"
                            placeholder="Buscar por nombre"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                        <div className="admin-filtros">
                            {FILTROS.map(({ clave, texto }) => (
                                <button
                                    key={clave}
                                    type="button"
                                    className="filtro-tipo"
                                    aria-pressed={filtro === clave}
                                    onClick={() => setFiltro(clave)}
                                >
                                    {texto}
                                    <span className="filtro-tipo-cantidad">{cantidades[clave]}</span>
                                </button>
                            ))}
                        </div>
                    </section>

                    {visibles.length === 0 ? (
                        <p className="aviso-suave" role="status">Ningún espacio coincide con la búsqueda.</p>
                    ) : (
                        <ul className="espacio-admin-grid" key={`${filtro}-${busqueda}`}>
                            {visibles.map((espacio, indice) => {
                                const portada = espacio.imagenes[0];
                                const inactivo = espacio.estado !== ESTADO_ACTIVO;
                                return (
                                    <li
                                        key={espacio.id_espacio}
                                        className={`espacio-admin ${inactivo ? 'espacio-inactivo' : ''}`}
                                        style={{
                                            '--tono': `var(--${tonoDelTipo(espacio.tipo)})`,
                                            '--retraso': `${Math.min(indice, 8) * 50}ms`
                                        }}
                                    >
                                        <div className="espacio-admin-foto">
                                            {portada
                                                ? <img src={urlImagen(portada.url)} alt={`Foto de ${espacio.nombre}`} loading="lazy" />
                                                : <Building2 size={40} aria-hidden="true" />}
                                            {inactivo && <span className="espacio-admin-estado">Inactivo</span>}
                                        </div>

                                        <div className="espacio-admin-cuerpo">
                                            <h2>{espacio.nombre}</h2>
                                            <span className="barra-tipo">{etiquetaSingular(espacio.tipo)}</span>
                                            <p className="espacio-admin-meta">
                                                <span>
                                                    <Users size={16} aria-hidden="true" />
                                                    Hasta {espacio.capacidad} personas
                                                </span>
                                            </p>
                                            <p className="espacio-admin-precios">{precios(espacio)}</p>

                                            <div className="espacio-admin-pie">
                                                <small>
                                                    {espacio.facilidades.length} facilidades · {espacio.imagenes.length} fotos
                                                </small>
                                                <Link
                                                    to={`/admin/espacios/${espacio.id_espacio}`}
                                                    className="boton boton-secundario boton-chico"
                                                >
                                                    Editar
                                                </Link>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </>
            )}
        </>
    );
}