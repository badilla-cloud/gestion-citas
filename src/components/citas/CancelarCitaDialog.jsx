import { Loader2, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { cancelarCita } from "@/api/citas.service";
import { mensajeDeError } from "@/api/client";
import { CampoFormulario } from "@/components/common/CampoFormulario";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

// Mismas reglas que el API: motivo obligatorio de 5 a 255 caracteres
function validarMotivo(motivo) {
  const texto = motivo.trim();
  if (!texto) return "El motivo de cancelación es obligatorio.";
  if (texto.length < 5) return "El motivo debe tener al menos 5 caracteres.";
  if (texto.length > 255) return "El motivo no puede superar 255 caracteres.";
  return null;
}

// ==========================================================
// CANCELAR CITA  (PATCH /citas/:id/cancelar) con motivo obligatorio
// ==========================================================
export function CancelarCitaDialog({ citaId, onCancelada }) {
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function confirmar(e) {
    e.preventDefault();
    const problema = validarMotivo(motivo);
    setError(problema);
    if (problema) return;
    try {
      setEnviando(true);
      await cancelarCita(citaId, motivo.trim());
      toast.success("La cita fue cancelada.");
      setAbierto(false);
      setMotivo("");
      onCancelada?.();
    } catch (err) {
      toast.error(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button variant="destructive">
          <XCircle />
          Cancelar cita
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={confirmar} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>Cancelar cita</DialogTitle>
            <DialogDescription>La cita quedará cancelada y el horario se liberará. Esta acción no se puede deshacer.</DialogDescription>
          </DialogHeader>
          <CampoFormulario etiqueta="Motivo de la cancelación" htmlFor="motivo" obligatorio error={error} ayuda={`${motivo.trim().length}/255 caracteres (mínimo 5).`}>
            <Textarea
              id="motivo"
              rows={3}
              value={motivo}
              aria-invalid={!!error}
              onChange={(e) => {
                setMotivo(e.target.value);
                if (error) setError(validarMotivo(e.target.value));
              }}
            />
          </CampoFormulario>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={enviando}>
                Volver
              </Button>
            </DialogClose>
            <Button type="submit" variant="destructive" disabled={enviando}>
              {enviando ? <Loader2 className="animate-spin" /> : <XCircle />}
              {enviando ? "Cancelando..." : "Confirmar cancelación"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
