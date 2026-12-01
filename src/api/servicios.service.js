import { apiClient, obtenerDatos } from "./client";

// GET /servicios  ->  todos los servicios con su especialidad y empleados
export async function obtenerServicios() {
  return obtenerDatos(await apiClient.get("/servicios"));
}

// GET /servicios/activos  ->  solo los activos (para el formulario de citas)
export async function obtenerServiciosActivos() {
  return obtenerDatos(await apiClient.get("/servicios/activos"));
}

// GET /servicios/:id  ->  detalle del servicio
export async function obtenerServicio(id) {
  return obtenerDatos(await apiClient.get(`/servicios/${id}`));
}

// POST /servicios  ->  { nombre, descripcion, precioBase, duracionMinutos, especialidadId, imagen }
export async function crearServicio(datos) {
  return obtenerDatos(await apiClient.post("/servicios", datos));
}

// PUT /servicios/:id
export async function actualizarServicio(id, datos) {
  return obtenerDatos(await apiClient.put(`/servicios/${id}`, datos));
}

// PATCH /servicios/:id/estado  ->  { activo }
export async function cambiarEstadoServicio(id, activo) {
  return obtenerDatos(await apiClient.patch(`/servicios/${id}/estado`, { activo }));
}
