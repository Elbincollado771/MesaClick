# MesaClick — Sistema de Gestión de Reservas y Control de Aforo en Tiempo Real

> Proyecto desarrollado por el equipo **JEY Project** para la asignatura **Seminario de Proyecto II (ISW-411)** — Universidad Abierta para Adultos (UAPA).
> 

---

## Descripción

**MesaClick** es una plataforma web responsiva diseñada para sustituir las agendas de papel y los registros manuales en restaurantes pequeños y medianos (tomando como caso de estudio al **Grupo Gastronómico Cibao** en Santiago de los Caballeros). Su objetivo es evitar reservas duplicadas, reducir las mesas vacías por inasistencias sin aviso y agilizar la operación del salón en horas pico.

> Estructura del proyecto configurada tras la clínica técnica de la Semana 3 (Seminario de Proyecto II).

### Alcance del MVP (v1)

- **Portal web para el comensal (`RF-01`):** consulta de disponibilidad y registro de reservas desde cualquier dispositivo sin instalar aplicaciones, con enlace por correo para confirmar o cancelar.
- **Motor de asignación automática (`RF-02`):** recomendación y asignación de la mesa adecuada según el tamaño del grupo y la disponibilidad del horario sin solapamientos.
- **Plano interactivo de mesas en tiempo real (`RF-03`):** visualización sincronizada del salón (`LIBRE`, `RESERVADA`, `OCUPADA`) entre las tabletas y computadoras del personal.
- **Consola administrativa (`RF-07`):** creación, modificación y cancelación de reservas, gestión de mesas y registro básico de historial de asistencia (llegadas, cancelaciones e inasistencias).

*(Funcionalidades como lista de espera con reasignación automática, perfil predictivo de riesgo y notificaciones por SMS/WhatsApp quedan planificadas para una v2).*

---

## Stack Tecnológico

| Capa | Tecnología | Herramientas y soporte |
| --- | --- | --- |
| **Frontend (Interfaz Web)** | React + TypeScript | Vite, [Socket.io](http://socket.io/) Client, Figma (diseño UI/UX) |
| **Backend (Lógica y Tiempo Real)** | Node.js + TypeScript | Express, Prisma ORM, API REST, [Socket.io](http://socket.io/) (WebSockets), Nodemailer (SMTP) |
| **Base de Datos** | MySQL 8 | MySQL Workbench (modelado relacional, claves primarias/foráneas y consultas SQL) |
| **Gestión, Calidad y Colaboración** | Git / GitHub | GitHub Actions (CI), Trello (Kanban / Scrum en 4 sprints), VS Code, ESLint y Prettier |

---

## Integrantes — Equipo JEY Project

| Integrante | Rol en el equipo | Responsabilidad técnica principal |
| --- | --- | --- |
| **Elbin Collado** | Líder del proyecto (Scrum Master), Calidad y Documentación | Backend (API REST, Motor de Asignación, WebSockets, SMTP) y Gestión / CI |
| **Jogeiry Pérez** | Diseño UI/UX | Frontend (React + TypeScript, prototipos en Figma y vistas responsivas) |
| **Yanely Ledesma** | Analista funcional | Base de Datos (MySQL, diseño relacional, scripts SQL) y validación / QA |

---

## Arquitectura

MesaClick utiliza una **arquitectura Cliente-Servidor en capas** organizada en un **monorepo** con comunicación híbrida:

- **Capa Frontend (`frontend/`):** aplicación web SPA construida con React y TypeScript que atiende a dos perfiles: **Comensal** (`BookingPage`, `ConfirmPage`) y **Personal/Administrador** (`LoginPage`, `FloorMapPage`, `HistoryPage`). Se comunica mediante **API REST (HTTP/JSON)** y **WebSockets** para mantener sincronizado el plano de mesas sin recargar la pantalla.
- **Capa Backend (`backend/`):** monolito modular en Node.js, Express y TypeScript. Organiza los dominios (`auth`, `customers`, `tables`, `reservations`, `history`, `notifications`) bajo el patrón de 3 capas **`routes → controller → service`**, complementado con middlewares de autenticación/errores, acceso tipado a datos mediante **Prisma ORM**, envío de correos vía **SMTP** y un servidor [**Socket.io**](http://socket.io/) (`realtime/socket.ts`) para eventos en vivo.
- **Capa de Datos (`database/` + MySQL):** base de datos relacional en **MySQL 8** con 5 tablas principales (`USUARIOS`, `CLIENTES`, `MESAS`, `RESERVAS` e `HISTORIAL`), garantizando integridad referencial: `CLIENTES 1:N RESERVAS`, `MESAS 1:N RESERVAS`, `USUARIOS 1:N RESERVAS` (opcional, solo cuando el personal registra la reserva), `RESERVAS 1:0..1 HISTORIAL` y `USUARIOS 1:N HISTORIAL`.

### Diagrama de arquitectura

![Diagrama de arquitectura](docs/architecture/diagrama-arquitectura.png)

### Estructura de carpetas del repositorio

```
MesaClick/
├── .github/workflows/       # Integración continua (ci.yml)
├── .vscode/                 # Configuración y extensiones recomendadas en VS Code
├── backend/                 # API REST + WebSockets (Express, TypeScript, Prisma, Socket.io)
│   ├── prisma/              # schema.prisma (modelo MySQL) y seed.ts
│   └── src/
│       ├── config/          # Configuración de entorno y cliente Prisma
│       ├── middlewares/     # Autenticación JWT y manejo centralizado de errores
│       ├── modules/         # auth, customers, tables, reservations, history, notifications
│       ├── realtime/        # Servidor Socket.io para el plano de mesas en tiempo real
│       ├── app.ts           # Configuración de Express y registro de rutas
│       └── server.ts        # Punto de entrada HTTP + WebSockets
├── frontend/                # Interfaz web (React, TypeScript, Vite)
│   └── src/
│       ├── pages/           # BookingPage, ConfirmPage, LoginPage, FloorMapPage, HistoryPage
│       ├── components/      # Componentes reutilizables
│       ├── services/        # Cliente HTTP (api.ts) y WebSockets (socket.ts)
│       └── types/           # Tipos compartidos de TypeScript (mesaclick.ts)
├── database/                # Scripts SQL (schema.sql, seed.sql), migraciones y diagramas DER
├── docs/                    # Contratos API, backlog Trello, arquitectura y entregables semanales
└── README.md
```

---

## Arranque rápido en local

### 1. Base de datos (MySQL 8 local)

```sql
CREATE DATABASE mesaclick CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Ajusta DATABASE_URL en backend/.env con tu usuario y contraseña de MySQL
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
