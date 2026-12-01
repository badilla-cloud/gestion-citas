import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { CampoFormulario } from "@/components/common/CampoFormulario";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { colones, duracion, nombreCompleto } from "@/lib/formato";

// ==========================================================
// ESQUEMA (mismas reglas que el API: POST/PUT /empleados)
// ==========================================================
const esquema = z.object({
  usuarioId: z.string().min(1, "Seleccione el usuario del empleado."),
  especialidadId: z.string().min(1, "Seleccione una especialidad."),
  codigoEmpleado: z
    .string()
    .trim()
    .min(3, "El código debe tener al menos 3 caracteres.")
    .max(30, "Máximo 30 caracteres.")
    .regex(/^[A-Za-z0-9_-]+$/, "Solo letras, números, guiones (-) y guiones bajos (_)."),
  descripcion: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres.")
    .refine((v) => v === "" || v.length >= 3, "La descripción debe tener al menos 3 caracteres."),
  // Sin repetidos: se guarda como lista de ids únicos
  servicioIds: z.array(z.number()).min(1, "Asigne al menos un servicio al empleado."),
});

// ==========================================================
// FORMULARIO DE EMPLEADO (uno solo para crear y editar)
// La asignación de servicios se hace aquí mismo, sin un módulo aparte.
// - usuarios: usuarios con rol Empleado que todavía no son empleados
//   (al editar se incluye el usuario actual)
// - servicios: todos los servicios; se ofrecen los activos de la
//   especialidad elegida (el API exige que coincidan)
// ==========================================================
export function EmpleadoFormulario({ empleado, usuarios, especialidades, servicios, onGuardar, textoBoton = "Guardar" }) {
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
      usuarioId: empleado ? String(empleado.usuarioId) : "",
      especialidadId: empleado ? String(empleado.especialidadId) : "",
      codigoEmpleado: empleado?.codigoEmpleado ?? "",
      descripcion: empleado?.descripcion ?? "",
      servicioIds: (empleado?.servicios ?? []).map((s) => s.id),
    },
  });

  const especialidadId = Number(watch("especialidadId"));
  const seleccionados = watch("servicioIds");

  // Solo servicios activos de la especialidad elegida
  const serviciosDisponibles = (servicios ?? []).filter((s) => s.activo && s.especialidadId === especialidadId);
  const especialidadesActivas = (especialidades ?? []).filter((e) => e.activo || e.id === empleado?.especialidadId);

  // Al cambiar la especialidad se quitan los servicios que ya no corresponden
  function cambiarEspecialidad(valor, onChange) {
    onChange(valor);
    const permitidos = (servicios ?? []).filter((s) => s.especialidadId === Number(valor)).map((s) => s.id);
    setValue("servicioIds", seleccionados.filter((id) => permitidos.includes(id)), { shouldValidate: seleccionados.length > 0 });
  }

  function alternarServicio(id, marcado) {
    // Set evita duplicados aunque se marque dos veces
    const nuevos = new Set(seleccionados);
    if (marcado) nuevos.add(id);
    else nuevos.delete(id);
    setValue("servicioIds", [...nuevos], { shouldValidate: true });
  }

  async function enviar(datos) {
    await onGuardar({
      usuarioId: Number(datos.usuarioId),
      especialidadId: Number(datos.especialidadId),
      codigoEmpleado: datos.codigoEmpleado.toUpperCase(),
      descripcion: datos.descripcion || null,
      servicioIds: [...new Set(datos.servicioIds)],
    });
  }

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit(enviar)} noValidate className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <CampoFormulario
              etiqueta="Usuario"
              htmlFor="usuarioId"
              obligatorio
              error={errors.usuarioId?.message}
              ayuda="Usuarios con rol Empleado que aún no tienen un empleado asignado."
            >
              <Controller
                name="usuarioId"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={!usuarios?.length}>
                    <SelectTrigger id="usuarioId" className="w-full" aria-invalid={!!errors.usuarioId}>
                      <SelectValue placeholder={usuarios?.length ? "Seleccione un usuario" : "No hay usuarios disponibles"} />
                    </SelectTrigger>
                    <SelectContent>
                      {(usuarios ?? []).map((u) => (
                        <SelectItem key={u.id} value={String(u.id)}>
                          {nombreCompleto(u)} · {u.correo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </CampoFormulario>

            <CampoFormulario etiqueta="Código de empleado" htmlFor="codigoEmpleado" obligatorio error={errors.codigoEmpleado?.message} ayuda="Ejemplo: EMP-001. Se guarda en mayúsculas.">
              <Input id="codigoEmpleado" aria-invalid={!!errors.codigoEmpleado} {...register("codigoEmpleado")} />
            </CampoFormulario>

            <CampoFormulario etiqueta="Especialidad" htmlFor="especialidadId" obligatorio error={errors.especialidadId?.message}>
              <Controller
                name="especialidadId"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={(v) => cambiarEspecialidad(v, field.onChange)}>
                    <SelectTrigger id="especialidadId" className="w-full" aria-invalid={!!errors.especialidadId}>
                      <SelectValue placeholder="Seleccione una especialidad" />
                    </SelectTrigger>
                    <SelectContent>
                      {especialidadesActivas.map((e) => (
                        <SelectItem key={e.id} value={String(e.id)}>
                          {e.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </CampoFormulario>

            <CampoFormulario etiqueta="Descripción" htmlFor="descripcion" error={errors.descripcion?.message} ayuda="Opcional. Máximo 500 caracteres.">
              <Textarea id="descripcion" rows={4} aria-invalid={!!errors.descripcion} {...register("descripcion")} />
            </CampoFormulario>
          </div>

          {/* Asignación de servicios dentro del mismo formulario */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-medium">
              Servicios que realiza <span className="text-destructive">*</span>
              <span className="ml-2 font-normal text-muted-foreground">({seleccionados.length} seleccionados)</span>
            </legend>
            {!especialidadId ? (
              <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                Primero seleccione una especialidad para ver sus servicios.
              </p>
            ) : serviciosDisponibles.length === 0 ? (
              <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                No hay servicios activos en esta especialidad.
              </p>
            ) : (
              <ul className="max-h-96 divide-y overflow-y-auto rounded-md border">
                {serviciosDisponibles.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 px-3 py-2.5">
                    <Checkbox
                      id={`servicio-${s.id}`}
                      checked={seleccionados.includes(s.id)}
                      onCheckedChange={(marcado) => alternarServicio(s.id, marcado === true)}
                    />
                    <Label htmlFor={`servicio-${s.id}`} className="flex flex-1 cursor-pointer justify-between gap-3 font-normal">
                      <span>{s.nombre}</span>
                      <span className="text-xs whitespace-nowrap text-muted-foreground">
                        {colones(s.precioBase)} · {duracion(s.duracionMinutos)}
                      </span>
                    </Label>
                  </li>
                ))}
              </ul>
            )}
            {errors.servicioIds && (
              <p role="alert" className="text-sm text-destructive">
                {errors.servicioIds.message}
              </p>
            )}
          </fieldset>

          <div className="flex justify-end border-t pt-4 lg:col-span-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
              {isSubmitting ? "Guardando..." : textoBoton}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
