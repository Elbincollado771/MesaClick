# Contratos de API REST y WebSockets — MesaClick

Documento de coordinación entre Frontend (`frontend/`) y Backend (`backend/`).

## Endpoints MVP

| Método | Ruta | Propósito |
|---|---|---|
| GET | `/api/health` | Verifica estado del servidor y conexión a MySQL |
| POST | `/api/auth/login` | Inicio de sesión de administrador/empleado |
| GET / POST / PATCH | `/api/tables` | Consultar, crear y cambiar estado de mesas |
| GET / POST / PATCH | `/api/reservations` | Crear reserva (con asignación automática) y gestionar reservas |
| POST | `/api/reservations/:token/confirm` | Confirmación del comensal desde enlace de correo |
| POST | `/api/reservations/:token/cancel` | Cancelación del comensal desde enlace de correo |
| GET | `/api/history` | Consultar historial de asistencia y cambios |

## Eventos WebSocket (Socket.io)

- `mesa:actualizada`: emitido por el servidor cuando cambia el estado de una mesa (`DISPONIBLE`, `RESERVADA`, `OCUPADA`) para actualizar el mapa en tiempo real.
