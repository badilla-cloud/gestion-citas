# CLAUDE.md — Gestión de Citas (FrontEnd en React)

Contexto para Claude Code. Proyecto 2 del curso **ISW-521 Programación en Ambiente Web I** (UTN, Sede Central).
Integrantes: **Alejandro Badilla** (GitHub `badilla-cloud`) y **Kenneth Hernández Rodas**.
Toda la interfaz, los mensajes y los commits van **en español** (el enunciado prohíbe mezclar idiomas en la UI).

---

## 1. Qué es el proyecto (reglas que NO se negocian)

- Solo se desarrolla el **FrontEnd** con **React + Tailwind CSS + shadcn/ui**.
- El API ya existe: <https://github.com/npaniagua26/api-citas> (Express + Prisma + MySQL).
  **Prohibido** modificar el API, endpoints, controladores, modelos, validaciones, reglas de negocio o la estructura de la BD.
  Solo se permite **insertar datos iniciales**.
- **Todo dato sale del API.** No se escriben datos a mano ni se simulan datos locales (roles, estados, especialidades,
  días, tipos de restricción incluidos). Si una lista sale vacía, faltan datos en la BD, no código.
- **Una validación solo cuenta si se ve en la UI** (mensaje de error, campo deshabilitado, aviso visual). Si solo está en el código, no se evalúa.
- Nunca mostrar IDs crudos ni códigos internos: mostrar "Confirmada", "₡15 000", "2:30 p. m.", "12 de diciembre de 2026".
- Si el usuario no tiene permiso, la opción **no se muestra** y **la ruta no se puede abrir escribiendo la URL**.

Antes de implementar un formulario, revisar los nombres exactos de los campos en Swagger (`http://localhost:3000/api-docs`)
o en el código del API (carpeta `api/` del repo del profesor). **No inventar nombres de campos.**

---

## 2. Cómo correrlo

**API (primero):** descargar el repo del API, abrir la carpeta `api/`, iniciar MySQL en XAMPP, revisar `.env`
(`DATABASE_URL="mysql://root:@localhost:3306/citas"` si MySQL no tiene contraseña), luego:

```bash
npm install
npm run init     # primera vez: crea tablas + seed + levanta servidor
npm run server   # siguientes veces  -> http://localhost:3000
npm run reset    # OJO: borra toda la BD y las imágenes
```

**FrontEnd:**

```bash
npm install
npm run dev      # http://localhost:5173   (VITE_API_URL=http://localhost:3000 en .env)
npm run lint
npm run build
```

Usuario inicial del seed del API: `admin@citas.com` / `Admin12345` (Administrador). No existe nada más hasta que se registre.

---

## 3. Stack y arquitectura actual

React 19 · Vite 7 · React Router 7 · Tailwind 4 · shadcn/ui (estilo new-york, JSX, alias `@` → `src`) · axios · lucide-react.

```
src/
├── api/            Capa de servicios, un archivo por módulo. Solo aquí se habla con el API.
│   ├── client.js   apiClient (axios + interceptor Bearer), obtenerDatos(), mensajeDeError(), urlImagen()
│   └── *.service.js  usuarios, catalogos, servicios, adicionales, empleados, horarios, restricciones, citas (VACÍO)
├── components/
│   ├── ui/         shadcn (hoy solo button y sheet)
│   ├── layout/     MainLayout, Navbar, Footer, navLinks.js (menú por rol)
│   └── common/     PageHeader, EmptyState, Cargando, ErrorState, EstadoConsulta, EstadoBadge,
│                   CampoBusqueda/SelectFiltro, DatoDetalle, ImagenApi, BotonVolver
├── context/AuthContext.jsx   usuario, rol, autenticado, cargando, iniciarSesion, cerrarSesion
├── hooks/useApi.js           { datos, cargando, error, recargar } = useApi(fn, deps)
├── lib/formato.js            colones, fechaLarga, hora12, duracion, nombreCompleto, normalizar
├── lib/utils.js              cn()
├── pages/<modulo>/           una carpeta por módulo + NotFound.jsx
└── routes/                   paths.js (PATHS + construirRuta), roles.js, AppRouter.jsx, ProtectedRoute.jsx
```

### Convenciones (respetarlas)

- Rutas siempre desde `PATHS` y `construirRuta(PATHS.X, { id })`. Nunca escribir URLs a mano.
- Roles: `ROLES.ADMIN | EMPLEADO | CLIENTE` y grupos `TODOS`, `ADMIN_Y_EMPLEADO`, `SOLO_ADMIN` (`routes/roles.js`).
  Permisos en 3 lugares: grupo de `<ProtectedRoute>` en `AppRouter.jsx`, `navLinks.js` y dentro de la página (botones).
- Cada endpoint = una función corta en `src/api/xxx.service.js`: `return obtenerDatos(await apiClient.get(...))`.
- Páginas: `useApi` para cargar + `EstadoConsulta` (carga/error/vacío) + `PageHeader` + `BotonVolver` en detalles.
- Al guardar: `try/catch`, mostrar `mensajeDeError(error)`, deshabilitar el botón mientras envía, navegar con `useNavigate`.
- Componentes en español, comentarios en español con el estilo de bloque `// ====` ya usado.
- Agregar componentes shadcn con `npx shadcn@latest add <nombre>`; no escribirlos a mano.

### Formatos del API (trampas conocidas)

- Respuesta estándar `{ success, message, data }` → usar `obtenerDatos`. **Excepto** `POST /images/upload`
  que responde `{ message, fileName }` (N mayúscula): no usar `obtenerDatos` ahí.
- Precios llegan como texto (`"15000.00"`): convertir con `Number()` antes de sumar.
- Horarios y restricciones: horas `"HH:mm"`, fecha `"YYYY-MM-DD"`. Dentro de `/empleados/:id` las horas/fechas vienen ISO
  (`"1970-01-01T14:30:00.000Z"`). `formato.js` acepta ambos; para cálculos crear un helper que normalice a minutos.
- No usar `new Date("YYYY-MM-DD")` para mostrar fechas (corre el día por zona horaria). Usar `fechaLarga`.

---

## 4. Referencia del API (resumen; confirmar en Swagger)

| Módulo | Endpoints |
|---|---|
| Usuarios | `POST /usuarios/registro` · `POST /usuarios/login` · `GET /usuarios/perfil` · `GET /usuarios?rol=Cliente` · `GET /usuarios/:id` · `PUT /usuarios/:id` |
| Catálogos | `GET /roles` · `/especialidades` · `/estados-cita` · `/dias-semana` · `/tipos-restriccion-horario` (y `/:id`) |
| Servicios | `GET /servicios` · `/servicios/activos` · `/servicios/:id` · `POST` · `PUT /:id` · `PATCH /:id/estado` |
| Adicionales | `GET /servicios-adicionales` · `/activos` · `/:id` · `POST` · `PUT /:id` · `PATCH /:id/estado` |
| Empleados | `GET /empleados` · `/activos` · `/:id` · `/:id/agenda` · `POST` · `PUT /:id` · `PATCH /:id/estado` |
| Horarios | `GET /horarios-atencion` · `/:id` (POST/PUT/PATCH existen pero el FE NO debe usarlos) |
| Restricciones | `GET /restricciones-horario` · `/:id` (POST/PUT/PATCH existen; el FE no está obligado) |
| Citas | `GET /citas` · `/citas/:id` · `/citas/cliente/:clienteId` · `/citas/empleado/:empleadoId` · `/citas/agenda-empleado/:empleadoId` · `/citas/agenda-diaria` · `POST /citas/disponibilidad` · `POST /citas` · `PUT /citas/:id` · `PATCH /citas/:id/estado` · `PATCH /citas/:id/cancelar` |
| Imágenes | `POST /images/upload` (FormData campo `image`, opcional `previousFileName`) · `GET /images/files` · `GET /images/:nombre` |

**Cuerpos para crear (JSON):**

- Registro cliente: `nombre, primerApellido, segundoApellido?, correo, telefono? (8–25), password` (mín. 8, 1 mayúscula, 1 minúscula, 1 número).
- Servicio: `nombre, descripcion, precioBase, duracionMinutos (entero), especialidadId, imagen (fileName)`.
- Adicional: `nombre, descripcion, precio`.
- Empleado: `usuarioId, especialidadId, codigoEmpleado, descripcion?, servicioIds[] (sin repetidos)`.
- Disponibilidad: `empleadoId, servicioId, fecha (hoy o futura), horaInicio, horaFin, citaIdExcluir (al editar)`.
- Cita: `clienteId, empleadoId, servicioId, fecha, horaInicio, horaFin, duracionMinutos, precioServicio, costoAdicionales, costoTotal, observaciones, adicionalIds[], estadoCitaId, creadoPorUsuarioId` (este último solo al crear).
- Cancelar: `motivoCancelacion`.
- Imágenes: solo JPG/PNG/WEBP, máx. 2 MB. No poner `Content-Type` a mano con FormData.

Estados de cita (seed): Pendiente, Confirmada, En proceso, Finalizada, Cancelada. Traen banderas
`bloqueaDisponibilidad`, `permiteCancelacionCliente`, `permiteEdicion`: **usar las banderas** para decidir qué botones
mostrar, no comparar nombres a mano.

> Antes de hacer Citas: leer en el código del API el servicio/controlador de citas para saber exactamente qué devuelve
> `POST /citas/disponibilidad`, `/citas/agenda-empleado/:id` y `/citas/agenda-diaria`, y qué valida el `POST/PUT /citas`.

---

## 5. Matriz de permisos (enunciado pág. 20-21)

| Módulo / acción | Admin | Empleado | Cliente |
|---|:-:|:-:|:-:|
| Iniciar sesión · Perfil | ✅ | ✅ | ✅ |
| Registrar cliente | ❌ | ❌ | ✅ (público, sin sesión) |
| Servicios / Adicionales: listar, detalle | ✅ | ✅ | ✅ |
| Servicios / Adicionales: crear, editar, activar/desactivar | ✅ | ❌ | ❌ |
| Empleados: listar, detalle | ✅ | ✅ | ❌ |
| Empleados: crear, editar, activar/desactivar | ✅ | ❌ | ❌ |
| Horarios: listar | ✅ | ✅ | ✅ |
| Restricciones: listar, detalle | ✅ | ✅ | ❌ |
| Citas: listar, detalle | ✅ | solo asignadas | solo propias |
| Citas: crear | ✅ | ✅ | ❌ |
| Citas: editar | ✅ | solo asignadas | ❌ |
| Citas: cancelar | ✅ | solo asignadas | solo propias y pendientes |
| Citas: cambiar estado | ✅ | ✅ (sus citas) | ❌ |
| Agenda del empleado | ✅ | solo la propia | ❌ |
| Agenda diaria del establecimiento | ✅ | ❌ | ❌ |
| Disponibilidad: consultar | ✅ | ✅ | ✅ |

Empleado: su id está en `usuario.empleado.id` (perfil). Cliente: usar `usuario.id`.
"Solo asignadas/propias" se valida también en el detalle/edición por URL (si un empleado abre `/citas/99/editar` de otro, redirigir o mostrar "sin permiso").

---

## 6. Estado actual

> **Actualización (rama `feature/fase-0-base`):** Fases 0, 1, 2 y 3 implementadas en código (lint y build pasan),
> pendiente probarlas contra el API con datos. Fase 4 lista en `datos-iniciales/` (ver su README). Falta Fase 5 (pulido/defensa).
> Notas: `cancelar` solo funciona si el estado tiene `permiteCancelacionCliente` (solo Pendiente en el seed);
> el API compara la fecha "hoy" con `new Date("YYYY-MM-DD")` y en Costa Rica puede rechazar citas para el mismo día.
> Usar `/citas/agenda-empleado/:id` (no `/empleados/:id/agenda`, que corre la fecha por zona horaria).
> Usuarios Empleado: registrarlos como cliente y cambiar `rolId` con `PUT /usuarios/:id` (admin).

### Revisión del respaldo del Avance 2 (commit `c2f3c9c` en `main`)

### Hecho y correcto
- Avance 1: Vite + Tailwind + shadcn, layout (Navbar responsive con Sheet, Footer), 26 rutas en `paths.js`, `ProtectedRoute`
  por rol, menú por rol, 404.
- Avance 2: login real, sesión persistente, perfil, `useApi` + `EstadoConsulta`, todos los GET de catálogos, listados y
  detalles de Servicios, Adicionales, Empleados, Horarios (agrupado por día) y Restricciones, con búsqueda/filtros.
- Las rutas de `AppRouter.jsx` coinciden con la matriz de permisos.

### Problemas detectados (arreglar primero, son rápidos)
1. **`npm run lint` falla con 3 errores:**
   - `vite.config.js`: `__dirname` no está definido en ESM → usar `fileURLToPath(new URL("./src", import.meta.url))`.
   - `RestriccionesListadoPage.jsx` exporta `textoHorario` y `textoAfecta` junto al componente (react-refresh) → moverlas a
     `src/lib/restricciones.js` (o similar) y actualizar los imports (el detalle probablemente las usa).
2. **Listados sin ordenamiento elegible por el usuario.** El enunciado exige "Ordenamiento" en *todos* los listados.
   Agregar un `SelectFiltro`/selector de orden (nombre, precio, duración, fecha, estado…) en Servicios, Adicionales,
   Empleados, Restricciones y Citas. Hacer un helper reutilizable.
3. **`/empleados/:id/servicios` (EmpleadoServiciosPage) contradice el enunciado**: la asignación de servicios debe hacerse
   *dentro del mismo formulario de crear/editar empleado*, "sin utilizar un módulo independiente". Integrarla en el
   formulario y eliminar esa ruta/página (o redirigirla al editar).
4. **`/registro` es pública aunque haya sesión.** Admin y Empleado no pueden registrar clientes: si hay sesión, redirigir al inicio.
5. **shadcn casi sin usar** (solo Button y Sheet). Se evalúa uso de componentes shadcn en formularios, tablas, tarjetas,
   diálogos, mensajes y badges.
6. `EstadoBadge` solo maneja Activo/Inactivo; falta el badge de estado de cita con colores
   (Pendiente amarillo, Confirmada azul, En proceso morado/índigo, Finalizada verde, Cancelada rojo).
7. `citas.service.js` está vacío; todas las páginas de Citas, Agenda, Registro y formularios son placeholders.

---

## 7. Qué falta — plan de trabajo en orden

Pesos de la nota (total 30 %): Citas 6 % · Defensa 6 % · Servicios 2 % · Empleados 2 % · Usuarios 1.5 % ·
Adicionales 1.5 % · Restricciones 1.5 % · Agenda diaria 1.5 % · Validaciones 1.5 % · Autoevaluación 1.5 % ·
Catálogos 1 % · Horarios 1 % · Adicionales de la cita 1 % · Aspectos técnicos 1 % · Diseño/navegación 1 %.

Trabajar en ramas `feature/...` y PR a `main`. Commits en español (`feat: ...`, `fix: ...`).

### Fase 0 — Limpieza y base de componentes
- Arreglar lint (sección 6.1). `npm run lint` y `npm run build` deben pasar al final de cada fase.
- `npx shadcn@latest add card table dialog alert-dialog badge input label textarea select checkbox form sonner separator skeleton tabs popover calendar`
  (ajustar según haga falta). Montar `<Toaster />` (sonner) en `App.jsx` para mensajes de éxito/error.
- `npm install react-hook-form zod @hookform/resolvers`.
- Componentes reutilizables nuevos en `components/common/`: `EstadoCitaBadge`, `TablaDatos` o patrón de tabla con
  ordenamiento, `ConfirmarDialog` (AlertDialog para activar/desactivar y cancelar), `SelectorOrden`,
  `CargaImagen` (input file + vista previa con `URL.createObjectURL` + validación tipo/tamaño visible).
- Helpers en `lib/`: `aMinutos("HH:mm" | ISO)`, `aHHmm(minutos)`, `sumarMinutos`, `seTraslapan(aIni, aFin, bIni, bFin)`
  (traslape si `aIni < bFin && bIni < aFin`), `hoyISO()`, `diaSemanaDe(fecha)` (mapear con `numeroOrden`/nombre del catálogo, no a mano).
- Arreglar 6.2, 6.4 y 6.6.

### Fase 1 — Formularios (react-hook-form + zod)
Patrón: un esquema Zod por formulario, **un componente de formulario reutilizable para crear y editar**, y páginas
contenedoras que cargan catálogos con `Promise.all()` y llaman al servicio. Todos los formularios deben: marcar
obligatorios (`*`), mostrar errores por campo, deshabilitar el botón durante el envío, mostrar toast de éxito/error.

1. **Registro de clientes** (`POST /usuarios/registro`): validar password (mín. 8, mayúscula, minúscula, número),
   correo, teléfono 8–25, confirmación de contraseña. Nunca enviar rol. Al terminar, ir al login (o iniciar sesión).
2. **Servicios** crear/editar: todos los campos + `especialidadId` (select desde API) + imagen **obligatoria**.
   Flujo: subir imagen con `POST /images/upload` → usar `fileName` en `imagen` → POST/PUT servicio. En edición, si cambia
   la imagen, mandar `previousFileName`. Validar en UI JPG/PNG/WEBP y ≤ 2 MB.
   **Activar/desactivar** con `PATCH /servicios/:id/estado` y AlertDialog. No permitir desactivar si tiene citas
   pendientes/confirmadas (mostrar el mensaje del API y, si es posible, validarlo antes con los datos).
3. **Adicionales** crear/editar + activar/desactivar (`PATCH /servicios-adicionales/:id/estado`).
4. **Empleados** crear/editar: `usuarioId` (select de usuarios con rol Empleado, excluyendo los que ya tienen empleado
   asignado), `especialidadId`, `codigoEmpleado` (regex `^[A-Za-z0-9_-]+$`), `descripcion`, `servicioIds`
   (casillas o lista múltiple **en el mismo formulario**, sin duplicados, solo servicios activos). Activar/desactivar
   con regla de citas pendientes/confirmadas. El detalle debe mostrar info general, estado, servicios, cantidad de
   citas, restricciones y agenda del empleado.
   > Verificar en el API cómo se obtienen usuarios con rol Empleado (`GET /usuarios?rol=Empleado`) y cómo se crean esos
   > usuarios (el registro público solo crea clientes; probablemente vía datos iniciales).
5. Horarios: ya hay listado; agregar detalle de un horario (Dialog o página) para cumplir "ver el detalle".

### Fase 2 — Citas (proceso principal, 6 %) — la más importante
Servicio `citas.service.js` con todas las funciones del módulo.

**Listado:** Admin → `GET /citas`; Empleado → `/citas/empleado/:empleadoId`; Cliente → `/citas/cliente/:usuario.id`.
Filtros por fecha/estado/empleado, ordenamiento, `EstadoCitaBadge`, botones Detalle/Editar según rol y banderas.

**Detalle:** cliente, empleado, servicio, adicionales, fecha, hora inicio–fin, duración, costos, estado, observaciones.
Acciones: Cambiar estado (Admin/Empleado, `PATCH /citas/:id/estado`, select con estados del API), Cancelar
(`PATCH /citas/:id/cancelar` con motivo obligatorio en un Dialog). Cliente solo cancela si `permiteCancelacionCliente`.
No editar finalizadas ni modificar canceladas (`permiteEdicion`).

**Formulario crear/editar (un solo componente)** — mostrar todo simultáneamente (layout de 2 columnas: formulario a la
izquierda, resumen + agenda a la derecha):
1. Cliente (select, `GET /usuarios?rol=Cliente`).
2. Servicio principal (solo activos) → mostrar precio base y duración.
3. Adicionales (solo activos, casillas, sin duplicados) → recalcular costo al instante.
4. Empleado (solo activos **que tengan asignado el servicio elegido**; si cambia el servicio y el empleado ya no sirve, limpiar).
   Si el usuario es Empleado, preseleccionarse a sí mismo (verificar la regla con el profe/API).
5. Fecha (no pasada; si el día está inactivo o sin horario, avisar y bloquear).
6. Agenda del empleado para esa fecha: horario del establecimiento, citas existentes (con hora final), restricciones
   generales y del empleado, bloques disponibles/ocupados/restringidos (tabla Inicio · Fin · Estado como en el enunciado pág. 17).
7. Hora de inicio: ofrecer **solo horarios disponibles** (generar franjas, p. ej. cada 15 o 30 min, dentro del horario,
   descartando las que traslapan con citas que bloquean o con restricciones).
8. Cálculos automáticos: `duracionMinutos = duración del servicio` (los adicionales **no** suman duración),
   `horaFin = horaInicio + duración`, `costoAdicionales = Σ precios`, `costoTotal = precioBase + costoAdicionales`.
9. Antes de guardar: validar en FE (horario, restricciones, traslapes; citas canceladas no bloquean; pendientes,
   confirmadas y en proceso sí) **y** llamar `POST /citas/disponibilidad` (con `citaIdExcluir` al editar). Mostrar el
   resultado visiblemente. Solo si todo es válido habilitar "Guardar".
10. Crear: `estadoCitaId` = Pendiente (buscar por nombre en el catálogo del API), `creadoPorUsuarioId = usuario.id`.
11. Al guardar, la agenda se refresca (volver a consultar).

**Consulta de disponibilidad** (todos los roles, incluido Cliente): pantalla o panel donde se elige servicio, empleado y
fecha y se ven los horarios libres. Agregar ruta en `PATHS` + `AppRouter` (grupo `TODOS`) + `navLinks`.

**Agenda del empleado** (Admin: cualquiera; Empleado: solo la suya): integrada en el formulario de cita y en el detalle del
empleado; usar `/empleados/:id/agenda` o `/citas/agenda-empleado/:empleadoId`.

### Fase 3 — Agenda diaria del establecimiento (solo Admin)
`GET /citas/agenda-diaria` (+ horario + empleados activos + restricciones). Selector de fecha; cuadrícula
**filas = franjas horarias, columnas = empleados activos**; cada celda: estado (Disponible / Cita / Restricción con
colores distintos), cliente, servicio principal, hora inicio–fin; clic en una cita abre su detalle. Ordenado por hora,
se actualiza al cambiar la fecha. Responsive (scroll horizontal en celular).

### Fase 4 — Script de datos iniciales (entregable obligatorio)
Crear `datos-iniciales/` en el repo del FrontEnd (no tocar el API). Opción recomendada: script Node que llame al API con
el token del admin (respeta hashing de contraseñas y validaciones); usar SQL de inserción solo para lo que el API no
permita (p. ej. citas en fechas pasadas o usuarios Empleado si no hay endpoint). Revisar el esquema Prisma del API.
Tema del negocio: definirlo con el equipo (p. ej. barbería/salón) y mantener coherencia en todo.

Mínimos: 1 admin (existe) · **3 empleados** (con usuario rol Empleado) · **2 clientes** · **≥3 especialidades** ·
servicios suficientes para que **cada empleado tenga 3–5** servicios · **≥8 adicionales** · horario para todos los días
de atención · restricciones: **2 generales, 3 de empleado, 2 parciales por horas, 1 de día completo** ·
citas: **4 pendientes, 4 confirmadas, 3 finalizadas, 2 canceladas**, repartidas entre los 3 empleados.
Incluir un README con cómo ejecutarlo y las credenciales de prueba.

### Fase 5 — Pulido y defensa
- Revisar con los 3 roles cada fila de la matriz (UI oculta + URL directa bloqueada).
- Un solo idioma, sin IDs crudos, montos en colones, horas 12 h.
- Responsive en móvil, estados de carga/error/vacío en todo.
- Actualizar `README.md` y preparar el documento del avance (mismo formato que los PDF de Avance 1 y 2).
- Cada integrante debe poder explicar su código en la defensa: mantener el código simple y comentado, sin abstracciones innecesarias.

---

## 8. Checklist rápido de validaciones visibles (se evalúan)

- [ ] Campos obligatorios marcados y con mensaje.
- [ ] Longitudes mín./máx., tipos y formatos (correo, teléfono, código de empleado, precio > 0, duración entera > 0).
- [ ] Imagen: formato y tamaño con mensaje.
- [ ] Fecha de cita no pasada; día inactivo bloqueado.
- [ ] Hora dentro del horario; restricciones generales/empleado bloquean; traslapes bloquean.
- [ ] Solo servicios/adicionales/empleados activos en selects; empleado solo si tiene el servicio.
- [ ] Adicionales sin duplicar.
- [ ] Botón de guardar deshabilitado mientras envía.
- [ ] Toasts de éxito/error; errores del API mostrados con `mensajeDeError`.
- [ ] No editar citas finalizadas/canceladas; cancelar con motivo.
