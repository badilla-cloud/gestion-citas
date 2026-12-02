import { apiClient, obtenerDatos } from "./client";

// ==========================================================
// SERVICIO DE CITAS
// Todas las funciones del módulo de citas, agenda y disponibilidad.
// ==========================================================

// GET /citas  (Administrador)
export async function obtenerCitas() {
  return obtenerDatos(await apiClient.get("/citas"));
}

// GET /citas/:id
export async function obtenerCita(id) {
  return obtenerDatos(await apiClient.get(`/citas/${id}`));
}

// GET /citas/cliente/:clienteId  (Cliente: sus propias citas)
export async function obtenerCitasCliente(clienteId) {
  return obtenerDatos(await apiClient.get(`/citas/cliente/${clienteId}`));
}

// GET /citas/empleado/:empleadoId  (Empleado: sus citas asignadas)
export async function obtenerCitasEmpleado(empleadoId) {
  return obtenerDatos(await apiClient.get(`/citas/empleado/${empleadoId}`));
}

// GET /citas/agenda-empleado/:empleadoId?fecha=YYYY-MM-DD
// -> { fecha, empleado, horarios, restricciones (generales + del empleado), citas (solo las que bloquean) }
export async function obtenerAgendaEmpleado(empleadoId, fecha) {
  return obtenerDatos(await apiClient.get(`/citas/agenda-empleado/${empleadoId}`, { params: { fecha } }));
}

// GET /citas/agenda-diaria?fecha=YYYY-MM-DD
// -> { fecha, horarios, empleados (con citas y restricciones), restriccionesGenerales }
export async function obtenerAgendaDiaria(fecha) {
  return obtenerDatos(await apiClient.get("/citas/agenda-diaria", { params: { fecha } }));
}

// POST /citas/disponibilidad
// { empleadoId, servicioId, fecha, horaInicio, horaFin, citaIdExcluir } -> { disponible, motivo }
export async function consultarDisponibilidad(datos) {
  return obtenerDatos(await apiClient.post("/citas/disponibilidad", datos));
}

// POST /citas
export async function crearCita(datos) {
  return obtenerDatos(await apiClient.post("/citas", datos));
}

// PUT /citas/:id  (no se envía estadoCitaId ni creadoPorUsuarioId)
export async function actualizarCita(id, datos) {
  return obtenerDatos(await apiClient.put(`/citas/${id}`, datos));
}

// PATCH /citas/:id/estado  ->  { estadoCitaId }
export async function cambiarEstadoCita(id, estadoCitaId) {
  return obtenerDatos(await apiClient.patch(`/citas/${id}/estado`, { estadoCitaId }));
}

// PATCH /citas/:id/cancelar  ->  { motivoCancelacion }
export async function cancelarCita(id, motivoCancelacion) {
  return obtenerDatos(await apiClient.patch(`/citas/${id}/cancelar`, { motivoCancelacion }));
}
