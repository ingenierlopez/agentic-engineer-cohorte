export const MENSAJES = {
  duracionInvalida: "Indica la duración del servicio",
  cierreAntesDeApertura: "El cierre debe ser después de la apertura",
  sinHorariosDisponibles: "Este negocio aún no tiene horarios disponibles",
} as const;

export class ErrorDeDominio extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "ErrorDeDominio";
  }
}
