// ==========================================================
// FUNCIONES DE TIEMPO
// El API devuelve horas como "HH:mm" y, en algunos endpoints,
// como texto ISO ("1970-01-01T14:30:00.000Z"). Para hacer
// cálculos (sumar duración, detectar traslapes) se convierte
// todo a minutos desde la medianoche.
// ==========================================================

// "14:30" | "14:30:00" | "1970-01-01T14:30:00.000Z" -> 870
export function aMinutos(hora) {
  if (hora === null || hora === undefined || hora === "") return null;
  const texto = String(hora).includes("T") ? String(hora).slice(11, 16) : String(hora).slice(0, 5);
  const [h, m] = texto.split(":").map(Number);
  return h * 60 + m;
}

// 870 -> "14:30"
export function aHHmm(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// ("14:30", 45) -> "15:15"
export function sumarMinutos(hora, minutos) {
  return aHHmm(aMinutos(hora) + Number(minutos));
}

// Dos rangos [inicio, fin) se traslapan si cada uno empieza antes de que termine el otro.
// Recibe minutos o texto "HH:mm".
export function seTraslapan(aInicio, aFin, bInicio, bFin) {
  const [ai, af, bi, bf] = [aInicio, aFin, bInicio, bFin].map((v) => (typeof v === "number" ? v : aMinutos(v)));
  return ai < bf && bi < af;
}

// Fecha de hoy en formato "YYYY-MM-DD" según la hora local del equipo
export function hoyISO() {
  return new Date().toLocaleDateString("en-CA");
}

// Minutos transcurridos hoy (para no ofrecer horas que ya pasaron)
export function minutosAhora() {
  const ahora = new Date();
  return ahora.getHours() * 60 + ahora.getMinutes();
}

// "2026-12-12T00:00:00.000Z" -> "2026-12-12"
export function soloFecha(fecha) {
  return fecha ? String(fecha).slice(0, 10) : "";
}

// Número de día de la semana igual al que usa el API (numeroOrden del catálogo):
// lunes = 1 ... domingo = 7. Se calcula con Date.UTC para no depender de la zona horaria.
export function numeroDiaSemana(fecha) {
  const [anio, mes, dia] = soloFecha(fecha).split("-").map(Number);
  const diaJS = new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay(); // domingo = 0
  return diaJS === 0 ? 7 : diaJS;
}

// Busca en el catálogo de días (GET /dias-semana) el día que corresponde a una fecha
export function diaSemanaDe(fecha, diasSemana) {
  const numero = numeroDiaSemana(fecha);
  return (diasSemana ?? []).find((d) => d.numeroOrden === numero) ?? null;
}
