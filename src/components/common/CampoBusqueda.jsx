import { ArrowUpDown, Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Campo de búsqueda reutilizable para los listados (Input de shadcn)
export function CampoBusqueda({ valor, onCambiar, placeholder = "Buscar..." }) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={valor}
        onChange={(e) => onCambiar(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="pl-9"
      />
    </div>
  );
}

// Lista desplegable reutilizable para filtrar (Select de shadcn).
// opciones: [{ valor: "todos", texto: "Todos" }, ...]  (valor siempre texto, nunca vacío)
export function SelectFiltro({ valor, onCambiar, opciones, etiqueta, icono: Icono }) {
  return (
    <Select value={valor} onValueChange={onCambiar}>
      <SelectTrigger aria-label={etiqueta} className="w-full sm:w-auto sm:min-w-44">
        {Icono && <Icono className="size-4 text-muted-foreground" aria-hidden="true" />}
        <SelectValue placeholder={etiqueta} />
      </SelectTrigger>
      <SelectContent>
        {opciones.map((o) => (
          <SelectItem key={o.valor} value={o.valor}>
            {o.texto}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// Selector de orden para los listados. Recibe las mismas opciones que ordenarLista().
export function SelectorOrden({ valor, onCambiar, opciones }) {
  return (
    <SelectFiltro
      etiqueta="Ordenar por"
      icono={ArrowUpDown}
      valor={valor}
      onCambiar={onCambiar}
      opciones={opciones.map((o) => ({ valor: o.valor, texto: o.texto }))}
    />
  );
}
