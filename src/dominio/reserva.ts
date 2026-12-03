import type { Agenda } from "./agenda";
import { MENSAJES } from "./errores";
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

/** HU001-R12: horas de inicio ofrecidas para un servicio en una fecha (BR-02, BR-07, BR-10). */
export function horariosOfrecidos(
  negocio: Negocio,
  agenda: Agenda,
  consulta: { servicioId: string; fecha: Fecha; ahora: FechaHora },
): Hora[] {
  if (!enlaceDeReserva(negocio).disponible) return [];
  const servicio = negocio.servicio(consulta.servicioId);
  if (!servicio.activo) return [];
  const tramo = negocio.horarioDeAtencion[diaDeLaSemana(consulta.fecha)];
  if (tramo === "cerrado") return [];

  const duracion = servicio.duracionMinutos;
  const cierre = minutosDelDia(tramo.cierre);
  const ofrecidos: Hora[] = [];
  // BR-07: al menos la mitad de la duración dentro del horario → inicio + duración/2 ≤ cierre.
  for (let m = minutosDelDia(tramo.apertura); 2 * m + duracion <= 2 * cierre; m++) {
    const hora = horaDesdeMinutos(m);
    const inicio = `${consulta.fecha}T${hora}`;
    if (inicio < consulta.ahora) continue; // BR-02
    if (asignarEmpleada(negocio, agenda, inicio, sumarMinutos(inicio, duracion))) {
      ofrecidos.push(hora);
    }
  }
  return ofrecidos;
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
