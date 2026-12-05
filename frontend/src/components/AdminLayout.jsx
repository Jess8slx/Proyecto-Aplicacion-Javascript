import { NavLink, Outlet } from 'react-router';
import { Building2, Clock, LayoutDashboard, ListChecks, TrendingUp, Users } from 'lucide-react';

const SECCIONES = [
    { a: '/admin', texto: 'Ocupación', icono: LayoutDashboard, exacta: true },
    { a: '/admin/reportes', texto: 'Reportes', icono: TrendingUp },
    { a: '/admin/espacios', texto: 'Espacios', icono: Building2 },
    { a: '/admin/horario', texto: 'Horario', icono: Clock },
    { a: '/admin/facilidades', texto: 'Facilidades', icono: ListChecks },
    { a: '/admin/usuarios', texto: 'Usuarios', icono: Users }
];

export default function AdminLayout() {
    return (
        <main className="admin">
            <div className="admin-interior admin-estructura">
                <aside className="admin-lateral" aria-label="Administración">
                    <p className="admin-lateral-titulo">Panel de administración</p>
                    <nav>
                        <ul className="admin-menu">
                            {SECCIONES.map(({ a, texto, icono: Icono, exacta }) => (
                                <li key={a}>
                                    <NavLink to={a} end={exacta} className="admin-menu-enlace">
                                        <Icono size={20} aria-hidden="true" />
                                        {texto}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </aside>

                <div className="admin-contenido">
                    <Outlet />
                </div>
            </div>
        </main>
    );
}