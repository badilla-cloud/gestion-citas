import { Link, useLocation } from "react-router-dom";

import { PATHS } from "@/routes/paths";

// ==========================================================
// BREADCRUMBS (MIGAS DE PAN)
// Dicen dónde está la persona y permiten volver a un nivel
// anterior con un clic. Se arman solos a partir de la URL:
//   /servicios/5/editar  ->  Inicio › Servicios › Detalle › Editar: Corte clásico
// El último nivel es el título de la página (el mismo del <h1>).
//
// Accesibilidad (Tema 1 de la investigación):
// - <nav aria-label="Ruta de navegación"> lo identifica como zona de navegación.
// - <ol> porque el orden importa.
// - aria-current="page" marca dónde está la persona.
// - El separador › lleva aria-hidden para que el lector no lo lea.
// ==========================================================

// Nombre legible de cada sección de la URL
const NOMBRES = {
  servicios: "Servicios",
  adicionales: "Adicionales",
  empleados: "Empleados",
  horarios: "Horarios",
  restricciones: "Restricciones",
  citas: "Citas",
  disponibilidad: "Disponibilidad",
  agenda: "Agenda diaria",
  perfil: "Perfil",
  crear: "Nuevo",
  editar: "Editar",
};

function nombreDe(segmento) {
  // Los ids numéricos son la página de detalle de un registro
  if (/^\d+$/.test(segmento)) return "Detalle";
  return NOMBRES[segmento] ?? segmento;
}

export function Breadcrumbs({ actual }) {
  const { pathname } = useLocation();
  const segmentos = pathname.split("/").filter(Boolean);

  // En la página de inicio no hace falta: ya se está en el primer nivel
  if (segmentos.length === 0) return null;

  // Cada nivel enlaza a la ruta acumulada hasta ese punto
  const niveles = segmentos.map((segmento, i) => ({
    nombre: nombreDe(segmento),
    ruta: "/" + segmentos.slice(0, i + 1).join("/"),
  }));

  // El último nivel muestra el título real de la página (si lo hay)
  niveles[niveles.length - 1].nombre = actual ?? niveles[niveles.length - 1].nombre;

  const todos = [{ nombre: "Inicio", ruta: PATHS.INICIO }, ...niveles];

  return (
    <nav aria-label="Ruta de navegación" className="mb-2">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        {todos.map((nivel, i) => {
          const esUltimo = i === todos.length - 1;
          return (
            <li key={nivel.ruta} className="flex items-center gap-1">
              {esUltimo ? (
                <span aria-current="page" className="font-medium text-foreground">
                  {nivel.nombre}
                </span>
              ) : (
                <>
                  <Link
                    to={nivel.ruta}
                    className="rounded-sm underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {nivel.nombre}
                  </Link>
                  <span aria-hidden="true">›</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
