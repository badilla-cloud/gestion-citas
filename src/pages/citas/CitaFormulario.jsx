import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, CheckCircle2, Loader2, Receipt, Save, XCircle } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { consultarDisponibilidad, obtenerAgendaEmpleado } from "@/api/citas.service";
import { obtenerEmpleadosActivos } from "@/api/empleados.service";
import { TablaAgenda } from "@/components/citas/TablaAgenda";
import { CampoFormulario } from "@/components/common/CampoFormulario";
import { Cargando } from "@/components/common/Cargando";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useApi } from "@/hooks/useApi";
import { horasDisponibles } from "@/lib/citas";
import { colones, duracion, fechaLarga, hora12, nombreCompleto } from "@/lib/formato";
import { hoyISO, minutosAhora, soloFecha, sumarMinutos } from "@/lib/tiempo";
import { cn } from "@/lib/utils";

// ==========================================================
// ESQUEMA de los campos que escribe el usuario.
// Lo demás (hora fin, duración y costos) se calcula solo.
// ==========================================================
const esquema = z.object({
  clienteId: z.string().min(1, "Seleccione el cliente."),
  servicioId: z.string().min(1, "Seleccione el servicio principal."),
  empleadoId: z.string().min(1, "Seleccione el empleado que atenderá la cita."),
  fecha: z
    .string()
    .min(1, "Seleccione la fecha de la cita.")
    .refine((v) => v >= hoyISO(), "La fecha no puede ser anterior a hoy."),
  horaInicio: z.string().min(1, "Seleccione una hora de inicio disponible."),
  observaciones: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres.")
    .refine((v) => v === "" || v.length >= 3, "Las observaciones deben tener al menos 3 caracteres."),
  adicionalIds: z.array(z.number()),
});

// ==========================================================
// FORMULARIO DE CITA (uno solo para crear y editar)
// Props:
//   cita           -> al editar (undefined al crear)
//   clientes, servicios (activos), adicionales (activos)
//   empleadoFijoId -> si el usuario es Empleado, la cita queda a su nombre
//   onGuardar(payload) -> la página hace el POST o el PUT
// ==========================================================
export function CitaFormulario({ cita, clientes, servicios, adicionales, empleadoFijoId, onGuardar, textoBoton = "Guardar" }) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: {
      clienteId: cita ? String(cita.clienteId) : "",
      servicioId: cita ? String(cita.servicioId) : "",
      empleadoId: cita ? String(cita.empleadoId) : empleadoFijoId ? String(empleadoFijoId) : "",
      fecha: cita ? soloFecha(cita.fecha) : "",
      horaInicio: cita?.horaInicio ?? "",
      observaciones: cita?.observaciones ?? "",
      // Solo se conservan los adicionales que siguen activos
      adicionalIds: (cita?.adicionales ?? []).map((a) => a.id).filter((id) => (adicionales ?? []).some((a) => a.id === id)),
    },
  });

  const valores = watch();
  const servicioId = Number(valores.servicioId) || null;
  const empleadoId = Number(valores.empleadoId) || null;
  const fecha = valores.fecha;
  const fechaValida = Boolean(fecha) && fecha >= hoyISO();
  const citaIdExcluir = cita?.id ?? null;

  // ---------- Cálculos automáticos ----------
  const servicio = (servicios ?? []).find((s) => s.id === servicioId);
  const duracionMinutos = servicio?.duracionMinutos ?? 0; // los adicionales NO suman duración
  const precioServicio = Number(servicio?.precioBase ?? 0);
  const adicionalesElegidos = (adicionales ?? []).filter((a) => valores.adicionalIds.includes(a.id));
  const costoAdicionales = adicionalesElegidos.reduce((suma, a) => suma + Number(a.precio), 0);
  const costoTotal = precioServicio + costoAdicionales;
  const horaFin = valores.horaInicio && duracionMinutos ? sumarMinutos(valores.horaInicio, duracionMinutos) : "";

  // ---------- Empleados activos que realizan el servicio elegido ----------
  const consultaEmpleados = useApi(() => (servicioId ? obtenerEmpleadosActivos(servicioId) : Promise.resolve([])), [servicioId]);
  const empleados = consultaEmpleados.datos ?? [];
  const empleadoValido = empleados.some((e) => e.id === empleadoId);

  // ---------- Agenda del empleado en la fecha elegida ----------
  const consultaAgenda = useApi(
    () => (empleadoId && fechaValida ? obtenerAgendaEmpleado(empleadoId, fecha) : Promise.resolve(null)),
    [empleadoId, fecha, fechaValida]
  );
  const agenda = consultaAgenda.datos;

  // Horas de inicio que caben completas sin chocar con nada
  const horas = horasDisponibles({
    horarios: agenda?.horarios,
    citas: agenda?.citas,
    restricciones: agenda?.restricciones,
    duracion: duracionMinutos,
    citaIdExcluir,
    minimoInicio: fecha === hoyISO() ? minutosAhora() : null,
  });
  const horaValida = horas.includes(valores.horaInicio);

  // ---------- Verificación con el API (POST /citas/disponibilidad) ----------
  const listoParaVerificar = servicioId && empleadoValido && fechaValida && horaValida && horaFin;
  const consultaDisponibilidad = useApi(
    () =>
      listoParaVerificar
        ? consultarDisponibilidad({ empleadoId, servicioId, fecha, horaInicio: valores.horaInicio, horaFin, citaIdExcluir })
        : Promise.resolve(null),
    [listoParaVerificar, empleadoId, servicioId, fecha, valores.horaInicio, horaFin, citaIdExcluir]
  );
  const disponibilidad = consultaDisponibilidad.datos;
  const disponible = Boolean(listoParaVerificar && disponibilidad?.disponible && !consultaDisponibilidad.cargando);

  // ---------- Cambios que invalidan la hora elegida ----------
  function cambiarServicio(valor, onChange) {
    onChange(valor);
    // Si el empleado elegido no realiza el nuevo servicio, se limpia
    const actual = empleados.find((e) => e.id === empleadoId);
    const loRealiza = actual?.servicios?.some((s) => s.id === Number(valor));
    if (!empleadoFijoId && !loRealiza) setValue("empleadoId", "");
    setValue("horaInicio", "");
  }

  function alternarAdicional(id, marcado) {
    const nuevos = new Set(valores.adicionalIds); // Set: nunca se duplican
    if (marcado) nuevos.add(id);
    else nuevos.delete(id);
    setValue("adicionalIds", [...nuevos]);
  }

  async function enviar(datos) {
    if (!disponible) return; // el botón ya está deshabilitado, pero por seguridad
    await onGuardar(
      {
        clienteId: Number(datos.clienteId),
        empleadoId,
        servicioId,
        fecha: datos.fecha,
        horaInicio: datos.horaInicio,
        horaFin,
        duracionMinutos,
        precioServicio,
        costoAdicionales,
        costoTotal,
        observaciones: datos.observaciones || null,
        adicionalIds: [...new Set(datos.adicionalIds)],
      },
      // Si el API rechaza (por ejemplo, otro usuario tomó el horario) se refresca la agenda
      () => {
        consultaAgenda.recargar();
        consultaDisponibilidad.recargar();
      }
    );
  }

  // ---------- Mensaje de por qué no hay horas ----------
  let avisoHoras = null;
  if (!servicioId) avisoHoras = "Seleccione primero el servicio.";
  else if (!empleadoValido) avisoHoras = "Seleccione un empleado que realice el servicio.";
  else if (!fechaValida) avisoHoras = "Seleccione una fecha de hoy en adelante.";
  else if (consultaAgenda.cargando) avisoHoras = "Consultando la agenda...";
  else if (consultaAgenda.error) avisoHoras = consultaAgenda.error;
  else if (!agenda?.horarios?.length) avisoHoras = "El establecimiento no atiende ese día. Elija otra fecha.";
  else if (horas.length === 0) avisoHoras = "No hay horarios disponibles para esa fecha (agenda llena o con restricciones).";

  return (
    <form onSubmit={handleSubmit(enviar)} noValidate className="grid gap-6 lg:grid-cols-5">
      {/* ================= COLUMNA IZQUIERDA: datos de la cita ================= */}
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Datos de la cita</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* 1. Cliente */}
          <CampoFormulario etiqueta="Cliente" htmlFor="clienteId" obligatorio error={errors.clienteId?.message}>
            <Controller
              name="clienteId"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="clienteId" className="w-full" aria-invalid={!!errors.clienteId}>
                    <SelectValue placeholder={clientes?.length ? "Seleccione el cliente" : "No hay clientes registrados"} />
                  </SelectTrigger>
                  <SelectContent>
                    {(clientes ?? []).map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {nombreCompleto(c)} · {c.correo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </CampoFormulario>

          {/* 2. Servicio principal */}
          <CampoFormulario
            etiqueta="Servicio principal"
            htmlFor="servicioId"
            obligatorio
            error={errors.servicioId?.message}
            ayuda={servicio ? `Precio base ${colones(servicio.precioBase)} · Duración ${duracion(servicio.duracionMinutos)}` : "Solo se muestran servicios activos."}
          >
            <Controller
              name="servicioId"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={(v) => cambiarServicio(v, field.onChange)}>
                  <SelectTrigger id="servicioId" className="w-full" aria-invalid={!!errors.servicioId}>
                    <SelectValue placeholder="Seleccione el servicio" />
                  </SelectTrigger>
                  <SelectContent>
                    {(servicios ?? []).map((s) => (
                      <SelectItem key={s.id} value={String(s.id)}>
                        {s.nombre} · {colones(s.precioBase)} · {duracion(s.duracionMinutos)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </CampoFormulario>

          {/* 3. Adicionales */}
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Servicios adicionales</legend>
            {adicionales?.length ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {adicionales.map((a) => (
                  <li key={a.id} className="flex items-center gap-2 rounded-md border px-3 py-2">
                    <Checkbox
                      id={`adicional-${a.id}`}
                      checked={valores.adicionalIds.includes(a.id)}
                      onCheckedChange={(marcado) => alternarAdicional(a.id, marcado === true)}
                    />
                    <Label htmlFor={`adicional-${a.id}`} className="flex flex-1 cursor-pointer justify-between gap-2 font-normal">
                      <span>{a.nombre}</span>
                      <span className="text-muted-foreground">{colones(a.precio)}</span>
                    </Label>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No hay servicios adicionales activos.</p>
            )}
            <p className="text-xs text-muted-foreground">Los adicionales suman al costo, pero no a la duración de la cita.</p>
          </fieldset>

          {/* 4. Empleado */}
          <CampoFormulario
            etiqueta="Empleado"
            htmlFor="empleadoId"
            obligatorio
            error={
              errors.empleadoId?.message ??
              (servicioId && empleadoId && !consultaEmpleados.cargando && !empleadoValido
                ? empleadoFijoId
                  ? "Usted no tiene asignado este servicio. Elija otro servicio."
                  : "El empleado elegido no realiza este servicio."
                : null)
            }
            ayuda={empleadoFijoId ? "La cita se registra a su nombre." : "Solo empleados activos que realizan el servicio elegido."}
          >
            <Controller
              name="empleadoId"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(v) => {
                    field.onChange(v);
                    setValue("horaInicio", "");
                  }}
                  disabled={!servicioId || Boolean(empleadoFijoId) || consultaEmpleados.cargando}
                >
                  <SelectTrigger id="empleadoId" className="w-full" aria-invalid={!!errors.empleadoId}>
                    <SelectValue
                      placeholder={
                        !servicioId ? "Primero seleccione el servicio" : empleados.length ? "Seleccione el empleado" : "Ningún empleado realiza este servicio"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {empleados.map((e) => (
                      <SelectItem key={e.id} value={String(e.id)}>
                        {nombreCompleto(e.usuario)} · {e.especialidad?.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </CampoFormulario>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* 5. Fecha */}
            <CampoFormulario etiqueta="Fecha" htmlFor="fecha" obligatorio error={errors.fecha?.message} ayuda={fechaValida ? fechaLarga(fecha) : null}>
              <Input
                id="fecha"
                type="date"
                min={hoyISO()}
                aria-invalid={!!errors.fecha}
                {...register("fecha", { onChange: () => setValue("horaInicio", "") })}
              />
            </CampoFormulario>

            {/* 7. Hora de inicio: solo horas disponibles */}
            <CampoFormulario etiqueta="Hora de inicio" htmlFor="horaInicio" obligatorio error={errors.horaInicio?.message ?? (avisoHoras && fecha ? avisoHoras : null)}>
              <Controller
                name="horaInicio"
                control={control}
                render={({ field }) => (
                  <Select value={horaValida ? field.value : ""} onValueChange={field.onChange} disabled={horas.length === 0}>
                    <SelectTrigger id="horaInicio" className="w-full" aria-invalid={!!errors.horaInicio}>
                      <SelectValue placeholder={horas.length ? `${horas.length} horarios disponibles` : "Sin horarios disponibles"} />
                    </SelectTrigger>
                    <SelectContent>
                      {horas.map((h) => (
                        <SelectItem key={h} value={h}>
                          {hora12(h)} – {hora12(sumarMinutos(h, duracionMinutos))}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </CampoFormulario>
          </div>

          <CampoFormulario etiqueta="Observaciones" htmlFor="observaciones" error={errors.observaciones?.message} ayuda="Opcional. Entre 3 y 500 caracteres.">
            <Textarea id="observaciones" rows={3} aria-invalid={!!errors.observaciones} {...register("observaciones")} />
          </CampoFormulario>
        </CardContent>
      </Card>

      {/* ================= COLUMNA DERECHA: resumen + agenda ================= */}
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="size-5 text-primary" aria-hidden="true" />
              Resumen
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <dl className="space-y-1">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Fecha</dt>
                <dd>{fechaValida ? fechaLarga(fecha) : "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Horario</dt>
                <dd>{horaValida && horaFin ? `${hora12(valores.horaInicio)} – ${hora12(horaFin)}` : "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Duración</dt>
                <dd>{duracionMinutos ? duracion(duracionMinutos) : "—"}</dd>
              </div>
            </dl>
            <Separator />
            <dl className="space-y-1">
              <div className="flex justify-between gap-3">
                <dt>{servicio?.nombre ?? "Servicio"}</dt>
                <dd>{colones(precioServicio)}</dd>
              </div>
              {adicionalesElegidos.map((a) => (
                <div key={a.id} className="flex justify-between gap-3 text-muted-foreground">
                  <dt>+ {a.nombre}</dt>
                  <dd>{colones(a.precio)}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Costo de adicionales</dt>
                <dd>{colones(costoAdicionales)}</dd>
              </div>
              <div className="flex justify-between gap-3 pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd>{colones(costoTotal)}</dd>
              </div>
            </dl>

            {/* Resultado de la verificación con el API */}
            {listoParaVerificar && (
              <div
                role="status"
                className={cn(
                  "flex items-start gap-2 rounded-md border p-3",
                  consultaDisponibilidad.cargando
                    ? "bg-muted"
                    : disponible
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-red-200 bg-red-50 text-red-800"
                )}
              >
                {consultaDisponibilidad.cargando ? (
                  <Loader2 className="mt-0.5 size-4 animate-spin" />
                ) : disponible ? (
                  <CheckCircle2 className="mt-0.5 size-4" />
                ) : (
                  <XCircle className="mt-0.5 size-4" />
                )}
                <span>
                  {consultaDisponibilidad.cargando
                    ? "Verificando disponibilidad con el servidor..."
                    : consultaDisponibilidad.error ?? disponibilidad?.motivo ?? "No se pudo verificar la disponibilidad."}
                </span>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={!disponible || isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
              {isSubmitting ? "Guardando..." : textoBoton}
            </Button>
            {!disponible && !isSubmitting && (
              <p className="text-center text-xs text-muted-foreground">El botón se habilita cuando el horario elegido esté disponible.</p>
            )}
          </CardContent>
        </Card>

        {/* 6. Agenda del empleado para la fecha */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="size-5 text-primary" aria-hidden="true" />
              Agenda del empleado
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!empleadoValido || !fechaValida ? (
              <p className="text-sm text-muted-foreground">Seleccione el servicio, el empleado y la fecha para ver la agenda.</p>
            ) : consultaAgenda.cargando ? (
              <Cargando mensaje="Consultando agenda..." />
            ) : consultaAgenda.error ? (
              <p className="text-sm text-destructive">{consultaAgenda.error}</p>
            ) : (
              <TablaAgenda
                agenda={agenda}
                paso={30}
                citaIdExcluir={citaIdExcluir}
                resaltar={horaValida && horaFin ? { inicio: valores.horaInicio, fin: horaFin } : null}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
