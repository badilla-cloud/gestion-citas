import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { crearAdicional } from "@/api/adicionales.service";
import { mensajeDeError } from "@/api/client";
import { BotonVolver } from "@/components/common/BotonVolver";
import { PageHeader } from "@/components/common/PageHeader";
import { construirRuta, PATHS } from "@/routes/paths";
import { AdicionalFormulario } from "./AdicionalFormulario";

// ==========================================================
// NUEVO SERVICIO ADICIONAL  (POST /servicios-adicionales)
// ==========================================================
export default function AdicionalCrearPage() {
  const navigate = useNavigate();

  async function guardar(datos) {
    try {
      const adicional = await crearAdicional(datos);
      toast.success("Servicio adicional creado correctamente.");
      navigate(construirRuta(PATHS.ADICIONAL_DETALLE, { id: adicional.id }));
    } catch (error) {
      toast.error(mensajeDeError(error));
    }
  }

  return (
    <section>
      <PageHeader titulo="Nuevo servicio adicional" descripcion="Los campos con * son obligatorios.">
        <BotonVolver a={PATHS.ADICIONALES} />
      </PageHeader>
      <AdicionalFormulario onGuardar={guardar} textoBoton="Crear adicional" />
    </section>
  );
}
