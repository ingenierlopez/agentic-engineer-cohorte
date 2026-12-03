import { ErrorDeDominio, MENSAJES } from "./errores";
import { DIAS_DE_LA_SEMANA, minutosDelDia, type DiaDeLaSemana, type Hora } from "./tiempo";

export interface Tramo {
  apertura: Hora;
  cierre: Hora;
}

/** Un tramo o "cerrado" por cada día de la semana (BR-13). */
export type HorarioSemanal = Record<DiaDeLaSemana, Tramo | "cerrado">;

export interface Servicio {
  readonly id: string;
  readonly nombre: string;
  readonly duracionMinutos: number;
  readonly activo: boolean;
}

export interface Empleada {
  readonly id: string;
  readonly nombre: string;
  /** Orden de registro: último desempate de BR-09 y orden de la agenda (BR-19). */
  readonly orden: number;
  readonly activa: boolean;
}

/** HU001-R06: número entero de minutos mayor que 0. */
export function validarDuracion(minutos: number | undefined): number {
  if (minutos === undefined || !Number.isInteger(minutos) || minutos <= 0) {
    throw new ErrorDeDominio(MENSAJES.duracionInvalida);
  }
  return minutos;
}

function copiarHorario(horario: HorarioSemanal): HorarioSemanal {
  const copia = {} as HorarioSemanal;
  for (const dia of DIAS_DE_LA_SEMANA) {
    const tramo = horario[dia];
    copia[dia] = tramo === "cerrado" ? "cerrado" : { apertura: tramo.apertura, cierre: tramo.cierre };
  }
  return copia;
}

const TODO_CERRADO: HorarioSemanal = {
  lunes: "cerrado",
  martes: "cerrado",
  miercoles: "cerrado",
  jueves: "cerrado",
  viernes: "cerrado",
  sabado: "cerrado",
  domingo: "cerrado",
};

export class Negocio {
  readonly nombre: string;
  private horario: HorarioSemanal = copiarHorario(TODO_CERRADO);
  private _servicios: Servicio[] = [];
  private _empleadas: Empleada[] = [];
  private siguienteId = 1;

  constructor(datos: { nombre: string }) {
    this.nombre = datos.nombre;
  }

  /** Rearma un negocio ya configurado (por ejemplo, leído del almacenamiento) con sus ids. */
  static reconstruir(datos: {
    nombre: string;
    horario: HorarioSemanal;
    servicios: readonly Servicio[];
    empleadas: readonly Empleada[];
  }): Negocio {
    const negocio = new Negocio({ nombre: datos.nombre });
    negocio.configurarHorario(datos.horario);
    negocio._servicios = datos.servicios.map((s) => ({ ...s }));
    negocio._empleadas = datos.empleadas.map((e) => ({ ...e }));
    return negocio;
  }

  get horarioDeAtencion(): HorarioSemanal {
    return copiarHorario(this.horario);
  }

  get servicios(): readonly Servicio[] {
    return [...this._servicios];
  }

  get empleadas(): readonly Empleada[] {
    return [...this._empleadas];
  }

  /** HU001-R03 / BR-25. Si un día es inválido no se guarda nada; HU001-R08: no toca los turnos. */
  configurarHorario(horario: HorarioSemanal): void {
    for (const dia of DIAS_DE_LA_SEMANA) {
      const tramo = horario[dia];
      if (tramo !== "cerrado" && minutosDelDia(tramo.cierre) <= minutosDelDia(tramo.apertura)) {
        throw new ErrorDeDominio(MENSAJES.cierreAntesDeApertura);
      }
    }
    this.horario = copiarHorario(horario);
  }

  /** HU001-R06 */
  crearServicio(datos: { nombre: string; duracionMinutos?: number }): Servicio {
    const servicio: Servicio = {
      id: this.nuevoId("servicio"),
      nombre: datos.nombre,
      duracionMinutos: validarDuracion(datos.duracionMinutos),
      activo: true,
    };
    this._servicios.push(servicio);
    return servicio;
  }

  /** HU001-R07: aplica solo a reservas nuevas; el turno guarda su propio horario. */
  cambiarDuracionDeServicio(id: string, duracionMinutos: number): void {
    const duracion = validarDuracion(duracionMinutos);
    this.reemplazarServicio(id, { duracionMinutos: duracion });
  }

  /** HU001-R10, HU001-R14 */
  desactivarServicio(id: string): void {
    this.reemplazarServicio(id, { activo: false });
  }

  /** HU001-R09, HU001-R13 */
  agregarEmpleada(nombre: string): Empleada {
    const empleada: Empleada = {
      id: this.nuevoId("empleada"),
      nombre,
      orden: this._empleadas.length + 1,
      activa: true,
    };
    this._empleadas.push(empleada);
    return empleada;
  }

  /**
   * Solo la marca inactiva: el `Negocio` no conoce la `Agenda` (son agregados distintos,
   * docs/dominio.md §3). Para cumplir HU001-R11 usa `desactivarEmpleada` de reserva.ts,
   * que además reasigna sus turnos futuros.
   */
  desactivarEmpleada(id: string): void {
    const i = this.indice(this._empleadas, id);
    this._empleadas[i] = { ...this._empleadas[i], activa: false };
  }

  servicio(id: string): Servicio {
    return this._servicios[this.indice(this._servicios, id)];
  }

  empleada(id: string): Empleada {
    return this._empleadas[this.indice(this._empleadas, id)];
  }

  private reemplazarServicio(id: string, cambios: Partial<Servicio>): void {
    const i = this.indice(this._servicios, id);
    this._servicios[i] = { ...this._servicios[i], ...cambios };
  }

  private indice(lista: readonly { id: string }[], id: string): number {
    const i = lista.findIndex((x) => x.id === id);
    if (i === -1) throw new Error(`No existe: ${id}`);
    return i;
  }

  private nuevoId(prefijo: string): string {
    return `${prefijo}-${this.siguienteId++}`;
  }
}
