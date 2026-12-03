export const MENSAJES = {
  duracionInvalida: "Indica la duración del servicio",
  cierreAntesDeApertura: "El cierre debe ser después de la apertura",
  sinHorariosDisponibles: "Este negocio aún no tiene horarios disponibles",
  // HU-003 · specs/HU-003/spec.md §4: los tests comparan el mensaje exacto.
  horarioOcupado: "Ese horario ya está ocupado",
  horarioPasado: "Ese horario ya pasó",
  fueraDeHorario: "Fuera del horario de atención",
  datosInvalidos: "Datos inválidos",
  servicioNoDisponible: "Servicio no disponible",
} as const;

export class ErrorDeDominio extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "ErrorDeDominio";
  }
}
