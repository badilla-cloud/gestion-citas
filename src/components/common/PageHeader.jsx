import { Breadcrumbs } from "./Breadcrumbs";

// ==========================================================
// ENCABEZADO DE PÁGINA
// Breadcrumbs, título, descripción opcional y un espacio a la
// derecha para botones de acción (por ejemplo "Nuevo empleado").
//
// Uso:
// <PageHeader titulo="Empleados" descripcion="Listado de empleados">
//   <Button>Nuevo empleado</Button>
// </PageHeader>
//
// Accesibilidad:
// - Un solo <h1> por página.
// - tabIndex={-1}: el h1 no entra con Tab, pero AnuncioRuta le
//   puede mandar el foco al cambiar de página.
// ==========================================================
export function PageHeader({ titulo, descripcion, children }) {
  return (
    <div className="mb-6 border-b pb-6">
      <Breadcrumbs actual={titulo} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none">
            {titulo}
          </h1>
          {descripcion && <p className="text-muted-foreground">{descripcion}</p>}
        </div>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </div>
  );
}
