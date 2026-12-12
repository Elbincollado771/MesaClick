export type EstadoMesa = 'DISPONIBLE' | 'RESERVADA' | 'OCUPADA';

export type EstadoReserva =
  | 'PENDIENTE'
  | 'CONFIRMADA'
  | 'OCUPADA'
  | 'COMPLETADA'
  | 'CANCELADA'
  | 'NO_SHOW';

export interface Mesa {
  idMesa: number;
  numero: number;
  capacidad: number;
  estado: EstadoMesa;
}

export interface Reserva {
  idReserva: number;
  idCliente: number;
  idMesa: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  cantidadPersonas: number;
  estado: EstadoReserva;
}
