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
