import { historialDemo } from '../data/mockData';

export function HistoryPage() {
  return (
    <section>
      <div className="page__head">
        <div>
          <h1>Historial de asistencia</h1>
          <p className="muted">Llegadas e inasistencias registradas por el personal.</p>
        </div>
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr><th>Reserva</th><th>Cliente</th><th>Mesa</th><th>Fecha de registro</th><th>Resultado</th></tr>
          </thead>
          <tbody>
            {historialDemo.map((r) => (
              <tr key={r.idHistorial}>
                <td>#{r.idReserva}</td>
                <td>{r.cliente}</td>
                <td>{r.mesa}</td>
                <td>{r.fecha}</td>
                <td>
                  <span className={`badge ${r.resultado === 'ASISTIO' ? 'badge--libre' : 'badge--ocupada'}`}>
                    {r.resultado === 'ASISTIO' ? 'Asistió' : 'No asistió'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}