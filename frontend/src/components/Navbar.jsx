import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/useAuth';

const irA = (id) => () => document.getElementById(id)?.scrollIntoView();

export default function Navbar() {
    const { estaAutenticado, usuario, cerrarSesion } = useAuth();
    const navigate = useNavigate();

    const salir = () => {
        cerrarSesion();
        navigate('/');
    };

    return (
        <header className="cabecera">
            <div className="cabecera-interior">
                <Link to="/" className="marca">Coworking</Link>
                <nav className="navegacion" aria-label="Principal">
                    <Link to="/" className="enlace-nav" onClick={() => window.scrollTo({ top: 0 })}>
                        Inicio
                    </Link>
                    <Link to="/#espacios" className="enlace-nav" onClick={irA('espacios')}>
                        Espacios
                    </Link>
                    <Link to="/#ofrecemos" className="enlace-nav" onClick={irA('ofrecemos')}>
                        Qué ofrecemos
                    </Link>
                    {estaAutenticado ? (
                        <>
                            <span className="saludo">Hola, {usuario.nombre}</span>
                            <button type="button" className="boton boton-secundario" onClick={salir}>
                                Cerrar sesión
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="enlace-nav">Iniciar sesión</Link>
                            <Link to="/registro" className="boton">Crear cuenta</Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}