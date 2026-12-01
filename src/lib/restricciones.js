import { hora12, nombreCompleto } from "./formato";

// Texto del horario afectado por la restricción
export function textoHorario(r) {
  if (r.todoElDia || !r.horaInicio) return "Todo el día";
  return `${hora12(r.horaInicio)} – ${hora12(r.horaFin)}`;
}

// A quién afecta: un empleado o todo el establecimiento
export function textoAfecta(r) {
  return r.empleado ? nombreCompleto(r.empleado.usuario) : "Todo el establecimiento";
}
