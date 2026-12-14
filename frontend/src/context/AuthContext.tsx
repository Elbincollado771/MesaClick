import { createContext, useContext, useState, type ReactNode } from 'react';

interface Sesion {
  nombre: string;
}

interface AuthValor {
  sesion: Sesion | null;
  iniciarSesion: (nombre: string) => void;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthValor | null>(null);
const CLAVE = 'mesaclick_sesion';

// Guarda quién inició sesión. En el prototipo se usa sessionStorage;
// luego se reemplaza por el token JWT que entrega el backend.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => {
    try {
      const guardada = sessionStorage.getItem(CLAVE);
      return guardada ? (JSON.parse(guardada) as Sesion) : null;
    } catch {
      return null;
    }
  });

  const iniciarSesion = (nombre: string) => {
    const nueva = { nombre };
    setSesion(nueva);
    try { sessionStorage.setItem(CLAVE, JSON.stringify(nueva)); } catch { /* sin almacenamiento */ }
  };

  const cerrarSesion = () => {
    setSesion(null);
    try { sessionStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
  };

  return <AuthContext.Provider value={{ sesion, iniciarSesion, cerrarSesion }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const valor = useContext(AuthContext);
  if (!valor) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return valor;
}
