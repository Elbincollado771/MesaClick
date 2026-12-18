import { useEffect, type ReactNode } from 'react';

interface Props {
  titulo: string;
  abierto: boolean;
  onCerrar: () => void;
  children: ReactNode;
}

// Ventana para formularios: centrada en computadora y como hoja inferior en el celular.
// Se cierra con la X, tocando el fondo o con la tecla Escape.
export function Modal({ titulo, abierto, onCerrar, children }: Props) {
  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [abierto, onCerrar]);

  if (!abierto) return null;
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="modal__fondo" onClick={onCerrar} />
      <section className="modal__caja">
        <div className="modal__cabeza">
          <h2>{titulo}</h2>
          <button type="button" className="detalle__cerrar modal__cerrar" onClick={onCerrar} aria-label="Cerrar">✕</button>
        </div>
        {children}
      </section>
    </div>
  );
}
