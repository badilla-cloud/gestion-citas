import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { obtenerEspecialidades } from "@/api/catalogos.service";
import { mensajeDeError } from "@/api/client";
import { actualizarEmpleado, obtenerEmpleado, obtenerEmpleados } from "@/api/empleados.service";
import { obtenerServicios } from "@/api/servicios.service";
import { obtenerUsuarios } from "@/api/usuarios.service";
import { BotonVolver } from "@/components/common/BotonVolver";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { PageHeader } from "@/components/common/PageHeader";
import { useApi } from "@/hooks/useApi";
import { nombreCompleto } from "@/lib/formato";
import { construirRuta, PATHS } from "@/routes/paths";
import { ROLES } from "@/routes/roles";
import { EmpleadoFormulario } from "./EmpleadoFormulario";

// Carga el empleado y los catálogos del formulario en paralelo
async function cargarDatos(id) {
  const [empleado, usuarios, empleados, especialidades, servicios] = await Promise.all([
    obtenerEmpleado(id),
    obtenerUsuarios(ROLES.EMPLEADO),
    obtenerEmpleados(),
    obtenerEspecialidades(),
    obtenerServicios(),
  ]);
  // Usuarios libres + el usuario que ya tiene este empleado
  const ocupados = new Set(empleados.filter((e) => e.id !== empleado.id).map((e) => e.usuarioId));
  const disponibles = usuarios.filter((u) => u.id === empleado.usuarioId || (u.activo && !ocupados.has(u.id)));
  return { empleado, usuarios: disponibles, especialidades, servicios };
}

// ==========================================================
// EDITAR EMPLEADO  (PUT /empleados/:id)
// Incluye la asignación de servicios en el mismo formulario.
// ==========================================================
export default function EmpleadoEditarPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const detalle = construirRuta(PATHS.EMPLEADO_DETALLE, { id });
  const { datos, cargando, error, recargar } = useApi(() => cargarDatos(id), [id]);

  async function guardar(valores) {
    try {
      await actualizarEmpleado(id, valores);
      toast.success("Empleado actualizado correctamente.");
      navigate(detalle);
    } catch (err) {
      toast.error(mensajeDeError(err));
    }
  }

  return (
    <section>
      <PageHeader
        titulo={datos ? `Editar: ${nombreCompleto(datos.empleado.usuario)}` : "Editar empleado"}
        descripcion="Los campos con * son obligatorios."
      >
        <BotonVolver a={detalle} />
      </PageHeader>
      <EstadoConsulta cargando={cargando} error={error} onReintentar={recargar}>
        {datos && (
          <EmpleadoFormulario
            empleado={datos.empleado}
            usuarios={datos.usuarios}
            especialidades={datos.especialidades}
            servicios={datos.servicios}
            onGuardar={guardar}
            textoBoton="Guardar cambios"
          />
        )}
      </EstadoConsulta>
    </section>
  );
}
