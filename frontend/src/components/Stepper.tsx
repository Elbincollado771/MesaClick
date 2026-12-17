interface Props {
  pasos: string[];
  actual: number; // empieza en 1
}

// Barra de progreso del formulario de reserva por pasos
export function Stepper({ pasos, actual }: Props) {
  return (
    <ol className="stepper">
      {pasos.map((paso, i) => {
        const numero = i + 1;
        const estado = numero < actual ? 'hecho' : numero === actual ? 'actual' : 'pendiente';
        return (
          <li key={paso} className={`stepper__paso stepper__paso--${estado}`}>
            <span className="stepper__numero">{estado === 'hecho' ? '✓' : numero}</span>
            <span className="stepper__texto">{paso}</span>
          </li>
        );
      })}
    </ol>
  );
}
