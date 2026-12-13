# Backlog Ajustado (MVP) — MesaClick

Referencia de columnas y sprints para configurar el tablero Kanban en Trello.

## Columnas sugeridas
1. Backlog (MVP)
2. Por hacer (Sprint actual)
3. En proceso
4. En revisión (PR / QA)
5. Hecho

## Sprints
- **Sprint 0:** Repositorio base, esquema MySQL/Prisma, proyecto React + Vite, contratos API y `README.md`.
- **Sprint 1:** CRUD de mesas/clientes/usuarios, login, formulario de reserva y consola básica (`RF-01`, `RF-07`).
- **Sprint 2:** Motor de asignación automática y mapa interactivo de mesas en tiempo real vía WebSockets (`RF-02`, `RF-03`).
- **Sprint 3:** Historial de asistencia y correos SMTP de confirmación/cancelación.
- **Sprint 4:** Pruebas de concurrencia, despliegue demo y cierre documental.

## Historias de usuario

| ID | Historia de usuario | RF | Prioridad | Sprint |
|----|---------------------|----|-----------|--------|
| HU-01 | Como comensal, quiero consultar las mesas disponibles por fecha, hora y cantidad de personas para saber si puedo reservar. | RF-01 | Alta | 1 |
| HU-02 | Como comensal, quiero registrar una reserva con mi nombre, teléfono y correo para asegurar mi mesa sin llamar al restaurante. | RF-01 | Alta | 1 |
| HU-03 | Como personal del restaurante, quiero iniciar sesión con mi usuario y contraseña para que solo el personal autorizado gestione las reservas. | RF-07 | Alta | 1 |
| HU-04 | Como personal del restaurante, quiero crear reservas desde la consola para registrar a los clientes que llaman o llegan al local. | RF-07 | Alta | 1 |
| HU-05 | Como personal del restaurante, quiero modificar o cancelar una reserva para mantener la agenda al día cuando el cliente cambia de planes. | RF-07 | Alta | 1 |
| HU-06 | Como administrador, quiero registrar y editar las mesas con su capacidad para que el sistema conozca la distribución real del salón. | RF-07 | Alta | 1 |
| HU-07 | Como personal del restaurante, quiero que el sistema asigne automáticamente la mesa adecuada según el tamaño del grupo para aprovechar mejor el salón. | RF-02 | Alta | 2 |
| HU-08 | Como personal del restaurante, quiero que el sistema impida dos reservas en la misma mesa y el mismo horario para evitar reservas duplicadas. | RF-02 | Alta | 2 |
| HU-09 | Como personal del restaurante, quiero ver el plano de mesas con su estado (libre, reservada u ocupada) para saber qué mesas puedo asignar. | RF-03 | Alta | 2 |
| HU-10 | Como personal del restaurante, quiero que los cambios de estado de una mesa se vean al instante en todos los dispositivos para coordinarme con mis compañeros. | RF-03 | Alta | 2 |
| HU-11 | Como comensal, quiero recibir un correo con un enlace para confirmar o cancelar mi reserva para avisar a tiempo si no puedo asistir. | RF-05 | Media | 3 |
| HU-12 | Como administrador, quiero registrar llegadas e inasistencias y consultar el historial de cada cliente para identificar a quienes no se presentan con frecuencia. | RF-04 | Media | 3 |
