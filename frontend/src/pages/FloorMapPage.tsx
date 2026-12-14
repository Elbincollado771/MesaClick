import { useCallback, useState } from 'react';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { StatusBadge } from '../components/StatusBadge';
import { TableCard } from '../components/TableCard';
import { Toast } from '../components/Toast';
import { mesasDemo, reservasDemo } from '../data/mockData';
import type { EstadoMesa, Mesa } from '../types/mesaclick';

type Filtro = 'TODAS' | EstadoMesa;

const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: 'TODAS', texto: 'Todas' },
  { valor: 'LIBRE', texto: 'Libres' },
  { valor: 'RESERVADA', texto: 'Reservadas' },
  { valor: 'OCUPADA', texto: 'Ocupadas' },
];

export function FloorMapPage() {
  const [mesas, setMesas] = useState<Mesa[]>(mesasDemo);
  const [seleccionId, setSeleccionId] = useState<number | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('TODAS');
  const [aviso, setAviso] = useState<string | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);

  const seleccion = mesas.find((m) => m.idMesa === seleccionId) ?? null;
  const reserva = seleccion ? reservasDemo.find((r) => r.idMesa === seleccion.idMesa) : undefined;
  const contar = (estado: EstadoMesa) => mesas.filter((m) => m.estado === estado).length;
  const ocupacion = Math.round((contar('OCUPADA') / mesas.length) * 100);

  // Prototipo: cambia el estado en pantalla. Luego se enviará por Socket.IO a todos los dispositivos.
  const cambiarEstado = (estado: EstadoMesa, mensaje: string) => {
    if (!seleccion) return;
    setMesas(mesas.map((m) => (m.idMesa === seleccion.idMesa ? { ...m, estado } : m)));
    setAviso(mensaje);
  };

  return (
    <section className="salon-pagina">
      <div className="page__head">
        <div>
          <h1>Plano del salón</h1>
          <p className="muted"><span className="en-vivo" /> En vivo · toca una mesa para gestionarla</p>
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
                onSelect={(m) => setSeleccionId(m.idMesa)}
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

              {reserva && seleccion.estado !== 'LIBRE' && (
                <div className="detalle__reserva">
                  <small>Reserva #{reserva.idReserva}</small>
                  <strong>{reserva.cliente}</strong>
                  <span>{reserva.hora} · {reserva.cantidadPersonas} personas</span>
                </div>
              )}

              <div className="detalle__acciones">
                {seleccion.estado === 'LIBRE' && (
                  <Button ancho onClick={() => cambiarEstado('OCUPADA', `Mesa ${seleccion.numero} ocupada`)}>Sentar clientes</Button>
                )}
                {seleccion.estado === 'RESERVADA' && (
                  <>
                    <Button ancho onClick={() => cambiarEstado('OCUPADA', 'Llegada registrada')}>Registrar llegada</Button>
                    <Button ancho variante="secundario" onClick={() => cambiarEstado('LIBRE', 'Inasistencia registrada')}>No se presentó</Button>
                  </>
                )}
                {seleccion.estado === 'OCUPADA' && (
                  <Button ancho variante="secundario" onClick={() => cambiarEstado('LIBRE', `Mesa ${seleccion.numero} liberada`)}>Liberar mesa</Button>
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
