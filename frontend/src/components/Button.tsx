import type { ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'primario' | 'secundario' | 'peligro' | 'fantasma';
  ancho?: boolean;
}

// Botón reutilizable. El primario es la acción principal de cada pantalla.
export function Button({ variante = 'primario', ancho = false, className = '', ...props }: Props) {
  return <button className={`btn btn--${variante} ${ancho ? 'btn--ancho' : ''} ${className}`} {...props} />;
}
