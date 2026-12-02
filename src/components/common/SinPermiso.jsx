import { ShieldX } from "lucide-react";

import { EmptyState } from "./EmptyState";

// Se muestra cuando alguien abre por URL un registro que no le corresponde
// (por ejemplo, un empleado que abre la cita de otro empleado).
export function SinPermiso({ mensaje = "No tiene permiso para ver este registro." }) {
  return <EmptyState icono={ShieldX} titulo="Acceso no permitido" descripcion={mensaje} />;
}
