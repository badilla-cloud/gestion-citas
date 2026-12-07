import { Navigate, Outlet } from "react-router-dom";

import { Cargando } from "@/components/common/Cargando";
import { useAuth } from "@/context/AuthContext";
import { PATHS } from "./paths";

// ==========================================================
// RUTA POR ROL (AUTORIZACIÓN)
// Va dentro de ProtectedRoute, así que aquí ya hay sesión.
// Si el rol del usuario no está en rolesPermitidos, envía a
// "Acceso no autorizado". Así una página sin permiso no se
// puede abrir escribiendo la URL.
// ==========================================================
// rolesPermitidos: arreglo con los nombres de rol que pueden entrar (ver roles.js)
export function RoleRoute({ rolesPermitidos }) {
  const { cargando, tieneRol } = useAuth();

  if (cargando) {
    return <Cargando mensaje="Verificando permisos..." />;
  }

  if (!tieneRol(rolesPermitidos)) {
    return <Navigate to={PATHS.NO_AUTORIZADO} replace />;
  }

  return <Outlet />;
}

