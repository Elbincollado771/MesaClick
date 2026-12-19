import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { EstadoReservaPill } from '../components/EstadoReservaPill';
import { StateView } from '../components/StateView';
import { ApiError, api } from '../services/api';
import type { Reserva } from '../types/mesaclick';
import { fechaLarga } from '../utils';

interface Props {
  // "confirmacion": justo después de reservar · "gestionar": cuando el comensal abre el enlace del correo
  modo?: 'confirmacion' | 'gestionar';
}

export function ConfirmPage({ modo = 'confirmacion' }: Props) {
  const navigate = useNavigate();
  const estadoNav = useLocation().state as Reserva | null;
  const [params] = useSearchParams();
  // La reserva solo se consulta con su token secreto, nunca con el código (MC-0001 se puede adivinar)
  const token = params.get('token') ?? estadoNav?.token ?? null;

  const [reserva, setReserva] = useState<Reserva | null>(estadoNav);
  const [cargando, setCargando] = useState(!estadoNav && Boolean(token));
  const [error, setError] = useState<string | null>(null);
  const [accion, setAccion] = useState<'confirmar' | 'cancelar' | null>(null);
  const [confirmandoCancelar, setConfirmandoCancelar] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  // GET /api/reservations/token/:token — permite recargar la página o abrirla desde el correo.
  // Si ya hay datos de la navegación se muestran al instante y se actualizan en silencio.
  const cargar = async (silencioso = false) => {
    if (!token) return;
    if (!silencioso) setCargando(true);
    setError(null);
    try {
      setReserva(await api.reservaPorToken(token));
    } catch (err) {
      // 404: el token no existe o venció → se muestra "No encontramos tu reserva" (reintentar no serviría)
      if (err instanceof ApiError && err.status === 404) setReserva(null);
      else if (!silencioso) setError((err as Error).message);
    } finally {
      if (!silencioso) setCargando(false);
    }
  };

  useEffect(() => {
    if (token) cargar(Boolean(estadoNav));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // POST /api/reservations/token/:token/confirmar o /cancelar
  const ejecutar = async (tipo: 'confirmar' | 'cancelar') => {
    if (!token) return;
    setAccion(tipo);
    setErrorAccion(null);
    try {
      const actualizada = tipo === 'confirmar' ? await api.confirmarPorToken(token) : await api.cancelarPorToken(token);
      setReserva({ ...actualizada, token });
      setConfirmandoCancelar(false);
    } catch (err) {
      setErrorAccion((err as Error).message);
    } finally {
      setAccion(null);
    }
  };

  if (cargando) return <section className="card ticket"><StateView tipo="cargando" mensaje="Buscando tu reserva…" /></section>;
  if (error) return <section className="card ticket"><StateView tipo="error" mensaje={error} onReintentar={() => cargar()} /></section>;

  if (!reserva) {
    return (
      <section className="card ticket">
        <h1>No encontramos tu reserva</h1>
        <p className="muted">
          {token
            ? 'El enlace no es válido o está incompleto. Ábrelo de nuevo desde el correo que te enviamos.'
            : 'Primero elige tu mesa.'}
        </p>
        <Link to="/reservar" className="btn btn--primario btn--ancho">Hacer una reserva</Link>
      </section>
    );
  }

  if (reserva.estado === 'CANCELADA') {
    return (
      <section className="card ticket aparecer">
        <div className="check check--gris">✕</div>
        <h1>Reserva cancelada</h1>
        <p className="muted">La reserva <strong>{reserva.codigo}</strong> fue cancelada y la mesa quedó libre. ¡Esperamos verte pronto!</p>
        <Button ancho onClick={() => navigate('/reservar')}>Hacer otra reserva</Button>
      </section>
    );
  }

  const nombre = reserva.nombre.split(' ')[0];
  const sePuedeConfirmar = Boolean(token) && reserva.estado === 'PENDIENTE';
  const sePuedeCancelar = Boolean(token) && (reserva.estado === 'PENDIENTE' || reserva.estado === 'CONFIRMADA');

  return (
    <section className="card ticket aparecer">
      <div className="check">✓</div>
      {modo === 'gestionar' ? (
        <>
          <h1>Hola, {nombre}</h1>
          <p className="muted">Aquí puedes confirmar o cancelar tu reserva.</p>
        </>
      ) : (
        <>
          <h1>¡Listo, {nombre}!</h1>
          <p className="muted">
            Tu reserva quedó registrada. Te enviamos un correo a <strong>{reserva.correo}</strong> con un enlace para confirmarla o cancelarla.
          </p>
        </>
      )}

      <div className="ticket__cuerpo">
        <div className="ticket__codigo">
          <small>Código de reserva</small>
          <strong>{reserva.codigo}</strong>
        </div>
        <dl className="ticket__datos">
          <div><dt>Día</dt><dd>{fechaLarga(reserva.fecha)}</dd></div>
          <div><dt>Hora</dt><dd>{reserva.hora}</dd></div>
          <div><dt>Personas</dt><dd>{reserva.cantidadPersonas}</dd></div>
          <div><dt>Mesa asignada</dt><dd>{reserva.mesa ? `Mesa ${reserva.mesa.numero}` : 'Por asignar'}</dd></div>
          <div><dt>Estado</dt><dd><EstadoReservaPill estado={reserva.estado} /></dd></div>
        </dl>
      </div>

      {errorAccion && <p className="alert">{errorAccion}</p>}

      {confirmandoCancelar ? (
        <div className="aviso aparecer">
          <p>¿Seguro que quieres cancelar esta reserva?</p>
          <div className="aviso__botones">
            <Button variante="peligro" onClick={() => ejecutar('cancelar')} disabled={accion !== null}>{accion === 'cancelar' ? 'Cancelando…' : 'Sí, cancelar'}</Button>
            <Button variante="secundario" onClick={() => setConfirmandoCancelar(false)} disabled={accion !== null}>No, mantenerla</Button>
          </div>
        </div>
      ) : (
        <div className="ticket__botones">
          {sePuedeConfirmar ? (
            <Button ancho onClick={() => ejecutar('confirmar')} disabled={accion !== null}>{accion === 'confirmar' ? 'Confirmando…' : 'Confirmar asistencia'}</Button>
          ) : (
            <Button ancho onClick={() => navigate('/reservar')}>Hacer otra reserva</Button>
          )}
          {sePuedeCancelar && <Button ancho variante="fantasma" onClick={() => setConfirmandoCancelar(true)}>Cancelar reserva</Button>}
        </div>
      )}

      {!token && <p className="hint">Para confirmar o cancelar, usa el enlace que te enviamos por correo.</p>}
    </section>
  );
}
