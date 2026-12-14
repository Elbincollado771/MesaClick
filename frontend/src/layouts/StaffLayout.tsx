import { Outlet, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';

// Plantilla de las pantallas del personal del restaurante
export function StaffLayout() {
  const navigate = useNavigate();

  const cerrarSesion = () => {
    navigate('/login');
  };

  return (
    <>
      <Header modo="personal" onLogout={cerrarSesion} />
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}