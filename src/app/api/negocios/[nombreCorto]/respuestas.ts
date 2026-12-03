// HU-003: traduce los errores del dominio a HTTP. El cuerpo siempre es { error: <mensaje exacto de la spec> }.
import { ErrorDeDominio, MENSAJES } from "@/dominio";

const ESTADOS: Record<string, number> = {
  [MENSAJES.datosInvalidos]: 400,
  [MENSAJES.horarioOcupado]: 409,
  [MENSAJES.horarioPasado]: 422,
  [MENSAJES.fueraDeHorario]: 422,
  [MENSAJES.servicioNoDisponible]: 422,
};

export function respuestaDeError(error: unknown): Response {
  if (error instanceof ErrorDeDominio) {
    return Response.json({ error: error.message }, { status: ESTADOS[error.message] ?? 422 });
  }
  throw error;
}

export function datosInvalidos(): Response {
  return Response.json({ error: MENSAJES.datosInvalidos }, { status: 400 });
}

export function negocioNoEncontrado(): Response {
  return Response.json({ error: "Negocio no encontrado" }, { status: 404 });
}
