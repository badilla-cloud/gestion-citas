import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { EVENTO_SESION_EXPIRADA } from "@/api/client";
import { iniciarSesion as loginApi, obtenerPerfil } from "@/api/usuarios.service";

// ==========================================================
// CONTEXTO DE AUTENTICACIÓN Y AUTORIZACIÓN
//
// AUTENTICACIÓN (¿quién es?):
//   - El login se hace contra el API (POST /usuarios/login) y
//     devuelve un token JWT que se guarda en localStorage.
//   - Con ese token se consulta el perfil (GET /usuarios/perfil),
//     que trae el usuario y su rol.
//   - Al recargar la página la sesión se restaura con el token.
//   - Si el API responde 401 (token vencido o inválido), la sesión
//     se cierra sola y se envía al login con un aviso.
//
// AUTORIZACIÓN (¿qué puede hacer?):
//   - tieneRol(rolesPermitidos) dice si el rol del usuario está
//     en la lista. Lo usan RoleRoute (rutas) y las páginas
//     (para mostrar u ocultar botones).
// ==========================================================

const AuthContext = createContext(null);
const TOKEN_KEY = "token";

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  // Si hay un token guardado, al abrir la app hay que validarlo con el API
  const [cargando, setCargando] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));
  // true cuando la sesión se cerró porque el token venció (para avisar en el login)
  const [sesionExpirada, setSesionExpirada] = useState(false);

  // Borra todo rastro de la sesión (token y usuario)
  const limpiarSesion = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUsuario(null);
  }, []);

  // Al recargar la página: si existe un token, se recupera el perfil.
  // Si el token venció o no es válido, se elimina y queda sin sesión.
  useEffect(() => {
    const tokenGuardado = localStorage.getItem(TOKEN_KEY);
    if (!tokenGuardado) return;

    let activo = true; // evita actualizar el estado si el componente ya se desmontó
    obtenerPerfil()
      .then((perfil) => activo && setUsuario(perfil))
      .catch(() => activo && limpiarSesion())
      .finally(() => activo && setCargando(false));

    return () => {
      activo = false;
    };
  }, [limpiarSesion]);

  // Escucha el aviso del interceptor de axios cuando el API responde 401
  useEffect(() => {
    function alExpirar() {
      limpiarSesion();
      setSesionExpirada(true);
    }
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, [limpiarSesion]);

  // 1) POST /usuarios/login -> token  2) se guarda  3) GET /usuarios/perfil
  const iniciarSesion = useCallback(
    async (correo, password) => {
      const respuesta = await loginApi(correo, password);
      const nuevoToken = respuesta?.token;
      if (!nuevoToken) {
        throw new Error("El API no devolvió un token válido.");
      }
      localStorage.setItem(TOKEN_KEY, nuevoToken);
      try {
        const perfil = await obtenerPerfil();
        setToken(nuevoToken);
        setUsuario(perfil);
        setSesionExpirada(false);
        return perfil;
      } catch (error) {
        limpiarSesion();
        throw error;
      }
    },
    [limpiarSesion]
  );

  const cerrarSesion = useCallback(() => {
    limpiarSesion();
    setSesionExpirada(false);
  }, [limpiarSesion]);

  const rol = usuario?.rol?.nombre ?? null; // "Administrador", "Empleado" o "Cliente" (viene del API)
  const autenticado = Boolean(token && usuario);

  // AUTORIZACIÓN: ¿el rol del usuario está en la lista de roles permitidos?
  const tieneRol = useCallback(
    (rolesPermitidos) => {
      if (!autenticado) return false;
      if (!Array.isArray(rolesPermitidos) || rolesPermitidos.length === 0) return false;
      if (!rol) return false;
      return rolesPermitidos.includes(rol);
    },
    [autenticado, rol]
  );

  const valor = useMemo(
    () => ({
      usuario,
      token,
      rol,
      autenticado,
      cargando,
      sesionExpirada,
      iniciarSesion,
      cerrarSesion,
      tieneRol,
    }),
    [usuario, token, rol, autenticado, cargando, sesionExpirada, iniciarSesion, cerrarSesion, tieneRol]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// Hook para usar el contexto: const { usuario, rol, tieneRol } = useAuth();
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return contexto;
}
