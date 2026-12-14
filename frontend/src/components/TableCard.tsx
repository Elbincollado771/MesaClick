import type { Mesa } from '../types/mesaclick';

interface Props {
  mesa: Mesa;
  seleccionada?: boolean;
  atenuada?: boolean;
  onSelect?: (mesa: Mesa) => void;
}

// Mesa del plano del salón. La forma depende de la capacidad y las sillas se dibujan alrededor.
export function TableCard({ mesa, seleccionada = false, atenuada = false, onSelect }: Props) {
  const forma = mesa.capacidad <= 2 ? 'redonda' : mesa.capacidad <= 4 ? 'cuadrada' : 'larga';
  const sillasPorLado = Math.ceil(mesa.capacidad / 2);

  return (
    <button
      type="button"
      className={`mesa mesa--${mesa.estado.toLowerCase()} mesa--${forma} ${seleccionada ? 'is-selected' : ''} ${atenuada ? 'is-dimmed' : ''}`}
      onClick={() => onSelect?.(mesa)}
      aria-label={`Mesa ${mesa.numero}, ${mesa.capacidad} personas, ${mesa.estado.toLowerCase()}`}
    >
      <span className="mesa__sillas">{Array.from({ length: sillasPorLado }, (_, i) => <i key={i} />)}</span>
      <span className="mesa__tablero">
        <strong>{mesa.numero}</strong>
        <small>{mesa.capacidad} pers.</small>
      </span>
      <span className="mesa__sillas">{Array.from({ length: mesa.capacidad - sillasPorLado }, (_, i) => <i key={i} />)}</span>
    </button>
  );
}
