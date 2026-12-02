import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { generarBloques } from "@/lib/citas";
import { hora12, nombreCompleto } from "@/lib/formato";
import { cn } from "@/lib/utils";

// Colores de cada estado de bloque
const CLASES_ESTADO = {
  Disponible: "bg-emerald-100 text-emerald-800",
  Ocupado: "bg-blue-100 text-blue-800",
  Restringido: "bg-red-100 text-red-800",
};

// Texto que explica qué hay en el bloque
function textoDetalle(bloque) {
  if (bloque.estado === "Ocupado") {
    const c = bloque.detalle;
    return `${c.servicio?.nombre ?? "Cita"} · ${nombreCompleto(c.cliente)} (${hora12(c.horaInicio)} – ${hora12(c.horaFin)})`;
  }
  if (bloque.estado === "Restringido") {
    return bloque.detalle.empleadoId ? `Restricción del empleado: ${bloque.detalle.motivo}` : `Restricción general: ${bloque.detalle.motivo}`;
  }
  return "";
}

// ==========================================================
// TABLA DE AGENDA  (Inicio · Fin · Estado)
// Recibe la respuesta de GET /citas/agenda-empleado/:id
// ({ horarios, citas, restricciones }) y la divide en bloques.
// "resaltar" marca el rango que se está eligiendo en el formulario.
// "ocultarDetalle" esconde datos de otros clientes (vista del Cliente).
// ==========================================================
export function TablaAgenda({ agenda, paso = 30, citaIdExcluir = null, resaltar = null, ocultarDetalle = false }) {
  const bloques = generarBloques({
    horarios: agenda?.horarios,
    citas: agenda?.citas,
    restricciones: agenda?.restricciones,
    paso,
    citaIdExcluir,
  });

  if (!agenda?.horarios?.length) {
    return (
      <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
        El establecimiento no tiene horario de atención para este día.
      </p>
    );
  }

  return (
    <div className="max-h-[28rem] overflow-y-auto rounded-md border">
      <Table>
        <TableHeader className="sticky top-0 bg-muted">
          <TableRow>
            <TableHead>Inicio</TableHead>
            <TableHead>Fin</TableHead>
            <TableHead>Estado</TableHead>
            {!ocultarDetalle && <TableHead className="hidden sm:table-cell">Detalle</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {bloques.map((b) => {
            const elegido = resaltar && b.inicio < resaltar.fin && resaltar.inicio < b.fin;
            return (
              <TableRow key={`${b.inicio}-${b.fin}`} className={cn(elegido && "bg-primary/10 font-medium")}>
                <TableCell>{hora12(b.inicio)}</TableCell>
                <TableCell>{hora12(b.fin)}</TableCell>
                <TableCell>
                  <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", CLASES_ESTADO[b.estado])}>{b.estado}</span>
                  {elegido && <span className="ml-2 text-xs text-primary">← nueva cita</span>}
                </TableCell>
                {!ocultarDetalle && (
                  <TableCell className="hidden whitespace-normal text-xs text-muted-foreground sm:table-cell">{textoDetalle(b)}</TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
