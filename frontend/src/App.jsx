import { Routes, Route, Navigate } from 'react-router';
import Navbar from './components/Navbar';
import RutaProtegida from './components/RutaProtegida';
import CatalogoPage from './pages/CatalogoPage';
import EspacioDetallePage from './pages/EspacioDetallePage';
import LoginPage from './pages/LoginPage';
import MisReservasPage from './pages/MisReservasPage';
import RegisterPage from './pages/RegisterPage';
import PerfilPage from './pages/PerfilPage';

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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}