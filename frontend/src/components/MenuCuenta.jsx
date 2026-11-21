import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { CalendarCheck, ChevronDown, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { iniciales, nombreCompleto } from '../utils/usuario';

export default function MenuCuenta() {
    const { usuario, esAdmin, cerrarSesion } = useAuth();
    const navigate = useNavigate();
    const [abierto, setAbierto] = useState(false);
    const contenedor = useRef(null);
    const boton = useRef(null);

    useEffect(() => {
        if (!abierto) return;

        const clicFuera = (evento) => {
            if (!contenedor.current?.contains(evento.target)) setAbierto(false);
        };
        const teclado = (evento) => {
            if (evento.key === 'Escape') {
                setAbierto(false);
                boton.current?.focus();
            }
        };

        document.addEventListener('pointerdown', clicFuera);
        document.addEventListener('keydown', teclado);
        return () => {
            document.removeEventListener('pointerdown', clicFuera);
            document.removeEventListener('keydown', teclado);
        };
    }, [abierto]);

    const cerrarMenu = () => setAbierto(false);

    const salir = () => {
        setAbierto(false);
        cerrarSesion();
        navigate('/');
    };

    return (
        <div className="cuenta" ref={contenedor}>
            <button
                ref={boton}
                type="button"
                className="cuenta-boton"
                aria-expanded={abierto}
                aria-haspopup="true"
                aria-controls="menu-cuenta"
                onClick={() => setAbierto(!abierto)}
            >
                <span className="avatar" aria-hidden="true">{iniciales(usuario)}</span>
                <span className="cuenta-datos">
                    <span className="cuenta-nombre">{nombreCompleto(usuario)}</span>
                    <span className="cuenta-rol">Mi cuenta</span>
                </span>
                <ChevronDown className="cuenta-flecha" size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>

            {abierto && (
                <div className="cuenta-menu" id="menu-cuenta">
                    {!esAdmin && (
                        <Link to="/mis-reservas" className="cuenta-item" onClick={cerrarMenu}>
                            <CalendarCheck size={18} aria-hidden="true" /> Mis reservas
                        </Link>
                    )}
                    <Link to="/perfil" className="cuenta-item" onClick={cerrarMenu}>
                        <User size={18} aria-hidden="true" /> Perfil
                    </Link>
                    <div className="cuenta-separador" />
                    <button type="button" className="cuenta-item cuenta-item-salir" onClick={salir}>
                        <LogOut size={18} aria-hidden="true" /> Cerrar sesión
                    </button>
                </div>
            )}
        </div>
    );
}