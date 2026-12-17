// Tipos alineados con el diccionario de datos y con los contratos de la API (docs/api-contracts.md)

export type EstadoMesa = 'LIBRE' | 'RESERVADA' | 'OCUPADA';

export type EstadoReserva =
  | 'PENDIENTE'
  | 'CONFIRMADA'
  | 'CANCELADA'
  | 'OCUPADA'
  | 'FINALIZADA'
  | 'NO_ASISTIO';

export type ResultadoAsistencia = 'ASISTIO' | 'NO_ASISTIO';
export type RolUsuario = 'ADMIN' | 'PERSONAL';

export interface Usuario {
  idUsuario: number;
  nombre: string;
  correo: string;
  rol: RolUsuario;
}

// Reserva vigente de una mesa, como la devuelve GET /api/tables (RESERVAS + CLIENTES)
export interface ReservaMesa {
  idReserva: number;
  idMesa: number;
  cliente: string;
  fecha: string;
  hora: string;
  cantidadPersonas: number;
  estado: EstadoReserva;
}

export interface Mesa {
  idMesa: number;
  numero: number;
  capacidad: number;
  activa: boolean;
  // El estado no se guarda en MESAS: el backend lo calcula a partir de la reserva vigente
  estado: EstadoMesa;
  reservaVigente: ReservaMesa | null;
}

export interface RegistroHistorial {
  idHistorial: number;
  idReserva: number;
  cliente: string;
  correoCliente?: string;
  mesa: number;
  fecha: string;
  resultado: ResultadoAsistencia;
  registradoPor?: string | null;
}

// Datos que captura el formulario de reserva del comensal (CLIENTES + RESERVAS)
export interface NuevaReserva {
  nombre: string;
  telefono: string;
  correo: string;
  fecha: string; // con la hora forma el campo "inicio" de RESERVAS
  hora: string;
  cantidadPersonas: number;
}

// Reserva guardada, como la devuelven POST /api/reservations y GET /api/reservations/:id
export interface Reserva extends NuevaReserva {
  idReserva: number;
  codigo: string;
  estado: EstadoReserva;
  mesa: { idMesa: number; numero: number; capacidad: number } | null;
}

export interface Disponibilidad {
  fecha: string;
  cantidadPersonas: number;
  horariosDisponibles: string[];
  horariosLlenos: string[];
}

export type AccionReserva = 'LLEGADA' | 'NO_ASISTIO' | 'LIBERAR';
