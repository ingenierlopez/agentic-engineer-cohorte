// Esquema de HU-003 · Reservar un turno (specs/HU-003/spec.md).
// Solo HU-003 edita este archivo: configuración del negocio (horario, servicios, empleadas) y turnos.
// No generes migraciones en el worktree: se generan al integrar (ADR 0003).
//
// La restricción de exclusión de turnos solapados (ADR 0002) va en la migración, escrita a mano,
// porque Drizzle no la modela. Al integrar, agrega al final de la migración de HU-003:
//
//   CREATE EXTENSION IF NOT EXISTS btree_gist;
//   ALTER TABLE "turnos" ADD CONSTRAINT "turnos_sin_solapamiento"
//     EXCLUDE USING gist ("empleada_id" WITH =, tstzrange("inicio", "fin", '[)') WITH &&)
//     WHERE ("estado" = 'reservado');
//
// El rango es semiabierto [inicio, fin): un turno puede empezar justo cuando termina otro (HU003-R02).
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  time,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { negocios } from "./negocio";

/** Un tramo por día abierto (BR-13). Un día sin fila está cerrado. */
export const horariosDeAtencion = pgTable(
  "horarios_de_atencion",
  {
    negocioId: uuid("negocio_id")
      .notNull()
      .references(() => negocios.id),
    dia: text("dia", {
      enum: ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"],
    }).notNull(),
    apertura: time("apertura").notNull(),
    cierre: time("cierre").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.negocioId, t.dia] }),
    check("horario_cierre_despues_de_apertura", sql`${t.cierre} > ${t.apertura}`),
  ],
);

export const servicios = pgTable(
  "servicios",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    negocioId: uuid("negocio_id")
      .notNull()
      .references(() => negocios.id),
    nombre: text("nombre").notNull(),
    duracionMinutos: integer("duracion_minutos").notNull(),
    activo: boolean("activo").notNull().default(true),
  },
  (t) => [check("servicio_duracion_positiva", sql`${t.duracionMinutos} > 0`)],
);

export const empleadas = pgTable(
  "empleadas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    negocioId: uuid("negocio_id")
      .notNull()
      .references(() => negocios.id),
    nombre: text("nombre").notNull(),
    /** Orden de registro: último desempate de BR-09 (HU003-R07). */
    orden: integer("orden").notNull(),
    activa: boolean("activa").notNull().default(true),
  },
  (t) => [unique("empleada_orden_por_negocio").on(t.negocioId, t.orden)],
);

/** Turnos con nombre y teléfono del cliente, sin plazo de borrado (HU003-R09). */
export const turnos = pgTable(
  "turnos",
  {
    id: uuid("id").primaryKey(),
    negocioId: uuid("negocio_id")
      .notNull()
      .references(() => negocios.id),
    /** Código aleatorio del enlace de la reserva (HU003-R10). */
    codigo: text("codigo").notNull().unique(),
    servicioId: uuid("servicio_id")
      .notNull()
      .references(() => servicios.id),
    empleadaId: uuid("empleada_id")
      .notNull()
      .references(() => empleadas.id),
    clienteNombre: text("cliente_nombre").notNull(),
    /** "+57" y 10 dígitos (HU003-R12). */
    clienteTelefono: text("cliente_telefono").notNull(),
    // HU003-R06: se guardan como instantes y se interpretan en la zona del negocio (America/Bogota).
    inicio: timestamp("inicio", { withTimezone: true }).notNull(),
    /** Inicio + duración del servicio al reservar (HU003-R01, HU003-R15). */
    fin: timestamp("fin", { withTimezone: true }).notNull(),
    estado: text("estado", { enum: ["reservado", "cancelado"] })
      .notNull()
      .default("reservado"),
    sinReasignar: boolean("sin_reasignar").notNull().default(false),
    creadoEn: timestamp("creado_en", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("turno_fin_despues_de_inicio", sql`${t.fin} > ${t.inicio}`),
    index("turnos_por_negocio_e_inicio").on(t.negocioId, t.inicio),
  ],
);
