// ==========================================================
// REGLAS DE CITAS EN EL FRONTEND
// Las decisiones se toman con las banderas que trae cada estado
// desde el API (bloqueaDisponibilidad, permiteEdicion,
// permiteCancelacionCliente), no comparando nombres a mano.
// ==========================================================
import { ROLES } from "@/routes/roles";
import { aHHmm, aMinutos, seTraslapan } from "./tiempo";

// ==========================================================
// PERMISOS SOBRE UNA CITA (matriz del enunciado)
// Admin: todas · Empleado: solo las asignadas · Cliente: solo las propias
// ==========================================================
export function esCitaDelUsuario(cita, usuario, rol) {
  if (!cita || !usuario) return false;
  if (rol === ROLES.ADMIN) return true;
  if (rol === ROLES.EMPLEADO) return cita.empleadoId === usuario.empleado?.id;
  if (rol === ROLES.CLIENTE) return cita.clienteId === usuario.id;
  return false;
}

// Editar: Admin o el empleado asignado, y solo si el estado lo permite
export function puedeEditarCita(cita, usuario, rol) {
  if (rol === ROLES.CLIENTE) return false;
  return esCitaDelUsuario(cita, usuario, rol) && citaEditable(cita);
}

// Cambiar estado: Admin o el empleado asignado
export function puedeCambiarEstadoCita(cita, usuario, rol) {
  if (rol === ROLES.CLIENTE) return false;
  return esCitaDelUsuario(cita, usuario, rol);
}

// Cancelar: cualquiera de los tres sobre sus citas, si el estado lo permite (Pendiente)
export function puedeCancelarCita(cita, usuario, rol) {
  return esCitaDelUsuario(cita, usuario, rol) && citaCancelable(cita);
}

// Una cita bloquea el horario si su estado lo indica (Pendiente, Confirmada, En proceso)
export function citaBloquea(cita) {
  return Boolean(cita?.estadoCita?.bloqueaDisponibilidad);
}

// La cita se puede editar si su estado lo permite
export function citaEditable(cita) {
  return Boolean(cita?.estadoCita?.permiteEdicion);
}

// El API solo permite cancelar cuando el estado tiene permiteCancelacionCliente
export function citaCancelable(cita) {
  return Boolean(cita?.estadoCita?.permiteCancelacionCliente);
}

// Cita "pendiente o confirmada": bloquea el horario y todavía se puede editar.
// Es la regla que usa el API para no permitir desactivar servicios o empleados.
export function citaPendienteOConfirmada(cita) {
  return citaBloquea(cita) && citaEditable(cita);
}

// ¿La restricción afecta el rango [inicio, fin)?
export function restriccionChoca(restriccion, inicio, fin) {
  if (restriccion.activo === false) return false;
  if (restriccion.todoElDia) return true;
  if (!restriccion.horaInicio || !restriccion.horaFin) return false;
  return seTraslapan(inicio, fin, restriccion.horaInicio, restriccion.horaFin);
}

// Solo las citas que bloquean, sin contar la cita que se está editando
function citasQueBloquean(citas, citaIdExcluir) {
  return (citas ?? []).filter((c) => citaBloquea(c) && c.id !== Number(citaIdExcluir));
}

// ==========================================================
// BLOQUES DEL DÍA (tabla Inicio · Fin · Estado)
//   horarios      -> horario de atención de ese día
//   citas         -> citas del empleado en esa fecha
//   restricciones -> generales + del empleado
//   paso          -> tamaño de cada bloque en minutos
// Devuelve [{ inicio, fin, estado, detalle }]
// estado: "Disponible" | "Ocupado" | "Restringido"
// ==========================================================
export function generarBloques({ horarios, citas, restricciones, paso = 30, citaIdExcluir = null }) {
  const bloques = [];
  const ocupan = citasQueBloquean(citas, citaIdExcluir);

  for (const horario of horarios ?? []) {
    const inicioHorario = aMinutos(horario.horaInicio);
    const finHorario = aMinutos(horario.horaFin);
    for (let m = inicioHorario; m < finHorario; m += paso) {
      const fin = Math.min(m + paso, finHorario);
      const restriccion = (restricciones ?? []).find((r) => restriccionChoca(r, m, fin));
      const cita = ocupan.find((c) => seTraslapan(m, fin, c.horaInicio, c.horaFin));
      let estado = "Disponible";
      let detalle = null;
      if (restriccion) {
        estado = "Restringido";
        detalle = restriccion;
      } else if (cita) {
        estado = "Ocupado";
        detalle = cita;
      }
      bloques.push({ inicio: aHHmm(m), fin: aHHmm(fin), estado, detalle });
    }
  }
  return bloques;
}

// ==========================================================
// HORAS DE INICIO DISPONIBLES para una cita de "duracion" minutos.
// La cita completa debe quedar dentro del horario de atención y
// no chocar con restricciones ni con citas que bloquean.
// minimoInicio: si la fecha es hoy, no ofrecer horas pasadas.
// ==========================================================
export function horasDisponibles({ horarios, citas, restricciones, duracion, paso = 15, citaIdExcluir = null, minimoInicio = null }) {
  if (!duracion) return [];
  const ocupan = citasQueBloquean(citas, citaIdExcluir);
  const horas = [];

  for (const horario of horarios ?? []) {
    const inicioHorario = aMinutos(horario.horaInicio);
    const finHorario = aMinutos(horario.horaFin);
    for (let m = inicioHorario; m + duracion <= finHorario; m += paso) {
      if (minimoInicio !== null && m < minimoInicio) continue;
      const fin = m + duracion;
      const chocaRestriccion = (restricciones ?? []).some((r) => restriccionChoca(r, m, fin));
      const chocaCita = ocupan.some((c) => seTraslapan(m, fin, c.horaInicio, c.horaFin));
      if (!chocaRestriccion && !chocaCita) horas.push(aHHmm(m));
    }
  }
  return horas;
}

// ==========================================================
// Explica por qué un rango NO es válido (para mostrarlo en la UI).
// Devuelve null si el rango es válido.
// ==========================================================
export function motivoNoDisponible({ horarios, citas, restricciones, inicio, fin, citaIdExcluir = null }) {
  if (!horarios?.length) return "El establecimiento no atiende ese día.";
  const dentro = horarios.some((h) => aMinutos(inicio) >= aMinutos(h.horaInicio) && aMinutos(fin) <= aMinutos(h.horaFin));
  if (!dentro) return "La cita queda fuera del horario de atención.";
  const restriccion = (restricciones ?? []).find((r) => restriccionChoca(r, aMinutos(inicio), aMinutos(fin)));
  if (restriccion) return `Choca con una restricción: ${restriccion.motivo}.`;
  const cita = citasQueBloquean(citas, citaIdExcluir).find((c) => seTraslapan(inicio, fin, c.horaInicio, c.horaFin));
  if (cita) return "Se traslapa con otra cita del empleado.";
  return null;
}
