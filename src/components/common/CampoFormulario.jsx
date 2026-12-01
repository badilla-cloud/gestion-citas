import { Label } from "@/components/ui/label";

// ==========================================================
// CAMPO DE FORMULARIO
// Etiqueta (con * si es obligatorio), el control y el mensaje
// de error debajo. Así todas las validaciones se ven en la UI.
//
// <CampoFormulario etiqueta="Nombre" htmlFor="nombre" obligatorio error={errors.nombre?.message}>
//   <Input id="nombre" {...register("nombre")} />
// </CampoFormulario>
// ==========================================================
export function CampoFormulario({ etiqueta, htmlFor, obligatorio, error, ayuda, children, className }) {
  return (
    <div className={className ?? "space-y-2"}>
      {etiqueta && (
        <Label htmlFor={htmlFor}>
          {etiqueta}
          {obligatorio && <span className="text-destructive" aria-hidden="true">*</span>}
        </Label>
      )}
      {children}
      {ayuda && !error && <p className="text-xs text-muted-foreground">{ayuda}</p>}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
