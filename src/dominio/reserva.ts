import { crearTurno, type Agenda, type Turno } from "./agenda";
import { ErrorDeDominio, MENSAJES } from "./errores";
import type { Empleada, Negocio, Servicio } from "./negocio";
import {
  DIAS_DE_LA_SEMANA,
  diaDeLaSemana,
  fechaDe,
  horaDesdeMinutos,
  minutosDelDia,
  semanaDe,
  sumarMinutos,
  type Fecha,
  type FechaHora,
  type Hora,
} from "./tiempo";

export interface EnlaceDeReserva {
  disponible: boolean;
  servicios: Servicio[];
  empleadas: Empleada[];
  mensaje?: string;
}

function empleadasActivas(negocio: Negocio): Empleada[] {
  return negocio.empleadas.filter((e) => e.activa).sort((a, b) => a.orden - b.orden);
}

/** HU001-R12 y HU001-R15: lo que ofrece el enlace de reserva del negocio. */
export function enlaceDeReserva(negocio: Negocio): EnlaceDeReserva {
  const servicios = negocio.servicios.filter((s) => s.activo);
  const empleadas = empleadasActivas(negocio);
  const horario = negocio.horarioDeAtencion;
  const algunDiaAbierto = DIAS_DE_LA_SEMANA.some((dia) => horario[dia] !== "cerrado");

  if (servicios.length === 0 || empleadas.length === 0 || !algunDiaAbierto) {
    return { disponible: false, servicios, empleadas, mensaje: MENSAJES.sinHorariosDisponibles };
  }
  return { disponible: true, servicios, empleadas };
}

/**
 * BR-09: entre las activas libres en [inicio, fin), la de menos turnos ese día,
 * luego en la semana (lunes a domingo), luego la que se agregó primero.
 */
export function asignarEmpleada(
  negocio: Negocio,
  agenda: Agenda,
  inicio: FechaHora,
  fin: FechaHora,
): Empleada | undefined {
  const dia = fechaDe(inicio);
  const semana = semanaDe(dia);
  return empleadasActivas(negocio)
    .filter((e) => agenda.estaLibre(e.id, inicio, fin))
    .map((e) => ({
      e,
      enElDia: agenda.contarReservados(e.id, dia, dia),
      enLaSemana: agenda.contarReservados(e.id, semana.desde, semana.hasta),
    }))
    .sort((a, b) => a.enElDia - b.enElDia || a.enLaSemana - b.enLaSemana || a.e.orden - b.e.orden)[0]?.e;
}

/** HU003-R13: el servicio existe en el negocio y está activo. */
function servicioActivo(negocio: Negocio, servicioId: string): Servicio | undefined {
  return negocio.servicios.find((s) => s.id === servicioId && s.activo);
}

/**
 * HU003-R05 (BR-07, BR-13): día abierto, inicio desde la apertura y al menos la mitad de la
 * duración antes del cierre → inicio + duración/2 ≤ cierre.
 */
function dentroDelHorario(negocio: Negocio, fecha: Fecha, hora: Hora, duracion: number): boolean {
  const tramo = negocio.horarioDeAtencion[diaDeLaSemana(fecha)];
  if (tramo === "cerrado") return false;
  const m = minutosDelDia(hora);
  return m >= minutosDelDia(tramo.apertura) && 2 * m + duracion <= 2 * minutosDelDia(tramo.cierre);
}

/**
 * HU001-R12 y HU-003 «Ver horarios libres»: horas de inicio ofrecidas para un servicio en una
 * fecha, minuto a minuto (BR-02, BR-07, BR-10). Con empleada, solo las horas en que ella está
 * libre; sin empleada, las horas en que al menos una lo está.
 */
export function horariosOfrecidos(
  negocio: Negocio,
  agenda: Agenda,
  consulta: { servicioId: string; fecha: Fecha; ahora: FechaHora; empleadaId?: string },
): Hora[] {
  if (!enlaceDeReserva(negocio).disponible) return [];
  const servicio = servicioActivo(negocio, consulta.servicioId);
  if (!servicio) return [];
  const elegida =
    consulta.empleadaId === undefined
      ? undefined
      : empleadasActivas(negocio).find((e) => e.id === consulta.empleadaId);
  if (consulta.empleadaId !== undefined && !elegida) return [];

  const duracion = servicio.duracionMinutos;
  const ofrecidos: Hora[] = [];
  for (let m = 0; m < 24 * 60; m++) {
    const hora = horaDesdeMinutos(m);
    if (!dentroDelHorario(negocio, consulta.fecha, hora, duracion)) continue;
    const inicio = `${consulta.fecha}T${hora}`;
    if (inicio < consulta.ahora) continue; // BR-02
    const fin = sumarMinutos(inicio, duracion);
    const libre = elegida
      ? agenda.estaLibre(elegida.id, inicio, fin)
      : asignarEmpleada(negocio, agenda, inicio, fin) !== undefined;
    if (libre) ofrecidos.push(hora);
  }
  return ofrecidos;
}

export interface SolicitudDeReserva {
  servicioId: string;
  inicio: FechaHora;
  /** Opcional: sin empleada se asigna con HU003-R07. */
  empleadaId?: string;
  nombre: string;
  telefono: string;
}

/** HU003-R12: 10 dígitos colombianos, con o sin +57; se guarda como +57 y 10 dígitos. */
export function normalizarTelefono(telefono: string): string | undefined {
  const digitos = /^(?:\+57)?(\d{10})$/.exec(telefono.replace(/\s+/g, ""));
  return digitos ? `+57${digitos[1]}` : undefined;
}

/** "YYYY-MM-DDTHH:MM" de una fecha y hora que existen (descarta 2026-02-30 o 24:00). */
export function esFechaHoraValida(texto: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(texto) && sumarMinutos(texto, 0) === texto;
}

/**
 * HU-003: reserva un turno sin cuenta y lo guarda en la agenda. Valida en este orden:
 * datos (HU003-R12) → servicio y empleada (HU003-R13) → horario de atención (HU003-R05) →
 * que no haya pasado (HU003-R03) → que esté libre (HU003-R02, HU003-R04, HU003-R07).
 */
export function reservarTurno(
  negocio: Negocio,
  agenda: Agenda,
  solicitud: SolicitudDeReserva,
  ahora: FechaHora,
): Turno {
  const nombre = solicitud.nombre.trim();
  const telefono = normalizarTelefono(solicitud.telefono);
  if (!nombre || !telefono || !esFechaHoraValida(solicitud.inicio)) {
    throw new ErrorDeDominio(MENSAJES.datosInvalidos);
  }

  const servicio = servicioActivo(negocio, solicitud.servicioId);
  if (!servicio) throw new ErrorDeDominio(MENSAJES.servicioNoDisponible);
  let elegida: Empleada | undefined;
  if (solicitud.empleadaId !== undefined) {
    elegida = empleadasActivas(negocio).find((e) => e.id === solicitud.empleadaId);
    if (!elegida) throw new ErrorDeDominio(MENSAJES.servicioNoDisponible);
  }

  const { inicio } = solicitud;
  const duracion = servicio.duracionMinutos; // HU003-R15: la del momento de reservar
  if (!dentroDelHorario(negocio, fechaDe(inicio), inicio.slice(11), duracion)) {
    throw new ErrorDeDominio(MENSAJES.fueraDeHorario);
  }
  if (inicio < ahora) throw new ErrorDeDominio(MENSAJES.horarioPasado);

  const empleada = elegida ?? asignarEmpleada(negocio, agenda, inicio, sumarMinutos(inicio, duracion));
  if (!empleada) throw new ErrorDeDominio(MENSAJES.horarioOcupado);

  const turno = crearTurno({
    cliente: { nombre, telefono },
    servicioId: servicio.id,
    empleadaId: empleada.id,
    inicio,
    duracionMinutos: duracion,
  });
  agenda.agregar(turno); // rechaza con "Ese horario ya está ocupado" si se cruza (HU003-R02)
  return turno;
}

/** HU003-R10 y HU003-R16: el enlace de la reserva que Ana ve al confirmar (se cancela en HU-004). */
export function enlaceDeLaReserva(turno: Pick<Turno, "codigo">): string {
  return `/reserva/${turno.codigo}`;
}

export interface ResultadoDeReasignacion {
  turnoId: string;
  /** La empleada que recibe el turno, o null si quedó "(sin reasignar)". */
  nuevaEmpleadaId: string | null;
}

/**
 * HU001-R11 / BR-17: desactiva la empleada y pasa sus turnos futuros, en orden de fecha y hora,
 * a una activa libre con el criterio de BR-09. Si no hay ninguna, el turno se queda y se marca.
 */
export function desactivarEmpleada(
  negocio: Negocio,
  agenda: Agenda,
  empleadaId: string,
  ahora: FechaHora,
): ResultadoDeReasignacion[] {
  negocio.desactivarEmpleada(empleadaId);

  const futuros = agenda.turnos
    .filter((t) => t.empleadaId === empleadaId && t.estado === "reservado" && t.inicio >= ahora)
    .sort((a, b) => (a.inicio < b.inicio ? -1 : a.inicio > b.inicio ? 1 : 0));

  return futuros.map((turno) => {
    const nueva = asignarEmpleada(negocio, agenda, turno.inicio, turno.fin);
    if (nueva) {
      agenda.reasignar(turno.id, nueva.id);
      return { turnoId: turno.id, nuevaEmpleadaId: nueva.id };
    }
    agenda.marcarSinReasignar(turno.id);
    return { turnoId: turno.id, nuevaEmpleadaId: null };
  });
}
