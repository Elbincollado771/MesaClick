import { Outlet } from 'react-router-dom';
import { Header } from '../components/Header';

// Plantilla de las pantallas del comensal
export function PublicLayout() {
  return (
    <div className="shell shell--publico">
      <Header modo="comensal" />
      <main className="page page--publica">
        <Outlet />
      </main>
      <footer className="footer">© 2026 MesaClick · JEY Project</footer>
    </div>
  );
}
