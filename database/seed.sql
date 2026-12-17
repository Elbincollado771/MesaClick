USE mesaclick;

INSERT INTO usuarios (id_usuario, nombre, correo, password_hash, rol, activo) VALUES
  (1, 'Elbin Collado',   'admin@mesaclick.do',     '$2b$10$gcdKnHAVztYKVejfnwAF4O45Bz4zBjeSMP6u8GjKUKlTAIH6RZFBe', 'ADMIN',    TRUE),
  (2, 'María Rodríguez', 'recepcion@mesaclick.do', '$2b$10$gcdKnHAVztYKVejfnwAF4O45Bz4zBjeSMP6u8GjKUKlTAIH6RZFBe', 'PERSONAL', TRUE),
  (3, 'Carlos Santana',  'salon@mesaclick.do',     '$2b$10$gcdKnHAVztYKVejfnwAF4O45Bz4zBjeSMP6u8GjKUKlTAIH6RZFBe', 'PERSONAL', TRUE)
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre), password_hash = VALUES(password_hash);

INSERT INTO clientes (id_cliente, nombre, telefono, correo) VALUES
  (1, 'Ana Martínez',   '809-555-0101', 'ana.martinez@correo.com'),
  (2, 'Luis Gómez',     '809-555-0102', 'luis.gomez@correo.com'),
  (3, 'Sofía Pérez',    '829-555-0103', 'sofia.perez@correo.com'),
  (4, 'Pedro Castillo', '849-555-0104', 'pedro.castillo@correo.com')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

INSERT INTO mesas (id_mesa, numero, capacidad, activa) VALUES
  (1, 1, 2, TRUE),
  (2, 2, 2, TRUE),
  (3, 3, 4, TRUE),
  (4, 4, 4, TRUE),
  (5, 5, 6, TRUE),
  (6, 6, 8, TRUE)
ON DUPLICATE KEY UPDATE capacidad = VALUES(capacidad);

INSERT INTO reservas (
  id_reserva, id_cliente, id_mesa, id_usuario,
  inicio, fin, cantidad_personas, estado, token_hash, token_expira
) VALUES
  (1, 1, 1, NULL, '2026-12-12 19:00:00', '2026-12-12 20:30:00', 2, 'FINALIZADA', SHA2('mesaclick-token-001', 256), '2026-12-12 18:30:00'),
  (2, 2, 3, 2,    '2026-12-12 20:00:00', '2026-12-12 22:00:00', 4, 'NO_ASISTIO', NULL,                             NULL),
  (3, 3, 5, NULL, '2026-12-13 19:30:00', '2026-12-13 21:30:00', 5, 'FINALIZADA', SHA2('mesaclick-token-003', 256), '2026-12-13 19:00:00'),
  (4, 4, 4, NULL, '2026-12-15 20:00:00', '2026-12-15 21:30:00', 3, 'CONFIRMADA', SHA2('mesaclick-token-004', 256), '2026-12-15 19:30:00'),
  (5, 1, 2, 3,    '2026-12-15 21:00:00', '2026-12-15 22:30:00', 2, 'PENDIENTE',  NULL,                             NULL)
ON DUPLICATE KEY UPDATE estado = VALUES(estado);

INSERT INTO historial (id_historial, id_reserva, id_usuario, resultado, fecha_registro) VALUES
  (1, 1, 2, 'ASISTIO',    '2026-12-12 19:05:00'),
  (2, 2, 2, 'NO_ASISTIO', '2026-12-12 20:20:00'),
  (3, 3, 3, 'ASISTIO',    '2026-12-13 19:35:00')
ON DUPLICATE KEY UPDATE resultado = VALUES(resultado);

SELECT 'usuarios'  AS tabla, COUNT(*) AS total FROM usuarios
UNION ALL
SELECT 'clientes'  AS tabla, COUNT(*) AS total FROM clientes
UNION ALL
SELECT 'mesas'     AS tabla, COUNT(*) AS total FROM mesas
UNION ALL
SELECT 'reservas'  AS tabla, COUNT(*) AS total FROM reservas
UNION ALL
SELECT 'historial' AS tabla, COUNT(*) AS total FROM historial;
