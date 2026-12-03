// Consultas de HU-002 · Acceso de Laura. Traduce entre las tablas y los tipos del dominio.
import { eq } from "drizzle-orm";
import { idDeSesion, type AccesoDelNegocio, type Sesion } from "@/dominio/acceso";
import { baseDeDatos } from "./conexion";
import { clavesDeNegocio, negocios, sesiones } from "./esquema";

/** undefined si el nombre corto no es de ningún negocio o el negocio aún no tiene clave. */
export async function accesoPorNombreCorto(nombreCorto: string): Promise<AccesoDelNegocio | undefined> {
  const [fila] = await baseDeDatos()
    .select({
      negocioId: negocios.id,
      hashDeClave: clavesDeNegocio.hash,
      claveRestablecidaEn: clavesDeNegocio.restablecidaEn,
    })
    .from(negocios)
    .innerJoin(clavesDeNegocio, eq(clavesDeNegocio.negocioId, negocios.id))
    .where(eq(negocios.nombreCorto, nombreCorto))
    .limit(1);
  return fila;
}

export async function guardarSesion(sesion: Sesion): Promise<void> {
  await baseDeDatos().insert(sesiones).values(sesion);
}

export async function sesionPorToken(token: string): Promise<Sesion | undefined> {
  const [fila] = await baseDeDatos()
    .select()
    .from(sesiones)
    .where(eq(sesiones.id, idDeSesion(token)))
    .limit(1);
  return fila;
}

/** HU002-R07 */
export async function borrarSesion(token: string): Promise<void> {
  await baseDeDatos().delete(sesiones).where(eq(sesiones.id, idDeSesion(token)));
}
