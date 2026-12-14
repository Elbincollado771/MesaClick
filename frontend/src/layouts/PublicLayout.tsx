import { Outlet } from 'react-router-dom';
import { Header } from '../components/Header';

// Plantilla de las pantallas del comensal
export function PublicLayout() {
  return (
    <>
      <Header modo="comensal" />
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}