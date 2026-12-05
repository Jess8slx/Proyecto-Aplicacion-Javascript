import { Routes, Route, Navigate } from 'react-router';
import Navbar from './components/Navbar';
import RutaProtegida from './components/RutaProtegida';
import CatalogoPage from './pages/CatalogoPage';
import EspacioDetallePage from './pages/EspacioDetallePage';
import LoginPage from './pages/LoginPage';
import MisReservasPage from './pages/MisReservasPage';
import RegisterPage from './pages/RegisterPage';
import PerfilPage from './pages/PerfilPage';
import AdminLayout from './components/AdminLayout';
import AdminOcupacionPage from './pages/admin/AdminOcupacionPage';
import AdminFacilidadesPage from './pages/admin/AdminFacilidadesPage';
import AdminHorarioPage from './pages/admin/AdminHorarioPage';
import AdminEspaciosPage from './pages/admin/AdminEspaciosPage';
import AdminEspacioFormPage from './pages/admin/AdminEspacioFormPage';
import AdminUsuariosPage from './pages/admin/AdminUsuariosPage';
import AdminReportesPage from './pages/admin/AdminReportesPage';


export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<CatalogoPage />} />
        <Route path="/espacios/:id" element={<EspacioDetallePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route
          path="/mis-reservas"
          element={<RutaProtegida><MisReservasPage /></RutaProtegida>}
        />
        <Route
          path="/perfil"
          element={<RutaProtegida><PerfilPage /></RutaProtegida>}
        />
        <Route
          path="/admin"
          element={<RutaProtegida soloAdmin><AdminLayout /></RutaProtegida>}
        >
          <Route index element={<AdminOcupacionPage />} />

          <Route path="facilidades" element={<AdminFacilidadesPage />} />
          <Route path="horario" element={<AdminHorarioPage />} />
          <Route path="espacios" element={<AdminEspaciosPage />} />
          <Route path="espacios/nuevo" element={<AdminEspacioFormPage />} />
          <Route path="espacios/:id" element={<AdminEspacioFormPage />} />
          <Route path="usuarios" element={<AdminUsuariosPage />} />
          <Route path="reportes" element={<AdminReportesPage />} />

        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}