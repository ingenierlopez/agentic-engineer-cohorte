// Comprobación completa del acceso de Laura (HU002-R06, R09, R10) para páginas y handlers.
// El proxy solo mira si hay cookie; aquí se valida contra la base de datos.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sesionVigente, type AccesoDelNegocio } from "@/dominio/acceso";
import { accesoPorNombreCorto, sesionPorToken } from "@/datos/acceso";

export const COOKIE_DE_SESION = "turnos_sesion";

export function rutaDeAcceso(nombreCorto: string): string {
  return `/n/${encodeURIComponent(nombreCorto)}/acceso`;
}

export async function accesoConSesion(nombreCorto: string): Promise<AccesoDelNegocio | undefined> {
  const token = (await cookies()).get(COOKIE_DE_SESION)?.value;
  if (!token) return undefined;
  const acceso = await accesoPorNombreCorto(nombreCorto);
  if (!acceso) return undefined;
  const sesion = await sesionPorToken(token);
  const vale = sesionVigente(sesion, {
    negocioId: acceso.negocioId,
    claveRestablecidaEn: acceso.claveRestablecidaEn,
    ahora: new Date(),
  });
  return vale ? acceso : undefined;
}

/** Para páginas: sin sesión válida, a la pantalla de acceso del negocio. */
export async function exigirSesion(nombreCorto: string): Promise<AccesoDelNegocio> {
  const acceso = await accesoConSesion(nombreCorto);
  if (!acceso) redirect(rutaDeAcceso(nombreCorto));
  return acceso;
}
