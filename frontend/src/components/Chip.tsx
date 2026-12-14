import type { ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  activo?: boolean;
}

// Ficha seleccionable: personas, días, horarios y filtros
export function Chip({ activo = false, className = '', ...props }: Props) {
  return <button type="button" aria-pressed={activo} className={`chip ${activo ? 'chip--activo' : ''} ${className}`} {...props} />;
}
