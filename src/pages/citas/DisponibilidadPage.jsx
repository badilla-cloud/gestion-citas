import { CalendarSearch, Clock } from "lucide-react";
import { useState } from "react";

import { obtenerAgendaEmpleado } from "@/api/citas.service";
import { obtenerEmpleadosActivos } from "@/api/empleados.service";
import { obtenerServiciosActivos } from "@/api/servicios.service";
import { TablaAgenda } from "@/components/citas/TablaAgenda";
import { SelectFiltro } from "@/components/common/CampoBusqueda";
import { CampoFormulario } from "@/components/common/CampoFormulario";
import { EmptyState } from "@/components/common/EmptyState";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { horasDisponibles } from "@/lib/citas";
import { colones, duracion, fechaLarga, hora12, nombreCompleto } from "@/lib/formato";
import { hoyISO, minutosAhora, sumarMinutos } from "@/lib/tiempo";
import { ROLES } from "@/routes/roles";

// ==========================================================
// CONSULTA DE DISPONIBILIDAD (Administrador, Empleado y Cliente)
// Se elige servicio, empleado y fecha, y se muestran las horas
// libres para ese servicio y la agenda del día.
// ==========================================================
export default function DisponibilidadPage() {
  const { rol } = useAuth();
  const esCliente = rol === ROLES.CLIENTE;

  const [servicioId, setServicioId] = useState("");
  const [empleadoId, setEmpleadoId] = useState("");
  const [fecha, setFecha] = useState(hoyISO());

  const consultaServicios = useApi(obtenerServiciosActivos);
  const servicios = consultaServicios.datos ?? [];
  const servicio = servicios.find((s) => s.id === Number(servicioId));

  const consultaEmpleados = useApi(() => (servicioId ? obtenerEmpleadosActivos(servicioId) : Promise.resolve([])), [servicioId]);
  const empleados = consultaEmpleados.datos ?? [];
  const empleado = empleados.find((e) => e.id === Number(empleadoId));

  const fechaValida = Boolean(fecha) && fecha >= hoyISO();
  const listo = Boolean(servicio && empleado && fechaValida);
  const consultaAgenda = useApi(
    () => (listo ? obtenerAgendaEmpleado(empleado.id, fecha) : Promise.resolve(null)),
    [listo, empleado?.id, fecha]
  );
  const agenda = consultaAgenda.datos;

  const horas = horasDisponibles({
    horarios: agenda?.horarios,
    citas: agenda?.citas,
    restricciones: agenda?.restricciones,
    duracion: servicio?.duracionMinutos,
    minimoInicio: fecha === hoyISO() ? minutosAhora() : null,
  });

  return (
    <section>
      <PageHeader titulo="Consultar disponibilidad" descripcion="Elija un servicio, un empleado y una fecha para ver los horarios libres." />

      <Card className="mb-6">
        <CardContent className="grid gap-4 md:grid-cols-3">
          <CampoFormulario etiqueta="Servicio" obligatorio ayuda={servicio ? `${colones(servicio.precioBase)} · ${duracion(servicio.duracionMinutos)}` : null}>
            <SelectFiltro
              etiqueta="Seleccione un servicio"
              valor={servicioId}
              onCambiar={(v) => {
                setServicioId(v);
                setEmpleadoId("");
              }}
              opciones={servicios.map((s) => ({ valor: String(s.id), texto: s.nombre }))}
            />
          </CampoFormulario>
          <CampoFormulario
            etiqueta="Empleado"
            obligatorio
            error={servicioId && !consultaEmpleados.cargando && empleados.length === 0 ? "Ningún empleado activo realiza este servicio." : null}
          >
            <SelectFiltro
              etiqueta={servicioId ? "Seleccione un empleado" : "Primero elija el servicio"}
              valor={empleadoId}
              onCambiar={setEmpleadoId}
              opciones={empleados.map((e) => ({ valor: String(e.id), texto: nombreCompleto(e.usuario) }))}
            />
          </CampoFormulario>
          <CampoFormulario etiqueta="Fecha" htmlFor="fecha-disponibilidad" obligatorio error={fecha && !fechaValida ? "La fecha no puede ser anterior a hoy." : null}>
            <Input id="fecha-disponibilidad" type="date" min={hoyISO()} value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </CampoFormulario>
        </CardContent>
      </Card>

      {!listo ? (
        <EmptyState icono={CalendarSearch} titulo="Complete la búsqueda" descripcion="Cuando elija servicio, empleado y fecha se mostrarán los horarios libres." />
      ) : (
        <EstadoConsulta cargando={consultaAgenda.cargando} error={consultaAgenda.error} onReintentar={consultaAgenda.recargar}>
          {agenda && (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="size-5 text-primary" aria-hidden="true" />
                    Horas disponibles · {fechaLarga(fecha)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!agenda.horarios?.length ? (
                    <p className="text-sm text-muted-foreground">El establecimiento no atiende ese día.</p>
                  ) : horas.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No quedan horarios libres para este servicio en esa fecha.</p>
                  ) : (
                    <>
                      <p className="mb-3 text-sm text-muted-foreground">
                        Para {servicio.nombre} ({duracion(servicio.duracionMinutos)}) con {nombreCompleto(empleado.usuario)}:
                      </p>
                      <ul className="flex flex-wrap gap-2">
                        {horas.map((h) => (
                          <li key={h}>
                            <Badge variant="outline" className="border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-800">
                              {hora12(h)} – {hora12(sumarMinutos(h, servicio.duracionMinutos))}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Agenda del día</CardTitle>
                </CardHeader>
                <CardContent>
                  <TablaAgenda agenda={agenda} ocultarDetalle={esCliente} />
                </CardContent>
              </Card>
            </div>
          )}
        </EstadoConsulta>
      )}
    </section>
  );
}
