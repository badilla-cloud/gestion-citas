-- ==========================================================
-- DATOS INICIALES 1/3 · ESPECIALIDADES
-- El API no tiene endpoint para crear especialidades, por eso
-- se insertan con SQL. Ejecutar en phpMyAdmin (base "citas")
-- ANTES de correr cargar-datos.mjs.
-- INSERT IGNORE: si ya existen (nombre único) no se duplican.
-- ==========================================================
INSERT IGNORE INTO especialidades (nombre, descripcion, activo) VALUES
  ('Barbería', 'Cortes de cabello, barba y arreglos para caballero y niños.', true),
  ('Cuidado facial', 'Limpiezas, hidrataciones y tratamientos para el rostro y cejas.', true),
  ('Uñas', 'Manicura, pedicura, uñas acrílicas y esmaltados.', true);
