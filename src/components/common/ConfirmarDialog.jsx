import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// ==========================================================
// DIÁLOGO DE CONFIRMACIÓN (AlertDialog de shadcn)
// Se usa para activar/desactivar registros.
//
// <ConfirmarDialog
//   titulo="¿Desactivar servicio?"
//   descripcion="Ya no aparecerá para nuevas citas."
//   textoConfirmar="Desactivar"
//   onConfirmar={cambiarEstado}
//   enviando={enviando}
// >
//   <Button>Desactivar</Button>     (botón que abre el diálogo)
// </ConfirmarDialog>
// ==========================================================
export function ConfirmarDialog({ titulo, descripcion, textoConfirmar = "Confirmar", onConfirmar, enviando, peligro, children }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{titulo}</AlertDialogTitle>
          {descripcion && <AlertDialogDescription>{descripcion}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={enviando}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirmar}
            disabled={enviando}
            className={peligro ? "bg-destructive text-white hover:bg-destructive/90" : undefined}
          >
            {enviando ? "Procesando..." : textoConfirmar}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
