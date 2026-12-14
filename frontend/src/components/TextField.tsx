import type { InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string;
  error?: string;
}

// Campo de texto con etiqueta y mensaje de validación
export function TextField({ etiqueta, error, id, ...props }: Props) {
  const campoId = id ?? props.name;
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={campoId}>{etiqueta}</label>
      <input id={campoId} aria-invalid={Boolean(error)} {...props} />
      {error && <span className="field__error">{error}</span>}
    </div>
  );
}
