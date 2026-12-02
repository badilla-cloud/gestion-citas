-- ==========================================================
-- DATOS INICIALES 3/3 · (OPCIONAL) CITAS FINALIZADAS EN EL PASADO
-- El API no permite registrar citas con fecha pasada, así que el
-- script las crea en fechas futuras y luego las marca Finalizada.
-- Para que se vean más realistas, este SQL las mueve a días
-- anteriores a hoy. Solo cambia la fecha de las finalizadas.
-- Ejecutar en phpMyAdmin DESPUÉS de cargar-datos.mjs.
-- ==========================================================
UPDATE citas c
JOIN estados_cita e ON e.id = c.estadoCitaId
SET c.fecha = DATE_SUB(CURDATE(), INTERVAL (c.id % 5) + 2 DAY)
WHERE e.nombre = 'Finalizada';
