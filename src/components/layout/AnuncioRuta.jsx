import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

// ==========================================================
// ANUNCIO DEL CAMBIO DE RUTA
// En React la página no se recarga: solo cambia el contenido.
// Quien usa lector de pantalla no se entera y su foco se queda
// en el menú. Por eso, cada vez que cambia la ruta:
//   1. Se cambia el título de la pestaña ("Servicios · Gestión de Citas").
//   2. Se manda el foco al <h1> de la página nueva.
//   3. Se anuncia "Página cargada: Servicios" con aria-live.
// (La página actual del menú ya la marca NavLink con aria-current.)
// ==========================================================
const NOMBRE_SISTEMA = "Gestión de Citas";

export function AnuncioRuta() {
  const { pathname } = useLocation();
  const [mensaje, setMensaje] = useState("");
  const primeraCarga = useRef(true);

  useEffect(() => {
    // Se espera un momento a que la página nueva dibuje su <h1>
    const espera = setTimeout(() => {
      const h1 = document.querySelector("#contenido h1");
      const titulo = h1?.textContent?.trim() || NOMBRE_SISTEMA;

      document.title = titulo === NOMBRE_SISTEMA ? NOMBRE_SISTEMA : `${titulo} · ${NOMBRE_SISTEMA}`;

      // En la primera carga no se mueve el foco: la persona apenas llega
      if (!primeraCarga.current) {
        h1?.focus({ preventScroll: true });
        setMensaje(`Página cargada: ${titulo}`);
      }
      primeraCarga.current = false;
    }, 150);

    return () => clearTimeout(espera);
  }, [pathname]);

  // Solo lo escucha el lector de pantalla; no se ve en la pantalla
  return (
    <p aria-live="polite" role="status" className="sr-only">
      {mensaje}
    </p>
  );
}
