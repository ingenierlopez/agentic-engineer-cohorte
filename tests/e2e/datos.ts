// Datos compartidos por el E2E. Los siembra tests/e2e/preparar.ts.
export const NEGOCIO = "peluqueria-laura";
export const CLAVE_DE_LAURA = "clave-e2e-2026";

/**
 * El n-ésimo día entre semana (lunes a viernes) después de hoy, en la zona horaria del negocio
 * (America/Bogota, BR-27), como "YYYY-MM-DD". Así la prueba nunca cae en un día cerrado ni en
 * un horario que ya pasó.
 */
export function diaHabil(n: number): string {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());
  const fecha = new Date(`${hoy}T12:00:00Z`);
  let encontrados = 0;
  while (encontrados < n) {
    fecha.setUTCDate(fecha.getUTCDate() + 1);
    const dia = fecha.getUTCDay();
    if (dia !== 0 && dia !== 6) encontrados++;
  }
  return fecha.toISOString().slice(0, 10);
}
