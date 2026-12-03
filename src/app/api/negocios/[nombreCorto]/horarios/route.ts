// HU-003 · Ver horarios libres (specs/HU-003/spec.md §4).
// GET /api/negocios/<nombre-corto>/horarios?servicio=<id>&fecha=YYYY-MM-DD[&empleada=<id>]
// → 200 { horarios: ["09:00", "09:01", …] }
import type { NextRequest } from "next/server";
import { esFechaHoraValida, horariosOfrecidos } from "@/dominio";
import { ahoraEnElNegocio, cargarAgenda, cargarNegocio } from "@/datos/reservas";
import { datosInvalidos, negocioNoEncontrado } from "../respuestas";

export async function GET(request: NextRequest, ctx: RouteContext<"/api/negocios/[nombreCorto]/horarios">) {
  const { nombreCorto } = await ctx.params;
  const parametros = request.nextUrl.searchParams;
  const servicioId = parametros.get("servicio");
  const fecha = parametros.get("fecha");
  const empleadaId = parametros.get("empleada") || undefined;
  if (!servicioId || !fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !esFechaHoraValida(`${fecha}T00:00`)) {
    return datosInvalidos();
  }

  const guardado = await cargarNegocio(nombreCorto);
  if (!guardado) return negocioNoEncontrado();

  const agenda = await cargarAgenda(guardado.id, fecha);
  const horarios = horariosOfrecidos(guardado.negocio, agenda, {
    servicioId,
    fecha,
    ahora: ahoraEnElNegocio(),
    empleadaId,
  });
  return Response.json({ horarios });
}
