import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import type { NuevaReserva } from '../types/mesaclick';

export function ConfirmPage() {
  const navigate = useNavigate();
  const reserva = useLocation().state as NuevaReserva | null;

  // Si se entra directo sin pasar por el formulario
  if (!reserva) {
    return (
      <section className="card card--narrow">
        <h1>No hay una reserva para mostrar</h1>
        <p className="muted">Primero completa el formulario de reserva.</p>
        <Link to="/reservar" className="btn btn--primario">Ir a reservar</Link>
      </section>
    );
  }

  return (
    <section className="card card--narrow">
      <span className="tag">Reserva recibida</span>
      <h1>¡Gracias, {reserva.nombre.split(' ')[0]}!</h1>
      <p className="muted">
        Te enviamos un correo a <strong>{reserva.correo}</strong> con un enlace para confirmar o cancelar tu reserva.
      </p>

      <dl className="summary">
        <div><dt>Fecha</dt><dd>{reserva.fecha}</dd></div>
        <div><dt>Hora</dt><dd>{reserva.hora}</dd></div>
        <div><dt>Personas</dt><dd>{reserva.cantidadPersonas}</dd></div>
        <div><dt>Teléfono</dt><dd>{reserva.telefono}</dd></div>
        <div><dt>Estado</dt><dd>Pendiente de confirmación</dd></div>
      </dl>

      <div className="actions">
        <Button onClick={() => navigate('/reservar')}>Hacer otra reserva</Button>
        <Button variante="secundario" onClick={() => navigate('/reservar')}>Cancelar reserva</Button>
      </div>
    </section>
  );
}