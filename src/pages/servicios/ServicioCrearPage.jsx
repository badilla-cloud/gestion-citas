import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { obtenerEspecialidades } from "@/api/catalogos.service";
import { mensajeDeError } from "@/api/client";
import { subirImagen } from "@/api/imagenes.service";
import { crearServicio } from "@/api/servicios.service";
import { BotonVolver } from "@/components/common/BotonVolver";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { PageHeader } from "@/components/common/PageHeader";
import { useApi } from "@/hooks/useApi";
import { construirRuta, PATHS } from "@/routes/paths";
import { ServicioFormulario } from "./ServicioFormulario";

// ==========================================================
// NUEVO SERVICIO
// 1) POST /images/upload  -> fileName
// 2) POST /servicios con imagen = fileName
// ==========================================================
export default function ServicioCrearPage() {
  const navigate = useNavigate();
  const { datos: especialidades, cargando, error, recargar } = useApi(obtenerEspecialidades);

  async function guardar({ datos, archivo }) {
    try {
      const imagen = await subirImagen(archivo);
      const servicio = await crearServicio({ ...datos, imagen });
      toast.success("Servicio creado correctamente.");
      navigate(construirRuta(PATHS.SERVICIO_DETALLE, { id: servicio.id }));
    } catch (err) {
      toast.error(mensajeDeError(err));
    }
  }

  return (
    <section>
      <PageHeader titulo="Nuevo servicio" descripcion="Los campos con * son obligatorios.">
        <BotonVolver a={PATHS.SERVICIOS} />
      </PageHeader>
      <EstadoConsulta cargando={cargando} error={error} onReintentar={recargar}>
        <ServicioFormulario especialidades={especialidades} onGuardar={guardar} textoBoton="Crear servicio" />
      </EstadoConsulta>
    </section>
  );
}
