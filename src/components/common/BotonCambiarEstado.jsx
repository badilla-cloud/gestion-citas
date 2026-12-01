import { Power, PowerOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { mensajeDeError } from "@/api/client";
import { Button } from "@/components/ui/button";
import { ConfirmarDialog } from "./ConfirmarDialog";

// ==========================================================
// BOTÓN ACTIVAR / DESACTIVAR con confirmación
// - activo: estado actual del registro
// - entidad: "servicio", "adicional", "empleado"...
// - onCambiar(nuevoActivo): llama al PATCH .../estado
// - onListo(): refresca la página después de cambiar
// - motivoBloqueo: si trae texto, no se permite desactivar y se
//   muestra el motivo (p. ej. tiene citas pendientes).
// ==========================================================
export function BotonCambiarEstado({ activo, entidad, onCambiar, onListo, motivoBloqueo }) {
  const [enviando, setEnviando] = useState(false);

  async function confirmar() {
    try {
      setEnviando(true);
      await onCambiar(!activo);
      toast.success(activo ? `El ${entidad} se desactivó.` : `El ${entidad} se activó.`);
      onListo?.();
    } catch (error) {
      // Si el API rechaza (por ejemplo, citas pendientes), se muestra su mensaje
      toast.error(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  }

  // No se puede desactivar: el botón queda deshabilitado y se explica por qué
  if (activo && motivoBloqueo) {
    return (
      <div className="flex flex-col items-end gap-1">
        <Button variant="outline" disabled>
          <PowerOff />
          Desactivar
        </Button>
        <p className="max-w-xs text-right text-xs text-destructive">{motivoBloqueo}</p>
      </div>
    );
  }

  return (
    <ConfirmarDialog
      titulo={activo ? `¿Desactivar ${entidad}?` : `¿Activar ${entidad}?`}
      descripcion={
        activo
          ? `El ${entidad} dejará de estar disponible para nuevas citas. Podrá activarlo de nuevo cuando quiera.`
          : `El ${entidad} volverá a estar disponible.`
      }
      textoConfirmar={activo ? "Desactivar" : "Activar"}
      peligro={activo}
      enviando={enviando}
      onConfirmar={confirmar}
    >
      <Button variant={activo ? "outline" : "default"} disabled={enviando}>
        {activo ? <PowerOff /> : <Power />}
        {activo ? "Desactivar" : "Activar"}
      </Button>
    </ConfirmarDialog>
  );
}
