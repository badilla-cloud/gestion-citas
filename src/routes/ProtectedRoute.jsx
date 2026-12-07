import { Navigate, Outlet, useLocation } from "react-router-dom";

import { Cargando } from "@/components/common/Cargando";
import { useAuth } from "@/context/AuthContext";
import { PATHS } from "./paths";

// ==========================================================
// RUTA PROTEGIDA (AUTENTICACIÓN)
// Solo revisa que haya una sesión iniciada:
// - Mientras se valida el token guardado, muestra "Cargando".
// - Si no hay sesión, envía al login y recuerda a dónde quería ir.
// Los permisos por rol los revisa RoleRoute.
// ==========================================================
export function ProtectedRoute() {
  const { autenticado, cargando } = useAuth();
  const location = useLocation();

  if (cargando) {
    return <Cargando mensaje="Verificando sesión..." />;
  }

  if (!autenticado) {
    return <Navigate to={PATHS.LOGIN} replace state={{ desde: location.pathname }} />;
  }

  return <Outlet />;
}
