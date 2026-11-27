import { Link } from 'react-router';
import { useAuth } from '../context/useAuth';
import Logo from './Logo';
import MenuCuenta from './MenuCuenta';
import BotonAdmin from './BotonAdmin';

export default function Navbar() {
    const { estaAutenticado, esAdmin } = useAuth();

    return (
        <header className={esAdmin ? 'encabezado encabezado-admin' : 'encabezado'}>
            <div className="encabezado-interior">
                <Link to="/" className="marca">
                    <Logo />
                    <span className="marca-texto">Coworking</span>
                </Link>

                <div className="encabezado-acciones">
                    {estaAutenticado ? (
                        <>
                            {esAdmin && <BotonAdmin />}
                            <MenuCuenta />
                        </>
                    ) : (
                        <Link to="/login" className="boton">Iniciar sesión</Link>
                    )}
                </div>
            </div>
        </header>
    );
}