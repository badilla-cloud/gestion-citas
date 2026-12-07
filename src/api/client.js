import axios from "axios";

// Instancia única de axios para consumir el API de citas.
// La dirección se toma del archivo .env (VITE_API_URL).
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
});

// Antes de cada petición se agrega el token JWT si el usuario ya inició sesión.
// El API lo espera en el encabezado "Authorization: Bearer <token>".
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Nombre del aviso que se envía cuando el token ya no sirve.
// AuthContext lo escucha para cerrar la sesión.
export const EVENTO_SESION_EXPIRADA = "sesion-expirada";

// Después de cada respuesta: si el API dice 401 (token vencido o inválido)
// en una petición que llevaba token, se avisa para cerrar la sesión.
// El 401 del login (contraseña incorrecta) no cuenta, porque no lleva token.
apiClient.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const llevabaToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && llevabaToken) {
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
    }
    return Promise.reject(error);
  }
);

// El API responde siempre { success, message, data }.
// Esta función devuelve solo "data" para que las páginas trabajen directo con los datos.
export function obtenerDatos(respuesta) {
  return respuesta.data.data;
}

// Convierte cualquier error de axios en un mensaje claro para mostrar en pantalla.
export function mensajeDeError(error) {
  if (error.response) {
    // El API respondió con un código de error (4XX o 5XX)
    if (error.response.status === 404) return "El registro solicitado no existe.";
    return error.response.data?.message ?? `Error ${error.response.status} del servidor.`;
  }
  if (error.request) {
    // La petición salió pero nadie respondió (API apagado o URL incorrecta)
    return "No se pudo conectar con el API. Verifique que el servidor esté en ejecución.";
  }
  return error.message;
}

// Dirección completa de una imagen guardada en el API.
// La base de datos guarda solo el nombre del archivo.
export function urlImagen(nombreArchivo) {
  return `${import.meta.env.VITE_API_URL}/images/${nombreArchivo || "image-not-found.jpg"}`;
}
