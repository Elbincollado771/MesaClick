import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { StateView } from '../components/StateView';
import { api } from '../services/api';
import type { EstadoReserva, Reserva } from '../types/mesaclick';
import { fechaLarga } from '../utils';

const ETIQUETA_ESTADO: Record<EstadoReserva, { texto: string; clase: string }> = {
  PENDIENTE: { texto: 'Pendiente', clase: 'pildora--pendiente' },
  CONFIRMADA: { texto: 'Confirmada', clase: 'pildora--ok' },
  CANCELADA: { texto: 'Cancelada', clase: 'pildora--no' },
  OCUPADA: { texto: 'En curso', clase: 'pildora--ok' },
  FINALIZADA: { texto: 'Finalizada', clase: 'pildora--ok' },
  NO_ASISTIO: { texto: 'No asistió', clase: 'pildora--no' },
};

export function ConfirmPage() {
  const navigate = useNavigate();
  const estadoNav = useLocation().state as Reserva | null;
  const [params] = useSearchParams();
  const codigo = params.get('codigo') ?? estadoNav?.codigo ?? null;

  const [reserva, setReserva] = useState<Reserva | null>(estadoNav);
  const [cargando, setCargando] = useState(!estadoNav && Boolean(codigo));
  const [error, setError] = useState<string | null>(null);
  const [confirmandoCancelar, setConfirmandoCancelar] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [errorCancelar, setErrorCancelar] = useState<string | null>(null);

  // GET /api/reservations/:codigo — permite recargar la página o volver con el enlace.
  // Si ya hay datos de la navegación se muestran al instante y se actualizan en silencio,
  // porque el historial del navegador conserva ese estado aunque la reserva cambie (p. ej. al cancelarla).
  const cargar = async (silencioso = false) => {
    if (!codigo) return;
    if (!silencioso) setCargando(true);
    setError(null);
    try {
      setReserva(await api.obtenerReserva(codigo));
    } catch (err) {
      if (!silencioso) setError((err as Error).message);
    } finally {
      if (!silencioso) setCargando(false);
    }
  };

  useEffect(() => {
    if (codigo) cargar(Boolean(estadoNav));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codigo]);

  // PATCH /api/reservations/:codigo/cancelar — la reserva pasa a CANCELADA y libera la mesa
  const cancelar = async () => {
    if (!reserva) return;
    setCancelando(true);
    setErrorCancelar(null);
    try {
      setReserva(await api.cancelarReserva(reserva.codigo));
      setConfirmandoCancelar(false);
    } catch (err) {
      setErrorCancelar((err as Error).message);
    } finally {
      setCancelando(false);
    }
  };

  if (cargando) return <section className="card ticket"><StateView tipo="cargando" mensaje="Buscando tu reserva…" /></section>;
  if (error) return <section className="card ticket"><StateView tipo="error" mensaje={error} onReintentar={() => cargar()} /></section>;

  if (!reserva) {
    return (
      <section className="card ticket">
        <h1>No hay una reserva para mostrar</h1>
        <p className="muted">Primero elige tu mesa.</p>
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

  const estado = ETIQUETA_ESTADO[reserva.estado];
  const sePuedeCancelar = reserva.estado === 'PENDIENTE' || reserva.estado === 'CONFIRMADA';

  return (
    <section className="card ticket aparecer">
      <div className="check">✓</div>
      <h1>¡Listo, {reserva.nombre.split(' ')[0]}!</h1>
      <p className="muted">Tu reserva quedó registrada. Guarda tu código para consultarla o cancelarla.</p>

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
          <div><dt>Estado</dt><dd><span className={`pildora ${estado.clase}`}>{estado.texto}</span></dd></div>
        </dl>
      </div>

      {confirmandoCancelar ? (
        <div className="aviso aparecer">
          <p>¿Seguro que quieres cancelar esta reserva?</p>
          {errorCancelar && <p className="alert">{errorCancelar}</p>}
          <div className="aviso__botones">
            <Button variante="peligro" onClick={cancelar} disabled={cancelando}>{cancelando ? 'Cancelando…' : 'Sí, cancelar'}</Button>
            <Button variante="secundario" onClick={() => setConfirmandoCancelar(false)} disabled={cancelando}>No, mantenerla</Button>
          </div>
        </div>
      ) : (
        <div className="ticket__botones">
          <Button ancho onClick={() => navigate('/reservar')}>Hacer otra reserva</Button>
          {sePuedeCancelar && <Button ancho variante="fantasma" onClick={() => setConfirmandoCancelar(true)}>Cancelar reserva</Button>}
        </div>
      )}
    </section>
  );
}
