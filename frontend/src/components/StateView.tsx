import { Button } from './Button';

interface Props {
  tipo: 'cargando' | 'error' | 'vacio';
  mensaje?: string;
  onReintentar?: () => void;
}

// Estados de una pantalla mientras llegan los datos: cargando, error (con reintentar) o vacío
export function StateView({ tipo, mensaje, onReintentar }: Props) {
  if (tipo === 'cargando') {
    return (
      <div className="estado" role="status">
        <span className="spinner" />
        <p>{mensaje ?? 'Cargando…'}</p>
      </div>
    );
  }
  if (tipo === 'error') {
    return (
      <div className="estado estado--error" role="alert">
        <span className="estado__icono">!</span>
        <p>{mensaje ?? 'No se pudo cargar la información.'}</p>
        {onReintentar && <Button variante="secundario" onClick={onReintentar}>Reintentar</Button>}
      </div>
    );
  }
  return (
    <div className="estado">
      <span className="estado__icono estado__icono--vacio">∅</span>
      <p>{mensaje ?? 'No hay registros para mostrar.'}</p>
    </div>
  );
}
