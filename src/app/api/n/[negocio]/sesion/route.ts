// HU-002 · Identificarse (specs/HU-002/spec.md §4). Recibe el formulario de la pantalla de acceso
// y responde 303: a la agenda con la cookie de sesión, o de vuelta al acceso con el error.
// HU002-R04: la clave no se escribe en logs ni en la respuesta.
import { NextResponse, type NextRequest } from "next/server";
import { DURACION_DE_SESION_MS, identificarse } from "@/dominio/acceso";
import { accesoPorNombreCorto, guardarSesion } from "@/datos/acceso";
import { COOKIE_DE_SESION, rutaDeAcceso } from "@/app/n/[negocio]/sesion";

export async function POST(request: NextRequest, { params }: { params: Promise<{ negocio: string }> }) {
  const { negocio } = await params;
  const formulario = await request.formData();
  const clave = formulario.get("clave");

  const resultado = identificarse(
    await accesoPorNombreCorto(negocio),
    typeof clave === "string" ? clave : "",
    new Date(),
  );

  if (!resultado.ok) {
    return NextResponse.redirect(new URL(`${rutaDeAcceso(negocio)}?error=1`, request.url), 303);
  }

  await guardarSesion(resultado.sesion);
  const respuesta = NextResponse.redirect(
    new URL(`/n/${encodeURIComponent(negocio)}/agenda`, request.url),
    303,
  );
  respuesta.cookies.set(COOKIE_DE_SESION, resultado.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_DE_SESION_MS / 1000,
  });
  return respuesta;
}
