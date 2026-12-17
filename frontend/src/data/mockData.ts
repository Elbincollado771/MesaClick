// Datos de ejemplo para el prototipo. Siguen los registros de prueba del script SQL.
// En las próximas semanas se reemplazan por llamadas a la API (services/api.ts).
import type { Mesa, RegistroHistorial, ReservaMesa } from '../types/mesaclick';

export const mesasDemo: Mesa[] = [
  { idMesa: 1, numero: 1, capacidad: 2, activa: true, estado: 'LIBRE' },
  { idMesa: 2, numero: 2, capacidad: 2, activa: true, estado: 'RESERVADA' },
  { idMesa: 3, numero: 3, capacidad: 4, activa: true, estado: 'OCUPADA' },
  { idMesa: 4, numero: 4, capacidad: 4, activa: true, estado: 'RESERVADA' },
  { idMesa: 5, numero: 5, capacidad: 6, activa: true, estado: 'LIBRE' },
  { idMesa: 6, numero: 6, capacidad: 8, activa: true, estado: 'LIBRE' },
];

// Reservas vigentes que se muestran al tocar una mesa en el plano
export const reservasDemo: ReservaMesa[] = [
  { idReserva: 5, idMesa: 2, cliente: 'Ana Martínez', hora: '21:00', cantidadPersonas: 2, estado: 'PENDIENTE' },
  { idReserva: 6, idMesa: 3, cliente: 'Sofía Pérez', hora: '19:30', cantidadPersonas: 4, estado: 'OCUPADA' },
  { idReserva: 4, idMesa: 4, cliente: 'Pedro Castillo', hora: '20:00', cantidadPersonas: 3, estado: 'CONFIRMADA' },
];

export const historialDemo: RegistroHistorial[] = [
  { idHistorial: 1, idReserva: 1, cliente: 'Ana Martínez', mesa: 1, fecha: '2026-12-12 19:05', resultado: 'ASISTIO' },
  { idHistorial: 2, idReserva: 2, cliente: 'Luis Gómez', mesa: 3, fecha: '2026-12-12 20:20', resultado: 'NO_ASISTIO' },
  { idHistorial: 3, idReserva: 3, cliente: 'Sofía Pérez', mesa: 5, fecha: '2026-12-13 19:35', resultado: 'ASISTIO' },
];

// Horarios que el restaurante ofrece y los que ya están llenos (simulado)
export const horariosDisponibles = [
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30',
];
export const horariosLlenos = ['13:00', '19:30', '20:00'];

// Usuario de prueba del script (admin@mesaclick.do). Solo para el prototipo.
export const USUARIO_DEMO = { correo: 'admin@mesaclick.do', password: 'mesaclick123', nombre: 'Elbin Collado' };
