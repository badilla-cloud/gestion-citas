// ==========================================================
// DATOS INICIALES 4/4 · IMÁGENES DE LOS SERVICIOS
// Le pone su imagen de presentación a cada servicio de prueba.
// Usa el API igual que la pantalla "Editar servicio":
//   1) POST /images/upload  -> devuelve el nombre del archivo
//   2) PUT  /servicios/:id  -> guarda ese nombre en "imagen"
// Uso (con el API corriendo):
//   node datos-iniciales/04-imagenes-servicios.mjs
// Solo cambia los servicios que todavía NO tienen imagen.
// Para reemplazarlas todas: agregar --todas al final.
// ==========================================================
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const API_URL = process.env.API_URL ?? "http://localhost:3000";
const ADMIN_CORREO = process.env.ADMIN_CORREO ?? "admin@citas.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin12345";
const REEMPLAZAR_TODAS = process.argv.includes("--todas");
const CARPETA = join(dirname(fileURLToPath(import.meta.url)), "imagenes");

// Nombre del servicio -> archivo dentro de datos-iniciales/imagenes
const IMAGENES = {
  "Corte clásico": "corte-clasico.jpg",
  "Corte y barba": "corte-y-barba.jpg",
  "Arreglo de barba": "arreglo-de-barba.jpg",
  "Corte infantil": "corte-infantil.jpg",
  "Limpieza facial profunda": "limpieza-facial-profunda.jpg",
  "Hidratación facial": "hidratacion-facial.jpg",
  "Diseño de cejas": "diseno-de-cejas.jpg",
  "Mascarilla rejuvenecedora": "mascarilla-rejuvenecedora.jpg",
  "Manicura tradicional": "manicura-tradicional.jpg",
  "Pedicura spa": "pedicura-spa.jpg",
  "Uñas acrílicas": "unas-acrilicas.jpg",
  "Esmaltado semipermanente": "esmaltado-semipermanente.jpg",
};

let token = null;

async function api(metodo, ruta, cuerpo) {
  const esFormulario = cuerpo instanceof FormData;
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: metodo,
    headers: {
      ...(esFormulario ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: esFormulario ? cuerpo : cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const json = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    throw new Error(`${metodo} ${ruta} -> ${respuesta.status}: ${json.message ?? "Error"}`);
  }
  return json.data ?? json;
}

async function subirImagen(archivo, anterior) {
  const bytes = await readFile(join(CARPETA, archivo));
  const formulario = new FormData();
  formulario.append("image", new Blob([bytes], { type: "image/jpeg" }), archivo);
  if (anterior) formulario.append("previousFileName", anterior);
  const respuesta = await api("POST", "/images/upload", formulario);
  return respuesta.fileName;
}

async function main() {
  console.log(`Cargando imágenes de servicios en ${API_URL}\n`);
  const sesion = await api("POST", "/usuarios/login", { correo: ADMIN_CORREO, password: ADMIN_PASSWORD });
  token = sesion.token;
  console.log(`✔ Sesión iniciada como ${ADMIN_CORREO}`);

  const servicios = await api("GET", "/servicios");
  let cambiados = 0;

  for (const s of servicios) {
    const archivo = IMAGENES[s.nombre];
    if (!archivo) {
      console.log(`  · ${s.nombre}: no tiene imagen preparada, se omite`);
      continue;
    }
    if (s.imagen && !REEMPLAZAR_TODAS) {
      console.log(`  · ${s.nombre}: ya tiene imagen, se omite`);
      continue;
    }
    const nombreArchivo = await subirImagen(archivo, s.imagen);
    await api("PUT", `/servicios/${s.id}`, {
      nombre: s.nombre,
      descripcion: s.descripcion,
      precioBase: Number(s.precioBase),
      duracionMinutos: s.duracionMinutos,
      especialidadId: s.especialidadId ?? s.especialidad?.id,
      imagen: nombreArchivo,
    });
    console.log(`  + ${s.nombre} -> ${nombreArchivo}`);
    cambiados++;
  }

  console.log(`\n✔ Imágenes listas (${cambiados} servicio(s) actualizados).`);
}

main().catch((error) => {
  console.error(`\n✖ ${error.message}`);
  console.error("Verifique que el API esté corriendo (npm run server en la carpeta api/).");
  process.exit(1);
});
