import { Route, Routes } from "react-router-dom";

import { MainLayout } from "@/components/layout/MainLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleRoute } from "./RoleRoute";
import { PATHS } from "./paths";
import { ADMIN_Y_EMPLEADO, SOLO_ADMIN, TODOS } from "./roles";

// Acceso
import InicioPage from "@/pages/auth/InicioPage";
import LoginPage from "@/pages/auth/LoginPage";
import RegistroPage from "@/pages/auth/RegistroPage";
// Perfil
import PerfilPage from "@/pages/perfil/PerfilPage";
// Servicios
import ServiciosListadoPage from "@/pages/servicios/ServiciosListadoPage";
import ServicioDetallePage from "@/pages/servicios/ServicioDetallePage";
import ServicioCrearPage from "@/pages/servicios/ServicioCrearPage";
import ServicioEditarPage from "@/pages/servicios/ServicioEditarPage";
// Adicionales
import AdicionalesListadoPage from "@/pages/adicionales/AdicionalesListadoPage";
import AdicionalDetallePage from "@/pages/adicionales/AdicionalDetallePage";
import AdicionalCrearPage from "@/pages/adicionales/AdicionalCrearPage";
import AdicionalEditarPage from "@/pages/adicionales/AdicionalEditarPage";
// Empleados
import EmpleadosListadoPage from "@/pages/empleados/EmpleadosListadoPage";
import EmpleadoDetallePage from "@/pages/empleados/EmpleadoDetallePage";
import EmpleadoCrearPage from "@/pages/empleados/EmpleadoCrearPage";
import EmpleadoEditarPage from "@/pages/empleados/EmpleadoEditarPage";
// Horarios y restricciones
import HorariosListadoPage from "@/pages/horarios/HorariosListadoPage";
import RestriccionesListadoPage from "@/pages/restricciones/RestriccionesListadoPage";
import RestriccionDetallePage from "@/pages/restricciones/RestriccionDetallePage";
// Citas y agenda
import CitasListadoPage from "@/pages/citas/CitasListadoPage";
import CitaDetallePage from "@/pages/citas/CitaDetallePage";
import CitaCrearPage from "@/pages/citas/CitaCrearPage";
import CitaEditarPage from "@/pages/citas/CitaEditarPage";
import AgendaDiariaPage from "@/pages/agenda/AgendaDiariaPage";
import DisponibilidadPage from "@/pages/citas/DisponibilidadPage";
// Errores de acceso
import NoAutorizadoPage from "@/pages/NoAutorizadoPage";
import NotFound from "@/pages/NotFound";

// ==========================================================
// ENRUTADOR PRINCIPAL
// Todas las páginas usan el MainLayout.
// - ProtectedRoute (autenticación): exige sesión iniciada.
// - RoleRoute (autorización): exige uno de los roles indicados,
//   según la matriz de permisos del enunciado (páginas 20 y 21).
// ==========================================================
export function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Públicas */}
        <Route path={PATHS.INICIO} element={<InicioPage />} />
        <Route path={PATHS.LOGIN} element={<LoginPage />} />
        <Route path={PATHS.REGISTRO} element={<RegistroPage />} />

        <Route path={PATHS.NO_AUTORIZADO} element={<NoAutorizadoPage />} />

        {/* Todo lo de aquí adentro exige sesión iniciada */}
        <Route element={<ProtectedRoute />}>
          {/* Los tres roles */}
          <Route element={<RoleRoute rolesPermitidos={TODOS} />}>
            <Route path={PATHS.PERFIL} element={<PerfilPage />} />
            <Route path={PATHS.SERVICIOS} element={<ServiciosListadoPage />} />
            <Route path={PATHS.SERVICIO_DETALLE} element={<ServicioDetallePage />} />
            <Route path={PATHS.ADICIONALES} element={<AdicionalesListadoPage />} />
            <Route path={PATHS.ADICIONAL_DETALLE} element={<AdicionalDetallePage />} />
            <Route path={PATHS.HORARIOS} element={<HorariosListadoPage />} />
            <Route path={PATHS.CITAS} element={<CitasListadoPage />} />
            <Route path={PATHS.CITA_DETALLE} element={<CitaDetallePage />} />
            <Route path={PATHS.DISPONIBILIDAD} element={<DisponibilidadPage />} />
          </Route>

          {/* Administrador y Empleado */}
          <Route element={<RoleRoute rolesPermitidos={ADMIN_Y_EMPLEADO} />}>
            <Route path={PATHS.EMPLEADOS} element={<EmpleadosListadoPage />} />
            <Route path={PATHS.EMPLEADO_DETALLE} element={<EmpleadoDetallePage />} />
            <Route path={PATHS.RESTRICCIONES} element={<RestriccionesListadoPage />} />
            <Route path={PATHS.RESTRICCION_DETALLE} element={<RestriccionDetallePage />} />
            <Route path={PATHS.CITA_CREAR} element={<CitaCrearPage />} />
            <Route path={PATHS.CITA_EDITAR} element={<CitaEditarPage />} />
          </Route>

          {/* Solo Administrador */}
          <Route element={<RoleRoute rolesPermitidos={SOLO_ADMIN} />}>
            <Route path={PATHS.SERVICIO_CREAR} element={<ServicioCrearPage />} />
            <Route path={PATHS.SERVICIO_EDITAR} element={<ServicioEditarPage />} />
            <Route path={PATHS.ADICIONAL_CREAR} element={<AdicionalCrearPage />} />
            <Route path={PATHS.ADICIONAL_EDITAR} element={<AdicionalEditarPage />} />
            <Route path={PATHS.EMPLEADO_CREAR} element={<EmpleadoCrearPage />} />
            <Route path={PATHS.EMPLEADO_EDITAR} element={<EmpleadoEditarPage />} />
            <Route path={PATHS.AGENDA} element={<AgendaDiariaPage />} />
          </Route>
        </Route>

        {/* Cualquier otra dirección */}
        <Route path={PATHS.NO_ENCONTRADA} element={<NotFound />} />
      </Route>
    </Routes>
  );
}
