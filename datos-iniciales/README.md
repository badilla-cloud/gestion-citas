# Datos iniciales — Salón Estilo & Cuidado

Datos de prueba para el sistema de Gestión de Citas. El negocio es un salón con tres
especialidades: **Barbería**, **Cuidado facial** y **Uñas**.

No se modifica el API: casi todo se carga **por medio del API** (así se respetan el hash
de contraseñas y las validaciones). Solo las especialidades van por SQL, porque el API no
tiene un endpoint para crearlas.

## Requisitos

- MySQL encendido (XAMPP) y el API corriendo en `http://localhost:3000` (`npm run server` en la carpeta `api/`).
- Node.js 18 o superior (el script usa `fetch`, sin dependencias).
- Haber corrido el seed del API (`npm run init`) para que existan roles, estados, días, tipos de restricción y el administrador.

## Pasos

1. **Especialidades (SQL).** En phpMyAdmin, base `citas`, pestaña SQL: ejecutar `01-especialidades.sql`.
2. **Carga por el API.** Desde la raíz del FrontEnd:

   ```bash
   node datos-iniciales/02-cargar-datos.mjs
   ```

   Se puede correr más de una vez: lo que ya existe se omite. Las citas solo se crean si todavía no hay ninguna.
   Variables opcionales: `API_URL`, `ADMIN_CORREO`, `ADMIN_PASSWORD`.
3. **(Opcional) Finalizadas en el pasado.** El API no acepta citas con fecha pasada, así que el script crea las
   finalizadas en fechas futuras. Para moverlas a días anteriores a hoy, ejecutar `03-finalizadas-en-el-pasado.sql`.
4. **Imágenes de los servicios.** Le pone a cada servicio su imagen de presentación (carpeta `imagenes/`),
   subiéndola con `POST /images/upload` y guardándola con `PUT /servicios/:id`, igual que la pantalla Editar servicio:

   ```bash
   node datos-iniciales/04-imagenes-servicios.mjs
   ```

   Solo cambia los servicios que todavía no tienen imagen. Para reemplazarlas todas: agregar `--todas`.

Para empezar de cero: `npm run reset` en el API (borra toda la base) y repetir los pasos.

## Credenciales de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@citas.com | Admin12345 |
| Empleado (Barbería) | andres.mora@citas.com | Empleado123 |
| Empleado (Cuidado facial) | valeria.solano@citas.com | Empleado123 |
| Empleado (Uñas) | daniela.vargas@citas.com | Empleado123 |
| Cliente | laura.jimenez@correo.com | Cliente123 |
| Cliente | carlos.rojas@correo.com | Cliente123 |

## Qué se carga

| Dato | Cantidad | Detalle |
|---|---|---|
| Especialidades | 3 | Barbería, Cuidado facial, Uñas |
| Servicios | 12 | 4 por especialidad (cada empleado tiene 4 asignados) |
| Adicionales | 9 | Lavado, masaje capilar, toalla caliente, parafina… |
| Empleados | 3 | Usuarios con rol Empleado (se registran y el admin les cambia el rol con `PUT /usuarios/:id`) |
| Clientes | 2 | Registrados con `POST /usuarios/registro` |
| Horarios | 11 franjas | Lunes a viernes 8:00–12:00 y 13:00–18:00 · sábado 8:00–14:00 · domingo cerrado |
| Restricciones | 5 | 2 generales y 3 de empleado; 3 parciales por horas y 2 de día completo |
| Citas | 13 | 4 pendientes, 4 confirmadas, 3 finalizadas y 2 canceladas, repartidas entre los 3 empleados |

Las fechas de citas y restricciones se calculan a partir del **próximo lunes** desde el día en que se corre el script:

- Lunes: citas de los tres empleados.
- Martes: restricción del barbero de 10:00 a 12:00.
- Miércoles: restricción general de 16:00 a 18:00.
- Jueves: restricción de la esteticista de 8:00 a 10:00.
- Viernes: la manicurista no trabaja (todo el día).
- Lunes siguiente: el salón cierra todo el día.

Los servicios se crean **sin imagen** (el API lo permite) y el FrontEnd muestra la imagen por defecto.
Para agregarla: Servicios → detalle → Editar → elegir imagen.
