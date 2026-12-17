import { useEffect, useState } from 'react';
import { Chip } from '../components/Chip';
import { StateView } from '../components/StateView';
import { api } from '../services/api';
import type { RegistroHistorial, ResultadoAsistencia } from '../types/mesaclick';

type Filtro = 'TODOS' | ResultadoAsistencia;

export function HistoryPage() {
  const [registros, setRegistros] = useState<RegistroHistorial[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('TODOS');
  const [busqueda, setBusqueda] = useState('');

  // GET /api/history — registros de HISTORIAL con cliente, mesa y usuario que registró
  const cargar = async () => {
    setCargando(true);
    setError(null);
    try {
      setRegistros(await api.historial());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  if (cargando) return <StateView tipo="cargando" mensaje="Cargando el historial…" />;
  if (error) return <StateView tipo="error" mensaje={error} onReintentar={cargar} />;

  const asistencias = registros.filter((r) => r.resultado === 'ASISTIO').length;
  const inasistencias = registros.length - asistencias;
  const porcentaje = registros.length ? Math.round((asistencias / registros.length) * 100) : 0;

  const filas = registros.filter(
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
        <div className="stat"><small>Registros</small><strong>{registros.length}</strong></div>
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
        {registros.length === 0 ? (
          <StateView tipo="vacio" mensaje="Todavía no hay asistencias registradas." />
        ) : (
          <>
            <table className="table">
              <thead>
                <tr><th>Reserva</th><th>Cliente</th><th>Mesa</th><th>Fecha de registro</th><th>Registró</th><th>Resultado</th></tr>
              </thead>
              <tbody>
                {filas.map((r) => (
                  <tr key={r.idHistorial}>
                    <td data-label="Reserva">#{r.idReserva}</td>
                    <td data-label="Cliente"><strong>{r.cliente}</strong></td>
                    <td data-label="Mesa">Mesa {r.mesa}</td>
                    <td data-label="Fecha">{r.fecha}</td>
                    <td data-label="Registró">{r.registradoPor ?? '—'}</td>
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
          </>
        )}
      </div>
    </section>
  );
}
