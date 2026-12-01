import { Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { cambiarEstadoCita } from "@/api/citas.service";
import { mensajeDeError } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// ==========================================================
// CAMBIAR ESTADO DE LA CITA  (PATCH /citas/:id/estado)
// Los estados salen del catálogo del API (GET /estados-cita).
// "Cancelada" no se ofrece aquí: el API la maneja con su propio
// endpoint, que exige el motivo (botón "Cancelar cita").
// ==========================================================
export function CambiarEstadoCita({ cita, estados, onCambiado }) {
  const [estadoId, setEstadoId] = useState("");
  const [enviando, setEnviando] = useState(false);

  const opciones = (estados ?? [])
    .filter((e) => e.activo && e.id !== cita.estadoCitaId && e.nombre !== "Cancelada")
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));

  async function guardar() {
    try {
      setEnviando(true);
      await cambiarEstadoCita(cita.id, Number(estadoId));
      toast.success("Estado de la cita actualizado.");
      setEstadoId("");
      onCambiado?.();
    } catch (err) {
      toast.error(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Select value={estadoId} onValueChange={setEstadoId}>
        <SelectTrigger aria-label="Nuevo estado" className="w-full">
          <SelectValue placeholder="Seleccione el nuevo estado" />
        </SelectTrigger>
        <SelectContent>
          {opciones.map((e) => (
            <SelectItem key={e.id} value={String(e.id)}>
              {e.nombre}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button onClick={guardar} disabled={!estadoId || enviando}>
        {enviando ? <Loader2 className="animate-spin" /> : <RefreshCw />}
        {enviando ? "Guardando..." : "Cambiar estado"}
      </Button>
    </div>
  );
}
