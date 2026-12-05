import { useEffect, useState } from 'react';
import { Search, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { cambiarRolUsuario, listarUsuarios } from '../../services/usuarioService';

const ROL_ADMIN = 1;
const ROL_CLIENTE = 2;

const ROLES = [
    { valor: ROL_ADMIN, texto: 'Administrador', icono: ShieldCheck },
    { valor: ROL_CLIENTE, texto: 'Cliente', icono: User }
];

const FILTROS = [
    { clave: 'todos', texto: 'Todos' },
    { clave: ROL_ADMIN, texto: 'Administradores' },
    { clave: ROL_CLIENTE, texto: 'Clientes' }
];

const textoDelRol = (rol) => ROLES.find((r) => r.valor === rol)?.texto ?? 'Sin rol';
const nombreCompleto = (u) => `${u.nombre} ${u.apellido}`.trim();
const iniciales = (u) => `${u.nombre?.[0] ?? ''}${u.apellido?.[0] ?? ''}`.toUpperCase();

// Para comparar sin importar mayúsculas ni tildes
const normalizar = (texto) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

const fechaCorta = (fecha) =>
    new Date(fecha).toLocaleDateString('es-GT', { day: 'numeric', month: 'short', year: 'numeric' });

function FilaUsuario({ usuario, esYo, pendiente, guardando, alElegir, alConfirmar, alCancelar }) {
    const nombre = nombreCompleto(usuario);
    const reservas = usuario._count.reservas;
    const confirmando = pendiente?.id === usuario.id_usuario;
    const sube = pendiente?.rol === ROL_ADMIN;

    return (
        <li className="usuario-fila" data-rol={usuario.rol}>
            <span className="usuario-avatar" aria-hidden="true">{iniciales(usuario)}</span>

            <div className="usuario-datos">
                <p className="usuario-nombre">
                    {nombre}
                    {esYo && <span className="usuario-yo">Tú</span>}
                </p>
                <p className="usuario-correo">{usuario.correo}</p>
            </div>

            <p className="usuario-meta">
                {reservas} {reservas === 1 ? 'reserva' : 'reservas'} · Desde {fechaCorta(usuario.created_at)}
            </p>

            <div className="usuario-rol">
                <div className="rol-selector" role="group" aria-label={`Rol de ${nombre}`}>
                    {ROLES.map(({ valor, texto, icono: Icono }) => (
                        <button
                            key={valor}
                            type="button"
                            aria-pressed={usuario.rol === valor}
                            disabled={esYo || guardando}
                            onClick={() => alElegir(usuario, valor)}
                        >
                            <Icono size={16} aria-hidden="true" />
                            {texto}
                        </button>
                    ))}
                </div>
                {esYo && <p className="usuario-nota">No puedes cambiar tu propio rol</p>}
            </div>

            {confirmando && (
                <div className="usuario-confirmar" role="group" aria-label="Confirmar cambio de rol">
                    <p>
                        ¿Cambiar a <strong>{nombre}</strong> de {textoDelRol(usuario.rol).toLowerCase()} a{' '}
                        {textoDelRol(pendiente.rol).toLowerCase()}?{' '}
                        {sube
                            ? 'Tendrá acceso a todo el panel de administración.'
                            : 'Perderá el acceso al panel y deberá iniciar sesión de nuevo.'}
                    </p>
                    <div className="usuario-confirmar-acciones">
                        <button type="button" className="boton" onClick={alConfirmar} disabled={guardando} autoFocus>
                            {guardando ? 'Guardando...' : 'Confirmar cambio'}
                        </button>
                        <button type="button" className="boton boton-secundario" onClick={alCancelar} disabled={guardando}>
                            Cancelar
                        </button>
                    </div>
                </div>
            )}
        </li>
    );
}

export default function AdminUsuariosPage() {
    const { token, usuario: sesionActual, cerrarSesion } = useAuth();

    const [estado, setEstado] = useState({ cargando: true, error: '', usuarios: [] });
    const [sesionVencida, setSesionVencida] = useState(false);
    const [busqueda, setBusqueda] = useState('');
    const [filtro, setFiltro] = useState('todos');
    const [pendiente, setPendiente] = useState(null); // { id, rol } esperando confirmación
    const [guardando, setGuardando] = useState(false);
    const [aviso, setAviso] = useState(null);

    useEffect(() => {
        let cancelado = false;

        listarUsuarios(token)
            .then((respuesta) => {
                if (!cancelado) setEstado({ cargando: false, error: '', usuarios: respuesta.data });
            })
            .catch((err) => {
                if (cancelado) return;
                if (err.status === 401) setSesionVencida(true);
                else setEstado({ cargando: false, error: err.message, usuarios: [] });
            });

        return () => {
            cancelado = true;
        };
    }, [token]);

    useEffect(() => {
        if (sesionVencida) cerrarSesion();
    }, [sesionVencida, cerrarSesion]);

    const elegirRol = (usuario, rol) => {
        setAviso(null);
        // Elegir el rol que ya tiene cancela cualquier cambio pendiente
        setPendiente(rol === usuario.rol ? null : { id: usuario.id_usuario, rol });
    };

    const confirmarCambio = async () => {
        const { id, rol } = pendiente;
        setGuardando(true);
        try {
            const respuesta = await cambiarRolUsuario(id, rol, token);
            const actualizado = respuesta.data;
            setEstado((previo) => ({
                ...previo,
                usuarios: previo.usuarios.map((u) => (u.id_usuario === id ? actualizado : u))
            }));
            setAviso({
                tipo: 'ok',
                texto: `${nombreCompleto(actualizado)} ahora es ${textoDelRol(actualizado.rol).toLowerCase()}.`
            });
        } catch (err) {
            if (err.status === 401) setSesionVencida(true);
            else setAviso({ tipo: 'error', texto: err.message });
        } finally {
            setPendiente(null);
            setGuardando(false);
        }
    };

    const { usuarios } = estado;
    const cantidad = (rol) => usuarios.filter((u) => u.rol === rol).length;

    const consulta = normalizar(busqueda.trim());
    const visibles = usuarios.filter((u) => {
        if (filtro !== 'todos' && u.rol !== filtro) return false;
        if (!consulta) return true;
        return normalizar(`${u.nombre} ${u.apellido} ${u.correo}`).includes(consulta);
    });

    const cuentaDe = (clave) => (clave === 'todos' ? usuarios.length : cantidad(clave));

    return (
        <>
            <header className="admin-cabecera">
                <div>
                    <h1>Usuarios</h1>
                    <p>Consulta las cuentas registradas y asigna el rol de administrador o cliente.</p>
                </div>
            </header>

            {estado.cargando && !sesionVencida && <p className="admin-estado" role="status">Cargando usuarios…</p>}

            {estado.error && (
                <div className="admin-error" role="alert">
                    <p>{estado.error}</p>
                </div>
            )}

            {!estado.cargando && !estado.error && (
                <section className="admin-panel">
                    <div className="usuarios-herramientas">
                        <label className="usuarios-busqueda">
                            <Search size={18} aria-hidden="true" />
                            <span className="solo-lectores">Buscar usuarios</span>
                            <input
                                type="search"
                                placeholder="Buscar por nombre o correo"
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                        </label>

                        <div className="admin-filtros usuarios-filtros" role="group" aria-label="Filtrar por rol">
                            {FILTROS.map(({ clave, texto }) => (
                                <button
                                    key={clave}
                                    type="button"
                                    className="filtro-tipo"
                                    aria-pressed={filtro === clave}
                                    onClick={() => setFiltro(clave)}
                                >
                                    {texto}
                                    <span className="filtro-tipo-cantidad">{cuentaDe(clave)}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {aviso && (
                        <p className={aviso.tipo === 'ok' ? 'mensaje-ok' : 'aviso-error'} role="status">
                            {aviso.texto}
                        </p>
                    )}

                    <p className="usuarios-conteo" role="status">
                        {visibles.length} de {usuarios.length} {usuarios.length === 1 ? 'usuario' : 'usuarios'}
                    </p>

                    {visibles.length === 0 ? (
                        <p className="aviso-suave">Ningún usuario coincide con la búsqueda.</p>
                    ) : (
                        <ul className="usuarios-lista">
                            {visibles.map((usuario) => (
                                <FilaUsuario
                                    key={usuario.id_usuario}
                                    usuario={usuario}
                                    esYo={usuario.id_usuario === sesionActual?.id_usuario}
                                    pendiente={pendiente}
                                    guardando={guardando}
                                    alElegir={elegirRol}
                                    alConfirmar={confirmarCambio}
                                    alCancelar={() => setPendiente(null)}
                                />
                            ))}
                        </ul>
                    )}
                </section>
            )}
        </>
    );
}