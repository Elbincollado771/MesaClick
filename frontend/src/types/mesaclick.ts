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
  // Clave secreta para consultar, confirmar o cancelar sin iniciar sesión.
  // Solo la devuelve POST /api/reservations (y va en el enlace del correo).
  token?: string;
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

// ===== Consola del personal y administración (HU-04, HU-05 y HU-06) =====
// Contratos propuestos al backend; mientras no existan, services/consola.ts usa datos de ejemplo.

// Reserva tal como se lista en la consola: la de la API más quién la registró
export interface ReservaConsola extends Reserva {
  registradoPor: string | null; // nulo si el comensal reservó desde la web
}

// Lo que el personal puede cambiar de una reserva existente
export interface CambiosReserva {
  fecha: string;
  hora: string;
  cantidadPersonas: number;
}

export interface NuevaMesa {
  numero: number;
  capacidad: number;
}

export interface MesaConfig extends NuevaMesa {
  idMesa: number;
  activa: boolean;
}

export interface UsuarioGestion extends Usuario {
  activo: boolean;
}

export interface NuevoUsuario {
  nombre: string;
  correo: string;
  rol: RolUsuario;
  password: string;
}

export type CambiosUsuario = Pick<Usuario, 'nombre' | 'correo' | 'rol'>;
