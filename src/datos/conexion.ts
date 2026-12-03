// Adaptador de almacenamiento (ADR 0002 y ADR 0003). El dominio (src/dominio) no importa este archivo.
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as esquema from "./esquema";

export type BaseDeDatos = NodePgDatabase<typeof esquema>;

let instancia: BaseDeDatos | undefined;

/** Conexión única por proceso, creada la primera vez que se usa. */
export function baseDeDatos(): BaseDeDatos {
  if (!instancia) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("Falta DATABASE_URL. En local, copia .env.example a .env y levanta Postgres con docker compose up -d.");
    }
    instancia = drizzle({ client: new Pool({ connectionString: url }), schema: esquema });
  }
  return instancia;
}
