// Tipos alineados con el diccionario de datos (Bloque A de la ficha de la Semana 4)

export type EstadoMesa = 'LIBRE' | 'RESERVADA' | 'OCUPADA';

export type EstadoReserva =
  | 'PENDIENTE'
  | 'CONFIRMADA'
  | 'CANCELADA'
  | 'OCUPADA'
  | 'FINALIZADA'
  | 'NO_ASISTIO';

export type ResultadoAsistencia = 'ASISTIO' | 'NO_ASISTIO';

export interface Mesa {
  idMesa: number;
  numero: number;
  capacidad: number;
  activa: boolean;
  // El estado no se guarda en MESAS: se calcula a partir de la reserva vigente
  estado: EstadoMesa;
}

// Reserva vigente de una mesa, como la mostrará el plano (RESERVAS + CLIENTES)
export interface ReservaMesa {
  idReserva: number;
  idMesa: number;
  cliente: string;
  hora: string;
  cantidadPersonas: number;
  estado: EstadoReserva;
}

export interface RegistroHistorial {
  idHistorial: number;
  idReserva: number;
  cliente: string;
  mesa: number;
  fecha: string;
  resultado: ResultadoAsistencia;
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

export interface ReservaConfirmada extends NuevaReserva {
  codigo: string;
}
