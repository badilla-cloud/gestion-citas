import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { actualizarAdicional, obtenerAdicional } from "@/api/adicionales.service";
import { mensajeDeError } from "@/api/client";
import { BotonVolver } from "@/components/common/BotonVolver";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { PageHeader } from "@/components/common/PageHeader";
import { useApi } from "@/hooks/useApi";
import { construirRuta, PATHS } from "@/routes/paths";
import { AdicionalFormulario } from "./AdicionalFormulario";

// ==========================================================
// EDITAR SERVICIO ADICIONAL  (PUT /servicios-adicionales/:id)
// ==========================================================
export default function AdicionalEditarPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const detalle = construirRuta(PATHS.ADICIONAL_DETALLE, { id });
  const { datos: adicional, cargando, error, recargar } = useApi(() => obtenerAdicional(id), [id]);

  async function guardar(datos) {
    try {
      await actualizarAdicional(id, datos);
      toast.success("Servicio adicional actualizado correctamente.");
      navigate(detalle);
    } catch (err) {
      toast.error(mensajeDeError(err));
    }
  }

  return (
    <section>
      <PageHeader titulo={adicional ? `Editar: ${adicional.nombre}` : "Editar adicional"} descripcion="Los campos con * son obligatorios.">
        <BotonVolver a={detalle} />
      </PageHeader>
      <EstadoConsulta cargando={cargando} error={error} onReintentar={recargar}>
        {adicional && <AdicionalFormulario adicional={adicional} onGuardar={guardar} textoBoton="Guardar cambios" />}
      </EstadoConsulta>
    </section>
  );
}
