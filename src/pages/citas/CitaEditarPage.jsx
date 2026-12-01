import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { obtenerAdicionalesActivos } from "@/api/adicionales.service";
import { actualizarCita, obtenerCita } from "@/api/citas.service";
import { mensajeDeError } from "@/api/client";
import { obtenerServiciosActivos } from "@/api/servicios.service";
import { obtenerUsuarios } from "@/api/usuarios.service";
import { BotonVolver } from "@/components/common/BotonVolver";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { PageHeader } from "@/components/common/PageHeader";
import { SinPermiso } from "@/components/common/SinPermiso";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { esCitaDelUsuario, puedeEditarCita } from "@/lib/citas";
import { construirRuta, PATHS } from "@/routes/paths";
import { ROLES } from "@/routes/roles";
import { CitaFormulario } from "./CitaFormulario";

// La cita y los catálogos del formulario, en paralelo
async function cargarDatos(id) {
  const [cita, clientes, servicios, adicionales] = await Promise.all([
    obtenerCita(id),
    obtenerUsuarios(ROLES.CLIENTE),
    obtenerServiciosActivos(),
    obtenerAdicionalesActivos(),
  ]);
  return { cita, clientes: clientes.filter((c) => c.activo || c.id === cita.clienteId), servicios, adicionales };
}

// ==========================================================
// EDITAR CITA  (PUT /citas/:id)
// - Admin: cualquiera · Empleado: solo las asignadas
// - No se editan citas cuyo estado no lo permite (Finalizada,
//   Cancelada, En proceso): se usa la bandera permiteEdicion.
// ==========================================================
export default function CitaEditarPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario, rol } = useAuth();
  const detalle = construirRuta(PATHS.CITA_DETALLE, { id });
  const { datos, cargando, error, recargar } = useApi(() => cargarDatos(id), [id]);

  const cita = datos?.cita;
  const esEmpleado = rol === ROLES.EMPLEADO;

  async function guardar(payload, refrescarAgenda) {
    try {
      await actualizarCita(id, payload);
      toast.success("Cita actualizada correctamente.");
      navigate(detalle);
    } catch (err) {
      toast.error(mensajeDeError(err));
      refrescarAgenda();
    }
  }

  // Qué mostrar si no se puede editar
  let bloqueo = null;
  if (cita && !esCitaDelUsuario(cita, usuario, rol)) bloqueo = "Esta cita no le fue asignada; no puede editarla.";
  else if (cita && !puedeEditarCita(cita, usuario, rol)) bloqueo = `Las citas en estado "${cita.estadoCita?.nombre}" no se pueden modificar.`;

  return (
    <section>
      <PageHeader titulo="Editar cita" descripcion="La hora final, la duración y los costos se recalculan automáticamente.">
        <BotonVolver a={detalle} />
      </PageHeader>
      <EstadoConsulta cargando={cargando} error={error} onReintentar={recargar}>
        {bloqueo && <SinPermiso mensaje={bloqueo} />}
        {cita && !bloqueo && (
          <CitaFormulario
            cita={cita}
            clientes={datos.clientes}
            servicios={datos.servicios}
            adicionales={datos.adicionales}
            empleadoFijoId={esEmpleado ? usuario?.empleado?.id : null}
            onGuardar={guardar}
            textoBoton="Guardar cambios"
          />
        )}
      </EstadoConsulta>
    </section>
  );
}
