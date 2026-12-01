import { Toaster } from "@/components/ui/sonner";
import { AppRouter } from "@/routes/AppRouter";

// Componente raíz: todo el sistema se organiza a partir de las rutas.
// <Toaster /> muestra los mensajes de éxito y error (sonner).
export default function App() {
  return (
    <>
      <AppRouter />
      <Toaster />
    </>
  );
}
