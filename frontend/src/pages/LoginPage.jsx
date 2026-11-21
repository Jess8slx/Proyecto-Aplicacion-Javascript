import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { login } from '../services/authService';
import { useAuth } from '../context/useAuth';


export default function LoginPage() {
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    const { iniciarSesion } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const manejarEnvio = async (evento) => {
        evento.preventDefault();
        setError('');
        setCargando(true);
        try {
            const respuesta = await login(correo, password);
            iniciarSesion(respuesta.data.token, respuesta.data.usuario);
            navigate(location.state?.desde || '/');
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    };

    return (
        <main className="pagina-formulario">
            <h1>Iniciar sesión</h1>
            <form onSubmit={manejarEnvio}>
                <label>
                    Correo
                    <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
                </label>
                <label>
                    Contraseña
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </label>
                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={cargando}>
                    {cargando ? 'Ingresando...' : 'Ingresar'}
                </button>
            </form>
            <p className="auth-alterno" > ¿No tienes cuenta? <Link to="/registro">Registrate</Link></p>
        </main>
    );
}