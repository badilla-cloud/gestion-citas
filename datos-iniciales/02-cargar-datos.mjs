// ==========================================================
// DATOS INICIALES 2/3 · CARGA POR MEDIO DEL API
// Negocio: "Salón Estilo & Cuidado" (barbería, cuidado facial y uñas).
//
// Usa el API (no la base de datos) para que se respeten el hash de
// contraseñas y todas las validaciones. No modifica el API.
// Se puede ejecutar más de una vez: lo que ya existe se omite.
//
// Uso (con el API corriendo y después de 01-especialidades.sql):
//   node datos-iniciales/02-cargar-datos.mjs
// Variables opcionales: API_URL, ADMIN_CORREO, ADMIN_PASSWORD
// ==========================================================

const API_URL = process.env.API_URL ?? "http://localhost:3000";
const ADMIN_CORREO = process.env.ADMIN_CORREO ?? "admin@citas.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin12345";

// Contraseñas de prueba (cumplen: 8+ caracteres, mayúscula, minúscula y número)
const PASSWORD_EMPLEADO = "Empleado123";
const PASSWORD_CLIENTE = "Cliente123";

let token = null;

// ==========================================================
// UTILIDADES
// ==========================================================

// Llama al API y devuelve "data". Si falla, lanza el mensaje del API.
async function api(metodo, ruta, cuerpo) {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: metodo,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const json = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    const detalle = json.errors ? ` ${JSON.stringify(json.errors)}` : "";
    throw new Error(`${metodo} ${ruta} -> ${respuesta.status}: ${json.message ?? "Error"}${detalle}`);
  }
  return json.data ?? json;
}

// Fecha local "YYYY-MM-DD" sumando días a una fecha base
function sumarDias(base, dias) {
  const fecha = new Date(base);
  fecha.setDate(fecha.getDate() + dias);
  return fecha.toLocaleDateString("en-CA");
}

// Próximo lunes (siempre en el futuro, para que el API acepte las citas)
function proximoLunes() {
  const hoy = new Date();
  hoy.setHours(12, 0, 0, 0);
  const diaJS = hoy.getDay(); // domingo = 0, lunes = 1
  const faltan = ((8 - diaJS) % 7) || 7;
  hoy.setDate(hoy.getDate() + faltan);
  return hoy;
}

// "09:00" + 45 -> "09:45"
function sumarMinutos(hora, minutos) {
  const [h, m] = hora.split(":").map(Number);
  const total = h * 60 + m + minutos;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function buscarPorNombre(lista, nombre, entidad) {
  const encontrado = lista.find((x) => x.nombre === nombre);
  if (!encontrado) throw new Error(`No se encontró ${entidad} "${nombre}".`);
  return encontrado;
}

// ==========================================================
// DATOS DEL NEGOCIO
// ==========================================================
const ESPECIALIDADES = ["Barbería", "Cuidado facial", "Uñas"];

const SERVICIOS = [
  // Barbería
  { nombre: "Corte clásico", especialidad: "Barbería", precioBase: 6000, duracionMinutos: 30, descripcion: "Corte de cabello a tijera o máquina con acabado y peinado." },
  { nombre: "Corte y barba", especialidad: "Barbería", precioBase: 9000, duracionMinutos: 45, descripcion: "Corte de cabello completo más perfilado y arreglo de barba." },
  { nombre: "Arreglo de barba", especialidad: "Barbería", precioBase: 4500, duracionMinutos: 30, descripcion: "Perfilado, rebaje y definición de barba con navaja." },
  { nombre: "Corte infantil", especialidad: "Barbería", precioBase: 5000, duracionMinutos: 30, descripcion: "Corte de cabello para niños y niñas menores de 12 años." },
  // Cuidado facial
  { nombre: "Limpieza facial profunda", especialidad: "Cuidado facial", precioBase: 18000, duracionMinutos: 60, descripcion: "Limpieza, exfoliación, extracción y mascarilla calmante." },
  { nombre: "Hidratación facial", especialidad: "Cuidado facial", precioBase: 14000, duracionMinutos: 45, descripcion: "Tratamiento hidratante con ácido hialurónico para todo tipo de piel." },
  { nombre: "Diseño de cejas", especialidad: "Cuidado facial", precioBase: 6000, duracionMinutos: 30, descripcion: "Diseño y depilación de cejas según la forma del rostro." },
  { nombre: "Mascarilla rejuvenecedora", especialidad: "Cuidado facial", precioBase: 15000, duracionMinutos: 45, descripcion: "Mascarilla con colágeno y vitamina C para luminosidad y firmeza." },
  // Uñas
  { nombre: "Manicura tradicional", especialidad: "Uñas", precioBase: 7000, duracionMinutos: 45, descripcion: "Limado, cutícula, hidratación y esmaltado tradicional de manos." },
  { nombre: "Pedicura spa", especialidad: "Uñas", precioBase: 12000, duracionMinutos: 60, descripcion: "Baño de pies, exfoliación, masaje y esmaltado de uñas de los pies." },
  { nombre: "Uñas acrílicas", especialidad: "Uñas", precioBase: 20000, duracionMinutos: 90, descripcion: "Aplicación de uñas acrílicas con forma y largo a elección." },
  { nombre: "Esmaltado semipermanente", especialidad: "Uñas", precioBase: 10000, duracionMinutos: 60, descripcion: "Esmaltado en gel de larga duración curado con lámpara LED." },
];

const ADICIONALES = [
  { nombre: "Lavado de cabello", precio: 2000, descripcion: "Lavado con champú y acondicionador antes o después del corte." },
  { nombre: "Masaje capilar", precio: 3000, descripcion: "Masaje relajante de cuero cabelludo de diez minutos." },
  { nombre: "Toalla caliente", precio: 1500, descripcion: "Toalla caliente para abrir poros antes del afeitado." },
  { nombre: "Aceite para barba", precio: 2000, descripcion: "Aplicación de aceite hidratante y aromático para barba." },
  { nombre: "Mascarilla hidratante", precio: 3500, descripcion: "Mascarilla adicional de hidratación intensiva para el rostro." },
  { nombre: "Cejas con hilo", precio: 2500, descripcion: "Depilación con hilo para un acabado más preciso de cejas." },
  { nombre: "Exfoliación de manos", precio: 2500, descripcion: "Exfoliación con sales y crema hidratante para manos." },
  { nombre: "Baño de parafina", precio: 4000, descripcion: "Tratamiento de parafina caliente para manos o pies resecos." },
  { nombre: "Diseño artístico de uñas", precio: 3000, descripcion: "Decoración a mano alzada, piedras o stickers en las uñas." },
];

const EMPLEADOS = [
  {
    usuario: { nombre: "Andrés", primerApellido: "Mora", segundoApellido: "Castro", correo: "andres.mora@citas.com", telefono: "8701-1001" },
    codigoEmpleado: "BAR-001",
    especialidad: "Barbería",
    descripcion: "Barbero con 8 años de experiencia en cortes clásicos y modernos.",
    servicios: ["Corte clásico", "Corte y barba", "Arreglo de barba", "Corte infantil"],
  },
  {
    usuario: { nombre: "Valeria", primerApellido: "Solano", segundoApellido: "Ramírez", correo: "valeria.solano@citas.com", telefono: "8701-1002" },
    codigoEmpleado: "FAC-001",
    especialidad: "Cuidado facial",
    descripcion: "Esteticista especializada en tratamientos faciales y diseño de cejas.",
    servicios: ["Limpieza facial profunda", "Hidratación facial", "Diseño de cejas", "Mascarilla rejuvenecedora"],
  },
  {
    usuario: { nombre: "Daniela", primerApellido: "Vargas", segundoApellido: "Quesada", correo: "daniela.vargas@citas.com", telefono: "8701-1003" },
    codigoEmpleado: "UNA-001",
    especialidad: "Uñas",
    descripcion: "Manicurista certificada en uñas acrílicas y esmaltado semipermanente.",
    servicios: ["Manicura tradicional", "Pedicura spa", "Uñas acrílicas", "Esmaltado semipermanente"],
  },
];

const CLIENTES = [
  { nombre: "Laura", primerApellido: "Jiménez", segundoApellido: "Brenes", correo: "laura.jimenez@correo.com", telefono: "8802-2001" },
  { nombre: "Carlos", primerApellido: "Rojas", segundoApellido: "Alfaro", correo: "carlos.rojas@correo.com", telefono: "8802-2002" },
];

// Horario: lunes a viernes 8:00–12:00 y 13:00–18:00, sábado 8:00–14:00, domingo cerrado
const HORARIOS = [
  ...[1, 2, 3, 4, 5].flatMap((dia) => [
    { dia, horaInicio: "08:00", horaFin: "12:00" },
    { dia, horaInicio: "13:00", horaFin: "18:00" },
  ]),
  { dia: 6, horaInicio: "08:00", horaFin: "14:00" },
];

// ==========================================================
// PASOS
// ==========================================================

async function iniciarSesion() {
  const { token: nuevo } = await api("POST", "/usuarios/login", { correo: ADMIN_CORREO, password: ADMIN_PASSWORD });
  token = nuevo;
  const perfil = await api("GET", "/usuarios/perfil");
  console.log(`✔ Sesión iniciada como ${perfil.correo}`);
  return perfil;
}

async function verificarEspecialidades() {
  const especialidades = await api("GET", "/especialidades");
  const faltan = ESPECIALIDADES.filter((n) => !especialidades.some((e) => e.nombre === n));
  if (faltan.length) {
    throw new Error(`Faltan especialidades: ${faltan.join(", ")}. Ejecute primero 01-especialidades.sql en phpMyAdmin.`);
  }
  console.log(`✔ Especialidades encontradas (${ESPECIALIDADES.length})`);
  return especialidades;
}

async function cargarServicios(especialidades) {
  const existentes = await api("GET", "/servicios");
  for (const s of SERVICIOS) {
    if (existentes.some((e) => e.nombre === s.nombre)) continue;
    await api("POST", "/servicios", {
      nombre: s.nombre,
      descripcion: s.descripcion,
      precioBase: s.precioBase,
      duracionMinutos: s.duracionMinutos,
      especialidadId: buscarPorNombre(especialidades, s.especialidad, "la especialidad").id,
      imagen: null, // las imágenes se agregan desde el FrontEnd (Editar servicio)
    });
    console.log(`  + Servicio: ${s.nombre}`);
  }
  console.log("✔ Servicios listos");
  return api("GET", "/servicios");
}

async function cargarAdicionales() {
  const existentes = await api("GET", "/servicios-adicionales");
  for (const a of ADICIONALES) {
    if (existentes.some((e) => e.nombre === a.nombre)) continue;
    await api("POST", "/servicios-adicionales", a);
    console.log(`  + Adicional: ${a.nombre}`);
  }
  console.log("✔ Servicios adicionales listos");
  return api("GET", "/servicios-adicionales");
}

// Registra un usuario (siempre queda como Cliente) si no existe
async function asegurarUsuario(datos, password) {
  let usuarios = await api("GET", "/usuarios");
  if (!usuarios.some((u) => u.correo === datos.correo)) {
    await api("POST", "/usuarios/registro", { ...datos, password });
    console.log(`  + Usuario: ${datos.correo}`);
    usuarios = await api("GET", "/usuarios");
  }
  return usuarios.find((u) => u.correo === datos.correo);
}

async function cargarClientes() {
  const clientes = [];
  for (const c of CLIENTES) clientes.push(await asegurarUsuario(c, PASSWORD_CLIENTE));
  console.log("✔ Clientes listos");
  return clientes;
}

// Los usuarios Empleado se registran y luego el admin les cambia el rol (PUT /usuarios/:id)
async function cargarEmpleados(especialidades, servicios) {
  const roles = await api("GET", "/roles");
  const rolEmpleado = buscarPorNombre(roles, "Empleado", "el rol");
  let empleados = await api("GET", "/empleados");

  for (const e of EMPLEADOS) {
    const usuario = await asegurarUsuario(e.usuario, PASSWORD_EMPLEADO);
    if (usuario.rolId !== rolEmpleado.id) {
      await api("PUT", `/usuarios/${usuario.id}`, {
        nombre: usuario.nombre,
        primerApellido: usuario.primerApellido,
        segundoApellido: usuario.segundoApellido,
        correo: usuario.correo,
        telefono: usuario.telefono,
        rolId: rolEmpleado.id,
      });
      console.log(`  + Rol Empleado asignado a ${usuario.correo}`);
    }
    if (!empleados.some((x) => x.usuarioId === usuario.id)) {
      await api("POST", "/empleados", {
        usuarioId: usuario.id,
        especialidadId: buscarPorNombre(especialidades, e.especialidad, "la especialidad").id,
        codigoEmpleado: e.codigoEmpleado,
        descripcion: e.descripcion,
        servicioIds: e.servicios.map((n) => buscarPorNombre(servicios, n, "el servicio").id),
      });
      console.log(`  + Empleado: ${e.codigoEmpleado} ${e.usuario.nombre}`);
    }
  }
  empleados = await api("GET", "/empleados");
  console.log("✔ Empleados listos");
  // Se devuelven en el mismo orden que EMPLEADOS
  return EMPLEADOS.map((e) => empleados.find((x) => x.codigoEmpleado === e.codigoEmpleado));
}

async function cargarHorarios() {
  const dias = await api("GET", "/dias-semana");
  const existentes = await api("GET", "/horarios-atencion");
  for (const h of HORARIOS) {
    const dia = dias.find((d) => d.numeroOrden === h.dia);
    const yaExiste = existentes.some(
      (e) => e.diaSemanaId === dia.id && e.horaInicio === h.horaInicio && e.horaFin === h.horaFin
    );
    if (yaExiste) continue;
    await api("POST", "/horarios-atencion", { diaSemanaId: dia.id, horaInicio: h.horaInicio, horaFin: h.horaFin });
    console.log(`  + Horario: ${dia.nombre} ${h.horaInicio}–${h.horaFin}`);
  }
  console.log("✔ Horarios de atención listos");
}

// 2 generales, 3 de empleado, 3 parciales por horas, 2 de día completo
async function cargarRestricciones(lunes, empleados) {
  const tipos = await api("GET", "/tipos-restriccion-horario");
  const tipo = (nombre) => buscarPorNombre(tipos, nombre, "el tipo de restricción").id;
  const [barbero, esteticista, manicurista] = empleados;

  const restricciones = [
    // Generales (todo el establecimiento)
    { tipoRestriccionId: tipo("Día completo"), empleadoId: null, fecha: sumarDias(lunes, 7), horaInicio: null, horaFin: null, todoElDia: true, motivo: "Cierre por inventario anual del salón" },
    { tipoRestriccionId: tipo("Parcial por horas"), empleadoId: null, fecha: sumarDias(lunes, 2), horaInicio: "16:00", horaFin: "18:00", todoElDia: false, motivo: "Mantenimiento del sistema eléctrico" },
    // De empleado
    { tipoRestriccionId: tipo("Parcial por horas"), empleadoId: barbero.id, fecha: sumarDias(lunes, 1), horaInicio: "10:00", horaFin: "12:00", todoElDia: false, motivo: "Cita médica del barbero" },
    { tipoRestriccionId: tipo("Específica de empleado"), empleadoId: esteticista.id, fecha: sumarDias(lunes, 3), horaInicio: "08:00", horaFin: "10:00", todoElDia: false, motivo: "Capacitación en nuevos tratamientos faciales" },
    { tipoRestriccionId: tipo("Específica de empleado"), empleadoId: manicurista.id, fecha: sumarDias(lunes, 4), horaInicio: null, horaFin: null, todoElDia: true, motivo: "Día libre por vacaciones" },
  ];

  const existentes = await api("GET", "/restricciones-horario");
  for (const r of restricciones) {
    if (existentes.some((e) => e.motivo === r.motivo)) continue;
    await api("POST", "/restricciones-horario", r);
    console.log(`  + Restricción: ${r.fecha} · ${r.motivo}`);
  }
  console.log("✔ Restricciones listas");
}

// 4 pendientes, 4 confirmadas, 3 finalizadas y 2 canceladas, repartidas entre los 3 empleados
async function cargarCitas(lunes, admin, empleados, clientes, servicios, adicionales) {
  const existentes = await api("GET", "/citas");
  if (existentes.length > 0) {
    console.log(`• Ya hay ${existentes.length} citas registradas; no se crean citas nuevas.`);
    return;
  }

  const estados = await api("GET", "/estados-cita");
  const estado = (nombre) => buscarPorNombre(estados, nombre, "el estado de cita");
  const [barbero, esteticista, manicurista] = empleados;
  const [laura, carlos] = clientes;

  // dia = días después del próximo lunes
  const citas = [
    { empleado: barbero, cliente: laura, dia: 0, hora: "09:00", servicio: "Corte clásico", adicionales: ["Lavado de cabello", "Toalla caliente"], final: "Pendiente" },
    { empleado: barbero, cliente: carlos, dia: 0, hora: "10:00", servicio: "Corte y barba", adicionales: ["Aceite para barba"], final: "Confirmada" },
    { empleado: barbero, cliente: laura, dia: 2, hora: "14:00", servicio: "Arreglo de barba", adicionales: [], final: "Finalizada" },
    { empleado: barbero, cliente: carlos, dia: 5, hora: "09:00", servicio: "Corte infantil", adicionales: [], final: "Cancelada", motivo: "El cliente tuvo un viaje imprevisto." },
    { empleado: barbero, cliente: laura, dia: 5, hora: "10:00", servicio: "Corte clásico", adicionales: ["Masaje capilar"], final: "Pendiente" },
    { empleado: esteticista, cliente: carlos, dia: 0, hora: "08:00", servicio: "Limpieza facial profunda", adicionales: ["Mascarilla hidratante"], final: "Confirmada" },
    { empleado: esteticista, cliente: laura, dia: 1, hora: "13:00", servicio: "Hidratación facial", adicionales: [], final: "Pendiente" },
    { empleado: esteticista, cliente: carlos, dia: 2, hora: "09:00", servicio: "Diseño de cejas", adicionales: ["Cejas con hilo"], final: "Finalizada" },
    { empleado: esteticista, cliente: laura, dia: 5, hora: "11:00", servicio: "Mascarilla rejuvenecedora", adicionales: [], final: "Confirmada" },
    { empleado: manicurista, cliente: laura, dia: 0, hora: "14:00", servicio: "Manicura tradicional", adicionales: ["Exfoliación de manos"], final: "Confirmada" },
    { empleado: manicurista, cliente: carlos, dia: 1, hora: "08:30", servicio: "Pedicura spa", adicionales: ["Baño de parafina"], final: "Pendiente" },
    { empleado: manicurista, cliente: laura, dia: 2, hora: "10:00", servicio: "Uñas acrílicas", adicionales: ["Diseño artístico de uñas"], final: "Finalizada" },
    { empleado: manicurista, cliente: carlos, dia: 3, hora: "15:00", servicio: "Esmaltado semipermanente", adicionales: [], final: "Cancelada", motivo: "La cliente reprogramará la cita." },
  ];

  for (const c of citas) {
    const servicio = buscarPorNombre(servicios, c.servicio, "el servicio");
    const extras = c.adicionales.map((n) => buscarPorNombre(adicionales, n, "el adicional"));
    const precioServicio = Number(servicio.precioBase);
    const costoAdicionales = extras.reduce((suma, a) => suma + Number(a.precio), 0);

    // Toda cita nace Pendiente, como en el FrontEnd
    const cita = await api("POST", "/citas", {
      clienteId: c.cliente.id,
      empleadoId: c.empleado.id,
      servicioId: servicio.id,
      estadoCitaId: estado("Pendiente").id,
      creadoPorUsuarioId: admin.id,
      fecha: sumarDias(lunes, c.dia),
      horaInicio: c.hora,
      horaFin: sumarMinutos(c.hora, servicio.duracionMinutos),
      duracionMinutos: servicio.duracionMinutos,
      precioServicio,
      costoAdicionales,
      costoTotal: precioServicio + costoAdicionales,
      observaciones: extras.length ? "Cliente frecuente, solicitó adicionales." : null,
      adicionalIds: extras.map((a) => a.id),
    });

    // Luego se lleva al estado final
    if (c.final === "Cancelada") {
      await api("PATCH", `/citas/${cita.id}/cancelar`, { motivoCancelacion: c.motivo });
    } else if (c.final !== "Pendiente") {
      await api("PATCH", `/citas/${cita.id}/estado`, { estadoCitaId: estado(c.final).id });
    }
    console.log(`  + Cita: ${sumarDias(lunes, c.dia)} ${c.hora} · ${c.servicio} · ${c.final}`);
  }
  console.log("✔ Citas listas");
}

// ==========================================================
// EJECUCIÓN
// ==========================================================
async function main() {
  console.log(`Cargando datos iniciales en ${API_URL}\n`);
  const admin = await iniciarSesion();
  const especialidades = await verificarEspecialidades();
  const servicios = await cargarServicios(especialidades);
  const adicionales = await cargarAdicionales();
  const clientes = await cargarClientes();
  const empleados = await cargarEmpleados(especialidades, servicios);
  await cargarHorarios();

  const lunes = proximoLunes();
  await cargarRestricciones(lunes, empleados);
  await cargarCitas(lunes, admin, empleados, clientes, servicios, adicionales);

  console.log("\nDatos iniciales cargados correctamente.");
}

main().catch((error) => {
  console.error(`\n✖ ${error.message}`);
  process.exit(1);
});
