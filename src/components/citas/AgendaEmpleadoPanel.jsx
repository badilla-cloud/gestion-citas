import { useState } from "react";

import { obtenerAgendaEmpleado } from "@/api/citas.service";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApi } from "@/hooks/useApi";
import { fechaLarga } from "@/lib/formato";
import { hoyISO } from "@/lib/tiempo";
import { TablaAgenda } from "./TablaAgenda";

// ==========================================================
// AGENDA DEL EMPLEADO con selector de fecha
// GET /citas/agenda-empleado/:empleadoId?fecha=YYYY-MM-DD
// Muestra horario del día, citas, restricciones y bloques libres.
// ==========================================================
export function AgendaEmpleadoPanel({ empleadoId }) {
  const [fecha, setFecha] = useState(hoyISO());
  const { datos: agenda, cargando, error, recargar } = useApi(
    () => (fecha ? obtenerAgendaEmpleado(empleadoId, fecha) : Promise.resolve(null)),
    [empleadoId, fecha]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-2">
          <Label htmlFor="fecha-agenda">Fecha</Label>
          <Input id="fecha-agenda" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-auto" />
        </div>
        {fecha && <p className="pb-2 text-sm text-muted-foreground">{fechaLarga(fecha)}</p>}
      </div>
      <EstadoConsulta cargando={cargando} error={error} onReintentar={recargar}>
        {agenda && <TablaAgenda agenda={agenda} />}
      </EstadoConsulta>
    </div>
  );
}
