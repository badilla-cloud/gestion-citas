import { Clock } from "lucide-react";

import { obtenerHorario } from "@/api/horarios.service";
import { DatoDetalle } from "@/components/common/DatoDetalle";
import { EstadoBadge } from "@/components/common/EstadoBadge";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useApi } from "@/hooks/useApi";
import { duracion, hora12 } from "@/lib/formato";
import { aMinutos } from "@/lib/tiempo";

// Contenido del diálogo: se consulta el detalle solo cuando se abre
function DetalleHorario({ id }) {
  const { datos: horario, cargando, error, recargar } = useApi(() => obtenerHorario(id), [id]);
  return (
    <EstadoConsulta cargando={cargando} error={error} onReintentar={recargar}>
      {horario && (
        <dl className="grid gap-4 sm:grid-cols-2">
          <DatoDetalle etiqueta="Día">{horario.diaSemana?.nombre}</DatoDetalle>
          <DatoDetalle etiqueta="Estado">
            <EstadoBadge activo={horario.activo} />
          </DatoDetalle>
          <DatoDetalle etiqueta="Hora de inicio">{hora12(horario.horaInicio)}</DatoDetalle>
          <DatoDetalle etiqueta="Hora de cierre">{hora12(horario.horaFin)}</DatoDetalle>
          <DatoDetalle etiqueta="Tiempo de atención">{duracion(aMinutos(horario.horaFin) - aMinutos(horario.horaInicio))}</DatoDetalle>
        </dl>
      )}
    </EstadoConsulta>
  );
}

// ==========================================================
// DETALLE DE UN HORARIO  (GET /horarios-atencion/:id) en un Dialog
// "children" es el elemento que abre el diálogo (la franja).
// ==========================================================
export function HorarioDetalleDialog({ id, children }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="size-5 text-primary" aria-hidden="true" />
            Detalle del horario
          </DialogTitle>
          <DialogDescription>Franja de atención del establecimiento.</DialogDescription>
        </DialogHeader>
        <DetalleHorario id={id} />
      </DialogContent>
    </Dialog>
  );
}
