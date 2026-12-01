import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { obtenerAgendaDiaria } from "@/api/citas.service";
import { EmptyState } from "@/components/common/EmptyState";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/useApi";
import { citaBloquea, restriccionChoca } from "@/lib/citas";
import { fechaLarga, hora12, nombreCompleto } from "@/lib/formato";
import { aHHmm, aMinutos, hoyISO, seTraslapan } from "@/lib/tiempo";
import { construirRuta, PATHS } from "@/routes/paths";

const PASO = 30; // tamaño de cada franja en minutos

// Suma días a una fecha "YYYY-MM-DD" sin depender de la zona horaria
function moverDias(fecha, dias) {
  const [a, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
}

// Franjas del día a partir de los horarios de atención
function generarFranjas(horarios) {
  const franjas = [];
  for (const h of horarios ?? []) {
    for (let m = aMinutos(h.horaInicio); m < aMinutos(h.horaFin); m += PASO) {
      franjas.push({ inicio: m, fin: Math.min(m + PASO, aMinutos(h.horaFin)) });
    }
  }
  return franjas.sort((a, b) => a.inicio - b.inicio);
}

// ==========================================================
// CELDA: Restricción (rojo), Cita (azul) o Disponible (verde)
// ==========================================================
function Celda({ franja, empleado, restriccionesGenerales }) {
  const restricciones = [...(restriccionesGenerales ?? []), ...(empleado.restricciones ?? [])];
  const restriccion = restricciones.find((r) => restriccionChoca(r, franja.inicio, franja.fin));
  if (restriccion) {
    return (
      <div className="h-full rounded-md bg-red-100 p-2 text-xs text-red-800">
        <p className="font-medium">Restricción</p>
        <p className="line-clamp-2">{restriccion.motivo}</p>
      </div>
    );
  }

  const cita = (empleado.citas ?? []).find((c) => citaBloquea(c) && seTraslapan(franja.inicio, franja.fin, c.horaInicio, c.horaFin));
  if (cita) {
    // La información completa se muestra en la franja donde empieza la cita
    const empiezaAqui = aMinutos(cita.horaInicio) >= franja.inicio && aMinutos(cita.horaInicio) < franja.fin;
    return (
      <Link
        to={construirRuta(PATHS.CITA_DETALLE, { id: cita.id })}
        className="block h-full rounded-md bg-blue-100 p-2 text-xs text-blue-900 transition hover:bg-blue-200"
        title="Ver detalle de la cita"
      >
        {empiezaAqui ? (
          <>
            <p className="font-medium">{nombreCompleto(cita.cliente)}</p>
            <p>{cita.servicio?.nombre}</p>
            <p className="text-blue-700">
              {hora12(cita.horaInicio)} – {hora12(cita.horaFin)} · {cita.estadoCita?.nombre}
            </p>
          </>
        ) : (
          <p className="text-blue-700">↳ continúa: {nombreCompleto(cita.cliente)}</p>
        )}
      </Link>
    );
  }

  return <div className="h-full rounded-md bg-emerald-50 p-2 text-xs text-emerald-700">Disponible</div>;
}

// ==========================================================
// AGENDA DIARIA DEL ESTABLECIMIENTO (solo Administrador)
// GET /citas/agenda-diaria?fecha=YYYY-MM-DD
// Filas = franjas horarias · Columnas = empleados activos.
// ==========================================================
export default function AgendaDiariaPage() {
  const [fecha, setFecha] = useState(hoyISO());
  const { datos: agenda, cargando, error, recargar } = useApi(
    () => (fecha ? obtenerAgendaDiaria(fecha) : Promise.resolve(null)),
    [fecha]
  );

  const franjas = generarFranjas(agenda?.horarios);
  const empleados = agenda?.empleados ?? [];
  const totalCitas = empleados.reduce((suma, e) => suma + (e.citas ?? []).filter(citaBloquea).length, 0);

  return (
    <section>
      <PageHeader titulo="Agenda diaria" descripcion="Citas, restricciones y espacios libres de todos los empleados en un día.">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Día anterior" onClick={() => setFecha(moverDias(fecha, -1))} disabled={!fecha}>
            <ChevronLeft />
          </Button>
          <Input type="date" aria-label="Fecha de la agenda" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-auto" />
          <Button variant="outline" size="icon" aria-label="Día siguiente" onClick={() => setFecha(moverDias(fecha, 1))} disabled={!fecha}>
            <ChevronRight />
          </Button>
          <Button variant="ghost" onClick={() => setFecha(hoyISO())}>
            Hoy
          </Button>
        </div>
      </PageHeader>

      {!fecha ? (
        <EmptyState icono={CalendarDays} titulo="Seleccione una fecha" />
      ) : (
        <EstadoConsulta
          cargando={cargando}
          error={error}
          onReintentar={recargar}
          vacio={!agenda?.horarios?.length || empleados.length === 0}
          icono={CalendarDays}
          tituloVacio={!agenda?.horarios?.length ? "El establecimiento no atiende este día" : "No hay empleados activos"}
          descripcionVacio={fechaLarga(fecha)}
        >
          <div className="mb-4 flex flex-wrap items-center gap-4 text-sm">
            <span className="font-medium">{fechaLarga(fecha)}</span>
            <span className="text-muted-foreground">
              {totalCitas} cita(s) · {empleados.length} empleado(s)
            </span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-emerald-100" />Disponible</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-blue-100" />Cita</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-red-100" />Restricción</span>
          </div>

          {/* Scroll horizontal en celular */}
          <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
            <table className="w-full border-collapse text-sm" style={{ minWidth: `${120 + empleados.length * 200}px` }}>
              <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="sticky left-0 z-10 w-28 bg-muted px-3 py-3">Hora</th>
                  {empleados.map((e) => (
                    <th key={e.id} className="px-3 py-3">
                      <Link to={construirRuta(PATHS.EMPLEADO_DETALLE, { id: e.id })} className="normal-case hover:text-primary hover:underline">
                        <span className="block text-sm font-semibold text-foreground">{nombreCompleto(e.usuario)}</span>
                        <span className="text-xs">{e.especialidad?.nombre}</span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {franjas.map((f) => (
                  <tr key={f.inicio}>
                    <td className="sticky left-0 z-10 bg-card px-3 py-2 align-top font-medium whitespace-nowrap">
                      {hora12(aHHmm(f.inicio))}
                    </td>
                    {empleados.map((e) => (
                      <td key={e.id} className="h-16 p-1 align-top">
                        <Celda franja={f} empleado={e} restriccionesGenerales={agenda.restriccionesGenerales} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </EstadoConsulta>
      )}
    </section>
  );
}
