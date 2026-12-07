// HU-003 · Funciones puras del adaptador de datos (src/datos/reservas.ts). No necesitan Postgres.
import { describe, expect, it } from "vitest";
import { aFechaHora, aInstante, esSolapamiento } from "@/datos/reservas";

describe("HU-003 · Zona horaria del negocio (HU003-R06)", () => {
  it("Una hora de Bogotá se guarda como el instante UTC-5", () => {
    expect(aInstante("2026-12-02T10:00").toISOString()).toBe("2026-12-02T15:00:00.000Z");
  });

  it("Un instante se lee como la hora de Bogotá", () => {
    expect(aFechaHora(new Date("2026-12-02T15:00:00Z"))).toBe("2026-12-02T10:00");
  });

  it("Ida y vuelta sin cambios, también cerca de la medianoche", () => {
    for (const fechaHora of ["2026-12-02T10:00", "2026-12-06T23:59", "2026-12-07T00:00", "2026-01-01T00:30"]) {
      expect(aFechaHora(aInstante(fechaHora))).toBe(fechaHora);
    }
  });

  it("Las 03:00 UTC son las 22:00 del día anterior en Bogotá", () => {
    expect(aFechaHora(new Date("2026-12-07T03:00:00Z"))).toBe("2026-12-06T22:00");
  });
});

describe("HU-003 · Solapamiento rechazado por la base (HU003-R04)", () => {
  it("Reconoce la violación de exclusión 23P01 de PostgreSQL", () => {
    expect(esSolapamiento({ code: "23P01" })).toBe(true);
  });

  it("La reconoce aunque Drizzle la envuelva en cause", () => {
    const envuelto = new Error("Failed query", { cause: Object.assign(new Error("conflicting key"), { code: "23P01" }) });
    expect(esSolapamiento(envuelto)).toBe(true);
  });

  it("Otros errores no son solapamiento", () => {
    expect(esSolapamiento({ code: "23505" })).toBe(false); // unique_violation
    expect(esSolapamiento(new Error("sin código"))).toBe(false);
    expect(esSolapamiento(undefined)).toBe(false);
    expect(esSolapamiento("23P01")).toBe(false);
  });
});
