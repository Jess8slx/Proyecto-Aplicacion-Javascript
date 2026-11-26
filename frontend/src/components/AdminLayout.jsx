import { Outlet } from 'react-router';

export default function AdminLayout() {
    return (
        <main className="admin">
            <div className="admin-interior">
                <Outlet />
            </div>
        </main>
    );
}