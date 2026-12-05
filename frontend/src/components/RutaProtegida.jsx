import { Link, Navigate, useLocation } from 'react-router';
import { useAuth } from '../context/useAuth';

export default function RutaProtegida({ children, soloAdmin = false }) {
    const { estaAutenticado, esAdmin } = useAuth();
    const location = useLocation();

    if (!estaAutenticado) {
        return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
    }

    if (soloAdmin && !esAdmin) {
        return (
            <main className="contenido pagina-aviso">
                <h1>No tienes acceso a esta sección</h1>
                <p>Esta sección es solo para administradores.</p>
                <Link to="/" className="boton">Volver a los espacios</Link>
            </main>
        );
    }

    return children;
}