import { useCallback, useEffect, useState } from 'react';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { StateView } from '../components/StateView';
import { StatusBadge } from '../components/StatusBadge';
import { TableCard } from '../components/TableCard';
import { Toast } from '../components/Toast';
import { api } from '../services/api';
import { socket } from '../services/socket';
import type { AccionReserva, EstadoMesa, Mesa } from '../types/mesaclick';

type Filtro = 'TODAS' | EstadoMesa;

const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: 'TODAS', texto: 'Todas' },
  { valor: 'LIBRE', texto: 'Libres' },
  { valor: 'RESERVADA', texto: 'Reservadas' },
  { valor: 'OCUPADA', texto: 'Ocupadas' },
];

// Respaldo: si se pierde la conexión en vivo, el plano igual se relee cada 60 s
const REFRESCO_MS = 60000;

export function FloorMapPage() {
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seleccionId, setSeleccionId] = useState<number | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('TODAS');
  const [aviso, setAviso] = useState<string | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [enVivo, setEnVivo] = useState(socket.connected);
  const cerrarAviso = useCallback(() => setAviso(null), []);

  // GET /api/tables — mesas con su estado calculado y la reserva vigente
  const cargar = useCallback(async (silencioso = false) => {
    if (!silencioso) setCargando(true);
    try {
      setMesas(await api.mesas());
      setError(null);
    } catch (err) {
      if (!silencioso) setError((err as Error).message);
    } finally {
      if (!silencioso) setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
    const id = setInterval(() => cargar(true), REFRESCO_MS);
    return () => clearInterval(id);
  }, [cargar]);

  // Tiempo real (Socket.IO): el backend emite 'mesa:actualizada' cuando cambia una mesa
  // (llegada, inasistencia, liberar, cancelar, reserva nueva) y el plano se relee al instante.
  useEffect(() => {
    const alConectar = () => {
      setEnVivo(true);
      cargar(true); // por si hubo cambios mientras estaba desconectado
    };
    const alDesconectar = () => setEnVivo(false);
    const alActualizar = () => cargar(true);

    socket.on('connect', alConectar);
    socket.on('disconnect', alDesconectar);
    socket.on('connect_error', alDesconectar);
    socket.on('mesa:actualizada', alActualizar);
    socket.connect();

    return () => {
      socket.off('connect', alConectar);
      socket.off('disconnect', alDesconectar);
      socket.off('connect_error', alDesconectar);
      socket.off('mesa:actualizada', alActualizar);
      socket.disconnect();
    };
  }, [cargar]);

  const seleccion = mesas.find((m) => m.idMesa === seleccionId) ?? null;
  const reserva = seleccion?.reservaVigente ?? null;
  const contar = (estado: EstadoMesa) => mesas.filter((m) => m.estado === estado).length;
  const ocupacion = mesas.length ? Math.round((contar('OCUPADA') / mesas.length) * 100) : 0;

  // Ejecuta una acción del personal y vuelve a leer el plano desde la BD
  const ejecutar = async (accion: () => Promise<unknown>, mensaje: string) => {
    setProcesando(true);
    setErrorAccion(null);
    try {
      await accion();
      await cargar(true);
      setAviso(mensaje);
    } catch (err) {
      setErrorAccion((err as Error).message);
    } finally {
      setProcesando(false);
    }
  };

  const cambiarEstado = (accion: AccionReserva, mensaje: string) => {
    if (!reserva) return;
    ejecutar(() => api.cambiarEstado(reserva.idReserva, accion), mensaje);
  };

  const sentar = () => {
    if (!seleccion) return;
    ejecutar(() => api.sentarClientes(seleccion.idMesa, seleccion.capacidad), `Mesa ${seleccion.numero} ocupada`);
  };

  const seleccionar = (m: Mesa) => {
    setSeleccionId(m.idMesa);
    setErrorAccion(null);
  };

  if (cargando) return <StateView tipo="cargando" mensaje="Cargando el plano del salón…" />;
  if (error) return <StateView tipo="error" mensaje={error} onReintentar={() => cargar()} />;
  if (mesas.length === 0) return <StateView tipo="vacio" mensaje="No hay mesas activas registradas." />;

  return (
    <section className="salon-pagina">
      <div className="page__head">
        <div>
          <h1>Plano del salón</h1>
          <p className="muted">
            <span className={enVivo ? 'en-vivo' : 'en-vivo en-vivo--off'} />{' '}
            {enVivo ? 'En vivo · se actualiza al instante' : 'Sin conexión en vivo · se actualiza cada 60 s'} ·{' '}
            <button type="button" className="enlace" onClick={() => cargar(true)}>Actualizar ahora</button>
          </p>
        </div>
        <div className="ocupacion">
          <div className="ocupacion__texto"><strong>{ocupacion}%</strong><small>ocupación</small></div>
          <div className="ocupacion__barra"><span style={{ width: `${ocupacion}%` }} /></div>
        </div>
      </div>

      <div className="chips chips--filtros">
        {FILTROS.map((f) => (
          <Chip key={f.valor} activo={filtro === f.valor} onClick={() => setFiltro(f.valor)}>
            {f.texto} <span className="chip__contador">{f.valor === 'TODAS' ? mesas.length : contar(f.valor)}</span>
          </Chip>
        ))}
      </div>

      <div className="salon">
        <div className="salon__piso">
          <span className="salon__zona">Entrada</span>
          <div className="salon__mesas">
            {mesas.map((mesa) => (
              <TableCard
                key={mesa.idMesa}
                mesa={mesa}
                seleccionada={seleccionId === mesa.idMesa}
                atenuada={filtro !== 'TODAS' && mesa.estado !== filtro}
                onSelect={seleccionar}
              />
            ))}
          </div>
        </div>

        {/* Detalle de la mesa: panel lateral en computadora, hoja inferior en el celular */}
        {seleccion && <div className="fondo-oscuro" onClick={() => setSeleccionId(null)} />}
        <aside className={`detalle ${seleccion ? 'detalle--abierto' : ''}`}>
          {seleccion ? (
            <>
              <div className="detalle__cabeza">
                <div>
                  <small className="muted-sm">Mesa</small>
                  <h2>{seleccion.numero}</h2>
                </div>
                <button type="button" className="detalle__cerrar" onClick={() => setSeleccionId(null)} aria-label="Cerrar">✕</button>
              </div>
              <div className="detalle__fila"><span>Capacidad</span><strong>{seleccion.capacidad} personas</strong></div>
              <div className="detalle__fila"><span>Estado</span><StatusBadge estado={seleccion.estado} /></div>

              {reserva && (
                <div className="detalle__reserva">
                  <small>Reserva #{reserva.idReserva}</small>
                  <strong>{reserva.cliente}</strong>
                  <span>{reserva.fecha} · {reserva.hora} · {reserva.cantidadPersonas} personas</span>
                </div>
              )}

              {errorAccion && <p className="alert detalle__error">{errorAccion}</p>}

              <div className="detalle__acciones">
                {seleccion.estado === 'LIBRE' && (
                  <Button ancho onClick={sentar} disabled={procesando}>Sentar clientes</Button>
                )}
                {seleccion.estado === 'RESERVADA' && reserva && (
                  <>
                    <Button ancho onClick={() => cambiarEstado('LLEGADA', 'Llegada registrada')} disabled={procesando}>Registrar llegada</Button>
                    <Button ancho variante="secundario" onClick={() => cambiarEstado('NO_ASISTIO', 'Inasistencia registrada')} disabled={procesando}>No se presentó</Button>
                  </>
                )}
                {seleccion.estado === 'OCUPADA' && reserva && (
                  <Button ancho variante="secundario" onClick={() => cambiarEstado('LIBERAR', `Mesa ${seleccion.numero} liberada`)} disabled={procesando}>Liberar mesa</Button>
                )}
              </div>
            </>
          ) : (
            <div className="detalle__vacio">
              <span className="detalle__icono">☝</span>
              <p>Selecciona una mesa para ver su detalle y cambiar su estado.</p>
            </div>
          )}
        </aside>
      </div>

      <Toast mensaje={aviso} onClose={cerrarAviso} />
    </section>
  );
}
