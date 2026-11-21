import { Routes, Route, Navigate } from 'react-router';
import Navbar from './components/Navbar';
import CatalogoPage from './pages/CatalogoPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import EspacioDetallePage from './pages/EspacioDetallePage';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<CatalogoPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route path="/espacios/:id" element={<EspacioDetallePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </>
  );
}