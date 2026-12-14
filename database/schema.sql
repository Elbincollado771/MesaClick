CREATE DATABASE IF NOT EXISTS mesaclick
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mesaclick;

CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('ADMIN', 'PERSONAL') NOT NULL DEFAULT 'PERSONAL',
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_usuarios_correo UNIQUE (correo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS clientes (
  id_cliente INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  CONSTRAINT uq_clientes_correo UNIQUE (correo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS mesas (
  id_mesa INT AUTO_INCREMENT PRIMARY KEY,
  numero INT NOT NULL,
  capacidad INT NOT NULL,
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_mesas_numero UNIQUE (numero),
  CONSTRAINT chk_mesas_numero CHECK (numero > 0),
  CONSTRAINT chk_mesas_capacidad CHECK (capacidad > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reservas (
  id_reserva INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente INT NOT NULL,
  id_mesa INT NOT NULL,
  id_usuario INT NULL,
  inicio DATETIME NOT NULL,
  fin DATETIME NOT NULL,
  cantidad_personas INT NOT NULL,
  estado ENUM(
    'PENDIENTE',
    'CONFIRMADA',
    'CANCELADA',
    'OCUPADA',
    'FINALIZADA',
    'NO_ASISTIO'
  ) NOT NULL DEFAULT 'PENDIENTE',
  token_hash CHAR(64) NULL,
  token_expira DATETIME NULL,
  CONSTRAINT uq_reservas_token_hash UNIQUE (token_hash),
  CONSTRAINT fk_reservas_cliente FOREIGN KEY (id_cliente)
    REFERENCES clientes(id_cliente)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_reservas_mesa FOREIGN KEY (id_mesa)
    REFERENCES mesas(id_mesa)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_reservas_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  CONSTRAINT chk_reservas_fechas CHECK (fin > inicio),
  CONSTRAINT chk_reservas_personas CHECK (cantidad_personas > 0),
  CONSTRAINT chk_reservas_token CHECK (token_hash IS NULL OR token_expira IS NOT NULL),
  INDEX idx_reservas_mesa_horario (id_mesa, inicio, fin),
  INDEX idx_reservas_cliente (id_cliente),
  INDEX idx_reservas_estado (estado)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS historial (
  id_historial INT AUTO_INCREMENT PRIMARY KEY,
  id_reserva INT NOT NULL,
  id_usuario INT NOT NULL,
  resultado ENUM('ASISTIO', 'NO_ASISTIO') NOT NULL,
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_historial_reserva UNIQUE (id_reserva),
  CONSTRAINT fk_historial_reserva FOREIGN KEY (id_reserva)
    REFERENCES reservas(id_reserva)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_historial_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;
