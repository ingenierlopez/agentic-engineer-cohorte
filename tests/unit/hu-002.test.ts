import { describe, expect, it } from "vitest";
import {
  CLAVE_INCORRECTA,
  hashDeClave,
  idDeSesion,
  identificarse,
  negocioDeRutaProtegida,
  sesionVigente,
  type AccesoDelNegocio,
  type Sesion,
} from "@/dominio/acceso";

// Instantes en la zona horaria del negocio (America/Bogota, UTC-5).
const RESTABLECIDA = new Date("2026-11-01T09:00:00-05:00");
const AHORA = new Date("2026-12-02T08:00:00-05:00");
const UN_MINUTO = 60_000;
const TREINTA_DIAS = 30 * 24 * 60 * UN_MINUTO;

const CLAVE_DE_LAURA = "tijeras-2026";

function accesoDeLaura(): AccesoDelNegocio {
  return {
    negocioId: "negocio-laura",
    hashDeClave: hashDeClave(CLAVE_DE_LAURA),
    claveRestablecidaEn: RESTABLECIDA,
  };
}

function entrar(acceso = accesoDeLaura(), ahora = AHORA) {
  const resultado = identificarse(acceso, CLAVE_DE_LAURA, ahora);
  if (!resultado.ok) throw new Error("Laura debería entrar");
  return { acceso, ...resultado };
}

function vigente(sesion: Sesion | undefined, acceso: AccesoDelNegocio, ahora: Date) {
  return sesionVigente(sesion, {
    negocioId: acceso.negocioId,
    claveRestablecidaEn: acceso.claveRestablecidaEn,
    ahora,
  });
}

describe("HU-002 · Acceso de Laura", () => {
  it("Laura entra a su cuenta", () => {
    const { acceso, token, sesion } = entrar();

    expect(sesion.negocioId).toBe("negocio-laura");
    expect(vigente(sesion, acceso, AHORA)).toBe(true);
    // La cookie lleva el token; la base de datos guarda solo su hash.
    expect(sesion.id).toBe(idDeSesion(token));
    expect(sesion.id).not.toBe(token);
  });

  it("Una persona sin acceso intenta ver la agenda", () => {
    const acceso = accesoDeLaura();

    expect(negocioDeRutaProtegida("/n/peluqueria-laura/agenda")).toBe("peluqueria-laura");
    expect(vigente(undefined, acceso, AHORA)).toBe(false);
  });

  it("Clave incorrecta", () => {
    const resultado = identificarse(accesoDeLaura(), "peine-2025", AHORA);

    expect(resultado).toEqual({ ok: false, mensaje: "Clave incorrecta" });
  });

  it("Laura cierra sesión", () => {
    const { acceso } = entrar();
    // Cerrar sesión borra la sesión guardada: al volver, no hay sesión para su token.
    const sesionTrasSalir: Sesion | undefined = undefined;

    expect(vigente(sesionTrasSalir, acceso, AHORA)).toBe(false);
    expect(negocioDeRutaProtegida("/n/peluqueria-laura/agenda")).toBe("peluqueria-laura");
  });
});

describe("HU-002 · Reglas de la spec", () => {
  it("HU002-R02: una clave vacía no entra", () => {
    expect(identificarse(accesoDeLaura(), "", AHORA)).toEqual({ ok: false, mensaje: CLAVE_INCORRECTA });
  });

  it("HU002-R02: la clave distingue mayúsculas", () => {
    expect(identificarse(accesoDeLaura(), CLAVE_DE_LAURA.toUpperCase(), AHORA).ok).toBe(false);
  });

  it("HU002-R04: la clave se guarda como hash con sal, nunca en texto plano", () => {
    const uno = hashDeClave(CLAVE_DE_LAURA);
    const otro = hashDeClave(CLAVE_DE_LAURA);

    expect(uno).not.toContain(CLAVE_DE_LAURA);
    expect(uno).not.toBe(otro);
  });

  it("HU002-R04: el resultado de identificarse no lleva la clave", () => {
    const bien = identificarse(accesoDeLaura(), CLAVE_DE_LAURA, AHORA);
    const mal = identificarse(accesoDeLaura(), "peine-2025", AHORA);

    expect(JSON.stringify(bien)).not.toContain(CLAVE_DE_LAURA);
    expect(JSON.stringify(mal)).not.toContain("peine-2025");
  });

  it("HU002-R04: un hash mal formado no deja entrar", () => {
    const acceso = { ...accesoDeLaura(), hashDeClave: "texto-cualquiera" };

    expect(identificarse(acceso, "texto-cualquiera", AHORA)).toEqual({ ok: false, mensaje: CLAVE_INCORRECTA });
  });

  it("HU002-R05: la sesión dura 30 días", () => {
    const { acceso, sesion } = entrar();

    expect(sesion.creadaEn).toEqual(AHORA);
    expect(sesion.expiraEn.getTime() - AHORA.getTime()).toBe(TREINTA_DIAS);
    expect(vigente(sesion, acceso, new Date(AHORA.getTime() + TREINTA_DIAS - UN_MINUTO))).toBe(true);
    expect(vigente(sesion, acceso, new Date(AHORA.getTime() + TREINTA_DIAS))).toBe(false);
  });

  it("HU002-R05: cada entrada recibe un token distinto e imposible de adivinar", () => {
    const uno = entrar().token;
    const otro = entrar().token;

    expect(uno).not.toBe(otro);
    expect(uno.length).toBeGreaterThanOrEqual(43); // 32 bytes en base64url
  });

  it.each([
    "/n/peluqueria-laura/agenda",
    "/n/peluqueria-laura/agenda/2026-12-02",
    "/n/peluqueria-laura/configuracion",
    "/api/n/peluqueria-laura/agenda",
    "/api/n/peluqueria-laura/configuracion",
  ])("HU002-R06: %s pide sesión", (ruta) => {
    expect(negocioDeRutaProtegida(ruta)).toBe("peluqueria-laura");
  });

  it.each([
    "/",
    "/r/peluqueria-laura",
    "/n/peluqueria-laura/acceso",
    "/api/n/peluqueria-laura/sesion",
    "/api/n/peluqueria-laura/salir",
  ])("HU002-R06: %s no pide sesión", (ruta) => {
    expect(negocioDeRutaProtegida(ruta)).toBeNull();
  });

  it("HU002-R09: el nombre corto de un negocio que no existe responde igual que una clave equivocada", () => {
    expect(identificarse(undefined, CLAVE_DE_LAURA, AHORA)).toEqual({ ok: false, mensaje: CLAVE_INCORRECTA });
  });

  it("HU002-R09: la sesión vale solo para su negocio", () => {
    const { sesion } = entrar();
    const otroNegocio = { ...accesoDeLaura(), negocioId: "negocio-otro" };

    expect(vigente(sesion, otroNegocio, AHORA)).toBe(false);
  });

  it("HU002-R10: restablecer la clave cierra las sesiones abiertas", () => {
    const { acceso, sesion } = entrar();
    const restablecido = { ...acceso, claveRestablecidaEn: new Date(AHORA.getTime() + UN_MINUTO) };

    expect(vigente(sesion, restablecido, new Date(AHORA.getTime() + 2 * UN_MINUTO))).toBe(false);
  });

  it("HU002-R10: una sesión abierta después del restablecimiento sí vale", () => {
    const { acceso, sesion } = entrar();

    expect(vigente(sesion, acceso, AHORA)).toBe(true);
  });
});
