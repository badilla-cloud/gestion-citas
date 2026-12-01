import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ==========================================================
// BADGE DE ESTADO DE CITA
// El color sale del propio estado que devuelve el API
// (campo "color": amarillo, azul, morado, verde, rojo).
// Aquí solo se traduce ese nombre a clases de Tailwind.
// ==========================================================
const CLASES_POR_COLOR = {
  amarillo: "bg-amber-100 text-amber-800",
  azul: "bg-blue-100 text-blue-800",
  morado: "bg-violet-100 text-violet-800",
  verde: "bg-emerald-100 text-emerald-800",
  rojo: "bg-red-100 text-red-800",
};

export function EstadoCitaBadge({ estado, className }) {
  if (!estado) return null;
  const clases = CLASES_POR_COLOR[String(estado.color ?? "").toLowerCase()] ?? "bg-gray-200 text-gray-700";
  return (
    <Badge variant="outline" className={cn("border-transparent", clases, className)}>
      {estado.nombre}
    </Badge>
  );
}
