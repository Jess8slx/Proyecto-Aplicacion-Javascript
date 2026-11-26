import { Link, NavLink } from 'react-router';
import { useAuth } from '../context/useAuth';
import Logo from './Logo';
import MenuCuenta from './MenuCuenta';

// Las secciones del panel se irán agregando aquí
const ENLACES_ADMIN = [
    { a: '/admin', texto: 'Ocupación' },
    { a: '/admin/horario', texto: 'Horario' },
    { a: '/admin/facilidades', texto: 'Facilidades' }
];

export default function Navbar() {
    const { estaAutenticado, esAdmin } = useAuth();

    return (
        <header className={esAdmin ? 'encabezado encabezado-admin' : 'encabezado'}>
            <div className="encabezado-interior">
                <Link to="/" className="marca">
                    <Logo />
                    <span className="marca-texto">Coworking</span>
                </Link>

                {esAdmin && (
                    <nav className="encabezado-nav" aria-label="Administración">
                        {ENLACES_ADMIN.map(({ a, texto }) => (
                            <NavLink key={a} to={a} end className="enlace-admin">{texto}</NavLink>
                        ))}
                    </nav>
                )}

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