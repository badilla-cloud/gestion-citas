import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Etiqueta de estado Activo / Inactivo (Badge de shadcn)
export function EstadoBadge({ activo, textoActivo = "Activo", textoInactivo = "Inactivo" }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent",
        activo ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"
      )}
    >
      {activo ? textoActivo : textoInactivo}
    </Badge>
  );
}
