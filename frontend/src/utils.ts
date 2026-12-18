// Funciones de apoyo para fechas (formato local, sin depender de la zona UTC)

export function aISO(fecha: Date) {
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${m}-${d}`;
}

export function proximosDias(cantidad: number) {
  const hoy = new Date();
  return Array.from({ length: cantidad }, (_, i) => {
    const dia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i);
    return {
      iso: aISO(dia),
      semana: i === 0 ? 'Hoy' : dia.toLocaleDateString('es-DO', { weekday: 'short' }).replace('.', ''),
      numero: dia.getDate(),
      mes: dia.toLocaleDateString('es-DO', { month: 'short' }).replace('.', ''),
    };
  });
}

export function fechaLarga(iso: string) {
  const [a, m, d] = iso.split('-').map(Number);
  const texto = new Date(a, m - 1, d).toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long' });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Horarios de reserva: los mismos que HORARIOS_BASE en backend/src/utils/date.ts
export const HORARIOS = [
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30',
];

export const hoyISO = () => aISO(new Date());
