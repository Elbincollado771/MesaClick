import { useEffect } from 'react';

interface Props {
  mensaje: string | null;
  onClose: () => void;
}

// Aviso temporal que confirma una acción (desaparece solo a los 2.5 segundos)
export function Toast({ mensaje, onClose }: Props) {
  useEffect(() => {
    if (!mensaje) return;
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [mensaje, onClose]);

  if (!mensaje) return null;
  return (
    <div className="toast" role="status">
      <span className="toast__icono">✓</span>
      {mensaje}
    </div>
  );
}
