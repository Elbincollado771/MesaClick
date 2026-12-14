import type { Mesa } from '../types/mesaclick';
import { StatusBadge } from './StatusBadge';

interface Props {
  mesa: Mesa;
  seleccionada?: boolean;
  onSelect?: (mesa: Mesa) => void;
}

// Tarjeta de una mesa del plano del salón
export function TableCard({ mesa, seleccionada = false, onSelect }: Props) {
  return (
    <button
      type="button"
      className={`table-card table-card--${mesa.estado.toLowerCase()} ${seleccionada ? 'is-selected' : ''}`}
      onClick={() => onSelect?.(mesa)}
    >
      <span className="table-card__numero">Mesa {mesa.numero}</span>
      <span className="table-card__capacidad">{mesa.capacidad} personas</span>
      <StatusBadge estado={mesa.estado} />
    </button>
  );
}