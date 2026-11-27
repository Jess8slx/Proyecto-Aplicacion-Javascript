import { NavLink } from 'react-router';
import { Settings } from 'lucide-react';

export default function BotonAdmin() {
    return (
        <NavLink
            to="/admin"
            className="boton-admin"
            aria-label="Panel de administración"
            title="Panel de administración"
        >
            <Settings size={20} aria-hidden="true" />
        </NavLink>
    );
}