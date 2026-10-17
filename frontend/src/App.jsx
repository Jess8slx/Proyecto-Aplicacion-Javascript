import { Routes, Route, Navigate } from 'react-router';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<h1>Catálogo</h1>} />
      <Route path="/login" element={<h1>Login</h1>} />
      <Route path="/registro" element={<h1>Registro</h1>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}