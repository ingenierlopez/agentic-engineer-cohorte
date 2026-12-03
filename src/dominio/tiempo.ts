// Horas y fechas en la zona horaria del negocio (America/Bogota, BR-27), como texto local.
// Se usan cálculos UTC solo como aritmética de calendario: no hay conversión de zona.

/** "HH:MM" */
export type Hora = string;
/** "YYYY-MM-DD" */
export type Fecha = string;
/** "YYYY-MM-DDTHH:MM". Con este formato fijo, comparar textos equivale a comparar instantes. */
export type FechaHora = string;

export type DiaDeLaSemana =
  | "lunes"
  | "martes"
  | "miercoles"
  | "jueves"
  | "viernes"
  | "sabado"
  | "domingo";

export const DIAS_DE_LA_SEMANA: readonly DiaDeLaSemana[] = [
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
  "domingo",
];

const dos = (n: number) => String(n).padStart(2, "0");

export function minutosDelDia(hora: Hora): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

export function horaDesdeMinutos(minutos: number): Hora {
  return `${dos(Math.floor(minutos / 60))}:${dos(minutos % 60)}`;
}

function aFechaUTC(fecha: Fecha): Date {
  const [a, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}

function desdeFechaUTC(f: Date): Fecha {
  return `${f.getUTCFullYear()}-${dos(f.getUTCMonth() + 1)}-${dos(f.getUTCDate())}`;
}

export function diaDeLaSemana(fecha: Fecha): DiaDeLaSemana {
  // getUTCDay: 0 = domingo … 6 = sábado
  return DIAS_DE_LA_SEMANA[(aFechaUTC(fecha).getUTCDay() + 6) % 7];
}

/** Lunes y domingo de la semana de la fecha (BR-09: semana de lunes a domingo). */
export function semanaDe(fecha: Fecha): { desde: Fecha; hasta: Fecha } {
  const f = aFechaUTC(fecha);
  const desdeLunes = (f.getUTCDay() + 6) % 7;
  const lunes = new Date(f.getTime() - desdeLunes * 86_400_000);
  const domingo = new Date(lunes.getTime() + 6 * 86_400_000);
  return { desde: desdeFechaUTC(lunes), hasta: desdeFechaUTC(domingo) };
}

export function fechaDe(fechaHora: FechaHora): Fecha {
  return fechaHora.slice(0, 10);
}

export function sumarMinutos(fechaHora: FechaHora, minutos: number): FechaHora {
  const [fecha, hora] = fechaHora.split("T");
  const total = aFechaUTC(fecha).getTime() + (minutosDelDia(hora) + minutos) * 60_000;
  const f = new Date(total);
  return `${desdeFechaUTC(f)}T${dos(f.getUTCHours())}:${dos(f.getUTCMinutes())}`;
}
