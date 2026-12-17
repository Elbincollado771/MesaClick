import { useState } from 'react';
import { Chip } from '../components/Chip';
import { historialDemo } from '../data/mockData';
import type { ResultadoAsistencia } from '../types/mesaclick';

type Filtro = 'TODOS' | ResultadoAsistencia;

export function HistoryPage() {
  const [filtro, setFiltro] = useState<Filtro>('TODOS');
  const [busqueda, setBusqueda] = useState('');

  const asistencias = historialDemo.filter((r) => r.resultado === 'ASISTIO').length;
  const inasistencias = historialDemo.length - asistencias;
  const porcentaje = Math.round((asistencias / historialDemo.length) * 100);

  const filas = historialDemo.filter(
    (r) => (filtro === 'TODOS' || r.resultado === filtro) && r.cliente.toLowerCase().includes(busqueda.toLowerCase()),
  );

  return (
    <section>
      <div className="page__head">
        <div>
          <h1>Historial de asistencia</h1>
          <p className="muted">Llegadas e inasistencias registradas por el personal.</p>
        </div>
      </div>

      <div className="stats">
        <div className="stat"><small>Registros</small><strong>{historialDemo.length}</strong></div>
        <div className="stat stat--verde"><small>Asistieron</small><strong>{asistencias}</strong></div>
        <div className="stat stat--rojo"><small>No asistieron</small><strong>{inasistencias}</strong></div>
        <div className="stat stat--indigo"><small>Tasa de asistencia</small><strong>{porcentaje}%</strong></div>
      </div>

      <div className="barra-filtros">
        <div className="chips chips--filtros">
          <Chip activo={filtro === 'TODOS'} onClick={() => setFiltro('TODOS')}>Todos</Chip>
          <Chip activo={filtro === 'ASISTIO'} onClick={() => setFiltro('ASISTIO')}>Asistió</Chip>
          <Chip activo={filtro === 'NO_ASISTIO'} onClick={() => setFiltro('NO_ASISTIO')}>No asistió</Chip>
        </div>
        <input className="buscador" type="search" placeholder="Buscar cliente…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr><th>Reserva</th><th>Cliente</th><th>Mesa</th><th>Fecha de registro</th><th>Resultado</th></tr>
          </thead>
          <tbody>
            {filas.map((r) => (
              <tr key={r.idHistorial}>
                <td data-label="Reserva">#{r.idReserva}</td>
                <td data-label="Cliente"><strong>{r.cliente}</strong></td>
                <td data-label="Mesa">Mesa {r.mesa}</td>
                <td data-label="Fecha">{r.fecha}</td>
                <td data-label="Resultado">
                  <span className={`pildora ${r.resultado === 'ASISTIO' ? 'pildora--ok' : 'pildora--no'}`}>
                    {r.resultado === 'ASISTIO' ? 'Asistió' : 'No asistió'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filas.length === 0 && <p className="vacio">No hay registros con ese filtro.</p>}
      </div>
    </section>
  );
}
