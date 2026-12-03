// Prepara la base del E2E en cada corrida: la crea si no existe, aplica el esquema con
// drizzle-kit push (sin migraciones, ADR 0003), la vacía, siembra el negocio de ejemplo
// (scripts/sembrar-negocio.ts) y le pone a Laura la clave de prueba.
// No es el script del administrador (pendiente, specs/HU-002/spec.md §6): solo datos de prueba.
import { execSync } from "node:child_process";
import { Client } from "pg";
import { hashDeClave } from "../../src/dominio/acceso";
import { URL_DE_LA_BASE_E2E } from "../../playwright.config";
import { CLAVE_DE_LAURA, NEGOCIO } from "./datos";

export default async function preparar() {
  const url = new URL(URL_DE_LA_BASE_E2E);
  const nombreDeLaBase = url.pathname.slice(1);
  if (!/^[a-z0-9_]+_e2e$/.test(nombreDeLaBase)) {
    throw new Error(`Por seguridad, el E2E solo usa bases que terminan en _e2e: ${nombreDeLaBase}`);
  }

  const servidor = new Client({ connectionString: new URL("/postgres", url).toString() });
  await servidor.connect();
  try {
    const { rowCount } = await servidor.query("select 1 from pg_database where datname = $1", [nombreDeLaBase]);
    if (!rowCount) await servidor.query(`create database ${nombreDeLaBase}`);
  } finally {
    await servidor.end();
  }

  const env = { ...process.env, DATABASE_URL: URL_DE_LA_BASE_E2E };
  execSync("npx drizzle-kit push --force", { env, stdio: "ignore" });

  const base = new Client({ connectionString: URL_DE_LA_BASE_E2E });
  await base.connect();
  try {
    await base.query("truncate negocios cascade");
    execSync("npx tsx scripts/sembrar-negocio.ts", { env, stdio: "ignore" });
    const { rowCount } = await base.query(
      `insert into claves_de_negocio (negocio_id, hash, restablecida_en)
       select id, $1, now() - interval '1 minute' from negocios where nombre_corto = $2`,
      [hashDeClave(CLAVE_DE_LAURA), NEGOCIO],
    );
    if (rowCount !== 1) throw new Error(`No se sembró el negocio ${NEGOCIO}`);
  } finally {
    await base.end();
  }
}
