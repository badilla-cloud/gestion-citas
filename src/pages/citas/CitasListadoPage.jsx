import { CalendarCheck, Eye, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { obtenerEstadosCita } from "@/api/catalogos.service";
import { obtenerCitas, obtenerCitasCliente, obtenerCitasEmpleado } from "@/api/citas.service";
import { CampoBusqueda, SelectFiltro, SelectorOrden } from "@/components/common/CampoBusqueda";
import { EstadoCitaBadge } from "@/components/common/EstadoCitaBadge";
import { EstadoConsulta } from "@/components/common/EstadoConsulta";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { puedeEditarCita } from "@/lib/citas";
import { colones, fechaLarga, hora12, nombreCompleto, normalizar } from "@/lib/formato";
import { ordenarLista } from "@/lib/ordenar";
import { hoyISO, soloFecha } from "@/lib/tiempo";
import { construirRuta, PATHS } from "@/routes/paths";
import { ADMIN_Y_EMPLEADO, ROLES } from "@/routes/roles";

// Clave de orden "fecha + hora" para ordenar cronológicamente
const momento = (c) => `${soloFecha(c.fecha)} ${c.horaInicio}`;

const OPCIONES_ORDEN = [
  { valor: "fecha-asc", texto: "Fecha (más antigua)", obtener: momento },
  { valor: "fecha-desc", texto: "Fecha (más reciente)", obtener: momento, descendente: true },
  { valor: "cliente-asc", texto: "Cliente (A-Z)", obtener: (c) => nombreCompleto(c.cliente) },
  { valor: "empleado-asc", texto: "Empleado (A-Z)", obtener: (c) => nombreCompleto(c.empleado?.usuario) },
  { valor: "estado-asc", texto: "Estado", obtener: (c) => c.estadoCita?.orden ?? 0 },
  { valor: "total-desc", texto: "Mayor costo", obtener: (c) => Number(c.costoTotal), descendente: true },
];

// Cada rol consulta un endpoint distinto: así nunca recibe citas ajenas
function consultaSegunRol(rol, usuario) {
  if (rol === ROLES.ADMIN) return obtenerCitas();
  if (rol === ROLES.EMPLEADO) {
    // Un usuario Empleado sin registro de empleado no tiene citas asignadas
    return usuario?.empleado?.id ? obtenerCitasEmpleado(usuario.empleado.id) : Promise.resolve([]);
  }
  return obtenerCitasCliente(usuario.id);
}

// ==========================================================
// LISTADO DE CITAS
// Admin -> todas · Empleado -> asignadas · Cliente -> propias
// Filtros por texto, estado, empleado (Admin), periodo y fecha.
// ==========================================================
export default function CitasListadoPage() {
  const { rol, usuario } = useAuth();
  const puedeCrear = ADMIN_Y_EMPLEADO.includes(rol);
  const esAdmin = rol === ROLES.ADMIN;

  const { datos: citas, cargando, error, recargar } = useApi(() => consultaSegunRol(rol, usuario), [rol, usuario?.id]);
  const { datos: estados } = useApi(obtenerEstadosCita);

  const [busqueda, setBusqueda] = useState("");
  const [estadoId, setEstadoId] = useState("todos");
  const [empleadoId, setEmpleadoId] = useState("todos");
  const [periodo, setPeriodo] = useState("todas");
  const [fecha, setFecha] = useState("");
  const [orden, setOrden] = useState("fecha-desc");

  const hoy = hoyISO();

  // Empleados que aparecen en las citas (para el filtro del Administrador)
  const empleados = [...new Map((citas ?? []).map((c) => [c.empleadoId, c.empleado])).values()];

  const filtradas = ordenarLista(
    (citas ?? []).filter((c) => {
      const dia = soloFecha(c.fecha);
      if (estadoId !== "todos" && c.estadoCitaId !== Number(estadoId)) return false;
      if (empleadoId !== "todos" && c.empleadoId !== Number(empleadoId)) return false;
      if (periodo === "proximas" && dia < hoy) return false;
      if (periodo === "pasadas" && dia >= hoy) return false;
      if (fecha && dia !== fecha) return false;
      const texto = `${nombreCompleto(c.cliente)} ${nombreCompleto(c.empleado?.usuario)} ${c.servicio?.nombre}`;
      return normalizar(texto).includes(normalizar(busqueda));
    }),
    OPCIONES_ORDEN,
    orden
  );

  const descripcion =
    rol === ROLES.ADMIN
      ? "Todas las citas del establecimiento."
      : rol === ROLES.EMPLEADO
        ? "Citas que tiene asignadas."
        : "Sus citas registradas.";

  return (
    <section>
      <PageHeader titulo="Citas" descripcion={descripcion}>
        {puedeCrear && (
          <Button asChild>
            <Link to={PATHS.CITA_CREAR}>
              <Plus />
              Nueva cita
            </Link>
          </Button>
        )}
      </PageHeader>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <CampoBusqueda valor={busqueda} onCambiar={setBusqueda} placeholder="Cliente, empleado o servicio..." />
        <SelectFiltro
          etiqueta="Estado"
          valor={estadoId}
          onCambiar={setEstadoId}
          opciones={[
            { valor: "todos", texto: "Todos los estados" },
            ...(estados ?? []).map((e) => ({ valor: String(e.id), texto: e.nombre })),
          ]}
        />
        {esAdmin && (
          <SelectFiltro
            etiqueta="Empleado"
            valor={empleadoId}
            onCambiar={setEmpleadoId}
            opciones={[
              { valor: "todos", texto: "Todos los empleados" },
              ...empleados.map((e) => ({ valor: String(e.id), texto: nombreCompleto(e.usuario) })),
            ]}
          />
        )}
        <SelectFiltro
          etiqueta="Periodo"
          valor={periodo}
          onCambiar={setPeriodo}
          opciones={[
            { valor: "todas", texto: "Todas las fechas" },
            { valor: "proximas", texto: "Próximas" },
            { valor: "pasadas", texto: "Pasadas" },
          ]}
        />
        <Input type="date" aria-label="Fecha exacta" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-full sm:w-auto" />
        {fecha && (
          <Button variant="ghost" size="sm" onClick={() => setFecha("")}>
            Quitar fecha
          </Button>
        )}
        <SelectorOrden valor={orden} onCambiar={setOrden} opciones={OPCIONES_ORDEN} />
      </div>

      <EstadoConsulta
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        vacio={filtradas.length === 0}
        icono={CalendarCheck}
        tituloVacio={citas?.length ? "Ninguna cita coincide con los filtros" : "No hay citas para mostrar"}
        descripcionVacio={citas?.length ? "Pruebe con otros filtros." : "Cuando se registren citas aparecerán aquí."}
      >
        <div className="rounded-xl border bg-card shadow-sm">
          <Table className="min-w-[860px]">
            <TableHeader className="bg-muted/60">
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Hora</TableHead>
                {rol !== ROLES.CLIENTE && <TableHead>Cliente</TableHead>}
                <TableHead>Servicio</TableHead>
                {rol !== ROLES.EMPLEADO && <TableHead>Empleado</TableHead>}
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtradas.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{fechaLarga(c.fecha)}</TableCell>
                  <TableCell>
                    {hora12(c.horaInicio)} – {hora12(c.horaFin)}
                  </TableCell>
                  {rol !== ROLES.CLIENTE && <TableCell>{nombreCompleto(c.cliente)}</TableCell>}
                  <TableCell>
                    {c.servicio?.nombre}
                    {c.adicionales?.length > 0 && (
                      <span className="ml-1 text-xs text-muted-foreground">+{c.adicionales.length} adicional(es)</span>
                    )}
                  </TableCell>
                  {rol !== ROLES.EMPLEADO && <TableCell>{nombreCompleto(c.empleado?.usuario)}</TableCell>}
                  <TableCell className="text-right font-medium">{colones(c.costoTotal)}</TableCell>
                  <TableCell>
                    <EstadoCitaBadge estado={c.estadoCita} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" asChild>
                        <Link to={construirRuta(PATHS.CITA_DETALLE, { id: c.id })}>
                          <Eye />
                          Ver
                        </Link>
                      </Button>
                      {puedeEditarCita(c, usuario, rol) && (
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={construirRuta(PATHS.CITA_EDITAR, { id: c.id })}>
                            <Pencil />
                            Editar
                          </Link>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </EstadoConsulta>
    </section>
  );
}
