# Contratos de API REST — MesaClick (Semana 5)

Base URL local: `http://localhost:3000/api`

Formato estándar de respuesta:

- **Éxito (`200` / `201`):** `{ "ok": true, "data": ... }`
- **Error (`400` / `401` / `403` / `404` / `409` / `500`):** `{ "ok": false, "message": "Mensaje legible para mostrar en UI" }`

Las rutas marcadas con **JWT** requieren el header:
`Authorization: Bearer <token>`

---

## 1. Autenticación

### `POST /api/auth/login`

- **Body:** `{ "correo": "admin@mesaclick.do", "password": "mesaclick123" }`
- **Respuesta `200`:**

```json
{
  "ok": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "usuario": {
      "idUsuario": 1,
      "nombre": "Elbin Collado",
      "correo": "admin@mesaclick.do",
      "rol": "ADMIN"
    }
  }
}
```

---

## 2. Mesas (Panel del personal)

### `GET /api/tables` (JWT)

- **Respuesta `200`:**

```json
{
  "ok": true,
  "data": [
    {
      "idMesa": 2,
      "numero": 2,
      "capacidad": 2,
      "activa": true,
      "estado": "RESERVADA",
      "reservaVigente": {
        "idReserva": 5,
        "idMesa": 2,
        "cliente": "Ana Martínez",
        "fecha": "2026-12-16",
        "hora": "21:00",
        "cantidadPersonas": 2,
        "estado": "PENDIENTE"
      }
    }
  ]
}
```

### `POST /api/tables/:id/ocupar` (JWT — botón "Sentar clientes" en mesa LIBRE)

- **Body (opcional):** `{ "nombre": "Cliente en salón", "cantidadPersonas": 2 }`

---

## 3. Reservas

### `GET /api/reservations/availability?fecha=YYYY-MM-DD&personas=N` (Pública)

- **Respuesta `200`:**

```json
{
  "ok": true,
  "data": {
    "fecha": "2026-12-17",
    "cantidadPersonas": 4,
    "horariosDisponibles": [
      "12:00",
      "12:30",
      "13:00",
      "13:30",
      "14:00",
      "14:30",
      "18:00",
      "18:30",
      "19:00",
      "19:30",
      "20:00",
      "20:30",
      "21:00",
      "21:30"
    ],
    "horariosLlenos": ["19:30"]
  }
}
```

### `POST /api/reservations` (Pública)

- **Body:**

```json
{
  "nombre": "Ana Martínez",
  "telefono": "809-555-0101",
  "correo": "ana.martinez@correo.com",
  "fecha": "2026-12-17",
  "hora": "20:00",
  "cantidadPersonas": 2
}
```

- **Respuesta `201`:**

```json
{
  "ok": true,
  "data": {
    "idReserva": 7,
    "codigo": "MC-0007",
    "nombre": "Ana Martínez",
    "telefono": "809-555-0101",
    "correo": "ana.martinez@correo.com",
    "fecha": "2026-12-17",
    "hora": "20:00",
    "cantidadPersonas": 2,
    "estado": "PENDIENTE",
    "mesa": { "idMesa": 1, "numero": 1, "capacidad": 2 }
  }
}
```

### `GET /api/reservations/:id` (Pública — acepta `7` o `MC-0007`)

- **Respuesta `200`:** mismo objeto `data` que `POST /api/reservations`.

### `PATCH /api/reservations/:id/estado` (JWT — acciones del plano)

- **Body:** `{ "accion": "LLEGADA" }` o `"NO_ASISTIO"` o `"LIBERAR"` (también acepta `{ "estado": "OCUPADA" | "NO_ASISTIO" | "FINALIZADA" }`).
- **Efecto:** actualiza `RESERVAS.estado` y registra/actualiza `HISTORIAL` (`ASISTIO` o `NO_ASISTIO`).

### `PATCH /api/reservations/:id/cancelar` (Pública — cancelación del comensal)

- **Respuesta `200`:** devuelve la reserva con `"estado": "CANCELADA"`.

---

## 4. Historial (Panel del personal)

### `GET /api/history` (JWT)

- **Respuesta `200`:**

```json
{
  "ok": true,
  "data": [
    {
      "idHistorial": 1,
      "idReserva": 1,
      "cliente": "Ana Martínez",
      "correoCliente": "ana.martinez@correo.com",
      "mesa": 1,
      "fecha": "2026-12-14 19:05",
      "resultado": "ASISTIO",
      "registradoPor": "María Rodríguez"
    }
  ]
}
```

---

## 5. Consola de reservas del personal (HU-04 y HU-05 — JWT)

### `GET /api/reservations?fecha=YYYY-MM-DD` (JWT)

- Lista todas las reservas del día seleccionado ordenadas por hora, incluyendo `registradoPor` (`string | null`, `null` si fue creada por el comensal desde la web).

### `POST /api/reservations/consola` (JWT)

- **Body:** mismo formato que `POST /api/reservations`.
- **Diferencia:** guarda `idUsuario` del personal autenticado y devuelve `registradoPor` con su nombre. Emite `mesa:actualizada`.

### `PATCH /api/reservations/:id` (JWT)

- **Body:** `{ "fecha": "2026-12-20", "hora": "20:00", "cantidadPersonas": 4 }`
- **Efecto:** solo aplica a reservas `PENDIENTE` o `CONFIRMADA`; reasigna la mesa óptima sin solapes (excluyendo la propia reserva) y emite `mesa:actualizada`.

---

## 6. Gestión de mesas y usuarios (HU-06 — JWT + Rol `ADMIN`)

### `GET /api/tables/config` (ADMIN)

- Lista todas las mesas (activas e inactivas): `{ idMesa, numero, capacidad, activa }`.

### `POST /api/tables` (ADMIN)

- **Body:** `{ "numero": 7, "capacidad": 4 }` -> `201 Created`.

### `PATCH /api/tables/:id` (ADMIN)

- **Body (campos opcionales):** `{ "numero": 7, "capacidad": 6, "activa": false }`.
- Devuelve `409` si se intenta desactivar una mesa con reservas `PENDIENTE`, `CONFIRMADA` u `OCUPADA`.

### `GET /api/users` (ADMIN)

- Lista usuarios del sistema sin `password_hash`: `{ idUsuario, nombre, correo, rol, activo }`.

### `POST /api/users` (ADMIN)

- **Body:** `{ "nombre": "Juan Pérez", "correo": "juan@mesaclick.do", "rol": "PERSONAL", "password": "Password123" }` (mínimo 8 caracteres) -> `201 Created`.

### `PATCH /api/users/:id` (ADMIN)

- **Body (campos opcionales):** `{ "nombre", "correo", "rol", "activo", "password" }`.
- Impide que un administrador cambie su propio rol o se desactive a sí mismo (`400`).

---

## 7. Tiempo real (WebSockets — Socket.IO)

- **Evento emitido por el servidor:** `mesa:actualizada`
- **Payload:** `{ "idMesa": number, "estado": "LIBRE" | "RESERVADA" | "OCUPADA" | "INACTIVA" }`
- **Cuándo se emite:** al crear reserva (web o consola), modificar reserva, cancelar reserva, cambiar estado (`LLEGADA`, `NO_ASISTIO`, `LIBERAR`), sentar clientes (`POST /api/tables/:id/ocupar`), y al crear o actualizar una mesa.
