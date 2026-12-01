import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { CampoFormulario } from "@/components/common/CampoFormulario";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

// ==========================================================
// ESQUEMA (mismas reglas que el API: POST/PUT /servicios-adicionales)
// ==========================================================
const esquema = z.object({
  nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres.").max(120, "Máximo 120 caracteres."),
  descripcion: z.string().trim().min(10, "La descripción debe tener al menos 10 caracteres.").max(500, "Máximo 500 caracteres."),
  precio: z
    .string()
    .trim()
    .min(1, "El precio es obligatorio.")
    .refine((v) => !Number.isNaN(Number(v)), "El precio debe ser numérico.")
    .refine((v) => Number(v) >= 0, "El precio no puede ser negativo.")
    .refine((v) => Number(v) <= 99999999.99, "El precio es demasiado alto."),
});

// ==========================================================
// FORMULARIO DE ADICIONAL (uno solo para crear y editar)
// ==========================================================
export function AdicionalFormulario({ adicional, onGuardar, textoBoton = "Guardar" }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: {
      nombre: adicional?.nombre ?? "",
      descripcion: adicional?.descripcion ?? "",
      precio: adicional ? String(Number(adicional.precio)) : "",
    },
  });

  async function enviar(datos) {
    await onGuardar({ nombre: datos.nombre, descripcion: datos.descripcion, precio: Number(datos.precio) });
  }

  return (
    <Card className="max-w-2xl">
      <CardContent>
        <form onSubmit={handleSubmit(enviar)} noValidate className="space-y-4">
          <CampoFormulario etiqueta="Nombre" htmlFor="nombre" obligatorio error={errors.nombre?.message}>
            <Input id="nombre" aria-invalid={!!errors.nombre} {...register("nombre")} />
          </CampoFormulario>
          <CampoFormulario etiqueta="Descripción" htmlFor="descripcion" obligatorio error={errors.descripcion?.message} ayuda="Entre 10 y 500 caracteres.">
            <Textarea id="descripcion" rows={4} aria-invalid={!!errors.descripcion} {...register("descripcion")} />
          </CampoFormulario>
          <CampoFormulario etiqueta="Precio (₡)" htmlFor="precio" obligatorio error={errors.precio?.message}>
            <Input id="precio" type="number" min="0" step="0.01" inputMode="decimal" className="sm:max-w-xs" aria-invalid={!!errors.precio} {...register("precio")} />
          </CampoFormulario>
          <div className="flex justify-end border-t pt-4">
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
