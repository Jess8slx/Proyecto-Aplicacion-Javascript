import { Link } from 'react-router';
import { useAuth } from '../context/useAuth';
import Logo from './Logo';
import MenuCuenta from './MenuCuenta';

export default function Navbar() {
    const { estaAutenticado } = useAuth();

    return (
        <header className="encabezado">
            <div className="encabezado-interior">
                <Link to="/" className="marca">
                    <Logo />
                    Coworking
                </Link>

                <div className="encabezado-acciones">
                    {estaAutenticado ? (
                        <MenuCuenta />
                    ) : (
                        <Link to="/login" className="boton">Iniciar sesión</Link>
                    )}
                </div>
            </div>
        </header>
    );
}