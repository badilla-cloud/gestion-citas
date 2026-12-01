import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { obtenerAdicionalesActivos } from "@/api/adicionales.service";
import { obtenerEstadosCita } from "@/api/catalogos.service";
import { crearCita } from "@/api/citas.service";
import { mensajeDeError } from "@/api/client";
import { obtenerServiciosActivos } from "@/api/servicios.service";
import { obtenerUsuarios } from "@/api/usuarios.service";
import { BotonVolver } from "@/components/common/BotonVolver";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { PageHeader } from "@/components/common/PageHeader";
import { SinPermiso } from "@/components/common/SinPermiso";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { construirRuta, PATHS } from "@/routes/paths";
import { ROLES } from "@/routes/roles";
import { CitaFormulario } from "./CitaFormulario";

// Catálogos del formulario, todos desde el API y en paralelo
async function cargarCatalogos() {
  const [clientes, servicios, adicionales, estados] = await Promise.all([
    obtenerUsuarios(ROLES.CLIENTE),
    obtenerServiciosActivos(),
    obtenerAdicionalesActivos(),
    obtenerEstadosCita(),
  ]);
  return { clientes: clientes.filter((c) => c.activo), servicios, adicionales, estados };
}

// ==========================================================
// NUEVA CITA  (POST /citas)
// Toda cita nueva inicia en estado "Pendiente" (se busca en el
// catálogo del API) y guarda quién la registró.
// ==========================================================
export default function CitaCrearPage() {
  const navigate = useNavigate();
  const { usuario, rol } = useAuth();
  const { datos, cargando, error, recargar } = useApi(cargarCatalogos);

  // Un Empleado registra citas a su propio nombre
  const esEmpleado = rol === ROLES.EMPLEADO;
  const empleadoFijoId = esEmpleado ? usuario?.empleado?.id : null;
  const estadoInicial = datos?.estados.find((e) => e.nombre === "Pendiente");

  async function guardar(payload, refrescarAgenda) {
    try {
      const cita = await crearCita({
        ...payload,
        estadoCitaId: estadoInicial.id,
        creadoPorUsuarioId: usuario.id,
      });
      toast.success("Cita registrada correctamente.");
      navigate(construirRuta(PATHS.CITA_DETALLE, { id: cita.id }));
    } catch (err) {
      toast.error(mensajeDeError(err));
      refrescarAgenda();
    }
  }

  return (
    <section>
      <PageHeader titulo="Nueva cita" descripcion="Complete los datos; la hora final, la duración y los costos se calculan automáticamente.">
        <BotonVolver a={PATHS.CITAS} />
      </PageHeader>
      {esEmpleado && !empleadoFijoId ? (
        <SinPermiso mensaje="Su usuario no está registrado como empleado, por eso no puede registrar citas." />
      ) : (
        <EstadoConsulta cargando={cargando} error={error} onReintentar={recargar}>
          {datos && !estadoInicial && (
            <SinPermiso mensaje='No existe el estado "Pendiente" en el catálogo de estados del API. Revise los datos iniciales.' />
          )}
          {datos && estadoInicial && (
            <CitaFormulario
              clientes={datos.clientes}
              servicios={datos.servicios}
              adicionales={datos.adicionales}
              empleadoFijoId={empleadoFijoId}
              onGuardar={guardar}
              textoBoton="Registrar cita"
            />
          )}
        </EstadoConsulta>
      )}
    </section>
  );
}
