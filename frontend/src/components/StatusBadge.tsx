import type { EstadoMesa } from '../types/mesaclick';

const etiquetas: Record<EstadoMesa, string> = {
  LIBRE: 'Libre',
  RESERVADA: 'Reservada',
  OCUPADA: 'Ocupada',
};

interface Props {
  estado: EstadoMesa;
}

// Indicador de estado de una mesa (libre, reservada u ocupada)
export function StatusBadge({ estado }: Props) {
  return (
    <span className={`badge badge--${estado.toLowerCase()}`}>
      <span className="badge__punto" />
      {etiquetas[estado]}
    </span>
  );
}
