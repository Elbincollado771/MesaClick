// Datos de ejemplo para el prototipo. Siguen los registros de prueba del script SQL.
// En las próximas semanas se reemplazan por llamadas a la API (services/api.ts).
import type { Mesa, RegistroHistorial } from '../types/mesaclick';

export const mesasDemo: Mesa[] = [
  { idMesa: 1, numero: 1, capacidad: 2, activa: true, estado: 'LIBRE' },
  { idMesa: 2, numero: 2, capacidad: 2, activa: true, estado: 'RESERVADA' },
  { idMesa: 3, numero: 3, capacidad: 4, activa: true, estado: 'OCUPADA' },
  { idMesa: 4, numero: 4, capacidad: 4, activa: true, estado: 'RESERVADA' },
  { idMesa: 5, numero: 5, capacidad: 6, activa: true, estado: 'LIBRE' },
  { idMesa: 6, numero: 6, capacidad: 8, activa: true, estado: 'LIBRE' },
];

export const historialDemo: RegistroHistorial[] = [
  { idHistorial: 1, idReserva: 1, cliente: 'Ana Martínez', mesa: 1, fecha: '2026-12-12 19:05', resultado: 'ASISTIO' },
  { idHistorial: 2, idReserva: 2, cliente: 'Luis Gómez', mesa: 3, fecha: '2026-12-12 20:20', resultado: 'NO_ASISTIO' },
  { idHistorial: 3, idReserva: 3, cliente: 'Sofía Pérez', mesa: 5, fecha: '2026-12-13 19:35', resultado: 'ASISTIO' },
];

// Usuario de prueba del script (admin@mesaclick.do). Solo para el prototipo.
export const USUARIO_DEMO = { correo: 'admin@mesaclick.do', password: 'mesaclick123', nombre: 'Elbin Collado' };