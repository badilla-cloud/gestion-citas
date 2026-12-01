import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { obtenerEspecialidades } from "@/api/catalogos.service";
import { mensajeDeError } from "@/api/client";
import { subirImagen } from "@/api/imagenes.service";
import { actualizarServicio, obtenerServicio } from "@/api/servicios.service";
import { BotonVolver } from "@/components/common/BotonVolver";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { PageHeader } from "@/components/common/PageHeader";
import { useApi } from "@/hooks/useApi";
import { construirRuta, PATHS } from "@/routes/paths";
import { ServicioFormulario } from "./ServicioFormulario";

// ==========================================================
// EDITAR SERVICIO
// Si se elige otra imagen se sube enviando previousFileName
// para que el API borre la anterior; si no, se conserva.
// ==========================================================
export default function ServicioEditarPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const detalle = construirRuta(PATHS.SERVICIO_DETALLE, { id });

  // Servicio y catálogo se cargan juntos
  const { datos, cargando, error, recargar } = useApi(
    () => Promise.all([obtenerServicio(id), obtenerEspecialidades()]),
    [id]
  );
  const [servicio, especialidades] = datos ?? [];

  async function guardar({ datos: valores, archivo }) {
    try {
      const imagen = archivo ? await subirImagen(archivo, servicio.imagen) : servicio.imagen;
      await actualizarServicio(id, { ...valores, imagen });
      toast.success("Servicio actualizado correctamente.");
      navigate(detalle);
    } catch (err) {
      toast.error(mensajeDeError(err));
    }
  }

  return (
    <section>
      <PageHeader titulo={servicio ? `Editar: ${servicio.nombre}` : "Editar servicio"} descripcion="Los campos con * son obligatorios.">
        <BotonVolver a={detalle} />
      </PageHeader>
      <EstadoConsulta cargando={cargando} error={error} onReintentar={recargar}>
        {servicio && (
          <ServicioFormulario servicio={servicio} especialidades={especialidades} onGuardar={guardar} textoBoton="Guardar cambios" />
        )}
      </EstadoConsulta>
    </section>
  );
}
