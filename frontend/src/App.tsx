import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { StaffLayout } from './layouts/StaffLayout';
import { BookingPage } from './pages/BookingPage';
import { ConfirmPage } from './pages/ConfirmPage';
import { LoginPage } from './pages/LoginPage';
import { FloorMapPage } from './pages/FloorMapPage';
import { HistoryPage } from './pages/HistoryPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Flujo del comensal */}
        <Route element={<PublicLayout />}>
          <Route path="/reservar" element={<BookingPage />} />
          <Route path="/reserva/confirmacion" element={<ConfirmPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Route>

        {/* Flujo del personal */}
        <Route element={<StaffLayout />}>
          <Route path="/salon" element={<FloorMapPage />} />
          <Route path="/historial" element={<HistoryPage />} />
        </Route>

        {/* Cualquier otra ruta lleva a la reserva */}
        <Route path="*" element={<Navigate to="/reservar" replace />} />
      </Routes>
    </BrowserRouter>
  );
}