import { apiClient } from "./client";

// ==========================================================
// POST /images/upload  (FormData: image, previousFileName opcional)
// OJO: esta respuesta NO usa el formato { success, data }.
// Responde { message, fileName }, por eso no se usa obtenerDatos.
// No se pone Content-Type a mano: axios lo arma con el boundary.
// ==========================================================
export async function subirImagen(archivo, previousFileName) {
  const formulario = new FormData();
  formulario.append("image", archivo);
  if (previousFileName) formulario.append("previousFileName", previousFileName);
  const respuesta = await apiClient.post("/images/upload", formulario, {
    headers: { "Content-Type": undefined },
  });
  return respuesta.data.fileName;
}
