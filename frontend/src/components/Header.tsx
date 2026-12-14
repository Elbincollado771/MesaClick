import { Link, NavLink } from 'react-router-dom';

interface Props {
  modo: 'comensal' | 'personal';
  usuario?: string;
  onLogout?: () => void;
}

function Logo({ to }: { to: string }) {
  return (
    <Link to={to} className="logo">
      <span className="logo__icono">M</span>
      <span>Mesa<span className="logo__acento">Click</span></span>
    </Link>
  );
}

// Barra superior (AppBar). El comensal no ve ningún enlace al área del personal.
export function Header({ modo, usuario, onLogout }: Props) {
  if (modo === 'comensal') {
    return (
      <header className="header">
        <Logo to="/reservar" />
        <span className="header__texto">Reservas en línea</span>
      </header>
    );
  }

  return (
    <header className="header header--panel">
      <div className="header__izq">
        <Logo to="/admin/salon" />
        <span className="header__etiqueta">Panel</span>
      </div>

      {/* En el celular este menú pasa a una barra inferior */}
      <nav className="tabs">
        <NavLink to="/admin/salon" className="tabs__item">
          <span className="tabs__icono">▦</span>Salón
        </NavLink>
        <NavLink to="/admin/historial" className="tabs__item">
          <span className="tabs__icono">☰</span>Historial
        </NavLink>
      </nav>

      <div className="header__usuario">
        <span className="avatar">{usuario?.charAt(0) ?? '?'}</span>
        <span className="header__nombre">{usuario}</span>
        <button type="button" className="header__salir" onClick={onLogout}>Salir</button>
      </div>
    </header>
  );
}
