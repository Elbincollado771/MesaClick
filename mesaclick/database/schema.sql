CREATE DATABASE IF NOT EXISTS mesaclick
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mesaclick;

CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(255) NOT NULL,
  rol ENUM('ADMIN', 'EMPLEADO') NOT NULL DEFAULT 'EMPLEADO',
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clientes (
  id_cliente INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  telefono VARCHAR(30) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mesas (
  id_mesa INT AUTO_INCREMENT PRIMARY KEY,
  numero INT NOT NULL UNIQUE,
  capacidad INT NOT NULL,
  estado ENUM('DISPONIBLE', 'RESERVADA', 'OCUPADA') NOT NULL DEFAULT 'DISPONIBLE'
);

CREATE TABLE IF NOT EXISTS reservas (
  id_reserva INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente INT NOT NULL,
  id_mesa INT NOT NULL,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  cantidad_personas INT NOT NULL,
  estado ENUM('PENDIENTE', 'CONFIRMADA', 'OCUPADA', 'COMPLETADA', 'CANCELADA', 'NO_SHOW') NOT NULL DEFAULT 'PENDIENTE',
  token_confirmacion VARCHAR(64) NOT NULL UNIQUE,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reservas_cliente FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
  CONSTRAINT fk_reservas_mesa FOREIGN KEY (id_mesa) REFERENCES mesas(id_mesa),
  INDEX idx_reservas_mesa_fecha_hora (id_mesa, fecha, hora_inicio)
);

CREATE TABLE IF NOT EXISTS historial (
  id_historial INT AUTO_INCREMENT PRIMARY KEY,
  id_reserva INT NOT NULL,
  id_usuario INT NULL,
  accion VARCHAR(100) NOT NULL,
  detalle VARCHAR(255) NULL,
  fecha_cambio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_historial_reserva FOREIGN KEY (id_reserva) REFERENCES reservas(id_reserva) ON DELETE CASCADE,
  CONSTRAINT fk_historial_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);
