import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import {
    crearFacilidad,
    eliminarFacilidad,
    listarFacilidades,
    renombrarFacilidad
} from '../../services/facilidadService';

const ordenar = (lista) => [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

const textoEspacios = (cantidad) => `${cantidad} ${cantidad === 1 ? 'espacio' : 'espacios'}`;

function EditarNombre({ inicial, ocupado, alGuardar, alCancelar }) {
    const [nombre, setNombre] = useState(inicial);

    const enviar = (evento) => {
        evento.preventDefault();
        alGuardar(nombre);
    };

    return (
        <form className="faci-edicion" onSubmit={enviar}>
            <input
                type="text"
                aria-label="Nuevo nombre"
                value={nombre}
                maxLength={60}
                autoFocus
                onChange={(e) => setNombre(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && alCancelar()}
            />
            <button type="submit" className="boton boton-chico" disabled={ocupado || !nombre.trim()}>
                Guardar
            </button>
            <button type="button" className="boton boton-secundario boton-chico" onClick={alCancelar} disabled={ocupado}>
                Cancelar
            </button>
        </form>
    );
}

function FilaFacilidad({ facilidad, enEdicion, enConfirmacion, ocupado, alEditar, alGuardar, alCancelar, alPedirBorrado, alBorrar }) {
    const { nombre, usos } = facilidad;

    return (
        <li className="faci-fila">
            {enEdicion ? (
                <EditarNombre inicial={nombre} ocupado={ocupado} alGuardar={alGuardar} alCancelar={alCancelar} />
            ) : (
                <>
                    <div className="faci-datos">
                        <span className="faci-nombre">{nombre}</span>
                        <span className={usos === 0 ? 'faci-usos faci-sin-uso' : 'faci-usos'}>
                            {usos === 0 ? 'Sin uso' : `En ${textoEspacios(usos)}`}
                        </span>
                    </div>
                    <div className="faci-acciones">
                        <button type="button" className="boton boton-secundario boton-chico" onClick={alEditar} disabled={ocupado}>
                            Renombrar
                        </button>
                        <button type="button" className="boton boton-secundario boton-chico" onClick={alPedirBorrado} disabled={ocupado}>
                            Eliminar
                        </button>
                    </div>
                </>
            )}

            {enConfirmacion && (
                <div className="fila-confirmar">
                    <p>
                        {usos > 0
                            ? `«${nombre}» está asignada a ${textoEspacios(usos)}. Si la eliminás, se quitará de todos ellos.`
                            : `¿Eliminar «${nombre}»?`}
                    </p>
                    <button type="button" className="boton boton-peligro boton-chico" onClick={alBorrar} disabled={ocupado}>
                        {ocupado ? 'Eliminando...' : 'Sí, eliminar'}
                    </button>
                    <button type="button" className="boton boton-secundario boton-chico" onClick={alCancelar} disabled={ocupado}>
                        Conservar
                    </button>
                </div>
            )}
        </li>
    );
}

export default function AdminFacilidadesPage() {
    const { token, cerrarSesion } = useAuth();
    const [carga, setCarga] = useState({ cargado: false, error: '' });
    const [facilidades, setFacilidades] = useState([]);
    const [nuevo, setNuevo] = useState('');
    const [editando, setEditando] = useState(null);
    const [confirmando, setConfirmando] = useState(null);
    const [ocupado, setOcupado] = useState(false);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    useEffect(() => {
        let cancelado = false;

        listarFacilidades()
            .then((respuesta) => {
                if (cancelado) return;
                setFacilidades(ordenar(respuesta.data));
                setCarga({ cargado: true, error: '' });
            })
            .catch((err) => {
                if (!cancelado) setCarga({ cargado: true, error: err.message });
            });

        return () => {
            cancelado = true;
        };
    }, []);

    // Envuelve cada acción: limpia avisos, bloquea botones y traduce el error
    const intentar = async (accion) => {
        setError('');
        setMensaje('');
        setOcupado(true);
        try {
            await accion();
        } catch (err) {
            if (err.status === 401) cerrarSesion();
            else setError(err.message);
        } finally {
            setOcupado(false);
        }
    };

    const agregar = (evento) => {
        evento.preventDefault();
        intentar(async () => {
            const respuesta = await crearFacilidad(nuevo, token);
            const creada = { ...respuesta.data, usos: respuesta.data.usos ?? 0 };
            setFacilidades((actuales) => ordenar([...actuales, creada]));
            setNuevo('');
            setMensaje(`Se agregó «${creada.nombre}».`);
        });
    };

    const renombrar = (id, nombre) =>
        intentar(async () => {
            const respuesta = await renombrarFacilidad(id, nombre, token);
            setFacilidades((actuales) =>
                ordenar(actuales.map((f) => (f.id_facilidad === id ? { ...f, nombre: respuesta.data.nombre } : f)))
            );
            setEditando(null);
            setMensaje('Nombre actualizado.');
        });

    const eliminar = (facilidad) =>
        intentar(async () => {
            await eliminarFacilidad(facilidad.id_facilidad, facilidad.usos > 0, token);
            setFacilidades((actuales) => actuales.filter((f) => f.id_facilidad !== facilidad.id_facilidad));
            setConfirmando(null);
            setMensaje(`Se eliminó «${facilidad.nombre}».`);
        });

    const empezarEdicion = (id) => {
        setError('');
        setMensaje('');
        setConfirmando(null);
        setEditando(id);
    };

    const empezarBorrado = (id) => {
        setError('');
        setMensaje('');
        setEditando(null);
        setConfirmando(id);
    };

    const cancelar = () => {
        setEditando(null);
        setConfirmando(null);
    };

    return (
        <>
            <header className="admin-cabecera">
                <div>
                    <h1>Facilidades</h1>
                    <p>El catálogo que se ofrece al crear espacios y al filtrar la búsqueda.</p>
                </div>
            </header>

            <section className="admin-panel">
                <h2>Agregar facilidad</h2>
                <form className="faci-nueva" onSubmit={agregar}>
                    <label htmlFor="nueva-facilidad" className="solo-lectores">Nombre de la facilidad</label>
                    <input
                        id="nueva-facilidad"
                        type="text"
                        placeholder="Ej. Cañonera, WiFi, Pizarra"
                        maxLength={60}
                        value={nuevo}
                        onChange={(e) => setNuevo(e.target.value)}
                    />
                    <button type="submit" className="boton" disabled={ocupado || !nuevo.trim()}>
                        Agregar
                    </button>
                </form>
                {mensaje && <p className="mensaje-ok" role="status">{mensaje}</p>}
                {error && <p role="alert" className="admin-error">{error}</p>}
            </section>

            <section className="admin-panel">
                <h2>Catálogo{carga.cargado && !carga.error && ` (${facilidades.length})`}</h2>

                {!carga.cargado && <p>Cargando facilidades...</p>}
                {carga.error && <p role="alert">{carga.error}</p>}
                {carga.cargado && !carga.error && facilidades.length === 0 && (
                    <p>Todavía no hay facilidades. Agrega la primera arriba.</p>
                )}

                <ul className="faci-lista">
                    {facilidades.map((facilidad) => (
                        <FilaFacilidad
                            key={facilidad.id_facilidad}
                            facilidad={facilidad}
                            enEdicion={editando === facilidad.id_facilidad}
                            enConfirmacion={confirmando === facilidad.id_facilidad}
                            ocupado={ocupado}
                            alEditar={() => empezarEdicion(facilidad.id_facilidad)}
                            alGuardar={(nombre) => renombrar(facilidad.id_facilidad, nombre)}
                            alCancelar={cancelar}
                            alPedirBorrado={() => empezarBorrado(facilidad.id_facilidad)}
                            alBorrar={() => eliminar(facilidad)}
                        />
                    ))}
                </ul>
            </section>
        </>
    );
}