// HU002-R06: filtro rápido para las páginas y la API de Laura. Si no hay cookie de sesión,
// no deja pasar. La validación completa (negocio, vencimiento, restablecimiento) la hace
// cada página o handler con src/app/n/[negocio]/sesion.ts.
import { NextResponse, type NextRequest } from "next/server";
import { negocioDeRutaProtegida } from "@/dominio/acceso";

const COOKIE_DE_SESION = "turnos_sesion";

export function proxy(request: NextRequest) {
  const negocio = negocioDeRutaProtegida(request.nextUrl.pathname);
  if (!negocio || request.cookies.has(COOKIE_DE_SESION)) return NextResponse.next();

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return new NextResponse(null, { status: 401 });
  }
  return NextResponse.redirect(new URL(`/n/${encodeURIComponent(negocio)}/acceso`, request.url));
}

export const config = {
  matcher: [
    "/n/:negocio/agenda/:path*",
    "/n/:negocio/configuracion/:path*",
    "/api/n/:negocio/agenda/:path*",
    "/api/n/:negocio/configuracion/:path*",
  ],
};
