import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PublicLayout } from './layouts/PublicLayout';
import { StaffLayout } from './layouts/StaffLayout';
import { BookingPage } from './pages/BookingPage';
import { ConfirmPage } from './pages/ConfirmPage';
import { LoginPage } from './pages/LoginPage';
import { FloorMapPage } from './pages/FloorMapPage';
import { HistoryPage } from './pages/HistoryPage';
import { ManagementPage } from './pages/ManagementPage';
import { ReservationsPage } from './pages/ReservationsPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Área pública: lo único que ve el comensal */}
          <Route element={<PublicLayout />}>
            <Route path="/reservar" element={<BookingPage />} />
            <Route path="/reserva/confirmacion" element={<ConfirmPage />} />
            {/* Enlace del correo: el comensal consulta, confirma o cancela con su token */}
            <Route path="/reserva/gestionar" element={<ConfirmPage modo="gestionar" />} />
          </Route>

          {/* Área del personal: dirección propia y protegida con inicio de sesión */}
          <Route path="/admin">
            <Route index element={<LoginPage />} />
            <Route element={<StaffLayout />}>
              <Route path="salon" element={<FloorMapPage />} />
              <Route path="reservas" element={<ReservationsPage />} />
              <Route path="historial" element={<HistoryPage />} />
              <Route path="gestion" element={<ManagementPage />} />
            </Route>
          </Route>

          {/* Cualquier otra dirección lleva a la reserva */}
          <Route path="*" element={<Navigate to="/reservar" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
