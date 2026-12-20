import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { usuario, iniciarSesion } = useAuth();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errores, setErrores] = useState<{ correo?: string; password?: string; general?: string }>({});

  // Si ya inició sesión, va directo al salón
  if (usuario) return <Navigate to="/admin/salon" replace />;

  const ingresar = async (e: FormEvent) => {
    e.preventDefault();
    const nuevos: typeof errores = {};
    if (!correo.trim()) nuevos.correo = 'Escribe tu correo.';
    else if (!/^\S+@\S+\.\S+$/.test(correo)) nuevos.correo = 'Correo no válido.';
    if (!password) nuevos.password = 'Escribe tu contraseña.';
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    // POST /api/auth/login: el backend valida contra USUARIOS con bcrypt y devuelve el token JWT
    setEnviando(true);
    try {
      await iniciarSesion(correo.trim(), password);
      navigate('/admin/salon');
    } catch (err) {
      setErrores({ general: (err as Error).message });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="login">
      <div className="login__marca">
        <span className="logo__icono logo__icono--grande">M</span>
        <h2>MesaClick</h2>
        <p>Panel del personal del restaurante</p>
      </div>

      <section className="card login__card aparecer">
        <h1>Iniciar sesión</h1>
        <p className="muted">Gestiona las reservas y el plano de mesas.</p>

        <form onSubmit={ingresar} noValidate className="form">
          <TextField etiqueta="Correo" name="correo" type="email" autoComplete="username" value={correo} onChange={(e) => { setCorreo(e.target.value); setErrores((p) => ({ ...p, correo: undefined })); }} error={errores.correo} maxLength={150} />
          <div className="password">
            <TextField etiqueta="Contraseña" name="password" type={verPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setErrores((p) => ({ ...p, password: undefined })); }} error={errores.password} />
            <button type="button" className="password__ver" onClick={() => setVerPassword(!verPassword)}>
              {verPassword ? 'Ocultar' : 'Ver'}
            </button>
          </div>
          {errores.general && <p className="alert">{errores.general}</p>}
          <Button type="submit" ancho disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</Button>
        </form>

        {import.meta.env.DEV && <p className="hint">Usuario de prueba: admin@mesaclick.do / mesaclick123</p>}
      </section>
    </div>
  );
}
