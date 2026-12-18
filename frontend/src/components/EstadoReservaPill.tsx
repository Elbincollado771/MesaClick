import type { EstadoReserva } from '../types/mesaclick';

export const ETIQUETA_ESTADO: Record<EstadoReserva, { texto: string; clase: string }> = {
  PENDIENTE: { texto: 'Pendiente', clase: 'pildora--pendiente' },
  CONFIRMADA: { texto: 'Confirmada', clase: 'pildora--ok' },
  CANCELADA: { texto: 'Cancelada', clase: 'pildora--no' },
  OCUPADA: { texto: 'En curso', clase: 'pildora--ok' },
  FINALIZADA: { texto: 'Finalizada', clase: 'pildora--ok' },
  NO_ASISTIO: { texto: 'No asistió', clase: 'pildora--no' },
};

// Indicador del estado de una reserva (confirmación del comensal y consola del personal)
export function EstadoReservaPill({ estado }: { estado: EstadoReserva }) {
  const { texto, clase } = ETIQUETA_ESTADO[estado];
  return <span className={`pildora ${clase}`}>{texto}</span>;
}
