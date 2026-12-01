import { ImageUp } from "lucide-react";
import { useEffect, useState } from "react";

import { urlImagen } from "@/api/client";
import { Input } from "@/components/ui/input";
import { validarImagen } from "@/lib/imagenes";

// ==========================================================
// CARGA DE IMAGEN con vista previa
// - archivo: File elegido (o null)
// - imagenActual: nombre del archivo guardado en el API (al editar)
// - onCambiar(file | null)
// La vista previa usa URL.createObjectURL y se libera al cambiar.
// ==========================================================
export function CargaImagen({ id = "imagen", archivo, imagenActual, onCambiar, invalido }) {
  const [vistaPrevia, setVistaPrevia] = useState(null);

  useEffect(() => {
    if (!archivo || validarImagen(archivo)) {
      setVistaPrevia(null);
      return;
    }
    const url = URL.createObjectURL(archivo);
    setVistaPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);

  const fuente = vistaPrevia ?? (imagenActual ? urlImagen(imagenActual) : null);

  return (
    <div className="space-y-3">
      <div className="flex aspect-video w-full max-w-sm items-center justify-center overflow-hidden rounded-lg border border-dashed bg-muted">
        {fuente ? (
          <img src={fuente} alt="Vista previa de la imagen" className="size-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
            <ImageUp className="size-8" aria-hidden="true" />
            Sin imagen seleccionada
          </div>
        )}
      </div>
      <Input
        id={id}
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        aria-invalid={invalido || undefined}
        onChange={(e) => onCambiar(e.target.files?.[0] ?? null)}
      />
    </div>
  );
}
