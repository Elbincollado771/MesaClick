import { AppError } from './app-error';

export const RESERVATION_DURATION_MINUTES = 90;

export const HORARIOS_BASE = [
  '12:00',
  '12:30',
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '18:00',
  '18:30',
  '19:00',
  '19:30',
  '20:00',
  '20:30',
  '21:00',
  '21:30',
] as const;

// Hora actual en República Dominicana representada en reloj UTC para coincidir 1:1 con MySQL DATETIME
export function nowRDAsUTC(date: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santo_Domingo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return new Date(
    Date.UTC(
      get('year'),
      get('month') - 1,
      get('day'),
      get('hour'),
      get('minute'),
      get('second'),
    ),
  );
}

export function parseFechaHoraUTC(fecha: string, hora: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    throw new AppError(400, 'Formato de fecha no válido (use YYYY-MM-DD).');
  }
  if (!/^\d{2}:\d{2}$/.test(hora)) {
    throw new AppError(400, 'Formato de hora no válido (use HH:mm).');
  }
  const dt = new Date(`${fecha}T${hora}:00.000Z`);
  if (Number.isNaN(dt.getTime())) {
    throw new AppError(400, 'Fecha u hora no válida.');
  }
  return dt;
}

export function startOfDayUTC(fecha: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    throw new AppError(400, 'Formato de fecha no válido (use YYYY-MM-DD).');
  }
  return new Date(`${fecha}T00:00:00.000Z`);
}

export function endOfDayUTC(fecha: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    throw new AppError(400, 'Formato de fecha no válido (use YYYY-MM-DD).');
  }
  return new Date(`${fecha}T23:59:59.999Z`);
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function formatFechaUTC(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatHoraUTC(date: Date): string {
  const h = String(date.getUTCHours()).padStart(2, '0');
  const m = String(date.getUTCMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatFechaHoraUTC(date: Date): string {
  return `${formatFechaUTC(date)} ${formatHoraUTC(date)}`;
}
