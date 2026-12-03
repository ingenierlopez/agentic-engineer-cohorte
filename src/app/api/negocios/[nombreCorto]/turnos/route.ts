// HU-003 · Reservar (specs/HU-003/spec.md §4).
// POST /api/negocios/<nombre-corto>/turnos
//   { servicioId, fecha: "YYYY-MM-DD", hora: "HH:MM", empleadaId?, nombre, telefono }
// → 201 { turno: { estado, servicio, fecha, inicio, fin, empleada, cliente, enlace } }
// → 400 / 409 / 422 { error: <mensaje exacto de la spec> }
import { enlaceDeLaReserva } from "@/dominio";
import { cargarNegocio, reservar } from "@/datos/reservas";
import { datosInvalidos, negocioNoEncontrado, respuestaDeError } from "../respuestas";

function texto(valor: unknown): string | undefined {
  return typeof valor === "string" ? valor : undefined;
}

export async function POST(request: Request, ctx: RouteContext<"/api/negocios/[nombreCorto]/turnos">) {
  const { nombreCorto } = await ctx.params;
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = await request.json();
  } catch {
    return datosInvalidos();
  }
  if (!cuerpo || typeof cuerpo !== "object") return datosInvalidos();

  const servicioId = texto(cuerpo.servicioId);
  const fecha = texto(cuerpo.fecha);
  const hora = texto(cuerpo.hora);
  const nombre = texto(cuerpo.nombre);
  const telefono = texto(cuerpo.telefono);
  const empleadaId = texto(cuerpo.empleadaId) || undefined;
  if (servicioId === undefined || !fecha || !hora || nombre === undefined || telefono === undefined) {
    return datosInvalidos();
  }

  const guardado = await cargarNegocio(nombreCorto);
  if (!guardado) return negocioNoEncontrado();

  try {
    const turno = await reservar(guardado, {
      servicioId,
      inicio: `${fecha}T${hora}`,
      empleadaId,
      nombre,
      telefono,
    });
    const { negocio } = guardado;
    return Response.json(
      {
        turno: {
          estado: turno.estado,
          servicio: negocio.servicio(turno.servicioId).nombre,
          fecha: turno.inicio.slice(0, 10),
          inicio: turno.inicio.slice(11),
          fin: turno.fin.slice(11),
          empleada: negocio.empleada(turno.empleadaId).nombre,
          cliente: turno.cliente.nombre,
          enlace: enlaceDeLaReserva(turno),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return respuestaDeError(error);
  }
}
