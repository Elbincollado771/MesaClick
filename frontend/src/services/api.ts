// Cliente HTTP del frontend. Todas las pantallas hablan con el backend desde aquí.
import type {
  AccionReserva,
  Disponibilidad,
  Mesa,
  NuevaReserva,
  RegistroHistorial,
  Reserva,
  Usuario,
} from '../types/mesaclick';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
const CLAVE_TOKEN = 'mesaclick_token';

// Error con el código HTTP para que cada pantalla decida qué mostrar
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function guardarToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(CLAVE_TOKEN, token);
    else sessionStorage.removeItem(CLAVE_TOKEN);
  } catch { /* navegador sin almacenamiento */ }
}

function leerToken(): string | null {
  try { return sessionStorage.getItem(CLAVE_TOKEN); } catch { return null; }
}

// Si el token vence, el AuthProvider registra aquí qué hacer (cerrar sesión)
let alExpirarSesion: (() => void) | null = null;
export function registrarSesionExpirada(fn: (() => void) | null) {
  alExpirarSesion = fn;
}

export async function pedir<T>(ruta: string, opciones: RequestInit = {}, conToken = false): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (conToken) {
    const token = leerToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, { ...opciones, headers: { ...headers, ...(opciones.headers as Record<string, string>) } });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.');
  }

  let cuerpo: { ok?: boolean; data?: T; message?: string } = {};
  try { cuerpo = await respuesta.json(); } catch { /* respuesta sin JSON */ }

  if (!respuesta.ok || cuerpo.ok === false) {
    if (respuesta.status === 401 && conToken) alExpirarSesion?.();
    throw new ApiError(respuesta.status, cuerpo.message ?? 'Ocurrió un error inesperado. Inténtalo de nuevo.');
  }
  return cuerpo.data as T;
}

const json = (body: unknown) => JSON.stringify(body);

export const api = {
  // Públicas (comensal)
  disponibilidad: (fecha: string, personas: number) =>
    pedir<Disponibilidad>(`/reservations/availability?fecha=${fecha}&personas=${personas}`),
  crearReserva: (datos: NuevaReserva) =>
    pedir<Reserva>('/reservations', { method: 'POST', body: json(datos) }),
  // Gestión de la reserva por el comensal con el token del enlace (no hace falta iniciar sesión)
  reservaPorToken: (token: string) =>
    pedir<Reserva>(`/reservations/token/${encodeURIComponent(token)}`),
  confirmarPorToken: (token: string) =>
    pedir<Reserva>(`/reservations/token/${encodeURIComponent(token)}/confirmar`, { method: 'POST' }),
  cancelarPorToken: (token: string) =>
    pedir<Reserva>(`/reservations/token/${encodeURIComponent(token)}/cancelar`, { method: 'POST' }),

  // Personal (requieren token JWT)
  login: (correo: string, password: string) =>
    pedir<{ token: string; usuario: Usuario }>('/auth/login', { method: 'POST', body: json({ correo, password }) }),
  mesas: () => pedir<Mesa[]>('/tables', {}, true),
  sentarClientes: (idMesa: number, cantidadPersonas: number) =>
    pedir<unknown>(`/tables/${idMesa}/ocupar`, { method: 'POST', body: json({ cantidadPersonas }) }, true),
  cambiarEstado: (idReserva: number, accion: AccionReserva) =>
    pedir<unknown>(`/reservations/${idReserva}/estado`, { method: 'PATCH', body: json({ accion }) }, true),
  historial: () => pedir<RegistroHistorial[]>('/history', {}, true),
};

export async function checkHealth(): Promise<{ ok: boolean; service: string; database: string }> {
  const response = await fetch(`${API_URL}/health`);
  if (!response.ok) throw new Error('No se pudo conectar con el backend de MesaClick');
  return response.json();
}
