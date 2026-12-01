import { CalendarCheck, Pencil, Receipt, Settings2, UserRound } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { obtenerEstadosCita } from "@/api/catalogos.service";
import { obtenerCita } from "@/api/citas.service";
import { CambiarEstadoCita } from "@/components/citas/CambiarEstadoCita";
import { CancelarCitaDialog } from "@/components/citas/CancelarCitaDialog";
import { BotonVolver } from "@/components/common/BotonVolver";
import { DatoDetalle } from "@/components/common/DatoDetalle";
import { EstadoCitaBadge } from "@/components/common/EstadoCitaBadge";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { PageHeader } from "@/components/common/PageHeader";
import { SinPermiso } from "@/components/common/SinPermiso";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { esCitaDelUsuario, puedeCambiarEstadoCita, puedeCancelarCita, puedeEditarCita } from "@/lib/citas";
import { colones, duracion, fechaLarga, hora12, nombreCompleto } from "@/lib/formato";
import { construirRuta, PATHS } from "@/routes/paths";

// Tarjeta con título e ícono para cada bloque del detalle
function Bloque({ icono: Icono, titulo, children, className }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icono className="size-5 text-primary" aria-hidden="true" />
          {titulo}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

// ==========================================================
// DETALLE DE LA CITA  (GET /citas/:id)
// Si la cita no le corresponde al usuario (abierta por URL),
// se muestra "Acceso no permitido".
// ==========================================================
export default function CitaDetallePage() {
  const { id } = useParams();
  const { usuario, rol } = useAuth();

  const { datos, cargando, error, recargar } = useApi(() => Promise.all([obtenerCita(id), obtenerEstadosCita()]), [id]);
  const [cita, estados] = datos ?? [];

  const permitido = cita && esCitaDelUsuario(cita, usuario, rol);
  const puedeEditar = permitido && puedeEditarCita(cita, usuario, rol);
  const puedeCambiar = permitido && puedeCambiarEstadoCita(cita, usuario, rol);
  const puedeCancelar = permitido && puedeCancelarCita(cita, usuario, rol);

  return (
    <section>
      <PageHeader titulo="Detalle de la cita" descripcion={cita && permitido ? `${fechaLarga(cita.fecha)} · ${hora12(cita.horaInicio)}` : undefined}>
        <BotonVolver a={PATHS.CITAS} />
        {puedeEditar && (
          <Button asChild>
            <Link to={construirRuta(PATHS.CITA_EDITAR, { id })}>
              <Pencil />
              Editar
            </Link>
          </Button>
        )}
        {puedeCancelar && <CancelarCitaDialog citaId={cita.id} onCancelada={recargar} />}
      </PageHeader>

      <EstadoConsulta cargando={cargando} error={error} onReintentar={recargar}>
        {cita && !permitido && <SinPermiso mensaje="Esta cita no le pertenece ni le fue asignada." />}
        {cita && permitido && (
          <div className="grid gap-6 lg:grid-cols-3">
            <Bloque icono={CalendarCheck} titulo="Información de la cita" className="lg:col-span-2">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <EstadoCitaBadge estado={cita.estadoCita} className="text-sm" />
                {!puedeEditar && !cita.estadoCita?.permiteEdicion && (
                  <span className="text-xs text-muted-foreground">Esta cita ya no se puede modificar por su estado.</span>
                )}
              </div>
              <dl className="grid gap-4 sm:grid-cols-2">
                <DatoDetalle etiqueta="Fecha">{fechaLarga(cita.fecha)}</DatoDetalle>
                <DatoDetalle etiqueta="Horario">
                  {hora12(cita.horaInicio)} – {hora12(cita.horaFin)}
                </DatoDetalle>
                <DatoDetalle etiqueta="Duración">{duracion(cita.duracionMinutos)}</DatoDetalle>
                <DatoDetalle etiqueta="Servicio principal">{cita.servicio?.nombre}</DatoDetalle>
                <div className="sm:col-span-2">
                  <DatoDetalle etiqueta="Observaciones">{cita.observaciones}</DatoDetalle>
                </div>
                {cita.motivoCancelacion && (
                  <div className="rounded-md border border-red-200 bg-red-50 p-3 sm:col-span-2">
                    <DatoDetalle etiqueta="Motivo de cancelación">{cita.motivoCancelacion}</DatoDetalle>
                  </div>
                )}
              </dl>
            </Bloque>

            <Bloque icono={Receipt} titulo="Costos">
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between gap-3">
                  <span>{cita.servicio?.nombre}</span>
                  <span>{colones(cita.precioServicio)}</span>
                </li>
                {(cita.adicionales ?? []).map((a) => (
                  <li key={a.id} className="flex justify-between gap-3 text-muted-foreground">
                    <span>+ {a.nombre}</span>
                    <span>{colones(a.precio)}</span>
                  </li>
                ))}
              </ul>
              <Separator className="my-3" />
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt>Servicio</dt>
                  <dd>{colones(cita.precioServicio)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Adicionales</dt>
                  <dd>{colones(cita.costoAdicionales)}</dd>
                </div>
                <div className="flex justify-between pt-2 text-base font-semibold">
                  <dt>Total</dt>
                  <dd>{colones(cita.costoTotal)}</dd>
                </div>
              </dl>
            </Bloque>

            <Bloque icono={UserRound} titulo="Personas" className="lg:col-span-2">
              <dl className="grid gap-4 sm:grid-cols-2">
                <DatoDetalle etiqueta="Cliente">{nombreCompleto(cita.cliente)}</DatoDetalle>
                <DatoDetalle etiqueta="Contacto del cliente">
                  {[cita.cliente?.correo, cita.cliente?.telefono].filter(Boolean).join(" · ")}
                </DatoDetalle>
                <DatoDetalle etiqueta="Empleado">{nombreCompleto(cita.empleado?.usuario)}</DatoDetalle>
                <DatoDetalle etiqueta="Especialidad">{cita.empleado?.especialidad?.nombre}</DatoDetalle>
                <DatoDetalle etiqueta="Registrada por">{nombreCompleto(cita.creadoPor)}</DatoDetalle>
                <DatoDetalle etiqueta="Fecha de registro">{fechaLarga(cita.creadoEn)}</DatoDetalle>
              </dl>
            </Bloque>

            {puedeCambiar && (
              <Bloque icono={Settings2} titulo="Cambiar estado">
                <p className="mb-3 text-sm text-muted-foreground">
                  Estado actual: <EstadoCitaBadge estado={cita.estadoCita} />
                </p>
                <CambiarEstadoCita cita={cita} estados={estados} onCambiado={recargar} />
              </Bloque>
            )}
          </div>
        )}
      </EstadoConsulta>
    </section>
  );
}
