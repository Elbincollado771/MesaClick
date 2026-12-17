import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, guardarToken, registrarSesionExpirada } from '../services/api';
import type { Usuario } from '../types/mesaclick';

interface AuthValor {
  usuario: Usuario | null;
  iniciarSesion: (correo: string, password: string) => Promise<void>;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthValor | null>(null);
const CLAVE = 'mesaclick_usuario';

// Guarda el usuario y el token JWT que entrega POST /api/auth/login
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    try {
      const guardado = sessionStorage.getItem(CLAVE);
      return guardado ? (JSON.parse(guardado) as Usuario) : null;
    } catch {
      return null;
    }
  });

  const cerrarSesion = () => {
    setUsuario(null);
    guardarToken(null);
    try { sessionStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
  };

  // Si el backend responde 401 (token vencido), se cierra la sesión y el panel vuelve al login
  useEffect(() => {
    registrarSesionExpirada(cerrarSesion);
    return () => registrarSesionExpirada(null);
  }, []);

  const iniciarSesion = async (correo: string, password: string) => {
    const { token, usuario: u } = await api.login(correo, password);
    guardarToken(token);
    setUsuario(u);
    try { sessionStorage.setItem(CLAVE, JSON.stringify(u)); } catch { /* sin almacenamiento */ }
  };

  return <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const valor = useContext(AuthContext);
  if (!valor) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return valor;
}
