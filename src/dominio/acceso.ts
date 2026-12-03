// HU-002 · Acceso de Laura (specs/HU-002/spec.md).
// TypeScript puro: solo usa node:crypto, sin depender de Next ni del almacenamiento.
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/** HU002-R02 y HU002-R09: el mismo mensaje si la clave falla o el negocio no existe. */
export const CLAVE_INCORRECTA = "Clave incorrecta";

/** HU002-R05 */
export const DURACION_DE_SESION_MS = 30 * 24 * 60 * 60 * 1000;

/** Lo que el dominio necesita saber del negocio para dejar entrar a Laura. */
export interface AccesoDelNegocio {
  readonly negocioId: string;
  readonly hashDeClave: string;
  /** Último restablecimiento de la clave por el administrador (HU002-R10). */
  readonly claveRestablecidaEn: Date;
}

/** Sesión guardada. `id` es el hash del token: el token solo viaja en la cookie. */
export interface Sesion {
  readonly id: string;
  readonly negocioId: string;
  readonly creadaEn: Date;
  readonly expiraEn: Date;
}

export type ResultadoDeIdentificarse =
  | { ok: true; token: string; sesion: Sesion }
  | { ok: false; mensaje: typeof CLAVE_INCORRECTA };

const LARGO_DE_HASH = 64;

/** HU002-R04: scrypt con sal aleatoria. Formato `scrypt$<sal>$<hash>` en hexadecimal. */
export function hashDeClave(clave: string): string {
  const sal = randomBytes(16);
  const hash = scryptSync(clave, sal, LARGO_DE_HASH);
  return `scrypt$${sal.toString("hex")}$${hash.toString("hex")}`;
}

function claveCoincide(clave: string, guardado: string): boolean {
  const [algoritmo, sal, hash] = guardado.split("$");
  if (algoritmo !== "scrypt" || !sal || !hash) return false;
  const esperado = Buffer.from(hash, "hex");
  if (esperado.length !== LARGO_DE_HASH) return false;
  return timingSafeEqual(scryptSync(clave, Buffer.from(sal, "hex"), LARGO_DE_HASH), esperado);
}

/** El id con que se guarda la sesión: SHA-256 del token de la cookie. */
export function idDeSesion(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** HU002-R02, R04, R05, R09. `acceso` es undefined si el nombre corto no es de ningún negocio. */
export function identificarse(
  acceso: AccesoDelNegocio | undefined,
  clave: string,
  ahora: Date,
): ResultadoDeIdentificarse {
  if (!acceso || clave === "" || !claveCoincide(clave, acceso.hashDeClave)) {
    return { ok: false, mensaje: CLAVE_INCORRECTA };
  }
  const token = randomBytes(32).toString("base64url");
  return {
    ok: true,
    token,
    sesion: {
      id: idDeSesion(token),
      negocioId: acceso.negocioId,
      creadaEn: ahora,
      expiraEn: new Date(ahora.getTime() + DURACION_DE_SESION_MS),
    },
  };
}

/** HU002-R05, R07 (sesión borrada = undefined), R09 y R10. */
export function sesionVigente(
  sesion: Sesion | undefined,
  contexto: { negocioId: string; claveRestablecidaEn: Date; ahora: Date },
): boolean {
  if (!sesion) return false;
  return (
    sesion.negocioId === contexto.negocioId &&
    sesion.creadaEn.getTime() >= contexto.claveRestablecidaEn.getTime() &&
    contexto.ahora.getTime() < sesion.expiraEn.getTime()
  );
}

const RUTA_PROTEGIDA = /^(?:\/api)?\/n\/([^/]+)\/(?:agenda|configuracion)(?:\/|$)/;

/** HU002-R06: si la ruta es de Laura (agenda o configuración), el nombre corto de su negocio. */
export function negocioDeRutaProtegida(ruta: string): string | null {
  return RUTA_PROTEGIDA.exec(ruta)?.[1] ?? null;
}
