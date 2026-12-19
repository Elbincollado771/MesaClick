// Consola del personal (HU-04 y HU-05) y administración de mesas y usuarios (HU-06).
//
// Estas rutas todavía no existen en el backend. Mientras Elbin las publica, MODO_DEMO = true
// hace que las pantallas funcionen con datos de ejemplo en memoria (se pierden al recargar).
// Cuando estén listas, basta con poner MODO_DEMO = false: las pantallas no cambian.
import { ApiError, pedir } from './api';
import type {
  CambiosReserva,
  CambiosUsuario,
  EstadoReserva,
  MesaConfig,
  NuevaMesa,
  NuevaReserva,
  NuevoUsuario,
  ReservaConsola,
  UsuarioGestion,
} from '../types/mesaclick';
import { aISO, hoyISO } from '../utils';

export const MODO_DEMO = false;

const json = (body: unknown) => JSON.stringify(body);

// ===== Rutas propuestas al backend (se usan con MODO_DEMO = false) =====
const real = {
  reservas: (fecha: string) =>
    pedir<ReservaConsola[]>(`/reservations?fecha=${fecha}`, {}, true),
  crearReserva: (datos: NuevaReserva) =>
    pedir<ReservaConsola>(
      '/reservations/consola',
      { method: 'POST', body: json(datos) },
      true,
    ),
  modificarReserva: (idReserva: number, cambios: CambiosReserva) =>
    pedir<ReservaConsola>(
      `/reservations/${idReserva}`,
      { method: 'PATCH', body: json(cambios) },
      true,
    ),
  cancelarReserva: (idReserva: number) =>
    pedir<ReservaConsola>(
      `/reservations/${idReserva}/cancelar`,
      { method: 'PATCH' },
      true,
    ),

  mesas: () => pedir<MesaConfig[]>('/tables/config', {}, true),
  crearMesa: (datos: NuevaMesa) =>
    pedir<MesaConfig>('/tables', { method: 'POST', body: json(datos) }, true),
  modificarMesa: (idMesa: number, cambios: Partial<MesaConfig>) =>
    pedir<MesaConfig>(
      `/tables/${idMesa}`,
      { method: 'PATCH', body: json(cambios) },
      true,
    ),

  usuarios: () => pedir<UsuarioGestion[]>('/users', {}, true),
  crearUsuario: (datos: NuevoUsuario) =>
    pedir<UsuarioGestion>(
      '/users',
      { method: 'POST', body: json(datos) },
      true,
    ),
  modificarUsuario: (
    idUsuario: number,
    cambios: Partial<CambiosUsuario & { activo: boolean }>,
  ) =>
    pedir<UsuarioGestion>(
      `/users/${idUsuario}`,
      { method: 'PATCH', body: json(cambios) },
      true,
    ),
};

// ===== Datos de ejemplo (los mismos nombres que database/seed.sql) =====
const DURACION_MIN = 90; // igual que RESERVATION_DURATION_MINUTES del backend
const ESTADOS_QUE_OCUPAN: EstadoReserva[] = [
  'PENDIENTE',
  'CONFIRMADA',
  'OCUPADA',
];

const diaMas = (n: number) => {
  const d = new Date();
  return aISO(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
};

const demoMesas: MesaConfig[] = [
  { idMesa: 1, numero: 1, capacidad: 2, activa: true },
  { idMesa: 2, numero: 2, capacidad: 2, activa: true },
  { idMesa: 3, numero: 3, capacidad: 4, activa: true },
  { idMesa: 4, numero: 4, capacidad: 4, activa: true },
  { idMesa: 5, numero: 5, capacidad: 6, activa: true },
  { idMesa: 6, numero: 6, capacidad: 8, activa: true },
];

const demoUsuarios: UsuarioGestion[] = [
  {
    idUsuario: 1,
    nombre: 'Elbin Collado',
    correo: 'admin@mesaclick.do',
    rol: 'ADMIN',
    activo: true,
  },
  {
    idUsuario: 2,
    nombre: 'María Rodríguez',
    correo: 'recepcion@mesaclick.do',
    rol: 'PERSONAL',
    activo: true,
  },
  {
    idUsuario: 3,
    nombre: 'Carlos Santana',
    correo: 'salon@mesaclick.do',
    rol: 'PERSONAL',
    activo: true,
  },
];

function reservaDemo(
  idReserva: number,
  nombre: string,
  telefono: string,
  correo: string,
  fecha: string,
  hora: string,
  cantidadPersonas: number,
  idMesa: number,
  estado: EstadoReserva,
  registradoPor: string | null,
): ReservaConsola {
  const m = demoMesas.find((x) => x.idMesa === idMesa)!;
  return {
    idReserva,
    codigo: `MC-${String(idReserva).padStart(4, '0')}`,
    nombre,
    telefono,
    correo,
    fecha,
    hora,
    cantidadPersonas,
    estado,
    registradoPor,
    mesa: { idMesa: m.idMesa, numero: m.numero, capacidad: m.capacidad },
  };
}

const demoReservas: ReservaConsola[] = [
  reservaDemo(
    101,
    'Ana Martínez',
    '809-555-0101',
    'ana.martinez@correo.com',
    diaMas(0),
    '19:00',
    2,
    1,
    'CONFIRMADA',
    null,
  ),
  reservaDemo(
    102,
    'Luis Gómez',
    '809-555-0102',
    'luis.gomez@correo.com',
    diaMas(0),
    '20:00',
    4,
    3,
    'PENDIENTE',
    'María Rodríguez',
  ),
  reservaDemo(
    103,
    'Sofía Pérez',
    '829-555-0103',
    'sofia.perez@correo.com',
    diaMas(0),
    '13:00',
    5,
    5,
    'FINALIZADA',
    null,
  ),
  reservaDemo(
    104,
    'Pedro Castillo',
    '849-555-0104',
    'pedro.castillo@correo.com',
    diaMas(0),
    '21:00',
    3,
    4,
    'CANCELADA',
    null,
  ),
  reservaDemo(
    105,
    'Ana Martínez',
    '809-555-0101',
    'ana.martinez@correo.com',
    diaMas(1),
    '18:30',
    2,
    2,
    'PENDIENTE',
    'Carlos Santana',
  ),
  reservaDemo(
    106,
    'Luis Gómez',
    '809-555-0102',
    'luis.gomez@correo.com',
    diaMas(2),
    '20:30',
    7,
    6,
    'PENDIENTE',
    null,
  ),
];

let siguienteReserva = 107;
let siguienteMesa = 7;
let siguienteUsuario = 4;

const espera = () => new Promise((r) => setTimeout(r, 350));
const copia = <T>(x: T): T => structuredClone(x);
const minutos = (fecha: string, hora: string) =>
  Date.parse(`${fecha}T${hora}:00Z`) / 60000;

// Mismas validaciones que reservations.service.ts del backend
function validarReserva(fecha: string, hora: string, personas: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha))
    throw new ApiError(400, 'Formato de fecha no válido (use YYYY-MM-DD).');
  if (!/^\d{2}:\d{2}$/.test(hora))
    throw new ApiError(400, 'Formato de hora no válido (use HH:mm).');
  if (!Number.isInteger(personas) || personas <= 0)
    throw new ApiError(400, 'La cantidad de personas debe ser mayor que cero.');
  const ahora = new Date();
  if (
    minutos(fecha, hora) <
    minutos(
      hoyISO(),
      `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`,
    )
  ) {
    throw new ApiError(
      400,
      'No se puede crear una reserva en una fecha u hora pasada.',
    );
  }
}

// Motor de asignación: la mesa activa más pequeña donde cabe el grupo y que no choque de horario
function asignarMesa(
  fecha: string,
  hora: string,
  personas: number,
  ignorar?: number,
) {
  const inicio = minutos(fecha, hora);
  const candidatas = demoMesas
    .filter((m) => m.activa && m.capacidad >= personas)
    .sort((a, b) => a.capacidad - b.capacidad || a.numero - b.numero);
  if (candidatas.length === 0)
    throw new ApiError(
      400,
      'No contamos con mesas con capacidad para ese grupo.',
    );

  const libre = candidatas.find(
    (m) =>
      !demoReservas.some(
        (r) =>
          r.idReserva !== ignorar &&
          r.mesa?.idMesa === m.idMesa &&
          ESTADOS_QUE_OCUPAN.includes(r.estado) &&
          minutos(r.fecha, r.hora) < inicio + DURACION_MIN &&
          minutos(r.fecha, r.hora) + DURACION_MIN > inicio,
      ),
  );
  if (!libre)
    throw new ApiError(
      409,
      'No hay mesas disponibles para ese horario. Por favor selecciona otra hora.',
    );
  return {
    idMesa: libre.idMesa,
    numero: libre.numero,
    capacidad: libre.capacidad,
  };
}

function buscarReserva(idReserva: number) {
  const r = demoReservas.find((x) => x.idReserva === idReserva);
  if (!r) throw new ApiError(404, 'Reserva no encontrada.');
  if (r.estado !== 'PENDIENTE' && r.estado !== 'CONFIRMADA') {
    throw new ApiError(
      409,
      `No se puede cambiar una reserva en estado ${r.estado}.`,
    );
  }
  return r;
}

const demo: typeof real = {
  async reservas(fecha) {
    await espera();
    return copia(
      demoReservas
        .filter((r) => r.fecha === fecha)
        .sort((a, b) => a.hora.localeCompare(b.hora)),
    );
  },
  async crearReserva(d) {
    await espera();
    validarReserva(d.fecha, d.hora, d.cantidadPersonas);
    const mesa = asignarMesa(d.fecha, d.hora, d.cantidadPersonas);
    const nueva: ReservaConsola = {
      ...d,
      idReserva: siguienteReserva,
      codigo: `MC-${String(siguienteReserva).padStart(4, '0')}`,
      estado: 'PENDIENTE',
      mesa,
      registradoPor: 'Tú (consola)',
    };
    siguienteReserva += 1;
    demoReservas.push(nueva);
    return copia(nueva);
  },
  async modificarReserva(idReserva, c) {
    await espera();
    const r = buscarReserva(idReserva);
    validarReserva(c.fecha, c.hora, c.cantidadPersonas);
    r.mesa = asignarMesa(c.fecha, c.hora, c.cantidadPersonas, idReserva);
    Object.assign(r, c);
    return copia(r);
  },
  async cancelarReserva(idReserva) {
    await espera();
    const r = buscarReserva(idReserva);
    r.estado = 'CANCELADA';
    return copia(r);
  },

  async mesas() {
    await espera();
    return copia([...demoMesas].sort((a, b) => a.numero - b.numero));
  },
  async crearMesa(d) {
    await espera();
    if (demoMesas.some((m) => m.numero === d.numero))
      throw new ApiError(409, `Ya existe la mesa ${d.numero}.`);
    const nueva = { ...d, idMesa: siguienteMesa, activa: true };
    siguienteMesa += 1;
    demoMesas.push(nueva);
    return copia(nueva);
  },
  async modificarMesa(idMesa, c) {
    await espera();
    const m = demoMesas.find((x) => x.idMesa === idMesa);
    if (!m) throw new ApiError(404, 'Mesa no encontrada.');
    if (
      c.numero !== undefined &&
      demoMesas.some((x) => x.numero === c.numero && x.idMesa !== idMesa)
    ) {
      throw new ApiError(409, `Ya existe la mesa ${c.numero}.`);
    }
    const pendientes = demoReservas.some(
      (r) => r.mesa?.idMesa === idMesa && ESTADOS_QUE_OCUPAN.includes(r.estado),
    );
    if (c.activa === false && pendientes) {
      throw new ApiError(
        409,
        'La mesa tiene reservas pendientes u ocupadas. Reasígnalas o cancélalas antes de desactivarla.',
      );
    }
    Object.assign(m, c);
    return copia(m);
  },

  async usuarios() {
    await espera();
    return copia(demoUsuarios);
  },
  async crearUsuario(d) {
    await espera();
    const correo = d.correo.trim().toLowerCase();
    if (demoUsuarios.some((u) => u.correo === correo))
      throw new ApiError(409, 'Ya existe un usuario con ese correo.');
    const nuevo: UsuarioGestion = {
      idUsuario: siguienteUsuario,
      nombre: d.nombre,
      correo,
      rol: d.rol,
      activo: true,
    };
    siguienteUsuario += 1;
    demoUsuarios.push(nuevo);
    return copia(nuevo);
  },
  async modificarUsuario(idUsuario, c) {
    await espera();
    const u = demoUsuarios.find((x) => x.idUsuario === idUsuario);
    if (!u) throw new ApiError(404, 'Usuario no encontrado.');
    const correo = c.correo?.trim().toLowerCase();
    if (
      correo &&
      demoUsuarios.some((x) => x.correo === correo && x.idUsuario !== idUsuario)
    ) {
      throw new ApiError(409, 'Ya existe un usuario con ese correo.');
    }
    Object.assign(u, c, correo ? { correo } : {});
    return copia(u);
  },
};

export const consola = MODO_DEMO ? demo : real;
