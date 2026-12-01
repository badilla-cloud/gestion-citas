import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { obtenerEspecialidades } from "@/api/catalogos.service";
import { mensajeDeError } from "@/api/client";
import { crearEmpleado, obtenerEmpleados } from "@/api/empleados.service";
import { obtenerServicios } from "@/api/servicios.service";
import { obtenerUsuarios } from "@/api/usuarios.service";
import { BotonVolver } from "@/components/common/BotonVolver";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { PageHeader } from "@/components/common/PageHeader";
import { useApi } from "@/hooks/useApi";
import { construirRuta, PATHS } from "@/routes/paths";
import { ROLES } from "@/routes/roles";
import { EmpleadoFormulario } from "./EmpleadoFormulario";

// Carga todo lo que necesita el formulario en paralelo
async function cargarCatalogos() {
  const [usuarios, empleados, especialidades, servicios] = await Promise.all([
    obtenerUsuarios(ROLES.EMPLEADO),
    obtenerEmpleados(),
    obtenerEspecialidades(),
    obtenerServicios(),
  ]);
  // Se excluyen los usuarios que ya tienen un empleado asignado y los inactivos
  const ocupados = new Set(empleados.map((e) => e.usuarioId));
  const libres = usuarios.filter((u) => u.activo && !ocupados.has(u.id));
  return { usuarios: libres, especialidades, servicios };
}

// ==========================================================
// NUEVO EMPLEADO  (POST /empleados)
// ==========================================================
export default function EmpleadoCrearPage() {
  const navigate = useNavigate();
  const { datos, cargando, error, recargar } = useApi(cargarCatalogos);

  async function guardar(valores) {
    try {
      const empleado = await crearEmpleado(valores);
      toast.success("Empleado registrado correctamente.");
      navigate(construirRuta(PATHS.EMPLEADO_DETALLE, { id: empleado.id }));
    } catch (err) {
      toast.error(mensajeDeError(err));
    }
  }

  return (
    <section>
      <PageHeader titulo="Nuevo empleado" descripcion="Los campos con * son obligatorios.">
        <BotonVolver a={PATHS.EMPLEADOS} />
      </PageHeader>
      <EstadoConsulta cargando={cargando} error={error} onReintentar={recargar}>
        {datos && (
          <EmpleadoFormulario
            usuarios={datos.usuarios}
            especialidades={datos.especialidades}
            servicios={datos.servicios}
            onGuardar={guardar}
            textoBoton="Registrar empleado"
          />
        )}
      </EstadoConsulta>
    </section>
  );
}
