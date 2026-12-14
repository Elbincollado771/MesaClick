import type { ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'primario' | 'secundario';
}

// Botón reutilizable. El primario es la acción principal de cada pantalla.
export function Button({ variante = 'primario', className = '', ...props }: Props) {
  return <button className={`btn btn--${variante} ${className}`} {...props} />;
}