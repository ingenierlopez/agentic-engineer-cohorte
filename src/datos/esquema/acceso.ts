// Esquema de HU-002 · Acceso de Laura (specs/HU-002/spec.md).
// Solo HU-002 edita este archivo: clave como hash (HU002-R04) y sesiones (HU002-R05, R07, R10).
// No generes migraciones en el worktree: se generan al integrar (ADR 0003).
import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { negocios } from "./negocio";

/** Una clave por negocio. La pone y la restablece el administrador, fuera de la app (BR-15). */
export const clavesDeNegocio = pgTable("claves_de_negocio", {
  negocioId: uuid("negocio_id")
    .primaryKey()
    .references(() => negocios.id, { onDelete: "cascade" }),
  /** HU002-R04: `scrypt$<sal>$<hash>`, nunca la clave en texto plano. */
  hash: text("hash").notNull(),
  /** HU002-R10: las sesiones creadas antes de este instante dejan de valer. */
  restablecidaEn: timestamp("restablecida_en", { withTimezone: true }).notNull().defaultNow(),
});

/** HU002-R05 y R07. `id` es el SHA-256 del token de la cookie: el token no se guarda. */
export const sesiones = pgTable(
  "sesiones",
  {
    id: text("id").primaryKey(),
    negocioId: uuid("negocio_id")
      .notNull()
      .references(() => negocios.id, { onDelete: "cascade" }),
    creadaEn: timestamp("creada_en", { withTimezone: true }).notNull(),
    expiraEn: timestamp("expira_en", { withTimezone: true }).notNull(),
  },
  (t) => [index("sesiones_negocio_id_idx").on(t.negocioId)],
);
