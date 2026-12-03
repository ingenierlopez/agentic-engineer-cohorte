import { ErrorDeDominio, MENSAJES } from "./errores";
import { fechaDe, sumarMinutos, type Fecha, type FechaHora } from "./tiempo";

export interface Cliente {
  nombre: string;
  telefono: string;
}

export interface Turno {
  readonly id: string;
  readonly cliente: Cliente;
  readonly servicioId: string;
  readonly empleadaId: string;
  readonly inicio: FechaHora;
  readonly fin: FechaHora;
  readonly estado: "reservado" | "cancelado";
  readonly sinReasignar: boolean;
}

let siguienteTurno = 1;

/** Crea un turno ya reservado. Las validaciones de reservar (BR-01, BR-02, BR-07) son de HU-003. */
export function crearTurno(datos: {
  cliente: Cliente;
  servicioId: string;
  empleadaId: string;
  inicio: FechaHora;
  duracionMinutos: number;
}): Turno {
  if (!(datos.duracionMinutos > 0)) throw new ErrorDeDominio(MENSAJES.duracionInvalida);
  return {
    id: `turno-${siguienteTurno++}`,
    cliente: { ...datos.cliente },
    servicioId: datos.servicioId,
    empleadaId: datos.empleadaId,
    inicio: datos.inicio,
    fin: sumarMinutos(datos.inicio, datos.duracionMinutos),
    estado: "reservado",
    sinReasignar: false,
  };
}

export function marcaEnAgenda(turno: Turno): string {
  return turno.sinReasignar ? "(sin reasignar)" : "";
}

export class Agenda {
  private _turnos: Turno[];

  constructor(turnos: readonly Turno[] = []) {
    this._turnos = [...turnos];
  }

  get turnos(): readonly Turno[] {
    return [...this._turnos];
  }

  turno(id: string): Turno {
    return this._turnos[this.indice(id)];
  }

  /** BR-01: una empleada está libre si ninguno de sus turnos reservados se solapa con [inicio, fin). */
  estaLibre(empleadaId: string, inicio: FechaHora, fin: FechaHora): boolean {
    return !this.reservadosDe(empleadaId).some((t) => t.inicio < fin && inicio < t.fin);
  }

  /** Turnos reservados de la empleada que empiezan entre las dos fechas, ambas incluidas. */
  contarReservados(empleadaId: string, desde: Fecha, hasta: Fecha): number {
    return this.reservadosDe(empleadaId).filter((t) => {
      const fecha = fechaDe(t.inicio);
      return desde <= fecha && fecha <= hasta;
    }).length;
  }

  reasignar(turnoId: string, empleadaId: string): void {
    const i = this.indice(turnoId);
    this._turnos[i] = { ...this._turnos[i], empleadaId, sinReasignar: false };
  }

  marcarSinReasignar(turnoId: string): void {
    const i = this.indice(turnoId);
    this._turnos[i] = { ...this._turnos[i], sinReasignar: true };
  }

  private reservadosDe(empleadaId: string): Turno[] {
    return this._turnos.filter((t) => t.empleadaId === empleadaId && t.estado === "reservado");
  }

  private indice(id: string): number {
    const i = this._turnos.findIndex((t) => t.id === id);
    if (i === -1) throw new Error(`No existe: ${id}`);
    return i;
  }
}
