import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { Check, ChevronLeft, ImagePlus, Save, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import {
    actualizarEspacio, asignarFacilidadesEspacio, crearEspacio,
    eliminarImagenEspacio, obtenerEspacio, subirImagenes
} from '../../services/espacioService';
import { listarFacilidades } from '../../services/facilidadService';
import { urlImagen } from '../../services/api';
import { TIPOS, etiquetaSingular } from '../../utils/tipos';

const ESTADO_ACTIVO = 1;
const ESTADO_INACTIVO = 2;
const MAX_FOTOS = 5;
const MAX_BYTES = 5 * 1024 * 1024;
const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];

const VACIO = {
    nombre: '',
    tipo: TIPOS[0].clave,
    descripcion: '',
    capacidad: '',
    estado: ESTADO_ACTIVO,
    permite_hora: true,
    precio_hora: '',
    permite_dia: false,
    precio_dia: ''
};

function aFormulario(espacio) {
    return {
        nombre: espacio.nombre,
        tipo: espacio.tipo,
        descripcion: espacio.descripcion ?? '',
        capacidad: String(espacio.capacidad),
        estado: espacio.estado,
        permite_hora: espacio.permite_hora,
        precio_hora: espacio.precio_hora ?? '',
        permite_dia: espacio.permite_dia,
        precio_dia: espacio.precio_dia ?? ''
    };
}

// Mismas reglas que el backend, para avisar antes de enviar
function validar(f) {
    const errores = {};
    if (!f.nombre.trim()) errores.nombre = 'Escribe un nombre';
    const capacidad = Number(f.capacidad);
    if (!Number.isInteger(capacidad) || capacidad < 1) {
        errores.capacidad = 'La capacidad debe ser un número entero mayor a 0';
    }
    if (!f.permite_hora && !f.permite_dia) {
        errores.modalidades = 'Activa al menos una modalidad (por hora o day pass)';
    }
    if (f.permite_hora && !(Number(f.precio_hora) > 0)) {
        errores.precio_hora = 'El precio por hora debe ser mayor a 0';
    }
    if (f.permite_dia && !(Number(f.precio_dia) > 0)) {
        errores.precio_dia = 'El precio por día debe ser mayor a 0';
    }
    return errores;
}

// "key" reinicia todo el formulario al pasar de "nuevo" a la edición del espacio recién creado
export default function AdminEspacioFormPage() {
    const { id } = useParams();
    return <FormularioEspacio key={id ?? 'nuevo'} id={id} />;
}

function Tarifa({ titulo, ayuda, activa, onActiva, precio, onPrecio, error }) {
    return (
        <div className="tarifa-fila">
            <button
                type="button"
                role="switch"
                aria-checked={activa}
                aria-label={`${titulo}: ${activa ? 'activa' : 'desactivada'}`}
                className="interruptor"
                onClick={() => onActiva(!activa)}
            >
                <span />
            </button>
            <div>
                <p className="tarifa-nombre">{titulo}</p>
                <p className="campo-ayuda">{ayuda}</p>
            </div>
            <label className="campo">
                <span className="solo-lectores">Precio: {titulo}</span>
                <span className="campo-precio">
                    <span aria-hidden="true">Q</span>
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={precio}
                        disabled={!activa}
                        aria-invalid={Boolean(error)}
                        onChange={(e) => onPrecio(e.target.value)}
                    />
                </span>
            </label>
            {error && <p className="campo-error" role="alert">{error}</p>}
        </div>
    );
}

function FormularioEspacio({ id }) {
    const esNuevo = !id;
    const { token } = useAuth();
    const navigate = useNavigate();
    const { state } = useLocation();

    const [cargando, setCargando] = useState(!esNuevo);
    const [errorCarga, setErrorCarga] = useState('');
    const [intento, setIntento] = useState(0);
    const [form, setForm] = useState(VACIO);
    const [imagenes, setImagenes] = useState([]);   // fotos ya guardadas (edición)
    const [pendientes, setPendientes] = useState([]); // fotos por subir (creación)
    const [catalogo, setCatalogo] = useState([]);
    const [errorCatalogo, setErrorCatalogo] = useState('');
    const [seleccionadas, setSeleccionadas] = useState([]);
    const [intentado, setIntentado] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [subiendo, setSubiendo] = useState(false);
    const [aviso, setAviso] = useState(state?.aviso ? { tipo: 'ok', texto: state.aviso } : null);
    const [erroresFotos, setErroresFotos] = useState([]);
    const [arrastrando, setArrastrando] = useState(false);
    const [porQuitar, setPorQuitar] = useState(null);
    const pendientesRef = useRef([]);

    // Catálogo de facilidades
    useEffect(() => {
        let activo = true;
        listarFacilidades()
            .then((respuesta) => { if (activo) setCatalogo(respuesta.data ?? respuesta); })
            .catch((error) => { if (activo) setErrorCatalogo(error.message); });
        return () => { activo = false; };
    }, []);

    // Datos del espacio (solo al editar)
    useEffect(() => {
        if (esNuevo) return undefined;
        let activo = true;
        obtenerEspacio(id)
            .then((respuesta) => {
                if (!activo) return;
                const espacio = respuesta.data;
                setForm(aFormulario(espacio));
                setImagenes(espacio.imagenes);
                setSeleccionadas(espacio.facilidades.map((f) => f.id_facilidad));
                setCargando(false);
            })
            .catch((error) => {
                if (!activo) return;
                setErrorCarga(error.message);
                setCargando(false);
            });
        return () => { activo = false; };
    }, [id, esNuevo, intento]);

    // Libera las vistas previas al salir de la pantalla
    useEffect(() => { pendientesRef.current = pendientes; }, [pendientes]);
    useEffect(() => () => {
        pendientesRef.current.forEach((p) => URL.revokeObjectURL(p.vista));
    }, []);

    function reintentar() {
        setErrorCarga('');
        setCargando(true);
        setIntento((n) => n + 1);
    }

    const cambiar = (campo, valor) => setForm((actual) => ({ ...actual, [campo]: valor }));
    const alternarFacilidad = (idFacilidad) => setSeleccionadas((actual) => (
        actual.includes(idFacilidad) ? actual.filter((x) => x !== idFacilidad) : [...actual, idFacilidad]
    ));

    const totalFotos = imagenes.length + pendientes.length;
    const lleno = totalFotos >= MAX_FOTOS;

    async function agregarArchivos(lista) {
        const problemas = [];
        const validos = [];
        for (const archivo of lista) {
            if (!TIPOS_FOTO.includes(archivo.type)) problemas.push(`${archivo.name}: solo se aceptan JPG, PNG o WEBP`);
            else if (archivo.size > MAX_BYTES) problemas.push(`${archivo.name}: supera los 5 MB`);
            else validos.push(archivo);
        }
        const cupo = Math.max(MAX_FOTOS - totalFotos, 0);
        if (validos.length > cupo) problemas.push(`Solo caben ${cupo} foto(s) más (máximo ${MAX_FOTOS})`);
        const aceptados = validos.slice(0, cupo);
        setErroresFotos(problemas);
        if (!aceptados.length) return;

        // Al crear, las fotos se envían junto con el formulario
        if (esNuevo) {
            setPendientes((actual) => [
                ...actual,
                ...aceptados.map((archivo) => ({ archivo, vista: URL.createObjectURL(archivo) }))
            ]);
            return;
        }

        // Al editar, se suben de inmediato
        setSubiendo(true);
        try {
            const formulario = new FormData();
            aceptados.forEach((archivo) => formulario.append('imagenes', archivo));
            const respuesta = await subirImagenes(id, formulario, token);
            setImagenes(respuesta.data.imagenes);
        } catch (error) {
            setErroresFotos([error.message]);
        } finally {
            setSubiendo(false);
        }
    }

    function quitarPendiente(indice) {
        URL.revokeObjectURL(pendientes[indice].vista);
        setPendientes((actual) => actual.filter((_, i) => i !== indice));
    }

    async function quitarImagen(idImagen) {
        setSubiendo(true);
        setPorQuitar(null);
        try {
            await eliminarImagenEspacio(id, idImagen, token);
            setImagenes((actual) => actual.filter((imagen) => imagen.id_imagen !== idImagen));
            setErroresFotos([]);
        } catch (error) {
            setErroresFotos([error.message]);
        } finally {
            setSubiendo(false);
        }
    }

    const errores = validar(form);
    const hayErrores = Object.keys(errores).length > 0;

    async function enviar(evento) {
        evento.preventDefault();
        setIntentado(true);
        setAviso(null);
        if (hayErrores) {
            // Espera a que se dibujen los errores y lleva la vista al primero
            requestAnimationFrame(() => {
                const primero = document.querySelector('.form-espacio [aria-invalid="true"]')
                    ?? document.querySelector('.form-espacio .campo-error');
                primero?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                if (primero?.matches('input, select, textarea')) primero.focus({ preventScroll: true });
            });
            return;
        }

        setGuardando(true);
        try {
            if (esNuevo) {
                const formulario = new FormData();
                formulario.append('nombre', form.nombre.trim());
                formulario.append('tipo', form.tipo);
                if (form.descripcion.trim()) formulario.append('descripcion', form.descripcion.trim());
                formulario.append('capacidad', form.capacidad);
                formulario.append('permite_hora', form.permite_hora);
                formulario.append('permite_dia', form.permite_dia);
                if (form.permite_hora) formulario.append('precio_hora', form.precio_hora);
                if (form.permite_dia) formulario.append('precio_dia', form.precio_dia);
                formulario.append('estado', form.estado);
                seleccionadas.forEach((idFacilidad) => formulario.append('facilidades', idFacilidad));
                pendientes.forEach((p) => formulario.append('imagenes', p.archivo));

                const respuesta = await crearEspacio(formulario, token);
                navigate(`/admin/espacios/${respuesta.data.id_espacio}`, {
                    replace: true,
                    state: { aviso: 'Espacio creado. Aquí puedes seguir ajustando sus datos y fotos.' }
                });
                return;
            }

            await actualizarEspacio(id, {
                nombre: form.nombre.trim(),
                tipo: form.tipo,
                descripcion: form.descripcion.trim() || null,
                capacidad: Number(form.capacidad),
                permite_hora: form.permite_hora,
                permite_dia: form.permite_dia,
                precio_hora: form.permite_hora ? Number(form.precio_hora) : null,
                precio_dia: form.permite_dia ? Number(form.precio_dia) : null,
                estado: form.estado
            }, token);
            const respuesta = await asignarFacilidadesEspacio(id, seleccionadas, token);

            setForm(aFormulario(respuesta.data));
            setImagenes(respuesta.data.imagenes);
            setAviso({ tipo: 'ok', texto: 'Cambios guardados' });
        } catch (error) {
            setAviso({ tipo: 'error', texto: error.message });
        } finally {
            setGuardando(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    const opcionesTipo = TIPOS.some((t) => t.clave === form.tipo)
        ? TIPOS
        : [...TIPOS, { clave: form.tipo, singular: etiquetaSingular(form.tipo) }];
    const activo = form.estado === ESTADO_ACTIVO;
    const verError = (campo) => (intentado ? errores[campo] : undefined);

    if (cargando) return <p className="admin-estado" role="status">Cargando espacio…</p>;

    if (errorCarga) {
        return (
            <div className="admin-error" role="alert">
                <p>No se pudo cargar el espacio: {errorCarga}</p>
                <div className="panel-pie">
                    <button type="button" className="boton boton-secundario boton-chico" onClick={reintentar}>Reintentar</button>
                    <Link to="/admin/espacios" className="boton boton-secundario boton-chico">Volver a espacios</Link>
                </div>
            </div>
        );
    }

    return (
        <>
            <header className="admin-cabecera">
                <Link to="/admin/espacios" className="admin-volver">
                    <ChevronLeft size={18} aria-hidden="true" />
                    Volver a espacios
                </Link>
                <h1>{esNuevo ? 'Nuevo espacio' : 'Editar espacio'}</h1>
                <p>
                    {esNuevo
                        ? 'Completa los datos del espacio. Las fotos y facilidades se pueden ajustar también después.'
                        : form.nombre}
                </p>
            </header>

            {aviso && (
                <p className={aviso.tipo === 'ok' ? 'mensaje-ok' : 'aviso-error'} role="status">{aviso.texto}</p>
            )}

            <form className="form-espacio" onSubmit={enviar} noValidate>
                <div className="form-espacio-columna">
                    <section className="admin-panel" aria-labelledby="t-datos">
                        <h2 id="t-datos">Datos básicos</h2>
                        <div className="form-campos">
                            <label className="campo">
                                Nombre
                                <input
                                    type="text"
                                    maxLength={100}
                                    placeholder="Ej. Sala Creativa"
                                    value={form.nombre}
                                    aria-invalid={Boolean(verError('nombre'))}
                                    onChange={(e) => cambiar('nombre', e.target.value)}
                                />
                                {verError('nombre') && <span className="campo-error" role="alert">{errores.nombre}</span>}
                            </label>

                            <div className="form-campos-fila">
                                <label className="campo">
                                    Tipo
                                    <select value={form.tipo} onChange={(e) => cambiar('tipo', e.target.value)}>
                                        {opcionesTipo.map((tipo) => (
                                            <option key={tipo.clave} value={tipo.clave}>{tipo.singular}</option>
                                        ))}
                                    </select>
                                </label>
                                <label className="campo">
                                    Capacidad (personas)
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        inputMode="numeric"
                                        placeholder="Ej. 8"
                                        value={form.capacidad}
                                        aria-invalid={Boolean(verError('capacidad'))}
                                        onChange={(e) => cambiar('capacidad', e.target.value)}
                                    />
                                    {verError('capacidad') && <span className="campo-error" role="alert">{errores.capacidad}</span>}
                                </label>
                            </div>

                            <label className="campo">
                                Descripción (opcional)
                                <textarea
                                    value={form.descripcion}
                                    onChange={(e) => cambiar('descripcion', e.target.value)}
                                />
                            </label>

                            <div className="estado-fila">
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={activo}
                                    aria-label={`Espacio ${activo ? 'activo' : 'inactivo'}`}
                                    className="interruptor"
                                    onClick={() => cambiar('estado', activo ? ESTADO_INACTIVO : ESTADO_ACTIVO)}
                                >
                                    <span />
                                </button>
                                <div>
                                    <p className="tarifa-nombre">{activo ? 'Activo' : 'Inactivo'}</p>
                                    <p className="campo-ayuda">
                                        Un espacio inactivo no aparece en el catálogo ni se puede reservar.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="admin-panel" aria-labelledby="t-tarifas">
                        <h2 id="t-tarifas">Modalidades y precios</h2>
                        {verError('modalidades') && <p className="campo-error" role="alert">{errores.modalidades}</p>}
                        <Tarifa
                            titulo="Reserva por hora"
                            ayuda="Se reserva en bloques de horas exactas."
                            activa={form.permite_hora}
                            onActiva={(valor) => cambiar('permite_hora', valor)}
                            precio={form.precio_hora}
                            onPrecio={(valor) => cambiar('precio_hora', valor)}
                            error={verError('precio_hora')}
                        />
                        <Tarifa
                            titulo="Day pass"
                            ayuda="Acceso por día completo, dentro del horario del establecimiento."
                            activa={form.permite_dia}
                            onActiva={(valor) => cambiar('permite_dia', valor)}
                            precio={form.precio_dia}
                            onPrecio={(valor) => cambiar('precio_dia', valor)}
                            error={verError('precio_dia')}
                        />
                        <p className="admin-nota">
                            Los horarios de apertura se definen para todo el establecimiento en{' '}
                            <Link to="/admin/horario">Horario</Link>.
                        </p>
                    </section>
                </div>

                <div className="form-espacio-columna">
                    <section className="admin-panel" aria-labelledby="t-fotos">
                        <h2 id="t-fotos">Fotos</h2>

                        <label
                            className={`zona-fotos ${arrastrando ? 'arrastrando' : ''} ${lleno ? 'zona-llena' : ''}`}
                            onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
                            onDragLeave={() => setArrastrando(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setArrastrando(false);
                                if (!lleno && !subiendo) agregarArchivos([...e.dataTransfer.files]);
                            }}
                        >
                            <ImagePlus size={28} aria-hidden="true" />
                            <span>
                                {lleno
                                    ? 'Llegaste al límite de fotos'
                                    : subiendo ? 'Subiendo…' : <><strong>Elige fotos</strong> o arrástralas aquí</>}
                            </span>
                            <small>JPG, PNG o WEBP · hasta 5 MB · {totalFotos} de {MAX_FOTOS}</small>
                            <input
                                type="file"
                                className="solo-lectores"
                                multiple
                                accept={TIPOS_FOTO.join(',')}
                                disabled={lleno || subiendo}
                                onChange={(e) => {
                                    agregarArchivos([...e.target.files]);
                                    e.target.value = '';
                                }}
                            />
                        </label>

                        {erroresFotos.length > 0 && (
                            <ul className="lista-errores" role="alert">
                                {erroresFotos.map((texto) => <li key={texto}>{texto}</li>)}
                            </ul>
                        )}

                        {totalFotos > 0 && (
                            <ul className="fotos-lista">
                                {imagenes.map((imagen, indice) => (
                                    <li key={imagen.id_imagen} className="foto-item">
                                        <img src={urlImagen(imagen.url)} alt={`Foto ${indice + 1} del espacio`} />
                                        {indice === 0 && <span className="foto-etiqueta">Portada</span>}
                                        {porQuitar === imagen.id_imagen ? (
                                            <div className="foto-confirmar">
                                                <button type="button" className="boton boton-peligro boton-chico" onClick={() => quitarImagen(imagen.id_imagen)}>
                                                    Quitar
                                                </button>
                                                <button type="button" className="boton boton-secundario boton-chico" onClick={() => setPorQuitar(null)}>
                                                    No
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                className="foto-quitar"
                                                aria-label={`Quitar la foto ${indice + 1}`}
                                                disabled={subiendo}
                                                onClick={() => setPorQuitar(imagen.id_imagen)}
                                            >
                                                <Trash2 size={16} aria-hidden="true" />
                                            </button>
                                        )}
                                    </li>
                                ))}
                                {pendientes.map((pendiente, indice) => (
                                    <li key={pendiente.vista} className="foto-item foto-pendiente">
                                        <img src={pendiente.vista} alt={`Foto nueva ${indice + 1}`} />
                                        <span className="foto-etiqueta">
                                            {imagenes.length + indice === 0 ? 'Portada' : 'Por subir'}
                                        </span>
                                        <button
                                            type="button"
                                            className="foto-quitar"
                                            aria-label={`Quitar la foto nueva ${indice + 1}`}
                                            onClick={() => quitarPendiente(indice)}
                                        >
                                            <Trash2 size={16} aria-hidden="true" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <p className="admin-nota">
                            La primera foto es la portada del espacio.
                            {esNuevo
                                ? ' Las fotos se suben al crear el espacio.'
                                : ' Las fotos se suben y se quitan al instante, sin usar el botón de guardar.'}
                        </p>
                    </section>

                    <section className="admin-panel" aria-labelledby="t-facilidades">
                        <h2 id="t-facilidades">Facilidades</h2>
                        {errorCatalogo && <p className="campo-error" role="alert">No se pudo cargar el catálogo: {errorCatalogo}</p>}
                        {!errorCatalogo && catalogo.length === 0 && (
                            <p className="aviso-suave">Todavía no hay facilidades en el catálogo.</p>
                        )}
                        <div className="checks" role="group" aria-labelledby="t-facilidades">
                            {catalogo.map((facilidad) => {
                                const marcada = seleccionadas.includes(facilidad.id_facilidad);
                                return (
                                    <label key={facilidad.id_facilidad} className="check">
                                        <input
                                            type="checkbox"
                                            className="solo-lectores"
                                            checked={marcada}
                                            onChange={() => alternarFacilidad(facilidad.id_facilidad)}
                                        />
                                        {marcada && <Check size={16} aria-hidden="true" />}
                                        {facilidad.nombre}
                                    </label>
                                );
                            })}
                        </div>
                        <p className="admin-nota">
                            ¿Falta alguna? Agrégala en <Link to="/admin/facilidades">Facilidades</Link>.
                        </p>
                    </section>
                </div>

                <div className="form-espacio-acciones">
                    <button type="submit" className="boton" disabled={guardando || subiendo}>
                        <Save size={18} aria-hidden="true" />
                        {guardando ? 'Guardando…' : esNuevo ? 'Crear espacio' : 'Guardar cambios'}
                    </button>
                    <Link to="/admin/espacios" className="boton boton-secundario">Cancelar</Link>
                </div>
            </form>
        </>
    );
}