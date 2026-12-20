# MesaClick — Sistema de Gestión de Reservas y Control de Aforo en Tiempo Real

> Proyecto desarrollado por el equipo **JEY Project** para la asignatura **Seminario de Proyecto II (ISW-411)** — Universidad Abierta para Adultos (UAPA).

---

## Descripción

**MesaClick** es una plataforma web responsiva diseñada para sustituir las agendas de papel y los registros manuales en restaurantes pequeños y medianos (tomando como caso de estudio al **Grupo Gastronómico Cibao** en Santiago de los Caballeros). Su objetivo es evitar reservas duplicadas, reducir las mesas vacías por inasistencias sin aviso y agilizar la operación del salón en horas pico.

> **Estado actual:** Versión Beta funcional (Semana 6) — 7 pantallas conectadas a MySQL 8 mediante API REST + JWT, plano sincronizado con Socket.IO, gestión por enlace con token y correo SMTP (Nodemailer), y pruebas automatizadas de concurrencia.

### Alcance del MVP (v1 — Beta)

- **Portal web para el comensal (`RF-01`, `RF-05`):** consulta de disponibilidad por fecha/personas, registro de reservas sin descargar apps y gestión por enlace con token (`/reserva/gestionar?token=...`) enviado por correo SMTP para confirmar o cancelar.
- **Motor de asignación automática (`RF-02`):** asignación _best-fit_ de la mesa adecuada sin solapamientos, protegido contra reservas simultáneas mediante transacciones InnoDB con bloqueo `FOR UPDATE`.
- **Plano interactivo de mesas en tiempo real (`RF-03`):** visualización sincronizada del salón (`LIBRE`, `RESERVADA` dentro de los próximos 90 minutos, `OCUPADA`) entre dispositivos mediante Socket.IO.
- **Consola administrativa y gestión (`RF-04`, `RF-07`):** creación, modificación y cancelación de reservas desde consola, historial de asistencia (llegadas e inasistencias) y gestión de mesas y usuarios (solo `ADMIN`).

_(Funcionalidades como lista de espera con reasignación automática, perfil predictivo de riesgo y notificaciones por SMS/WhatsApp quedan planificadas para una v2)._

---

## Stack Tecnológico

| Capa                                | Tecnología               | Herramientas y soporte                                                               |
| ----------------------------------- | ------------------------ | ------------------------------------------------------------------------------------ |
| **Frontend (Interfaz Web)**         | React 19 + TypeScript    | Vite 6, React Router 7, Socket.IO Client, Figma                                      |
| **Backend (Lógica y Tiempo Real)**  | Node.js 22+ + TypeScript | Express 4, Prisma ORM 6, bcryptjs, JWT, Socket.IO 4.8, Nodemailer 6                  |
| **Base de Datos**                   | MySQL 8 / MariaDB        | InnoDB, Prisma Schema/Seed, scripts SQL (`database/schema.sql`, `database/seed.sql`) |
| **Gestión, Calidad y Colaboración** | Git / GitHub             | GitHub Actions (CI), `node:test` + `tsx`, Trello, Notion, VS Code, Prettier          |

---

## Integrantes — Equipo JEY Project

| Integrante         | Rol en el equipo                                           | Responsabilidad técnica principal                                                 |
| ------------------ | ---------------------------------------------------------- | --------------------------------------------------------------------------------- |
| **Elbin Collado**  | Líder del proyecto (Scrum Master), Calidad y Documentación | Backend (API REST, Motor de Asignación, WebSockets, SMTP, Pruebas) y Gestión / CI |
| **Jogeiry Pérez**  | Diseño UI/UX                                               | Frontend (React + TypeScript, pantallas responsivas e integración en tiempo real) |
| **Yanely Ledesma** | Analista funcional                                         | Base de Datos (MySQL, diseño relacional, scripts SQL) y QA / Documentación        |

---

## Arquitectura

MesaClick utiliza una **arquitectura Cliente-Servidor en tres capas** organizada en un **monorepo** con comunicación híbrida:

- **Capa Frontend (`frontend/`):** aplicación web SPA construida con React 19 y TypeScript que atiende a dos perfiles: **Comensal** (`BookingPage`, `ConfirmPage` en `/reserva/confirmacion` y `/reserva/gestionar?token=...`) y **Personal/Administrador** (`LoginPage`, `FloorMapPage`, `ReservationsPage`, `HistoryPage`, `ManagementPage`). Se comunica mediante **API REST (HTTP/JSON)** y **WebSockets (Socket.IO)**.
- **Capa Backend (`backend/`):** monolito modular en Node.js, Express y TypeScript. Organiza los dominios (`auth`, `customers`, `tables`, `reservations`, `history`, `users`, `notifications`) bajo el patrón de 3 capas **`routes → controller → service`**, middlewares de autenticación JWT / rol `ADMIN` / manejo de errores (`AppError`), acceso tipado mediante **Prisma ORM**, envío de correos vía **SMTP (Nodemailer)** y servidor **Socket.IO** (`realtime/socket.ts`).
- **Capa de Datos (`database/` + MySQL):** base de datos relacional en **MySQL 8 / MariaDB** con 5 tablas normalizadas en 3FN (`USUARIOS`, `CLIENTES`, `MESAS`, `RESERVAS` e `HISTORIAL`).

### Diagrama de arquitectura

![Diagrama de arquitectura](docs/architecture/diagrama-arquitectura.png)

### Estructura de carpetas del repositorio

```text
MesaClick/
├── .github/workflows/       # Integración continua (ci.yml)
├── .vscode/                 # Configuración y extensiones recomendadas en VS Code
├── backend/                 # API REST + WebSockets (Express, TypeScript, Prisma, Socket.io)
│   ├── prisma/              # schema.prisma (modelo de las 5 tablas) y seed.ts
│   ├── src/
│   │   ├── config/          # Configuración de entorno y cliente Prisma
│   │   ├── middlewares/     # Autenticación JWT, control de rol ADMIN y errores
│   │   ├── modules/         # auth, customers, tables, reservations, history, users, notifications
│   │   ├── realtime/        # Servidor Socket.io para el plano de mesas en tiempo real
│   │   ├── utils/           # AppError y utilidades de fecha (America/Santo_Domingo)
│   │   ├── app.ts           # Configuración de Express y registro de rutas
│   │   └── server.ts        # Punto de entrada HTTP + WebSockets
│   └── tests/               # Pruebas de motor best-fit, concurrencia y tokens (node:test)
├── frontend/                # Interfaz web (React, TypeScript, Vite)
│   └── src/
│       ├── pages/           # Booking, Confirm, Login, FloorMap, Reservations, History, Management
│       ├── components/      # Componentes reutilizables (Modal, StateView, Toast, TableCard, etc.)
│       ├── context/         # AuthContext (sesión JWT)
│       ├── layouts/         # PublicLayout y StaffLayout
│       ├── services/        # Cliente HTTP (api.ts, consola.ts) y WebSockets (socket.ts)
│       └── types/           # Tipos compartidos de TypeScript (mesaclick.ts)
├── database/                # Scripts SQL (schema.sql, seed.sql), migraciones y diagramas DER
├── docs/                    # Contratos API (api-contracts.md), backlog Trello y arquitectura
└── README.md
```

---

## Cómo ejecutar la Versión Beta en local

### Requisitos previos

- **Node.js 22+** y **npm**
- **MySQL 8** o **MariaDB** en ejecución local (XAMPP o MySQL Server en `localhost:3306`)

### 1. Base de datos

Crea la base de datos en MySQL (o ejecuta `database/schema.sql`):

```sql
CREATE DATABASE IF NOT EXISTS mesaclick CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend (`http://localhost:3000`)

```bash
cd backend
npm install
cp .env.example .env
# Ajusta DATABASE_URL en backend/.env (en XAMPP sin clave: mysql://root:@localhost:3306/mesaclick)
# Opcional: configura SMTP_HOST/SMTP_USER/SMTP_PASS para correos reales;
# si no se configuran, Nodemailer usa una cuenta de prueba Ethereal y muestra el enlace en consola.
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

Para ejecutar las pruebas automatizadas (motor de asignación, concurrencia y tokens) y validar el build:

```bash
npm test
npm run typecheck
npm run build
```

### 3. Frontend (`http://localhost:5173`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### 4. Probar la Beta en un celular real (misma red Wi-Fi)

1. Consulta la IP local de tu PC (`ipconfig` en Windows, ej. `192.168.1.10`).
2. En `backend/.env`, agrega esa IP en `CORS_ORIGIN` y `FRONTEND_URL`:
   - `CORS_ORIGIN=http://localhost:5173,http://192.168.1.10:5173`
   - `FRONTEND_URL=http://192.168.1.10:5173`
3. En `frontend/.env`, apunta a la IP del backend:
   - `VITE_API_URL=http://192.168.1.10:3000/api`
   - `VITE_SOCKET_URL=http://192.168.1.10:3000`
4. Levanta el frontend expuesto a la red con `npm run dev -- --host` y abre `http://192.168.1.10:5173` en el navegador del celular.

### Credenciales de prueba (`/admin`)

- **Administrador:** `admin@mesaclick.do` / `mesaclick123`
- **Recepción (Personal):** `recepcion@mesaclick.do` / `mesaclick123`
- **Salón (Personal):** `salon@mesaclick.do` / `mesaclick123`
