import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { useAuth } from '../context/AuthContext';

// Plantilla del área del personal. Si no hay sesión iniciada (o el token venció), regresa al login.
export function StaffLayout() {
  const navigate = useNavigate();
  const { usuario, cerrarSesion } = useAuth();

  if (!usuario) return <Navigate to="/admin" replace />;

  const salir = () => {
    cerrarSesion();
    navigate('/admin');
  };

  return (
    <div className="shell shell--panel">
      <Header modo="personal" usuario={usuario.nombre} rol={usuario.rol} onLogout={salir} />
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
