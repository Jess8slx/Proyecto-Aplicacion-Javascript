import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { registrar } from '../services/authService';

export default function RegisterPage() {
    const [formulario, setFormulario] = useState({
        nombre: '',
        apellido: '',
        correo: '',
        telefono: '',
        password: ''
    });
    const [confirmacion, setConfirmacion] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    const navigate = useNavigate();

    const manejarCambio = (e) => {
        setFormulario({ ...formulario, [e.target.name]: e.target.value });
    };

    const manejarEnvio = async (evento) => {
        evento.preventDefault();
        setError('');

        if (formulario.password !== confirmacion) {
            setError('Las contraseñas no coinciden');
            return;
        }

        setCargando(true);
        try {
            await registrar({ ...formulario, telefono: formulario.telefono || undefined });
            navigate('/login');
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    };

    return (
        <main className="pagina-formulario">
            <h1>Crear cuenta</h1>
            <form onSubmit={manejarEnvio}>
                <label>
                    Nombre
                    <input name="nombre" value={formulario.nombre} onChange={manejarCambio} required />
                </label>
                <label>
                    Apellido
                    <input name="apellido" value={formulario.apellido} onChange={manejarCambio} required />
                </label>
                <label>
                    Correo
                    <input type="email" name="correo" value={formulario.correo} onChange={manejarCambio} required />
                </label>
                <label>
                    Teléfono (opcional)
                    <input type="tel" name="telefono" value={formulario.telefono} onChange={manejarCambio} />
                </label>
                <label>
                    Contraseña
                    <input type="password" name="password" value={formulario.password} onChange={manejarCambio} minLength={6} required />
                </label>
                <label>
                    Confirmar contraseña
                    <input type="password" value={confirmacion} onChange={(e) => setConfirmacion(e.target.value)} required />
                </label>
                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={cargando}>
                    {cargando ? 'Creando cuenta...' : 'Registrarme'}
                </button>
            </form>
            <p>¿Ya tienes cuenta? <Link to="/login">Iniciá sesión</Link></p>
        </main>
    );
}