import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { CampoFormulario } from "@/components/common/CampoFormulario";
import { CargaImagen } from "@/components/common/CargaImagen";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { validarImagen } from "@/lib/imagenes";

// ==========================================================
// ESQUEMA (mismas reglas que el API: POST/PUT /servicios)
// Los números se capturan como texto y se validan aquí para
// poder mostrar mensajes claros cuando el campo está vacío.
// ==========================================================
const esquema = z.object({
  nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres.").max(120, "Máximo 120 caracteres."),
  descripcion: z.string().trim().min(10, "La descripción debe tener al menos 10 caracteres.").max(500, "Máximo 500 caracteres."),
  precioBase: z
    .string()
    .trim()
    .min(1, "El precio es obligatorio.")
    .refine((v) => !Number.isNaN(Number(v)), "El precio debe ser numérico.")
    .refine((v) => Number(v) > 0, "El precio debe ser mayor a cero.")
    .refine((v) => Number(v) <= 99999999.99, "El precio es demasiado alto."),
  duracionMinutos: z
    .string()
    .trim()
    .min(1, "La duración es obligatoria.")
    .refine((v) => Number.isInteger(Number(v)), "La duración debe ser un número entero de minutos.")
    .refine((v) => Number(v) >= 15, "La duración mínima es de 15 minutos.")
    .refine((v) => Number(v) <= 480, "La duración no puede superar 8 horas (480 minutos)."),
  especialidadId: z.string().min(1, "Seleccione una especialidad."),
});

// ==========================================================
// FORMULARIO DE SERVICIO (uno solo para crear y editar)
// - servicio: datos actuales (al editar) o undefined (al crear)
// - especialidades: catálogo desde el API
// - onGuardar({ datos, archivo }): la página hace la subida y el POST/PUT
// ==========================================================
export function ServicioFormulario({ servicio, especialidades, onGuardar, textoBoton = "Guardar" }) {
  const [archivo, setArchivo] = useState(null);
  const [errorImagen, setErrorImagen] = useState(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: {
      nombre: servicio?.nombre ?? "",
      descripcion: servicio?.descripcion ?? "",
      precioBase: servicio ? String(Number(servicio.precioBase)) : "",
      duracionMinutos: servicio ? String(servicio.duracionMinutos) : "",
      especialidadId: servicio ? String(servicio.especialidadId) : "",
    },
  });

  // Solo se ofrecen especialidades activas (y la actual, si se está editando)
  const opcionesEspecialidad = (especialidades ?? []).filter((e) => e.activo || e.id === servicio?.especialidadId);

  function cambiarImagen(nuevo) {
    setArchivo(nuevo);
    setErrorImagen(validarImagen(nuevo));
  }

  // La imagen es obligatoria: al crear hay que elegir una; al editar puede quedar la actual
  function revisarImagen() {
    if (!archivo && !servicio?.imagen) return "La imagen del servicio es obligatoria.";
    return validarImagen(archivo);
  }

  async function enviar(datos) {
    const error = revisarImagen();
    setErrorImagen(error);
    if (error) return;
    await onGuardar({
      datos: {
        nombre: datos.nombre,
        descripcion: datos.descripcion,
        precioBase: Number(datos.precioBase),
        duracionMinutos: Number(datos.duracionMinutos),
        especialidadId: Number(datos.especialidadId),
      },
      archivo,
    });
  }

  return (
    <Card>
      <CardContent>
        <form
          onSubmit={handleSubmit(enviar, () => setErrorImagen(revisarImagen()))}
          noValidate
          className="grid gap-6 lg:grid-cols-2"
        >
          <div className="space-y-4">
            <CampoFormulario etiqueta="Nombre" htmlFor="nombre" obligatorio error={errors.nombre?.message}>
              <Input id="nombre" aria-invalid={!!errors.nombre} {...register("nombre")} />
            </CampoFormulario>

            <CampoFormulario etiqueta="Descripción" htmlFor="descripcion" obligatorio error={errors.descripcion?.message} ayuda="Entre 10 y 500 caracteres.">
              <Textarea id="descripcion" rows={4} aria-invalid={!!errors.descripcion} {...register("descripcion")} />
            </CampoFormulario>

            <div className="grid gap-4 sm:grid-cols-2">
              <CampoFormulario etiqueta="Precio base (₡)" htmlFor="precioBase" obligatorio error={errors.precioBase?.message}>
                <Input id="precioBase" type="number" min="0" step="0.01" inputMode="decimal" aria-invalid={!!errors.precioBase} {...register("precioBase")} />
              </CampoFormulario>
              <CampoFormulario etiqueta="Duración (minutos)" htmlFor="duracionMinutos" obligatorio error={errors.duracionMinutos?.message} ayuda="Entre 15 y 480 minutos.">
                <Input id="duracionMinutos" type="number" min="15" max="480" step="1" inputMode="numeric" aria-invalid={!!errors.duracionMinutos} {...register("duracionMinutos")} />
              </CampoFormulario>
            </div>

            <CampoFormulario etiqueta="Especialidad" htmlFor="especialidadId" obligatorio error={errors.especialidadId?.message}>
              <Controller
                name="especialidadId"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="especialidadId" className="w-full" aria-invalid={!!errors.especialidadId}>
                      <SelectValue placeholder="Seleccione una especialidad" />
                    </SelectTrigger>
                    <SelectContent>
                      {opcionesEspecialidad.map((e) => (
                        <SelectItem key={e.id} value={String(e.id)}>
                          {e.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </CampoFormulario>
          </div>

          <div className="space-y-4">
            <CampoFormulario etiqueta="Imagen" htmlFor="imagen" obligatorio error={errorImagen} ayuda="JPG, PNG o WEBP de máximo 2 MB.">
              <CargaImagen id="imagen" archivo={archivo} imagenActual={servicio?.imagen} onCambiar={cambiarImagen} invalido={!!errorImagen} />
            </CampoFormulario>
          </div>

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
