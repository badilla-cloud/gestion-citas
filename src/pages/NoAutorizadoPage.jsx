import { ArrowLeft, Home, ShieldX } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { PATHS } from "@/routes/paths";

// ==========================================================
// ACCESO NO AUTORIZADO
// Se muestra cuando el usuario sí inició sesión, pero su rol
// no tiene permiso para la página que intentó abrir.
// ==========================================================
export default function NoAutorizadoPage() {
  const navigate = useNavigate();
  const { rol } = useAuth();

  return (
    <section className="flex flex-col items-center gap-4 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10">
        <ShieldX className="size-8 text-destructive" aria-hidden="true" />
      </div>
      <h1 tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none">Acceso no autorizado</h1>
      <p className="max-w-md text-muted-foreground">
        Su usuario{rol ? ` (${rol})` : ""} no tiene permisos para ingresar a esta sección.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft />
          Regresar
        </Button>
        <Button asChild>
          <Link to={PATHS.INICIO}>
            <Home />
            Ir al inicio
          </Link>
        </Button>
      </div>
    </section>
  );
}
