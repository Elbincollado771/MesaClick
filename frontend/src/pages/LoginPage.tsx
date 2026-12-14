import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { USUARIO_DEMO } from '../data/mockData';

export function LoginPage() {
  const navigate = useNavigate();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState<{ correo?: string; password?: string; general?: string }>({});

  const ingresar = (e: FormEvent) => {
    e.preventDefault();
    const nuevos: typeof errores = {};
    if (!correo.trim()) nuevos.correo = 'Escribe tu correo.';
    else if (!/^\S+@\S+\.\S+$/.test(correo)) nuevos.correo = 'Correo no válido.';
    if (!password) nuevos.password = 'Escribe tu contraseña.';

    // Prototipo: se compara con el usuario de prueba. Luego se valida en el backend con JWT.
    if (!nuevos.correo && !nuevos.password && (correo !== USUARIO_DEMO.correo || password !== USUARIO_DEMO.password)) {
      nuevos.general = 'Correo o contraseña incorrectos.';
    }

    setErrores(nuevos);
    if (Object.keys(nuevos).length === 0) navigate('/salon');
  };

  return (
    <section className="card card--narrow">
      <h1>Acceso del personal</h1>
      <p className="muted">Inicia sesión para gestionar las reservas y el plano de mesas.</p>

      <form onSubmit={ingresar} noValidate className="form">
        <TextField etiqueta="Correo" name="correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} error={errores.correo} maxLength={150} />
        <TextField etiqueta="Contraseña" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={errores.password} />
        {errores.general && <p className="alert">{errores.general}</p>}
        <Button type="submit">Ingresar</Button>
      </form>

      <p className="hint">Usuario de prueba: {USUARIO_DEMO.correo} / {USUARIO_DEMO.password}</p>
    </section>
  );
}