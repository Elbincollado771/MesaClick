import { useState } from 'react';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';
import { TableCard } from '../components/TableCard';
import { mesasDemo } from '../data/mockData';
import type { EstadoMesa, Mesa } from '../types/mesaclick';

export function FloorMapPage() {
  const [mesas, setMesas] = useState<Mesa[]>(mesasDemo);
  const [seleccion, setSeleccion] = useState<Mesa | null>(null);

  const contar = (estado: EstadoMesa) => mesas.filter((m) => m.estado === estado).length;

  // Prototipo: cambia el estado en pantalla. Luego se enviará por Socket.IO a todos los dispositivos.
  const cambiarEstado = (estado: EstadoMesa) => {
    if (!seleccion) return;
    const actualizada = { ...seleccion, estado };
    setMesas(mesas.map((m) => (m.idMesa === actualizada.idMesa ? actualizada : m)));
    setSeleccion(actualizada);
  };

  return (
    <section>
      <div className="page__head">
        <div>
          <h1>Plano de mesas</h1>
          <p className="muted">Estado del salón en tiempo real.</p>
        </div>
        <div className="legend">
          <span><StatusBadge estado="LIBRE" /> {contar('LIBRE')}</span>
          <span><StatusBadge estado="RESERVADA" /> {contar('RESERVADA')}</span>
          <span><StatusBadge estado="OCUPADA" /> {contar('OCUPADA')}</span>
        </div>
      </div>

      <div className="floor">
        <div className="floor__grid">
          {mesas.map((mesa) => (
            <TableCard key={mesa.idMesa} mesa={mesa} seleccionada={seleccion?.idMesa === mesa.idMesa} onSelect={setSeleccion} />
          ))}
        </div>

        <aside className="card panel">
          {seleccion ? (
            <>
              <h2>Mesa {seleccion.numero}</h2>
              <p className="muted">Capacidad: {seleccion.capacidad} personas</p>
              <p>Estado actual: <StatusBadge estado={seleccion.estado} /></p>
              <div className="panel__actions">
                <Button onClick={() => cambiarEstado('OCUPADA')}>Registrar llegada</Button>
                <Button variante="secundario" onClick={() => cambiarEstado('LIBRE')}>Liberar mesa</Button>
              </div>
            </>
          ) : (
            <p className="muted">Selecciona una mesa para ver su detalle y cambiar su estado.</p>
          )}
        </aside>
      </div>
    </section>
  );
}