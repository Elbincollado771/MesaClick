import { Link, NavLink } from 'react-router-dom';

interface Props {
  modo: 'comensal' | 'personal';
  onLogout?: () => void;
}

// Barra superior (AppBar). Cambia el menú según quién usa la pantalla.
export function Header({ modo, onLogout }: Props) {
  return (
    <header className="header">
      <Link to={modo === 'personal' ? '/salon' : '/reservar'} className="header__logo">
        Mesa<span>Click</span>
      </Link>

      {modo === 'personal' ? (
        <nav className="header__nav">
          <NavLink to="/salon">Plano de mesas</NavLink>
          <NavLink to="/historial">Historial</NavLink>
          <button type="button" className="header__logout" onClick={onLogout}>
            Cerrar sesión
          </button>
        </nav>
      ) : (
        <nav className="header__nav">
          <NavLink to="/login">Acceso del personal</NavLink>
        </nav>
      )}
    </header>
  );
}