import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import type { ReservaConfirmada } from '../types/mesaclick';
import { fechaLarga } from '../utils';

export function ConfirmPage() {
  const navigate = useNavigate();
  const reserva = useLocation().state as ReservaConfirmada | null;
  const [confirmandoCancelar, setConfirmandoCancelar] = useState(false);
  const [cancelada, setCancelada] = useState(false);

  // Si se entra directo sin pasar por el formulario
  if (!reserva) {
    return (
      <section className="card ticket">
        <h1>No hay una reserva para mostrar</h1>
        <p className="muted">Primero elige tu mesa.</p>
        <Link to="/reservar" className="btn btn--primario btn--ancho">Hacer una reserva</Link>
      </section>
    );
  }

  if (cancelada) {
    return (
      <section className="card ticket aparecer">
        <div className="check check--gris">✕</div>
        <h1>Reserva cancelada</h1>
        <p className="muted">Liberamos la mesa. ¡Esperamos verte pronto!</p>
        <Button ancho onClick={() => navigate('/reservar')}>Hacer otra reserva</Button>
      </section>
    );
  }

  return (
    <section className="card ticket aparecer">
      <div className="check">✓</div>
      <h1>¡Listo, {reserva.nombre.split(' ')[0]}!</h1>
      <p className="muted">
        Enviamos un correo a <strong>{reserva.correo}</strong> para que confirmes tu reserva.
      </p>

      <div className="ticket__cuerpo">
        <div className="ticket__codigo">
          <small>Código de reserva</small>
          <strong>{reserva.codigo}</strong>
        </div>
        <dl className="ticket__datos">
          <div><dt>Día</dt><dd>{fechaLarga(reserva.fecha)}</dd></div>
          <div><dt>Hora</dt><dd>{reserva.hora}</dd></div>
          <div><dt>Personas</dt><dd>{reserva.cantidadPersonas}</dd></div>
          <div><dt>Estado</dt><dd><span className="pildora pildora--pendiente">Pendiente</span></dd></div>
        </dl>
      </div>

      {confirmandoCancelar ? (
        <div className="aviso aparecer">
          <p>¿Seguro que quieres cancelar esta reserva?</p>
          <div className="aviso__botones">
            <Button variante="peligro" onClick={() => setCancelada(true)}>Sí, cancelar</Button>
            <Button variante="secundario" onClick={() => setConfirmandoCancelar(false)}>No, mantenerla</Button>
          </div>
        </div>
      ) : (
        <div className="ticket__botones">
          <Button ancho onClick={() => navigate('/reservar')}>Hacer otra reserva</Button>
          <Button ancho variante="fantasma" onClick={() => setConfirmandoCancelar(true)}>Cancelar reserva</Button>
        </div>
      )}
    </section>
  );
}
