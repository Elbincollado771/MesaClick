import { MODO_DEMO } from '../services/consola';

// Aviso visible mientras la pantalla funciona con datos de ejemplo (ver services/consola.ts)
export function AvisoDemo() {
  if (!MODO_DEMO) return null;
  return (
    <p className="aviso-demo">
      <strong>Modo demostración:</strong> esta pantalla usa datos de ejemplo mientras el backend publica sus rutas.
      Los cambios no se guardan en la base de datos y se pierden al recargar.
    </p>
  );
}
