// Tabla compartida por todas las historias. La creó la preparación de la clase 6 (ADR 0003):
// HU-002 y HU-003 la referencian, pero no la cambian.
import { pgTable, text, uuid } from "drizzle-orm/pg-core";

export const negocios = pgTable("negocios", {
  id: uuid("id").primaryKey().defaultRandom(),
  nombre: text("nombre").notNull(),
  /** Nombre corto del enlace de reserva `/r/<nombre-corto>`; lo fija el administrador (BR-29). */
  nombreCorto: text("nombre_corto").notNull().unique(),
});
