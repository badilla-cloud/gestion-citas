// Reglas del API para imágenes: solo JPG, PNG o WEBP y máximo 2 MB
export const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"];
export const TAMANO_MAXIMO_IMAGEN = 2 * 1024 * 1024;

// Devuelve el mensaje de error de un archivo, o null si es válido
export function validarImagen(archivo) {
  if (!archivo) return null;
  if (!TIPOS_IMAGEN.includes(archivo.type)) return "La imagen debe ser JPG, PNG o WEBP.";
  if (archivo.size > TAMANO_MAXIMO_IMAGEN) return "La imagen no debe superar los 2 MB.";
  return null;
}
