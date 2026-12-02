// ==========================================================
// ORDENAMIENTO DE LISTADOS
// Cada listado define sus opciones de orden así:
//   const OPCIONES_ORDEN = [
//     { valor: "nombre-asc", texto: "Nombre (A-Z)", obtener: (s) => s.nombre },
//     { valor: "precio-desc", texto: "Mayor precio", obtener: (s) => Number(s.precioBase), descendente: true },
//   ];
// y luego: ordenarLista(lista, OPCIONES_ORDEN, ordenElegido)
// ==========================================================

// Compara números como números y textos en español (sin importar tildes ni mayúsculas)
export function comparar(a, b) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a ?? "").localeCompare(String(b ?? ""), "es", { sensitivity: "base", numeric: true });
}

export function ordenarLista(lista, opciones, valorOrden) {
  const opcion = opciones.find((o) => o.valor === valorOrden) ?? opciones[0];
  const factor = opcion.descendente ? -1 : 1;
  return [...(lista ?? [])].sort((x, y) => factor * comparar(opcion.obtener(x), opcion.obtener(y)));
}
