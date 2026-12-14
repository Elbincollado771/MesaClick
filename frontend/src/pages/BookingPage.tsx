import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import type { NuevaReserva } from '../types/mesaclick';

type Errores = Partial<Record<keyof NuevaReserva, string>>;

const formularioInicial = { nombre: '', telefono: '', correo: '', fecha: '', hora: '', cantidadPersonas: '' };

// Validaciones según el diccionario de datos (CLIENTES y RESERVAS)
function validar(datos: typeof formularioInicial): Errores {
  const errores: Errores = {};
  if (!datos.nombre.trim()) errores.nombre = 'Escribe tu nombre.';
  else if (datos.nombre.length > 100) errores.nombre = 'Máximo 100 caracteres.';

  if (!datos.telefono.trim()) errores.telefono = 'Escribe un teléfono de contacto.';
  else if (!/^[0-9+\-\s()]{7,20}$/.test(datos.telefono)) errores.telefono = 'Teléfono no válido (7 a 20 caracteres).';

  if (!datos.correo.trim()) errores.correo = 'Escribe tu correo.';
  else if (datos.correo.length > 150 || !/^\S+@\S+\.\S+$/.test(datos.correo)) errores.correo = 'Correo no válido.';

  if (!datos.fecha) errores.fecha = 'Elige la fecha.';
  if (!datos.hora) errores.hora = 'Elige la hora.';

  const personas = Number(datos.cantidadPersonas);
  if (!datos.cantidadPersonas) errores.cantidadPersonas = 'Indica cuántas personas.';
  else if (!Number.isInteger(personas) || personas < 1 || personas > 8)
    errores.cantidadPersonas = 'Entre 1 y 8 personas (mesa más grande: 8).';

  return errores;
}

export function BookingPage() {
  const navigate = useNavigate();
  const [datos, setDatos] = useState(formularioInicial);
  const [errores, setErrores] = useState<Errores>({});

  const cambiar = (campo: keyof typeof formularioInicial) => (e: { target: { value: string } }) =>
    setDatos({ ...datos, [campo]: e.target.value });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const encontrados = validar(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    const reserva: NuevaReserva = { ...datos, cantidadPersonas: Number(datos.cantidadPersonas) };
    // Prototipo: aún no se envía al backend; se pasa a la confirmación
    navigate('/reserva/confirmacion', { state: reserva });
  };

  const hoy = new Date().toISOString().split('T')[0];

  return (
    <section className="card card--narrow">
      <h1>Reserva tu mesa</h1>
      <p className="muted">Completa tus datos y te asignamos la mesa adecuada para tu grupo.</p>

      <form onSubmit={enviar} noValidate className="form">
        <TextField etiqueta="Nombre completo" name="nombre" value={datos.nombre} onChange={cambiar('nombre')} error={errores.nombre} maxLength={100} />
        <div className="form__row">
          <TextField etiqueta="Teléfono" name="telefono" type="tel" value={datos.telefono} onChange={cambiar('telefono')} error={errores.telefono} maxLength={20} placeholder="809-555-0000" />
          <TextField etiqueta="Correo" name="correo" type="email" value={datos.correo} onChange={cambiar('correo')} error={errores.correo} maxLength={150} />
        </div>
        <div className="form__row form__row--3">
          <TextField etiqueta="Fecha" name="fecha" type="date" min={hoy} value={datos.fecha} onChange={cambiar('fecha')} error={errores.fecha} />
          <TextField etiqueta="Hora" name="hora" type="time" value={datos.hora} onChange={cambiar('hora')} error={errores.hora} />
          <TextField etiqueta="Personas" name="cantidadPersonas" type="number" min={1} max={8} value={datos.cantidadPersonas} onChange={cambiar('cantidadPersonas')} error={errores.cantidadPersonas} />
        </div>
        <Button type="submit">Reservar</Button>
      </form>
    </section>
  );
}