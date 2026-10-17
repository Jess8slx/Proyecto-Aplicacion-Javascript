import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/useAuth';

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
                <nav className="navegacion">
                    {estaAutenticado ? (
                        <>
                            <span>Hola, {usuario.nombre}</span>
                            <button type="button" className="boton boton-secundario" onClick={salir}>
                                Cerrar sesión
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Iniciar sesión</Link>
                            <Link to="/registro" className="boton">Crear cuenta</Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}