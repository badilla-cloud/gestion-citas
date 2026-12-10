import { Outlet } from "react-router-dom";

import { AnuncioRuta } from "./AnuncioRuta";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

// ==========================================================
// LAYOUT PRINCIPAL
// Estructura común de todas las páginas: barra de navegación
// arriba, contenido en el centro y pie de página abajo.
// <Outlet /> es el espacio donde React Router dibuja la página actual.
//
// Navegación accesible (Tema 1 de la investigación):
// - "Saltar al contenido" es el primer enlace de la página. Solo se
//   ve al presionar Tab y lleva directo al <main> sin recorrer el menú.
// - <main id="contenido"> es el destino de ese enlace.
// - AnuncioRuta avisa cada cambio de página (título, foco y aria-live).
// ==========================================================
export function MainLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      >
        Saltar al contenido
      </a>
      <Navbar />
      <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 outline-none sm:px-6">
        <Outlet />
      </main>
      <Footer />
      <AnuncioRuta />
    </div>
  );
}
