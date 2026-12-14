import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { useAuth } from '../context/AuthContext';

// Plantilla del área del personal. Si no hay sesión iniciada, regresa al login.
export function StaffLayout() {
  const navigate = useNavigate();
  const { sesion, cerrarSesion } = useAuth();

  if (!sesion) return <Navigate to="/admin" replace />;

  const salir = () => {
    cerrarSesion();
    navigate('/admin');
  };

  return (
    <div className="shell shell--panel">
      <Header modo="personal" usuario={sesion.nombre} onLogout={salir} />
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
