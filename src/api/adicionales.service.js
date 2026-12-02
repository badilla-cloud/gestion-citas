import { apiClient, obtenerDatos } from "./client";

// GET /servicios-adicionales
export async function obtenerAdicionales() {
  return obtenerDatos(await apiClient.get("/servicios-adicionales"));
}

// GET /servicios-adicionales/activos
export async function obtenerAdicionalesActivos() {
  return obtenerDatos(await apiClient.get("/servicios-adicionales/activos"));
}

// GET /servicios-adicionales/:id
export async function obtenerAdicional(id) {
  return obtenerDatos(await apiClient.get(`/servicios-adicionales/${id}`));
}

// POST /servicios-adicionales  ->  { nombre, descripcion, precio }
export async function crearAdicional(datos) {
  return obtenerDatos(await apiClient.post("/servicios-adicionales", datos));
}

// PUT /servicios-adicionales/:id
export async function actualizarAdicional(id, datos) {
  return obtenerDatos(await apiClient.put(`/servicios-adicionales/${id}`, datos));
}

// PATCH /servicios-adicionales/:id/estado  ->  { activo }
export async function cambiarEstadoAdicional(id, activo) {
  return obtenerDatos(await apiClient.patch(`/servicios-adicionales/${id}/estado`, { activo }));
}
