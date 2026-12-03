// Adaptador de HU-003 entre PostgreSQL y el dominio (ADR 0002 y ADR 0003).
// Las route handlers y la página de reserva usan estas funciones; el dominio no importa este archivo.
import { and, asc, eq, gte, lt } from "drizzle-orm";
import {
  Agenda,
  ErrorDeDominio,
  MENSAJES,
  Negocio,
  esFechaHoraValida,
  reservarTurno,
  type HorarioSemanal,
  type SolicitudDeReserva,
  type Turno,
} from "@/dominio";
import { semanaDe, sumarMinutos, type Fecha, type FechaHora } from "@/dominio/tiempo";
import { baseDeDatos } from "./conexion";
import { empleadas, horariosDeAtencion, negocios, servicios, turnos } from "./esquema";

// HU003-R06 / BR-27: zona fija del MVP. Bogotá no tiene horario de verano: siempre UTC-5.
const ZONA_HORARIA = "America/Bogota";
const DESFASE = "-05:00";

/** FechaHora local del negocio → instante para `timestamptz`. */
export function aInstante(fechaHora: FechaHora): Date {
  return new Date(`${fechaHora}:00${DESFASE}`);
}

/** Instante → FechaHora local del negocio ("YYYY-MM-DDTHH:MM"). */
export function aFechaHora(instante: Date): FechaHora {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: ZONA_HORARIA,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(instante)
      .map((p) => [p.type, p.value]),
  );
  return `${partes.year}-${partes.month}-${partes.day}T${partes.hour}:${partes.minute}`;
}

/** La hora actual en la zona del negocio. */
export function ahoraEnElNegocio(): FechaHora {
  return aFechaHora(new Date());
}

export interface NegocioGuardado {
  id: string;
  nombreCorto: string;
  negocio: Negocio;
}

/** Lee la configuración vigente del negocio de un enlace de reserva `/r/<nombre-corto>`. */
export async function cargarNegocio(nombreCorto: string): Promise<NegocioGuardado | undefined> {
  const db = baseDeDatos();
  const [fila] = await db.select().from(negocios).where(eq(negocios.nombreCorto, nombreCorto));
  if (!fila) return undefined;

  const [tramos, filasServicios, filasEmpleadas] = await Promise.all([
    db.select().from(horariosDeAtencion).where(eq(horariosDeAtencion.negocioId, fila.id)),
    db.select().from(servicios).where(eq(servicios.negocioId, fila.id)),
    db.select().from(empleadas).where(eq(empleadas.negocioId, fila.id)).orderBy(asc(empleadas.orden)),
  ]);

  const horario: HorarioSemanal = {
    lunes: "cerrado",
    martes: "cerrado",
    miercoles: "cerrado",
    jueves: "cerrado",
    viernes: "cerrado",
    sabado: "cerrado",
    domingo: "cerrado",
  };
  for (const t of tramos) {
    horario[t.dia] = { apertura: t.apertura.slice(0, 5), cierre: t.cierre.slice(0, 5) };
  }

  const negocio = Negocio.reconstruir({
    nombre: fila.nombre,
    horario,
    servicios: filasServicios.map((s) => ({
      id: s.id,
      nombre: s.nombre,
      duracionMinutos: s.duracionMinutos,
      activo: s.activo,
    })),
    empleadas: filasEmpleadas.map((e) => ({ id: e.id, nombre: e.nombre, orden: e.orden, activa: e.activa })),
  });
  return { id: fila.id, nombreCorto: fila.nombreCorto, negocio };
}

/**
 * Turnos reservados de la semana (lunes a domingo) de la fecha: bastan para ver si un horario
 * está libre y para contar turnos del día y de la semana (HU003-R07, HU003-R08).
 */
export async function cargarAgenda(negocioId: string, fecha: Fecha): Promise<Agenda> {
  const semana = semanaDe(fecha);
  const desde = aInstante(`${semana.desde}T00:00`);
  const hasta = aInstante(sumarMinutos(`${semana.hasta}T00:00`, 24 * 60));
  const filas = await baseDeDatos()
    .select()
    .from(turnos)
    .where(
      and(
        eq(turnos.negocioId, negocioId),
        eq(turnos.estado, "reservado"),
        gte(turnos.inicio, desde),
        lt(turnos.inicio, hasta),
      ),
    );
  return new Agenda(
    filas.map(
      (f): Turno => ({
        id: f.id,
        codigo: f.codigo,
        cliente: { nombre: f.clienteNombre, telefono: f.clienteTelefono },
        servicioId: f.servicioId,
        empleadaId: f.empleadaId,
        inicio: aFechaHora(f.inicio),
        fin: aFechaHora(f.fin),
        estado: f.estado,
        sinReasignar: f.sinReasignar,
      }),
    ),
  );
}

/** Violación de la restricción de exclusión (código 23P01 de PostgreSQL), quizá envuelta por Drizzle. */
export function esSolapamiento(error: unknown): boolean {
  for (let e = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    if ((e as { code?: unknown }).code === "23P01") return true;
  }
  return false;
}

class SolapamientoEnLaBase extends Error {}

async function guardarTurno(negocioId: string, turno: Turno): Promise<void> {
  try {
    await baseDeDatos().insert(turnos).values({
      id: turno.id,
      negocioId,
      codigo: turno.codigo,
      servicioId: turno.servicioId,
      empleadaId: turno.empleadaId,
      clienteNombre: turno.cliente.nombre,
      clienteTelefono: turno.cliente.telefono,
      inicio: aInstante(turno.inicio),
      fin: aInstante(turno.fin),
      estado: turno.estado,
      sinReasignar: turno.sinReasignar,
    });
  } catch (error) {
    if (esSolapamiento(error)) throw new SolapamientoEnLaBase();
    throw error;
  }
}

const INTENTOS = 3;

/**
 * Reserva y guarda un turno. HU003-R04: si otra reserva se guardó primero, la base rechaza el
 * turno por la restricción de exclusión. Se vuelve a leer la agenda y se reintenta: con empleada
 * elegida el dominio ya ve el horario ocupado; sin empleada, se asigna otra libre si la hay.
 */
export async function reservar(
  guardado: NegocioGuardado,
  solicitud: SolicitudDeReserva,
): Promise<Turno> {
  // Antes de leer la base: una fecha mal formada es "Datos inválidos" (HU003-R12), no un error interno.
  if (!esFechaHoraValida(solicitud.inicio)) throw new ErrorDeDominio(MENSAJES.datosInvalidos);
  for (let intento = 1; ; intento++) {
    const fecha = solicitud.inicio.slice(0, 10);
    const agenda = await cargarAgenda(guardado.id, fecha);
    const turno = reservarTurno(guardado.negocio, agenda, solicitud, ahoraEnElNegocio());
    try {
      await guardarTurno(guardado.id, turno);
      return turno;
    } catch (error) {
      if (!(error instanceof SolapamientoEnLaBase)) throw error;
      if (intento === INTENTOS) throw new ErrorDeDominio(MENSAJES.horarioOcupado);
    }
  }
}
