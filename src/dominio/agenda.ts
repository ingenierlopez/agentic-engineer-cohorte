import { ErrorDeDominio, MENSAJES } from "./errores";
import { validarDuracion } from "./negocio";
import { fechaDe, sumarMinutos, type Fecha, type FechaHora } from "./tiempo";

export interface Cliente {
  nombre: string;
  telefono: string;
}

export interface Turno {
  readonly id: string;
  /** HU003-R10 / BR-05: código aleatorio del enlace de la reserva, distinto del id. */
  readonly codigo: string;
  readonly cliente: Cliente;
  readonly servicioId: string;
  readonly empleadaId: string;
  readonly inicio: FechaHora;
  readonly fin: FechaHora;
  readonly estado: "reservado" | "cancelado";
  readonly sinReasignar: boolean;
}

/** 128 bits aleatorios en hexadecimal: imposible de adivinar (HU003-R10). */
function nuevoCodigo(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Crea un turno ya reservado, sin validar. Para reservar con las reglas de HU-003 usa `reservarTurno`. */
export function crearTurno(datos: {
  cliente: Cliente;
  servicioId: string;
  empleadaId: string;
  inicio: FechaHora;
  duracionMinutos: number;
}): Turno {
  const duracion = validarDuracion(datos.duracionMinutos);
  return {
    id: crypto.randomUUID(),
    codigo: nuevoCodigo(),
    cliente: { ...datos.cliente },
    servicioId: datos.servicioId,
    empleadaId: datos.empleadaId,
    inicio: datos.inicio,
    fin: sumarMinutos(datos.inicio, duracion),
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

  /**
   * HU003-R02 y HU003-R04: guarda el turno solo si su empleada sigue libre. La `Agenda` es la
   * unidad atómica: si dos reservas compiten, la segunda en llegar aquí se rechaza.
   */
  agregar(turno: Turno): void {
    if (!this.estaLibre(turno.empleadaId, turno.inicio, turno.fin)) {
      throw new ErrorDeDominio(MENSAJES.horarioOcupado);
    }
    this._turnos.push(turno);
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
