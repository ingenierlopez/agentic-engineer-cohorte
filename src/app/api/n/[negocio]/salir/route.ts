// HU-002 · Cerrar sesión (HU002-R07): borra la sesión guardada y la cookie, y vuelve al acceso.
import { NextResponse, type NextRequest } from "next/server";
import { borrarSesion } from "@/datos/acceso";
import { COOKIE_DE_SESION, rutaDeAcceso } from "@/app/n/[negocio]/sesion";

export async function POST(request: NextRequest, { params }: { params: Promise<{ negocio: string }> }) {
  const { negocio } = await params;
  const token = request.cookies.get(COOKIE_DE_SESION)?.value;
  if (token) await borrarSesion(token);

  const respuesta = NextResponse.redirect(new URL(rutaDeAcceso(negocio), request.url), 303);
  respuesta.cookies.delete(COOKIE_DE_SESION);
  return respuesta;
}
