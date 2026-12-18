import type { SelectHTMLAttributes } from 'react';

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  etiqueta: string;
  opciones: { valor: string | number; texto: string }[];
  error?: string;
}

// Lista desplegable con etiqueta y mensaje de validación (mismo estilo que TextField)
export function SelectField({ etiqueta, opciones, error, id, ...props }: Props) {
  const campoId = id ?? props.name;
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={campoId}>{etiqueta}</label>
      <select id={campoId} aria-invalid={Boolean(error)} {...props}>
        {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
      </select>
      {error && <span className="field__error">{error}</span>}
    </div>
  );
}
