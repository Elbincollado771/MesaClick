# MesaClick — Sistema de Gestión de Reservas y Control de Aforo en Tiempo Real

Repositorio oficial del equipo **JEY Project** (Seminario de Proyecto II — UAPA).

> **Espacio para Yanely y Jogeiry:** Completen aquí la descripción del proyecto, enlaces a Figma/Trello, capturas y guía de uso final.

## Estructura del repositorio

```text
mesaclick/
├── .github/workflows/   # Integración continua (GitHub Actions)
├── .vscode/             # Configuración y extensiones recomendadas en VS Code
├── backend/             # API REST + WebSockets (Node.js, Express, TypeScript, Prisma, MySQL)
├── frontend/            # Aplicación web (React, TypeScript, Vite, Socket.io Client)
├── database/            # Scripts SQL, seeds y diagramas DER (MySQL Workbench)
└── docs/                # Documentación, contratos API, backlog y entregables
```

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
