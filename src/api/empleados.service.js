import { apiClient, obtenerDatos } from "./client";

// GET /empleados  ->  empleados con usuario, especialidad, servicios y cantidad de citas
export async function obtenerEmpleados() {
  return obtenerDatos(await apiClient.get("/empleados"));
}

// GET /empleados/activos?servicioId=  ->  activos (opcional: solo los que realizan ese servicio)
export async function obtenerEmpleadosActivos(servicioId) {
  const params = servicioId ? { servicioId } : {};
  return obtenerDatos(await apiClient.get("/empleados/activos", { params }));
}

// GET /empleados/:id  ->  detalle con servicios, restricciones y citas
export async function obtenerEmpleado(id) {
  return obtenerDatos(await apiClient.get(`/empleados/${id}`));
}

// POST /empleados  ->  { usuarioId, especialidadId, codigoEmpleado, descripcion, servicioIds }
export async function crearEmpleado(datos) {
  return obtenerDatos(await apiClient.post("/empleados", datos));
}

// PUT /empleados/:id
export async function actualizarEmpleado(id, datos) {
  return obtenerDatos(await apiClient.put(`/empleados/${id}`, datos));
}

// PATCH /empleados/:id/estado  ->  { activo }
export async function cambiarEstadoEmpleado(id, activo) {
  return obtenerDatos(await apiClient.patch(`/empleados/${id}/estado`, { activo }));
}
